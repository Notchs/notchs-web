"use client";

import { useEffect, useState } from "react";

import type { IsoDateTime } from "../types";

/** Counts down to a moment, once a second. `label` reads "07:42". */
export function useCountdown(until: IsoDateTime) {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  const seconds = Math.max(0, Math.ceil((Date.parse(until) - now) / 1000));
  const two = (value: number) => String(value).padStart(2, "0");
  return {
    seconds,
    label: `${two(Math.floor(seconds / 60))}:${two(seconds % 60)}`,
  };
}
