"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { SearchX } from "lucide-react";
import { Button, EmptyState, Input, Kbd, PageHeader } from "@/design-system";
import { RiskLegend, Select } from "@/components/app/ui";
import { flags } from "@/fixtures/flags";
import type { Flag, PatternId, SystemId } from "@/fixtures/types";
import { systems, users } from "@/fixtures/world";
import { defaultFilters, filterFlags, patternLabel, userName, type QueueFilters } from "@/lib/derive";
import { useDemo } from "@/lib/store";
import { QueueCards, QueueTable, href } from "./parts/queue";

const statusOptions: { v: QueueFilters["status"]; l: string }[] = [
  { v: "active", l: "Needs review" },
  { v: "all", l: "All statuses" },
  { v: "open", l: "Open" },
  { v: "in-review", l: "In review" },
  { v: "escalated", l: "Escalated" },
  { v: "confirmed", l: "Confirmed" },
  { v: "dismissed", l: "Dismissed" },
];

export function ExceptionQueue() {
  const router = useRouter();
  const demo = useDemo();
  const [f, setFilters] = useState<QueueFilters>(defaultFilters);
  const [sel, setSel] = useState(0);
  const setF = (next: QueueFilters) => {
    setFilters(next);
    setSel(0);
  };
  const statusOf = useMemo(() => (fl: Flag) => demo.flagStatus[fl.id] ?? fl.status, [demo.flagStatus]);
  const items = useMemo(() => filterFlags(flags, f, statusOf), [f, statusOf]);
  const selected = items[Math.min(sel, items.length - 1)];
  const liveRef = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement | null;
      if (el && (el.closest("input, textarea, select, [contenteditable]") || e.metaKey || e.ctrlKey || e.altKey)) return;
      if (e.key === "j" || e.key === "J") {
        e.preventDefault();
        setSel((s) => Math.min(items.length - 1, s + 1));
      } else if (e.key === "k" || e.key === "K") {
        e.preventDefault();
        setSel((s) => Math.max(0, s - 1));
      } else if (e.key === "Enter" && selected && !(el && el.closest("a, button"))) {
        router.push(href(selected));
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [items.length, selected, router]);

  useEffect(() => {
    if (!selected) return;
    document.querySelector(`[data-flag="${selected.id}"]`)?.scrollIntoView({ block: "nearest" });
  }, [selected]);

  const accounts = [...new Map(flags.map((fl) => [fl.user ?? fl.account, fl.user ? userName(fl.user) : fl.account])).entries()].sort(
    (a, b) => a[1].localeCompare(b[1]),
  );
  const changed = JSON.stringify(f) !== JSON.stringify(defaultFilters);

  return (
    <div className="grid gap-4">
      <PageHeader title="Exceptions" description="Ranked by risk. Rules explain why each flag fired; the model score is simulated." />
      <div className="grid grid-cols-2 gap-x-2 gap-y-2.5 rounded-lg border border-line bg-bg-subtle p-3 @3xl:grid-cols-[minmax(0,1.4fr)_repeat(4,minmax(0,1fr))] @3xl:gap-3">
        <label className="col-span-2 grid gap-1 @3xl:col-span-1">
          <span className="text-[12px] font-medium text-fg-2">Search</span>
          <Input type="search" value={f.q} onChange={(e) => setF({ ...f, q: e.target.value })} placeholder="Flag, batch, sample or user" />
        </label>
        <label className="grid gap-1">
          <span className="text-[12px] font-medium text-fg-2">Pattern</span>
          <Select value={f.pattern} onChange={(e) => setF({ ...f, pattern: e.target.value as PatternId | "all" })}>
            <option value="all">All patterns</option>
            {Object.entries(patternLabel).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </Select>
        </label>
        <label className="grid gap-1">
          <span className="text-[12px] font-medium text-fg-2">System</span>
          <Select value={f.system} onChange={(e) => setF({ ...f, system: e.target.value as SystemId | "all" })}>
            <option value="all">All systems</option>
            {systems.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </Select>
        </label>
        <label className="grid gap-1">
          <span className="text-[12px] font-medium text-fg-2">User or account</span>
          <Select value={f.user} onChange={(e) => setF({ ...f, user: e.target.value })}>
            <option value="all">Everyone</option>
            {accounts.map(([id, name]) => (
              <option key={id} value={id}>
                {users.some((u) => u.id === id) ? name : `${name} (account)`}
              </option>
            ))}
          </Select>
        </label>
        <label className="grid gap-1">
          <span className="text-[12px] font-medium text-fg-2">Status</span>
          <Select value={f.status} onChange={(e) => setF({ ...f, status: e.target.value as QueueFilters["status"] })}>
            {statusOptions.map((o) => (
              <option key={o.v} value={o.v}>
                {o.l}
              </option>
            ))}
          </Select>
        </label>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2 text-[12.5px] text-fg-muted">
        <p ref={liveRef} aria-live="polite">
          <span className="tabular text-fg">{items.length}</span> {items.length === 1 ? "flag" : "flags"}
          {selected ? <span className="hidden @3xl:inline">. Selected {selected.id}</span> : null}
        </p>
        <div className="flex items-center gap-4">
          <RiskLegend />
          <span className="hidden items-center gap-1 @3xl:inline-flex">
            <Kbd>J</Kbd> <Kbd>K</Kbd> to move, <Kbd>Enter</Kbd> to open
          </span>
        </div>
      </div>
      {items.length === 0 ? (
        <EmptyState
          icon={<SearchX className="size-5" aria-hidden />}
          title="No flags match these filters"
          description="Try a different pattern or status, or clear the filters to see the full queue."
          action={
            <Button variant="outline" size="sm" onClick={() => setF(defaultFilters)}>
              Clear filters
            </Button>
          }
        />
      ) : (
        <>
          <div className="hidden @3xl:block">
            <QueueTable items={items} selectedId={selected?.id} statusOf={statusOf} />
          </div>
          <div className="@3xl:hidden">
            <QueueCards items={items} selectedId={null} statusOf={statusOf} />
          </div>
        </>
      )}
      {changed && items.length > 0 ? (
        <div>
          <Button variant="ghost" size="sm" onClick={() => setF(defaultFilters)}>
            Clear filters
          </Button>
        </div>
      ) : null}
    </div>
  );
}
