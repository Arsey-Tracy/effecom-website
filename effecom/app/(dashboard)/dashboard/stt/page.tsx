import type { Metadata } from "next";
import { SpeechWorkspace } from "@/components/tools/speech-workspace";

export const metadata: Metadata = { title: "Speech to text" };

export default function DashboardSpeechToTextPage() {
  return (
    <div className="dashboard-page">
      <div className="dashboard-inner">
        <header className="dashboard-heading">
          <div>
            <p className="landing-kicker">WORKSPACE</p>
            <h1>Speech to text</h1>
            <p>
              Turn a supported WAV recording into a written transcript.
            </p>
          </div>
        </header>
        <SpeechWorkspace audience="account" />
      </div>
    </div>
  );
}
