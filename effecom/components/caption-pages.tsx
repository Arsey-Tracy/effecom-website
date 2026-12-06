import Link from "next/link";
import { CaptionDashboard } from "@/components/caption-dashboard";
import { CaptionWorkspace } from "@/components/caption-workspace";
import { VideoCaptionEditor } from "@/components/video-caption-editor";

type CaptionBasePathProps = { basePath?: string };

export function CaptionsLanding({
  basePath = "/captions",
}: CaptionBasePathProps) {
  return (
    <main id="main-content" className="dashboard-page">
      <div className="dashboard-inner">
        <header className="dashboard-heading">
          <div>
            <p className="landing-kicker">ACCESSIBLE VIDEO</p>
            <h1>Video captions</h1>
            <p>Transcribe, review, and export captions for your videos.</p>
          </div>
          <Link
            className="landing-button landing-button-secondary"
            href={`${basePath}/audio`}
          >
            Open audio captions
          </Link>
        </header>
        <CaptionDashboard basePath={basePath} />
      </div>
    </main>
  );
}

export function AudioCaptionsLanding({
  basePath = "/captions",
}: CaptionBasePathProps) {
  return (
    <main id="main-content" className="dashboard-page">
      <div className="dashboard-inner">
        <header className="dashboard-heading">
          <div>
            <p className="landing-kicker">AUDIO TO SUBTITLES</p>
            <h1>Audio captions</h1>
            <p>Keep using the existing WAV transcription and SRT editor.</p>
          </div>
          <Link
            className="landing-button landing-button-secondary"
            href={basePath}
          >
            Back to video captions
          </Link>
        </header>
        <CaptionWorkspace />
      </div>
    </main>
  );
}

export function CaptionVideoPage({
  videoId,
  basePath = "/captions",
}: CaptionBasePathProps & { videoId: string }) {
  return (
    <VideoCaptionEditor key={videoId} videoId={videoId} basePath={basePath} />
  );
}
