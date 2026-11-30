import { CV_PDF, type Copy } from "../content";
import { Section } from "./Section";

type Item = { title: string; place: string; date: string; detail?: string };

function Timeline({ title, items }: { title: string; items: Item[] }) {
  return (
    <div>
      <h3 className="label mb-6 text-ink/50">{title}</h3>
      <ul>
        {items.map((item) => (
          <li key={item.title} className="border-t border-ink/15 py-5">
            <div className="flex items-baseline justify-between gap-4">
              <p className="font-editorial text-xl leading-tight">{item.title}</p>
              {item.date && <p className="label shrink-0 text-ink/50">{item.date}</p>}
            </div>
            <p className="mt-1 text-[13px] font-light text-ink/60">{item.place}</p>
            {item.detail && <p className="mt-2 text-[14px] leading-relaxed font-light">{item.detail}</p>}
          </li>
        ))}
      </ul>
    </div>
  );
}

function List({ title, items }: { title: string; items: string[] }) {
  return (
    <div>
      <h3 className="label mb-4 text-ink/50">{title}</h3>
      <ul className="space-y-2 text-[14px] font-light">
        {items.map((s) => (
          <li key={s}>{s}</li>
        ))}
      </ul>
    </div>
  );
}

export function Cv({ copy }: { copy: Copy["cv"] }) {
  return (
    <Section id="cv" index="04" title={copy.title}>
      <p className="mx-auto max-w-2xl text-center text-[15px] leading-relaxed font-light text-ink/80">
        {copy.summary}
      </p>
      <div className="mt-16 grid gap-14 lg:grid-cols-2 lg:gap-20">
        <Timeline title={copy.experienceTitle} items={copy.experience} />
        <div className="space-y-14">
          <Timeline title={copy.educationTitle} items={copy.education} />
          <div className="grid gap-10 border-t border-ink/15 pt-8 sm:grid-cols-3">
            <List title={copy.skillsTitle} items={copy.skills} />
            <List title={copy.languagesTitle} items={copy.languages} />
            <List title={copy.interestsTitle} items={copy.interests} />
          </div>
        </div>
      </div>
      <p className="mt-16 text-center">
        <a href={CV_PDF} download className="pill pill-solid">
          {copy.download}
        </a>
      </p>
    </Section>
  );
}
