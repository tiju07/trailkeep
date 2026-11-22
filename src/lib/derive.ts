import { events, eventsById } from "@/fixtures/events";
import { excerptsById } from "@/fixtures/regulations";
import type { AuditEvent, Flag, FlagStatus, LabUser, PatternId, RuleId, SystemId } from "@/fixtures/types";
import { rules, shiftHours, systems, users } from "@/fixtures/world";

/* Pure functions that derive screen data from the fixtures. No React here, so all of it is unit tested. */

export const usersById = new Map(users.map((u) => [u.id, u]));
export const systemsById = new Map(systems.map((s) => [s.id, s]));
export const rulesById = new Map(rules.map((r) => [r.id, r]));

export const userName = (id: string | null | undefined): string => (id ? (usersById.get(id)?.name ?? id) : "Unresolved (shared account)");
export const user = (id: string): LabUser | undefined => usersById.get(id);
export const systemName = (id: SystemId): string => systemsById.get(id)?.name ?? id;

export const patternLabel: Record<PatternId, string> = {
  reintegration: "Repeated re-integration",
  "deleted-injection": "Deleted or aborted injection",
  "trial-injection": "Trial injection",
  "unexplained-reprocessing": "Unexplained reprocessing",
  "shared-login": "Shared login",
  "after-hours": "After-hours edit",
  "timestamp-gap": "Timestamp gap",
  "clock-drift": "Clock drift",
  "result-mismatch": "Result mismatch",
};

export const statusLabel: Record<FlagStatus, string> = { open: "Open", "in-review": "In review", confirmed: "Confirmed", dismissed: "Dismissed", escalated: "Escalated" };
export const statusTone: Record<FlagStatus, "warning" | "info" | "danger" | "neutral" | "accent"> = {
  open: "warning",
  "in-review": "info",
  confirmed: "danger",
  dismissed: "neutral",
  escalated: "accent",
};

/* ── Risk ─────────────────────────────────────────────────────────────── */

export const RULE_SHARE = 0.6;
export const MODEL_SHARE = 0.4;

/** Rule part: probability-style union of fired rule weights, so more independent rules push towards 1. */
export function ruleScore(fired: RuleId[]): number {
  return 1 - fired.reduce((acc, id) => acc * (1 - (rulesById.get(id)?.weight ?? 0)), 1);
}

export type RiskBreakdown = { risk: number; rulePart: number; modelPart: number; rule: number; model: number; band: "High" | "Medium" | "Low" };

export function risk(flag: Pick<Flag, "rulesFired" | "modelScore">): RiskBreakdown {
  const rule = ruleScore(flag.rulesFired);
  const rulePart = RULE_SHARE * rule;
  const modelPart = MODEL_SHARE * flag.modelScore;
  const value = rulePart + modelPart;
  return { risk: value, rulePart, modelPart, rule, model: flag.modelScore, band: value >= 0.7 ? "High" : value >= 0.5 ? "Medium" : "Low" };
}

export const riskPct = (v: number): number => Math.round(v * 100);

export function byRisk(list: Flag[]): Flag[] {
  return [...list].sort((a, b) => risk(b).risk - risk(a).risk || b.detectedAt.localeCompare(a.detectedAt));
}

export const isOpenStatus = (s: FlagStatus): boolean => s === "open" || s === "in-review" || s === "escalated";

/* ── Queue filters ───────────────────────────────────────────────────── */

export type QueueFilters = { pattern: PatternId | "all"; system: SystemId | "all"; user: string; status: FlagStatus | "all" | "active"; q: string };
export const defaultFilters: QueueFilters = { pattern: "all", system: "all", user: "all", status: "active", q: "" };

export function filterFlags(list: Flag[], f: QueueFilters, statusOf: (fl: Flag) => FlagStatus = (fl) => fl.status): Flag[] {
  const q = f.q.trim().toLowerCase();
  return byRisk(
    list.filter((fl) => {
      const st = statusOf(fl);
      if (f.pattern !== "all" && fl.pattern !== f.pattern) return false;
      if (f.system !== "all" && !fl.systems.includes(f.system)) return false;
      if (f.user !== "all" && (fl.user ?? fl.account) !== f.user) return false;
      if (f.status === "active" ? !isOpenStatus(st) : f.status !== "all" && st !== f.status) return false;
      if (q && !`${fl.id} ${fl.title} ${fl.sample} ${fl.account} ${userName(fl.user)}`.toLowerCase().includes(q)) return false;
      return true;
    }),
  );
}

/* ── Clock alignment ─────────────────────────────────────────────────── */

const ms = (iso: string): number => Date.parse(iso);

export type ClockAlignment = { system: SystemId; offsetSec: number; pairs: number; spreadSec: number; confidence: "High" | "Medium" | "Low" };

/**
 * Estimates how far a system's clock is behind the reference system from paired injection starts
 * (same sequence and injection in both logs). Offset is the median difference; spread is max minus min.
 */
export function estimateOffset(list: AuditEvent[], system: SystemId, reference: SystemId = "cds-n"): ClockAlignment {
  const ref = new Map(list.filter((e) => e.system === reference && e.action === "injection.start").map((e) => [e.object, ms(e.recordedAt)]));
  const diffs = list
    .filter((e) => e.system === system && e.action === "injection.start" && ref.has(e.object))
    .map((e) => ((ref.get(e.object) as number) - ms(e.recordedAt)) / 1000)
    .sort((a, b) => a - b);
  if (diffs.length === 0) return { system, offsetSec: 0, pairs: 0, spreadSec: 0, confidence: "Low" };
  const mid = Math.floor(diffs.length / 2);
  const median = diffs.length % 2 ? (diffs[mid] as number) : ((diffs[mid - 1] as number) + (diffs[mid] as number)) / 2;
  const spread = (diffs[diffs.length - 1] as number) - (diffs[0] as number);
  const confidence = diffs.length >= 3 && spread <= 2 ? "High" : diffs.length >= 2 && spread <= 10 ? "Medium" : "Low";
  return { system, offsetSec: Math.round(median), pairs: diffs.length, spreadSec: spread, confidence };
}

export type AlignedEvent = AuditEvent & { alignedAt: number; shiftedSec: number; confidence: ClockAlignment["confidence"] | null };

/** Events for a flag, in aligned time order. Systems with a drifting clock are shifted by their estimated offset. */
export function alignedEvents(eventIds: string[]): { events: AlignedEvent[]; alignments: ClockAlignment[] } {
  const list = eventIds.map((id) => eventsById.get(id)).filter((e): e is AuditEvent => !!e);
  const drifting = [...new Set(list.map((e) => e.system))].filter((s) => systemsById.get(s)?.clock.status === "drifting");
  const alignments = drifting.map((s) => estimateOffset(list, s));
  const off = new Map(alignments.map((a) => [a.system, a]));
  const out = list
    .map((e) => {
      const a = off.get(e.system);
      return { ...e, alignedAt: ms(e.recordedAt) + (a ? a.offsetSec * 1000 : 0), shiftedSec: a?.offsetSec ?? 0, confidence: a?.confidence ?? null };
    })
    .sort((x, y) => x.alignedAt - y.alignedAt);
  return { events: out, alignments };
}

/** Sequences created as non-reportable (equilibration, test, blank). Sample injections in them are "trial" injections. */
const trialSeqs = new Set(events.filter((e) => e.action === "sequence.create" && /not reportable/i.test(e.detail)).map((e) => e.object));

/** Short label for a timeline marker. */
export function eventLabel(e: AuditEvent): string {
  const seq = e.object.split("/")[0] ?? "";
  if (e.action === "injection.start") return trialSeqs.has(seq) ? "Trial" : e.object.includes("/") ? `Inj ${e.object.split("INJ")[1] ?? ""}`.trim() : "Inject";
  const map: Record<AuditEvent["action"], string> = {
    login: "Login",
    logout: "Logout",
    "sequence.create": "Sequence",
    "injection.start": "Inject",
    "injection.complete": "Completed",
    "injection.abort": "Aborted",
    "injection.delete": "Deleted",
    "result.integrate": "Integrated",
    "result.reintegrate": "Re-integrated",
    "result.reprocess": "Reprocessed",
    "result.enter": "Entered",
    "result.submit": "Submitted",
    "result.approve": "Approved",
    "clock.adjust": "Clock set",
    "log.gap": "No entries",
  };
  return map[e.action];
}

/* ── Shifts ──────────────────────────────────────────────────────────── */

export function inShift(userId: string, iso: string): boolean {
  const u = usersById.get(userId);
  if (!u) return true;
  const [start, end] = shiftHours[u.shift];
  const h = new Date(iso).getUTCHours() + new Date(iso).getUTCMinutes() / 60;
  return start < end ? h >= start && h < end : h >= start || h < end;
}

/* ── Citations ───────────────────────────────────────────────────────── */

export type CitationCheck = { id: string; exists: boolean; fragmentOk: boolean; ok: boolean };

/**
 * The agent may only cite passages that exist in the corpus. A citation passes when the excerpt id exists
 * and, if a quoted fragment is given, the excerpt text contains it word for word.
 * This is the "existence checked" mark shown next to every citation.
 */
export function checkCitation(id: string, quoted?: string): CitationCheck {
  const ex = excerptsById.get(id);
  const exists = !!ex;
  const fragmentOk = !quoted || (!!ex && ex.text.includes(quoted));
  return { id, exists, fragmentOk, ok: exists && fragmentOk };
}

/* ── Formatting ──────────────────────────────────────────────────────── */

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const pad = (n: number): string => String(n).padStart(2, "0");

/** "21 Oct 22:15" in UTC. Deterministic on server and client. */
export function fmtDateTime(iso: string | number, seconds = false): string {
  const d = new Date(iso);
  return `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]} ${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}${seconds ? `:${pad(d.getUTCSeconds())}` : ""}`;
}
export function fmtDate(iso: string): string {
  const d = new Date(iso);
  return `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
}
export function fmtTime(iso: string | number, seconds = true): string {
  const d = new Date(iso);
  return `${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}${seconds ? `:${pad(d.getUTCSeconds())}` : ""}`;
}

export const allEvents = events;
