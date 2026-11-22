/* Presentational pieces shared by the /app screens and the walkthrough scenes. Kept apart from the page
 * modules so the landing page only loads what the walkthrough renders. */
import type { ReactNode } from "react";
import { CheckCircle2 } from "lucide-react";
import { cn } from "@/design-system";
import { SimulatedNote } from "@/components/app/ui";
import type { LabUser } from "@/fixtures/types";
import { fmtDate, fmtTime } from "@/lib/derive";

/** The signature manifestation: printed name, date and time, and meaning, as Part 11 style controls describe. */
export function Manifestation({ signer, at, meaning }: { signer: LabUser; at: string; meaning: string }) {
  return (
    <dl className="grid grid-cols-[112px_minmax(0,1fr)] gap-x-3 gap-y-1.5 rounded-md border border-line bg-bg-subtle px-3.5 py-3 text-[13px]">
      <dt className="text-fg-muted">Printed name</dt>
      <dd className="font-medium text-fg">{signer.name}</dd>
      <dt className="text-fg-muted">Role</dt>
      <dd className="text-fg-2">{signer.role}</dd>
      <dt className="text-fg-muted">Date and time</dt>
      <dd className="tabular text-fg-2">
        {fmtDate(at)}, {fmtTime(at)} UTC
      </dd>
      <dt className="text-fg-muted">Meaning</dt>
      <dd className="text-fg-2">{meaning}</dd>
    </dl>
  );
}
/** Static signature form, used inside the dialog and by the walkthrough. */
export function SignatureForm({
  signer,
  at,
  meaning,
  reason,
  password,
  state,
  passwordSlot,
  actions,
}: {
  signer: LabUser;
  at: string;
  meaning: string;
  reason: string;
  password?: number;
  state: "idle" | "running" | "done";
  passwordSlot?: ReactNode;
  actions?: ReactNode;
}) {
  return (
    <div className="grid gap-4">
      <Manifestation signer={signer} at={at} meaning={meaning} />
      <div className="grid gap-1 text-[13px]">
        <span className="font-medium text-fg">Reason</span>
        <p className="rounded-md border border-line px-3 py-2 text-fg-2">{reason}</p>
      </div>
      {state === "done" ? (
        <div className="grid gap-2 rounded-md border border-success/30 bg-success-soft px-3.5 py-3" role="status">
          <p className="flex items-center gap-2 text-[13.5px] font-medium text-success">
            <CheckCircle2 className="size-4" aria-hidden /> Signed and added to the audit log
          </p>
          <SimulatedNote>No password was checked or stored. The new log entry is hashed for real in your browser.</SimulatedNote>
        </div>
      ) : (
        (passwordSlot ?? (
          <div className="grid gap-1.5">
            <span className="text-[13px] font-medium text-fg">Password</span>
            <div className="flex h-9 items-center rounded-md border border-accent px-3 font-mono text-[15px] tracking-[0.2em] text-fg shadow-[0_0_0_3px_var(--accent-ring)]">
              {"•".repeat(password ?? 0)}
              {state === "idle" ? <span aria-hidden className="ml-px inline-block h-4 w-[2px] bg-accent" /> : null}
            </div>
          </div>
        ))
      )}
      {actions}
    </div>
  );
}
export type Decision = "confirmed" | "dismissed" | "escalated";
export const decisionMeaning: Record<Decision, string> = {
  confirmed: "Review. I confirm this flag is a data integrity concern.",
  dismissed: "Review. I dismiss this flag as a false alarm.",
  escalated: "Review. I escalate this flag to an investigation case.",
};
export const decisionLabel: Record<Decision, string> = { confirmed: "Confirm", dismissed: "Dismiss", escalated: "Escalate" };
/** Static decision form, shared by the flag page and the walkthrough. */
export function DecisionForm({
  decision,
  reason,
  error,
  onDecision,
  reasonSlot,
  submit,
  pressed,
}: {
  decision: Decision | null;
  reason?: string;
  error?: string;
  onDecision?: (d: Decision) => void;
  reasonSlot?: ReactNode;
  submit?: ReactNode;
  pressed?: Decision | null;
}) {
  return (
    <div className="grid gap-3">
      <div role="group" aria-label="Decision" className="grid grid-cols-3 gap-1.5">
        {(Object.keys(decisionLabel) as Decision[]).map((d) => (
          <button
            key={d}
            type="button"
            data-demo={`decision-${d}`}
            aria-pressed={decision === d}
            onClick={() => onDecision?.(d)}
            className={cn(
              "h-9 rounded-md border text-[13px] font-medium transition-colors",
              decision === d
                ? d === "dismissed"
                  ? "border-fg-2 bg-surface-3 text-fg"
                  : d === "confirmed"
                    ? "border-danger bg-danger-soft text-danger"
                    : "border-accent bg-accent-soft text-accent-ink"
                : "border-line text-fg-2 hover:bg-surface-2",
              pressed === d && "scale-[0.97]",
            )}
          >
            {decisionLabel[d]}
          </button>
        ))}
      </div>
      {reasonSlot ?? (
        <div className="grid gap-1.5">
          <span className="text-[13px] font-medium text-fg">Reason (required)</span>
          <p
            className={cn(
              "min-h-[72px] rounded-md border px-3 py-2 text-[13px] leading-6 text-fg",
              reason ? "border-accent shadow-[0_0_0_3px_var(--accent-ring)]" : "border-line-strong text-fg-faint",
            )}
          >
            {reason || "Why are you making this decision?"}
          </p>
        </div>
      )}
      {error ? (
        <p role="alert" className="text-[12px] text-danger">
          {error}
        </p>
      ) : null}
      {submit}
    </div>
  );
}
