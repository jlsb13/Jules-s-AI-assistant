// All site copy, in French and English. Edit texts here.
export type Lang = "fr" | "en";

export const AGENT_NAME = "JUL-E";

// TODO(jules): replace with your exact LinkedIn profile URL (e.g. https://www.linkedin.com/in/...).
export const LINKEDIN_URL =
  "https://www.linkedin.com/search/results/all/?keywords=Jules%20Beaume";
export const EMAIL = "jules.beaume@gmail.com";
export const EPISODE_URL = "https://episodeshop.com";
export const PROVENCOM_URL = "https://provencom.fr";

export const CV_PDF = "/cv/Jules_Beaume_CV.pdf";
export const PORTFOLIO_PDF = "/portfolio/Jules_Beaume_Portfolio.pdf";

/**
 * Portfolio grid. To add an image: drop the file in /public/portfolio/
 * and add a line here. Portrait and landscape images can be mixed (masonry).
 */
export const PORTFOLIO: { src: string; alt: Record<Lang, string> }[] = [
  { src: "/portfolio/page-01.jpg", alt: { fr: "Portfolio, couverture", en: "Portfolio, cover" } },
  { src: "/portfolio/shot-02.jpg", alt: { fr: "ÉPISODE., t-shirt porté", en: "ÉPISODE., t-shirt worn" } },
  { src: "/portfolio/page-02.jpg", alt: { fr: "À propos", en: "About" } },
  { src: "/portfolio/page-03.jpg", alt: { fr: "Parcours", en: "Background" } },
  { src: "/portfolio/shot-01.jpg", alt: { fr: "Atelier Mirabeau, starter pack", en: "Atelier Mirabeau, starter pack" } },
  { src: "/portfolio/page-04.jpg", alt: { fr: "Portraits", en: "Portraits" } },
  { src: "/portfolio/page-05.jpg", alt: { fr: "Compétences", en: "Skills" } },
  { src: "/portfolio/page-06.jpg", alt: { fr: "Expériences", en: "Experience" } },
  { src: "/portfolio/shot-03.jpg", alt: { fr: "Provencom, campagne vin", en: "Provencom, wine campaign" } },
  { src: "/portfolio/page-07.jpg", alt: { fr: "Inspirations", en: "Inspirations" } },
  { src: "/portfolio/page-08.jpg", alt: { fr: "Ils m'ont fait confiance", en: "Clients" } },
  { src: "/portfolio/page-09.jpg", alt: { fr: "Réalisations", en: "Projects" } },
  { src: "/portfolio/page-10.jpg", alt: { fr: "Atelier Mirabeau", en: "Atelier Mirabeau" } },
  { src: "/portfolio/page-11.jpg", alt: { fr: "Provencom", en: "Provencom" } },
  { src: "/portfolio/page-12.jpg", alt: { fr: "Contact", en: "Contact" } },
];

type CvItem = { title: string; place: string; date: string; detail?: string };

export const T = {
  en: {
    nav: { agent: "Agent", chat: "Chat", about: "About", portfolio: "Portfolio", cv: "CV" },
    hero: {
      kicker: "Press Office",
      subtitle: "Art direction · Brand strategy · Fashion & Luxury",
      talk: `Talk to ${AGENT_NAME}`,
      end: "End call",
      intro: `${AGENT_NAME} is Jules' press attaché. Ask him anything, out loud.`,
      scroll: "Scroll",
      states: {
        idle: "",
        connecting: "Connecting…",
        listening: "Listening",
        speaking: "Speaking",
        ended: "Call ended",
      },
      continueOn: "Continue the conversation with",
      linkedinLabel: "Jules Beaume on LinkedIn",
      errors: {
        micDenied:
          "Microphone access was denied. Allow it in your browser settings, then try again.",
        micMissing: "No microphone was found on this device.",
        micUnsupported:
          "This browser cannot use the microphone here. Open the site in Safari or Chrome over HTTPS.",
        token: "The voice service could not start",
        closed: "The voice connection was closed",
        generic: "The call could not start. Please try again.",
      },
    },
    chat: {
      title: "Or write to him",
      placeholder: "Ask a question about Jules…",
      send: "Send",
      thinking: `${AGENT_NAME} is writing…`,
      you: "You",
      error: "The message could not be sent",
      chips: ["Who is Jules?", "What is ÉPISODE.?", "Why fashion and luxury?"],
    },
    about: {
      title: "About",
      intro:
        "Jules Beaume is a 22-year-old French communicator and entrepreneur, raised between Aix-en-Provence and Marseille and now based in Paris. Founder of the clothing brand ÉPISODE. and of the agency Provencom, he builds brands the way one writes a story: with aesthetics, culture and intent.",
      facts: [
        { label: "Based in", value: "Paris → New York (Jan–Sep 2027)" },
        {
          label: "Education",
          value: "EFAP × NYIT double degree · BUT in business management, IUT Aix-Marseille",
        },
        {
          label: "Founder",
          value:
            "ÉPISODE. (episodeshop.com). First drop: 50 numbered and signed pieces, also sold by a retailer in Aix-en-Provence · Provencom, communication agency",
        },
        {
          label: "Experience",
          value: "Maison Zilli (lookbook of a new collection) · Barnes Miami (communication) · Atelier Mirabeau",
        },
        { label: "Also", value: "3 years as a summer camp leader and board-sports coach for kids" },
        { label: "Interests", value: "Music, sport, competitive freestyle scooter, 4L Trophy 2026" },
        { label: "Ambition", value: "Art direction & brand strategy in fashion and luxury" },
      ],
      episodeLink: "Visit episodeshop.com",
    },
    portfolio: {
      title: "Portfolio",
      pdf: "View full portfolio (PDF)",
      close: "Close",
      prev: "Previous",
      next: "Next",
    },
    cv: {
      title: "Curriculum Vitae",
      summary:
        "Master's student in Communication at EFAP and BUT GEA graduate, passionate about fashion, luxury and artificial intelligence. Curious and entrepreneurial, he loves building innovative projects that combine strategy, creativity and new technology.",
      download: "Download CV (PDF)",
      experienceTitle: "Experience",
      educationTitle: "Education",
      skillsTitle: "Skills",
      languagesTitle: "Languages",
      interestsTitle: "Interests",
      experience: [
        { title: "Founder — ÉPISODE.", place: "Clothing brand", date: "2025", detail: "Visual identity, collections, website, marketing strategy, digital campaigns." },
        { title: "Founder & director — Provencom", place: "Communication agency", date: "2024", detail: "Websites, branding, digital strategy and campaigns." },
        { title: "Intern — Maison Zilli", place: "Luxury menswear", date: "", detail: "Lookbook of a new collection, salesperson training." },
        { title: "Intern (3 months) — Barnes Miami", place: "Luxury real estate", date: "", detail: "Communication, newsletters, digital content, luxury marketing." },
        { title: "Intern (3 months) — Atelier Mirabeau", place: "Fashion brand", date: "", detail: "Community management, photo shoots, communication strategy." },
        { title: "Coach — Educ Sports 13", place: "Freestyle scooter, French Championship", date: "Since 2022" },
      ] as CvItem[],
      education: [
        { title: "Master in Communication & Influence Strategy", place: "EFAP × NYIT double degree", date: "2025 – ongoing" },
        { title: "BUT GEA (GEMA)", place: "IUT Aix-Marseille", date: "2025" },
        { title: "Inside LVMH — Creation & Branding", place: "LVMH", date: "2025" },
        { title: "Generative AI & prompt engineering", place: "Training", date: "" },
      ] as CvItem[],
      skills: [
        "Project & partnership management",
        "Newsletters, CMS",
        "Word, Excel, PowerPoint, Canva",
        "Design: Procreate, Adobe suite",
        "Social media, photo & video editing",
      ],
      languages: ["French (native)", "English (C1)"],
      interests: ["Freestyle scooter (competition, sponsored)", "4L Trophy 2026", "Fashion: creation & collecting"],
    },
    footer: { tagline: "ÉPISODE. — Paris / New York" },
  },
  fr: {
    nav: { agent: "Agent", chat: "Chat", about: "À propos", portfolio: "Portfolio", cv: "CV" },
    hero: {
      kicker: "Bureau de presse",
      subtitle: "Direction artistique · Stratégie de marque · Mode & Luxe",
      talk: `Parler à ${AGENT_NAME}`,
      end: "Raccrocher",
      intro: `${AGENT_NAME} est l'attaché de presse de Jules. Posez-lui vos questions, à voix haute.`,
      scroll: "Défiler",
      states: {
        idle: "",
        connecting: "Connexion…",
        listening: "À l'écoute",
        speaking: "Parle",
        ended: "Appel terminé",
      },
      continueOn: "Poursuivez la conversation avec",
      linkedinLabel: "Jules Beaume sur LinkedIn",
      errors: {
        micDenied:
          "L'accès au micro a été refusé. Autorisez-le dans les réglages du navigateur, puis réessayez.",
        micMissing: "Aucun micro n'a été détecté sur cet appareil.",
        micUnsupported:
          "Ce navigateur ne peut pas utiliser le micro ici. Ouvrez le site dans Safari ou Chrome (HTTPS).",
        token: "Le service vocal n'a pas pu démarrer",
        closed: "La connexion vocale a été coupée",
        generic: "L'appel n'a pas pu démarrer. Réessayez.",
      },
    },
    chat: {
      title: "Ou écrivez-lui",
      placeholder: "Posez une question sur Jules…",
      send: "Envoyer",
      thinking: `${AGENT_NAME} écrit…`,
      you: "Vous",
      error: "Le message n'a pas pu être envoyé",
      chips: ["Qui est Jules ?", "Qu'est-ce qu'ÉPISODE. ?", "Pourquoi la mode et le luxe ?"],
    },
    about: {
      title: "À propos",
      intro:
        "Jules Beaume, 22 ans, est un communicant et entrepreneur français, qui a grandi entre Aix-en-Provence et Marseille et vit aujourd'hui à Paris. Fondateur de la marque de vêtements ÉPISODE. et de l'agence Provencom, il construit les marques comme on écrit une histoire : avec esthétique, culture et intention.",
      facts: [
        { label: "Basé à", value: "Paris → New York (janv.–sept. 2027)" },
        {
          label: "Formation",
          value: "Double diplôme EFAP × NYIT · BUT GEA, IUT Aix-Marseille",
        },
        {
          label: "Fondateur",
          value:
            "ÉPISODE. (episodeshop.com). Premier drop : 50 pièces numérotées et signées, aussi vendues chez un revendeur à Aix-en-Provence · Provencom, agence de communication",
        },
        {
          label: "Expérience",
          value: "Maison Zilli (lookbook d'une nouvelle collection) · Barnes Miami (communication) · Atelier Mirabeau",
        },
        { label: "Aussi", value: "3 ans animateur en colonie et coach de sports de glisse pour enfants" },
        { label: "Passions", value: "Musique, sport, trottinette freestyle en compétition, 4L Trophy 2026" },
        { label: "Ambition", value: "Direction artistique et stratégie de marque dans la mode et le luxe" },
      ],
      episodeLink: "Découvrir episodeshop.com",
    },
    portfolio: {
      title: "Portfolio",
      pdf: "Voir le portfolio complet (PDF)",
      close: "Fermer",
      prev: "Précédent",
      next: "Suivant",
    },
    cv: {
      title: "Curriculum Vitae",
      summary:
        "Étudiant en Master Communication à l'EFAP et diplômé d'un BUT GEA (GEMA), passionné par la mode, le luxe et l'intelligence artificielle. Curieux et entrepreneur, il aime développer des projets innovants, alliant stratégie, créativité et nouvelles technologies.",
      download: "Télécharger le CV (PDF)",
      experienceTitle: "Expériences",
      educationTitle: "Formation",
      skillsTitle: "Compétences",
      languagesTitle: "Langues",
      interestsTitle: "Centres d'intérêt",
      experience: [
        { title: "Fondateur — ÉPISODE.", place: "Marque de vêtements", date: "2025", detail: "Identité visuelle, collections, site web, stratégie marketing, campagnes digitales." },
        { title: "Fondateur & directeur — Provencom", place: "Agence de communication", date: "2024", detail: "Sites web, branding, stratégie et campagnes digitales." },
        { title: "Stage — Maison Zilli", place: "Prêt-à-porter masculin de luxe", date: "", detail: "Book de la nouvelle collection, formation des vendeurs." },
        { title: "Stage (3 mois) — Barnes Miami", place: "Immobilier de luxe", date: "", detail: "Communication, newsletters, contenus digitaux, marketing du luxe." },
        { title: "Stage (3 mois) — Atelier Mirabeau", place: "Marque de mode", date: "", detail: "Community management, shootings, stratégie de communication." },
        { title: "Coach — Educ Sports 13", place: "Trottinette freestyle, Championnat de France", date: "Depuis 2022" },
      ] as CvItem[],
      education: [
        { title: "Master Communication & Stratégie d'influence", place: "Double diplôme EFAP × NYIT", date: "2025 – en cours" },
        { title: "BUT GEA (GEMA)", place: "IUT Aix-Marseille", date: "2025" },
        { title: "Inside LVMH — Creation & Branding", place: "LVMH", date: "2025" },
        { title: "IA générative & prompt engineering", place: "Formation", date: "" },
      ] as CvItem[],
      skills: [
        "Gestion de projets et partenariats",
        "Newsletters, CMS",
        "Word, Excel, PowerPoint, Canva",
        "Design : Procreate, Suite Adobe",
        "Réseaux sociaux, montage photo & vidéo",
      ],
      languages: ["Français (natif)", "Anglais (C1)"],
      interests: ["Trottinette freestyle (compétition, sponsorisé)", "4L Trophy 2026", "Mode : création et collection"],
    },
    footer: { tagline: "ÉPISODE. — Paris / New York" },
  },
};

export type Copy = (typeof T)["en"];
