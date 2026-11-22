"use client";

import { useEffect, useState } from "react";
import { TAMPER_SEQ, TAMPER_TEXT } from "@/components/screens/parts/audit";
import { auditLog } from "@/fixtures/audit-log";
import { sealChain, tamper, verifyChain, type ChainEntry } from "@/lib/hashchain";
import type { ChainDemo } from "./scenes";

/** Real hashes for the walkthrough: the signed decision is sealed onto the fixture log and both chains are verified. */
export function useSceneData(): { signed: ChainEntry | null; chain: ChainDemo | null } {
  const [data, setData] = useState<{ signed: ChainEntry | null; chain: ChainDemo | null }>({ signed: null, chain: null });
  useEffect(() => {
    let alive = true;
    (async () => {
      const last = auditLog[auditLog.length - 1] as ChainEntry;
      const [signed] = await sealChain(
        [{ seq: last.seq + 1, at: "2026-10-22T09:14:05Z", actor: "Sofia Marchetti", action: "flag.confirm", target: "FLG-0412", detail: "Signed (Review). Reason: Trial injections, then re-integration across the limit. Data integrity concern." }],
        last.hash,
      );
      const entries = [...auditLog, signed as ChainEntry];
      const tamperedEntries = tamper(entries, TAMPER_SEQ, TAMPER_TEXT);
      const [intact, broken] = await Promise.all([verifyChain(entries), verifyChain(tamperedEntries)]);
      if (alive) setData({ signed: signed ?? null, chain: { entries, tamperedEntries, intact: intact.statuses, tampered: broken.statuses } });
    })();
    return () => {
      alive = false;
    };
  }, []);
  return data;
}
