"use client";

import Link from "next/link";
import { Bot, MessageCircle, Send, Sparkles, X } from "lucide-react";
import { usePathname } from "next/navigation";
import { type FormEvent, useEffect, useRef, useState } from "react";
import { useProgress } from "@/components/ProgressProvider";
import { getSupabaseClient } from "@/lib/supabase";

type ChatMessage = {
  id: number;
  role: "assistant" | "user";
  text: string;
};

type HintLevel = "nudge" | "partial_step" | "structure";

const INITIAL_MESSAGE: ChatMessage = {
  id: 1,
  role: "assistant",
  text: "Hi! I’m your friendly learning partner. I’ll ask questions, give hints, and help you discover the answer instead of simply giving it away. What would you like to explore?",
};

export function AiTutor() {
  const pathname = usePathname();
  return <AiTutorPanel key={pathname} pathname={pathname} />;
}

function AiTutorPanel({ pathname }: { pathname: string }) {
  const { user } = useProgress();
  const isQuizInProgress = pathname.startsWith("/quiz/");
  const lessonRoute = pathname.match(/^\/learn\/([^/]+)\/([^/]+)$/);
  const lessonId = lessonRoute?.[1] === "circuit-analysis" ? lessonRoute[2] : null;
  const [openPath, setOpenPath] = useState<string | null>(null);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([INITIAL_MESSAGE]);
  const [hintLevel, setHintLevel] = useState<HintLevel>("nudge");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const tutorSessionId = useRef<string | null>(null);
  const isOpen = !isQuizInProgress && openPath === pathname;

  useEffect(() => {
    const tutorPrompt = new URLSearchParams(window.location.search).get("askTutor");
    const promptTimer = tutorPrompt
      ? window.setTimeout(() => {
        setInput(tutorPrompt.slice(0, 500));
        setOpenPath(pathname);
      }, 0)
      : null;
    const closeWhenTabIsHidden = () => {
      if (document.hidden) setOpenPath(null);
    };

    document.addEventListener("visibilitychange", closeWhenTabIsHidden);
    return () => {
      if (promptTimer !== null) window.clearTimeout(promptTimer);
      document.removeEventListener("visibilitychange", closeWhenTabIsHidden);
    };
  }, [pathname]);

  function startNewQuestion() {
    setMessages([INITIAL_MESSAGE]);
    setHintLevel("nudge");
    tutorSessionId.current = null;
    setError(null);
  }

  async function sendMessage(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const question = input.trim();

    if (!question || isLoading || isQuizInProgress) return;

    const userMessage: ChatMessage = { id: Date.now(), role: "user", text: question };
    const updatedMessages = [...messages, userMessage];
    setMessages(updatedMessages);
    setInput("");
    setError(null);
    setIsLoading(true);

    try {
      const { data: { session }, error: sessionError } = await getSupabaseClient().auth.getSession();
      if (sessionError) throw new Error(`Unable to verify your sign-in: ${sessionError.message}`);
      if (!session?.access_token) throw new Error("Your session has expired. Sign in again to use the assistant.");

      const requestBody = {
        messages: updatedMessages.map(({ role, text }) => ({ role, text })),
        ...(lessonId ? {
          lessonId,
          hintLevel,
          tutorSessionId: tutorSessionId.current ??= crypto.randomUUID(),
        } : {}),
      };
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${session.access_token}`,
        },
        body: JSON.stringify(requestBody),
      });
      const data: unknown = await response.json();
      if (!response.ok) {
        const message = typeof data === "object" && data !== null && "error" in data && typeof data.error === "string"
          ? data.error
          : "The assistant request failed. Please try again.";
        throw new Error(message);
      }
      if (typeof data !== "object" || data === null || !("reply" in data) || typeof data.reply !== "string") {
        throw new Error("The assistant returned an invalid response. Please try again.");
      }

      const reply = data.reply;
      setMessages((current) => [
        ...current,
        { id: Date.now(), role: "assistant", text: reply },
      ]);
      if (lessonId) {
        setHintLevel((current) => current === "nudge" ? "partial_step" : "structure");
      }
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Unable to contact the learning assistant.");
    } finally {
      setIsLoading(false);
    }
  }

  if (isQuizInProgress) return null;

  if (!user) {
    return (
      <div className="ai-tutor-enter fixed bottom-5 right-5 z-[60] sm:bottom-6 sm:right-6">
        <Link
          href="/auth"
          aria-label="Sign in to chat with the Tanglaw assistant"
          className="ml-auto flex items-center gap-2 rounded-full bg-sky-600 px-4 py-3 font-medium text-white shadow-lg shadow-sky-600/30 transition hover:-translate-y-0.5 hover:bg-sky-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 focus-visible:ring-offset-2"
        >
          <MessageCircle className="h-5 w-5" aria-hidden="true" />
          <span className="hidden sm:inline">Ask Tanglaw</span>
        </Link>
      </div>
    );
  }

  return (
    <div className="ai-tutor-enter fixed bottom-5 right-5 z-[60] sm:bottom-6 sm:right-6">
      {isOpen && (
        <section className="ai-tutor-panel-enter mb-3 flex h-[min(30rem,calc(100vh-7rem))] w-[min(20rem,calc(100vw-2.5rem))] flex-col overflow-hidden rounded-3xl border border-white/70 bg-white/90 shadow-2xl shadow-slate-900/20 backdrop-blur-xl">
          <div className="flex items-center justify-between bg-sky-600 px-4 py-4 text-white">
            <div className="flex items-center gap-3">
              <span className="rounded-full bg-white/20 p-2">
                <Bot className="h-5 w-5" />
              </span>
              <div>
                <p className="font-semibold">Friendly Learning AI</p>
                <p className="text-xs text-sky-100">
                  {lessonId ? `Lesson hint: ${hintLevel.replace("_", " ")}` : "Learns with you, one step at a time"}
                </p>
              </div>
            </div>
            <button type="button" onClick={() => setOpenPath(null)} aria-label="Close AI assistant" className="rounded-full p-1.5 hover:bg-white/20">
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="flex-1 space-y-3 overflow-y-auto bg-slate-50 p-4">
            {messages.map((message) => (
              <div key={message.id} className={`flex ${message.role === "user" ? "justify-end" : "justify-start"}`}>
                <div className={`max-w-[85%] rounded-2xl px-3 py-2.5 text-justify text-sm leading-5 sm:text-left ${message.role === "user" ? "rounded-br-sm bg-sky-600 text-white" : "rounded-bl-sm bg-white text-slate-700 shadow-sm"}`}>
                  {message.text}
                </div>
              </div>
            ))}
            {isLoading && (
              <div className="flex justify-start">
                <div role="status" className="rounded-2xl rounded-bl-sm bg-white px-3 py-2.5 text-sm text-slate-400 shadow-sm">
                  Thinking...
                </div>
              </div>
            )}
          </div>
          {error && <p role="alert" className="border-t border-rose-100 bg-rose-50 px-4 py-2 text-xs text-rose-700">{error}</p>}

          <div className="flex gap-2 overflow-x-auto border-t border-slate-100 bg-slate-50 px-3 pb-2">
            {lessonId && (
              <button
                type="button"
                onClick={startNewQuestion}
                disabled={isLoading}
                className="shrink-0 rounded-full border border-sky-200 bg-white px-3 py-1.5 text-xs text-sky-700 hover:bg-sky-50"
              >
                Start new question
              </button>
            )}
            {["Explain Ohm’s law", "Give me a study tip"].map((prompt) => (
              <button
                key={prompt}
                type="button"
                onClick={() => setInput(prompt)}
                className="shrink-0 rounded-full border border-sky-200 bg-white px-3 py-1.5 text-xs text-sky-700 hover:bg-sky-50"
              >
                {prompt}
              </button>
            ))}
          </div>

          {lessonId && (
            <p className="bg-slate-50 px-3 pb-2 text-[10px] leading-4 text-slate-500">
              Lesson and hint levels are logged with a random session ID for research; your account and chat text are not included in this hint log.
            </p>
          )}

          <form onSubmit={sendMessage} className="flex gap-2 border-t border-slate-200 bg-white p-3">
            <input
              value={input}
              onChange={(event) => setInput(event.target.value)}
              placeholder="Tell me what you’re learning..."
              aria-label="Talk to your friendly learning AI"
              className="min-w-0 flex-1 rounded-full border border-slate-200 px-4 py-2 text-sm text-slate-800 outline-none focus:border-sky-400 focus:ring-2 focus:ring-sky-100"
            />
            <button type="submit" disabled={isLoading || !input.trim()} aria-label="Send message" className="rounded-full bg-sky-600 p-2.5 text-white transition hover:bg-sky-700 disabled:cursor-not-allowed disabled:opacity-50">
              <Send className="h-4 w-4" />
            </button>
          </form>
        </section>
      )}

      <button
        type="button"
        onClick={() => setOpenPath((current) => current === pathname ? null : pathname)}
        aria-label={isOpen ? "Close friendly learning AI" : "Open friendly learning AI"}
        className="ml-auto flex items-center gap-2 rounded-full bg-sky-600 px-4 py-3 font-medium text-white shadow-lg shadow-sky-600/30 transition hover:-translate-y-0.5 hover:bg-sky-700"
      >
        {isOpen ? <X className="h-5 w-5" /> : <MessageCircle className="h-5 w-5" />}
        <span className="hidden sm:inline">{isOpen ? "Close assistant" : "AI Assistant"}</span>
        {!isOpen && <Sparkles className="h-4 w-4" />}
      </button>
    </div>
  );
}
