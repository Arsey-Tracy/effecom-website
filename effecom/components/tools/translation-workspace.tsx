"use client";

import { useEffect, useMemo, useState } from "react";
import {
  ArrowLeftRight,
  Languages,
  Loader2,
  Trash2,
  Volume2,
} from "lucide-react";
import { apiRequest } from "@/lib/api";
import {
  AudioPlayer,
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
  languages: LanguageItem[];
  voices: { language: string; name: string }[];
  max_text_length: number;
};

type TranslationRecord = {
  id: number;
  source_text: string;
  translated_text: string;
  source_language: string;
  detected_source_language?: string;
  target_language: string;
  created_at: string;
};

type PaginatedTranslations = {
  count: number;
  results: TranslationRecord[];
};

export function TranslationWorkspace({
  audience,
}: {
  audience: "guest" | "account";
}) {
  const [languages, setLanguages] = useState<LanguageItem[]>([]);
  const [voices, setVoices] = useState<{ language: string; name: string }[]>([]);
  const [maxLength, setMaxLength] = useState(2000);
  const [setupErrors, setSetupErrors] = useState<string[]>([]);
  const [setupLoading, setSetupLoading] = useState(true);
  const [setupRetryCount, setSetupRetryCount] = useState(0);

  const [sourceLanguage, setSourceLanguage] = useState(""); // "" = detect automatically
  const [targetLanguage, setTargetLanguage] = useState("eng");
  const [sourceText, setSourceText] = useState("");
  const [targetText, setTargetText] = useState("");
  const [detectedLanguage, setDetectedLanguage] = useState<string | null>(null);

  const [translating, setTranslating] = useState(false);
  const [detecting, setDetecting] = useState(false);
  const [speechLoading, setSpeechLoading] = useState(false);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);

  const [error, setError] = useState("");
  const [speechError, setSpeechError] = useState("");

  const [guestUsage, setGuestUsage] = useState<GuestUsage | null>(null);
  const [history, setHistory] = useState<TranslationRecord[]>([]);

  useEffect(() => {
    let active = true;

    Promise.allSettled([
      apiRequest<LanguageItem[]>("/api/v1/languages/?capability=translation"),
      apiRequest<ToolOptions>("/api/v1/auth/options/"),
    ]).then(([languageResult, optionsResult]) => {
      if (!active) return;
      const failures: string[] = [];

      if (languageResult.status === "fulfilled") {
        const data = languageResult.value;
        setLanguages(data);
        const hasEng = data.some((item) => item.code === "eng");
        if (hasEng) {
          setTargetLanguage("eng");
        } else if (data.length > 0) {
          setTargetLanguage(data[0].code);
        }
      } else {
        failures.push("Could not load translation languages.");
      }

      if (optionsResult.status === "fulfilled") {
        const data = optionsResult.value;
        setVoices(data.voices);
        setMaxLength(data.max_text_length || 2000);
      } else {
        failures.push("Could not load voice options.");
      }

      setSetupErrors(failures);
      setSetupLoading(false);
    });

    return () => {
      active = false;
    };
  }, [setupRetryCount]);

  // Load audience-specific data
  useEffect(() => {
    let active = true;

    // Audience-specific initialization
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
    } else {
      apiRequest<PaginatedTranslations | TranslationRecord[]>(
        "/api/v1/translations/",
        { audience: "account" },
      )
        .then((data) => {
          if (!active) return;
          const records = Array.isArray(data) ? data : data.results || [];
          setHistory(records);
        })
        .catch(() => {});
    }

    return () => {
      active = false;
    };
  }, [audience]);

  // Voice available for the selected target language
  const availableVoice = useMemo(
    () => voices.find((v) => v.language === targetLanguage)?.name ?? null,
    [voices, targetLanguage],
  );

  async function handleSwapLanguages() {
    if (!sourceLanguage) return;
    const prevSource = sourceLanguage;
    const prevTarget = targetLanguage;
    setSourceLanguage(prevTarget);
    setTargetLanguage(prevSource);

    // Also swap text if both exist
    if (targetText) {
      setSourceText(targetText);
      setTargetText(sourceText);
    }
    setAudioUrl(null);
  }

  function clearTranslationResult() {
    setTargetText("");
    setAudioUrl(null);
    setSpeechError("");
  }

  async function handleDetectLanguage() {
    if (!sourceText.trim()) return;
    setDetecting(true);
    try {
      const result = await apiRequest<{ language: string }>(
        "/api/v1/language-detection/",
        {
          method: "POST",
          body: JSON.stringify({ text: sourceText.trim() }),
        },
      );
      if (result?.language) {
        setDetectedLanguage(result.language);
      }
    } catch {
      // Non-fatal
    } finally {
      setDetecting(false);
    }
  }

  async function handleTranslate() {
    const text = sourceText.trim();
    if (!text) {
      setError("Please enter text to translate.");
      return;
    }
    if (audience === "guest" && !guestUsage) {
      setError("Guest translation limits are still loading. Please try again.");
      return;
    }
    const characterLimit =
      audience === "guest" && guestUsage
        ? Math.min(maxLength, guestUsage.translation_char_limit)
        : maxLength;
    if (text.length > characterLimit) {
      setError(
        `Keep the text to ${characterLimit} characters or fewer per request.`,
      );
      return;
    }
    setError("");
    setSpeechError("");
    setAudioUrl(null);
    setTranslating(true);

    try {
      const payload: {
        text: string;
        target_language: string;
        source_language?: string;
      } = {
        text,
        target_language: targetLanguage,
      };
      if (sourceLanguage) {
        payload.source_language = sourceLanguage;
      }

      const result = await apiRequest<TranslationRecord>(
        "/api/v1/translations/",
        {
          method: "POST",
          audience,
          body: JSON.stringify(payload),
        },
      );

      setTargetText(result.translated_text || "");
      if (result.detected_source_language) {
        setDetectedLanguage(result.detected_source_language);
      }

      // Refresh audience metrics
      if (audience === "guest") {
        apiRequest<GuestUsage>("/api/v1/guest/usage/")
          .then(setGuestUsage)
          .catch(() => {});
      } else {
        setHistory((prev) => [result, ...prev]);
      }
    } catch (cause: unknown) {
      setError(
        cause instanceof Error
          ? cause.message
          : "Translation request failed. Please try again.",
      );
    } finally {
      setTranslating(false);
    }
  }

  async function handleListen() {
    if (!targetText.trim() || !availableVoice) return;
    setSpeechError("");
    setSpeechLoading(true);

    try {
      const result = await apiRequest<{ audio_url?: string; url?: string }>(
        "/api/v1/tts/",
        {
          method: "POST",
          audience,
          body: JSON.stringify({
            text: targetText.trim(),
            language: targetLanguage,
            voice: availableVoice,
          }),
        },
      );
      const url = result.audio_url || result.url;
      if (url) {
        setAudioUrl(url);
      }
    } catch (cause: unknown) {
      setSpeechError(
        cause instanceof Error
          ? cause.message
          : "Could not generate speech for this translation.",
      );
    } finally {
      setSpeechLoading(false);
    }
  }

  function handleClear() {
    setSourceText("");
    setTargetText("");
    setDetectedLanguage(null);
    setAudioUrl(null);
    setError("");
    setSpeechError("");
  }

  const sourceLangName =
    languages.find((l) => l.code === (detectedLanguage || sourceLanguage))
      ?.name ?? (detectedLanguage || sourceLanguage);
  const inputMaxLength =
    audience === "guest" && guestUsage
      ? Math.min(maxLength, guestUsage.translation_char_limit)
      : maxLength;

  return (
    <div className="flex flex-col gap-6 w-full max-w-5xl">
      {audience === "guest" && (
        <GuestQuotaBar usage={guestUsage} toolType="translation" />
      )}

      <ErrorAlert message={error} onDismiss={() => setError("")} />
      {setupErrors.length > 0 && (
        <div
          role="alert"
          className="lp-tool-alert"
        >
          <p>{setupErrors.join(" ")}</p>
          <button
            type="button"
            onClick={() => {
              setSetupErrors([]);
              setSetupLoading(true);
              setSetupRetryCount((count) => count + 1);
            }}
            disabled={setupLoading}
            className="rounded-md border border-current px-3 py-1.5 font-medium disabled:opacity-60"
          >
            {setupLoading ? "Retrying…" : "Retry settings"}
          </button>
        </div>
      )}

      {/* Main Two-Pane Translation Card */}
      <div className="rounded-2xl border border-border bg-card shadow-sm overflow-hidden">
        {/* Language Controls Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border/80 bg-muted/30 px-4 py-3">
          <div className="flex items-center gap-2">
            <label
              htmlFor="translation-source-language"
              className="text-sm font-semibold text-foreground"
            >
              From
            </label>
            <select
              value={sourceLanguage}
              onChange={(e) => {
                setSourceLanguage(e.target.value);
                setDetectedLanguage(null);
                clearTranslationResult();
              }}
              id="translation-source-language"
              className="h-10 rounded-xl border border-input bg-background px-3 text-sm font-medium text-foreground transition-colors hover:border-primary/40 focus:border-primary focus:outline-none focus:ring-4 focus:ring-primary/15"
              disabled={translating}
            >
              <option value="">Detect language</option>
              {languages.map(({ code, name }) => (
                <option key={code} value={code}>
                  {name}
                </option>
              ))}
            </select>

            {detectedLanguage && !sourceLanguage && (
              <span className="text-xs text-muted-foreground font-medium">
                (Detected: {sourceLangName})
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={handleSwapLanguages}
            disabled={!sourceLanguage || translating}
            className="inline-flex size-8 items-center justify-center rounded-full hover:bg-muted text-muted-foreground hover:text-foreground disabled:opacity-40 transition-colors"
            title="Swap languages"
            aria-label="Swap source and target languages"
          >
            <ArrowLeftRight className="size-4" />
          </button>

          <div className="flex items-center gap-2">
            <label
              htmlFor="translation-target-language"
              className="text-sm font-semibold text-foreground"
            >
              To
            </label>
            <select
              value={targetLanguage}
              onChange={(e) => {
                setTargetLanguage(e.target.value);
                clearTranslationResult();
              }}
              id="translation-target-language"
              className="h-10 rounded-xl border border-input bg-background px-3 text-sm font-medium text-foreground transition-colors hover:border-primary/40 focus:border-primary focus:outline-none focus:ring-4 focus:ring-primary/15"
              disabled={translating}
            >
              {languages
                .filter((l) => !sourceLanguage || l.code !== sourceLanguage)
                .map(({ code, name }) => (
                  <option key={code} value={code}>
                    {name}
                  </option>
                ))}
            </select>
          </div>
        </div>

        {/* Two Panes */}
        <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-border">
          {/* Source Text Pane */}
          <div className="flex flex-col p-4">
            <label
              htmlFor="translation-source-text"
              className="mb-2 text-xs font-semibold text-muted-foreground"
            >
              Text to translate
            </label>
            <textarea
              id="translation-source-text"
              value={sourceText}
              onChange={(e) => {
                setSourceText(e.target.value);
                setError("");
                setDetectedLanguage(null);
                clearTranslationResult();
              }}
              maxLength={inputMaxLength}
              rows={7}
              placeholder="Enter text to translate…"
              className="w-full resize-none border-0 bg-transparent p-0 text-base leading-relaxed text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-0"
              disabled={translating}
            />

            <div className="mt-4 flex items-center justify-between pt-3 border-t border-border/50 text-xs text-muted-foreground">
              <div className="flex items-center gap-2">
                {sourceText && (
                  <button
                    type="button"
                    onClick={handleClear}
                    className="inline-flex items-center gap-1 hover:text-foreground transition-colors"
                  >
                    <Trash2 className="size-3.5" />
                    <span>Clear</span>
                  </button>
                )}
                {!sourceLanguage && sourceText.length > 3 && (
                  <button
                    type="button"
                    onClick={handleDetectLanguage}
                    disabled={detecting}
                    className="text-primary hover:underline font-medium"
                  >
                    {detecting ? "Detecting…" : "Check language"}
                  </button>
                )}
              </div>
              <span>
                {sourceText.length}/{inputMaxLength}
              </span>
            </div>
          </div>

          {/* Target Text Pane */}
          <div className="flex flex-col p-4 bg-muted/10">
            <div className="min-h-35 flex-1">
              {translating ? (
                <div className="flex items-center gap-2 text-sm text-muted-foreground pt-2">
                  <Loader2 className="size-4 animate-spin text-primary" />
                  <span>Translating…</span>
                </div>
              ) : targetText ? (
                <p className="whitespace-pre-wrap text-base leading-relaxed text-foreground select-text">
                  {targetText}
                </p>
              ) : (
                <p className="text-sm text-muted-foreground/60 select-none">
                  Translation will appear here…
                </p>
              )}
            </div>

            <div className="mt-4 flex items-center justify-between pt-3 border-t border-border/50">
              <div className="flex items-center gap-2">
                {availableVoice && targetText && (
                  <button
                    type="button"
                    onClick={handleListen}
                    disabled={speechLoading || translating}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-md border border-border bg-background hover:bg-muted text-foreground transition-colors disabled:opacity-50"
                  >
                    {speechLoading ? (
                      <Loader2 className="size-3.5 animate-spin" />
                    ) : (
                      <Volume2 className="size-3.5 text-primary" />
                    )}
                    <span>Listen</span>
                  </button>
                )}
              </div>

              {targetText && <CopyButton text={targetText} />}
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border bg-muted/20 px-4 py-3">
          <span className="text-xs text-muted-foreground">
            Powered by Sunbird AI translation
          </span>

          <button
            type="button"
            onClick={handleTranslate}
            disabled={
              translating ||
              setupLoading ||
              languages.length === 0 ||
              !sourceText.trim()
            }
            className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-primary px-6 py-2.5 text-sm font-semibold text-primary-foreground shadow-xs hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-50 transition-colors"
          >
            {translating ? (
              <>
                <Loader2 className="size-4 animate-spin" />
                <span>Translating…</span>
              </>
            ) : (
              <>
                <Languages className="size-4" />
                <span>Translate</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Audio Player if generated */}
      {speechError && (
        <ErrorAlert
          message={speechError}
          onDismiss={() => setSpeechError("")}
        />
      )}
      {audioUrl && (
        <AudioPlayer src={audioUrl} title={`Spoken in ${targetLanguage.toUpperCase()}`} />
      )}

      {/* Account Recent Translations History */}
      {audience === "account" && history.length > 0 && (
        <div className="mt-6 flex flex-col gap-3">
          <h3 className="text-sm font-semibold tracking-wide uppercase text-muted-foreground">
            Your recent translations
          </h3>
          <div className="grid gap-2">
            {history.slice(0, 10).map((record) => (
              <div
                key={record.id}
                className="flex flex-col gap-1.5 rounded-xl border border-border bg-card p-3.5 text-sm transition-colors hover:border-border/80"
              >
                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <span className="font-medium text-foreground">
                    {record.source_language.toUpperCase()} →{" "}
                    {record.target_language.toUpperCase()}
                  </span>
                  <time dateTime={record.created_at}>
                    {new Date(record.created_at).toLocaleDateString()}
                  </time>
                </div>
                <p className="text-xs text-muted-foreground line-clamp-1">
                  {record.source_text}
                </p>
                <p className="font-medium text-foreground line-clamp-2">
                  {record.translated_text}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
