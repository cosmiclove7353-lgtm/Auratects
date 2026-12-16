/**
 * AURATECTS — central site content.
 * Everything a non-developer may want to edit lives in /src/data.
 * Contact details below are PLACEHOLDERS — replace with real client data.
 */

export const site = {
  name: "Auratects",
  wordmark: "AURATECTS",
  tagline: "Architecture & Interior Design Studio",
  headline: ["Designing Spaces.", "Shaping Experiences."],
  description:
    "Auratects is an architecture and interior design studio shaping residences, workplaces, hospitality and landscapes with clarity, material honesty and light.",
  url: "https://auratects.com", // placeholder — used for SEO metadata
  disciplines: ["Architecture", "Interiors", "Landscape", "Design & Build"],
};

export type NavItem = { id: string; label: string; chapter: string };

/** Order defines the chapter numbers shown in the chapter indicator. */
export const chapters: NavItem[] = [
  { id: "intro", label: "Introduction", chapter: "Introduction" },
  { id: "philosophy", label: "Philosophy", chapter: "Philosophy" },
  { id: "works", label: "Works", chapter: "Selected Works" },
  { id: "services", label: "Services", chapter: "Services" },
  { id: "process", label: "Process", chapter: "Process" },
  { id: "about-us", label: "About Us", chapter: "About Us" },
  { id: "contact", label: "Contact", chapter: "Contact" },
];

export const navItems: NavItem[] = [
  { id: "intro", label: "Home", chapter: "Introduction" },
  ...["philosophy", "works", "services", "process", "about-us", "contact"]
    .map((id) => chapters.find((c) => c.id === id)!)
    .filter(Boolean),
];

export const contact = {
  headline: "Let's Give Your Vision a Form.",
  intro:
    "Tell us about the site, the people who will use it and what you hope it will feel like. We respond to every enquiry personally.",
  email: "hello@auratects.com", // PLACEHOLDER
  phone: "+91 88843 54733",
  // Official WhatsApp number in international digits-only format.
  whatsappNumber: "918310267353",
  address: ["Studio address", "City, State — PIN"], // PLACEHOLDER
  hours: "Mon – Sat · 10:00 – 19:00",
  socials: [
    { label: "Instagram", href: "https://instagram.com/auratects" },
    { label: "LinkedIn", href: "https://linkedin.com/" },
    { label: "Behance", href: "https://behance.net/" },
    { label: "Pinterest", href: "https://pinterest.com/" },
  ],
  projectTypes: [
    "Residential architecture",
    "Luxury villa",
    "Commercial building",
    "Corporate interior",
    "Residential interior",
    "Hospitality",
    "Landscape",
    "Design & Build",
    "Something else",
  ],

  budgets: ["To be discussed", "Under ₹50 L", "₹50 L – ₹1 Cr", "₹1 Cr – ₹5 Cr", "₹5 Cr +"],
};
