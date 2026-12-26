import type { ReactNode } from "react";

import { content } from "../../content";
import { isRefused } from "../../services/api.provider";
import { NotLiveError } from "../../services/not-live";
import { Badge } from "@/shared/components/dashboard/badges";
import {
  ErrorState,
  PageSkeleton,
  UnavailableBox,
} from "@/shared/components/dashboard/states";

/** Standard loading and error handling around a screen's data. */
export function QueryBoundary<T>({
  query,
  skeleton,
  children,
}: {
  query: { data: T | undefined; error: unknown; refresh: () => void };
  skeleton?: ReactNode;
  children: (data: T) => ReactNode;
}) {
  if (query.error instanceof NotLiveError) {
    return (
      <UnavailableBox
        badge={<Badge tone="soft">{content.common.notLiveBadge}</Badge>}
        title={content.common.notLiveTitle}
        body={content.common.notLiveBody}
      />
    );
  }
  if (isRefused(query.error)) {
    return <p className="m-0 text-muted">{content.common.refused}</p>;
  }
  if (query.error) return <ErrorState onRetry={query.refresh} />;
  if (query.data === undefined) return skeleton ?? <PageSkeleton />;
  return children(query.data);
}
