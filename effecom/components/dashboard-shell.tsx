"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { LogOut, Settings, UserRound } from "lucide-react";
import { apiRequest } from "@/lib/api";
import { SESSION_COOKIE_NAME } from "@/lib/auth-cookie";
import { routes } from "@/lib/routes";
import { DashboardSidebar } from "@/components/dashboard-sidebar";
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

type Account = { id: number; email: string; first_name: string };

export function ProtectedDashboard({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [ready, setReady] = useState(false);
  const [account, setAccount] = useState<Account | null>(null);

  useEffect(() => {
    let cancelled = false;
    apiRequest<Account>("/api/v1/auth/me/")
    .then((data) => {
        if (!cancelled) {
        setAccount(data);
          setReady(true);
        }
      })
      .catch(() => {
        if (cancelled) return;
        document.cookie = `${SESSION_COOKIE_NAME}=; Max-Age=0; Path=/; SameSite=Lax`;
        router.replace(
          `${routes.login}?next=${encodeURIComponent(pathname)}`,
        );
      });
    return () => {
      cancelled = true;
    };
  }, [pathname, router]);

  if (!ready) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p className="text-sm text-muted-foreground">Loading…</p>
      </div>
    );
  }

  return <DashboardShell account={account}>{children}</DashboardShell>;
}

export function DashboardShell({
  children,
  account,
}: {
  children: React.ReactNode;
  account: Account | null;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [signingOut, setSigningOut] = useState(false);
  const [error, setError] = useState("");

  async function signOut() {
    setSigningOut(true);
    setError("");
    try {
      await apiRequest("/api/v1/auth/logout/", { method: "POST" });
      router.replace("/login");
      router.refresh();
    } catch (cause: unknown) {
      setError(cause instanceof Error ? cause.message : "Could not sign out.");
      setSigningOut(false);
    }
  }

  return (
    <SidebarProvider defaultOpen={true}>
      <div className="flex min-h-svh w-full">
        <DashboardSidebar
          account={account}
          onSignOut={signOut}
          signingOut={signingOut}
        />
        <SidebarInset className="min-w-0 bg-[#f4f7f5]">
          <header className="sticky top-0 z-30 flex h-[68px] shrink-0 items-center gap-3 border-b border-border/80 bg-background/95 px-3 backdrop-blur-md sm:px-5">
            <SidebarTrigger className="size-10 shrink-0" />
            <DashboardBreadcrumb pathname={pathname} />
            <div className="ml-auto flex items-center gap-1 sm:gap-2">
              <Link
                href="/"
                className="hidden min-h-10 items-center rounded-lg px-3 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground sm:inline-flex"
              >
                Public site
              </Link>
              <AccountMenu
                account={account}
                signingOut={signingOut}
                onSignOut={signOut}
              />
            </div>
          </header>
          {error && (
            <p className="m-0 border-b border-destructive/20 bg-destructive/10 px-4 py-2 text-sm text-destructive" role="alert">
              {error}
            </p>
          )}
          <div id="main-content" className="min-w-0 flex-1">
            {children}
          </div>
        </SidebarInset>
      </div>
    </SidebarProvider>
  );
}

function DashboardBreadcrumb({ pathname }: { pathname: string }) {
  const labels: Record<string, string> = {
    "/dashboard": "Overview",
    "/dashboard/stt": "Speech to text",
    "/dashboard/tts": "Text to speech",
    "/dashboard/translation": "Translation",
    "/dashboard/chat": "Chat",
    "/dashboard/captions": "Captions",
    "/dashboard/slt": "Text to sign",
    "/dashboard/profile": "Profile",
    "/dashboard/settings": "Settings",
  };
  const current = labels[pathname] ?? "Dashboard";
  const isOverview = pathname === routes.dashboard;

  return (
    <Breadcrumb className="min-w-0">
      <BreadcrumbList className="flex-nowrap">
        {!isOverview && (
          <>
            <BreadcrumbItem className="hidden sm:inline-flex">
              <BreadcrumbLink
                render={<Link href={routes.dashboard}>Dashboard</Link>}
              />
            </BreadcrumbItem>
            <BreadcrumbSeparator className="hidden sm:list-item" />
          </>
        )}
        <BreadcrumbItem className="min-w-0">
          <BreadcrumbPage className="block max-w-[180px] truncate sm:max-w-[260px]">
            {current}
          </BreadcrumbPage>
        </BreadcrumbItem>
      </BreadcrumbList>
    </Breadcrumb>
  );
}

function AccountMenu({
  account,
  signingOut,
  onSignOut,
}: {
  account: Account | null;
  signingOut: boolean;
  onSignOut: () => void;
}) {
  const displayName =
    account?.first_name?.trim() ||
    account?.email?.split("@")[0] ||
    "Account";
  const initials = displayName
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        className="grid size-10 place-items-center rounded-full border border-border bg-background outline-none transition-colors hover:bg-muted"
        aria-label={`Open account menu for ${displayName}`}
      >
        <Avatar size="sm">
          <AvatarFallback>{initials || "U"}</AvatarFallback>
        </Avatar>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuLabel>
          <div className="truncate text-sm text-foreground">{displayName}</div>
          {account?.email && (
            <div className="truncate text-xs font-normal text-muted-foreground">
              {account.email}
            </div>
          )}
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          render={<Link href={routes.dashboardProfile} />}
        >
          <UserRound aria-hidden="true" />
          Profile
        </DropdownMenuItem>
        <DropdownMenuItem
          render={<Link href={routes.dashboardSettings} />}
        >
          <Settings aria-hidden="true" />
          Settings
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          variant="destructive"
          onClick={onSignOut}
          disabled={signingOut}
        >
          <LogOut aria-hidden="true" />
          {signingOut ? "Signing out…" : "Sign out"}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}