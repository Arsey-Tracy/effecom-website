import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isToolSlug, ToolPage, toolDetails } from "@/components/tool-page";

type ToolPageProps = { params: Promise<{ tool: string }> };

export const metadata: Metadata = { title: "EFFECOM Workspace" };

export function generateStaticParams() {
  return Object.keys(toolDetails).map((tool) => ({ tool }));
}

export default async function GuestToolPage({ params }: ToolPageProps) {
  const { tool } = await params;
  if (!isToolSlug(tool)) notFound();
  return <ToolPage tool={tool} audience="guest" />;
}
