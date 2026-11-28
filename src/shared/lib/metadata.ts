import type { Metadata } from "next";

import { siteConfig } from "@/config/site";

/** Open Graph fields shared by every page; spread and add title/description. */
export const openGraphBase = {
  type: "website",
  locale: "en_IN",
  siteName: siteConfig.name,
  url: siteConfig.url,
} satisfies Metadata["openGraph"];

/** The site's share image (src/app/opengraph-image.png), for links and X cards. */
export const shareImage = "/opengraph-image.png";

/**
 * Metadata for a public page: title, description, relative canonical (turned
 * into https://www.notchs.com/… by `metadataBase`) and the share image.
 */
export function pageMetadata({
  title,
  description,
  path,
}: {
  title: string;
  description: string;
  path: string;
}): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path },
    // A page that sets its own Open Graph loses the site's share image, so it
    // is named again here.
    openGraph: {
      ...openGraphBase,
      title,
      description,
      url: path,
      images: [shareImage],
    },
    twitter: { card: "summary_large_image", images: [shareImage] },
  };
}
