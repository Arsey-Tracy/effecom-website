"use client";

import Link from "next/link";
import {
  AudioLines,
  Captions,
  House,
  Languages,
  PanelLeftClose,
  PanelLeftOpen,
  MessageCircle,
  PersonStanding,
  Settings,
  UserRound,
  Volume2,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { routes } from "@/lib/routes";

const navigation = [
  { label: "Overview", href: routes.dashboard, icon: House },
  { label: "Speech to text", href: routes.dashboardStt, icon: AudioLines },
  { label: "Text to speech", href: routes.dashboardTts, icon: Volume2 },
  { label: "Translation", href: routes.dashboardTranslation, icon: Languages },
  { label: "Chat", href: routes.dashboardChat, icon: MessageCircle },
  { label: "Captions", href: routes.dashboardCaptions, icon: Captions },
  { label: "Text to sign", href: routes.dashboardSlt, icon: PersonStanding },
];

const accountNavigation = [
  { label: "Profile", href: routes.dashboardProfile, icon: UserRound },
  { label: "Settings", href: routes.dashboardSettings, icon: Settings },
];

type DashboardSidebarProps = {
  pathname: string;
  collapsed: boolean;
  onToggle: () => void;
};

export function DashboardSidebar({
  pathname,
  collapsed,
  onToggle,
}: DashboardSidebarProps) {
  function renderLinks(
    items: ReadonlyArray<{ label: string; href: string; icon: LucideIcon }>,
  ) {
    return items.map(({ label, href, icon: Icon }) => {
      const active = href === routes.dashboard
        ? pathname === href
        : pathname === href || pathname.startsWith(`${href}/`);

      return (
        <Link
          key={href}
          href={href}
          aria-current={active ? "page" : undefined}
          aria-label={collapsed ? label : undefined}
          title={collapsed ? label : undefined}
          className={`dashboard-nav-link${active ? " is-active" : ""}`}
        >
          <Icon aria-hidden="true" className="size-4" />
          <span className="dashboard-nav-link-label">{label}</span>
        </Link>
      );
    });
  }

  return (
    <aside className="dashboard-sidebar" aria-label="Workspace navigation">
      <div className="dashboard-sidebar-header">
        <p className="dashboard-nav-label">Workspace</p>
        <button
          type="button"
          className="dashboard-sidebar-toggle"
          onClick={onToggle}
          aria-controls="workspace-sidebar-navigation"
          aria-expanded={!collapsed}
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          {collapsed
            ? <PanelLeftOpen aria-hidden="true" className="size-4" />
            : <PanelLeftClose aria-hidden="true" className="size-4" />}
        </button>
      </div>
      <nav id="workspace-sidebar-navigation" aria-label="Workspace">
        {renderLinks(navigation)}
      </nav>
      <p className="dashboard-nav-label dashboard-account-label">Account</p>
      <nav aria-label="Account">
        {renderLinks(accountNavigation)}
      </nav>
    </aside>
  );
}
