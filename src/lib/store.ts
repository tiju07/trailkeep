"use client";

import { useSyncExternalStore } from "react";
import { auditLog } from "@/fixtures/audit-log";
import type { FlagStatus } from "@/fixtures/types";
import { sealChain, type ChainEntry } from "./hashchain";

/* In-memory demo state that survives client-side navigation inside /app. Nothing is persisted:
 * a reload resets the demo, as the banner says. */

export type Signature = { name: string; meaning: string; at: string; reason: string };

type State = {
  flagStatus: Record<string, FlagStatus>;
  flagSignature: Record<string, Signature>;
  caseApproval: Record<string, Signature>;
  log: ChainEntry[];
};

let state: State = { flagStatus: {}, flagSignature: {}, caseApproval: {}, log: auditLog };
const listeners = new Set<() => void>();

function set(next: Partial<State>) {
  state = { ...state, ...next };
  listeners.forEach((l) => l());
}

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};
const serverState = state;

export function useDemo(): State {
  return useSyncExternalStore(subscribe, () => state, () => serverState);
}

/** Appends one record to the hash-chained log, sealed for real against the current last hash. */
export async function appendLog(actor: string, action: string, target: string, detail: string, at: string): Promise<ChainEntry> {
  const last = state.log[state.log.length - 1];
  const [entry] = await sealChain([{ seq: (last?.seq ?? 0) + 1, at, actor, action, target, detail }], last?.hash);
  set({ log: [...state.log, entry as ChainEntry] });
  return entry as ChainEntry;
}

export async function signFlagDecision(flagId: string, status: FlagStatus, sig: Signature) {
  set({ flagStatus: { ...state.flagStatus, [flagId]: status }, flagSignature: { ...state.flagSignature, [flagId]: sig } });
  await appendLog(sig.name, `flag.${status === "confirmed" ? "confirm" : status === "dismissed" ? "dismiss" : "escalate"}`, flagId, `Signed (${sig.meaning}). Reason: ${sig.reason}`, sig.at);
}

export async function approveCase(caseId: string, sig: Signature) {
  set({ caseApproval: { ...state.caseApproval, [caseId]: sig } });
  await appendLog(sig.name, "case.approve", caseId, `Signed (${sig.meaning}). Reason: ${sig.reason}`, sig.at);
}
