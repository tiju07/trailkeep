/* "How the full system is designed" diagram, inline SVG in the Foundry style. The public demo runs none of it. */

type Box = { x: number; y: number; w: number; h: number; title: string; sub: string; accent?: boolean };

const boxes: Box[] = [
  { x: 10, y: 40, w: 170, h: 220, title: "Source systems", sub: "" },
  { x: 230, y: 110, w: 190, h: 80, title: "Ingestion", sub: "Common event model" },
  { x: 470, y: 20, w: 200, h: 80, title: "Detection", sub: "Rules + anomaly scores" },
  { x: 470, y: 200, w: 200, h: 80, title: "PostgreSQL", sub: "Events, flags, audit log" },
  { x: 720, y: 20, w: 230, h: 80, title: "Review desk", sub: "Next.js, e-signatures", accent: true },
  { x: 720, y: 150, w: 230, h: 80, title: "Investigation agent", sub: "LangGraph, draft only" },
  { x: 720, y: 280, w: 230, h: 80, title: "On-prem model", sub: "vLLM on Kubernetes" },
  { x: 470, y: 330, w: 200, h: 80, title: "GraphRAG knowledge base", sub: "pgvector + graph" },
];
const sources = ["CDS North (CSV)", "CDS South (JSON)", "LIMS (XML)", "HPLC-07 log (text)"];
const lines: [number, number, number, number, boolean?][] = [
  [180, 150, 230, 150],
  [420, 150, 445, 150],
  [445, 60, 445, 240],
  [445, 60, 470, 60],
  [445, 240, 470, 240],
  [670, 60, 720, 60],
  [570, 100, 570, 200],
  [670, 240, 695, 240],
  [695, 60, 695, 190],
  [695, 190, 720, 190],
  [835, 230, 835, 280, true],
  [720, 210, 708, 210],
  [708, 210, 708, 370],
  [708, 370, 670, 370],
];

export function Architecture() {
  return (
    <figure className="grid gap-4">
      <div className="overflow-x-auto rounded-lg border border-line bg-bg-subtle p-4" tabIndex={0} role="region" aria-label="Architecture diagram. On small screens, scroll sideways.">
        <svg viewBox="0 0 960 420" className="h-auto w-full min-w-[640px]" role="img" aria-labelledby="arch-title arch-desc">
          <title id="arch-title">How the full system is designed</title>
          <desc id="arch-desc">
            Four lab systems feed an ingestion service that maps every export into one common event model. Detection rules and anomaly scores write flags to PostgreSQL, which also holds the hash-chained audit log. Reviewers work in the review desk. The investigation agent reads events and a GraphRAG knowledge base, uses an on-premises model served by vLLM, and can only draft.
          </desc>
          <defs>
            <marker id="arch-arrow" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto">
              <path d="M0 0 8 4 0 8z" fill="var(--fg-muted)" />
            </marker>
          </defs>
          {lines.map(([x1, y1, x2, y2, dashed], i) => (
            <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="var(--fg-muted)" strokeWidth="1.25" strokeDasharray={dashed ? "4 3" : undefined} markerEnd={[0, 3, 4, 5, 6, 9, 10, 13].includes(i) ? "url(#arch-arrow)" : undefined} />
          ))}
          {boxes.map((b) => (
            <g key={b.title}>
              <rect x={b.x} y={b.y} width={b.w} height={b.h} rx="8" fill="var(--surface)" stroke={b.accent ? "var(--accent)" : "var(--line-strong)"} strokeWidth={b.accent ? 1.5 : 1} />
              <text x={b.x + 14} y={b.y + 28} fontSize="14" fontWeight="500" fill="var(--fg)">
                {b.title}
              </text>
              {b.sub ? (
                <text x={b.x + 14} y={b.y + 52} fontSize="12" fill="var(--fg-muted)" fontFamily="var(--font-mono)">
                  {b.sub}
                </text>
              ) : null}
            </g>
          ))}
          {sources.map((s, i) => (
            <g key={s}>
              <rect x={24} y={78 + i * 44} width={142} height={32} rx="4" fill="var(--surface-2)" stroke="var(--line)" />
              <text x={34} y={99 + i * 44} fontSize="11.5" fill="var(--fg-2)" fontFamily="var(--font-mono)">
                {s}
              </text>
            </g>
          ))}
        </svg>
      </div>
      <figcaption className="text-sm text-fg-muted">How the full system is designed. The public demo runs none of these services: every screen is driven by static, simulated fixtures in your browser.</figcaption>
    </figure>
  );
}
