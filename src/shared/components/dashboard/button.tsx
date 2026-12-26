import type { ComponentProps, ReactNode } from "react";

import { cn } from "@/shared/lib/cn";

import { DashLink } from "./link";
import { Icon, type IconName } from "./icon";

/** The notched corner of a page's main button. Its focus ring sits inside,
 * because the cut would hide one outside. */
const CUT =
  "pr-7 [clip-path:polygon(0_0,100%_0,100%_calc(100%-14px),calc(100%-8px)_100%,0_100%)] focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-current";

const variants = {
  primary: `bg-btn font-semibold text-btn-fg hover:bg-btn-hover ${CUT}`,
  dark: "bg-foreground text-background hover:bg-foreground-hover",
  volt: `bg-volt font-semibold text-ink ${CUT}`,
  paper: "bg-paper text-ink",
  ghost: "shadow-[inset_0_0_0_1.5px_var(--line-strong)] hover:bg-foreground/5",
  ghostOnInk:
    "shadow-[inset_0_0_0_1.5px_rgb(245_243_236/0.18)] hover:bg-paper/10",
  text: "h-10 px-1 underline decoration-1 underline-offset-4",
  danger:
    "text-unnotched shadow-[inset_0_0_0_1.5px_var(--unnotched)] hover:bg-unnotched/8",
  dangerSolid: "bg-unnotched text-unnotched-fg",
} as const;

const sizes = {
  sm: "h-control-sm px-3.5 text-ui",
  md: "h-control px-5 text-base",
  lg: "h-control-lg px-5 text-[17px]",
} as const;

export type ButtonVariant = keyof typeof variants;

type OwnProps = {
  variant?: ButtonVariant;
  size?: keyof typeof sizes;
  icon?: IconName;
  iconRight?: IconName;
  full?: boolean;
  children: ReactNode;
};

const styles = ({
  variant = "ghost",
  size = "md",
  full,
  className,
}: OwnProps & { className?: string }) =>
  cn(
    "inline-flex shrink-0 cursor-pointer items-center justify-center gap-2.5 rounded-control font-semibold whitespace-nowrap transition-[background-color,opacity,transform] duration-150 active:scale-[.98] disabled:cursor-not-allowed disabled:opacity-40 disabled:active:scale-100",
    sizes[size],
    variants[variant],
    full && "w-full",
    className,
  );

const iconSize = (size: OwnProps["size"]) => (size === "sm" ? 16 : 20);

export function Button({
  variant,
  size,
  icon,
  iconRight,
  full,
  className,
  children,
  type = "button",
  ...props
}: OwnProps & ComponentProps<"button">) {
  return (
    <button
      type={type}
      className={styles({ variant, size, full, className, children })}
      {...props}
    >
      {icon && <Icon name={icon} size={iconSize(size)} />}
      {children}
      {iconRight && <Icon name={iconRight} size={iconSize(size)} />}
    </button>
  );
}

export function ButtonLink({
  variant,
  size,
  icon,
  iconRight,
  full,
  className,
  children,
  href,
}: OwnProps & { href: string; className?: string }) {
  return (
    <DashLink
      href={href}
      className={styles({ variant, size, full, className, children })}
    >
      {icon && <Icon name={icon} size={iconSize(size)} />}
      {children}
      {iconRight && <Icon name={iconRight} size={iconSize(size)} />}
    </DashLink>
  );
}
