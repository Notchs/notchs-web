import { routes } from "@/config/routes";

import { claimsContent as copy, dashboardContent } from "../content";
import { ClaimCard } from "./claim-card";
import { PassportPage } from "./dashboard/passport-page";

/** "Missed a Notch?": claim a visit with a bill photo, and earlier claims. */
export function ClaimScreen() {
  return (
    <PassportPage
      title={dashboardContent.titles.claim}
      back={{ href: routes.passportNotchs, label: copy.back }}
    >
      <div className="flex max-w-2xl flex-col gap-5">
        <p className="m-0 text-[15px] leading-normal text-muted">{copy.body}</p>
        <ClaimCard />
      </div>
    </PassportPage>
  );
}
