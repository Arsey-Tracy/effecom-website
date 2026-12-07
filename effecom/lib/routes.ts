export const routes = {
  home: "/",
  login: "/login",
  register: "/register",
  dashboard: "/dashboard",
  dashboardStt: "/dashboard/stt",
  dashboardTts: "/dashboard/tts",
  dashboardTranslation: "/dashboard/translation",
  dashboardChat: "/dashboard/chat",
  dashboardCaptions: "/dashboard/captions",
  dashboardSlt: "/dashboard/slt",
  dashboardProfile: "/dashboard/profile",
  dashboardSettings: "/dashboard/settings",
  guestTools: "/tools",
  guestStt: "/tools/speech-to-text",
  guestTts: "/tools/text-to-speech",
  guestTranslation: "/tools/translation",
  guestCaptions: "/captions",
} as const;

export const guestToolToDashboard: Record<string, string> = {
  translation: routes.dashboardTranslation,
  "text-to-speech": routes.dashboardTts,
  "speech-to-text": routes.dashboardStt,
};

export const guestRouteToDashboardRoute: Record<string, string> = {
  "/tools/translation": routes.dashboardTranslation,
  "/tools/text-to-speech": routes.dashboardTts,
  "/tools/speech-to-text": routes.dashboardStt,
  "/captions": routes.dashboardCaptions,
};

export function getDashboardRouteForGuestPath(pathname: string): string | null {
  if (
    pathname === routes.guestCaptions ||
    pathname.startsWith(`${routes.guestCaptions}/`)
  ) {
    return routes.dashboardCaptions;
  }
  return guestRouteToDashboardRoute[pathname] ?? null;
}

export const dashboardNavigation = [
  { label: "Overview", href: routes.dashboard },
  { label: "Speech to text", href: routes.dashboardStt },
  { label: "Text to speech", href: routes.dashboardTts },
  { label: "Translation", href: routes.dashboardTranslation },
  { label: "Chat", href: routes.dashboardChat },
  { label: "Captions", href: routes.dashboardCaptions },
  { label: "Text to sign", href: routes.dashboardSlt },
] as const;

export const accountNavigation = [
  { label: "Profile", href: routes.dashboardProfile },
  { label: "Settings", href: routes.dashboardSettings },
] as const;

export function isDashboardPath(pathname: string): boolean {
  return (
    pathname === routes.dashboard ||
    pathname.startsWith(`${routes.dashboard}/`)
  );
}

export function safeDashboardDestination(
  value: string | null | undefined,
  fallback: string = routes.dashboard,
): string {
  if (!value) return fallback;
  if (!value.startsWith("/") || value.startsWith("//")) return fallback;
  if (!isDashboardPath(value.split("?")[0])) return fallback;
  return value;
}
