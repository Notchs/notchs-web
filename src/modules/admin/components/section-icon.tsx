import type { ComponentProps, ComponentType } from "react";

import { NotchGlyph } from "@/shared/components/brand/notch-glyph";
import {
  BadgeIcon,
  DashboardIcon,
  EyeIcon,
  GiftIcon,
  MailIcon,
  ReplayIcon,
  UsersIcon,
  VenueIcon,
} from "@/shared/components/icons";

import type { SidebarSectionKey } from "../content";

const icons: Record<SidebarSectionKey, ComponentType<ComponentProps<"svg">>> = {
  dashboard: DashboardIcon,
  applications: MailIcon,
  claims: EyeIcon,
  rewards: GiftIcon,
  redemptions: BadgeIcon,
  venues: VenueIcon,
  customers: UsersIcon,
  notchs: NotchGlyph,
  auditLog: ReplayIcon,
};

/** The sidebar icon for an admin section. */
export function SectionIcon({
  section,
  ...props
}: ComponentProps<"svg"> & { section: SidebarSectionKey }) {
  const Icon = icons[section];
  return <Icon {...props} />;
}
