import { AdminTeam, adminSectionMetadata } from "@/modules/admin";

export const metadata = adminSectionMetadata("team");

export default function AdminTeamPage() {
  return <AdminTeam />;
}
