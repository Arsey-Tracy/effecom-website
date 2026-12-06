import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Captions } from "lucide-react";
import { routes } from "@/lib/routes";

export const metadata: Metadata = { title: "Captions" };

export default function GuestCaptionsPage() {
  const loginUrl = `${routes.login}?next=${encodeURIComponent(routes.dashboardCaptions)}`;
  const registerUrl = `${routes.register}?next=${encodeURIComponent(routes.dashboardCaptions)}`;

  return (
    <main id="main-content" className="dashboard-page">
      <div className="dashboard-inner max-w-2xl mx-auto py-12 text-center">
        <div className="rounded-2xl border border-border bg-card p-8 shadow-sm flex flex-col items-center gap-4">
          <div className="size-14 rounded-2xl bg-primary/10 text-primary flex items-center justify-center">
            <Captions className="size-7" />
          </div>
          <div className="flex flex-col gap-1.5">
            <p className="landing-kicker">ACCESSIBLE VIDEO</p>
            <h1 className="text-2xl font-bold text-foreground">
              Video captions require an account
            </h1>
            <p className="text-sm text-muted-foreground max-w-md mx-auto">
              Video transcription and subtitle generation are computationally
              intensive and require an account to securely store your video
              files and generated subtitles.
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3 mt-2">
            <Link
              href={loginUrl}
              className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground shadow-xs hover:bg-primary/90 transition-colors"
            >
              <span>Sign in to continue</span>
              <ArrowRight className="size-4" />
            </Link>
            <Link
              href={registerUrl}
              className="inline-flex items-center gap-2 rounded-xl border border-border bg-background px-5 py-2.5 text-sm font-semibold text-foreground hover:bg-muted transition-colors"
            >
              <span>Create an account</span>
            </Link>
          </div>
          <p className="text-xs text-muted-foreground mt-4">
            Looking to try EFFECOM without an account? You can try{" "}
            <Link
              href="/tools/translation"
              className="text-primary hover:underline font-medium"
            >
              translation
            </Link>
            ,{" "}
            <Link
              href="/tools/text-to-speech"
              className="text-primary hover:underline font-medium"
            >
              text-to-speech
            </Link>
            , or{" "}
            <Link
              href="/tools/speech-to-text"
              className="text-primary hover:underline font-medium"
            >
              speech-to-text
            </Link>
            .
          </p>
        </div>
      </div>
    </main>
  );
}
