import { CONTACT_EMAIL, LINKEDIN_URL, type Copy } from "../content";

export function Footer({ t }: { t: Copy }) {
  return (
    <footer className="border-t border-ink/10 px-4 py-10">
      <div className="caps mx-auto flex max-w-6xl flex-col items-center justify-center gap-x-8 gap-y-3 text-[9.5px] opacity-60 sm:flex-row">
        <span>ÉPISODE. — Paris / New York</span>
        <a href={LINKEDIN_URL} target="_blank" rel="noopener noreferrer" className="hover:underline underline-offset-4">
          {t.footer.linkedin}
        </a>
        <a href={`mailto:${CONTACT_EMAIL}`} className="hover:underline underline-offset-4">
          {CONTACT_EMAIL}
        </a>
      </div>
    </footer>
  );
}
