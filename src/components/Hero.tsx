import { LINKEDIN_URL, type Copy, type Lang } from "../content";
import { useVoiceCall } from "../hooks/useVoiceCall";
import { MonochromeVoiceIndicator } from "./MonochromeVoiceIndicator";

type Props = { t: Copy; lang: Lang };

export function Hero({ t, lang }: Props) {
  const call = useVoiceCall(lang);
  const inProgress =
    call.callState === "connecting" ||
    call.callState === "listening" ||
    call.callState === "speaking";

  return (
    <section
      id="agent"
      className="relative flex min-h-[100svh] flex-col items-center justify-center px-4 pt-28 pb-24 text-center md:pt-20"
    >
      <p className="caps opacity-75">{t.hero.kicker}</p>
      <h1 className="mt-5 text-[clamp(3rem,11vw,6.5rem)] leading-[0.95] font-normal tracking-tight">
        JULES BEAUME
      </h1>
      <p className="mt-5 max-w-xs text-balance text-xs font-light tracking-[0.06em] opacity-70 sm:max-w-none sm:text-sm">
        {t.hero.subtitle}
      </p>

      <div className="mt-8 w-full">
        <MonochromeVoiceIndicator
          callState={call.callState}
          outputAnalyser={call.outputAnalyser}
          micAnalyser={call.micAnalyser}
        />
      </div>

      <p aria-live="polite" className="caps mb-6 h-4 opacity-80">
        {call.callState !== "idle" ? t.hero.states[call.callState] : ""}
      </p>

      {inProgress ? (
        <button type="button" onClick={call.end} className="btn-line is-filled">
          {t.hero.end}
        </button>
      ) : (
        <button type="button" onClick={() => void call.start()} className="btn-line">
          {t.hero.talk}
        </button>
      )}

      {call.caption && inProgress && (
        <p className="mt-8 max-w-md text-xs leading-relaxed font-light opacity-65">{call.caption}</p>
      )}

      {call.callState === "ended" && !call.error && (
        <p className="mt-7 text-xs font-light opacity-70">
          {t.hero.linkedinInvite[0]}
          <a
            href={LINKEDIN_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="underline underline-offset-4 hover:opacity-65"
          >
            {t.hero.linkedinInvite[1]}
          </a>
          {t.hero.linkedinInvite[2]}
        </p>
      )}

      {call.error && (
        <p role="alert" className="mt-7 max-w-sm text-xs leading-relaxed font-light opacity-85">
          {t.hero.errors[call.error]}
        </p>
      )}

      <a
        href="#chat"
        aria-label={t.hero.scroll}
        className="absolute bottom-6 left-1/2 -translate-x-1/2 p-3 opacity-60 transition-opacity hover:opacity-100"
      >
        <svg
          className="animate-nudge"
          width="14"
          height="22"
          viewBox="0 0 14 22"
          fill="none"
          stroke="currentColor"
          strokeWidth="1"
          aria-hidden="true"
        >
          <path d="M7 1v19M1 14l6 6 6-6" />
        </svg>
      </a>
    </section>
  );
}
