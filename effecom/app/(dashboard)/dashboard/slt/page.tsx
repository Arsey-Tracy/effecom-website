import type { Metadata } from "next";
import { SignLanguageWorkspace } from "@/components/tools/sign-language-workspace";

export const metadata: Metadata = { title: "Text to sign" };

export default function DashboardSignLanguagePage() {
  return (
    <div className="dashboard-page">
      <div className="dashboard-inner">
        <header className="dashboard-heading">
          <div>
            <p className="landing-kicker">ACCESSIBILITY LAB</p>
            <h1>Text to sign</h1>
            <p>
              Explore a text-to-Uganda Sign Language experience. The signing
              model is still under development.
            </p>
          </div>
        </header>
        <SignLanguageWorkspace />
      </div>
    </div>
  );
}
