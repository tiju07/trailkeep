import { describe, expect, it } from "vitest";
import { auditLog } from "@/fixtures/audit-log";
import { cases, casesById } from "@/fixtures/cases";
import { events, eventsById } from "@/fixtures/events";
import { flags, flagsById } from "@/fixtures/flags";
import { gapReport, inspectorQa, observationPatterns, sops, sopsById } from "@/fixtures/readiness";
import { cannedSearches, excerpts, excerptsById, topics } from "@/fixtures/regulations";
import { DAILY_REVIEW_BUDGET, NOW, rules, systems, users } from "@/fixtures/world";
import { workload } from "@/fixtures/dashboard";

/* Schema checks: bad fixture data fails CI before it reaches a screen. */

const ISO = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$/;
const userIds = new Set(users.map((u) => u.id));
const systemIds = new Set(systems.map((s) => s.id));
const ruleIds = new Set(rules.map((r) => r.id));
const topicIds = new Set(topics.map((t) => t.id));
const unique = (xs: string[]) => new Set(xs).size === xs.length;

describe("world", () => {
  it("has 4 systems, 12 users with fictional example.com emails, and valid rules", () => {
    expect(systems).toHaveLength(4);
    expect(users).toHaveLength(12);
    expect(unique(users.map((u) => u.id))).toBe(true);
    for (const u of users) expect(u.email).toMatch(/@[a-z]+\.example\.com$/);
    for (const r of rules) {
      expect(r.weight).toBeGreaterThan(0);
      expect(r.weight).toBeLessThanOrEqual(1);
    }
    expect(DAILY_REVIEW_BUDGET).toBeGreaterThan(0);
    expect(NOW).toMatch(ISO);
  });
  it("two chromatography systems use different export formats", () => {
    const cds = systems.filter((s) => s.kind === "Chromatography data system");
    expect(cds).toHaveLength(2);
    expect(cds[0]?.format).not.toBe(cds[1]?.format);
  });
});

describe("events", () => {
  it("are well formed and reference known systems and users", () => {
    expect(unique(events.map((e) => e.id))).toBe(true);
    for (const e of events) {
      expect(e.recordedAt, e.id).toMatch(ISO);
      expect(systemIds.has(e.system), e.id).toBe(true);
      if (e.user) expect(userIds.has(e.user), e.id).toBe(true);
      expect(e.raw.length, e.id).toBeGreaterThan(10);
    }
  });
});

describe("flags", () => {
  it("has about 40 flags with unique ids", () => {
    expect(flags.length).toBeGreaterThanOrEqual(36);
    expect(flags.length).toBeLessThanOrEqual(44);
    expect(unique(flags.map((f) => f.id))).toBe(true);
  });
  it("every reference resolves", () => {
    for (const f of flags) {
      expect(f.detectedAt <= NOW, f.id).toBe(true);
      expect(f.detectedAt, f.id).toMatch(ISO);
      expect(f.rulesFired.length, f.id).toBeGreaterThan(0);
      for (const r of f.rulesFired) expect(ruleIds.has(r), `${f.id} ${r}`).toBe(true);
      for (const s of f.systems) expect(systemIds.has(s), `${f.id} ${s}`).toBe(true);
      if (f.user) expect(userIds.has(f.user), f.id).toBe(true);
      expect(f.modelScore, f.id).toBeGreaterThanOrEqual(0);
      expect(f.modelScore, f.id).toBeLessThanOrEqual(1);
      for (const c of f.similarCaseIds) expect(casesById.has(c), `${f.id} ${c}`).toBe(true);
      for (const x of f.regulationIds) expect(excerptsById.has(x), `${f.id} ${x}`).toBe(true);
      if (f.caseId) expect(casesById.has(f.caseId), f.id).toBe(true);
      for (const id of f.eventIds ?? []) expect(eventsById.has(id), `${f.id} ${id}`).toBe(true);
    }
  });
  it("full-timeline flags carry an explanation and evidence for every fired rule", () => {
    const full = flags.filter((f) => f.eventIds);
    expect(full.length).toBeGreaterThanOrEqual(3);
    for (const f of full) {
      expect(f.explanation, f.id).toBeTruthy();
      for (const r of f.rulesFired) expect(f.ruleEvidence?.[r], `${f.id} ${r}`).toBeTruthy();
    }
  });
});

describe("cases", () => {
  it("has 6 cases whose flags, evidence and citations resolve", () => {
    expect(cases).toHaveLength(6);
    for (const c of cases) {
      expect(userIds.has(c.owner), c.id).toBe(true);
      for (const f of c.flagIds) expect(flagsById.has(f), `${c.id} ${f}`).toBe(true);
      if (c.status === "Closed") expect(c.closed && c.outcome, c.id).toBeTruthy();
      const a = c.agent;
      if (!a) continue;
      const evIds = new Set(a.evidence.map((e) => e.id));
      for (const e of a.evidence) expect(eventsById.has(e.eventId), `${c.id} ${e.id}`).toBe(true);
      for (const h of a.hypotheses) {
        for (const s of [...h.supporting, ...h.contradicting]) for (const id of s.evidenceIds) expect(evIds.has(id), `${c.id} ${h.id} ${id}`).toBe(true);
        for (const x of h.citationIds) expect(excerptsById.has(x), `${c.id} ${x}`).toBe(true);
        expect(h.contradicting.length, `${c.id} ${h.id} needs contradicting evidence`).toBeGreaterThan(0);
      }
      for (const s of a.report) for (const x of s.citationIds) expect(excerptsById.has(x), `${c.id} ${x}`).toBe(true);
      for (const k of a.capa) expect(userIds.has(k.owner), `${c.id} ${k.id}`).toBe(true);
    }
  });
});

describe("regulation corpus", () => {
  it("every excerpt is a short quote or a paraphrase with a source", () => {
    expect(unique(excerpts.map((e) => e.id))).toBe(true);
    for (const e of excerpts) {
      expect(e.url, e.id).toMatch(/^https:\/\//);
      expect(e.verifiedOn, e.id).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(e.topics.length, e.id).toBeGreaterThan(0);
      for (const t of e.topics) expect(topicIds.has(t), `${e.id} ${t}`).toBe(true);
      for (const r of e.references ?? []) expect(excerptsById.has(r), `${e.id} ${r}`).toBe(true);
      if (e.kind === "quote") expect(e.text.split(/\s+/).length, `${e.id} quote too long`).toBeLessThanOrEqual(70);
      expect(e.text, e.id).not.toMatch(/\u2014/);
    }
  });
  it("canned searches only point at real excerpts", () => {
    for (const s of cannedSearches) for (const list of Object.values(s.results)) for (const r of list) expect(excerptsById.has(r.id), `${s.query} ${r.id}`).toBe(true);
  });
});

describe("readiness", () => {
  it("has 12 SOPs and every reference resolves", () => {
    expect(sops).toHaveLength(12);
    for (const g of gapReport) {
      for (const s of g.sopIds) expect(sopsById.has(s), s).toBe(true);
      for (const x of g.excerptIds) expect(excerptsById.has(x), x).toBe(true);
    }
    for (const q of inspectorQa) for (const x of q.citationIds) expect(excerptsById.has(x), x).toBe(true);
    for (const o of observationPatterns) expect(topicIds.has(o.topic)).toBe(true);
  });
});

describe("audit log and dashboard", () => {
  it("log sequence numbers are contiguous and stored hashes exist", () => {
    auditLog.forEach((e, i) => {
      expect(e.seq).toBe(i + 1);
      expect(e.hash).toMatch(/^[0-9a-f]{64}$/);
    });
  });
  it("workload never reviews more than the budget", () => {
    for (const d of workload) expect(d.reviewed).toBeLessThanOrEqual(Math.min(d.queued, DAILY_REVIEW_BUDGET));
  });
});
