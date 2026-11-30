// Issues a short-lived, single-use Gemini Live token so the browser can open
// the voice call directly with Google, without ever seeing GEMINI_API_KEY.
// The model, voice and system instruction are locked inside the token.
import { GoogleGenAI, Modality } from "@google/genai";
import {
  getApiKey,
  greetingPrompt,
  json,
  parseLang,
  voiceInstruction,
} from "./_lib/agent.js";

const LIVE_MODEL = process.env.GEMINI_LIVE_MODEL || "gemini-3.8-live";
const VOICE_NAME = "Charon";

export async function POST(request: Request): Promise<Response> {
  const apiKey = getApiKey();
  if (!apiKey) return json({ error: "missing_key" }, 503);

  let lang = parseLang(undefined);
  try {
    const body = (await request.json()) as { lang?: unknown };
    lang = parseLang(body?.lang);
  } catch {
    // Default language
  }

  try {
    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: { apiVersion: "v1alpha" },
    });
    const now = Date.now();
    const token = await ai.authTokens.create({
      config: {
        uses: 1,
        expireTime: new Date(now + 30 * 60 * 1000).toISOString(),
        newSessionExpireTime: new Date(now + 2 * 60 * 1000).toISOString(),
        liveConnectConstraints: {
          model: LIVE_MODEL,
          config: {
            responseModalities: [Modality.AUDIO],
            speechConfig: {
              voiceConfig: { prebuiltVoiceConfig: { voiceName: VOICE_NAME } },
            },
            inputAudioTranscription: {},
            outputAudioTranscription: {},
            systemInstruction: voiceInstruction(lang),
          },
        },
        lockAdditionalFields: [],
      },
    });

    if (!token.name) return json({ error: "token_failed" }, 502);

    return json({
      token: token.name,
      model: LIVE_MODEL,
      greeting: greetingPrompt(lang),
    });
  } catch (err) {
    console.error("[live-token]", err);
    const message = err instanceof Error ? err.message : String(err);
    const status = /429|RESOURCE_EXHAUSTED/.test(message) ? 429 : 502;
    return json({ error: status === 429 ? "rate_limited" : "token_failed" }, status);
  }
}
