"use client";

import { useEffect, useState } from "react";
import {
  ArrowRight,
  Check,
  CircleAlert,
  LoaderCircle,
  PersonStanding,
  RotateCw,
  Sparkles,
} from "lucide-react";
import { ApiError, apiRequest } from "@/lib/api";

const MAX_TEXT_LENGTH = 2000;

type SignLanguageStatus = {
  feature: string;
  status: string;
  source_languages: { code: string; name: string }[];
  target_language: { code: string; name: string };
  model_available: boolean;
};

const examplePhrases = [
  "Hello, how are you?",
  "I need help",
  "Thank you",
];

export function SignLanguageWorkspace() {
  const [status, setStatus] = useState<SignLanguageStatus | null>(null);
  const [statusLoading, setStatusLoading] = useState(true);
  const [statusError, setStatusError] = useState("");
  const [statusRetry, setStatusRetry] = useState(0);
  const [sourceLanguage, setSourceLanguage] = useState("eng");
  const [text, setText] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [resultMessage, setResultMessage] = useState("");
  const [requestError, setRequestError] = useState("");

  useEffect(() => {
    let active = true;

    apiRequest<SignLanguageStatus>("/api/v1/slt/status/")
      .then((result) => {
        if (active) setStatus(result);
      })
      .catch((cause: unknown) => {
        if (active) {
          setStatusError(
            cause instanceof Error
              ? cause.message
              : "Could not check signing model status.",
          );
        }
      })
      .finally(() => {
        if (active) setStatusLoading(false);
      });

    return () => {
      active = false;
    };
  }, [statusRetry]);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmedText = text.trim();
    if (!trimmedText || submitting) return;

    setSubmitting(true);
    setResultMessage("");
    setRequestError("");

    try {
      await apiRequest<unknown>("/api/v1/slt/translate/", {
        method: "POST",
        body: JSON.stringify({
          text: trimmedText,
          source_language: sourceLanguage,
          target_language: "usl",
        }),
      });
      setRequestError(
        "The service returned without signing output. No translation was shown.",
      );
    } catch (cause: unknown) {
      if (cause instanceof ApiError && cause.status === 503) {
        setResultMessage(
          "The USL signing model is still under development. Your text was not translated.",
        );
      } else {
        setRequestError(
          cause instanceof Error
            ? cause.message
            : "The signing request could not be completed.",
        );
      }
    } finally {
      setSubmitting(false);
    }
  }

  const modelAvailable = status?.model_available === true;
  const statusLabel = statusLoading
    ? "Checking model"
    : statusError
      ? "Status unavailable"
      : modelAvailable
        ? "Model ready"
        : "In development";

  return (
    <div className="space-y-5">
      <div
        className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-900/10 bg-white px-4 py-3 shadow-sm"
        aria-live="polite"
      >
        <div className="flex items-center gap-3">
          <span
            className={`grid size-9 place-items-center rounded-xl ${
              modelAvailable
                ? "bg-emerald-100 text-emerald-800"
                : "bg-amber-100 text-amber-800"
            }`}
          >
            {modelAvailable ? (
              <Check aria-hidden="true" className="size-4" />
            ) : (
              <Sparkles aria-hidden="true" className="size-4" />
            )}
          </span>
          <div>
            <p className="text-sm font-semibold text-foreground">
              Text-to-signing model
            </p>
            <p className="text-xs text-muted-foreground">
              {statusError ||
                (modelAvailable
                  ? "The signing model is available."
                  : "The 3D signing model is not connected yet.")}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <span className="rounded-full border border-amber-300 bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-900">
            {statusLoading ? (
              <span className="inline-flex items-center gap-1.5">
                <LoaderCircle aria-hidden="true" className="size-3 animate-spin" />
                {statusLabel}
              </span>
            ) : (
              statusLabel
            )}
          </span>
          {statusError && (
            <button
              type="button"
              onClick={() => {
                setStatusLoading(true);
                setStatusError("");
                setStatusRetry((current) => current + 1);
              }}
              className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
            >
              <RotateCw aria-hidden="true" className="size-3.5" />
              Retry
            </button>
          )}
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
        <section className="workspace-panel">
          <div className="workspace-panel-heading">
            <div>
              <p className="landing-kicker">01 / YOUR MESSAGE</p>
              <h2>Enter text to sign</h2>
            </div>
          </div>
          <p className="workspace-description">
            Choose a language and enter a short message. The interface is ready;
            the USL translation model is not.
          </p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <label className="app-field">
              <span>Text language</span>
              <select
                value={sourceLanguage}
                onChange={(event) => setSourceLanguage(event.target.value)}
                disabled={statusLoading}
              >
                {(status?.source_languages ?? [
                  { code: "eng", name: "English" },
                  { code: "lug", name: "Luganda" },
                ]).map((language) => (
                  <option key={language.code} value={language.code}>
                    {language.name}
                  </option>
                ))}
              </select>
            </label>

            <label htmlFor="slt-source-text" className="app-field">
              <span>Your message</span>
              <textarea
                id="slt-source-text"
                value={text}
                onChange={(event) => {
                  setText(event.target.value);
                  setResultMessage("");
                  setRequestError("");
                }}
                maxLength={MAX_TEXT_LENGTH}
                rows={7}
                placeholder="Type a message you would like to express in USL…"
                className="min-h-44 w-full resize-y rounded-xl border border-border bg-background px-3 py-3 text-sm leading-6 text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/15"
              />
            </label>

            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
              <span>Target language: Uganda Sign Language (USL)</span>
              <span>
                {text.length}/{MAX_TEXT_LENGTH}
              </span>
            </div>

            <div>
              <p className="mb-2 text-xs font-semibold text-muted-foreground">
                Try an example
              </p>
              <div className="flex flex-wrap gap-2">
                {examplePhrases.map((phrase) => (
                  <button
                    key={phrase}
                    type="button"
                    onClick={() => {
                      setText(phrase);
                      setResultMessage("");
                      setRequestError("");
                    }}
                    className="rounded-full border border-border bg-background px-3 py-1.5 text-xs font-medium text-foreground transition hover:border-primary/40 hover:bg-emerald-50"
                  >
                    {phrase}
                  </button>
                ))}
              </div>
            </div>

            <button
              type="submit"
              disabled={!text.trim() || submitting || statusLoading}
              className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground shadow-sm transition hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-55"
            >
              {submitting ? (
                <>
                  <LoaderCircle
                    aria-hidden="true"
                    className="size-4 animate-spin"
                  />
                  Checking signing service…
                </>
              ) : (
                <>
                  Translate to USL
                  <ArrowRight aria-hidden="true" className="size-4" />
                </>
              )}
            </button>
            <p className="text-xs leading-5 text-muted-foreground">
              Submitting sends this text to Effecom’s backend for a readiness
              check. The current backend does not save it or generate a
              translation.
            </p>
          </form>

          {resultMessage && (
            <div
              role="status"
              className="mt-4 flex gap-2 rounded-xl border border-amber-300 bg-amber-50 p-3 text-sm text-amber-950"
            >
              <CircleAlert
                aria-hidden="true"
                className="mt-0.5 size-4 shrink-0"
              />
              <p>{resultMessage}</p>
            </div>
          )}
          {requestError && (
            <div
              role="alert"
              className="mt-4 flex gap-2 rounded-xl border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive"
            >
              <CircleAlert
                aria-hidden="true"
                className="mt-0.5 size-4 shrink-0"
              />
              <p>{requestError}</p>
            </div>
          )}
        </section>

        <section className="workspace-panel">
          <div className="workspace-panel-heading">
            <div>
              <p className="landing-kicker">02 / SIGNING PREVIEW</p>
              <h2>3D signer</h2>
            </div>
            <span className="rounded-full border border-border bg-muted/50 px-3 py-1 text-xs font-semibold text-muted-foreground">
              Preview placeholder
            </span>
          </div>

          <div
            className="relative mt-5 flex min-h-[360px] flex-col items-center justify-center overflow-hidden rounded-2xl border border-emerald-900/10 bg-gradient-to-br from-emerald-50 via-white to-cyan-50 px-6 py-10 text-center"
            aria-label="3D signing avatar preview placeholder"
          >
            <div
              aria-hidden="true"
              className="absolute left-1/2 top-1/2 size-64 -translate-x-1/2 -translate-y-1/2 rounded-full border border-emerald-900/10"
            />
            <div
              aria-hidden="true"
              className="absolute left-1/2 top-1/2 size-48 -translate-x-1/2 -translate-y-1/2 rounded-full border border-dashed border-emerald-900/15"
            />
            <div className="relative mb-5 grid size-32 place-items-center rounded-full border border-white bg-white/80 text-primary shadow-[0_20px_60px_rgba(20,121,111,0.14)]">
              <PersonStanding
                aria-hidden="true"
                className="size-20"
                strokeWidth={1.2}
              />
              <span className="absolute -bottom-1 -right-1 grid size-9 place-items-center rounded-full border-4 border-white bg-amber-100 text-amber-900">
                <Sparkles aria-hidden="true" className="size-4" />
              </span>
            </div>
            <p className="relative text-sm font-semibold text-foreground">
              Your signing avatar will appear here
            </p>
            <p className="relative mt-1 max-w-sm text-sm text-muted-foreground">
              The 3D character and signing motion model are still being
              developed and reviewed.
            </p>
            <div className="relative mt-5 inline-flex items-center gap-2 rounded-full border border-amber-200 bg-white/80 px-3 py-1.5 text-xs font-medium text-amber-950">
              <span className="size-2 rounded-full bg-amber-500" />
              No generated signing output yet
            </div>
          </div>

          <div className="mt-4 grid grid-cols-3 items-center gap-2 rounded-xl bg-muted/40 p-3 text-center">
            <div>
              <p className="text-xs font-semibold text-foreground">Your text</p>
              <p className="mt-0.5 text-[11px] text-muted-foreground">
                Input
              </p>
            </div>
            <ArrowRight
              aria-hidden="true"
              className="mx-auto size-4 text-muted-foreground"
            />
            <div>
              <p className="text-xs font-semibold text-foreground">
                USL model
              </p>
              <p className="mt-0.5 text-[11px] text-muted-foreground">
                In development
              </p>
            </div>
          </div>
        </section>
      </div>

      <aside className="rounded-2xl border border-emerald-900/10 bg-emerald-50/70 px-4 py-3 text-sm leading-6 text-emerald-950">
        <strong>Prototype notice:</strong> this screen demonstrates the planned
        workflow only. It does not provide sign-language translation. USL
        signing and avatar output require a reviewed dataset and a validated
        model.
      </aside>
    </div>
  );
}
