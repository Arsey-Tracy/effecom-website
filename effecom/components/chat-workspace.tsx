"use client";

import { useEffect, useRef, useState } from "react";
import { Loader2, Plus, Send, Trash2 } from "lucide-react";

import { ApiError, apiRequest } from "@/lib/api";

type ChatMessage = {
  id: string;
  role: "user" | "assistant" | "system";
  content: string;
  status: "pending" | "completed" | "failed";
  created_at: string;
};

type ChatConversation = {
  id: string;
  title: string;
  is_archived: boolean;
  last_message: ChatMessage | null;
  created_at: string;
  updated_at: string;
};

type ConversationPage = {
  count: number;
  results: ChatConversation[];
};

type ConversationDetail = {
  conversation: ChatConversation;
  messages: ChatMessage[];
};

type SendMessageResponse = {
  user_message: ChatMessage;
  assistant_message: ChatMessage;
};

export function ChatWorkspace() {
  const [conversations, setConversations] = useState<ChatConversation[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [draft, setDraft] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const transcriptRef = useRef<HTMLDivElement>(null);

  async function loadConversation(conversationId: string) {
    setError("");
    setActiveId(conversationId);
    try {
      const detail = await apiRequest<ConversationDetail>(
        `/api/v1/chat/conversations/${conversationId}/`,
      );
      setMessages(detail.messages);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not load chat.");
    }
  }

  useEffect(() => {
    let active = true;

    async function initializeConversations() {
      try {
        const page = await apiRequest<ConversationPage>(
          "/api/v1/chat/conversations/",
        );
        if (!active) return;

        setConversations(page.results);
        const firstConversation = page.results[0];
        if (firstConversation) {
          setActiveId(firstConversation.id);
          const detail = await apiRequest<ConversationDetail>(
            `/api/v1/chat/conversations/${firstConversation.id}/`,
          );
          if (!active) return;
          setMessages(detail.messages);
        } else {
          setActiveId(null);
          setMessages([]);
        }
      } catch (cause) {
        if (active) {
          setError(cause instanceof Error ? cause.message : "Could not load chats.");
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    void initializeConversations();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const transcript = transcriptRef.current;
    if (transcript) {
      transcript.scrollTop = transcript.scrollHeight;
    }
  }, [messages, sending]);

  async function createConversation() {
    setError("");
    try {
      const conversation = await apiRequest<ChatConversation>(
        "/api/v1/chat/conversations/",
        {
          method: "POST",
          body: JSON.stringify({ title: "New chat" }),
        },
      );
      setConversations((current) => [conversation, ...current]);
      setActiveId(conversation.id);
      setMessages([]);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not create chat.");
    }
  }

  async function deleteConversation(conversationId: string) {
    setError("");
    try {
      await apiRequest(`/api/v1/chat/conversations/${conversationId}/`, {
        method: "DELETE",
      });
      const remaining = conversations.filter(
        (conversation) => conversation.id !== conversationId,
      );
      setConversations(remaining);
      if (activeId === conversationId) {
        if (remaining.length > 0) {
          await loadConversation(remaining[0].id);
        } else {
          setActiveId(null);
          setMessages([]);
        }
      }
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not delete chat.");
    }
  }

  async function sendMessage() {
    const content = draft.trim();
    if (!activeId || !content || sending) return;

    setSending(true);
    setError("");
    const pendingMessage: ChatMessage = {
      id: `pending-${Date.now()}`,
      role: "assistant",
      content: "",
      status: "pending",
      created_at: new Date().toISOString(),
    };
    setDraft("");
    setMessages((current) => [
      ...current,
      {
        id: `user-${Date.now()}`,
        role: "user",
        content,
        status: "completed",
        created_at: new Date().toISOString(),
      },
      pendingMessage,
    ]);

    try {
      const result = await apiRequest<SendMessageResponse>(
        `/api/v1/chat/conversations/${activeId}/messages/`,
        {
          method: "POST",
          body: JSON.stringify({ content }),
        },
      );
      setMessages((current) => [
        ...current.filter(
          (message) =>
            message.status !== "pending" &&
            !message.id.startsWith("user-"),
        ),
        result.user_message,
        result.assistant_message,
      ]);
      setConversations((current) =>
        current
          .map((conversation) =>
            conversation.id === activeId
              ? {
                  ...conversation,
                  title:
                    conversation.title === "New chat"
                      ? content.length > 120
                        ? `${content.slice(0, 117)}...`
                        : content
                      : conversation.title,
                  updated_at: new Date().toISOString(),
                  last_message: result.assistant_message,
                }
              : conversation,
          )
          .sort((a, b) => b.updated_at.localeCompare(a.updated_at)),
      );
    } catch (cause) {
      setMessages((current) =>
        current.filter(
          (message) =>
            message.status !== "pending" &&
            !message.id.startsWith("user-"),
        ),
      );
      setError(cause instanceof ApiError ? cause.message : "Could not send message.");
    } finally {
      setSending(false);
    }
  }

  return (
    <section className="chat-workspace" aria-label="Chat workspace">
      <aside className="chat-conversation-sidebar">
        <button type="button" className="chat-new-button" onClick={createConversation}>
          <Plus aria-hidden="true" className="size-4" />
          New chat
        </button>
        <div className="chat-conversation-list">
          {conversations.map((conversation) => (
            <div
              className={`chat-conversation-row${activeId === conversation.id ? " is-active" : ""}`}
              key={conversation.id}
            >
              <button
                type="button"
                className="chat-conversation-select"
                onClick={() => void loadConversation(conversation.id)}
              >
                <span>{conversation.title}</span>
                {conversation.last_message && (
                  <small>{conversation.last_message.content}</small>
                )}
              </button>
              <button
                type="button"
                className="chat-conversation-delete"
                onClick={() => void deleteConversation(conversation.id)}
                aria-label={`Delete ${conversation.title}`}
              >
                <Trash2 aria-hidden="true" className="size-3.5" />
              </button>
            </div>
          ))}
          {!loading && conversations.length === 0 && (
            <p className="chat-empty-list">No conversations yet.</p>
          )}
        </div>
      </aside>

      <div className="chat-main">
        {error && <p className="chat-error" role="alert">{error}</p>}
        <div className="chat-transcript" ref={transcriptRef} aria-live="polite">
          {loading ? (
            <div className="chat-loading">
              <Loader2 aria-hidden="true" className="size-5 animate-spin" />
              Loading conversations…
            </div>
          ) : messages.length === 0 ? (
            <div className="chat-empty-state">
              <span>SF</span>
              <h2>Start a conversation</h2>
              <p>Ask a question, translate an idea, or draft a response.</p>
            </div>
          ) : (
            messages.map((message) => (
              <article
                className={`chat-message chat-message-${message.role}${message.status === "failed" ? " is-failed" : ""}`}
                key={message.id}
              >
                <div className="chat-message-avatar" aria-hidden="true">
                  {message.role === "assistant" ? "SF" : "YOU"}
                </div>
                <div className="chat-message-body">
                  {message.status === "pending" ? (
                    <div className="chat-thinking" aria-label="Assistant is thinking">
                      <span />
                      <span />
                      <span />
                    </div>
                  ) : (
                    <p>{message.content}</p>
                  )}
                </div>
              </article>
            ))
          )}
        </div>

        <form
          className="chat-composer"
          onSubmit={(event) => {
            event.preventDefault();
            void sendMessage();
          }}
        >
          <label htmlFor="chat-message" className="sr-only">
            Message
          </label>
          <textarea
            id="chat-message"
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter" && !event.shiftKey) {
                event.preventDefault();
                if (
                  event.nativeEvent.isComposing ||
                  event.nativeEvent.keyCode === 229
                ) {
                  return;
                }
                void sendMessage();
              }
            }}
            placeholder={activeId ? "Message Sunflower…" : "Create a chat to begin"}
            disabled={!activeId || sending}
            maxLength={4000}
            rows={2}
          />
          <button
            type="submit"
            disabled={!activeId || !draft.trim() || sending}
            aria-label="Send message"
          >
            {sending ? (
              <Loader2 aria-hidden="true" className="size-4 animate-spin" />
            ) : (
              <Send aria-hidden="true" className="size-4" />
            )}
          </button>
        </form>
        </div>
      </section>
  );
}
