import { CV_PDF, type Copy } from "../content";

export function Cv({ t }: { t: Copy }) {
  const { cv } = t;

  return (
    <section id="cv" className="border-t border-ink/10 px-4 py-24 sm:px-8 sm:py-32">
      <div className="mx-auto max-w-5xl">
        <h2 className="text-center text-[clamp(2.25rem,6vw,3.5rem)] leading-none font-normal">
          {cv.title}
        </h2>

        <div className="mt-16 grid gap-14 md:grid-cols-[1.4fr_1fr] md:gap-20">
          <div className="space-y-14">
            <Block title={cv.experience}>
              <Entries items={cv.experienceItems} />
            </Block>
            <Block title={cv.education}>
              <Entries items={cv.educationItems} />
            </Block>
          </div>
          <div className="space-y-14">
            <Block title={cv.skills}>
              <List items={cv.skillItems} />
            </Block>
            <Block title={cv.languages}>
              <List items={cv.languageItems} />
            </Block>
            <Block title={cv.interests}>
              <List items={cv.interestItems} />
            </Block>
          </div>
        </div>

        <div className="mt-16 text-center">
          <a href={CV_PDF} download="Jules_Beaume_CV.pdf" className="btn-line">
            {cv.download}
          </a>
        </div>
      </div>
    </section>
  );
}

function Block({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h3 className="caps border-b border-ink/80 pb-3 font-sans opacity-80">{title}</h3>
      {children}
    </div>
  );
}

function Entries({ items }: { items: Copy["cv"]["experienceItems"] }) {
  return (
    <ul>
      {items.map((item) => (
        <li key={item.title} className="border-b border-ink/12 py-5">
          <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between sm:gap-6">
            <p className="font-editorial text-xl leading-snug">{item.title}</p>
            <p className="caps shrink-0 opacity-50">{item.meta}</p>
          </div>
          {item.detail && <p className="mt-2 text-sm leading-relaxed font-light opacity-80">{item.detail}</p>}
        </li>
      ))}
    </ul>
  );
}

function List({ items }: { items: string[] }) {
  return (
    <ul>
      {items.map((item) => (
        <li key={item} className="border-b border-ink/12 py-3.5 text-sm font-light">
          {item}
        </li>
      ))}
    </ul>
  );
}
