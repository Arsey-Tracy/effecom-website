import type { Metadata } from "next";
import { CaptionVideoPage } from "@/components/caption-pages";

export const metadata: Metadata = { title: "Edit captions" };

export default async function DashboardVideoCaptionPage({
  params,
}: {
  params: Promise<{ videoId: string }>;
}) {
  const { videoId } = await params;
  return <CaptionVideoPage videoId={videoId} basePath="/dashboard/captions" />;
}
