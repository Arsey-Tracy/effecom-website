"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  ArrowRight,
  AudioLines,
  Captions,
  Languages,
  PersonStanding,
  Volume2,
} from "lucide-react";
import { ApiError, apiRequest } from "@/lib/api";
import { routes } from "@/lib/routes";

type Account = { id: number; email: string; first_name: string };
type Activity = {
  id: number;
  tool: "tts" | "stt" | "translation";
  text: string;
  language: string;
  voice: string;
  source_language: string;
  target_language: string;
  result: Record<string, unknown>;
  created_at: string;
};

const toolCards = [
  {
    title: "Speech to text",
    description: "Upload audio recordings and transcribe spoken words into text.",
    href: routes.dashboardStt,
    icon: AudioLines,
  },
  {
    title: "Text to speech",
    description: "Convert written text into natural spoken African audio voices.",
    href: routes.dashboardTts,
    icon: Volume2,
  },
  {
    title: "Translation",
    description: "Translate text between African languages and English with Sunbird AI.",
    href: routes.dashboardTranslation,
    icon: Languages,
  },
  {
    title: "Video captions",
    description: "Transcribe, edit, and export timed captions for your video files.",
    href: routes.dashboardCaptions,
    icon: Captions,
  },
  {
    title: "Text to sign",
    description: "Explore text-to-Uganda Sign Language signing with Effecom.",
    href: routes.dashboardSlt,
    icon: PersonStanding,
  },
];

export function DashboardOverview() {
  const router = useRouter();
  const [account, setAccount] = useState<Account | null>(null);
  const [activities, setActivities] = useState<Activity[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    Promise.all([
      apiRequest<Account>("/api/v1/auth/me/"),
      apiRequest<Activity[]>("/api/v1/account/history/"),
    ])
      .then(([user, history]) => {
        if (!active) return;
        setAccount(user);
        setActivities(Array.isArray(history) ? history : []);
      })
      .catch((cause: unknown) => {
        if (!active) return;
        if (
          cause instanceof ApiError &&
          (cause.status === 401 || cause.status === 403)
        ) {
          router.replace("/login");
          return;
        }
        setError(
          cause instanceof Error
            ? cause.message
            : "Your account information could not be loaded.",
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [router]);

  return (
    <main id="main-content" className="dashboard-page">
      <div className="dashboard-inner flex flex-col gap-8">
        <div className="dashboard-heading">
          <div>
            <p className="landing-kicker">EFFECOM WORKSPACE</p>
            <h1>
              {account?.first_name
                ? `Welcome back, ${account.first_name}`
                : "Welcome to your workspace"}
            </h1>
            {account && (
              <p className="text-muted-foreground">
                Signed in as {account.email}
              </p>
            )}
          </div>
        </div>

        {error && (
          <p className="tool-error" role="alert">
            {error}
          </p>
        )}

        {/* 4 Tool Cards */}
        <section aria-labelledby="workspace-tools-heading">
          <h2 id="workspace-tools-heading" className="sr-only">
            Workspace Tools
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {toolCards.map(({ title, description, href, icon: Icon }) => (
              <Link
                key={href}
                href={href}
                className="group flex flex-col justify-between rounded-2xl border border-border bg-card p-5 shadow-xs hover:border-primary/50 hover:shadow-md transition-all"
              >
                <div className="flex flex-col gap-3">
                  <div className="size-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                    <Icon className="size-5" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-foreground">
                      {title}
                    </h3>
                    <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
                      {description}
                    </p>
                  </div>
                </div>
                <div className="mt-4 flex items-center gap-1 text-xs font-semibold text-primary group-hover:translate-x-0.5 transition-transform">
                  <span>Open workspace</span>
                  <ArrowRight className="size-3.5" />
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* Activity Section */}
        {loading ? (
          <p role="status" className="text-sm text-muted-foreground">
            Loading your activity…
          </p>
        ) : (
          <section className="activity-section">
            <h2>Recent activity</h2>
            {activities.length === 0 ? (
              <p className="activity-empty">
                Your successful signed-in speech and translation requests will
                appear here.
              </p>
            ) : (
              <ol className="activity-list">
                {activities.map((activity) => (
                  <li key={activity.id} className="activity-card">
                    <div className="activity-card-heading">
                      <h3>
                        {activity.tool === "tts"
                          ? "Text-to-Speech"
                          : activity.tool === "stt"
                            ? "Speech-to-Text"
                            : "Translation"}
                      </h3>
                      <time dateTime={activity.created_at}>
                        {new Date(activity.created_at).toLocaleString()}
                      </time>
                    </div>
                    <p className="activity-source">{activity.text}</p>
                    {activity.tool === "tts" ? (
                      <p className="activity-meta">
                        {activity.language.toUpperCase()} · {activity.voice}
                      </p>
                    ) : activity.tool === "stt" ? (
                      <p className="activity-meta">
                        {activity.language.toUpperCase()}
                      </p>
                    ) : (
                      <p className="activity-meta">
                        {(activity.source_language || "").toUpperCase()} →{" "}
                        {(activity.target_language || "").toUpperCase()}
                      </p>
                    )}
                    <details>
                      <summary>View provider result</summary>
                      <pre>{JSON.stringify(activity.result, null, 2)}</pre>
                    </details>
                  </li>
                ))}
              </ol>
            )}
          </section>
        )}
      </div>
    </main>
  );
}