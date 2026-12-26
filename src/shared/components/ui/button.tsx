import type { ComponentProps, ReactNode } from "react";

import { Icon, type IconName } from "@/shared/components/dashboard/icon";
import { DashLink } from "@/shared/components/dashboard/link";
import { cn } from "@/shared/lib/cn";

const variants = {
  /** The page's main action: Volt text on Ink; Ink text on Volt when dark. */
  primary: "bg-btn text-btn-fg hover:bg-btn-hover",
  /** A strong action that isn't the page's main one. */
  dark: "bg-foreground text-background hover:bg-foreground-hover",
  /** Volt in either theme, on dark panels only. */
  volt: "bg-volt text-ink",
  /** Paper in either theme, on dark panels only. */
  paper: "bg-paper text-ink",
  ghost: "shadow-[inset_0_0_0_1.5px_var(--line-strong)] hover:bg-foreground/5",
  ghostOnInk:
    "shadow-[inset_0_0_0_1.5px_rgb(245_243_236/0.18)] hover:bg-paper/10",
  text: "h-control-sm px-1 underline decoration-1 underline-offset-4",
  danger:
    "text-unnotched shadow-[inset_0_0_0_1.5px_var(--unnotched)] hover:bg-unnotched/8",
  dangerSolid: "bg-unnotched text-unnotched-fg",
} as const;

const sizes = {
  sm: "h-control-sm px-3.5 text-ui",
  md: "h-control px-5 text-base",
  /**
   * The one big action of a public page or a login form. Its label may be
   * long, so it wraps on narrow phones instead of leaving the screen.
   */
  lg: "min-h-control-lg max-w-full px-7 py-2 text-base max-sm:shrink max-sm:whitespace-normal",
} as const;

export type ButtonVariant = keyof typeof variants;
export type ButtonSize = keyof typeof sizes;

type OwnProps = {
  variant?: ButtonVariant;
  size?: ButtonSize;
  icon?: IconName;
  iconRight?: IconName;
  full?: boolean;
  className?: string;
  children: ReactNode;
};

/** `group` lets an arrow inside the button move when it is hovered. */
const styles = ({
  variant = "ghost",
  size = "md",
  full,
  className,
}: Omit<OwnProps, "children">) =>
  cn(
    "group inline-flex shrink-0 cursor-pointer items-center justify-center gap-2.5 rounded-control font-semibold whitespace-nowrap transition-[background-color,opacity,transform] duration-150 active:scale-[.98] disabled:cursor-not-allowed disabled:opacity-40 disabled:active:scale-100",
    sizes[size],
    variants[variant],
    full && "w-full",
    className,
  );

function Content({
  size,
  icon,
  iconRight,
  children,
}: Pick<OwnProps, "size" | "icon" | "iconRight" | "children">) {
  const iconSize = size === "sm" ? 16 : 20;
  return (
    <>
      {icon && <Icon name={icon} size={iconSize} />}
      {children}
      {iconRight && <Icon name={iconRight} size={iconSize} />}
    </>
  );
}

/**
 * The one button for every page: public, customer, venue and admin. For a new
 * look, add a variant here instead of another button.
 */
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
      className={styles({ variant, size, full, className })}
      {...props}
    >
      <Content size={size} icon={icon} iconRight={iconRight}>
        {children}
      </Content>
    </button>
  );
}

/** A link that looks like `Button`. */
export function ButtonLink({
  variant,
  size,
  icon,
  iconRight,
  full,
  className,
  children,
  ...props
}: OwnProps & ComponentProps<typeof DashLink>) {
  return (
    <DashLink className={styles({ variant, size, full, className })} {...props}>
      <Content size={size} icon={icon} iconRight={iconRight}>
        {children}
      </Content>
    </DashLink>
  );
}
