import type { ReactNode } from "react";

import { routes } from "@/config/routes";
import { siteConfig } from "@/config/site";

import { TopBar } from "./top-bar";

type SiteHeaderProps = {
  /** Optional content shown beside the theme toggle. */
  children?: ReactNode;
};

/** The site's one top bar with only the logo, theme toggle and `children`. */
export function SiteHeader({ children }: SiteHeaderProps) {
  return (
    <TopBar
      homeHref={routes.home}
      homeLabel={`${siteConfig.name} home`}
      actions={children}
    />
  );
}
