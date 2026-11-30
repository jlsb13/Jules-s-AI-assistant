// POST /api/chat  { lang, messages: [{ role: "user" | "model", text }] }  ->  { text }
import { chatReply } from "./_lib/gemini.js";
import { handleJson } from "./_lib/http.js";

export function POST(request: Request): Promise<Response> {
  return handleJson(request, (body) => chatReply(body.messages, body.lang));
}
