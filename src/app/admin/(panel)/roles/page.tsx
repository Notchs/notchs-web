import { AdminRoles, adminSectionMetadata } from "@/modules/admin";

export const metadata = adminSectionMetadata("roles");

export default function AdminRolesPage() {
  return <AdminRoles />;
}
