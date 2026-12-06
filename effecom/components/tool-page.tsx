import { Suspense } from "react";
import { TranslationWorkspace } from "@/components/tools/translation-workspace";
import { VoiceWorkspace } from "@/components/tools/voice-workspace";
import { SpeechWorkspace } from "@/components/tools/speech-workspace";

export const toolDetails = {
  "speech-to-text": {
    title: "Speech to text",
    description: "Turn a supported WAV recording into a written transcript.",
  },
  "text-to-speech": {
    title: "Text to speech",
    description: "Create spoken audio from your text using a supported voice.",
  },
  translation: {
    title: "Translation",
    description:
      "Translate text between supported languages and optionally hear the result spoken.",
  },
} as const;

export type ToolSlug = keyof typeof toolDetails;

export function isToolSlug(value: string): value is ToolSlug {
  return value in toolDetails;
}

export function ToolPage({
  tool,
  audience = "guest",
}: {
  tool: ToolSlug;
  audience?: "guest" | "account";
}) {
  return (
    <main id="main-content" className="dashboard-page">
      <div className="dashboard-inner">
        <header className="dashboard-heading">
          <div>
            <p className="landing-kicker">
              {audience === "account" ? "ACCOUNT WORKSPACE" : "EFFECOM WORKSPACE"}
            </p>
            <h1>{toolDetails[tool].title}</h1>
            <p>{toolDetails[tool].description}</p>
          </div>
        </header>
        <Suspense fallback={<p role="status">Loading tool…</p>}>
          {tool === "translation" && <TranslationWorkspace audience={audience} />}
          {tool === "text-to-speech" && <VoiceWorkspace audience={audience} />}
          {tool === "speech-to-text" && <SpeechWorkspace audience={audience} />}
        </Suspense>
      </div>
    </main>
  );
}
