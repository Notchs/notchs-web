import Image from "next/image";

import { siteConfig } from "@/config/site";

/**
 * The lockups are the Brand Kit files, unchanged (viewBox 1333.374 x 420). Each
 * has the Brand Book's clear space built in: a 60-unit margin around a mark
 * 300 units tall, so the visible mark is 300/420 of the image height.
 */
const LOCKUP_ASPECT_RATIO = 1333.374 / 420;

type LogoProps = {
  /**
   * Fixed-colour lockup (mark plus wordmark) on a transparent background.
   * Use "on-dark" on Ink surfaces and "on-light" on Paper ones; "on-dark"
   * has the Volt mark, which must never sit on white or Paper.
   */
  variant?: "on-dark" | "on-light";
  height?: number;
  className?: string;
};

export function Logo({
  variant = "on-dark",
  height = 32,
  className,
}: LogoProps) {
  return (
    <Image
      src={`/brand/notchs-lockup-${variant}.svg`}
      alt={siteConfig.name}
      height={height}
      width={Math.round(height * LOCKUP_ASPECT_RATIO)}
      className={className}
      preload
    />
  );
}
