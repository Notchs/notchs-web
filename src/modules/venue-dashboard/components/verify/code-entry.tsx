"use client";

import { cn } from "@/shared/lib/cn";

import { content } from "../../content";
import { Button } from "@/shared/components/dashboard/button";
import { Card } from "@/shared/components/dashboard/card";

const copy = content.verify;
export const CODE_LENGTH = 4;
const DIGITS = ["1", "2", "3", "4", "5", "6", "7", "8", "9"];

/** A large field on bigger screens, and boxes with a keypad on phones. */
export function CodeEntry({
  code,
  busy,
  invalid,
  hint,
  onChange,
  onSubmit,
}: {
  code: string;
  busy: boolean;
  invalid: boolean;
  /** Example data only. */
  hint?: string;
  onChange: (code: string) => void;
  onSubmit: () => void;
}) {
  const change = (next: string) =>
    onChange(next.replace(/\D/g, "").slice(0, CODE_LENGTH));
  const isFull = code.length === CODE_LENGTH;
  const key =
    "h-15 cursor-pointer rounded-xl bg-card text-2xl font-semibold shadow-[0_1px_0_rgb(15_15_20/0.12)] active:bg-block focus-visible:outline-2";

  return (
    <Card className="gap-4 p-5 max-sm:border-0 max-sm:bg-transparent max-sm:p-0 sm:p-7">
      <div className="flex flex-col gap-1.5">
        <h2 className="m-0 text-[19px] leading-[1.2] font-bold sm:font-display sm:text-2xl sm:font-normal sm:tracking-[-.02em]">
          {copy.title}
        </h2>
        <span className="text-sm text-muted sm:text-[15px]">{copy.intro}</span>
      </div>

      <form
        className="flex flex-wrap gap-3 max-sm:hidden"
        onSubmit={(event) => {
          event.preventDefault();
          onSubmit();
        }}
      >
        <input
          aria-label={copy.label}
          aria-invalid={invalid || undefined}
          inputMode="numeric"
          autoComplete="off"
          maxLength={CODE_LENGTH}
          placeholder="0000"
          value={code}
          onChange={(event) => change(event.target.value)}
          className="h-18 min-w-0 flex-1 rounded-[10px] bg-card px-5 font-mono text-[40px] font-bold tracking-[.35em] shadow-[inset_0_0_0_2px_var(--ink)] outline-none focus:shadow-[inset_0_0_0_3px_var(--ink),0_0_0_4px_var(--volt)] aria-invalid:shadow-[inset_0_0_0_2px_var(--unnotched)]"
        />
        <Button
          type="submit"
          variant="primary"
          disabled={busy}
          className="h-18 px-8 text-lg"
        >
          {copy.check}
        </Button>
      </form>

      <div className="flex flex-col gap-4 sm:hidden">
        <div
          role="status"
          aria-label={copy.entered(code)}
          className="grid grid-cols-4 gap-2.5"
        >
          {Array.from({ length: CODE_LENGTH }, (_, index) => (
            <span
              key={index}
              className={cn(
                "grid h-17 place-items-center rounded-xl bg-card font-mono text-3xl font-bold shadow-[inset_0_0_0_1px_rgb(15_15_20/0.2)]",
                invalid && "shadow-[inset_0_0_0_2px_var(--unnotched)]",
                index === code.length &&
                  "shadow-[inset_0_0_0_2.5px_var(--ink)]",
              )}
            >
              {code[index]}
            </span>
          ))}
        </div>
        <div className="grid grid-cols-3 gap-2">
          {DIGITS.map((digit) => (
            <button
              key={digit}
              type="button"
              className={key}
              onClick={() => change(code + digit)}
            >
              {digit}
            </button>
          ))}
          <button
            type="button"
            aria-label={copy.deleteDigit}
            className={cn(key, "bg-transparent shadow-none")}
            onClick={() => change(code.slice(0, -1))}
          >
            ⌫
          </button>
          <button
            type="button"
            className={key}
            onClick={() => change(`${code}0`)}
          >
            0
          </button>
          <button
            type="button"
            disabled={!isFull || busy}
            className={cn(
              key,
              "bg-block text-base text-muted shadow-none",
              isFull && "bg-ink text-volt active:bg-graphite",
            )}
            onClick={onSubmit}
          >
            {copy.checkShort}
          </button>
        </div>
      </div>

      {hint && <span className="text-[13px] text-muted">{hint}</span>}
    </Card>
  );
}
