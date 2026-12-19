import { ErrorState } from "@/shared/components/dashboard/states";
import { NotchLoader } from "@/shared/components/ui/notch-loader";

import { content } from "../../content";

const cell = "col-span-full row-span-full grid place-items-center";

/** All that shows until we know who is logged in. */
export function SessionCheck({
  onRetry,
}: {
  /** Given when the API couldn't be asked. */
  onRetry?: () => void;
}) {
  if (!onRetry) {
    return (
      <div className={cell}>
        <NotchLoader label={content.common.loading} />
      </div>
    );
  }
  return (
    <div className={`${cell} p-4`}>
      <ErrorState onRetry={onRetry} />
    </div>
  );
}
