import { describe, expect, it } from "vitest";
import { auditLog } from "@/fixtures/audit-log";
import { GENESIS, canonicalJson, sealChain, sha256Hex, tamper, verifyChain, type ChainEntry } from "@/lib/hashchain";

describe("canonical JSON", () => {
  it("sorts keys at every level and drops whitespace", () => {
    expect(canonicalJson({ b: 1, a: { d: [2, { z: 1, y: 2 }], c: "x" } })).toBe('{"a":{"c":"x","d":[2,{"y":2,"z":1}]},"b":1}');
  });
});

describe("sha256Hex", () => {
  it("matches the known digest of 'abc'", async () => {
    expect(await sha256Hex("abc")).toBe("ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad");
  });
});

describe("audit chain", () => {
  it("the stored fixture chain verifies", async () => {
    const r = await verifyChain(auditLog);
    expect(r.ok).toBe(true);
    expect(r.checked).toBe(auditLog.length);
    expect(auditLog[0]?.prevHash).toBe(GENESIS);
  });

  it("an edited record breaks the chain at exactly that record", async () => {
    const edited = tamper(auditLog, 7, "Signed (Review). Reason: looks fine");
    const r = await verifyChain(edited);
    expect(r.ok).toBe(false);
    expect(r.firstBad).toEqual({ index: 6, seq: 7, status: "hash-mismatch" });
    expect(r.statuses.slice(0, 6).every((s) => s === "ok")).toBe(true);
  });

  it("re-hashing an edited record still breaks the link to the next record", async () => {
    const edited = tamper(auditLog, 7, "changed");
    const target = edited[6] as ChainEntry;
    const [resealed] = await sealChain([{ seq: target.seq, at: target.at, actor: target.actor, action: target.action, target: target.target, detail: target.detail }], target.prevHash);
    const forged = edited.map((e, i) => (i === 6 ? (resealed as ChainEntry) : e));
    const r = await verifyChain(forged);
    expect(r.firstBad).toEqual({ index: 7, seq: 8, status: "broken-link" });
  });

  it("a deleted record breaks the link", async () => {
    const r = await verifyChain(auditLog.filter((e) => e.seq !== 10));
    expect(r.firstBad?.seq).toBe(11);
    expect(r.firstBad?.status).toBe("broken-link");
  });

  it("appending a sealed record keeps the chain valid", async () => {
    const last = auditLog[auditLog.length - 1] as ChainEntry;
    const [next] = await sealChain([{ seq: last.seq + 1, at: "2026-10-22T09:00:00Z", actor: "Sofia Marchetti", action: "flag.confirm", target: "FLG-0412", detail: "Signed (Review)" }], last.hash);
    expect((await verifyChain([...auditLog, next as ChainEntry])).ok).toBe(true);
  });

  it("reports progress for every record", async () => {
    const seen: number[] = [];
    await verifyChain(auditLog, (i) => void seen.push(i));
    expect(seen).toHaveLength(auditLog.length);
  });
});
