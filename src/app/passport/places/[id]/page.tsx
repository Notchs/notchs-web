import { PlaceScreen, placeMetadata } from "@/modules/passport";

export const metadata = placeMetadata;

/**
 * The passport frame reads the URL to highlight its links, which a page with
 * an id in its path can't know before the request.
 */
export const instant = false;

export default async function Place({
  params,
}: PageProps<"/passport/places/[id]">) {
  const { id } = await params;
  return <PlaceScreen id={id} />;
}
