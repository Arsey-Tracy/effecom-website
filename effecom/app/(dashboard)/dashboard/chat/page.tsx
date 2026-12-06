import type { Metadata } from "next";

import { ChatWorkspace } from "@/components/chat-workspace";

export const metadata: Metadata = { title: "Chat" };

export default function DashboardChatPage() {
  return (
    <div className="dashboard-page">
      <div className="dashboard-inner chat-dashboard-inner">
        <header className="dashboard-heading">
          <div>
            <p className="landing-kicker">WORKSPACE</p>
            <h1>Chat</h1>
            <p>Have a conversation with the Sunflower AI assistant.</p>
          </div>
        </header>
        <ChatWorkspace />
      </div>
    </div>
  );
}
