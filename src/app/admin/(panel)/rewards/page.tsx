import { AdminRewards, adminSectionMetadata } from "@/modules/admin";

export const metadata = adminSectionMetadata("rewards");

export default function AdminRewardsPage() {
  return <AdminRewards />;
}
