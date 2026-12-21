import { DashLink } from "@/shared/components/dashboard/link";

import { dashboardContent } from "../../content";
import type { Notch } from "../../lib/api";
import { dayMonth, notchNumber, ordinal } from "../../lib/format";
import { PlaceThumb } from "./place-thumb";

const { units } = dashboardContent;

const rowClass = "flex min-h-16 items-center gap-3 rounded-[10px] px-2 py-2";

/** One Notch: the place, the day, which visit it was and what it earned. */
export function NotchRow({ notch, href }: { notch: Notch; href?: string }) {
  const row = (
    <>
      <PlaceThumb name={notch.venue_name} colour={notch.colour} size="sm" />
      <span className="flex min-w-0 flex-1 flex-col">
        <b className="truncate text-[15px]">{notch.venue_name}</b>
        <span className="truncate text-[13px] text-muted">
          {units.dayVisit(
            dayMonth(notch.visit_date),
            ordinal(notch.visit_number_here),
          )}
        </span>
      </span>
      <span className="flex flex-col items-end font-mono text-xs">
        <b className="font-normal">{units.plusPts(notch.points)}</b>
        <span className="text-muted">{notchNumber(notch.notch_number)}</span>
      </span>
    </>
  );
  return (
    <li className="border-b border-line last:border-b-0">
      {href ? (
        <DashLink href={href} className={`${rowClass} hover:bg-ink/5`}>
          {row}
        </DashLink>
      ) : (
        <div className={rowClass}>{row}</div>
      )}
    </li>
  );
}
