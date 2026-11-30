import { GoogleGenAI, Modality } from "@google/genai";
import {
  CHAT_MODEL,
  LIVE_MODEL,
  VOICE_NAME,
  buildSystemInstruction,
  normalizeLang,
} from "./knowledge.js";

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}

function getClient(apiVersion?: string): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new ApiError(503, "GEMINI_API_KEY is not configured on the server.");
  }
  return new GoogleGenAI(apiVersion ? { apiKey, httpOptions: { apiVersion } } : { apiKey });
}

/** Maps any Gemini error to an HTTP status + short message (details go to the logs). */
export function toApiError(err: unknown): ApiError {
  if (err instanceof ApiError) return err;
  const raw = err instanceof Error ? err.message : String(err);
  console.error("[Gemini error]", raw);
  if (/403|PERMISSION_DENIED|API_KEY_INVALID|API key not valid/i.test(raw)) {
    return new ApiError(403, "Gemini API access denied (403). Check GEMINI_API_KEY.");
  }
  if (/429|RESOURCE_EXHAUSTED|quota/i.test(raw)) {
    return new ApiError(429, "Rate limit reached (429). Please try again in a moment.");
  }
  if (/404|NOT_FOUND/i.test(raw)) {
    return new ApiError(404, "Model not available (404).");
  }
  return new ApiError(502, "Gemini service error.");
}

/**
 * Creates a short-lived, single-use Live API token. The model, voice and
 * system instruction are locked into the token, so the browser never sees the
 * real API key and cannot repurpose the token.
 */
export async function createLiveToken(langInput: unknown) {
  const lang = normalizeLang(langInput);
  // Ephemeral tokens are served on v1alpha by this SDK version.
  const ai = getClient("v1alpha");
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
          systemInstruction: buildSystemInstruction(lang, "voice"),
          inputAudioTranscription: {},
          outputAudioTranscription: {},
        },
      },
    },
  });
  if (!token.name) throw new ApiError(502, "Could not create a voice session token.");
  return { token: token.name, model: LIVE_MODEL, lang };
}

type ChatTurn = { role: "user" | "model"; text: string };

function sanitizeHistory(input: unknown): ChatTurn[] {
  if (!Array.isArray(input)) throw new ApiError(400, "messages must be an array.");
  const turns = input
    .filter(
      (m): m is ChatTurn =>
        !!m &&
        (m.role === "user" || m.role === "model") &&
        typeof m.text === "string" &&
        m.text.trim().length > 0,
    )
    .slice(-20)
    .map((m) => ({ role: m.role, text: m.text.slice(0, 2000) }));
  if (turns.length === 0 || turns[turns.length - 1].role !== "user") {
    throw new ApiError(400, "The last message must come from the user.");
  }
  return turns;
}

export async function chatReply(messagesInput: unknown, langInput: unknown) {
  const lang = normalizeLang(langInput);
  const history = sanitizeHistory(messagesInput);
  const ai = getClient();
  const response = await ai.models.generateContent({
    model: CHAT_MODEL,
    contents: history.map((m) => ({ role: m.role, parts: [{ text: m.text }] })),
    config: {
      systemInstruction: buildSystemInstruction(lang, "chat"),
      temperature: 0.6,
    },
  });
  const text = response.text?.trim();
  if (!text) throw new ApiError(502, "Empty answer from Gemini.");
  return { text };
}
