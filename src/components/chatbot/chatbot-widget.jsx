"use client";

import { useEffect, useRef, useState } from "react";
import { Bot, Loader2, MessageCircle, Send, X } from "lucide-react";
import { askChatbot } from "@/lib/api";

const DEFAULT_DISCLAIMER =
  "This is general blood donation information, not medical advice. Please consult a healthcare professional for personal medical advice.";

const SUGGESTIONS = [
  "How many requests are open?",
  "Who can donate blood?",
  "How do I prepare?",
  "What happens during donation?",
  "Aftercare tips",
];

const INITIAL_MESSAGE = {
  role: "assistant",
  content:
    "Hi! I'm the Life Drop assistant. Ask me about blood donation, open request counts, or how to use this website.",
};

export default function ChatbotWidget() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([INITIAL_MESSAGE]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [disclaimer, setDisclaimer] = useState(DEFAULT_DISCLAIMER);
  const endRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, open]);

  const sendMessage = async (text) => {
    const question = String(text || "").trim();
    if (!question || sending) return;

    setMessages((current) => [
      ...current,
      { role: "user", content: question },
    ]);
    setInput("");
    setSending(true);

    try {
      const data = await askChatbot(question);
      if (data.disclaimer) setDisclaimer(data.disclaimer);
      setMessages((current) => [
        ...current,
        {
          role: "assistant",
          content: data.reply,
          source: data.source,
        },
      ]);
    } catch (error) {
      setMessages((current) => [
        ...current,
        {
          role: "assistant",
          content:
            error.message ||
            "I could not reach the server right now. Please try again in a moment.",
          error: true,
        },
      ]);
    } finally {
      setSending(false);
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    sendMessage(input);
  };

  return (
    <div className="fixed right-4 bottom-4 z-50 flex flex-col items-end gap-3 sm:right-6 sm:bottom-6">
      {open && (
        <section
          className="card w-[min(92vw,24rem)] overflow-hidden border border-base-300 bg-base-100 shadow-2xl"
          aria-label="Blood donation chatbot"
        >
          <header className="flex items-center justify-between gap-3 bg-primary px-4 py-3 text-primary-content">
            <div className="flex items-center gap-2.5">
              <span className="flex size-8 items-center justify-center rounded-full bg-primary-content/15">
                <Bot className="size-4" />
              </span>
              <div>
                <p className="text-sm font-semibold">Life Drop Assistant</p>
                <p className="text-xs text-primary-content/75">
                  General donation guide
                </p>
              </div>
            </div>
            <button
              type="button"
              className="btn btn-ghost btn-circle btn-sm text-primary-content hover:bg-primary-content/15"
              aria-label="Close chatbot"
              onClick={() => setOpen(false)}
            >
              <X className="size-4" />
            </button>
          </header>

          <div className="max-h-80 space-y-3 overflow-y-auto bg-base-200/60 p-4">
            {messages.map((message, index) => (
              <div
                key={`${message.role}-${index}`}
                className={`chat ${
                  message.role === "user" ? "chat-end" : "chat-start"
                }`}
              >
                <div
                  className={`chat-bubble text-sm leading-relaxed whitespace-pre-line ${
                    message.role === "user"
                      ? "chat-bubble-primary"
                      : message.error
                        ? "chat-bubble-error"
                        : "chat-bubble-neutral"
                  }`}
                >
                  {message.content}
                </div>
                {message.role === "assistant" && message.source === "guide" && (
                  <div className="chat-footer mt-1 text-[11px] text-base-content/45">
                    Built-in guide
                  </div>
                )}
              </div>
            ))}

            {sending && (
              <div className="chat chat-start">
                <div className="chat-bubble chat-bubble-neutral flex items-center gap-2 text-sm">
                  <Loader2 className="size-3.5 animate-spin" /> Thinking...
                </div>
              </div>
            )}
            <div ref={endRef} />
          </div>

          {messages.length === 1 && (
            <div className="flex flex-wrap gap-1.5 border-t border-base-300 bg-base-100 px-4 pt-3">
              {SUGGESTIONS.map((suggestion) => (
                <button
                  key={suggestion}
                  type="button"
                  className="btn btn-outline btn-xs rounded-full"
                  disabled={sending}
                  onClick={() => sendMessage(suggestion)}
                >
                  {suggestion}
                </button>
              ))}
            </div>
          )}

          <form
            onSubmit={handleSubmit}
            className="flex items-center gap-2 border-t border-base-300 bg-base-100 p-3"
          >
            <input
              type="text"
              value={input}
              onChange={(event) => setInput(event.target.value)}
              placeholder="Ask about blood donation..."
              aria-label="Your question"
              className="input input-bordered input-sm h-10 flex-1"
              maxLength={2000}
              disabled={sending}
            />
            <button
              type="submit"
              className="btn btn-primary btn-sm h-10 rounded-full"
              disabled={sending || !input.trim()}
              aria-label="Send question"
            >
              <Send className="size-4" />
            </button>
          </form>

          <p className="border-t border-base-300 bg-base-200/50 px-4 py-2.5 text-[11px] leading-relaxed text-base-content/55">
            {disclaimer}
          </p>
        </section>
      )}

      <button
        type="button"
        className="btn btn-primary btn-circle size-14 shadow-lg"
        aria-label={open ? "Close blood donation chatbot" : "Open blood donation chatbot"}
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
      >
        {open ? (
          <X className="size-6" />
        ) : (
          <MessageCircle className="size-6" />
        )}
      </button>
    </div>
  );
}
