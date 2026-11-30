import { useCallback, useEffect, useRef, useState } from "react";
import {
  MonochromeVoiceIndicator,
  type CallState,
} from "./components/MonochromeVoiceIndicator";
import {
  PcmStreamPlayer,
  downsampleTo16k,
  float32ToInt16Base64,
} from "./utils/audioEngine";

const LINKEDIN_URL =
  "https://www.linkedin.com/search/results/all/?keywords=Jules%20Beaume";

export default function App() {
  const [callState, setCallState] = useState<CallState>("idle");
  const [isAssistantSpeaking, setIsAssistantSpeaking] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [liveCaption, setLiveCaption] = useState<string>("");

  const wsRef = useRef<WebSocket | null>(null);
  const playerRef = useRef<PcmStreamPlayer | null>(null);
  const inputAudioCtxRef = useRef<AudioContext | null>(null);
  const micAnalyserRef = useRef<AnalyserNode | null>(null);
  const processorRef = useRef<ScriptProcessorNode | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const isActiveRef = useRef(false);
  const hasEndedRef = useRef(false);

  const cleanupResources = useCallback((markEnded: boolean) => {
    isActiveRef.current = false;

    if (wsRef.current) {
      try {
        wsRef.current.close();
      } catch {
        // Ignore close errors
      }
      wsRef.current = null;
    }

    if (processorRef.current) {
      try {
        processorRef.current.disconnect();
      } catch {
        // Ignore disconnect errors
      }
      processorRef.current = null;
    }

    if (mediaStreamRef.current) {
      for (const track of mediaStreamRef.current.getTracks()) {
        track.stop();
      }
      mediaStreamRef.current = null;
    }

    if (inputAudioCtxRef.current) {
      inputAudioCtxRef.current.close().catch(() => {});
      inputAudioCtxRef.current = null;
    }

    micAnalyserRef.current = null;
    playerRef.current?.clear();
    setIsAssistantSpeaking(false);

    if (markEnded) {
      hasEndedRef.current = true;
      setCallState("CALL ENDED");
    } else {
      setCallState("idle");
    }
  }, []);

  useEffect(() => {
    return () => {
      cleanupResources(false);
      playerRef.current?.destroy().catch(() => {});
      playerRef.current = null;
    };
  }, [cleanupResources]);

  useEffect(() => {
    if (!isActiveRef.current) return;
    setCallState(isAssistantSpeaking ? "SPEAKING" : "LISTENING");
  }, [isAssistantSpeaking]);

  const startCall = async () => {
    if (isActiveRef.current || callState === "CONNECTING…") return;

    setErrorMessage(null);
    setLiveCaption("");
    hasEndedRef.current = false;
    setCallState("CONNECTING…");

    try {
      // Create and resume both AudioContexts synchronously inside the click gesture (required for iOS Safari)
      if (!playerRef.current) {
        playerRef.current = new PcmStreamPlayer((playing) => {
          setIsAssistantSpeaking(playing);
        });
      }
      const inputCtx = new AudioContext({ sampleRate: 16000 });
      inputAudioCtxRef.current = inputCtx;

      await Promise.all([
        playerRef.current.resume(),
        inputCtx.state === "suspended" ? inputCtx.resume() : Promise.resolve(),
      ]);

      if (!navigator.mediaDevices?.getUserMedia) {
        throw new Error(
          "Microphone capture is not supported in this browser. Please open in Safari or Chrome over HTTPS.",
        );
      }

      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
      });
      mediaStreamRef.current = stream;

      const source = inputCtx.createMediaStreamSource(stream);
      const micAnalyser = inputCtx.createAnalyser();
      micAnalyser.fftSize = 64;
      micAnalyser.smoothingTimeConstant = 0.8;
      micAnalyserRef.current = micAnalyser;

      const processor = inputCtx.createScriptProcessor(4096, 1, 1);
      processorRef.current = processor;

      const silentGain = inputCtx.createGain();
      silentGain.gain.value = 0;

      source.connect(micAnalyser);
      micAnalyser.connect(processor);
      processor.connect(silentGain);
      silentGain.connect(inputCtx.destination);

      const wsProtocol = window.location.protocol === "https:" ? "wss:" : "ws:";
      const ws = new WebSocket(`${wsProtocol}//${window.location.host}/live`);
      wsRef.current = ws;

      processor.onaudioprocess = (event) => {
        if (
          !isActiveRef.current ||
          !wsRef.current ||
          wsRef.current.readyState !== WebSocket.OPEN
        ) {
          return;
        }
        const rawFloat = event.inputBuffer.getChannelData(0);
        const resampled = downsampleTo16k(rawFloat, inputCtx.sampleRate);
        const base64Audio = float32ToInt16Base64(resampled);
        wsRef.current.send(JSON.stringify({ audio: base64Audio }));
      };

      ws.onmessage = (event) => {
        try {
          const msg = JSON.parse(event.data as string) as {
            type?: string;
            data?: string;
            text?: string;
            code?: number;
            message?: string;
            reason?: string;
          };

          if (msg.type === "ready") {
            if (!isActiveRef.current) {
              isActiveRef.current = true;
              setCallState("LISTENING");
              ws.send(JSON.stringify({ type: "start_greeting" }));
            }
            return;
          }

          if (msg.type === "audio" && msg.data) {
            playerRef.current?.enqueuePcmChunk(msg.data);
            return;
          }

          if (msg.type === "output_transcript" && msg.text) {
            const incoming = msg.text;
            setLiveCaption((prev) =>
              prev.length > 260 ? incoming.trimStart() : prev + incoming,
            );
            return;
          }

          if (msg.type === "input_transcript") {
            setLiveCaption("");
            return;
          }

          if (msg.type === "interrupted") {
            playerRef.current?.clear();
            return;
          }

          if (msg.type === "error") {
            console.error("[JULES AI Voice Error]", msg.code, msg.message);
            setErrorMessage(
              msg.message || "Voice connection error. Please try again.",
            );
            cleanupResources(true);
            return;
          }

          if (msg.type === "session_closed") {
            console.error("[JULES AI Connection Closed]", msg.reason);
            if (isActiveRef.current) {
              setErrorMessage("Voice connection closed.");
              cleanupResources(true);
            }
          }
        } catch (err) {
          console.error("[WebSocket Parse Error]", err);
        }
      };

      ws.onerror = (event) => {
        console.error("[WebSocket Transport Error]", event);
        setErrorMessage("Unable to maintain live audio connection.");
        cleanupResources(true);
      };

      ws.onclose = (event) => {
        if (isActiveRef.current) {
          console.error("[WebSocket Closed Unexpectedly]", {
            code: event.code,
            reason: event.reason,
          });
          cleanupResources(true);
        }
      };
    } catch (err) {
      console.error("[Start Call Error]", err);
      cleanupResources(false);
      if (err instanceof DOMException && err.name === "NotAllowedError") {
        setErrorMessage(
          "Microphone permission was denied. Please allow microphone access in your browser settings and try again.",
        );
      } else if (err instanceof DOMException && err.name === "NotFoundError") {
        setErrorMessage("No microphone was detected on this device.");
      } else {
        setErrorMessage(
          err instanceof Error
            ? err.message
            : "Could not start the voice call. Please try again.",
        );
      }
    }
  };

  const endCall = () => {
    cleanupResources(true);
  };

  const isCallInProgress =
    callState === "CONNECTING…" ||
    callState === "LISTENING" ||
    callState === "SPEAKING";

  return (
    <div className="flex min-h-[100dvh] flex-col justify-between bg-[#F7F5F2] px-6 py-10 text-[#111111] sm:py-14">
      <div aria-hidden="true" className="h-4" />

      <main className="mx-auto flex w-full max-w-lg flex-col items-center text-center">
        {/* Small caps kicker */}
        <p className="text-[11px] font-normal uppercase tracking-[0.28em] text-[#111111]/75">
          PRESS OFFICE
        </p>

        {/* Big serif title */}
        <h1 className="font-editorial mt-5 text-[clamp(2.75rem,8vw,4.75rem)] leading-[0.98] font-normal tracking-tight text-[#111111] text-balance">
          JULES BEAUME
        </h1>

        {/* Editorial subtitle */}
        <p className="mt-4 text-xs font-light tracking-[0.06em] text-[#111111]/70 sm:text-sm">
          Art direction · Brand strategy · Fashion &amp; Luxury
        </p>

        {/* Subtle monochrome animation */}
        <div className="mt-8 w-full">
          <MonochromeVoiceIndicator
            callState={callState}
            outputAnalyser={playerRef.current?.getAnalyser() ?? null}
            micAnalyser={micAnalyserRef.current}
          />
        </div>

        {/* Live Call State Label */}
        {callState !== "idle" && (
          <p
            aria-live="polite"
            className="mb-6 text-[11px] font-normal uppercase tracking-[0.24em] text-[#111111]/80"
          >
            {callState}
          </p>
        )}

        {/* Single Call Button or End Call Button */}
        <div className="mt-2 flex flex-col items-center gap-4">
          {!isCallInProgress ? (
            <button
              type="button"
              onClick={() => void startCall()}
              className="min-h-[46px] rounded-full border border-[#111111] bg-transparent px-8 py-3 text-[11px] font-normal uppercase tracking-[0.22em] text-[#111111] transition-colors duration-200 hover:bg-[#111111] hover:text-[#F7F5F2] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#111111] whitespace-nowrap cursor-pointer"
            >
              TALK TO JULES AI
            </button>
          ) : (
            <button
              type="button"
              onClick={endCall}
              className="min-h-[46px] rounded-full border border-[#111111] bg-[#111111] px-8 py-3 text-[11px] font-normal uppercase tracking-[0.22em] text-[#F7F5F2] transition-colors duration-200 hover:bg-transparent hover:text-[#111111] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#111111] whitespace-nowrap cursor-pointer"
            >
              END CALL
            </button>
          )}
        </div>

        {/* Quiet Live Spoken Caption (when active) */}
        {liveCaption && isCallInProgress && (
          <p className="mt-8 max-w-md text-xs font-light leading-relaxed text-[#111111]/65">
            {liveCaption}
          </p>
        )}

        {/* Discreet LinkedIn invitation when call ends */}
        {callState === "CALL ENDED" && !errorMessage && (
          <p className="mt-7 text-xs font-light text-[#111111]/70">
            Continue the conversation with{" "}
            <a
              href={LINKEDIN_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="underline underline-offset-4 transition-opacity hover:opacity-65"
            >
              Jules Beaume on LinkedIn
            </a>
            .
          </p>
        )}

        {/* Short readable error message */}
        {errorMessage && (
          <p
            role="alert"
            className="mt-7 max-w-sm text-xs font-light leading-relaxed text-[#111111]/85 underline decoration-[#111111]/30 underline-offset-4"
          >
            {errorMessage}
          </p>
        )}
      </main>

      {/* Footer in tiny caps */}
      <footer className="mx-auto flex w-full max-w-lg flex-wrap items-center justify-center gap-x-6 gap-y-2 pt-10 text-[10px] font-normal uppercase tracking-[0.24em] text-[#111111]/60">
        <span>ÉPISODE. — PARIS / NEW YORK</span>
        <a
          href={LINKEDIN_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="transition-colors hover:text-[#111111] hover:underline underline-offset-4"
        >
          LINKEDIN
        </a>
      </footer>
    </div>
  );
}
