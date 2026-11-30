import { EPISODE_URL, type Copy } from "../content";
import { Section } from "./Section";

export function About({ copy }: { copy: Copy["about"] }) {
  return (
    <Section id="about" index="02" title={copy.title}>
      <p className="font-editorial mx-auto max-w-3xl text-center text-[clamp(1.35rem,2.6vw,1.9rem)] leading-snug font-normal text-ink/90">
        {copy.intro}
      </p>
      <dl className="mx-auto mt-16 grid max-w-4xl gap-x-12 sm:mt-20 sm:grid-cols-2">
        {copy.facts.map((fact) => (
          <div key={fact.label} className="border-t border-ink/15 py-6">
            <dt className="label text-ink/50">{fact.label}</dt>
            <dd className="mt-2.5 text-[15px] leading-relaxed font-light">{fact.value}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-14 text-center">
        <a href={EPISODE_URL} target="_blank" rel="noopener noreferrer" className="pill">
          {copy.episodeLink}
        </a>
      </p>
    </Section>
  );
}
