import { describe, expect, it } from "vitest";
import { events } from "@/fixtures/events";
import { flags, flagsById } from "@/fixtures/flags";
import { alignedEvents, byRisk, checkCitation, defaultFilters, estimateOffset, filterFlags, fmtDateTime, inShift, risk, ruleScore } from "@/lib/derive";

describe("risk", () => {
  it("combines independent rule weights and the model score", () => {
    expect(ruleScore([])).toBe(0);
    expect(ruleScore(["R-TRIAL"])).toBeCloseTo(0.6);
    expect(ruleScore(["R-TRIAL", "R-REINT"])).toBeCloseTo(1 - 0.4 * 0.45);
    const r = risk({ rulesFired: ["R-TRIAL"], modelScore: 0.5 });
    expect(r.risk).toBeCloseTo(0.6 * 0.6 + 0.4 * 0.5);
    expect(r.rulePart + r.modelPart).toBeCloseTo(r.risk);
  });
  it("puts FLG-0412 at the top of the queue", () => {
    expect(byRisk(flags)[0]?.id).toBe("FLG-0412");
    expect(risk(flagsById.get("FLG-0412")!).band).toBe("High");
  });
});

describe("queue filters", () => {
  it("active status hides confirmed and dismissed flags", () => {
    const list = filterFlags(flags, defaultFilters);
    expect(list.every((f) => ["open", "in-review", "escalated"].includes(f.status))).toBe(true);
  });
  it("filters by pattern, system, user and text", () => {
    expect(filterFlags(flags, { ...defaultFilters, status: "all", pattern: "shared-login" }).every((f) => f.pattern === "shared-login")).toBe(true);
    expect(filterFlags(flags, { ...defaultFilters, status: "all", system: "lims" }).every((f) => f.systems.includes("lims"))).toBe(true);
    expect(filterFlags(flags, { ...defaultFilters, status: "all", user: "u-03" }).every((f) => f.user === "u-03")).toBe(true);
    expect(filterFlags(flags, { ...defaultFilters, status: "all", q: "24-0917" }).map((f) => f.id)).toEqual(["FLG-0412"]);
  });
});

describe("clock alignment", () => {
  it("finds HPLC-07 running 180 s behind with high confidence from paired injections", () => {
    const a = estimateOffset(events.filter((e) => e.id.startsWith("ev-412")), "inst-07");
    expect(a.offsetSec).toBe(180);
    expect(a.pairs).toBe(5);
    expect(a.confidence).toBe("High");
  });
  it("aligned events are in time order and instrument events are shifted", () => {
    const { events: ev, alignments } = alignedEvents(flagsById.get("FLG-0412")!.eventIds!);
    expect(alignments[0]?.system).toBe("inst-07");
    for (let i = 1; i < ev.length; i++) expect(ev[i]!.alignedAt).toBeGreaterThanOrEqual(ev[i - 1]!.alignedAt);
    const inst = ev.find((e) => e.id === "ev-412-04")!;
    const cds = ev.find((e) => e.id === "ev-412-03")!;
    expect(Math.abs(inst.alignedAt - cds.alignedAt)).toBeLessThanOrEqual(1000);
  });
  it("reports low confidence when there are no pairs", () => {
    expect(estimateOffset([], "inst-07").confidence).toBe("Low");
  });
});

describe("shifts", () => {
  it("handles shifts that cross midnight", () => {
    expect(inShift("u-03", "2026-10-21T21:00:00Z")).toBe(true);
    expect(inShift("u-03", "2026-10-21T22:15:00Z")).toBe(false);
    expect(inShift("u-05", "2026-10-19T03:10:00Z")).toBe(true);
    expect(inShift("u-05", "2026-10-19T12:00:00Z")).toBe(false);
  });
});

describe("citation check", () => {
  it("passes real excerpts and fails invented ones", () => {
    expect(checkCitation("cfr11-50a").ok).toBe(true);
    expect(checkCitation("cfr11-50a", "The printed name of the signer").ok).toBe(true);
    expect(checkCitation("cfr11-50a", "signature must be in blue ink").ok).toBe(false);
    expect(checkCitation("cfr11-999").ok).toBe(false);
  });
});

describe("formatting", () => {
  it("formats UTC times deterministically", () => {
    expect(fmtDateTime("2026-10-21T22:15:22Z")).toBe("21 Oct 22:15");
    expect(fmtDateTime("2026-10-21T22:15:22Z", true)).toBe("21 Oct 22:15:22");
  });
});
