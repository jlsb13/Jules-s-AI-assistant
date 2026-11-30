import { useCallback, useEffect, useRef, useState } from "react";
import { PORTFOLIO, PORTFOLIO_PDF, type Copy, type Lang } from "../content";

type Props = { t: Copy; lang: Lang };

export function Portfolio({ t, lang }: Props) {
  const [open, setOpen] = useState<number | null>(null);

  return (
    <section id="portfolio" className="border-t border-ink/10 px-4 py-24 sm:px-8 sm:py-32">
      <div className="mx-auto max-w-6xl">
        <h2 className="text-center text-[clamp(2.25rem,6vw,3.5rem)] leading-none font-normal">
          {t.portfolio.title}
        </h2>

        <div className="mt-14 columns-2 gap-4 sm:gap-8 lg:columns-3 lg:gap-10">
          {PORTFOLIO.map((img, i) => (
            <button
              key={img.src}
              type="button"
              onClick={() => setOpen(i)}
              className="group mb-4 block w-full cursor-zoom-in break-inside-avoid sm:mb-8 lg:mb-10"
            >
              <img
                src={`/portfolio/${img.src}`}
                alt={img.alt[lang]}
                width={img.width}
                height={img.height}
                loading="lazy"
                decoding="async"
                className="h-auto w-full bg-ink/5 transition-opacity duration-300 group-hover:opacity-85"
              />
            </button>
          ))}
        </div>

        <div className="mt-12 text-center">
          <a href={PORTFOLIO_PDF} target="_blank" rel="noopener" className="btn-line">
            {t.portfolio.pdf}
          </a>
        </div>
      </div>

      {open !== null && (
        <Lightbox t={t} lang={lang} index={open} onIndex={setOpen} onClose={() => setOpen(null)} />
      )}
    </section>
  );
}

function Lightbox({
  t,
  lang,
  index,
  onIndex,
  onClose,
}: {
  t: Copy;
  lang: Lang;
  index: number;
  onIndex: (i: number) => void;
  onClose: () => void;
}) {
  const count = PORTFOLIO.length;
  const img = PORTFOLIO[index];
  const touchX = useRef<number | null>(null);
  const closeRef = useRef<HTMLButtonElement | null>(null);

  const prev = useCallback(() => onIndex((index - 1 + count) % count), [index, count, onIndex]);
  const next = useCallback(() => onIndex((index + 1) % count), [index, count, onIndex]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      else if (e.key === "ArrowLeft") prev();
      else if (e.key === "ArrowRight") next();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose, prev, next]);

  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    return () => {
      document.body.style.overflow = overflow;
      previous?.focus?.({ preventScroll: true });
    };
  }, []);

  const arrow = "absolute top-1/2 -translate-y-1/2 cursor-pointer p-4 text-paper/70 transition-colors hover:text-paper";

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={img.alt[lang]}
      className="animate-fade fixed inset-0 z-50 flex items-center justify-center bg-black"
      onClick={onClose}
      onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        if (touchX.current === null) return;
        const dx = e.changedTouches[0].clientX - touchX.current;
        touchX.current = null;
        if (Math.abs(dx) > 50) (dx > 0 ? prev : next)();
      }}
    >
      <img
        key={img.src}
        src={`/portfolio/${img.src}`}
        alt={img.alt[lang]}
        className="animate-fade max-h-[86svh] max-w-[calc(100vw-2rem)] object-contain sm:max-w-[calc(100vw-10rem)]"
        onClick={(e) => e.stopPropagation()}
      />

      <button
        ref={closeRef}
        type="button"
        onClick={onClose}
        className="caps absolute top-4 right-4 cursor-pointer p-3 text-paper/80 hover:text-paper"
      >
        {t.portfolio.close}
      </button>

      <p className="caps absolute bottom-5 left-1/2 -translate-x-1/2 text-paper/50">
        {index + 1} / {count}
      </p>

      <button
        type="button"
        aria-label={t.portfolio.prev}
        className={`${arrow} left-1 sm:left-4`}
        onClick={(e) => {
          e.stopPropagation();
          prev();
        }}
      >
        <svg width="22" height="22" viewBox="0 0 22 22" fill="none" stroke="currentColor" strokeWidth="1" aria-hidden="true">
          <path d="M14 3 6 11l8 8" />
        </svg>
      </button>
      <button
        type="button"
        aria-label={t.portfolio.next}
        className={`${arrow} right-1 sm:right-4`}
        onClick={(e) => {
          e.stopPropagation();
          next();
        }}
      >
        <svg width="22" height="22" viewBox="0 0 22 22" fill="none" stroke="currentColor" strokeWidth="1" aria-hidden="true">
          <path d="m8 3 8 8-8 8" />
        </svg>
      </button>
    </div>
  );
}
