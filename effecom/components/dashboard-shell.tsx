"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  LogOut,
} from "lucide-react";
import { apiRequest } from "@/lib/api";
import { SESSION_COOKIE_NAME } from "@/lib/auth-cookie";
import { routes } from "@/lib/routes";
import { DashboardSidebar } from "@/components/dashboard-sidebar";

export function ProtectedDashboard({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let cancelled = false;
    apiRequest("/api/v1/auth/me/")
      .then(() => {
        if (!cancelled) setReady(true);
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

  return <DashboardShell>{children}</DashboardShell>;
}

export function DashboardShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [signingOut, setSigningOut] = useState(false);
  const [error, setError] = useState("");
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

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

  function toggleSidebar() {
    setSidebarCollapsed((collapsed) => !collapsed);
  }

  return (
    <div className="dashboard-app">
      <header className="dashboard-topbar">
        <Link href="/dashboard" className="dashboard-wordmark">
          <span className="dashboard-mark" aria-hidden="true">E</span>
          <span>EFFECOM</span>
        </Link>
        <div className="dashboard-topbar-actions">
          <Link href="/" className="dashboard-home-link">Public site</Link>
          <button
            type="button"
            className="dashboard-signout"
            onClick={signOut}
            disabled={signingOut}
          >
            <LogOut aria-hidden="true" className="size-4" />
            <span>{signingOut ? "Signing out…" : "Sign out"}</span>
          </button>
        </div>
      </header>
      {error && <p className="dashboard-shell-error" role="alert">{error}</p>}
      <div
        className="dashboard-frame"
        data-sidebar-collapsed={sidebarCollapsed ? "true" : undefined}
      >
        <DashboardSidebar
          pathname={pathname}
          collapsed={sidebarCollapsed}
          onToggle={toggleSidebar}
        />
        <div className="dashboard-main">{children}</div>
      </div>
    </div>
  );
}