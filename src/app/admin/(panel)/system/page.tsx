import { AdminSystem, adminSectionMetadata } from "@/modules/admin";

export const metadata = adminSectionMetadata("system");

export default function AdminSystemPage() {
  return <AdminSystem />;
}
