"use client";

import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { Badge, EmptyState, Input, PageHeader, Table, TBody, TD, TH, THead, TR, Tabs, cn } from "@/design-system";
import { ExcerptCard, Panel, Select } from "@/components/app/ui";
import { cannedSearches, excerpts, excerptsById, topicLabel, topics, type SearchMode } from "@/fixtures/regulations";
import type { Excerpt, TopicId } from "@/fixtures/types";

const STOP = new Set(["the", "a", "an", "of", "to", "for", "and", "or", "in", "on", "is", "be", "by", "with", "before", "out", "used"]);
const terms = (q: string) =>
  q
    .toLowerCase()
    .split(/[^a-z0-9-]+/)
    .filter((w) => w.length > 2 && !STOP.has(w));

/** Real keyword search over the corpus: term hits in heading count double. Scores are normalised to 0 to 1. */
export function keywordSearch(q: string): { id: string; score: number; why: string }[] {
  const ts = terms(q);
  if (ts.length === 0) return [];
  const scored = excerpts
    .map((e) => {
      const head = e.heading.toLowerCase();
      const body = `${e.text} ${e.fragment ?? ""}`.toLowerCase();
      const hits = ts.filter((t) => head.includes(t) || body.includes(t));
      const score = ts.reduce((s, t) => s + (head.includes(t) ? 2 : 0) + (body.includes(t) ? 1 : 0), 0) / (ts.length * 3);
      return { id: e.id, score, why: `Matches ${hits.map((h) => `"${h}"`).join(", ")}.` };
    })
    .filter((r) => r.score > 0)
    .sort((a, b) => b.score - a.score);
  return scored.slice(0, 6);
}

const MODES: { id: SearchMode; label: string }[] = [
  { id: "keyword", label: "Keyword" },
  { id: "vector", label: "Vector" },
  { id: "hybrid", label: "Hybrid" },
  { id: "graph", label: "Graph" },
];

const modeNote: Record<SearchMode, string> = {
  keyword: "Runs for real in your browser over the excerpt text.",
  vector: "Precomputed nearest passages by meaning. Simulated scores.",
  hybrid: "Precomputed blend of keyword and vector ranks. Simulated scores.",
  graph: "Precomputed walk from the best seed passage through topics and links. Simulated scores.",
};

type Node = { id: string; kind: "topic" | "excerpt"; label: string; x: number; y: number; w: number };

/** Short node label: "§ 211.192", "Annex 11 §9", "PIC/S 9.5", "FDA: Shared login accounts". */
export function shortRef(e: Excerpt): string {
  if (e.source.startsWith("21 CFR")) return e.ref;
  if (e.source.startsWith("EU GMP")) return `Annex 11 ${e.ref.replace("Section ", "§")}`;
  if (e.source.startsWith("PIC/S")) return `PIC/S ${e.ref.replace("Section ", "")}`;
  return `FDA: ${e.heading}`;
}

const W = 720;
const H = 400;
const place = (label: string, x: number, y: number, perChar: number) => {
  const w = label.length * perChar + 20;
  return { x: Math.min(W - w / 2 - 4, Math.max(w / 2 + 4, x)), y: Math.min(H - 16, Math.max(16, y)), w };
};

/** Topic at the centre, its excerpts on a ring, and the other topics those excerpts touch on an outer ring. */
export function neighbourhood(topic: TopicId) {
  const inner = excerpts.filter((e) => e.topics.includes(topic));
  const outerTopics = [...new Set(inner.flatMap((e) => e.topics))].filter((t) => t !== topic);
  const cx = W / 2;
  const cy = H / 2;
  const nodes: Node[] = [{ id: topic, kind: "topic", label: topicLabel(topic), ...place(topicLabel(topic), cx, cy, 6.8) }];
  inner.forEach((e, i) => {
    const a = (i / inner.length) * Math.PI * 2 - Math.PI / 4;
    const label = shortRef(e);
    nodes.push({ id: e.id, kind: "excerpt", label, ...place(label, cx + Math.cos(a) * 215, cy + Math.sin(a) * 105, 6.4) });
  });
  outerTopics.forEach((t, i) => {
    const a = (i / Math.max(1, outerTopics.length)) * Math.PI * 2 - Math.PI / 2;
    nodes.push({
      id: t,
      kind: "topic",
      label: topicLabel(t),
      ...place(topicLabel(t), cx + Math.cos(a) * 300, cy + Math.sin(a) * 175, 6.8),
    });
  });
  const has = new Set(nodes.map((n) => n.id));
  const edges: { a: string; b: string; kind: "topic" | "ref" }[] = [];
  for (const e of inner) {
    for (const t of e.topics) if (has.has(t)) edges.push({ a: e.id, b: t, kind: "topic" });
    for (const r of e.references ?? []) if (has.has(r)) edges.push({ a: e.id, b: r, kind: "ref" });
  }
  return { nodes, edges, inner, W, H };
}

export function GraphView({ topic, selected, onSelect }: { topic: TopicId; selected?: string | null; onSelect?: (id: string) => void }) {
  const g = useMemo(() => neighbourhood(topic), [topic]);
  const pos = new Map(g.nodes.map((n) => [n.id, n]));
  return (
    <svg
      viewBox={`0 0 ${g.W} ${g.H}`}
      className="mx-auto h-auto w-full max-w-[760px]"
      role="img"
      aria-label={`Graph neighbourhood of ${topicLabel(topic)}: ${g.inner.length} passages and their related topics. The table below lists the same links.`}
    >
      {g.edges.map((e, i) => {
        const a = pos.get(e.a);
        const b = pos.get(e.b);
        if (!a || !b) return null;
        return (
          <line
            key={i}
            x1={a.x}
            y1={a.y}
            x2={b.x}
            y2={b.y}
            stroke={e.kind === "ref" ? "var(--accent)" : "var(--line-strong)"}
            strokeWidth={e.kind === "ref" ? 1.5 : 1}
            strokeDasharray={e.kind === "ref" ? "4 3" : undefined}
          />
        );
      })}
      {g.nodes.map((n) => {
        const isCenter = n.id === topic;
        const sel = n.id === selected;
        if (n.kind === "topic") {
          return (
            <g key={n.id} transform={`translate(${n.x - n.w / 2} ${n.y - 13})`}>
              <rect
                width={n.w}
                height={26}
                rx={13}
                fill={isCenter ? "var(--accent)" : "var(--surface-2)"}
                stroke={isCenter ? "none" : "var(--line-strong)"}
              />
              <text
                x={n.w / 2}
                y={17}
                textAnchor="middle"
                fontSize="12"
                fontWeight={500}
                fill={isCenter ? "var(--accent-fg)" : "var(--fg-2)"}
              >
                {n.label}
              </text>
            </g>
          );
        }
        return (
          <g
            key={n.id}
            transform={`translate(${n.x - n.w / 2} ${n.y - 13})`}
            onClick={() => onSelect?.(n.id)}
            className={onSelect ? "cursor-pointer" : undefined}
          >
            <rect
              width={n.w}
              height={26}
              rx={4}
              fill="var(--surface)"
              stroke={sel ? "var(--accent)" : "var(--fg-muted)"}
              strokeWidth={sel ? 2 : 1}
            />
            <text x={n.w / 2} y={17} textAnchor="middle" fontSize="11" fontFamily="var(--font-mono)" fill="var(--fg)">
              {n.label}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

export function Regulations() {
  const [q, setQ] = useState(cannedSearches[0]?.query ?? "");
  const [mode, setMode] = useState<SearchMode>("hybrid");
  const canned = cannedSearches.find((c) => c.query.toLowerCase() === q.trim().toLowerCase());
  const results = mode === "keyword" ? keywordSearch(q) : (canned?.results[mode] ?? []);
  const [topic, setTopic] = useState<TopicId>("testing-into-compliance");
  const [picked, setPicked] = useState<string | null>(null);
  const g = useMemo(() => neighbourhood(topic), [topic]);
  const pickedEx = picked ? excerptsById.get(picked) : undefined;

  return (
    <div className="grid gap-5">
      <PageHeader
        title="Regulations"
        description={`Knowledge base of ${excerpts.length} short passages: verbatim quotes checked against the public source, or labelled paraphrases.`}
      />
      <Panel title="Search">
        <div className="grid gap-3">
          <label className="relative block">
            <span className="sr-only">Search the regulation corpus</span>
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-fg-muted" aria-hidden />
            <Input
              type="search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              className="pl-9"
              placeholder="Describe the issue, for example shared login used for approval"
            />
          </label>
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="mr-1 text-[12px] text-fg-muted">Suggested</span>
            {cannedSearches.map((c) => (
              <button
                key={c.query}
                type="button"
                onClick={() => setQ(c.query)}
                aria-pressed={canned?.query === c.query}
                className={cn(
                  "h-8 rounded-md border px-2.5 text-[12.5px]",
                  canned?.query === c.query ? "border-accent bg-accent-soft text-accent-ink" : "border-line text-fg-2 hover:bg-surface-2",
                )}
              >
                {c.query}
              </button>
            ))}
          </div>
          <Tabs items={MODES} value={mode} onChange={setMode} label="Retrieval mode" />
          <p className="flex flex-wrap items-center gap-2 text-[12.5px] text-fg-muted">
            {mode === "keyword" ? <Badge tone="success">Live</Badge> : <Badge mono>Simulated</Badge>}
            {modeNote[mode]}
          </p>
          <div aria-live="polite" className="grid gap-3">
            {results.length === 0 ? (
              <EmptyState
                icon={<Search className="size-5" aria-hidden />}
                title={mode === "keyword" ? "No passages match those words" : "No precomputed results for this query"}
                description={
                  mode === "keyword"
                    ? "Try fewer or different words."
                    : "Vector, hybrid and graph results are precomputed for the suggested queries only. Keyword search works for any text."
                }
              />
            ) : (
              results.map((r, i) => {
                const ex = excerptsById.get(r.id);
                if (!ex) return null;
                return (
                  <div key={r.id} className="grid gap-1.5">
                    <p className="flex flex-wrap items-center gap-2 text-[12px] text-fg-muted">
                      <span className="font-mono text-fg">#{i + 1}</span>
                      <span className="tabular">score {r.score.toFixed(2)}</span>
                      <span>{r.why}</span>
                    </p>
                    <ExcerptCard ex={ex} />
                  </div>
                );
              })
            )}
          </div>
        </div>
      </Panel>
      <Panel
        title="Graph neighbourhood"
        action={
          <label className="flex items-center gap-2 text-[12.5px] text-fg-muted">
            Topic
            <Select
              value={topic}
              onChange={(e) => {
                setTopic(e.target.value as TopicId);
                setPicked(null);
              }}
              className="h-8 w-56"
            >
              {topics.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.label}
                </option>
              ))}
            </Select>
          </label>
        }
      >
        <div className="grid gap-4">
          <div
            className="overflow-x-auto rounded-md border border-line bg-bg-subtle p-2 [&>svg]:min-w-[560px]"
            tabIndex={0}
            role="region"
            aria-label="Graph view. On small screens, scroll sideways. The table below lists the same links."
          >
            <GraphView topic={topic} selected={picked} onSelect={setPicked} />
          </div>
          <p className="flex flex-wrap gap-x-4 gap-y-1 text-[12px] text-fg-muted">
            <span>Solid line: passage covers the topic</span>
            <span className="text-accent-ink">Dashed line: hand-built link between passages</span>
          </p>
          {pickedEx ? <ExcerptCard ex={pickedEx} /> : null}
          <Table aria-label="Graph neighbourhood as a table">
            <THead>
              <tr>
                <TH>Passage</TH>
                <TH className="hidden @3xl:table-cell">Topics</TH>
                <TH>Linked passages</TH>
              </tr>
            </THead>
            <TBody>
              {g.inner.map((e) => (
                <TR key={e.id} selected={e.id === picked}>
                  <TD className="text-[13px]">
                    <button type="button" className="text-left font-medium text-fg hover:underline" onClick={() => setPicked(e.id)}>
                      {shortRef(e)}
                    </button>
                    <span className="block text-[12px] text-fg-muted">{e.heading}</span>
                  </TD>
                  <TD className="hidden text-[12.5px] @3xl:table-cell">{e.topics.map(topicLabel).join(", ")}</TD>
                  <TD className="font-mono text-[12px]">{(e.references ?? []).join(", ") || "None"}</TD>
                </TR>
              ))}
            </TBody>
          </Table>
        </div>
      </Panel>
    </div>
  );
}
