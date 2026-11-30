import { useEffect, useRef } from "react";

export type CallState =
  | "idle"
  | "CONNECTING…"
  | "LISTENING"
  | "SPEAKING"
  | "CALL ENDED";

interface MonochromeVoiceIndicatorProps {
  callState: CallState;
  outputAnalyser: AnalyserNode | null;
  micAnalyser: AnalyserNode | null;
}

export function MonochromeVoiceIndicator({
  callState,
  outputAnalyser,
  micAnalyser,
}: MonochromeVoiceIndicatorProps) {
  const lineRef = useRef<HTMLDivElement | null>(null);
  const ringRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    if (
      prefersReducedMotion ||
      (callState !== "SPEAKING" && callState !== "LISTENING")
    ) {
      if (lineRef.current) {
        lineRef.current.style.transform = "scaleX(1)";
        lineRef.current.style.opacity = callState === "CONNECTING…" ? "0.45" : "0.25";
      }
      if (ringRef.current) {
        ringRef.current.style.transform = "scale(1)";
        ringRef.current.style.opacity = callState === "CONNECTING…" ? "0.35" : "0.18";
      }
      return;
    }

    const buffer = new Uint8Array(32);
    let rafId = 0;

    const tick = () => {
      const activeAnalyser =
        callState === "SPEAKING" ? outputAnalyser : micAnalyser;

      let avg = 0;
      if (activeAnalyser) {
        activeAnalyser.getByteFrequencyData(buffer);
        let sum = 0;
        for (let i = 0; i < buffer.length; i++) {
          sum += buffer[i];
        }
        avg = sum / buffer.length / 255;
      }

      if (lineRef.current) {
        const scaleX = 0.45 + Math.min(1, avg * 2.2) * 0.55;
        lineRef.current.style.transform = `scaleX(${scaleX.toFixed(3)})`;
        lineRef.current.style.opacity =
          callState === "SPEAKING" ? "0.9" : "0.55";
      }

      if (ringRef.current) {
        const scale = 1 + Math.min(0.45, avg * 1.15);
        ringRef.current.style.transform = `scale(${scale.toFixed(3)})`;
        ringRef.current.style.opacity =
          callState === "SPEAKING" ? "0.45" : "0.25";
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [callState, outputAnalyser, micAnalyser]);

  return (
    <div
      aria-hidden="true"
      className="flex flex-col items-center justify-center gap-5 py-6"
    >
      {/* Soft pulsing monochrome circle */}
      <div className="relative flex h-12 w-12 items-center justify-center">
        <div
          ref={ringRef}
          className={`absolute inset-0 rounded-full border border-[#111111] transition-opacity duration-200 ${
            callState === "SPEAKING" ? "animate-soft-pulse" : ""
          }`}
          style={{ opacity: 0.18 }}
        />
        <div
          className={`h-2 w-2 rounded-full bg-[#111111] transition-opacity duration-200 ${
            callState === "SPEAKING" || callState === "LISTENING"
              ? "opacity-90"
              : "opacity-30"
          }`}
        />
      </div>

      {/* Thin monochrome horizontal line */}
      <div className="w-36 overflow-hidden">
        <div
          ref={lineRef}
          className="h-[1px] w-full bg-[#111111] origin-center transition-opacity duration-200"
          style={{ opacity: 0.25 }}
        />
      </div>
    </div>
  );
}
