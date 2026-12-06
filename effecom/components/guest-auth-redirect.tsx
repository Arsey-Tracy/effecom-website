"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { apiRequest } from "@/lib/api";
import { getDashboardRouteForGuestPath } from "@/lib/routes";

export function GuestAuthRedirect() {
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    let cancelled = false;
    const destination = getDashboardRouteForGuestPath(pathname);
    if (!destination) return;

    apiRequest("/api/v1/auth/me/")
      .then(() => {
        if (!cancelled) {
          router.replace(destination);
        }
      })
      .catch(() => {
        // Anonymous guest: non-blocking, do not redirect
      });

    return () => {
      cancelled = true;
    };
  }, [pathname, router]);

  return null;
}
