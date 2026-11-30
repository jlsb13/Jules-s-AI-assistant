import { useEffect, useState } from "react";
import { About } from "./components/About";
import { Chat } from "./components/Chat";
import { Cv } from "./components/Cv";
import { Footer } from "./components/Footer";
import { Hero } from "./components/Hero";
import { Nav } from "./components/Nav";
import { Portfolio } from "./components/Portfolio";
import { COPY, detectLang, type Lang } from "./content";

export default function App() {
  const [lang, setLang] = useState<Lang>(detectLang);
  const t = COPY[lang];

  useEffect(() => {
    document.documentElement.lang = lang;
    try {
      localStorage.setItem("lang", lang);
    } catch {
      // Storage unavailable
    }
  }, [lang]);

  return (
    <>
      <Nav t={t} lang={lang} onLangChange={setLang} />
      <main>
        <Hero t={t} lang={lang} />
        <Chat t={t} lang={lang} />
        <About t={t} />
        <Portfolio t={t} lang={lang} />
        <Cv t={t} />
      </main>
      <Footer t={t} />
    </>
  );
}
