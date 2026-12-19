import { NotchLoader } from "@/shared/components/ui/notch-loader";
import { cn } from "@/shared/lib/cn";

import { shellContent } from "../content";

/** Shown while a section loads; holds its place so nothing jumps. */
export function Loading({ className }: { className?: string }) {
  return (
    <div className={cn("flex items-start", className ?? "py-6")}>
      <NotchLoader size="sm" label={shellContent.loading} />
    </div>
  );
}

/** Shown in place of the whole page until the customer is known. */
export function PageLoading() {
  return (
    <div className="grid min-h-[60svh] place-items-center">
      <NotchLoader label={shellContent.loading} />
    </div>
  );
}

export function LoadError({
  onRetry,
  onInk,
}: {
  onRetry: () => void;
  /** On a dark card, where the usual grey can't be read. */
  onInk?: boolean;
}) {
  return (
    <div className="flex flex-wrap items-center gap-3 py-4">
      <p className={onInk ? "text-stone-light" : "text-muted"}>
        {shellContent.loadError}
      </p>
      <button
        type="button"
        onClick={onRetry}
        className="min-h-11 cursor-pointer font-semibold underline underline-offset-[3px]"
      >
        {shellContent.retry}
      </button>
    </div>
  );
}
