import Link from "next/link";

import { routes } from "@/config/routes";
import { siteConfig } from "@/config/site";
import { BrandLockup } from "@/shared/components/brand/brand-lockup";

/** Bare top bar for error pages: only the Notchs logo, linking home. */
export function LogoOnlyHeader() {
  return (
    <header className="px-gutter pt-6">
      <Link
        href={routes.home}
        aria-label={`${siteConfig.name} home`}
        className="inline-flex min-h-11 items-center gap-2.5"
      >
        <BrandLockup className="h-7" />
      </Link>
    </header>
  );
}
