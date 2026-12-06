import type { Metadata } from "next";
import { AudioCaptionsLanding } from "@/components/caption-pages";

export const metadata: Metadata = { title: "Audio captions" };

export default function GuestAudioCaptionsPage() {
  return <AudioCaptionsLanding basePath="/captions" />;
}
