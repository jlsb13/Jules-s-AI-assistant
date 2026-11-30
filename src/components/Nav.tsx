import type { Copy, Lang } from "../content";

type Props = { t: Copy; lang: Lang; onLangChange: (lang: Lang) => void };

export function Nav({ t, lang, onLangChange }: Props) {
  const links: [string, string][] = [
    ["#agent", t.nav.agent],
    ["#chat", t.nav.chat],
    ["#about", t.nav.about],
    ["#portfolio", t.nav.portfolio],
    ["#cv", t.nav.cv],
  ];

  const toggle = (
    <div className="caps flex items-center gap-2" role="group" aria-label="Language">
      {(["fr", "en"] as Lang[]).map((code, i) => (
        <span key={code} className="flex items-center gap-2">
          {i > 0 && <span aria-hidden="true" className="opacity-30">|</span>}
          <button
            type="button"
            onClick={() => onLangChange(code)}
            aria-pressed={lang === code}
            className={`cursor-pointer py-2 transition-opacity ${
              lang === code ? "opacity-100" : "opacity-40 hover:opacity-80"
            }`}
          >
            {code.toUpperCase()}
          </button>
        </span>
      ))}
    </div>
  );

  return (
    <header className="fixed inset-x-0 top-0 z-40 border-b border-ink/10 bg-paper/90 backdrop-blur-sm">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4 sm:px-8">
        <a href="#agent" className="caps whitespace-nowrap tracking-[0.3em]">
          Jules Beaume
        </a>
        <nav className="hidden md:block" aria-label="Sections">
          <ul className="caps flex items-center gap-7">
            {links.map(([href, label]) => (
              <li key={href}>
                <a href={href} className="opacity-60 transition-opacity hover:opacity-100">
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        {toggle}
      </div>
      <nav className="no-scrollbar overflow-x-auto md:hidden" aria-label="Sections">
        <ul className="caps mx-auto flex w-max items-center gap-5 px-4 pb-2.5 text-[9.5px]">
          {links.map(([href, label]) => (
            <li key={href} className="shrink-0">
              <a href={href} className="opacity-60 transition-opacity hover:opacity-100">
                {label}
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
