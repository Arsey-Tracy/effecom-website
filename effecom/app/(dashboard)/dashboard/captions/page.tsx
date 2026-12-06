import type { Metadata } from "next";
import { CaptionsLanding } from "@/components/caption-pages";

export const metadata: Metadata = { title: "Captions" };

export default function DashboardCaptionsPage() {
  return <CaptionsLanding basePath="/dashboard/captions" />;
}
