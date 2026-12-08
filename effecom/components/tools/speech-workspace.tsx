"use client";

import { useEffect, useState } from "react";
import { AudioLines, FileAudio, Loader2, UploadCloud, X } from "lucide-react";
import { apiRequest } from "@/lib/api";
import {
  CopyButton,
  ErrorAlert,
  GuestQuotaBar,
  type GuestUsage,
} from "@/components/tools/shared-tool-components";

type LanguageItem = {
  code: string;
  name: string;
};

type ToolOptions = {
  stt_languages: LanguageItem[];
};

export function SpeechWorkspace({
  audience,
}: {
  audience: "guest" | "account";
}) {
  const [sttLanguages, setSttLanguages] = useState<LanguageItem[]>([]);
  const [language, setLanguage] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [transcript, setTranscript] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [dragActive, setDragActive] = useState(false);
  const [guestUsage, setGuestUsage] = useState<GuestUsage | null>(null);

  useEffect(() => {
    let active = true;

    apiRequest<ToolOptions>("/api/v1/auth/options/")
      .then((data) => {
        if (!active) return;
        setSttLanguages(data.stt_languages || []);
        if (data.stt_languages?.length > 0) {
          setLanguage(data.stt_languages[0].code);
        }
      })
      .catch((cause: unknown) => {
        if (!active) return;
        setError(
          cause instanceof Error
            ? cause.message
            : "Could not load speech recognition languages.",
        );
      });

    if (audience === "guest") {
      apiRequest("/api/v1/guest/session/", {
        method: "POST",
        body: JSON.stringify({}),
      })
        .catch(() => {})
        .finally(() => {
          if (!active) return;
          apiRequest<GuestUsage>("/api/v1/guest/usage/")
            .then((usage) => {
              if (active) setGuestUsage(usage);
            })
            .catch(() => {});
        });
    }

    return () => {
      active = false;
    };
  }, [audience]);

  function handleFileSelection(selectedFile: File | null) {
    if (!selectedFile) return;
    if (selectedFile.size > 25 * 1024 * 1024) {
      setError("Audio file must be 25 MB or smaller.");
      return;
    }
    setFile(selectedFile);
    setError("");
    setTranscript(null);
  }

  function handleDrop(e: React.DragEvent) {
    e.preventDefault();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileSelection(e.dataTransfer.files[0]);
    }
  }

  async function handleTranscribe(e: React.FormEvent) {
    e.preventDefault();
    if (!file) {
      setError("Please choose or drop an audio recording to transcribe.");
      return;
    }
    if (!language) {
      setError("Please select the spoken language in the audio.");
      return;
    }

    setError("");
    setTranscript(null);
    setLoading(true);

    try {
      const formData = new FormData();
      formData.append("audio", file);
      formData.append("language", language);

      const result = await apiRequest<{
        audio_transcription?: string;
        transcription?: string;
        text?: string;
      }>("/api/v1/stt/", {
        method: "POST",
        audience,
        body: formData,
      });

      const textResult =
        result.audio_transcription ||
        result.transcription ||
        result.text ||
        "";
      setTranscript(textResult);

      if (audience === "guest") {
        apiRequest<GuestUsage>("/api/v1/guest/usage/")
          .then(setGuestUsage)
          .catch(() => {});
      }
    } catch (cause: unknown) {
      setError(
        cause instanceof Error
          ? cause.message
          : "Transcription could not be completed. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex flex-col gap-6 w-full max-w-3xl">
      {audience === "guest" && (
        <GuestQuotaBar usage={guestUsage} toolType="stt" />
      )}

      <ErrorAlert message={error} onDismiss={() => setError("")} />

      <form
        onSubmit={handleTranscribe}
        className="rounded-2xl border border-border bg-card p-6 shadow-sm sm:p-7 flex flex-col gap-5"
      >
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="stt-language"
            className="text-sm font-semibold text-foreground"
          >
            Spoken language
          </label>
          <select
            id="stt-language"
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            disabled={loading || sttLanguages.length === 0}
            className="h-11 rounded-xl border border-input bg-background px-3 text-sm font-medium text-foreground transition-colors hover:border-primary/40 focus:border-primary focus:outline-none focus:ring-4 focus:ring-primary/15"
          >
            {sttLanguages.map(({ code, name }) => (
              <option key={code} value={code}>
                {name} ({code})
              </option>
            ))}
          </select>
        </div>

        {/* Drop zone */}
        <div className="flex flex-col gap-1.5">
          <span className="text-sm font-semibold text-foreground">
            Audio recording
          </span>

          {!file ? (
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setDragActive(true);
              }}
              onDragLeave={() => setDragActive(false)}
              onDrop={handleDrop}
              className={`relative flex flex-col items-center justify-center rounded-xl border-2 border-dashed p-8 text-center transition-colors ${
                dragActive
                  ? "border-primary bg-primary/5"
                  : "border-border hover:border-primary/50 bg-muted/20"
              }`}
            >
              <UploadCloud className="size-10 text-muted-foreground mb-3" />
              <p className="text-sm font-medium text-foreground">
                Drop your audio recording here, or{" "}
                <label
                  htmlFor="stt-file-input"
                  className="text-primary hover:underline cursor-pointer"
                >
                  browse files
                </label>
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                WAV format supported (up to 4 MB for instant online transcription)
              </p>
              <input
                id="stt-file-input"
                type="file"
                accept="audio/wav,.wav,audio/*"
                onChange={(e) =>
                  handleFileSelection(e.target.files?.[0] ?? null)
                }
                className="sr-only"
                disabled={loading}
              />
            </div>
          ) : (
            <div className="flex items-center justify-between rounded-xl border border-border bg-muted/30 p-3.5">
              <div className="flex items-center gap-3 min-w-0">
                <FileAudio className="size-6 text-primary shrink-0" />
                <div className="min-w-0">
                  <p className="text-sm font-medium text-foreground truncate">
                    {file.name}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {(file.size / (1024 * 1024)).toFixed(2)} MB
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setFile(null)}
                disabled={loading}
                className="size-8 inline-flex items-center justify-center rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
                title="Remove file"
              >
                <X className="size-4" />
              </button>
            </div>
          )}
        </div>

        <div className="flex items-center justify-between pt-2">
          <span className="text-xs text-muted-foreground">
            Accurate African language speech transcription
          </span>

          <button
            type="submit"
            disabled={loading || !file}
            className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-primary px-6 py-2.5 text-sm font-semibold text-primary-foreground shadow-xs hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-50 transition-colors"
          >
            {loading ? (
              <>
                <Loader2 className="size-4 animate-spin" />
                <span>Transcribing…</span>
              </>
            ) : (
              <>
                <AudioLines className="size-4" />
                <span>Transcribe audio</span>
              </>
            )}
          </button>
        </div>
      </form>

      {/* Transcript Card */}
      {transcript && (
        <div className="rounded-2xl border border-border bg-card p-6 shadow-sm sm:p-7 flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold tracking-wide uppercase text-muted-foreground">
              Transcription result
            </h3>
            <CopyButton text={transcript} />
          </div>
          <p className="text-base leading-relaxed text-foreground whitespace-pre-wrap select-text">
            {transcript}
          </p>
        </div>
      )}
    </div>
  );
}
