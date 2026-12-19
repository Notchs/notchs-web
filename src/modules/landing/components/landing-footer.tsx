import Link from "next/link";

import { routes } from "@/config/routes";
import { siteConfig } from "@/config/site";
import { BrandLockup } from "@/shared/components/brand/brand-lockup";
import {
  InstagramIcon,
  LinkedInIcon,
  YouTubeIcon,
} from "@/shared/components/icons";

import { closingContent, footerContent } from "../content";
import { withBase } from "../lib/link-base";
import { AccessButton } from "./access-button";

const socials = [
  {
    label: "Instagram",
    href: siteConfig.social.instagram,
    Icon: InstagramIcon,
  },
  { label: "YouTube", href: siteConfig.social.youtube, Icon: YouTubeIcon },
  { label: "LinkedIn", href: siteConfig.social.linkedin, Icon: LinkedInIcon },
];

/** Closing call to action, then a footer card in the page colour with links and socials. */
export function LandingFooter({
  linkBase = "",
}: {
  /** Path put in front of section links when used off the landing page. */
  linkBase?: string;
}) {
  return (
    <div>
      <section className="mx-auto max-w-[1440px] px-gutter pb-16 sm:pb-24">
        <div className="flex reveal flex-col items-start gap-8 border-t border-line pt-14 max-sm:items-center max-sm:text-center sm:pt-20 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <h2 className="max-w-[16ch] font-display text-[clamp(2rem,1.2rem+3.4vw,3.75rem)] leading-[1.14] font-extrabold tracking-[-.02em] text-balance">
              {closingContent.title}
            </h2>
            <p className="mt-4 text-lg text-muted">
              Don&rsquo;t stay{" "}
              <em className="text-unnotched not-italic">unnotched.</em>
            </p>
          </div>
          <AccessButton />
        </div>
      </section>

      <div className="mx-auto max-w-[1440px] px-gutter pb-5 sm:pb-8">
        <footer className="relative overflow-hidden rounded-3xl bg-background text-foreground">
          <div className="relative">
            <div className="grid gap-10 py-12 sm:py-14 lg:grid-cols-[auto_1fr] lg:gap-0">
              <div className="flex flex-col gap-4 max-sm:items-center max-sm:text-center lg:border-r lg:border-foreground/15 lg:pr-16">
                <BrandLockup
                  className="h-7 self-start max-sm:self-center"
                  role="img"
                  aria-hidden={false}
                  aria-label={siteConfig.name}
                />
                <p className="max-w-[30ch] text-[.9375rem] leading-relaxed text-muted">
                  {siteConfig.description}
                </p>
                <ul
                  aria-label={footerContent.socialLabel}
                  className="mt-2 flex gap-3"
                >
                  {socials.map(({ label, href, Icon }) => (
                    <li key={label}>
                      <a
                        href={href}
                        aria-label={label}
                        target="_blank"
                        rel="noopener"
                        className="inline-flex size-11 items-center justify-center rounded-full bg-foreground/4 text-foreground ring-1 ring-foreground/15 transition-colors duration-150 hover:bg-btn hover:text-btn-fg hover:ring-btn"
                      >
                        <Icon className="size-5" />
                      </a>
                    </li>
                  ))}
                </ul>
              </div>

              <nav
                aria-label="Footer"
                className="grid grid-cols-2 gap-x-6 gap-y-8 sm:grid-cols-3 lg:pl-16"
              >
                {footerContent.columns.map((column) => (
                  <div
                    key={column.title}
                    className="flex flex-col gap-2 max-sm:items-center max-sm:text-center"
                  >
                    <p className="text-xs font-semibold tracking-[.14em] text-muted uppercase">
                      {column.title}
                    </p>
                    <ul className="flex flex-col">
                      {column.links.map((link) => (
                        <li key={link.label}>
                          <Link
                            href={withBase(link.href, linkBase)}
                            className="inline-flex min-h-11 items-center text-[.9375rem] font-normal transition-colors duration-150 hover:underline hover:underline-offset-4"
                          >
                            {link.label}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </nav>
            </div>

            <div className="flex flex-col items-center justify-between gap-2 border-t border-foreground/15 py-5 text-[.8125rem] text-muted sm:flex-row">
              <p>
                © {siteConfig.copyrightYear} {siteConfig.name}™.{" "}
                {footerContent.rights}
              </p>
              <span className="flex items-center gap-3">
                <Link
                  href={routes.privacy}
                  className="inline-flex min-h-11 items-center underline-offset-4 hover:text-foreground hover:underline"
                >
                  Privacy
                </Link>
                <span
                  aria-hidden="true"
                  className="h-3.5 w-px bg-foreground/25"
                />
                <Link
                  href={routes.terms}
                  className="inline-flex min-h-11 items-center underline-offset-4 hover:text-foreground hover:underline"
                >
                  Terms
                </Link>
              </span>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}
