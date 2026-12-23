"use client";

import dynamic from "next/dynamic";

import { dashboardContent } from "../../content";
import { USES_MOCK } from "../../lib/config";
import { MonthlyReward } from "./monthly-reward";
import { PassportPage } from "./passport-page";
import { PlaceRewards } from "./place-rewards";

/** Mock mode only: the design for rewards at each place. */
const ExampleRewards = dynamic(() =>
  import("./example-rewards").then((module) => module.ExampleRewards),
);

/** This month's reward, then the rewards at each of the customer's places. */
export function RewardsScreen() {
  return (
    <PassportPage title={dashboardContent.titles.rewards}>
      <div className="w-full max-w-140">
        <MonthlyReward />
      </div>
      {USES_MOCK ? <ExampleRewards /> : <PlaceRewards />}
    </PassportPage>
  );
}
