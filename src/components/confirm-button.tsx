"use client";

import { useState, useTransition } from "react";
import type { Result } from "@/lib/types";
import { Dialog } from "./dialog";

/** A button that asks first. */
export function ConfirmButton({
  title, detail, action, onConfirm, className, children,
}: {
  title: string;
  detail: string;
  action: string;
  onConfirm: () => Promise<Result>;
  className?: string;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const [error, setError] = useState("");
  const [busy, startTransition] = useTransition();

  const confirm = () =>
    startTransition(async () => {
      const result = await onConfirm().catch(() => null);
      if (result?.ok) setOpen(false);
      else setError(result?.error ?? "That did not work. Check your connection and try again.");
    });

  return (
    <>
      <button type="button" className={className} onClick={() => { setError(""); setOpen(true); }}>{children}</button>
      {open && (
        <Dialog title={title} onClose={() => setOpen(false)}>
          <p className="mt-3">{detail}</p>
          {error && <p role="alert" className="mt-3 text-bad">{error}</p>}
          <div className="mt-6 flex flex-wrap gap-3">
            <button type="button" className="btn btn-line" onClick={() => setOpen(false)}>Keep it</button>
            <button type="button" className="btn btn-bad" disabled={busy} onClick={confirm}>{busy ? "Deleting…" : action}</button>
          </div>
        </Dialog>
      )}
    </>
  );
}
