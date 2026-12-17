import type { ReactNode } from "react";

import { cn } from "@/shared/lib/cn";

import { Delta, InfoTip } from "./badges";
import { GuardedLink } from "./guarded-link";
import { Icon, type IconName } from "./icon";

const tones = {
  card: {
    frame: "border border-line bg-card",
    label: "text-muted",
    value: "",
  },
  soft: { frame: "bg-block", label: "text-muted", value: "" },
  ink: {
    frame: "bg-ink text-paper",
    label: "text-stone-light",
    value: "text-volt",
  },
} as const;

export type MetricCardProps = {
  label: string;
  value: ReactNode;
  unit?: string;
  icon?: IconName;
  tip?: string;
  delta?: number | null;
  deltaUnit?: string;
  foot?: string;
  href?: string;
  unavailable?: boolean;
  tone?: keyof typeof tones;
  className?: string;
};

export function MetricCard({
  label,
  value,
  unit,
  icon,
  tip,
  delta,
  deltaUnit,
  foot,
  href,
  unavailable,
  tone = "card",
  className,
}: MetricCardProps) {
  const colors = tones[tone];
  const body = (
    <>
      <span
        className={cn(
          "flex items-center gap-1.5 text-[13px] font-semibold",
          colors.label,
        )}
      >
        {icon && <Icon name={icon} size={16} />}
        <span className="min-w-0 flex-1">{label}</span>
      </span>
      <span
        className={cn(
          "font-display text-[22px] leading-none tracking-[-.02em] whitespace-nowrap sm:text-[26px]",
          colors.value,
          unavailable && "text-xl text-muted",
        )}
      >
        {value}
        {unit && (
          <small className="ml-1 font-sans text-sm font-normal tracking-normal text-muted">
            {unit}
          </small>
        )}
      </span>
      <span
        className={cn(
          "flex flex-wrap items-center gap-2 text-xs",
          colors.label,
        )}
      >
        {delta != null && <Delta value={delta} unit={deltaUnit} />}
        {foot}
      </span>
    </>
  );
  const frame = cn(
    "flex min-w-0 flex-col gap-2 rounded-[14px] px-4 py-3.5 sm:px-[18px] sm:py-4",
    colors.frame,
  );
  return (
    <div className={cn("relative min-w-0", className)}>
      {href ? (
        <GuardedLink
          href={href}
          className={cn(
            frame,
            "h-full transition-shadow duration-150 hover:shadow-[inset_0_0_0_1.5px_var(--ink)]",
          )}
        >
          {body}
        </GuardedLink>
      ) : (
        <div className={cn(frame, "h-full")}>{body}</div>
      )}
      {tip && (
        <span className="absolute top-4 right-[18px]">
          <InfoTip text={tip} />
        </span>
      )}
    </div>
  );
}
