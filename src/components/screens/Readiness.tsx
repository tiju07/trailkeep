"use client";

import { useState } from "react";
import { MessageSquareText } from "lucide-react";
import { Badge, Button, PageHeader, cn } from "@/design-system";
import { ExcerptCard, Panel, SimulatedNote } from "@/components/app/ui";
import { gapReport, inspectorQa } from "@/fixtures/readiness";
import { excerptsById } from "@/fixtures/regulations";
import { useStreamedText } from "@/lib/simulate";
import { GapTable, ObservationChart } from "./parts/readiness";
import { CitationChip } from "./parts/case";

function InspectorQa() {
  const [sel, setSel] = useState(inspectorQa[0]?.id ?? "");
  const [asked, setAsked] = useState<string | null>(null);
  const [cite, setCite] = useState<string | null>(null);
  const qa = inspectorQa.find((x) => x.id === sel);
  const stream = useStreamedText(qa?.answer ?? "", asked === sel);
  const citeEx = cite ? excerptsById.get(cite) : undefined;
  return (
    <div className="grid gap-4 @4xl:grid-cols-[300px_minmax(0,1fr)]">
      <ul className="grid content-start gap-1.5" aria-label="Practice questions">
        {inspectorQa.map((x) => (
          <li key={x.id}>
            <button
              type="button"
              aria-pressed={sel === x.id}
              onClick={() => {
                setSel(x.id);
                setAsked(null);
                setCite(null);
              }}
              className={cn(
                "w-full rounded-md border px-3 py-2 text-left text-[13px]",
                sel === x.id ? "border-accent bg-accent-soft/60 text-fg" : "border-line text-fg-2 hover:bg-surface-2",
              )}
            >
              {x.question}
            </button>
          </li>
        ))}
      </ul>
      {qa ? (
        <div className="grid content-start gap-3 rounded-lg border border-line p-4">
          <p className="text-[13px]">
            <span className="label mr-2">Inspector</span>
            <span className="text-fg">{qa.question}</span>
          </p>
          {asked === sel ? (
            <div className="grid gap-3" aria-live="polite">
              <p className="text-[13.5px] leading-relaxed text-fg-2">
                <span className="label mr-2">Draft answer</span>
                {stream.visible}
              </p>
              {stream.done ? (
                <>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="mr-1 text-[12px] text-fg-muted">Cites</span>
                    {qa.citationIds.map((c) => (
                      <CitationChip key={c} id={c} onOpen={(id) => setCite(id === cite ? null : id)} active={c === cite} />
                    ))}
                    {qa.sopIds.map((s) => (
                      <Badge key={s} mono>
                        {s}
                      </Badge>
                    ))}
                  </div>
                  {citeEx ? <ExcerptCard ex={citeEx} checked /> : null}
                  <SimulatedNote>The answer is a stored draft for practice. No model was called.</SimulatedNote>
                </>
              ) : null}
            </div>
          ) : (
            <div>
              <Button
                size="sm"
                variant="secondary"
                leading={<MessageSquareText className="size-4" aria-hidden />}
                onClick={() => setAsked(sel)}
              >
                Draft an answer
              </Button>
            </div>
          )}
        </div>
      ) : null}
    </div>
  );
}

export function Readiness() {
  const gaps = gapReport.filter((g) => g.status !== "Covered").length;
  return (
    <div className="grid gap-5">
      <PageHeader
        title="Inspection readiness"
        description={`Regulator themes compared with the lab's 12 SOPs. ${gaps} themes need work.`}
      />
      <div className="grid gap-4 @4xl:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]">
        <Panel title="Observation themes" action={<Badge mono>Simulated</Badge>}>
          <ObservationChart />
          <p className="mt-3 text-[12px] text-fg-muted">Counts from a synthetic set of 120 inspection reports. Not real data.</p>
        </Panel>
        <Panel title="Gap report" bodyClassName="p-0 [&>div]:rounded-none [&>div]:border-0">
          <GapTable />
        </Panel>
      </div>
      <Panel title="Mock inspector questions">
        <InspectorQa />
      </Panel>
    </div>
  );
}
