import { NotchLoaderScreen } from "@/shared/components/ui/notch-loader";

import { content } from "../../content";
import { ErrorState } from "../ui/states";

const cell = "col-span-full row-span-full";

/** All that shows until we know who is logged in. */
export function SessionCheck({
  onRetry,
}: {
  /** Given when the API couldn't be asked. */
  onRetry?: () => void;
}) {
  if (!onRetry) {
    return (
      <NotchLoaderScreen label={content.common.loading} className={cell} />
    );
  }
  return (
    <div className={`${cell} grid place-items-center p-4`}>
      <ErrorState onRetry={onRetry} />
    </div>
  );
}
