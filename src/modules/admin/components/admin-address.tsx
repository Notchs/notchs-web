"use client";

import { Suspense } from "react";
import { usePathname } from "next/navigation";

function ReadsAddress() {
  usePathname();
  return null;
}

/**
 * Draws nothing. AdminGate hides the page while Next.js builds it, so a page
 * with a code in its path (one venue) looks as if it needed nothing from the
 * request, and the build refuses it. Reading the address here says it does;
 * pages with a fixed address stay static.
 */
export function AdminAddress() {
  return (
    <Suspense>
      <ReadsAddress />
    </Suspense>
  );
}
