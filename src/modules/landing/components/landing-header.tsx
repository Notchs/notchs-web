import { routes } from "@/config/routes";
import { siteConfig } from "@/config/site";
import { TopBar } from "@/shared/components/layout/top-bar";

import { navLinks } from "../content";
import { withBase } from "../lib/link-base";
import { AccessButton } from "./access-button";

/**
 * The site's top bar with the public pages' links and the main button. On
 * phones and tablets the links open from the Menu button; on phones the main
 * button moves into that menu.
 */
export function LandingHeader({
  linkBase = "",
}: {
  /** Path put in front of section links when used off the landing page. */
  linkBase?: string;
}) {
  return (
    <TopBar
      homeHref={routes.home}
      homeLabel={`${siteConfig.name} home`}
      links={navLinks.map((link) => ({
        label: link.label,
        href: withBase(link.href, linkBase),
      }))}
      actions={<AccessButton size="md" className="max-sm:hidden" />}
      menu
      menuFooter={
        <div className="p-1.5 pt-2 sm:hidden">
          <AccessButton className="w-full" />
        </div>
      }
    />
  );
}
