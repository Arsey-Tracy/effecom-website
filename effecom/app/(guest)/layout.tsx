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
    <>
      <GuestAuthRedirect />
      <SiteHeader />
      {children}
      <SiteFooter />
    </>
  );
}
