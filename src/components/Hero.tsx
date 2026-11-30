import { LINKEDIN_URL, type Copy, type Lang } from "../content";
import { useVoiceCall } from "../hooks/useVoiceCall";
import { MonochromeVoiceIndicator } from "./MonochromeVoiceIndicator";

export function Hero({ lang, copy }: { lang: Lang; copy: Copy["hero"] }) {
  const { state, error, caption, start, end, analysers } = useVoiceCall(lang, copy);
  const inCall = state === "connecting" || state === "listening" || state === "speaking";

  return (
    <section
      id="agent"
      className="relative flex min-h-[100svh] flex-col items-center justify-center px-6 pt-24 pb-20 text-center"
    >
      <p className="label">{copy.kicker}</p>
      <h1 className="font-editorial mt-6 text-[clamp(3rem,11vw,7.5rem)] leading-[0.92] font-normal tracking-[-0.01em] text-balance">
        JULES BEAUME
      </h1>
      <p className="mt-5 text-[13px] font-light tracking-[0.06em] text-ink/70 sm:text-sm">
        {copy.subtitle}
      </p>

      <div className="mt-10 w-full">
        <MonochromeVoiceIndicator
          callState={state}
          outputAnalyser={analysers.output}
          micAnalyser={analysers.mic}
        />
      </div>

      <p aria-live="polite" className="label mb-6 h-4 text-ink/60">
        {copy.states[state]}
      </p>

      {inCall ? (
        <button type="button" onClick={end} className="pill pill-solid">
          {copy.end}
        </button>
      ) : (
        <button type="button" onClick={() => void start()} className="pill">
          {copy.talk}
        </button>
      )}

      {!inCall && state !== "ended" && (
        <p className="mt-6 max-w-xs text-xs font-light leading-relaxed text-ink/55">{copy.intro}</p>
      )}

      {caption && inCall && (
        <p className="mt-8 max-w-md text-[13px] font-light leading-relaxed text-ink/65">{caption}</p>
      )}

      {error && (
        <p role="alert" className="mt-7 max-w-sm text-xs font-normal leading-relaxed text-ink/85">
          {error}
        </p>
      )}

      {state === "ended" && !error && (
        <p className="mt-7 text-xs font-light text-ink/70">
          {copy.continueOn}{" "}
          <a href={LINKEDIN_URL} target="_blank" rel="noopener noreferrer" className="link">
            {copy.linkedinLabel}
          </a>
          .
        </p>
      )}

      <a
        href="#chat"
        className="label absolute bottom-8 left-1/2 flex -translate-x-1/2 flex-col items-center gap-3 text-ink/45 transition-colors hover:text-ink"
      >
        {copy.scroll}
        <span aria-hidden="true" className="block h-8 w-px bg-current" />
      </a>
    </section>
  );
}
