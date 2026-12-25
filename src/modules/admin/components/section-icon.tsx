import type { ComponentProps, ComponentType } from "react";

import { NotchGlyph } from "@/shared/components/brand/notch-glyph";
import {
  DashboardIcon,
  EyeIcon,
  GiftIcon,
  MailIcon,
  ReplayIcon,
  SettingsIcon,
  UsersIcon,
  VenueIcon,
} from "@/shared/components/icons";

import type { AdminSectionKey } from "../content";

const icons: Record<AdminSectionKey, ComponentType<ComponentProps<"svg">>> = {
  dashboard: DashboardIcon,
  applications: MailIcon,
  claims: EyeIcon,
  rewards: GiftIcon,
  venues: VenueIcon,
  customers: UsersIcon,
  notchs: NotchGlyph,
  auditLog: ReplayIcon,
  settings: SettingsIcon,
};

/** The sidebar icon for an admin section. */
export function SectionIcon({
  section,
  ...props
}: ComponentProps<"svg"> & { section: AdminSectionKey }) {
  const Icon = icons[section];
  return <Icon {...props} />;
}
