import { adminContent } from "../content";
import { Pill } from "./admin-ui";

export function VenueStatusPill({ status }: { status: string }) {
  const tone =
    status === "counter_live"
      ? "good"
      : status === "closed" || status === "paused"
        ? "warn"
        : "plain";
  return (
    <Pill tone={tone}>{adminContent.venues.statusLabel[status] ?? status}</Pill>
  );
}
