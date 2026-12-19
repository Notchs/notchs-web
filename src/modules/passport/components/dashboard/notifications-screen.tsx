"use client";

import dynamic from "next/dynamic";

import { dashboardContent } from "../../content";
import { USES_MOCK } from "../../lib/config";
import { OpensSoon, PassportPage } from "./passport-page";

/** Mock mode only: the design with a list of notifications. */
const ExampleNotifications = dynamic(() =>
  import("./example-notifications").then(
    (module) => module.ExampleNotifications,
  ),
);

/** Opens once the API has notifications. */
export function NotificationsScreen() {
  return (
    <PassportPage title={dashboardContent.titles.notifications}>
      {USES_MOCK ? (
        <ExampleNotifications />
      ) : (
        <OpensSoon {...dashboardContent.notifications.soon} />
      )}
    </PassportPage>
  );
}
