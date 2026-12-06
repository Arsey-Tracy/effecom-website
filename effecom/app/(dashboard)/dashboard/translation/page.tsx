import type { Metadata } from "next";
import { TranslationWorkspace } from "@/components/tools/translation-workspace";

export const metadata: Metadata = { title: "Translation" };

export default function DashboardTranslationPage() {
  return (
    <div className="dashboard-page">
      <div className="dashboard-inner">
        <header className="dashboard-heading">
          <div>
            <p className="landing-kicker">WORKSPACE</p>
            <h1>Translation</h1>
            <p>
              Translate text between supported African languages and English.
            </p>
          </div>
        </header>
        <TranslationWorkspace audience="account" />
      </div>
    </div>
  );
}
