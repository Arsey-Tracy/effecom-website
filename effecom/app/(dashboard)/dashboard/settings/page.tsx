import type { Metadata } from "next";
import { SettingsWorkspace } from "@/components/settings-workspace";

export const metadata: Metadata = { title: "Settings" };

export default function DashboardSettingsPage() {
  return (
    <main id="main-content" className="dashboard-page">
      <div className="dashboard-inner">
        <header className="dashboard-heading">
          <div>
            <p className="landing-kicker">YOUR WORKSPACE</p>
            <h1>Settings</h1>
            <p>Adjust how the EFFECOM workspace behaves on this device.</p>
          </div>
        </header>
        <SettingsWorkspace />
      </div>
    </main>
  );
}
