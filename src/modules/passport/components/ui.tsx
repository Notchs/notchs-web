"use client";

import { useId, type ComponentProps, type ReactNode } from "react";

import { cn } from "@/shared/lib/cn";
import { Button } from "@/shared/components/ui/button";

/** Text inputs, selects and date fields in the passport. */
export const fieldClass =
  "min-h-12 min-w-0 rounded-xl border border-line bg-background px-3 text-[.9375rem] text-foreground";

/** A card with a heading: every block on the profile page. */
export function Section({
  title,
  description,
  className,
  children,
}: {
  title: string;
  description?: ReactNode;
  className?: string;
  children?: ReactNode;
}) {
  const titleId = useId();
  return (
    <section
      aria-labelledby={titleId}
      className={cn(
        "flex flex-col gap-3 rounded-[20px] border border-line bg-card p-4 sm:p-6",
        className,
      )}
    >
      <h2 id={titleId} className="font-display text-lg font-extrabold">
        {title}
      </h2>
      {description && (
        <p className="text-[.9375rem] text-muted">{description}</p>
      )}
      {children}
    </section>
  );
}

/** An on/off switch. Label it with `aria-labelledby` or `aria-label`. */
export function Switch({
  checked,
  className,
  ...props
}: Omit<ComponentProps<"button">, "role" | "type"> & { checked: boolean }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      className={cn(
        "flex h-8 w-14 flex-none cursor-pointer rounded-full p-1 transition-colors disabled:cursor-default disabled:opacity-60",
        checked ? "justify-end bg-foreground" : "justify-start bg-muted/40",
        className,
      )}
      {...props}
    >
      <span
        className={cn(
          "size-6 rounded-full",
          checked ? "bg-volt" : "bg-background",
        )}
      />
    </button>
  );
}

/** "Remove your photo?" with Yes and Cancel, in place of the button that asked. */
export function ConfirmRow({
  question,
  confirm,
  cancel,
  busy,
  onConfirm,
  onCancel,
}: {
  question: string;
  confirm: string;
  cancel: string;
  busy?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  return (
    <div
      role="group"
      aria-label={question}
      className="flex flex-wrap items-center gap-3"
    >
      <p className="font-semibold">{question}</p>
      <Button variant="dark" onClick={onConfirm} disabled={busy}>
        {confirm}
      </Button>
      <Button onClick={onCancel} disabled={busy}>
        {cancel}
      </Button>
    </div>
  );
}
