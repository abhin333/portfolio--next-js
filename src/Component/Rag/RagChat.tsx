"use client";

import React, { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { HiOutlineSparkles, HiArrowUp, HiX } from "react-icons/hi";
import { FiRotateCcw, FiSquare, FiFileText } from "react-icons/fi";

type RagSource = {
  id: number;
  content: string;
  similarity?: number;
  metadata?: { source?: string; project?: string } | null;
};

type RagResponse = {
  answer?: string;
  sources?: RagSource[];
  error?: string;
};

type ChatMessage = {
  id: string;
  role: "user" | "assistant";
  content: string;
  sources?: RagSource[];
};

const QUICK_PROMPTS = [
  "What is Abhin's tech stack?",
  "Tell me about top projects",
  "Experience & skills?",
];

export default function RagChatModal({
  title = "Ask AI",
  project,
}: {
  title?: string;
  project?: string;
}) {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "init",
      role: "assistant",
      content: "Hi! Ask anything about Abhin's projects, skills, or docs.",
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [openSources, setOpenSources] = useState<string | null>(null);

  const abortRef = useRef<AbortController | null>(null);
  const endRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (open) endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading, open]);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  function stop() {
    abortRef.current?.abort();
    abortRef.current = null;
    setLoading(false);
  }

  async function askQuestion(questionText: string) {
    const question = questionText.trim();
    if (!question || loading) return;

    setMessages((prev) => [
      ...prev,
      { id: crypto.randomUUID(), role: "user", content: question },
    ]);
    setInput("");
    setLoading(true);

    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const res = await fetch("/api/rag", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-ingest-key": `${process.env.INGEST_KEY}`,
        },
        signal: controller.signal,
        body: JSON.stringify({ question, project }),
      });

      // Read as text first so a non-JSON (HTML error page) response
      // doesn't crash with "Unexpected token <".
      const raw = await res.text();
      let data: RagResponse | null = null;
      try {
        data = JSON.parse(raw) as RagResponse;
      } catch {
        data = null;
      }

      if (!data) {
        throw new Error(
          `Server returned an invalid response (status ${res.status}). Check that app/api/rag/route.ts exists and look at the terminal for errors.`,
        );
      }
      if (!res.ok)
        throw new Error(data.error || `Request failed (${res.status})`);

      setMessages((prev) => [
        ...prev,
        {
          id: crypto.randomUUID(),
          role: "assistant",
          content: data.answer || "No answer returned.",
          sources: Array.isArray(data.sources) ? data.sources : [],
        },
      ]);
    } catch (err) {
      const aborted = err instanceof DOMException && err.name === "AbortError";
      setMessages((prev) => [
        ...prev,
        {
          id: crypto.randomUUID(),
          role: "assistant",
          content: aborted
            ? "Stopped."
            : err instanceof Error
              ? err.message
              : "Error fetching answer.",
        },
      ]);
    } finally {
      abortRef.current = null;
      setLoading(false);
    }
  }

  function send(e: React.FormEvent) {
    e.preventDefault();
    void askQuestion(input);
  }

  const showQuickPrompts = messages.length === 1 && !loading;

  return (
    <div className="fixed right-4 bottom-4 z-50 flex flex-col items-end gap-2.5 sm:right-6 sm:bottom-6">
      <AnimatePresence>
        {open && (
          <motion.div
            role="dialog"
            aria-label={title}
            initial={{ opacity: 0, y: 18, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 14, scale: 0.96 }}
            transition={{ duration: 0.22, ease: [0.4, 0, 0.2, 1] }}
            style={{
              background: "rgba(6, 13, 24, 0.92)",
              backdropFilter: "blur(24px) saturate(180%)",
              WebkitBackdropFilter: "blur(24px) saturate(180%)",
              boxShadow:
                "0 24px 64px -12px rgba(0, 0, 0, 0.75), 0 0 36px -8px rgba(34, 211, 238, 0.22)",
            }}
            className="flex h-[min(420px,calc(100dvh-7.5rem))] w-[min(370px,calc(100vw-2rem))] flex-col overflow-hidden rounded-2xl border border-cyan-400/25 text-slate-100"
          >
            {/* Top Gradient Accent */}
            <div className="h-[2px] w-full shrink-0 bg-gradient-to-r from-cyan-400 via-purple-500 to-pink-500" />

            {/* Compact Header */}
            <header className="flex shrink-0 items-center justify-between gap-2 border-b border-cyan-400/15 bg-slate-950/60 px-3.5 py-2.5">
              <div className="flex min-w-0 items-center gap-2.5">
                <div className="relative flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-cyan-400/30 bg-gradient-to-br from-cyan-400/20 to-purple-500/20 text-cyan-300">
                  <HiOutlineSparkles size={16} />
                  <span className="absolute -top-0.5 -right-0.5 h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_8px_#34d399]" />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <h2 className="truncate text-sm font-semibold tracking-tight text-slate-100">
                      {title}
                    </h2>
                    <span className="rounded-md border border-cyan-400/25 bg-cyan-400/10 px-1.5 py-0.5 font-mono text-[10px] font-medium text-cyan-300">
                      RAG
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  title="Reset conversation"
                  aria-label="Reset conversation"
                  onClick={() => {
                    stop();
                    setOpenSources(null);
                    setMessages([messages[0]]);
                  }}
                  className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-400 transition hover:bg-cyan-400/10 hover:text-cyan-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
                >
                  <FiRotateCcw size={13} />
                </button>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="Close chat"
                  className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-400 transition hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
                >
                  <HiX size={15} />
                </button>
              </div>
            </header>

            {/* Messages */}
            <div className="flex-1 space-y-3 overflow-y-auto px-3.5 py-3.5 text-[13px] leading-relaxed">
              {messages.map((m) => {
                const isUser = m.role === "user";
                const showSrc = openSources === m.id;
                return (
                  <div
                    key={m.id}
                    className={`flex items-start gap-2 ${isUser ? "justify-end" : ""}`}
                  >
                    {!isUser && (
                      <div className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border border-cyan-400/25 bg-cyan-400/10 text-cyan-300">
                        <HiOutlineSparkles size={12} />
                      </div>
                    )}

                    <div
                      className={`flex min-w-0 max-w-[84%] flex-col ${isUser ? "items-end" : "items-start"}`}
                    >
                      <div
                        className={`rounded-2xl px-3 py-2 break-words whitespace-pre-wrap ${
                          isUser
                            ? "rounded-tr-sm bg-gradient-to-r from-cyan-400 to-sky-400 font-medium text-slate-950 shadow-[0_4px_18px_rgba(34,211,238,0.25)]"
                            : "rounded-tl-sm border border-cyan-400/15 bg-slate-900/75 text-slate-200"
                        }`}
                      >
                        {m.content}
                      </div>

                      {!isUser && m.sources && m.sources.length > 0 && (
                        <>
                          <button
                            type="button"
                            onClick={() =>
                              setOpenSources(showSrc ? null : m.id)
                            }
                            aria-expanded={showSrc}
                            className="mt-1.5 inline-flex items-center gap-1 rounded-full border border-purple-400/25 bg-purple-500/10 px-2.5 py-0.5 font-mono text-[11px] text-purple-300 transition hover:border-purple-400/50 hover:bg-purple-500/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
                          >
                            <FiFileText size={10} />
                            <span>
                              {showSrc
                                ? "Hide sources"
                                : `${m.sources.length} sources`}
                            </span>
                          </button>

                          {showSrc && (
                            <ul className="mt-1.5 w-full space-y-1.5">
                              {m.sources.map((s, i) => (
                                <li
                                  key={`${s.id}-${i}`}
                                  className="rounded-xl border border-cyan-400/15 bg-slate-950/80 p-2 text-[11px]"
                                >
                                  <div className="flex items-center justify-between gap-2">
                                    <p className="truncate font-mono font-medium text-cyan-300">
                                      {i + 1}.{" "}
                                      {s.metadata?.source ?? `doc #${s.id}`}
                                    </p>
                                    {typeof s.similarity === "number" && (
                                      <span className="shrink-0 font-mono text-[10px] text-slate-400">
                                        {Math.round(s.similarity * 100)}%
                                      </span>
                                    )}
                                  </div>
                                  <p className="mt-0.5 line-clamp-2 text-slate-400">
                                    {s.content}
                                  </p>
                                </li>
                              ))}
                            </ul>
                          )}
                        </>
                      )}
                    </div>
                  </div>
                );
              })}

              {/* Quick Starter Prompts */}
              {showQuickPrompts && (
                <div className="flex flex-wrap gap-1.5 pt-1 pl-8">
                  {QUICK_PROMPTS.map((q) => (
                    <button
                      key={q}
                      type="button"
                      onClick={() => void askQuestion(q)}
                      className="rounded-full border border-cyan-400/20 bg-cyan-400/5 px-2.5 py-1 text-[11px] text-cyan-200 transition hover:border-cyan-400/50 hover:bg-cyan-400/15"
                    >
                      {q}
                    </button>
                  ))}
                </div>
              )}

              {loading && (
                <div
                  role="status"
                  aria-label="Thinking"
                  className="ml-8 flex w-fit items-center gap-1.5 rounded-2xl rounded-tl-sm border border-cyan-400/15 bg-slate-900/75 px-3.5 py-2.5"
                >
                  {[0, 150, 300].map((delay) => (
                    <span
                      key={delay}
                      style={{ animationDelay: `${delay}ms` }}
                      className="h-1.5 w-1.5 rounded-full bg-cyan-400 motion-safe:animate-bounce"
                    />
                  ))}
                </div>
              )}
              <div ref={endRef} />
            </div>

            {/* Compact Input Bar */}
            <form
              onSubmit={send}
              className="shrink-0 border-t border-cyan-400/15 bg-slate-950/70 p-2.5"
            >
              <div className="flex items-center gap-1.5 rounded-xl border border-cyan-400/20 bg-[#020408]/90 p-1 pl-3 transition focus-within:border-cyan-400/60 focus-within:shadow-[0_0_16px_rgba(34,211,238,0.18)]">
                <input
                  autoFocus
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Ask a question..."
                  aria-label="Your question"
                  className="h-8 min-w-0 flex-1 bg-transparent text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none"
                />
                {loading ? (
                  <button
                    key="stop"
                    type="button"
                    onClick={stop}
                    aria-label="Stop generating"
                    className="flex h-8 items-center gap-1 rounded-lg border border-rose-400/30 bg-rose-500/20 px-2.5 text-xs font-semibold text-rose-200 transition hover:bg-rose-500/30"
                  >
                    <FiSquare size={11} />
                    <span>Stop</span>
                  </button>
                ) : (
                  <button
                    key="send"
                    type="submit"
                    disabled={!input.trim()}
                    aria-label="Send question"
                    className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-cyan-400 to-sky-500 text-slate-950 shadow-[0_0_16px_rgba(34,211,238,0.35)] transition hover:brightness-110 disabled:opacity-35 disabled:shadow-none"
                  >
                    <HiArrowUp size={16} />
                  </button>
                )}
              </div>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Stylish Pill Launcher */}
      <motion.button
        type="button"
        whileHover={{ scale: 1.04 }}
        whileTap={{ scale: 0.96 }}
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-label={open ? "Close chat" : "Open chat"}
        style={{
          background: open
            ? "rgba(6, 13, 24, 0.92)"
            : "linear-gradient(135deg, rgba(6, 13, 24, 0.94), rgba(15, 23, 42, 0.94))",
          backdropFilter: "blur(16px)",
          WebkitBackdropFilter: "blur(16px)",
          boxShadow: open
            ? "0 10px 30px rgba(0, 0, 0, 0.5)"
            : "0 10px 32px rgba(0, 0, 0, 0.55), 0 0 24px rgba(34, 211, 238, 0.25)",
        }}
        className={`flex items-center justify-center border border-cyan-400/35 text-cyan-300 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 ${
          open
            ? "h-11 w-11 rounded-full"
            : "h-11 gap-2 rounded-full px-4 text-xs font-semibold tracking-wide"
        }`}
      >
        {open ? (
          <HiX size={18} />
        ) : (
          <>
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-cyan-400 opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-cyan-400" />
            </span>
            <HiOutlineSparkles size={16} />
            <span className="text-slate-100">{title}</span>
          </>
        )}
      </motion.button>
    </div>
  );
}
