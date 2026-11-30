// Text chat with the press attaché. Streams the reply as plain text.
import { GoogleGenAI } from "@google/genai";
import { chatInstruction, getApiKey, json, parseLang } from "./_lib/agent.js";

const CHAT_MODEL = process.env.GEMINI_CHAT_MODEL || "gemini-3.8-flash";
const MAX_TURNS = 20;
const MAX_CHARS = 2000;

type IncomingMessage = { role?: unknown; text?: unknown };

export async function POST(request: Request): Promise<Response> {
  const apiKey = getApiKey();
  if (!apiKey) return json({ error: "missing_key" }, 503);

  let body: { lang?: unknown; messages?: unknown };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return json({ error: "bad_request" }, 400);
  }

  const lang = parseLang(body.lang);
  const raw = Array.isArray(body.messages) ? (body.messages as IncomingMessage[]) : [];
  const contents = raw
    .filter(
      (m) =>
        (m.role === "user" || m.role === "model") &&
        typeof m.text === "string" &&
        m.text.trim().length > 0,
    )
    .slice(-MAX_TURNS)
    .map((m) => ({
      role: m.role as "user" | "model",
      parts: [{ text: (m.text as string).slice(0, MAX_CHARS) }],
    }));

  // The conversation must start with the visitor and end with their message.
  while (contents.length > 0 && contents[0].role !== "user") contents.shift();
  if (contents.length === 0 || contents[contents.length - 1].role !== "user") {
    return json({ error: "bad_request" }, 400);
  }

  try {
    const ai = new GoogleGenAI({ apiKey });
    const stream = await ai.models.generateContentStream({
      model: CHAT_MODEL,
      contents,
      config: { systemInstruction: chatInstruction(lang) },
    });

    const encoder = new TextEncoder();
    const body = new ReadableStream<Uint8Array>({
      async start(controller) {
        try {
          for await (const chunk of stream) {
            const text = chunk.text;
            if (text) controller.enqueue(encoder.encode(text));
          }
        } catch (err) {
          console.error("[chat stream]", err);
        } finally {
          controller.close();
        }
      },
    });

    return new Response(body, {
      headers: {
        "content-type": "text/plain; charset=utf-8",
        "cache-control": "no-store",
      },
    });
  } catch (err) {
    console.error("[chat]", err);
    const message = err instanceof Error ? err.message : String(err);
    const status = /429|RESOURCE_EXHAUSTED/.test(message) ? 429 : 502;
    return json({ error: status === 429 ? "rate_limited" : "chat_failed" }, status);
  }
}
