import type { LiveServerMessage, Session } from "@google/genai";
import { useCallback, useEffect, useRef, useState } from "react";
import type { Copy, Lang } from "../content";
import { PcmStreamPlayer, downsampleTo16k, float32ToInt16Base64 } from "../utils/audioEngine";

export type CallState = "idle" | "connecting" | "listening" | "speaking" | "ended";
export type CallError = keyof Copy["hero"]["errors"];

type TokenResponse = { token?: string; model?: string; greeting?: string; error?: string };

class CallFailure extends Error {
  constructor(public kind: CallError) {
    super(kind);
  }
}

async function fetchToken(lang: Lang): Promise<Required<Pick<TokenResponse, "token" | "model" | "greeting">>> {
  let res: Response;
  try {
    res = await fetch("/api/live-token", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ lang }),
    });
  } catch {
    throw new CallFailure("failed");
  }
  const data = (await res.json().catch(() => ({}))) as TokenResponse;
  if (!res.ok || !data.token || !data.model || !data.greeting) {
    if (data.error === "missing_key") throw new CallFailure("notConfigured");
    if (data.error === "rate_limited") throw new CallFailure("busy");
    throw new CallFailure("failed");
  }
  return { token: data.token, model: data.model, greeting: data.greeting };
}

export function useVoiceCall(lang: Lang) {
  const [callState, setCallState] = useState<CallState>("idle");
  const [isAgentSpeaking, setIsAgentSpeaking] = useState(false);
  const [error, setError] = useState<CallError | null>(null);
  const [caption, setCaption] = useState("");
  const [, forceRender] = useState(0);

  const sessionRef = useRef<Session | null>(null);
  const playerRef = useRef<PcmStreamPlayer | null>(null);
  const inputCtxRef = useRef<AudioContext | null>(null);
  const micAnalyserRef = useRef<AnalyserNode | null>(null);
  const processorRef = useRef<ScriptProcessorNode | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const activeRef = useRef(false);
  const attemptRef = useRef(0);

  const cleanup = useCallback((ended: boolean) => {
    activeRef.current = false;
    attemptRef.current += 1;

    try {
      sessionRef.current?.close();
    } catch {
      // Already closed
    }
    sessionRef.current = null;

    try {
      processorRef.current?.disconnect();
    } catch {
      // Already disconnected
    }
    processorRef.current = null;

    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;

    inputCtxRef.current?.close().catch(() => {});
    inputCtxRef.current = null;
    micAnalyserRef.current = null;

    playerRef.current?.clear();
    setIsAgentSpeaking(false);
    setCallState(ended ? "ended" : "idle");
  }, []);

  useEffect(
    () => () => {
      cleanup(false);
      playerRef.current?.destroy().catch(() => {});
      playerRef.current = null;
    },
    [cleanup],
  );

  useEffect(() => {
    if (!activeRef.current) return;
    setCallState(isAgentSpeaking ? "speaking" : "listening");
  }, [isAgentSpeaking]);

  const start = useCallback(async () => {
    if (activeRef.current || callState === "connecting") return;
    const attempt = ++attemptRef.current;
    const stale = () => attempt !== attemptRef.current;

    setError(null);
    setCaption("");
    setCallState("connecting");

    // Ask for the token right away, in parallel with the microphone prompt.
    // The Gemini SDK is loaded only when a call starts, to keep the page light.
    const tokenPromise = fetchToken(lang);
    tokenPromise.catch(() => {});
    const sdkPromise = import("@google/genai");
    sdkPromise.catch(() => {});

    try {
      // Both AudioContexts are created inside the click gesture (iOS Safari).
      if (!playerRef.current) {
        playerRef.current = new PcmStreamPlayer((playing) => setIsAgentSpeaking(playing));
      }
      const inputCtx = new AudioContext({ sampleRate: 16000 });
      inputCtxRef.current = inputCtx;
      await Promise.all([
        playerRef.current.resume(),
        inputCtx.state === "suspended" ? inputCtx.resume() : Promise.resolve(),
      ]);

      if (!navigator.mediaDevices?.getUserMedia) throw new CallFailure("unsupported");

      const stream = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true },
      });
      if (stale()) {
        stream.getTracks().forEach((t) => t.stop());
        return;
      }
      streamRef.current = stream;

      const source = inputCtx.createMediaStreamSource(stream);
      const micAnalyser = inputCtx.createAnalyser();
      micAnalyser.fftSize = 64;
      micAnalyser.smoothingTimeConstant = 0.8;
      micAnalyserRef.current = micAnalyser;

      const processor = inputCtx.createScriptProcessor(4096, 1, 1);
      processorRef.current = processor;
      const silent = inputCtx.createGain();
      silent.gain.value = 0;
      source.connect(micAnalyser);
      micAnalyser.connect(processor);
      processor.connect(silent);
      silent.connect(inputCtx.destination);

      const [{ token, model, greeting }, { GoogleGenAI, Modality }] = await Promise.all([
        tokenPromise,
        sdkPromise,
      ]);
      if (stale()) return;

      const ai = new GoogleGenAI({ apiKey: token, httpOptions: { apiVersion: "v1alpha" } });
      const session = await ai.live.connect({
        model,
        // The real configuration (voice, instructions) is locked in the token.
        config: {
          responseModalities: [Modality.AUDIO],
          inputAudioTranscription: {},
          outputAudioTranscription: {},
        },
        callbacks: {
          onmessage: (message: LiveServerMessage) => {
            if (stale()) return;
            const content = message.serverContent;
            if (content?.inputTranscription?.text) setCaption("");
            if (content?.outputTranscription?.text) {
              const incoming = content.outputTranscription.text;
              setCaption((prev) => (prev.length > 260 ? incoming.trimStart() : prev + incoming));
            }
            for (const part of content?.modelTurn?.parts ?? []) {
              if (part.inlineData?.data) playerRef.current?.enqueuePcmChunk(part.inlineData.data);
            }
            if (content?.interrupted) playerRef.current?.clear();
          },
          onerror: (event) => {
            if (stale()) return;
            console.error("[voice] error", event);
            setError("failed");
            cleanup(true);
          },
          onclose: (event) => {
            if (stale() || !activeRef.current) return;
            console.warn("[voice] closed", event?.code, event?.reason);
            setError("closed");
            cleanup(true);
          },
        },
      });

      if (stale()) {
        session.close();
        return;
      }

      sessionRef.current = session;
      activeRef.current = true;
      setCallState("listening");
      forceRender((n) => n + 1);

      processor.onaudioprocess = (event) => {
        if (!activeRef.current || !sessionRef.current) return;
        const pcm = downsampleTo16k(event.inputBuffer.getChannelData(0), inputCtx.sampleRate);
        try {
          sessionRef.current.sendRealtimeInput({
            audio: { data: float32ToInt16Base64(pcm), mimeType: "audio/pcm;rate=16000" },
          });
        } catch {
          // Socket closing
        }
      };

      session.sendClientContent({
        turns: [{ role: "user", parts: [{ text: greeting }] }],
        turnComplete: true,
      });
    } catch (err) {
      if (stale()) return;
      console.error("[voice] start failed", err);
      cleanup(false);
      if (err instanceof CallFailure) setError(err.kind);
      else if (err instanceof DOMException && err.name === "NotAllowedError") setError("micDenied");
      else if (err instanceof DOMException && err.name === "NotFoundError") setError("noMic");
      else setError("failed");
    }
  }, [callState, cleanup, lang]);

  const end = useCallback(() => {
    setError(null);
    cleanup(true);
  }, [cleanup]);

  return {
    callState,
    error,
    caption,
    start,
    end,
    outputAnalyser: playerRef.current?.getAnalyser() ?? null,
    micAnalyser: micAnalyserRef.current,
  };
}
