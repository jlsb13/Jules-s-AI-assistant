import { useEffect, useRef, useState, type FormEvent } from "react";
import { AGENT_NAME, type Copy, type Lang } from "../content";

type Message = { role: "user" | "model"; text: string };
type Props = { t: Copy; lang: Lang };

export function Chat({ t, lang }: Props) {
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
    setError(null);
    setInput("");
    const history: Message[] = [...messages, { role: "user", text: question }];
    setMessages([...history, { role: "model", text: "" }]);
    setPending(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ lang, messages: history }),
      });
      if (!res.ok || !res.body) {
        const data = (await res.json().catch(() => ({}))) as { error?: string };
        throw new Error(data.error === "missing_key" ? "missing_key" : "failed");
      }
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let reply = "";
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        reply += decoder.decode(value, { stream: true });
        const current = reply;
        setMessages((prev) => [...prev.slice(0, -1), { role: "model", text: current }]);
      }
      if (!reply.trim()) throw new Error("failed");
    } catch (err) {
      setMessages(history.slice(0, -1));
      setInput(question);
      setError(err instanceof Error && err.message === "missing_key" ? t.chat.notConfigured : t.chat.error);
    } finally {
      setPending(false);
    }
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    void send(input);
  }

  return (
    <section id="chat" className="border-t border-ink/10 px-4 py-24 sm:px-8 sm:py-32">
      <div className="mx-auto max-w-2xl">
        <h2 className="text-center text-[clamp(2.25rem,6vw,3.5rem)] leading-none font-normal">
          {t.chat.title}
        </h2>

        <div className="mt-12 border border-ink/80">
          <div
            ref={listRef}
            className="h-[min(26rem,55svh)] space-y-7 overflow-y-auto px-5 py-6 sm:px-8 sm:py-8"
            aria-live="polite"
          >
            <ChatLine label={AGENT_NAME} text={t.chat.opening} />
            {messages.map((m, i) => (
              <ChatLine
                key={i}
                label={m.role === "user" ? t.chat.you : AGENT_NAME}
                text={m.text}
                align={m.role === "user" ? "right" : "left"}
                typing={m.role === "model" && !m.text && pending}
              />
            ))}
          </div>

          {messages.length === 0 && (
            <div className="flex flex-wrap gap-2 border-t border-ink/15 px-5 py-4 sm:px-8">
              {t.chat.chips.map((chip) => (
                <button
                  key={chip}
                  type="button"
                  onClick={() => void send(chip)}
                  className="cursor-pointer rounded-full border border-ink/30 px-4 py-2 text-xs font-light transition-colors hover:border-ink hover:bg-ink hover:text-paper"
                >
                  {chip}
                </button>
              ))}
            </div>
          )}

          <form onSubmit={onSubmit} className="flex items-stretch border-t border-ink/80">
            <label htmlFor="chat-input" className="sr-only">
              {t.chat.placeholder}
            </label>
            <input
              id="chat-input"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={t.chat.placeholder}
              maxLength={1000}
              autoComplete="off"
              className="min-w-0 flex-1 bg-transparent px-5 py-4 text-base font-light placeholder:text-ink/40 focus:outline-none sm:px-8 sm:text-sm"
            />
            <button
              type="submit"
              disabled={pending || !input.trim()}
              className="caps cursor-pointer border-l border-ink/80 px-5 transition-colors hover:bg-ink hover:text-paper disabled:cursor-default disabled:opacity-35 disabled:hover:bg-transparent disabled:hover:text-ink sm:px-7"
            >
              {t.chat.send}
            </button>
          </form>
        </div>

        {error && (
          <p role="alert" className="mt-4 text-center text-xs font-light opacity-80">
            {error}
          </p>
        )}
      </div>
    </section>
  );
}

function ChatLine({
  label,
  text,
  align = "left",
  typing = false,
}: {
  label: string;
  text: string;
  align?: "left" | "right";
  typing?: boolean;
}) {
  return (
    <div className={`animate-fade ${align === "right" ? "ml-auto text-right" : ""} max-w-[88%]`}>
      <p className="caps mb-1.5 opacity-45">{label}</p>
      {typing ? (
        <p className="text-sm font-light tracking-[0.3em] opacity-50">···</p>
      ) : (
        <p className="text-[15px] leading-relaxed font-light whitespace-pre-wrap">{text}</p>
      )}
    </div>
  );
}
