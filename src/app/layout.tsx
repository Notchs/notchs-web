import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";

import { env } from "@/config/env";
import { siteConfig } from "@/config/site";
import { TeamBar } from "@/modules/team-hub";
import { openGraphBase, shareImage } from "@/shared/lib/metadata";
import { themeInitScript } from "@/shared/lib/theme";

import "./globals.css";

/*
 * The Brand Kit fonts (Notchs_Brand_Kit/fonts): Inter 400/600/800 and
 * Unbounded 800, nothing else. The files are the kit's TTFs subset to the
 * characters the site uses (Latin, punctuation, ₹, arrows) and saved as WOFF2,
 * so each weight is about 34 KB; the glyph shapes are unchanged.
 */
const inter = localFont({
  variable: "--font-inter",
  display: "swap",
  src: [
    { path: "./fonts/Inter-400.woff2", weight: "400", style: "normal" },
    { path: "./fonts/Inter-600.woff2", weight: "600", style: "normal" },
    { path: "./fonts/Inter-800.woff2", weight: "800", style: "normal" },
  ],
});

const unbounded = localFont({
  variable: "--font-unbounded",
  display: "swap",
  src: [
    { path: "./fonts/Unbounded-800.woff2", weight: "800", style: "normal" },
  ],
});

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: {
    default: siteConfig.name,
    template: `%s · ${siteConfig.name}`,
  },
  description: siteConfig.description,
  applicationName: siteConfig.name,
  openGraph: {
    ...openGraphBase,
    title: siteConfig.name,
    description: siteConfig.description,
  },
  // One share image for links and X cards (no separate twitter-image file).
  twitter: { card: "summary_large_image", images: [shareImage] },
};

export const viewport: Viewport = {
  // Dark is the default; the theme toggle updates this for a saved choice.
  themeColor: siteConfig.themeColors.dark,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // Dark is the default. The theme script swaps in a saved choice before
    // first paint, so there is no flash.
    <html
      lang="en-IN"
      data-theme="dark"
      className={`${inter.variable} ${unbounded.variable}`}
      suppressHydrationWarning
    >
      <body className="grid min-h-svh grid-cols-[minmax(0,1fr)] grid-rows-[auto_1fr_auto] bg-background font-sans text-foreground antialiased">
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
        {children}
        {/* Team builds only: a corner link to the All pages hub. */}
        {env.siteAccess === "team" && <TeamBar />}
      </body>
    </html>
  );
}
