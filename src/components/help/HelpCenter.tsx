"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUp, ExternalLink, Sparkles, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { useHelpStore } from "@/store/helpStore";
import { contextFor, searchHelp, HELP_ARTICLES, type HelpArticle } from "@/mocks/helpKnowledge";

type Msg =
  | { id: number; role: "user"; text: string }
  | { id: number; role: "bot"; kind: "answer"; article: HelpArticle; related: HelpArticle[] }
  | { id: number; role: "bot"; kind: "fallback"; related: HelpArticle[] }
  | { id: number; role: "bot"; kind: "text"; text: string };

let counter = 0;
const nextId = () => ++counter;

function BotAnswer({ article, related, onAsk, onNavigate, animate }: {
  article: HelpArticle;
  related: HelpArticle[];
  onAsk: (q: string) => void;
  onNavigate: (href: string) => void;
  animate: boolean;
}) {
  const total = 1 + article.steps.length + (article.tip ? 1 : 0) + 1;
  const [shown, setShown] = useState(animate ? 0 : total);

  useEffect(() => {
    if (shown >= total) return;
    const t = setTimeout(() => setShown((s) => s + 1), shown === 0 ? 150 : 260);
    return () => clearTimeout(t);
  }, [shown, total]);

  return (
    <div className="space-y-2.5 text-[13.5px] leading-relaxed text-gray-800">
      <p className={cn("font-semibold text-gray-900 transition-opacity", shown >= 1 ? "opacity-100" : "opacity-0")}>
        {article.title}
      </p>
      <p className={cn("transition-opacity", shown >= 1 ? "opacity-100" : "opacity-0")}>{article.intro}</p>
      <ol className="space-y-2">
        {article.steps.map((s, i) => (
          <li
            key={i}
            className={cn("flex gap-2.5 transition-all duration-300", shown >= i + 2 ? "translate-y-0 opacity-100" : "translate-y-1 opacity-0")}
          >
            <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-gray-900 text-[11px] font-semibold text-white">
              {i + 1}
            </span>
            <span>{s}</span>
          </li>
        ))}
      </ol>
      {article.tip && (
        <p
          className={cn(
            "rounded-lg bg-sky-50 px-3 py-2 text-[12.5px] text-sky-900 transition-opacity",
            shown >= article.steps.length + 2 ? "opacity-100" : "opacity-0",
          )}
        >
          <b>Tip:</b> {article.tip}
        </p>
      )}
      <div className={cn("space-y-2 transition-opacity", shown >= total ? "opacity-100" : "opacity-0")}>
        {article.link && (
          <button
            onClick={() => onNavigate(article.link!.href)}
            className="inline-flex items-center gap-1.5 rounded-full bg-gray-900 px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-black"
          >
            {article.link.label} <ExternalLink className="h-3 w-3" />
          </button>
        )}
        {related.length > 0 && (
          <div className="flex flex-wrap gap-1.5 pt-1">
            {related.map((r) => (
              <button
                key={r.id}
                onClick={() => onAsk(r.title)}
                className="rounded-full border border-gray-200 px-2.5 py-1 text-[11.5px] text-gray-600 transition hover:border-gray-400 hover:text-gray-900"
              >
                {r.title}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default function HelpCenter() {
  const { open, prefill, closeHelp, clearPrefill } = useHelpStore();
  const pathname = usePathname();
  const router = useRouter();
  const ctx = useMemo(() => contextFor(pathname), [pathname]);

  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [thinking, setThinking] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [freshIds, setFreshIds] = useState<Set<number>>(new Set());

  const ask = (text: string) => {
    const q = text.trim();
    if (!q || thinking) return;
    setMessages((m) => [...m, { id: nextId(), role: "user", text: q }]);
    setInput("");
    setThinking(true);
    timer.current = setTimeout(() => {
      const { best, related } = searchHelp(q, pathname);
      const id = nextId();
      setFreshIds((s) => new Set(s).add(id));
      setMessages((m) => [
        ...m,
        best
          ? { id, role: "bot", kind: "answer", article: best, related }
          : { id, role: "bot", kind: "fallback", related: related.length ? related : HELP_ARTICLES.slice(0, 3) },
      ]);
      setThinking(false);
    }, 650);
  };

  useEffect(() => {
    if (open && prefill) {
      ask(prefill);
      clearPrefill();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, prefill]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, thinking]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && closeHelp();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, closeHelp]);

  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);

  const navigate = (href: string) => {
    closeHelp();
    router.push(href);
  };

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            className="fixed inset-0 z-[95] bg-black/25 md:bg-black/10"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeHelp}
          />
          <motion.section
            role="dialog"
            aria-label="Help Center"
            className="fixed bottom-0 right-0 z-[96] flex h-[82vh] w-full flex-col overflow-hidden rounded-t-3xl bg-white shadow-[0_-8px_40px_rgba(0,0,0,0.18)] md:bottom-5 md:right-5 md:h-[min(640px,calc(100vh-40px))] md:w-[400px] md:rounded-3xl"
            initial={{ y: 40, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 40, opacity: 0 }}
            transition={{ type: "spring", damping: 30, stiffness: 340 }}
          >
            <header className="flex items-center gap-3 border-b border-gray-100 px-4 py-3.5">
              <span
                className="flex h-9 w-9 items-center justify-center rounded-full text-white"
                style={{ background: "linear-gradient(134.74deg, #6CACDF 3.24%, #0000FE 139.86%)" }}
              >
                <Sparkles className="h-[18px] w-[18px]" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-gray-900">Help Center</p>
                <p className="truncate text-xs text-gray-500">Helping you on: {ctx.label}</p>
              </div>
              <button onClick={closeHelp} aria-label="Close help" className="flex h-9 w-9 items-center justify-center rounded-full text-gray-500 hover:bg-gray-100">
                <X className="h-5 w-5" />
              </button>
            </header>

            <div ref={scrollRef} className="flex-1 space-y-4 overflow-y-auto px-4 py-4">
              {messages.length === 0 && (
                <div className="space-y-4">
                  <div className="rounded-2xl rounded-tl-md bg-gray-100 px-4 py-3 text-[13.5px] leading-relaxed text-gray-800">
                    Hi! I can walk you through anything in Frame The World. Ask a question, or try one of these for the
                    <b> {ctx.label}</b> screen:
                  </div>
                  <div className="flex flex-col items-start gap-2">
                    {ctx.suggestions.map((s) => (
                      <button
                        key={s}
                        onClick={() => ask(s)}
                        className="rounded-full border border-gray-200 px-3.5 py-2 text-left text-[13px] text-gray-700 transition hover:border-gray-900 hover:text-gray-900"
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {messages.map((m) =>
                m.role === "user" ? (
                  <div key={m.id} className="flex justify-end">
                    <p className="max-w-[85%] rounded-2xl rounded-tr-md bg-gray-900 px-4 py-2.5 text-[13.5px] text-white">{m.text}</p>
                  </div>
                ) : (
                  <div key={m.id} className="max-w-[94%] rounded-2xl rounded-tl-md bg-gray-100 px-4 py-3">
                    {m.kind === "answer" ? (
                      <BotAnswer article={m.article} related={m.related} onAsk={ask} onNavigate={navigate} animate={freshIds.has(m.id)} />
                    ) : m.kind === "fallback" ? (
                      <div className="space-y-2.5 text-[13.5px] text-gray-800">
                        <p>I couldn&apos;t find an exact answer. These topics might help:</p>
                        <div className="flex flex-col items-start gap-1.5">
                          {m.related.map((r) => (
                            <button
                              key={r.id}
                              onClick={() => ask(r.title)}
                              className="rounded-full border border-gray-300 bg-white px-3 py-1.5 text-left text-[12.5px] hover:border-gray-900"
                            >
                              {r.title}
                            </button>
                          ))}
                        </div>
                      </div>
                    ) : (
                      <p className="text-[13.5px] text-gray-800">{m.text}</p>
                    )}
                  </div>
                ),
              )}

              {thinking && (
                <div className="flex w-fit items-center gap-1 rounded-2xl rounded-tl-md bg-gray-100 px-4 py-3.5">
                  {[0, 1, 2].map((i) => (
                    <span key={i} className="h-1.5 w-1.5 animate-bounce rounded-full bg-gray-400" style={{ animationDelay: `${i * 120}ms` }} />
                  ))}
                </div>
              )}
            </div>

            <form
              className="flex items-center gap-2 border-t border-gray-100 p-3"
              onSubmit={(e) => {
                e.preventDefault();
                ask(input);
              }}
            >
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask how anything works…"
                className="h-11 min-w-0 flex-1 rounded-full bg-gray-100 px-4 text-sm outline-none placeholder:text-gray-400 focus:ring-1 focus:ring-gray-300"
              />
              <button
                type="submit"
                disabled={!input.trim() || thinking}
                aria-label="Send"
                className="flex h-11 w-11 items-center justify-center rounded-full bg-gray-900 text-white transition disabled:bg-gray-200"
              >
                <ArrowUp className="h-5 w-5" />
              </button>
            </form>
          </motion.section>
        </>
      )}
    </AnimatePresence>
  );
}
