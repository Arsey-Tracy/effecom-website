import { Suspense } from "react";
import type { ReactNode } from "react";
import { GuestAuthRedirect } from "@/components/guest-auth-redirect";
import { SiteFooter } from "@/components/home-sections";
import { SiteHeader } from "@/components/site-header";

export default function GuestToolsLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center">
          <p className="text-sm text-muted-foreground">Loading…</p>
        </div>
      }
    >
      <GuestAuthRedirect />
      <SiteHeader />
      {children}
      <SiteFooter />
    </Suspense>
  );
}
