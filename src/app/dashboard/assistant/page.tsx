"use client";

import { useEffect, useRef, useState } from "react";
import Icon from "@/components/Icon";

interface ChartPayload {
  type: "bars" | "line";
  label: string;
  delta: string;
  points: { x: string; y: number }[];
  highlightIdx?: number;
}

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  chart: ChartPayload | null;
  createdAt: string;
}

const QUICK_PROMPTS = [
  "Show me Q3 sales trajectory",
  "Revenue by department",
  "Any churn risk?",
  "Forecast Q4",
];

export default function AssistantPage() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [thinking, setThinking] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Initial load
  useEffect(() => {
    fetch("/api/assistant/chat")
      .then((r) => r.json())
      .then((d) => {
        setMessages(d.messages || []);
        setLoaded(true);
      });
  }, []);

  // Auto-scroll on new message
  useEffect(() => {
    scrollRef.current?.scrollTo({
      top: scrollRef.current.scrollHeight,
      behavior: "smooth",
    });
  }, [messages, thinking]);

  async function send(text?: string) {
    const content = (text ?? input).trim();
    if (!content || thinking) return;

    const optimistic: Message = {
      id: `tmp-${Date.now()}`,
      role: "user",
      content,
      chart: null,
      createdAt: new Date().toISOString(),
    };
    setMessages((m) => [...m, optimistic]);
    setInput("");
    setThinking(true);

    try {
      const res = await fetch("/api/assistant/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content }),
      });
      const data = await res.json();
      if (res.ok) {
        // Replace optimistic with real user message + assistant reply
        setMessages((m) => [
          ...m.filter((x) => x.id !== optimistic.id),
          data.userMessage,
          data.assistantMessage,
        ]);
      }
    } finally {
      setThinking(false);
    }
  }

  async function clearChat() {
    await fetch("/api/assistant/chat", { method: "DELETE" });
    setMessages([]);
  }

  function timeStr(ts: string) {
    return new Date(ts).toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
  }

  return (
    <section className="p-lg animate-fade-in">
      <div className="max-w-3xl mx-auto h-[calc(100vh-180px)] flex flex-col glass rounded-xl overflow-hidden relative">
        {/* Header */}
        <div className="flex items-center justify-between px-lg py-md border-b border-outline-variant/20 bg-surface-dim/40">
          <div className="flex items-center gap-md">
            <div className="w-10 h-10 rounded-full intelligence-gradient flex items-center justify-center shadow-[0_0_15px_rgba(137,206,255,0.4)]">
              <Icon name="psychology" filled className="text-on-primary" />
            </div>
            <div>
              <h2 className="text-headline-md font-bold tracking-tight text-primary leading-tight">
                InsightFlow AI
              </h2>
              <p className="text-label-caps text-on-surface-variant uppercase tracking-widest text-[10px]">
                Active Node • 042
              </p>
            </div>
          </div>
          <button
            onClick={clearChat}
            className="px-md py-xs rounded-full border border-outline-variant/30 hover:bg-error/10 hover:border-error/30 hover:text-error transition-all text-label-caps"
            aria-label="Clear chat"
          >
            <Icon name="delete_sweep" className="text-base" />
          </button>
        </div>

        {/* Messages */}
        <div
          ref={scrollRef}
          className="flex-1 overflow-y-auto p-md space-y-lg bg-surface-container-lowest/20"
        >
          {/* Empty state */}
          {loaded && messages.length === 0 && (
            <div className="flex flex-col items-center justify-center h-full text-center px-md">
              <div className="w-16 h-16 rounded-full intelligence-gradient flex items-center justify-center mb-md shadow-[0_0_30px_rgba(137,206,255,0.3)]">
                <Icon name="psychology" filled className="text-on-primary text-3xl" />
              </div>
              <h3 className="text-headline-md font-headline-md mb-sm">
                Ready when you are.
              </h3>
              <p className="text-body-sm text-on-surface-variant max-w-md mb-lg">
                I can analyze sales velocity, project revenue, surface churn
                risk, and break down departmental performance.
              </p>
              <div className="flex flex-wrap gap-sm justify-center">
                {QUICK_PROMPTS.map((p) => (
                  <button
                    key={p}
                    onClick={() => send(p)}
                    className="px-md py-sm rounded-full glass border border-outline-variant/30 text-label-caps text-on-surface-variant hover:text-primary hover:border-primary/40 transition-all"
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Date divider */}
          {messages.length > 0 && (
            <div className="flex justify-center">
              <span className="text-label-caps text-outline px-md py-xs bg-surface-container rounded-full border border-outline-variant/20">
                Today {timeStr(messages[0].createdAt)}
              </span>
            </div>
          )}

          {messages.map((m) => (
            <MessageBubble key={m.id} msg={m} />
          ))}

          {thinking && (
            <div className="flex gap-sm items-center text-on-surface-variant">
              <div className="w-6 h-6 rounded-full intelligence-gradient flex items-center justify-center">
                <Icon name="auto_awesome" filled className="text-[14px] text-on-primary" />
              </div>
              <span className="text-label-caps text-primary">InsightFlow Assistant</span>
              <div className="flex gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
                <span
                  className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse"
                  style={{ animationDelay: "0.2s" }}
                />
                <span
                  className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse"
                  style={{ animationDelay: "0.4s" }}
                />
              </div>
            </div>
          )}
        </div>

        {/* Input */}
        <div className="p-md bg-surface-dim/60 backdrop-blur-xl border-t border-outline-variant/10">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              send();
            }}
            className="flex items-end gap-sm"
          >
            <div className="flex-1 min-h-[48px] glass rounded-2xl border border-outline-variant/30 flux-border flex items-center gap-sm px-md py-xs">
              <button
                type="button"
                className="text-on-surface-variant hover:text-primary transition-colors"
                aria-label="Attach"
              >
                <Icon name="attach_file" />
              </button>
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Command InsightFlow..."
                className="flex-1 bg-transparent border-none outline-none text-body-sm placeholder:text-on-surface-variant/50"
              />
              <button
                type="button"
                className="text-on-surface-variant hover:text-primary transition-colors"
                aria-label="Voice"
              >
                <Icon name="mic" />
              </button>
            </div>
            <button
              type="submit"
              disabled={!input.trim() || thinking}
              className="w-12 h-12 rounded-2xl intelligence-gradient flex items-center justify-center text-on-primary shadow-lg active:scale-95 transition-all disabled:opacity-40 disabled:active:scale-100"
            >
              <Icon name="send" filled />
            </button>
          </form>
        </div>

        {/* Decorative glows */}
        <div className="absolute -top-24 -left-24 w-64 h-64 bg-primary/10 rounded-full blur-[100px] pointer-events-none" />
        <div className="absolute -bottom-24 -right-24 w-64 h-64 bg-secondary/10 rounded-full blur-[100px] pointer-events-none" />
      </div>
    </section>
  );
}

// ─── message bubble ─────────────────────────────────────────────
function MessageBubble({ msg }: { msg: Message }) {
  const isUser = msg.role === "user";
  const time = new Date(msg.createdAt).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });

  if (isUser) {
    return (
      <div className="flex flex-col items-end gap-xs animate-slide-up">
        <div className="max-w-[85%] glass p-md rounded-2xl rounded-tr-none text-body-base border border-primary/10">
          {msg.content}
        </div>
        <span className="text-label-caps text-[10px] text-on-surface-variant px-xs">
          Sent • {time}
        </span>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-start gap-xs animate-slide-up max-w-[90%]">
      <div className="flex items-center gap-sm mb-xs">
        <div className="w-6 h-6 rounded-full intelligence-gradient flex items-center justify-center">
          <Icon name="auto_awesome" filled className="text-[14px] text-on-primary" />
        </div>
        <span className="text-label-caps text-primary tracking-widest">
          InsightFlow Assistant
        </span>
      </div>
      <div className="glass p-md rounded-2xl rounded-tl-none text-body-base space-y-md border border-white/5">
        {msg.content.split("\n\n").map((para, i) => (
          <p key={i} className="whitespace-pre-line">
            {para}
          </p>
        ))}
        {msg.chart && <EmbeddedChart chart={msg.chart} />}
      </div>
      <span className="text-label-caps text-[10px] text-on-surface-variant px-xs">
        Delivered • {time}
      </span>
    </div>
  );
}

// ─── inline chart inside an assistant message ───────────────────
function EmbeddedChart({ chart }: { chart: ChartPayload }) {
  const max = Math.max(...chart.points.map((p) => p.y), 1);

  return (
    <div className="bg-surface-container/60 rounded-xl p-md border border-outline-variant/20">
      <div className="flex justify-between items-center mb-md">
        <span className="text-label-caps font-bold tracking-widest">
          {chart.label}
        </span>
        <span className="font-data-mono text-primary">{chart.delta}</span>
      </div>
      <div className="flex items-end justify-between h-24 gap-sm">
        {chart.points.map((pt, i) => {
          const h = (pt.y / max) * 100;
          const isHighlight = chart.highlightIdx === i;
          return (
            <div key={i} className="flex-1 relative h-full bg-primary/10 rounded-t-sm overflow-hidden">
              <div
                className={`absolute bottom-0 w-full rounded-t-sm transition-all duration-500 ${
                  isHighlight
                    ? "bg-primary shadow-[0_0_10px_rgba(137,206,255,0.5)]"
                    : "bg-primary/60"
                }`}
                style={{ height: `${h}%` }}
              />
            </div>
          );
        })}
      </div>
      <div className="flex justify-between mt-sm">
        {chart.points.map((pt, i) => (
          <span
            key={i}
            className={`text-[10px] font-label-caps ${
              chart.highlightIdx === i
                ? "text-primary font-bold"
                : "text-on-surface-variant"
            }`}
          >
            {pt.x.toUpperCase()}
          </span>
        ))}
      </div>
    </div>
  );
}
