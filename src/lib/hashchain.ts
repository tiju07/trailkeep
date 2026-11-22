/* Hash-chained audit log, computed for real with Web Crypto SHA-256 over canonical JSON.
 * Works in the browser and in Node (globalThis.crypto.subtle), so tests and the seal script use the same code.
 * This file has no imports on purpose: scripts/seal-audit-log.ts runs it directly with Node. */

export const GENESIS = "0".repeat(64);

export type ChainFields = { seq: number; at: string; actor: string; action: string; target: string; detail: string };
export type ChainEntry = ChainFields & { prevHash: string; hash: string };

type Json = null | boolean | number | string | Json[] | { [k: string]: Json };

/** JSON with object keys sorted at every level and no whitespace, so the same record always hashes the same. */
export function canonicalJson(value: Json): string {
  if (value === null || typeof value !== "object") return JSON.stringify(value);
  if (Array.isArray(value)) return `[${value.map(canonicalJson).join(",")}]`;
  const keys = Object.keys(value).sort();
  return `{${keys.map((k) => `${JSON.stringify(k)}:${canonicalJson(value[k] as Json)}`).join(",")}}`;
}

export async function sha256Hex(text: string): Promise<string> {
  const digest = await globalThis.crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, "0")).join("");
}

/** Hash of one entry: every field except `hash`, including the previous entry's hash. */
export function hashEntry(e: ChainFields & { prevHash: string }): Promise<string> {
  const { seq, at, actor, action, target, detail, prevHash } = e;
  return sha256Hex(canonicalJson({ seq, at, actor, action, target, detail, prevHash }));
}

/** Seals a list of records into a chain, starting from `prevHash` (the genesis value for a new log). */
export async function sealChain(records: ChainFields[], prevHash = GENESIS): Promise<ChainEntry[]> {
  const out: ChainEntry[] = [];
  let prev = prevHash;
  for (const r of records) {
    const hash = await hashEntry({ ...r, prevHash: prev });
    out.push({ ...r, prevHash: prev, hash });
    prev = hash;
  }
  return out;
}

export type LinkStatus = "ok" | "hash-mismatch" | "broken-link";
export type VerifyResult = { ok: boolean; checked: number; statuses: LinkStatus[]; firstBad: { index: number; seq: number; status: Exclude<LinkStatus, "ok"> } | null };

/**
 * Recomputes every hash and checks every link. An edited record fails with "hash-mismatch";
 * a record whose prevHash does not match the previous hash fails with "broken-link".
 * Every record after the first bad one is still checked so the UI can show the full picture.
 */
export async function verifyChain(entries: ChainEntry[], onStep?: (index: number, status: LinkStatus) => void | Promise<void>): Promise<VerifyResult> {
  const statuses: LinkStatus[] = [];
  let firstBad: VerifyResult["firstBad"] = null;
  let prev = GENESIS;
  for (let i = 0; i < entries.length; i++) {
    const e = entries[i] as ChainEntry;
    let status: LinkStatus = "ok";
    if (e.prevHash !== prev) status = "broken-link";
    else if ((await hashEntry(e)) !== e.hash) status = "hash-mismatch";
    statuses.push(status);
    if (status !== "ok" && !firstBad) firstBad = { index: i, seq: e.seq, status };
    if (onStep) await onStep(i, status);
    prev = e.hash;
  }
  return { ok: firstBad === null, checked: entries.length, statuses, firstBad };
}

/** Returns a copy of the chain with one record's detail edited and its stored hash left unchanged, like a silent edit. */
export function tamper(entries: ChainEntry[], seq: number, detail: string): ChainEntry[] {
  return entries.map((e) => (e.seq === seq ? { ...e, detail } : e));
}
