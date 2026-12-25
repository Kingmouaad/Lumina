"use client";

import { useEffect, useRef } from "react";

/**
 * The browser's own <dialog>: it keeps the focus inside, closes on Escape and gives the focus
 * back at the end. Render it to open it, stop rendering it to close.
 */
export function Dialog({ title, onClose, children }: { title: string; onClose: () => void; children: React.ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  return (
    <dialog
      ref={ref}
      aria-label={title}
      onCancel={(event) => {
        // Closing the file picker sends a "cancel" too, and that one bubbles up to here.
        if (event.target !== event.currentTarget) return;
        event.preventDefault();
        onClose();
      }}
      className="m-auto max-h-[90dvh] w-[min(520px,calc(100vw-32px))] overflow-y-auto bg-white p-6 text-start text-ink backdrop:bg-ink/60 md:p-8"
    >
      <h2 className="title text-[32px]">{title}</h2>
      {children}
    </dialog>
  );
}
