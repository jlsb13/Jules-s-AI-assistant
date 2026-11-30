import { useCallback, useEffect, useState } from "react";
import { PORTFOLIO, PORTFOLIO_PDF, type Copy, type Lang } from "../content";
import { Section } from "./Section";

export function Portfolio({ lang, copy }: { lang: Lang; copy: Copy["portfolio"] }) {
  const [open, setOpen] = useState<number | null>(null);
  const count = PORTFOLIO.length;

  const close = useCallback(() => setOpen(null), []);
  const step = useCallback(
    (delta: number) => setOpen((i) => (i === null ? i : (i + delta + count) % count)),
    [count],
  );

  useEffect(() => {
    if (open === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key === "ArrowRight") step(1);
      if (e.key === "ArrowLeft") step(-1);
    };
    document.addEventListener("keydown", onKey);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = overflow;
    };
  }, [open, close, step]);

  return (
    <Section id="portfolio" index="03" title={copy.title}>
      <div className="columns-1 gap-5 sm:columns-2 lg:columns-3 [&>*]:mb-5">
        {PORTFOLIO.map((item, i) => (
          <button
            key={item.src}
            type="button"
            onClick={() => setOpen(i)}
            className="group block w-full break-inside-avoid overflow-hidden"
          >
            <img
              src={item.src}
              alt={item.alt[lang]}
              loading="lazy"
              decoding="async"
              className="w-full transition-opacity duration-300 group-hover:opacity-85"
            />
          </button>
        ))}
      </div>
      <p className="mt-14 text-center">
        <a href={PORTFOLIO_PDF} target="_blank" rel="noopener noreferrer" className="pill">
          {copy.pdf}
        </a>
      </p>

      {open !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={PORTFOLIO[open].alt[lang]}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0b0b0b] text-[#f7f5f2]"
          onClick={close}
        >
          <img
            src={PORTFOLIO[open].src}
            alt={PORTFOLIO[open].alt[lang]}
            className="max-h-[86svh] max-w-[92vw] object-contain"
            onClick={(e) => e.stopPropagation()}
          />
          <button type="button" onClick={close} className="label absolute top-5 right-5 p-2">
            {copy.close}
          </button>
          <button
            type="button"
            aria-label={copy.prev}
            onClick={(e) => {
              e.stopPropagation();
              step(-1);
            }}
            className="absolute left-2 p-4 text-2xl font-light sm:left-6"
          >
            ←
          </button>
          <button
            type="button"
            aria-label={copy.next}
            onClick={(e) => {
              e.stopPropagation();
              step(1);
            }}
            className="absolute right-2 p-4 text-2xl font-light sm:right-6"
          >
            →
          </button>
          <p className="label absolute bottom-6 text-[#f7f5f2]/60">
            {open + 1} / {count}
          </p>
        </div>
      )}
    </Section>
  );
}
