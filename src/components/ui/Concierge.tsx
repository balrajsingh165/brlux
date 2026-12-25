"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { MessageCircle, Send, X } from "lucide-react";
import { site } from "@/content/site";
import { useApp } from "@/lib/store";

const CHAT_SUGGESTIONS = [
  "What does BR Luxe sell?",
  "Leather or bouclé for a family home?",
  "How big should my coffee table be?",
  "How do I care for a marble top?",
];

type Msg = { role: "user" | "assistant"; content: string };

const GREETING: Msg = {
  role: "assistant",
  content: `Welcome to ${site.name}. Ask me about our sofas, beds and finishes, or anything about choosing and caring for furniture.`,
};

/** Answers used when the server has no API key, so the demo still responds to the starter questions. */
const OFFLINE: [RegExp, string][] = [
  [/sell|range|what.*(have|stock)|categor/i, "The showroom carries imported sofas, beds, mattresses, dining sets, centre tables and office chairs, all laid out as styled rooms you can sit in and compare."],
  [/bouc|leather|family|kids|pet|cat/i, "For a busy family home, leather is the easier choice: it wipes clean and gains a patina. Bouclé feels softer and looks beautiful but snags more easily, so it suits calmer rooms and homes without cats."],
  [/coffee|centre|center|table size|how big/i, "Aim for a coffee table about two-thirds the length of your sofa, with roughly 45 cm between them and 75–90 cm left for walkways."],
  [/marble|stone/i, "Use coasters, wipe citrus and wine away immediately because acids etch marble, and have the surface resealed periodically."],
  [/mattress|bed size|king|queen/i, "Standard Indian sizes are single 90 × 190 cm, queen 150 × 195 cm and king 180 × 195 cm. Try a mattress for at least ten minutes in your usual sleeping position."],
  [/velvet/i, "Brush velvet with the pile, steam lightly to lift crush marks and rotate the cushions now and then."],
];

function offlineAnswer(q: string) {
  const hit = OFFLINE.find(([re]) => re.test(q));
  return hit
    ? hit[1]
    : "The live concierge is offline in this preview. I can still answer the suggested questions, and the showroom team can help with everything else when you visit.";
}

export function Concierge() {
  const introDone = useApp((s) => s.introDone);
  const reduce = useReducedMotion();
  const [open, setOpen] = useState(false);
  const [msgs, setMsgs] = useState<Msg[]>([GREETING]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [offline, setOffline] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: reduce ? "auto" : "smooth" });
  }, [msgs, reduce]);

  useEffect(() => {
    if (!open) return;
    const t = setTimeout(() => inputRef.current?.focus(), 250);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => {
      clearTimeout(t);
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  useEffect(() => () => abortRef.current?.abort(), []);

  const push = (m: Msg) => setMsgs((prev) => [...prev, m]);
  const appendToLast = (text: string) =>
    setMsgs((prev) => {
      const next = prev.slice();
      const last = next[next.length - 1];
      next[next.length - 1] = { ...last, content: last.content + text };
      return next;
    });

  async function send(text: string) {
    const q = text.trim();
    if (!q || busy) return;
    setInput("");
    const history = [...msgs.slice(1), { role: "user" as const, content: q }];
    push({ role: "user", content: q });

    if (offline) {
      push({ role: "assistant", content: offlineAnswer(q) });
      return;
    }

    setBusy(true);
    push({ role: "assistant", content: "" });
    const ctrl = new AbortController();
    abortRef.current = ctrl;
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: history }),
        signal: ctrl.signal,
      });
      if (res.status === 503) {
        setOffline(true);
        appendToLast(offlineAnswer(q));
        return;
      }
      if (res.status === 429) {
        appendToLast("You're asking faster than I can answer. Give me a moment and try again.");
        return;
      }
      if (!res.ok || !res.body) throw new Error(String(res.status));
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        appendToLast(decoder.decode(value, { stream: true }));
      }
    } catch (err) {
      if ((err as Error).name !== "AbortError") appendToLast("I couldn't reach the concierge just now. Please try again.");
    } finally {
      setBusy(false);
      abortRef.current = null;
    }
  }

  // "Ask the concierge" buttons elsewhere on the page
  const sendRef = useRef(send);
  useEffect(() => {
    sendRef.current = send;
  });
  useEffect(() => {
    const onAsk = (e: Event) => {
      const q = (e as CustomEvent<string>).detail;
      setOpen(true);
      if (q) setTimeout(() => sendRef.current(q), 350);
    };
    window.addEventListener("concierge:ask", onAsk);
    return () => window.removeEventListener("concierge:ask", onAsk);
  }, []);

  const spring = reduce ? { duration: 0 } : { type: "spring" as const, stiffness: 260, damping: 26 };

  return (
    <AnimatePresence>
      {introDone && (
        <motion.div
          key="concierge"
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ ...spring, delay: reduce ? 0 : 1.2 }}
          className="fixed bottom-4 right-4 z-[130] flex flex-col items-end gap-3 md:bottom-6 md:right-6"
        >
          <AnimatePresence>
            {open && (
              <motion.section
                key="panel"
                role="dialog"
                aria-label={`${site.short} concierge`}
                initial={{ opacity: 0, y: 16, scale: 0.96, filter: "blur(6px)" }}
                animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
                exit={{ opacity: 0, y: 12, scale: 0.97, filter: "blur(4px)" }}
                transition={spring}
                style={{ transformOrigin: "bottom right" }}
                className="flex h-[min(560px,calc(100svh-7rem))] w-[min(380px,calc(100vw-2rem))] flex-col overflow-hidden rounded-md bg-espresso/95 shadow-[0_30px_80px_-20px_rgba(0,0,0,0.7)] ring-1 ring-brass/25 backdrop-blur-xl"
              >
                <header className="relative flex items-center gap-3 border-b border-linen/10 px-4 py-3">
                  <div className="grid size-9 place-items-center rounded-full bg-mahogany ring-1 ring-brass/40">
                    <span className="display text-sm text-brass">BR</span>
                  </div>
                  <div className="min-w-0">
                    <p className="display text-lg leading-none text-linen">The Concierge</p>
                    <p className="mt-1 flex items-center gap-1.5 text-[11px] text-linen/55">
                      <span className={`size-1.5 rounded-full ${offline ? "bg-stone" : "bg-brass"} ${offline ? "" : "animate-pulse"}`} />
                      {offline ? "Preview answers" : "Furniture questions only"}
                    </p>
                  </div>
                  <button
                    onClick={() => setOpen(false)}
                    aria-label="Close concierge"
                    className="ml-auto grid size-9 place-items-center rounded-full text-linen/60 transition-colors hover:bg-linen/10 hover:text-linen"
                  >
                    <X size={18} />
                  </button>
                </header>

                <div ref={listRef} data-lenis-prevent className="flex-1 space-y-3 overflow-y-auto overscroll-contain px-4 py-4" aria-live="polite">
                  {msgs.map((m, i) => (
                    <motion.div
                      key={i}
                      initial={reduce ? false : { opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                      className={m.role === "user" ? "flex justify-end" : "flex"}
                    >
                      <p
                        className={`max-w-[85%] whitespace-pre-wrap rounded-md px-3.5 py-2.5 text-[0.92rem] leading-relaxed ${
                          m.role === "user" ? "bg-brass text-espresso" : "bg-linen/[0.06] text-linen/90 ring-1 ring-linen/10"
                        }`}
                      >
                        {m.content || <TypingDots />}
                      </p>
                    </motion.div>
                  ))}
                  {msgs.length === 1 && (
                    <div className="flex flex-wrap gap-2 pt-1">
                      {CHAT_SUGGESTIONS.map((s) => (
                        <button
                          key={s}
                          onClick={() => send(s)}
                          className="rounded-full border border-linen/15 px-3 py-1.5 text-left text-xs text-linen/75 transition-colors hover:border-brass/60 hover:text-linen"
                        >
                          {s}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    send(input);
                  }}
                  className="flex items-end gap-2 border-t border-linen/10 p-3"
                >
                  <label htmlFor="concierge-input" className="sr-only">
                    Ask about furniture
                  </label>
                  <textarea
                    id="concierge-input"
                    ref={inputRef}
                    value={input}
                    onChange={(e) => setInput(e.target.value.slice(0, 1200))}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && !e.shiftKey) {
                        e.preventDefault();
                        send(input);
                      }
                    }}
                    rows={1}
                    placeholder="Ask about a sofa, a finish, a size…"
                    className="max-h-28 min-h-10 flex-1 resize-none rounded-md bg-linen/[0.06] px-3 py-2.5 text-sm text-linen placeholder:text-linen/35 outline-none ring-1 ring-linen/10 focus:ring-brass/60"
                  />
                  <button
                    type="submit"
                    disabled={busy || !input.trim()}
                    aria-label="Send"
                    className="grid size-10 shrink-0 place-items-center rounded-md bg-brass text-espresso transition-opacity disabled:opacity-40"
                  >
                    <Send size={16} />
                  </button>
                </form>
              </motion.section>
            )}
          </AnimatePresence>

          <motion.button
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-label={open ? "Close concierge" : "Open the BR Luxe concierge"}
            data-cursor-label={open ? undefined : "Ask"}
            whileHover={reduce ? undefined : { scale: 1.05 }}
            whileTap={reduce ? undefined : { scale: 0.95 }}
            className="group relative flex h-14 items-center gap-2 rounded-full bg-brass pl-4 pr-5 text-espresso shadow-[0_12px_40px_-8px_rgba(194,154,91,0.55)]"
          >
            {!open && !reduce && <span className="absolute inset-0 -z-10 animate-ping rounded-full bg-brass/30 [animation-duration:2.8s]" />}
            {open ? <X size={20} /> : <MessageCircle size={20} />}
            <span className="text-sm font-medium">{open ? "Close" : "Ask the concierge"}</span>
          </motion.button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function TypingDots() {
  return (
    <span className="inline-flex gap-1 py-1" aria-label="Typing">
      {[0, 1, 2].map((i) => (
        <span key={i} className="size-1.5 animate-bounce rounded-full bg-linen/50" style={{ animationDelay: `${i * 0.15}s` }} />
      ))}
    </span>
  );
}
