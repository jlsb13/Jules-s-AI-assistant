import { EPISODE_URL, type Copy } from "../content";

export function About({ t }: { t: Copy }) {
  return (
    <section id="about" className="border-t border-ink/10 px-4 py-24 sm:px-8 sm:py-32">
      <div className="mx-auto max-w-5xl">
        <h2 className="text-center text-[clamp(2.25rem,6vw,3.5rem)] leading-none font-normal">
          {t.about.title}
        </h2>
        <p className="font-editorial mx-auto mt-10 max-w-2xl text-center text-xl leading-snug sm:text-2xl">
          {t.about.intro}
        </p>

        <dl className="mt-16 grid gap-x-12 border-t border-ink/15 sm:grid-cols-2">
          {t.about.facts.map((fact) => (
            <div key={fact.label} className="border-b border-ink/15 py-6">
              <dt className="caps opacity-50">{fact.label}</dt>
              <dd className="mt-2 text-[15px] leading-relaxed font-light">{fact.value}</dd>
            </div>
          ))}
        </dl>

        <div className="mt-12 text-center">
          <a href={EPISODE_URL} target="_blank" rel="noopener noreferrer" className="btn-line">
            {t.about.episodeLink}
          </a>
        </div>
      </div>
    </section>
  );
}
