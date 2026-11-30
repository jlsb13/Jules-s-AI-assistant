// All website copy, in English and French. Edit text here.

export type Lang = "en" | "fr";

export const AGENT_NAME = "JUL-E";

// TODO(jules): replace with your LinkedIn profile URL.
export const LINKEDIN_URL =
  "https://www.linkedin.com/search/results/people/?keywords=Jules%20Beaume";
export const CONTACT_EMAIL = "jules.beaume@gmail.com";
export const EPISODE_URL = "https://episodeshop.com";
export const CV_PDF = "/files/jules-beaume-cv.pdf";
export const PORTFOLIO_PDF = "/files/jules-beaume-portfolio.pdf";

export function detectLang(): Lang {
  try {
    const saved = localStorage.getItem("lang");
    if (saved === "fr" || saved === "en") return saved;
  } catch {
    // Storage unavailable
  }
  const langs = navigator.languages?.length ? navigator.languages : [navigator.language];
  return langs[0]?.toLowerCase().startsWith("fr") ? "fr" : "en";
}

type Fact = { label: string; value: string };
type CvEntry = { title: string; meta: string; detail?: string };

export type Copy = {
  nav: { agent: string; chat: string; about: string; portfolio: string; cv: string };
  hero: {
    kicker: string;
    subtitle: string;
    talk: string;
    end: string;
    scroll: string;
    states: { connecting: string; listening: string; speaking: string; ended: string };
    linkedinInvite: [string, string, string];
    errors: {
      micDenied: string;
      noMic: string;
      unsupported: string;
      notConfigured: string;
      busy: string;
      failed: string;
      closed: string;
    };
  };
  chat: {
    title: string;
    opening: string;
    chips: string[];
    placeholder: string;
    send: string;
    you: string;
    error: string;
    notConfigured: string;
  };
  about: {
    title: string;
    intro: string;
    facts: Fact[];
    episodeLink: string;
  };
  portfolio: {
    title: string;
    pdf: string;
    close: string;
    prev: string;
    next: string;
  };
  cv: {
    title: string;
    download: string;
    experience: string;
    education: string;
    skills: string;
    languages: string;
    interests: string;
    experienceItems: CvEntry[];
    educationItems: CvEntry[];
    skillItems: string[];
    languageItems: string[];
    interestItems: string[];
  };
  footer: { linkedin: string };
};

const en: Copy = {
  nav: { agent: "Agent", chat: "Chat", about: "About", portfolio: "Portfolio", cv: "CV" },
  hero: {
    kicker: "Press office",
    subtitle: "Art direction · Brand strategy · Fashion\u00a0&\u00a0Luxury",
    talk: `Talk to ${AGENT_NAME}`,
    end: "End call",
    scroll: "Scroll down",
    states: {
      connecting: "Connecting",
      listening: "Listening",
      speaking: "Speaking",
      ended: "Call ended",
    },
    linkedinInvite: ["Continue the conversation with ", "Jules Beaume on LinkedIn", "."],
    errors: {
      micDenied:
        "Microphone access was denied. Allow it in your browser settings, then try again.",
      noMic: "No microphone was found on this device.",
      unsupported: "Voice calls need a recent browser over HTTPS (Safari or Chrome).",
      notConfigured: "The voice line is not open yet. Please write to him below.",
      busy: "The line is busy. Please try again in a moment.",
      failed: "The call could not connect. Please try again.",
      closed: "The call was disconnected.",
    },
  },
  chat: {
    title: "Or write to him",
    opening: `Hello, I'm ${AGENT_NAME}, Jules Beaume's press attaché. What would you like to know about him?`,
    chips: ["Who is Jules?", "What is ÉPISODE.?", "Why fashion and luxury?"],
    placeholder: "Write your question",
    send: "Send",
    you: "You",
    error: "The message could not be delivered. Please try again.",
    notConfigured: "The chat is not open yet. Please come back soon.",
  },
  about: {
    title: "About",
    intro:
      "Jules Beaume is a young communicator and entrepreneur between Paris and New York. Founder of the clothing brand ÉPISODE. and of the agency Provencom, he thinks of every brand as a story: aesthetic, cultural and human. His eye comes from skate culture, hip-hop, music and contemporary fashion, and from a sneaker collection he started very early.",
    facts: [
      { label: "Based in", value: "Paris → New York (Jan–Sep 2027)" },
      {
        label: "Education",
        value: "EFAP × NYIT double degree · BUT business management, IUT Aix-Marseille",
      },
      {
        label: "Founder",
        value:
          "ÉPISODE. (episodeshop.com). First drop: 50 numbered and signed pieces, also sold by a retailer in Aix-en-Provence",
      },
      {
        label: "Experience",
        value: "Zilli (lookbook of a new collection) · Barnes Miami (communication)",
      },
      { label: "Also", value: "3 years as a summer camp leader and board-sports coach for kids" },
      { label: "Interests", value: "Music, sport" },
      { label: "Ambition", value: "Art direction & brand strategy in fashion and luxury" },
    ],
    episodeLink: "Visit episodeshop.com",
  },
  portfolio: {
    title: "Portfolio",
    pdf: "View full portfolio (PDF)",
    close: "Close",
    prev: "Previous image",
    next: "Next image",
  },
  cv: {
    title: "Curriculum Vitae",
    download: "Download CV (PDF)",
    experience: "Experience",
    education: "Education",
    skills: "Skills",
    languages: "Languages",
    interests: "Interests",
    experienceItems: [
      {
        title: "ÉPISODE. — Founder",
        meta: "Clothing brand · 2025",
        detail:
          "Visual identity, collection design, website, marketing strategy and digital campaigns.",
      },
      {
        title: "Provencom — Founder",
        meta: "Communication agency · 2024",
        detail: "Websites, marketing strategy, digital campaigns and branding for clients.",
      },
      {
        title: "Maison Zilli — Intern",
        meta: "Luxury menswear",
        detail: "Lookbook of a new collection, sales staff training.",
      },
      {
        title: "Barnes Miami — Intern",
        meta: "Luxury real estate · 3 months",
        detail: "Communication: websites, marketing strategy, digital campaigns, newsletters.",
      },
      {
        title: "Atelier Mirabeau — Intern",
        meta: "Fashion brand · 3 months",
        detail: "Community management, photo shoots, communication strategy.",
      },
      {
        title: "Educ Sports 13 — Coach",
        meta: "Since 2022",
        detail: "Freestyle scooter, French Championship.",
      },
    ],
    educationItems: [
      {
        title: "EFAP — Master in Communication & Influence Strategy",
        meta: "2025 – present",
        detail: "EFAP × NYIT double degree, New York from January to September 2027.",
      },
      {
        title: "IUT Aix-Marseille — BUT GEA (business management), GEMA track",
        meta: "2025",
      },
      { title: "Inside LVMH — Creation & Branding", meta: "2025" },
      { title: "Generative AI & prompt engineering", meta: "Training" },
    ],
    skillItems: [
      "Project & partnership management",
      "Newsletters, CMS",
      "Word, Excel, PowerPoint, Canva",
      "Design: Procreate, Adobe suite",
      "Social media, photo & video editing",
    ],
    languageItems: ["French — native", "English — C1", "Driving licence (B)"],
    interestItems: [
      "Freestyle scooter (competition, sponsored)",
      "4L Trophy 2026",
      "Fashion: creation & collecting",
    ],
  },
  footer: { linkedin: "LinkedIn" },
};

const fr: Copy = {
  nav: { agent: "Agent", chat: "Chat", about: "À propos", portfolio: "Portfolio", cv: "CV" },
  hero: {
    kicker: "Service de presse",
    subtitle: "Direction artistique · Stratégie de marque · Mode\u00a0&\u00a0Luxe",
    talk: `Parler à ${AGENT_NAME}`,
    end: "Raccrocher",
    scroll: "Faire défiler",
    states: {
      connecting: "Connexion",
      listening: "À l'écoute",
      speaking: "Il parle",
      ended: "Appel terminé",
    },
    linkedinInvite: ["Poursuivez la conversation avec ", "Jules Beaume sur LinkedIn", "."],
    errors: {
      micDenied:
        "L'accès au micro a été refusé. Autorisez-le dans les réglages du navigateur, puis réessayez.",
      noMic: "Aucun micro n'a été détecté sur cet appareil.",
      unsupported: "L'appel vocal nécessite un navigateur récent en HTTPS (Safari ou Chrome).",
      notConfigured: "La ligne vocale n'est pas encore ouverte. Écrivez-lui plus bas.",
      busy: "La ligne est occupée. Réessayez dans un instant.",
      failed: "L'appel n'a pas pu aboutir. Veuillez réessayer.",
      closed: "L'appel a été interrompu.",
    },
  },
  chat: {
    title: "Ou écrivez-lui",
    opening: `Bonjour, je suis ${AGENT_NAME}, l'attaché de presse de Jules Beaume. Que voulez-vous savoir sur lui ?`,
    chips: ["Qui est Jules ?", "Qu'est-ce qu'ÉPISODE. ?", "Pourquoi la mode et le luxe ?"],
    placeholder: "Écrivez votre question",
    send: "Envoyer",
    you: "Vous",
    error: "Le message n'a pas pu être envoyé. Veuillez réessayer.",
    notConfigured: "Le chat n'est pas encore ouvert. Revenez bientôt.",
  },
  about: {
    title: "À propos",
    intro:
      "Jules Beaume est un jeune communicant et entrepreneur entre Paris et New York. Fondateur de la marque de vêtements ÉPISODE. et de l'agence Provencom, il pense chaque marque comme une histoire : esthétique, culturelle et humaine. Son regard vient de la culture skate, du hip-hop, de la musique et de la mode contemporaine, et d'une collection de sneakers commencée très tôt.",
    facts: [
      { label: "Basé à", value: "Paris → New York (janv.–sept. 2027)" },
      {
        label: "Formation",
        value: "Double diplôme EFAP × NYIT · BUT GEA, IUT Aix-Marseille",
      },
      {
        label: "Fondateur",
        value:
          "ÉPISODE. (episodeshop.com). Premier drop : 50 pièces numérotées et signées, aussi vendues par une boutique à Aix-en-Provence",
      },
      {
        label: "Expérience",
        value: "Zilli (lookbook d'une nouvelle collection) · Barnes Miami (communication)",
      },
      {
        label: "Aussi",
        value: "3 ans animateur de colonies et coach de sports de glisse pour enfants",
      },
      { label: "Centres d'intérêt", value: "Musique, sport" },
      { label: "Ambition", value: "Direction artistique et stratégie de marque dans la mode et le luxe" },
    ],
    episodeLink: "Découvrir episodeshop.com",
  },
  portfolio: {
    title: "Portfolio",
    pdf: "Voir le portfolio complet (PDF)",
    close: "Fermer",
    prev: "Image précédente",
    next: "Image suivante",
  },
  cv: {
    title: "Curriculum Vitae",
    download: "Télécharger le CV (PDF)",
    experience: "Expériences",
    education: "Formation",
    skills: "Compétences",
    languages: "Langues",
    interests: "Centres d'intérêt",
    experienceItems: [
      {
        title: "ÉPISODE. — Fondateur",
        meta: "Marque de vêtements · 2025",
        detail:
          "Identité visuelle, conception des collections, site web, stratégie marketing et campagnes digitales.",
      },
      {
        title: "Provencom — Fondateur",
        meta: "Agence de communication · 2024",
        detail: "Sites web, stratégie marketing, campagnes digitales et branding pour des clients.",
      },
      {
        title: "Maison Zilli — Stage",
        meta: "Prêt-à-porter masculin de luxe",
        detail: "Book nouvelle collection, formation des vendeurs.",
      },
      {
        title: "Barnes Miami — Stage",
        meta: "Immobilier de luxe · 3 mois",
        detail: "Communication : sites web, stratégie marketing, campagnes digitales, newsletters.",
      },
      {
        title: "Atelier Mirabeau — Stage",
        meta: "Marque de mode · 3 mois",
        detail: "Community management, shootings, stratégie de communication.",
      },
      {
        title: "Educ Sports 13 — Coach",
        meta: "Depuis 2022",
        detail: "Trottinette freestyle, Championnat de France.",
      },
    ],
    educationItems: [
      {
        title: "EFAP — Master Communication & Stratégie d'Influence",
        meta: "2025 – en cours",
        detail: "Double diplôme EFAP × NYIT, à New York de janvier à septembre 2027.",
      },
      { title: "IUT Aix-Marseille — BUT GEA, parcours GEMA", meta: "2025" },
      { title: "Inside LVMH — Creation & Branding", meta: "2025" },
      { title: "IA générative & prompt engineering", meta: "Formation" },
    ],
    skillItems: [
      "Gestion de projets et partenariats",
      "Newsletters, CMS",
      "Word, Excel, PowerPoint, Canva",
      "Design : Procreate, Suite Adobe",
      "Réseaux sociaux, montage photo et vidéo",
    ],
    languageItems: ["Français — natif", "Anglais — C1", "Permis B"],
    interestItems: [
      "Trottinette freestyle (compétition, sponsorisé)",
      "4L Trophy 2026",
      "Mode : création et collection",
    ],
  },
  footer: { linkedin: "LinkedIn" },
};

export const COPY: Record<Lang, Copy> = { en, fr };

// Portfolio grid. Images live in public/portfolio/. To add one, drop the file
// there and add a line below (width/height = the image's pixel size).
export type PortfolioImage = {
  src: string;
  width: number;
  height: number;
  alt: Record<Lang, string>;
};

export const PORTFOLIO: PortfolioImage[] = [
  { src: "portrait.jpg", width: 616, height: 1384, alt: { en: "Jules Beaume, portrait", fr: "Jules Beaume, portrait" } },
  { src: "dice-street.jpg", width: 1159, height: 1227, alt: { en: "ÉPISODE. dice T-shirt in the street", fr: "T-shirt dés ÉPISODE. dans la rue" } },
  { src: "zilli.jpg", width: 771, height: 648, alt: { en: "Zilli Fall/Winter collection", fr: "Collection Automne/Hiver Zilli" } },
  { src: "episode-tee.jpg", width: 794, height: 1066, alt: { en: "ÉPISODE. T-shirt", fr: "T-shirt ÉPISODE." } },
  { src: "barnes.jpg", width: 795, height: 1375, alt: { en: "Barnes Miami, Hub Residences", fr: "Barnes Miami, Hub Residences" } },
  { src: "atelier-mirabeau.jpg", width: 651, height: 1045, alt: { en: "Atelier Mirabeau starter pack", fr: "Starter pack Atelier Mirabeau" } },
  { src: "blue.jpg", width: 798, height: 1368, alt: { en: "ÉPISODE. hoodie under blue light", fr: "Hoodie ÉPISODE. sous lumière bleue" } },
  { src: "cap.jpg", width: 1217, height: 713, alt: { en: "Jules Beaume, outdoors", fr: "Jules Beaume, en extérieur" } },
  { src: "mistral.jpg", width: 770, height: 648, alt: { en: "Atelier Mirabeau night at Mistral Club", fr: "Soirée Atelier Mirabeau au Mistral Club" } },
  { src: "workshop.jpg", width: 793, height: 1375, alt: { en: "Fashion workshop", fr: "Atelier de confection" } },
  { src: "hoodie.jpg", width: 770, height: 648, alt: { en: "ÉPISODE. hoodie", fr: "Hoodie ÉPISODE." } },
  { src: "sunglasses.jpg", width: 578, height: 763, alt: { en: "Jules Beaume in sunglasses", fr: "Jules Beaume en lunettes de soleil" } },
  { src: "4l-trophy.jpg", width: 793, height: 1375, alt: { en: "4L Trophy car", fr: "Voiture du 4L Trophy" } },
  { src: "wine.jpg", width: 799, height: 1066, alt: { en: "Wine bottles, client campaign", fr: "Bouteilles de vin, campagne client" } },
  { src: "red-door.jpg", width: 1252, height: 734, alt: { en: "Acne Studios storefront", fr: "Devanture Acne Studios" } },
  { src: "tree.jpg", width: 785, height: 1230, alt: { en: "ÉPISODE. shoot in a park", fr: "Shooting ÉPISODE. dans un parc" } },
  { src: "freestyle.jpg", width: 778, height: 648, alt: { en: "Freestyle contest poster", fr: "Affiche du contest freestyle" } },
  { src: "provencom.jpg", width: 821, height: 1066, alt: { en: "Provencom logo", fr: "Logo Provencom" } },
  { src: "coaching.jpg", width: 1238, height: 632, alt: { en: "Coaching young riders", fr: "Coaching de jeunes riders" } },
];
