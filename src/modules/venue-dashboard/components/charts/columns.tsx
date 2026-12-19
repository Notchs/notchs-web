import { cn } from "@/shared/lib/cn";

export type Column = {
  label: string;
  value: number;
  /** The Ink part at the bottom of a split column; the rest is grey. */
  lower?: number;
  /** Shown above the column. */
  valueLabel?: string;
  /** Grey instead of Ink, e.g. a week that isn't over. */
  muted?: boolean;
};

/**
 * A few columns with their numbers printed on them, so nothing needs a hover.
 * For many days with an axis, use StackedBars.
 */
export function Columns({
  items,
  label,
  height = 170,
  axis,
  dense = false,
}: {
  items: Column[];
  label: string;
  height?: number;
  /** A few marks along the bottom instead of one label per column. */
  axis?: readonly string[];
  dense?: boolean;
}) {
  const top = Math.max(1, ...items.map((item) => item.value));
  const gap = dense ? "gap-1" : "gap-2.5 sm:gap-4";
  return (
    <div className="flex flex-col gap-2">
      <div
        role="img"
        aria-label={label}
        style={{ height }}
        className={cn("flex items-end border-b border-ink/16", gap)}
      >
        {items.map((item) => (
          <div
            key={item.label}
            title={`${item.label} · ${item.valueLabel ?? item.value}`}
            className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-1.5"
          >
            {item.valueLabel && (
              <b className="font-mono text-[10px] font-normal whitespace-nowrap sm:text-xs">
                {item.valueLabel}
              </b>
            )}
            <div
              className={cn(
                "flex w-full max-w-18 flex-none flex-col gap-0.5 overflow-hidden",
                dense ? "rounded-t-[3px]" : "rounded-t",
              )}
              style={{ height: `${(84 * item.value) / top}%` }}
            >
              {item.lower == null ? (
                <span
                  className={cn(
                    "flex-1",
                    item.muted ? "bg-stone-light" : "bg-ink",
                  )}
                />
              ) : (
                <>
                  <span
                    className="bg-stone-light"
                    style={{ flexGrow: item.value - item.lower }}
                  />
                  <span className="bg-ink" style={{ flexGrow: item.lower }} />
                </>
              )}
            </div>
          </div>
        ))}
      </div>
      <div
        aria-hidden="true"
        className={cn(
          "flex text-[11px] text-muted sm:text-xs",
          axis ? "justify-between font-mono" : gap,
        )}
      >
        {axis
          ? axis.map((mark) => <span key={mark}>{mark}</span>)
          : items.map((item) => (
              <span key={item.label} className="min-w-0 flex-1 text-center">
                {item.label}
              </span>
            ))}
      </div>
    </div>
  );
}
