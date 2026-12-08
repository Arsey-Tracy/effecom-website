"use client";

import { useEffect, useMemo, useState } from "react";
import { Loader2, Volume2 } from "lucide-react";
import { apiRequest } from "@/lib/api";
import {
  AudioPlayer,
  ErrorAlert,
  GuestQuotaBar,
  type GuestUsage,
} from "@/components/tools/shared-tool-components";

type VoiceItem = {
  language: string;
  name: string;
};

type LanguageItem = {
  code: string;
  name: string;
};

type ToolOptions = {
  languages: LanguageItem[];
  voices: VoiceItem[];
  max_text_length: number;
};

export function VoiceWorkspace({
  audience,
}: {
  audience: "guest" | "account";
}) {
  const [options, setOptions] = useState<ToolOptions | null>(null);
  const [text, setText] = useState("");
  const [language, setLanguage] = useState("");
  const [voice, setVoice] = useState("");
  const [loading, setLoading] = useState(false);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [guestUsage, setGuestUsage] = useState<GuestUsage | null>(null);

  useEffect(() => {
    let active = true;

    apiRequest<ToolOptions>("/api/v1/auth/options/")
      .then((data) => {
        if (!active) return;
        setOptions(data);
        const availableLanguages = [
          ...new Set(data.voices.map((v) => v.language)),
        ];
        const defaultLang = availableLanguages[0] || "lug";
        setLanguage(defaultLang);
        const defaultVoice =
          data.voices.find((v) => v.language === defaultLang)?.name || "";
        setVoice(defaultVoice);
      })
      .catch((cause: unknown) => {
        if (!active) return;
        setError(
          cause instanceof Error
            ? cause.message
            : "Could not load voices and options.",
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

  const availableLanguages = useMemo(() => {
    if (!options) return [];
    const languageCodes = [...new Set(options.voices.map((v) => v.language))];
    return languageCodes.map((code) => ({
      code,
      name:
        options.languages.find((l) => l.code === code)?.name ||
        code.toUpperCase(),
    }));
  }, [options]);

  const availableVoices = useMemo(() => {
    if (!options || !language) return [];
    return options.voices.filter((v) => v.language === language);
  }, [options, language]);

  async function handleGenerate(e: React.FormEvent) {
    e.preventDefault();
    if (!text.trim()) {
      setError("Enter text to convert to speech.");
      return;
    }
    if (!language || !voice) {
      setError("Please select a language and voice.");
      return;
    }

    setError("");
    setAudioUrl(null);
    setLoading(true);

    try {
      const result = await apiRequest<{ audio_url?: string; url?: string }>(
        "/api/v1/tts/",
        {
          method: "POST",
          audience,
          body: JSON.stringify({
            text: text.trim(),
            language,
            voice,
          }),
        },
      );

      const url = result.audio_url || result.url;
      if (url) {
        setAudioUrl(url);
      } else {
        throw new Error("Speech generation completed without an audio link.");
      }

      if (audience === "guest") {
        apiRequest<GuestUsage>("/api/v1/guest/usage/")
          .then(setGuestUsage)
          .catch(() => {});
      }
    } catch (cause: unknown) {
      setError(
        cause instanceof Error
          ? cause.message
          : "Could not generate speech. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  }

  const maxLength = options?.max_text_length || 2000;

  return (
    <div className="flex flex-col gap-6 w-full max-w-3xl">
      {audience === "guest" && (
        <GuestQuotaBar usage={guestUsage} toolType="tts" />
      )}

      <ErrorAlert message={error} onDismiss={() => setError("")} />

      <form
        onSubmit={handleGenerate}
        className="rounded-2xl border border-border bg-card p-6 shadow-sm sm:p-7 flex flex-col gap-5"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="tts-language"
              className="text-sm font-semibold text-foreground"
            >
              Language
            </label>
            <select
              id="tts-language"
              value={language}
              onChange={(e) => {
                const newLang = e.target.value;
                setLanguage(newLang);
                const matchingVoice =
                  options?.voices.find((v) => v.language === newLang)?.name || "";
                setVoice(matchingVoice);
                setAudioUrl(null);
              }}
              disabled={loading || availableLanguages.length === 0}
              className="h-11 rounded-xl border border-input bg-background px-3 text-sm font-medium text-foreground transition-colors hover:border-primary/40 focus:border-primary focus:outline-none focus:ring-4 focus:ring-primary/15"
            >
              {availableLanguages.map(({ code, name }) => (
                <option key={code} value={code}>
                  {name}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="tts-voice"
              className="text-sm font-semibold text-foreground"
            >
              Voice
            </label>
            <select
              id="tts-voice"
              value={voice}
              onChange={(e) => {
                setVoice(e.target.value);
                setAudioUrl(null);
              }}
              disabled={loading || availableVoices.length === 0}
              className="h-11 rounded-xl border border-input bg-background px-3 text-sm font-medium text-foreground transition-colors hover:border-primary/40 focus:border-primary focus:outline-none focus:ring-4 focus:ring-primary/15"
            >
              {availableVoices.map(({ name }) => (
                <option key={name} value={name}>
                  {name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="tts-text"
            className="text-sm font-semibold text-foreground"
          >
            Text to speak
          </label>
          <textarea
            id="tts-text"
            value={text}
            onChange={(e) => {
              setText(e.target.value);
              setError("");
            }}
            maxLength={maxLength}
            rows={5}
            placeholder="Write something you would like to hear spoken aloud…"
            disabled={loading}
            className="w-full rounded-xl border border-input bg-background p-4 text-base leading-relaxed text-foreground placeholder:text-muted-foreground transition-colors hover:border-primary/40 focus:border-primary focus:outline-none focus:ring-4 focus:ring-primary/15"
          />
          <div className="flex justify-end text-xs text-muted-foreground">
            <span>
              {text.length}/{maxLength}
            </span>
          </div>
        </div>

        <div className="flex items-center justify-between pt-2">
          <span className="text-xs text-muted-foreground">
            Natural African language speech synthesis
          </span>

          <button
            type="submit"
            disabled={loading || !text.trim() || !voice}
            className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-primary px-6 py-2.5 text-sm font-semibold text-primary-foreground shadow-xs hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-50 transition-colors"
          >
            {loading ? (
              <>
                <Loader2 className="size-4 animate-spin" />
                <span>Generating audio…</span>
              </>
            ) : (
              <>
                <Volume2 className="size-4" />
                <span>Generate speech</span>
              </>
            )}
          </button>
        </div>
      </form>

      {audioUrl && (
        <AudioPlayer src={audioUrl} title={`Generated voice (${voice})`} />
      )}
    </div>
  );
}
