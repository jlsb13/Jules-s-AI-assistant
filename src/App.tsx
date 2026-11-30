import { useEffect, useState } from "react";
import { About } from "./components/About";
import { Chat } from "./components/Chat";
import { Cv } from "./components/Cv";
import { Hero } from "./components/Hero";
import { Portfolio } from "./components/Portfolio";
import { EMAIL, LINKEDIN_URL, T, type Lang } from "./content";

const STORAGE_KEY = "jule-lang";

function initialLang(): Lang {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === "fr" || saved === "en") return saved;
  } catch {
    // storage unavailable
  }
  return navigator.language?.toLowerCase().startsWith("fr") ? "fr" : "en";
}

function LangToggle({ lang, setLang }: { lang: Lang; setLang: (l: Lang) => void }) {
  return (
    <div className="label flex items-center gap-2" role="group" aria-label="Language">
      {(["fr", "en"] as const).map((l, i) => (
        <span key={l} className="flex items-center gap-2">
          {i > 0 && <span className="text-ink/30">|</span>}
          <button
            type="button"
            onClick={() => setLang(l)}
            aria-pressed={lang === l}
            className={lang === l ? "text-ink" : "text-ink/40 transition-colors hover:text-ink"}
          >
            {l.toUpperCase()}
          </button>
        </span>
      ))}
    </div>
  );
}

export default function App() {
  const [lang, setLangState] = useState<Lang>(initialLang);
  const [menuOpen, setMenuOpen] = useState(false);
  const copy = T[lang];

  const setLang = (l: Lang) => {
    setLangState(l);
    try {
      localStorage.setItem(STORAGE_KEY, l);
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const links = [
    ["agent", copy.nav.agent],
    ["chat", copy.nav.chat],
    ["about", copy.nav.about],
    ["portfolio", copy.nav.portfolio],
    ["cv", copy.nav.cv],
  ] as const;

  return (
    <>
      <header className="fixed inset-x-0 top-0 z-40 border-b border-ink/10 bg-paper/90 backdrop-blur-sm">
        <nav className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-6 px-6">
          <a href="#agent" className="font-editorial text-lg tracking-[0.04em]">
            JULES BEAUME
          </a>
          <ul className="label hidden items-center gap-7 md:flex">
            {links.map(([id, label]) => (
              <li key={id}>
                <a href={`#${id}`} className="text-ink/60 transition-colors hover:text-ink">
                  {label}
                </a>
              </li>
            ))}
          </ul>
          <div className="flex items-center gap-5">
            <LangToggle lang={lang} setLang={setLang} />
            <button
              type="button"
              className="label md:hidden"
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((o) => !o)}
            >
              {menuOpen ? "×" : "Menu"}
            </button>
          </div>
        </nav>
        {menuOpen && (
          <ul className="label flex flex-col border-t border-ink/10 px-6 py-2 md:hidden">
            {links.map(([id, label]) => (
              <li key={id}>
                <a href={`#${id}`} onClick={() => setMenuOpen(false)} className="block py-3">
                  {label}
                </a>
              </li>
            ))}
          </ul>
        )}
      </header>

      <main>
        <Hero lang={lang} copy={copy.hero} />
        <Chat key={lang} lang={lang} copy={copy.chat} />
        <About copy={copy.about} />
        <Portfolio lang={lang} copy={copy.portfolio} />
        <Cv copy={copy.cv} />
      </main>

      <footer className="label flex flex-wrap items-center justify-center gap-x-8 gap-y-3 border-t border-ink/10 px-6 py-12 text-[10px] text-ink/55">
        <span>{copy.footer.tagline}</span>
        <a href={LINKEDIN_URL} target="_blank" rel="noopener noreferrer" className="hover:text-ink">
          LinkedIn
        </a>
        <a href={`mailto:${EMAIL}`} className="hover:text-ink">
          {EMAIL}
        </a>
      </footer>
    </>
  );
}
