"use client";

import type { ComponentProps } from "react";

import { ButtonLink } from "@/shared/components/dashboard/button";

import { useCanOpen } from "../../hooks/use-can";

/** A button to another page, for logins that can open that page. */
export function SectionLink(props: ComponentProps<typeof ButtonLink>) {
  return useCanOpen()(props.href) ? <ButtonLink {...props} /> : null;
}
