import { redirect } from "next/navigation";

import { adminRoutes } from "@/config/routes";
import { adminMetadata } from "@/modules/admin";

export const metadata = adminMetadata;

/** Settings became System management: old links and bookmarks open Team. */
export default function AdminSettingsPage() {
  redirect(adminRoutes.team);
}
