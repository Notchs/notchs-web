"use client";

import dynamic from "next/dynamic";

import { dashboardContent } from "../../content";
import { USES_MOCK } from "../../lib/config";
import { MonthlyReward } from "./monthly-reward";
import { OpensSoon, PassportPage } from "./passport-page";

/** Mock mode only: the design for rewards at each place. */
const ExampleRewards = dynamic(() =>
  import("./example-rewards").then((module) => module.ExampleRewards),
);

/** This month's reward. Rewards at each place open once the API has them. */
export function RewardsScreen() {
  return (
    <PassportPage title={dashboardContent.titles.rewards}>
      <div className="w-full max-w-140">
        <MonthlyReward />
      </div>
      {USES_MOCK ? (
        <ExampleRewards />
      ) : (
        <OpensSoon {...dashboardContent.rewards.soon} />
      )}
    </PassportPage>
  );
}
