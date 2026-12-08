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
      className={`lp-tool-copy ${className}`}
      onClick={handleCopy}
      disabled={!text}
      title="Copy to clipboard"
    >
      {copied ? (
        <>
          <Check aria-hidden="true" className="size-4" />
          <span>Copied</span>
        </>
      ) : (
        <>
          <Copy aria-hidden="true" className="size-4" />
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
    <div className="lp-tool-audio">
      <div className="lp-tool-audio-head">
        <div className="lp-tool-audio-title">
          <Volume2 className="size-4" />
          <span>{title}</span>
        </div>
        <a
          href={src}
          download={downloadName}
        >
          <Download className="size-4" />
          <span>Download</span>
        </a>
      </div>
      <audio controls preload="none" src={src}>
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
      className="lp-tool-alert"
    >
      <div className="flex-1">{message}</div>
      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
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
    <div className="lp-tool-quota">
      <div>
        <span className="lp-tool-quota-dot" aria-hidden="true" />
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
      >
        Sign in to save history →
      </Link>
    </div>
  );
}
