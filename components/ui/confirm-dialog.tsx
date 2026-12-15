"use client";

import { useEffect, useLayoutEffect, useRef } from "react";
import { cn } from "@/lib/utils";

/**
 * Accessible modal built on the native <dialog> element
 * (focus trapping, Esc to close and inert background come for free).
 */
export function Dialog({
  open,
  onClose,
  title,
  description,
  children,
  className,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (open && !el.open) el.showModal();
    if (!open && el.open) el.close();
  }, [open]);

  // Close when the page is hidden by a navigation (React Activity keeps it mounted).
  const onCloseRef = useRef(onClose);
  useEffect(() => {
    onCloseRef.current = onClose;
  });
  useLayoutEffect(() => {
    const el = ref.current;
    return () => {
      if (el?.open) {
        el.close();
        onCloseRef.current();
      }
    };
  }, []);

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(e) => {
        // click on the backdrop closes
        if (e.target === ref.current) onClose();
      }}
      aria-labelledby="dialog-title"
      className={cn(
        "m-auto w-[calc(100%-2rem)] max-w-md rounded-3xl border bg-popover p-0 text-popover-foreground shadow-2xl backdrop:bg-black/70 backdrop:backdrop-blur-sm open:animate-rise",
        className,
      )}
    >
      <div className="p-6">
        <h2 id="dialog-title" className="font-display text-3xl leading-none font-extrabold uppercase italic">
          {title}
        </h2>
        {description && <div className="mt-2 text-sm text-muted-foreground">{description}</div>}
        <div className="mt-6">{children}</div>
      </div>
    </dialog>
  );
}
