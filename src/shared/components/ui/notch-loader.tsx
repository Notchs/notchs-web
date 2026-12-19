import { cn } from "@/shared/lib/cn";

import styles from "./notch-loader.module.css";

type NotchLoaderProps = {
  /** "lg" = Cut-in N (full page / splash). "sm" = Tally (buttons, cards, inline). */
  size?: "lg" | "sm";
  /** Text for screen readers. Also shown under the lg loader if showLabel is true. */
  label?: string;
  showLabel?: boolean;
  className?: string;
};

/**
 * Notchs brand loader.
 * - lg: a Volt block on Ink, two notches get cut in, and it becomes the Notch-N logo.
 * - sm: tally marks (4 bars + 1 slash) for small spaces where the N is too small.
 * Shows nothing for the first 300 ms, so fast loads don't flash a loader.
 * Always on Ink: use `NotchLoaderScreen` for a whole page.
 */
export function NotchLoader({
  size = "lg",
  label = "Loading",
  showLabel = false,
  className,
}: NotchLoaderProps) {
  return (
    <span
      role="status"
      aria-live="polite"
      className={cn(styles.root, size === "lg" && styles.lg, className)}
    >
      {size === "lg" ? (
        <svg className={styles.mark} viewBox="0 0 24 24" aria-hidden="true">
          <rect
            className={styles.block}
            x="0"
            y="0"
            width="24"
            height="24"
            rx="4"
          />
          <polygon className={styles.notchTop} points="8.75,0 18,0 18,16.02" />
          <polygon
            className={styles.notchBottom}
            points="6,7.98 6,24 15.25,24"
          />
        </svg>
      ) : (
        <span className={styles.tally} aria-hidden="true">
          <span className={styles.bar} />
          <span className={styles.bar} />
          <span className={styles.bar} />
          <span className={styles.bar} />
          <span className={`${styles.bar} ${styles.slash}`} />
        </span>
      )}
      {showLabel && size === "lg" ? (
        <span className={styles.label}>{label}</span>
      ) : (
        <span className={styles.srOnly}>{label}</span>
      )}
    </span>
  );
}

/** A whole page on Ink with the large loader. Size it with `className`. */
export function NotchLoaderScreen({
  label,
  showLabel,
  className,
}: Omit<NotchLoaderProps, "size">) {
  return (
    <div className={cn(styles.screen, className)}>
      <NotchLoader label={label} showLabel={showLabel} />
    </div>
  );
}
