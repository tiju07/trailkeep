"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/* Canned interactions for actions that would need a backend. Each one shows a loading state for a
 * short, fixed time and then the scripted result, followed by a "Simulated" note in the UI. */

export type SimState = "idle" | "running" | "done";

/** Runs `work` (optional) and resolves no sooner than `ms`, so the loading state is readable. */
export function useSimulatedAction(ms = 1400): { state: SimState; run: (work?: () => Promise<void> | void) => Promise<void>; reset: () => void } {
  const [state, setState] = useState<SimState>("idle");
  const alive = useRef(true);
  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
    };
  }, []);
  const run = useCallback(
    async (work?: () => Promise<void> | void) => {
      setState("running");
      await Promise.all([new Promise((r) => setTimeout(r, ms)), Promise.resolve(work?.())]);
      if (alive.current) setState("done");
    },
    [ms],
  );
  const reset = useCallback(() => setState("idle"), []);
  return { state, run, reset };
}

/** Reveals `text` word by word while `active` is true. Returns the visible part and whether it finished. */
export function useStreamedText(text: string, active: boolean, wordsPerSecond = 14): { visible: string; done: boolean } {
  const [elapsed, setElapsed] = useState(0);
  const words = text.split(/(\s+)/);
  useEffect(() => {
    if (!active) return;
    const start = performance.now();
    const id = window.setInterval(() => setElapsed(performance.now() - start), 60);
    return () => {
      window.clearInterval(id);
      setElapsed(0);
    };
  }, [active]);
  const n = active ? Math.floor((elapsed / 1000) * wordsPerSecond) * 2 : 0;
  return { visible: words.slice(0, n).join(""), done: active && n >= words.length };
}

export const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
