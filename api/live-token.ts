// POST /api/live-token  { lang: "fr" | "en" }  ->  { token, model, lang }
// Returns a short-lived Gemini Live token so the API key stays on the server.
import { createLiveToken } from "./_lib/gemini.js";
import { handleJson } from "./_lib/http.js";

export function POST(request: Request): Promise<Response> {
  return handleJson(request, (body) => createLiveToken(body.lang));
}
