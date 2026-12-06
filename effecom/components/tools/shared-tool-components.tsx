"use client";

import Link from "next/link";
import { useState } from "react";
import { Check, Copy, Download, Volume2 } from "lucide-react";
import { routes } from "@/lib/routes";

export type GuestUsage = {
  translations_used: number;
  translations_limit: number;
  translation_char_limit: number;
  transcriptions_used: number;
  transcriptions_limit: number;
  audio_seconds_used: number;
  audio_seconds_limit: number;
  expires_at?: string;
};

export function CopyButton({
  text,
  className = "",
}: {
  text: string;
  className?: string;
}) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // fallback
    }
  }

  return (
    <button
      type="button"
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-md border border-border bg-background hover:bg-muted text-foreground transition-colors disabled:opacity-50 ${className}`}
      onClick={handleCopy}
      disabled={!text}
      title="Copy to clipboard"
    >
      {copied ? (
        <>
          <Check aria-hidden="true" className="size-3.5 text-emerald-600" />
          <span>Copied</span>
        </>
      ) : (
        <>
          <Copy aria-hidden="true" className="size-3.5" />
          <span>Copy</span>
        </>
      )}
    </button>
  );
}

export function AudioPlayer({
  src,
  title = "Generated audio",
  downloadName = "speech.mp3",
}: {
  src: string;
  title?: string;
  downloadName?: string;
}) {
  return (
    <div className="flex flex-col gap-2 rounded-xl border border-border/80 bg-background/80 p-3 shadow-xs">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
          <Volume2 className="size-4 text-primary" />
          <span>{title}</span>
        </div>
        <a
          href={src}
          download={downloadName}
          className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
        >
          <Download className="size-3.5" />
          <span>Download</span>
        </a>
      </div>
      <audio controls preload="none" src={src} className="w-full h-10">
        Your browser does not support audio playback.
      </audio>
    </div>
  );
}

export function ErrorAlert({
  message,
  onDismiss,
}: {
  message: string;
  onDismiss?: () => void;
}) {
  if (!message) return null;
  return (
    <div
      role="alert"
      className="flex items-start justify-between gap-3 rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive"
    >
      <div className="flex-1">{message}</div>
      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          className="text-xs font-bold opacity-70 hover:opacity-100"
          aria-label="Dismiss error"
        >
          ✕
        </button>
      )}
    </div>
  );
}

export function GuestQuotaBar({
  usage,
  toolType,
}: {
  usage: GuestUsage | null;
  toolType: "translation" | "tts" | "stt";
}) {
  if (!usage) return null;

  let current = 0;
  let limit = 0;
  let label = "requests";

  if (toolType === "translation") {
    current = usage.translations_used;
    limit = usage.translations_limit;
    label = "translations";
  } else if (toolType === "stt") {
    current = usage.transcriptions_used;
    limit = usage.transcriptions_limit;
    label = "transcriptions";
  } else if (toolType === "tts") {
    current = usage.audio_seconds_used;
    limit = usage.audio_seconds_limit;
    label = "audio seconds";
  }

  const remaining = Math.max(0, limit - current);

  return (
    <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border/60 bg-muted/40 px-3 py-2 text-xs text-muted-foreground">
      <div className="flex items-center gap-2">
        <span className="inline-block size-2 rounded-full bg-emerald-500" />
        <span>
          Guest trial:{" "}
          <strong className="text-foreground">
            {remaining} of {limit} {label}
          </strong>{" "}
          remaining
        </span>
      </div>
      <Link
        href={routes.register}
        className="font-medium text-primary hover:underline"
      >
        Sign in to save history →
      </Link>
    </div>
  );
}
