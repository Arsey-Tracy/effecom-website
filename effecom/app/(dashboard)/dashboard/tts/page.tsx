import type { Metadata } from "next";
import { VoiceWorkspace } from "@/components/tools/voice-workspace";

export const metadata: Metadata = { title: "Text to speech" };

export default function DashboardTextToSpeechPage() {
  return (
    <div className="dashboard-page">
      <div className="dashboard-inner">
        <header className="dashboard-heading">
          <div>
            <p className="landing-kicker">WORKSPACE</p>
            <h1>Text to speech</h1>
            <p>
              Create spoken audio from your text using a supported voice.
            </p>
          </div>
        </header>
        <VoiceWorkspace audience="account" />
      </div>
    </div>
  );
}
