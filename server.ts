import "dotenv/config";
import express from "express";
import fs from "fs";
import http from "http";
import path from "path";
import { createServer as createViteServer } from "vite";
import { WebSocketServer, WebSocket } from "ws";
import {
  GoogleGenAI,
  Modality,
  type LiveServerMessage,
} from "@google/genai";
import {
  JULES_SYSTEM_INSTRUCTION,
  OPENING_LINE,
} from "./server/julesKnowledge.ts";

const PORT = Number(process.env.PORT) || 3000;
const VOICE_NAME = "Charon";

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is not configured in the environment.");
  }
  return new GoogleGenAI({
    apiKey,
    apiVersion: "v1beta",
    httpOptions: {
      apiVersion: "v1beta",
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

function formatLiveError(err: unknown): { code: number; message: string; detail: string } {
  const raw =
    err instanceof Error
      ? err.message
      : typeof err === "object" && err !== null && "message" in err
        ? String((err as { message: unknown }).message)
        : String(err);
  if (raw.includes("GEMINI_API_KEY")) {
    return {
      code: 503,
      message: "API key missing. Set GEMINI_API_KEY in Settings > Secrets.",
      detail: raw,
    };
  }
  if (
    raw.includes("403") ||
    raw.includes("PERMISSION_DENIED") ||
    raw.includes("API_KEY_INVALID")
  ) {
    return {
      code: 403,
      message: "Gemini API access denied (403). Check your API key in Settings > Secrets.",
      detail: raw,
    };
  }
  if (raw.includes("429") || raw.includes("RESOURCE_EXHAUSTED")) {
    return {
      code: 429,
      message: "Rate limit reached (429). Please wait a moment and try again.",
      detail: raw,
    };
  }
  if (raw.includes("404") || raw.includes("NOT_FOUND")) {
    return {
      code: 404,
      message: "Voice model unavailable (404). Please try again shortly.",
      detail: raw,
    };
  }
  return {
    code: 500,
    message: "Unable to connect to Jules AI voice service. Please try again.",
    detail: raw,
  };
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: "512kb" }));

  const publicDir = path.resolve(process.cwd(), "public");
  if (fs.existsSync(publicDir)) {
    app.use(express.static(publicDir));
  }

  app.get("/api/health", (_req, res) => {
    res.json({ ok: true });
  });

  const server = http.createServer(app);
  const wss = new WebSocketServer({ server, path: "/live" });

  wss.on("connection", (clientWs) => {
    let liveSession: Awaited<ReturnType<GoogleGenAI["live"]["connect"]>> | null =
      null;
    let isClosed = false;
    let greetingSent = false;
    const pendingMessages: string[] = [];

    const safeSend = (payload: Record<string, unknown>) => {
      if (!isClosed && clientWs.readyState === WebSocket.OPEN) {
        clientWs.send(JSON.stringify(payload));
      }
    };

    const handleClientMessage = (rawStr: string) => {
      if (!liveSession || isClosed) return;
      try {
        const msg = JSON.parse(rawStr) as {
          type?: string;
          audio?: string;
        };

        if (msg.type === "start_greeting" && !greetingSent) {
          greetingSent = true;
          liveSession.sendClientContent({
            turns: [
              {
                role: "user",
                parts: [
                  {
                    text: `The call has just connected. Speak your exact opening line out loud right now, word for word, with no extra words before or after: "${OPENING_LINE}"`,
                  },
                ],
              },
            ],
            turnComplete: true,
          });
          return;
        }

        if (msg.audio && typeof msg.audio === "string") {
          liveSession.sendRealtimeInput({
            audio: { data: msg.audio, mimeType: "audio/pcm;rate=16000" },
          });
        }
      } catch (err) {
        console.error("[Live Client Frame Error]", err);
      }
    };

    clientWs.on("message", (raw) => {
      const rawStr = raw.toString();
      if (!liveSession) {
        pendingMessages.push(rawStr);
        return;
      }
      handleClientMessage(rawStr);
    });

    clientWs.on("close", () => {
      isClosed = true;
      try {
        liveSession?.close();
      } catch {
        // Ignore close errors
      }
    });

    (async () => {
      try {
        const ai = getGeminiClient();
        const session = await ai.live.connect({
          model: "gemini-3.8-live",
          config: {
            responseModalities: [Modality.AUDIO],
            speechConfig: {
              voiceConfig: {
                prebuiltVoiceConfig: { voiceName: VOICE_NAME },
              },
            },
            inputAudioTranscription: {},
            outputAudioTranscription: {},
            systemInstruction: JULES_SYSTEM_INSTRUCTION,
          },
          callbacks: {
            onmessage: (message: LiveServerMessage) => {
              const content = message.serverContent;

              if (content?.inputTranscription?.text) {
                safeSend({
                  type: "input_transcript",
                  text: content.inputTranscription.text,
                });
              }

              if (content?.outputTranscription?.text) {
                safeSend({
                  type: "output_transcript",
                  text: content.outputTranscription.text,
                });
              }

              for (const part of content?.modelTurn?.parts ?? []) {
                if (part.inlineData?.data) {
                  safeSend({ type: "audio", data: part.inlineData.data });
                }
              }

              if (content?.interrupted) {
                safeSend({ type: "interrupted" });
              }

              if (content?.turnComplete) {
                safeSend({ type: "turn_complete" });
              }
            },
            onerror: (event) => {
              console.error("[Gemini Live Error]", event);
              const formatted = formatLiveError(event);
              safeSend({
                type: "error",
                code: formatted.code,
                message: formatted.message,
                detail: formatted.detail,
              });
            },
            onclose: (closeEvent) => {
              console.error("[Gemini Live Connection Closed]", {
                code: closeEvent?.code,
                reason: closeEvent?.reason,
              });
              if (!isClosed) {
                safeSend({
                  type: "session_closed",
                  code: closeEvent?.code,
                  reason: closeEvent?.reason || "Connection closed",
                });
              }
            },
          },
        });

        if (isClosed) {
          session.close();
          return;
        }

        liveSession = session;
        safeSend({ type: "ready" });

        while (pendingMessages.length > 0) {
          const queued = pendingMessages.shift();
          if (queued) handleClientMessage(queued);
        }
      } catch (err) {
        console.error("[Gemini Live Connect Failed]", err);
        const formatted = formatLiveError(err);
        safeSend({
          type: "error",
          code: formatted.code,
          message: formatted.message,
          detail: formatted.detail,
        });
        clientWs.close();
      }
    })();
  });

  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), "dist");
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get("*", (_req, res) => {
        res.sendFile(path.join(distDir, "index.html"));
      });
    }
  }

  server.listen(PORT, "0.0.0.0", () => {
    console.log(`JULES AI Press Office server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
