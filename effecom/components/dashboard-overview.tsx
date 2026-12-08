"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  ArrowRight,
  AudioLines,
  Captions,
  History,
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
      <div className="dashboard-inner lp-overview">
        <section className="lp-overview-hero">
          <div>
            <p className="lp-dash-kicker">EFFECOM WORKSPACE</p>
            <h1>
              {account?.first_name
                ? `Welcome back, ${account.first_name}`
                : "Welcome to your workspace"}
            </h1>
            {account && (
              <p className="lp-overview-signed-in">
                Signed in as <span>{account.email}</span>
              </p>
            )}
          </div>
          <Link href={routes.dashboardTranslation} className="lp-dash-btn lp-dash-btn-primary">
            Start translating
            <ArrowRight aria-hidden="true" className="size-4" />
          </Link>
        </section>

        {error && (
          <p className="lp-dash-alert" role="alert">
            {error}
          </p>
        )}

        <section aria-labelledby="workspace-tools-heading">
          <div className="lp-overview-section-head">
            <h2 id="workspace-tools-heading">Your tools</h2>
            <p>Pick a tool to get started.</p>
          </div>
          <div className="lp-tool-grid">
            {toolCards.map(({ title, description, href, icon: Icon }) => (
              <Link key={href} href={href} className="lp-tool-card">
                <span className="lp-tool-card-icon">
                  <Icon aria-hidden="true" className="size-5" />
                </span>
                <span className="lp-tool-card-body">
                  <h3>{title}</h3>
                  <p>{description}</p>
                </span>
                <span className="lp-tool-card-link">
                  Open workspace
                  <ArrowRight aria-hidden="true" className="size-4" />
                </span>
              </Link>
            ))}
          </div>
        </section>

        {loading ? (
          <section className="lp-activity" aria-busy="true">
            <div className="lp-overview-section-head">
              <h2>Recent activity</h2>
            </div>
            <p role="status" className="lp-activity-loading">
              Loading your activity…
            </p>
          </section>
        ) : (
          <section className="lp-activity activity-section">
            <div className="lp-overview-section-head">
              <h2>Recent activity</h2>
              <p>Your latest signed-in requests.</p>
            </div>
            {activities.length === 0 ? (
              <div className="lp-activity-empty">
                <span aria-hidden="true">
                  <History className="size-5" />
                </span>
                <p>
                  Your successful signed-in speech and translation requests will
                  appear here.
                </p>
              </div>
            ) : (
              <ol className="lp-activity-list">
                {activities.map((activity) => (
                  <li key={activity.id} className="lp-activity-item">
                    <span className="lp-activity-icon" aria-hidden="true">
                      {activity.tool === "tts" ? (
                        <Volume2 className="size-4" />
                      ) : activity.tool === "stt" ? (
                        <AudioLines className="size-4" />
                      ) : (
                        <Languages className="size-4" />
                      )}
                    </span>
                    <div className="lp-activity-main">
                      <div className="lp-activity-head">
                        <h3>
                          {activity.tool === "tts"
                            ? "Text-to-Speech"
                            : activity.tool === "stt"
                              ? "Speech-to-Text"
                              : "Translation"}
                        </h3>
                        {activity.tool === "tts" ? (
                          <span className="lp-activity-badge">
                            {activity.language.toUpperCase()} · {activity.voice}
                          </span>
                        ) : activity.tool === "stt" ? (
                          <span className="lp-activity-badge">
                            {activity.language.toUpperCase()}
                          </span>
                        ) : (
                          <span className="lp-activity-badge">
                            {(activity.source_language || "").toUpperCase()} →{" "}
                            {(activity.target_language || "").toUpperCase()}
                          </span>
                        )}
                        <time dateTime={activity.created_at}>
                          {new Date(activity.created_at).toLocaleString()}
                        </time>
                      </div>
                      <p className="lp-activity-text">{activity.text}</p>
                      <details className="lp-activity-details">
                        <summary>View provider result</summary>
                        <pre>{JSON.stringify(activity.result, null, 2)}</pre>
                      </details>
                    </div>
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
