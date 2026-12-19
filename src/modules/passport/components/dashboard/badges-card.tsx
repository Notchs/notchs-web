"use client";

import { useState } from "react";

import { ExampleTag } from "@/shared/components/dashboard/badges";
import { Card, SectionHead } from "@/shared/components/dashboard/card";
import { cn } from "@/shared/lib/cn";

import { dashboardContent } from "../../content";
import { SHOWS_EXAMPLE_DATA } from "../../lib/config";
import { exampleBadges } from "../../mock/dashboard.dummydata";

const copy = dashboardContent.badges;

/** The profile's badges. Example data, so it hides on the live site. */
export function BadgesCard() {
  const [picked, setPicked] = useState(2);
  if (!SHOWS_EXAMPLE_DATA) return null;
  const badge = exampleBadges[picked];
  const got = exampleBadges.filter((item) => item.got).length;

  return (
    <Card>
      <SectionHead title={copy.title}>
        <span className="flex items-center gap-2">
          <span className="font-mono text-sm text-muted">
            {copy.count(got, exampleBadges.length)}
          </span>
          <ExampleTag />
        </span>
      </SectionHead>
      <ul className="m-0 grid list-none grid-cols-3 gap-3 p-0 sm:grid-cols-6">
        {exampleBadges.map((item, index) => (
          <li key={item.name}>
            <button
              type="button"
              aria-pressed={picked === index}
              onClick={() => setPicked(index)}
              className="flex w-full cursor-pointer flex-col items-center gap-2 rounded-xl p-2 text-center text-xs font-semibold hover:bg-ink/5"
            >
              <span
                aria-hidden="true"
                className={cn(
                  "grid size-13 place-items-center rounded-full font-display text-[15px]",
                  item.got
                    ? "bg-ink text-volt"
                    : "border-[1.5px] border-dashed border-ink/30 text-muted",
                  picked === index && "ring-3 ring-volt",
                )}
              >
                N
              </span>
              {item.name}
            </button>
          </li>
        ))}
      </ul>
      {badge && (
        <p className="m-0 text-sm text-muted" aria-live="polite">
          {copy.picked(badge.name, badge.got, badge.how)}
        </p>
      )}
    </Card>
  );
}
