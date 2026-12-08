"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  AudioLines,
  Captions,
  House,
  Languages,
  LogOut,
  MessageCircle,
  PersonStanding,
  Settings,
  UserRound,
  Volume2,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { routes } from "@/lib/routes";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

type NavigationItem = {
  label: string;
  href: string;
  icon: LucideIcon;
};

const navigation: readonly NavigationItem[] = [
  { label: "Overview", href: routes.dashboard, icon: House },
  { label: "Speech to text", href: routes.dashboardStt, icon: AudioLines },
  { label: "Text to speech", href: routes.dashboardTts, icon: Volume2 },
  { label: "Translation", href: routes.dashboardTranslation, icon: Languages },
  { label: "Chat", href: routes.dashboardChat, icon: MessageCircle },
  { label: "Captions", href: routes.dashboardCaptions, icon: Captions },
  { label: "Text to sign", href: routes.dashboardSlt, icon: PersonStanding },
];

const accountNavigation: readonly NavigationItem[] = [
  { label: "Profile", href: routes.dashboardProfile, icon: UserRound },
  { label: "Settings", href: routes.dashboardSettings, icon: Settings },
];

type DashboardSidebarProps = {
  account: { email: string; first_name: string } | null;
  onSignOut: () => void;
  signingOut: boolean;
};

export function DashboardSidebar({
  account,
  onSignOut,
  signingOut,
}: DashboardSidebarProps) {
  const pathname = usePathname();
  const { setOpenMobile, isMobile } = useSidebar();

  function isActive(href: string) {
    return href === routes.dashboard
      ? pathname === href
      : pathname === href || pathname.startsWith(`${href}/`);
  }

  function renderLinks(items: readonly NavigationItem[]) {
    return items.map(({ label, href, icon: Icon }) => {
      const active = isActive(href);
      return (
        <SidebarMenuItem key={href}>
          <SidebarMenuButton
            isActive={active}
            tooltip={label}
            aria-current={active ? "page" : undefined}
            render={
              <Link
                href={href}
                onClick={() => {
                  if (isMobile) setOpenMobile(false);
                }}
              />
            }
          >
            <Icon aria-hidden="true" />
            <span>{label}</span>
          </SidebarMenuButton>
        </SidebarMenuItem>
      );
    });
  }

  const displayName =
    account?.first_name?.trim() ||
    account?.email?.split("@")[0] ||
    "EFFECOM user";
  const initials = displayName
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");

  return (
    <Sidebar collapsible="icon" variant="inset" className="lp-dash-sidebar">
      <SidebarHeader>
        <Link
          href="/dashboard"
          className="lp-dash-brand group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:px-0"
          aria-label="EFFECOM dashboard"
        >
          <span className="lp-dash-brand-mark">
            E
          </span>
          <span className="lp-dash-brand-name group-data-[collapsible=icon]:hidden">
            EFFECOM
          </span>
        </Link>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel className="lp-dash-group-label">Workspace</SidebarGroupLabel>
          <SidebarMenu>{renderLinks(navigation)}</SidebarMenu>
        </SidebarGroup>
        <SidebarGroup>
          <SidebarGroupLabel className="lp-dash-group-label">Account</SidebarGroupLabel>
          <SidebarMenu>{renderLinks(accountNavigation)}</SidebarMenu>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter className="lp-dash-sidebar-footer">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              size="lg"
              tooltip={displayName}
              render={
                <Link
                  href={routes.dashboardProfile}
                  onClick={() => {
                    if (isMobile) setOpenMobile(false);
                  }}
                />
              }
            >
              <Avatar size="sm">
                <AvatarFallback>{initials || "U"}</AvatarFallback>
              </Avatar>
              <div className="lp-dash-user">
                <div className="lp-dash-user-name">{displayName}</div>
                <div className="lp-dash-user-email">
                  {account?.email ?? "Account"}
                </div>
              </div>
            </SidebarMenuButton>
          </SidebarMenuItem>
          <SidebarMenuItem>
            <SidebarMenuButton
              tooltip="Sign out"
              disabled={signingOut}
              onClick={onSignOut}
            >
              <LogOut aria-hidden="true" />
              <span>{signingOut ? "Signing out…" : "Sign out"}</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}
