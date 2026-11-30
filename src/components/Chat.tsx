import { useEffect, useRef, useState, type FormEvent } from "react";
import { AGENT_NAME, type Copy, type Lang } from "../content";
import { Section } from "./Section";

type Message = { role: "user" | "model"; text: string };

export function Chat({ lang, copy }: { lang: Lang; copy: Copy["chat"] }) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const listRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = listRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages, pending]);

  async function send(text: string) {
    const question = text.trim();
    if (!question || pending) return;
    const next = [...messages, { role: "user" as const, text: question }];
    setMessages(next);
    setInput("");
    setError(null);
    setPending(true);
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ lang, messages: next }),
      });
      const data = (await res.json().catch(() => ({}))) as { text?: string; error?: string };
      if (!res.ok || !data.text) {
        console.error("[JUL-E chat]", res.status, data);
        setError(`${copy.error}. ${data.error ?? `HTTP ${res.status}`}`);
        return;
      }
      setMessages([...next, { role: "model", text: data.text }]);
    } catch (err) {
      console.error("[JUL-E chat]", err);
      setError(`${copy.error} (network)`);
    } finally {
      setPending(false);
    }
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    void send(input);
  }

  return (
    <Section id="chat" index="01" title={copy.title}>
      <div className="mx-auto max-w-2xl border border-ink/15">
        <div
          ref={listRef}
          aria-live="polite"
          className="max-h-[55vh] min-h-[220px] space-y-6 overflow-y-auto px-5 py-6 sm:px-8"
        >
          {messages.length === 0 && (
            <div className="flex flex-wrap gap-2">
              {copy.chips.map((chip) => (
                <button
                  key={chip}
                  type="button"
                  onClick={() => void send(chip)}
                  className="rounded-full border border-ink/25 px-4 py-2 text-xs font-light transition-colors hover:border-ink hover:bg-ink hover:text-paper"
                >
                  {chip}
                </button>
              ))}
            </div>
          )}
          {messages.map((m, i) => (
            <div key={i} className={m.role === "user" ? "text-right" : "text-left"}>
              <p className="label mb-1.5 text-ink/45">{m.role === "user" ? copy.you : AGENT_NAME}</p>
              <p
                className={`inline-block max-w-[90%] whitespace-pre-line text-left text-[15px] leading-relaxed ${
                  m.role === "user" ? "font-light text-ink/75" : "font-editorial text-[19px] text-ink"
                }`}
              >
                {m.text}
              </p>
            </div>
          ))}
          {pending && <p className="label text-ink/45">{copy.thinking}</p>}
          {error && (
            <p role="alert" className="text-xs text-ink/80">
              {error}
            </p>
          )}
        </div>
        <form onSubmit={onSubmit} className="flex border-t border-ink/15">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={copy.placeholder}
            maxLength={1000}
            aria-label={copy.placeholder}
            className="min-w-0 flex-1 bg-transparent px-5 py-4 text-[16px] font-light placeholder:text-ink/40 focus:outline-none sm:px-8"
          />
          <button
            type="submit"
            disabled={pending || !input.trim()}
            className="label border-l border-ink/15 px-5 transition-colors hover:bg-ink hover:text-paper disabled:opacity-35 disabled:hover:bg-transparent disabled:hover:text-ink sm:px-8"
          >
            {copy.send}
          </button>
        </form>
      </div>
    </Section>
  );
}
