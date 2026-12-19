"use client";

import { Badge } from "@/shared/components/dashboard/badges";
import { Card } from "@/shared/components/dashboard/card";
import { Icon } from "@/shared/components/dashboard/icon";
import { Banner } from "@/shared/components/dashboard/states";
import { cn } from "@/shared/lib/cn";

import { dashboardContent } from "../../content";
import { exampleNotifications } from "../../mock/dashboard.dummydata";
import { PassportPage } from "./passport-page";

const copy = dashboardContent.notifications;

export function NotificationsScreen() {
  return (
    <PassportPage title={dashboardContent.titles.notifications} example>
      <p className="-mt-1 text-[15px] text-muted sm:-mt-2">{copy.intro}</p>
      <div className="grid grid-cols-1 items-start gap-5 wide:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
        <Card className="gap-0 p-2 sm:p-3">
          <ul className="m-0 flex list-none flex-col p-0">
            {exampleNotifications.map((item) => (
              <li
                key={item.id}
                className="flex items-start gap-3 border-b border-line px-2.5 py-3.5 last:border-b-0"
              >
                <span
                  className={cn(
                    "grid size-10 flex-none place-items-center rounded-full",
                    item.unread ? "bg-ink text-volt" : "bg-block text-ink",
                  )}
                >
                  <Icon name={item.icon} size={18} />
                </span>
                <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                  <b className="text-[15px]">{item.title}</b>
                  <span className="text-sm text-muted">{item.body}</span>
                </span>
                <span className="flex flex-none flex-col items-end gap-1.5">
                  <span className="font-mono text-xs text-muted">
                    {item.when}
                  </span>
                  {item.unread && <Badge tone="volt">{copy.new}</Badge>}
                </span>
              </li>
            ))}
          </ul>
        </Card>
        <Banner
          tone="info"
          icon="chat"
          title={copy.whatsappTitle}
          body={copy.whatsappBody}
        />
      </div>
    </PassportPage>
  );
}
