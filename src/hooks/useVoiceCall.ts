import type { LiveServerMessage, Session } from "@google/genai";
import { useCallback, useEffect, useRef, useState } from "react";
import type { Copy, Lang } from "../content";
import {
  PcmStreamPlayer,
  downsampleTo16k,
  float32ToInt16Base64,
} from "../utils/audioEngine";

export type CallState = "idle" | "connecting" | "listening" | "speaking" | "ended";

const OPENING: Record<Lang, string> = {
  en: "Hello, I'm JUL-E, Jules Beaume's press attaché. What would you like to know about him?",
  fr: "Bonjour, je suis JUL-E, l'attaché de presse de Jules Beaume. Que voulez-vous savoir sur lui ?",
};

/**
 * Real-time voice call with the Gemini Live API (native audio model).
 * Flow on click: unlock audio -> ask for the mic -> fetch a short-lived token
 * from /api/live-token -> connect -> agent speaks its opening line.
 * Mic: 16 kHz PCM16 mono in. Model: 24 kHz PCM16 out.
 */
export function useVoiceCall(lang: Lang, copy: Copy["hero"]) {
  const [state, setState] = useState<CallState>("idle");
  const [error, setError] = useState<string | null>(null);
  const [caption, setCaption] = useState("");
  const [analysers, setAnalysers] = useState<{
    output: AnalyserNode | null;
    mic: AnalyserNode | null;
  }>({ output: null, mic: null });

  const sessionRef = useRef<Session | null>(null);
  const playerRef = useRef<PcmStreamPlayer | null>(null);
  const inputCtxRef = useRef<AudioContext | null>(null);
  const processorRef = useRef<ScriptProcessorNode | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const activeRef = useRef(false);
  const endingRef = useRef(false);

  const teardown = useCallback((next: CallState) => {
    activeRef.current = false;
    endingRef.current = true;
    try {
      sessionRef.current?.close();
    } catch {
      // already closed
    }
    sessionRef.current = null;
    processorRef.current?.disconnect();
    processorRef.current = null;
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    inputCtxRef.current?.close().catch(() => {});
    inputCtxRef.current = null;
    playerRef.current?.clear();
    setAnalysers((a) => ({ ...a, mic: null }));
    setState(next);
  }, []);

  useEffect(
    () => () => {
      teardown("idle");
      playerRef.current?.destroy().catch(() => {});
      playerRef.current = null;
    },
    [teardown],
  );

  const fail = useCallback(
    (message: string, detail?: unknown) => {
      console.error("[JUL-E voice]", message, detail ?? "");
      setError(message);
      teardown("ended");
    },
    [teardown],
  );

  const start = useCallback(async () => {
    if (activeRef.current || state === "connecting") return;
    setError(null);
    setCaption("");
    endingRef.current = false;
    setState("connecting");

    // 1. Unlock audio output synchronously inside the click (iOS / Chrome autoplay rules).
    if (!playerRef.current) {
      playerRef.current = new PcmStreamPlayer((playing) => {
        if (activeRef.current) setState(playing ? "speaking" : "listening");
      });
    }
    const player = playerRef.current;
    const AudioCtor =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const inputCtx = new AudioCtor();
    inputCtxRef.current = inputCtx;
    const unlocked = Promise.all([player.unlock(), inputCtx.resume()]);
    unlocked.catch(() => {});

    // 2. Microphone permission, asked only now.
    let stream: MediaStream;
    try {
      if (!navigator.mediaDevices?.getUserMedia) {
        fail(copy.errors.micUnsupported);
        return;
      }
      stream = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true },
      });
      streamRef.current = stream;
      await unlocked;
    } catch (err) {
      const name = err instanceof DOMException ? err.name : "";
      if (name === "NotAllowedError" || name === "SecurityError") fail(copy.errors.micDenied, err);
      else if (name === "NotFoundError") fail(copy.errors.micMissing, err);
      else fail(copy.errors.generic, err);
      return;
    }
    if (endingRef.current) return;

    // 3. Short-lived token from our server (the API key never reaches the browser).
    let token: string;
    let model: string;
    try {
      const res = await fetch("/api/live-token", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ lang }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        token?: string;
        model?: string;
        error?: string;
      };
      if (!res.ok || !data.token || !data.model) {
        fail(`${copy.errors.token}. ${data.error ?? `HTTP ${res.status}`}`, data);
        return;
      }
      token = data.token;
      model = data.model;
    } catch (err) {
      fail(`${copy.errors.token} (network)`, err);
      return;
    }
    if (endingRef.current) return;

    // 4. Connect to the Live API.
    try {
      // Loaded on demand so the page itself stays light on mobile.
      const { GoogleGenAI, Modality } = await import("@google/genai");
      const ai = new GoogleGenAI({ apiKey: token, httpOptions: { apiVersion: "v1alpha" } });
      const session = await ai.live.connect({
        model,
        // Voice, system instruction and transcription are locked in the token.
        config: { responseModalities: [Modality.AUDIO] },
        callbacks: {
          onopen: () => console.info("[JUL-E voice] connected"),
          onmessage: (message: LiveServerMessage) => {
            const content = message.serverContent;
            if (!content) return;
            if (content.interrupted) {
              player.clear();
              return;
            }
            for (const part of content.modelTurn?.parts ?? []) {
              if (part.inlineData?.data) player.enqueuePcmChunk(part.inlineData.data);
            }
            const out = content.outputTranscription?.text;
            if (out) setCaption((prev) => (prev.length > 240 ? out.trimStart() : prev + out));
            if (content.inputTranscription?.text) setCaption("");
          },
          onerror: (event: ErrorEvent) => {
            fail(copy.errors.closed, event);
          },
          onclose: (event: CloseEvent) => {
            if (endingRef.current) return;
            const reason = event.reason ? `: ${event.reason}` : "";
            let message = `${copy.errors.closed} (${event.code}${reason})`;
            if (/quota|429|RESOURCE_EXHAUSTED/i.test(event.reason)) {
              message = `${copy.errors.closed} (429: rate limit)`;
            } else if (/403|permission|API key/i.test(event.reason)) {
              message = `${copy.errors.closed} (403: access denied)`;
            }
            fail(message, event);
          },
        },
      });
      if (endingRef.current) {
        session.close();
        return;
      }
      sessionRef.current = session;
    } catch (err) {
      fail(`${copy.errors.closed} (${err instanceof Error ? err.message : "connect"})`, err);
      return;
    }

    // 5. Stream the mic: device rate -> 16 kHz PCM16 mono.
    const source = inputCtx.createMediaStreamSource(stream);
    const micAnalyser = inputCtx.createAnalyser();
    micAnalyser.fftSize = 64;
    const processor = inputCtx.createScriptProcessor(4096, 1, 1);
    processorRef.current = processor;
    const mute = inputCtx.createGain();
    mute.gain.value = 0;
    source.connect(micAnalyser);
    micAnalyser.connect(processor);
    processor.connect(mute);
    mute.connect(inputCtx.destination);
    processor.onaudioprocess = (event) => {
      const session = sessionRef.current;
      if (!activeRef.current || !session) return;
      const pcm = downsampleTo16k(event.inputBuffer.getChannelData(0), inputCtx.sampleRate);
      try {
        session.sendRealtimeInput({
          audio: { data: float32ToInt16Base64(pcm), mimeType: "audio/pcm;rate=16000" },
        });
      } catch (err) {
        console.error("[JUL-E voice] send failed", err);
      }
    };

    activeRef.current = true;
    setAnalysers({ output: player.getAnalyser(), mic: micAnalyser });
    setState("listening");

    // 6. The agent says its opening line out loud right away.
    sessionRef.current?.sendClientContent({
      turns: [
        {
          role: "user",
          parts: [
            {
              text: `The call has just connected. Say your opening line out loud now, word for word: "${OPENING[lang]}"`,
            },
          ],
        },
      ],
      turnComplete: true,
    });
  }, [copy, fail, lang, state]);

  const end = useCallback(() => teardown("ended"), [teardown]);

  return { state, error, caption, start, end, analysers };
}
