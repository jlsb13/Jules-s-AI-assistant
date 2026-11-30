import type { ReactNode } from "react";

export function Section({
  id,
  index,
  title,
  children,
}: {
  id: string;
  index: string;
  title: string;
  children: ReactNode;
}) {
  return (
    <section id={id} className="scroll-mt-16 border-t border-ink/10 px-6 py-24 sm:py-32">
      <div className="mx-auto max-w-6xl">
        <header className="mb-14 text-center sm:mb-20">
          <p className="label text-ink/45">{index}</p>
          <h2 className="font-editorial mt-4 text-[clamp(2.25rem,6vw,4rem)] leading-none font-normal">
            {title}
          </h2>
        </header>
        {children}
      </div>
    </section>
  );
}
