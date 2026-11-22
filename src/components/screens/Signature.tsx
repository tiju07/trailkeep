"use client";

import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { CheckCircle2, Loader2, PenLine } from "lucide-react";
import { Button, Field, Input, Textarea } from "@/design-system";
import { SimulatedNote } from "@/components/app/ui";
import type { LabUser } from "@/fixtures/types";
import { useSimulatedAction } from "@/lib/simulate";
import type { Signature } from "@/lib/store";
import { DecisionForm, Manifestation, SignatureForm, decisionLabel, decisionMeaning, type Decision } from "./parts/signature";

/** Modal e-signature dialog built on the native <dialog> element (focus trap and Escape for free). */
export function SignatureDialog({
  open,
  onClose,
  onSigned,
  signer,
  meaning,
  reason,
  title,
}: {
  open: boolean;
  onClose: () => void;
  onSigned: (sig: Signature) => Promise<void> | void;
  signer: LabUser;
  meaning: string;
  reason: string;
  title: string;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | undefined>();
  const [at, setAt] = useState("");
  const sim = useSimulatedAction(1300);
  const headingId = useId();

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) {
      setAt(new Date().toISOString().slice(0, 19) + "Z");
      setPassword("");
      setError(undefined);
      sim.reset();
      d.showModal();
    } else if (!open && d.open) d.close();
    // sim.reset is stable; re-running on it would reset a finished signature
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!password) {
      setError("Enter your password to sign. In this demo any text works.");
      return;
    }
    setError(undefined);
    await sim.run(() => onSigned({ name: signer.name, meaning, at, reason }));
  };

  return (
    <dialog
      ref={ref}
      aria-labelledby={headingId}
      onClose={onClose}
      onCancel={(e) => sim.state === "running" && e.preventDefault()}
      className="m-auto w-[min(480px,calc(100vw-24px))] rounded-xl border border-line bg-surface p-0 text-fg-2 shadow-pop backdrop:bg-[var(--overlay)]"
    >
      <form onSubmit={submit} className="grid gap-4 p-5">
        <div className="flex items-start gap-3">
          <span className="grid size-9 shrink-0 place-items-center rounded-md border border-line bg-surface-2 text-fg">
            <PenLine className="size-4" aria-hidden />
          </span>
          <div>
            <h2 id={headingId} className="text-[16px] font-medium text-fg">
              {title}
            </h2>
            <p className="text-[13px] text-fg-muted">Your signature is linked to this record and cannot be reused.</p>
          </div>
        </div>
        {at ? (
          <SignatureForm
            signer={signer}
            at={at}
            meaning={meaning}
            reason={reason}
            state={sim.state}
            passwordSlot={
              <Field label="Password" error={error} hint="Type anything. Nothing is checked, sent or stored.">
                {(id) => (
                  <Input
                    id={id}
                    type="password"
                    autoComplete="off"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    aria-invalid={!!error}
                    disabled={sim.state === "running"}
                    autoFocus
                  />
                )}
              </Field>
            }
          />
        ) : null}
        <div className="flex justify-end gap-2">
          {sim.state === "done" ? (
            <Button type="button" onClick={onClose}>
              Done
            </Button>
          ) : (
            <>
              <Button type="button" variant="ghost" onClick={onClose} disabled={sim.state === "running"}>
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={sim.state === "running"}
                leading={sim.state === "running" ? <Loader2 className="size-4 animate-spin" aria-hidden /> : undefined}
              >
                {sim.state === "running" ? "Signing" : "Sign"}
              </Button>
            </>
          )}
        </div>
      </form>
    </dialog>
  );
}

/** Interactive decision panel: decision, required reason, then the e-signature dialog. */
export function DecisionPanel({
  signer,
  current,
  signed,
  onSigned,
}: {
  signer: LabUser;
  current: string;
  signed?: Signature;
  onSigned: (d: Decision, sig: Signature) => Promise<void>;
}) {
  const [decision, setDecision] = useState<Decision | null>(null);
  const [reason, setReason] = useState("");
  const [error, setError] = useState<string | undefined>();
  const [open, setOpen] = useState(false);

  // Keep the dialog mounted until the reviewer closes it, so the signed state stays visible.
  if (signed && !open) {
    return (
      <div className="grid gap-3">
        <p className="flex items-center gap-2 text-[13.5px] font-medium text-fg">
          <CheckCircle2 className="size-4 text-success" aria-hidden /> Decision signed
        </p>
        <Manifestation signer={signer} at={signed.at} meaning={signed.meaning} />
        <p className="text-[13px] text-fg-2">Reason: {signed.reason}</p>
        <SimulatedNote />
      </div>
    );
  }

  return (
    <>
      <DecisionForm
        decision={decision}
        onDecision={(d) => {
          setDecision(d);
          setError(undefined);
        }}
        reasonSlot={
          <Field label="Reason (required)" hint="Stored with your signature in the audit log.">
            {(id) => (
              <Textarea
                id={id}
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="Why are you making this decision?"
                aria-invalid={!!error && !reason.trim()}
                rows={3}
              />
            )}
          </Field>
        }
        error={error}
        submit={
          <Button
            className="w-full"
            leading={<PenLine className="size-4" aria-hidden />}
            onClick={() => {
              if (!decision) return setError("Choose Confirm, Dismiss or Escalate.");
              if (reason.trim().length < 5) return setError("Enter a reason of at least 5 characters. It is stored with your signature.");
              setOpen(true);
            }}
          >
            Sign decision
          </Button>
        }
      />
      <p className="mt-2 text-[12px] text-fg-muted">Current status: {current}. Signing changes it for this visit only.</p>
      {decision ? (
        <SignatureDialog
          open={open}
          onClose={() => setOpen(false)}
          signer={signer}
          meaning={decisionMeaning[decision]}
          reason={reason.trim()}
          title={`${decisionLabel[decision]} flag`}
          onSigned={(sig) => onSigned(decision, sig)}
        />
      ) : null}
    </>
  );
}
