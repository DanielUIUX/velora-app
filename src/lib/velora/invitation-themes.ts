/**
 * VELORA Invitation Experience 2.0
 * Theme Registry — compatibility layer.
 *
 * IMPORTANT:
 * - Existing persisted keys stay unchanged: basic, sage, flora, epoque, noir.
 * - This file is metadata only. It does not change rendering, autosave,
 *   publishing, RSVP, Supabase payloads or public invitation behavior.
 * - New Signature / Atelier experiences will be added later through this
 *   registry without replacing existing weddings.
 */

export type TemplateKey =
  | "basic"
  | "sage"
  | "flora"
  | "epoque"
  | "noir"
  | "bloom"
  | "maison";

export type TemplateTier =
  | "FREE"
  | "PREMIUM"
  | "PRO";

export type TemplateCollection =
  | "essential"
  | "signature"
  | "atelier";

export type TemplateExperience =
  | "classic"
  | "animated";


export type UpcomingTemplateDefinition = {
  id: string;
  name: string;
  collection: Exclude<TemplateCollection, "essential">;
  tier: TemplateTier;
  category: string;
  description: string;
  tags: string[];
  experience: "animated";
  status: "coming-soon";
};

export type TemplateDefinition = {
  key: TemplateKey;
  name: string;
  theme: string;
  tier: TemplateTier;
  category: string;
  description: string;
  tags: string[];
  accent: string;
  displayFont: string;
  bodyFont: string;
  defaultLayout: string;
  previewBackground: string;
  previewText: string;
  collection: TemplateCollection;
  experience: TemplateExperience;
};

export const TEMPLATE_DEFINITIONS: TemplateDefinition[] = [
  {
    key: "basic",
    name: "VELORA Basic",
    theme: "basic-photo",
    tier: "FREE",
    category: "simplu",
    description:
      "Varianta simplă, fără decor tematic. Este punctul de pornire implicit al editorului.",
    tags: ["Simplu", "Curat", "FREE"],
    accent: "#b99b67",
    displayFont: "Cormorant Garamond",
    bodyFont: "Inter",
    defaultLayout: "classic",
    previewBackground:
      "linear-gradient(135deg,#9c8366,#4f4337)",
    previewText: "#fffdf9",
    collection: "essential",
    experience: "classic",
  },
  {
    key: "sage",
    name: "Velora Sage Atelier",
    theme: "sage",
    tier: "FREE",
    category: "botanical",
    description:
      "Botanical și editorial. Frunze fine în Hero, secțiuni aerisite și o paletă sage elegantă.",
    tags: ["Botanical", "Classic", "Sage"],
    accent: "#85977d",
    displayFont: "Libre Baskerville",
    bodyFont: "Source Sans 3",
    defaultLayout: "classic",
    previewBackground:
      "linear-gradient(145deg,#e4eadf,#cdd9c7)",
    previewText: "#405346",
    collection: "essential",
    experience: "classic",
  },
  {
    key: "flora",
    name: "Velora Rose Garden",
    theme: "garden",
    tier: "PREMIUM",
    category: "romantic",
    description:
      "Romantic, blush și clasic. Decor floral în Hero, cu restul invitației foarte curat.",
    tags: ["Floral", "Romantic", "Continuous"],
    accent: "#c48780",
    displayFont: "Cormorant Garamond",
    bodyFont: "Inter",
    defaultLayout: "classic",
    previewBackground:
      "linear-gradient(145deg,#f1dedc,#e4c9c5)",
    previewText: "#684943",
    collection: "essential",
    experience: "classic",
  },
  {
    key: "epoque",
    name: "Velora Pearl Editorial",
    theme: "pearl",
    tier: "PREMIUM",
    category: "editorial",
    description:
      "Modern, aerisit și premium. Ornament discret, font Playfair și compoziție editorială.",
    tags: ["Editorial", "Pearl", "Modern"],
    accent: "#8d9bb0",
    displayFont: "Playfair Display",
    bodyFont: "Source Sans 3",
    defaultLayout: "classic",
    previewBackground:
      "linear-gradient(145deg,#f2f0eb,#dce1e8)",
    previewText: "#48566c",
    collection: "essential",
    experience: "classic",
  },
  {
    key: "noir",
    name: "Velora Noir Héritage",
    theme: "noir",
    tier: "PRO",
    category: "luxury",
    description:
      "Dark luxury. Accente champagne gold, font Cinzel și secțiuni mai înguste, elegante.",
    tags: ["Luxury", "Dark", "Gold"],
    accent: "#c5a15f",
    displayFont: "Cinzel",
    bodyFont: "Manrope",
    defaultLayout: "luxury",
    previewBackground:
      "linear-gradient(145deg,#181716,#473b31)",
    previewText: "#f0ece2",
    collection: "essential",
    experience: "classic",
  },
  {
    key: "bloom",
    name: "VELORA Bloom",
    theme: "bloom",
    tier: "PREMIUM",
    category: "floral cinematic",
    description:
      "Experiență Signature cu deschidere cinematică, botanică fină și tranziții elegante.",
    tags: ["Animated", "Floral", "Signature"],
    accent: "#b77d79",
    displayFont: "Cormorant Garamond",
    bodyFont: "Inter",
    defaultLayout: "classic",
    previewBackground:
      'radial-gradient(circle at 50% 43%,rgba(255,253,249,.96) 0%,rgba(255,248,241,.86) 30%,rgba(244,224,217,.28) 62%,rgba(193,126,120,.10) 100%), url("/velora/templates/bloom/bloom-floral-real.jpg") center 46% / cover no-repeat',
    previewText: "#433a34",
    collection: "signature",
    experience: "animated",
  },
  {
    key: "maison",
    name: "VELORA Maison",
    theme: "maison",
    tier: "PRO",
    category: "illustrated luxury",
    description:
      "Experiență Signature de tip heirloom: plic fizic, sigiliu, reveal cinematic și compoziție editorială ivory, powder blue și champagne.",
    tags: ["Cinematic", "Luxury", "Maison"],
    accent: "#a88d5f",
    displayFont: "Cormorant Garamond",
    bodyFont: "Inter",
    defaultLayout: "luxury",
    previewBackground:
      "radial-gradient(circle at 50% 22%,#fffdf8 0%,#f2eee6 45%,#d8e0e3 100%)",
    previewText: "#33454f",
    collection: "signature",
    experience: "animated",
  },
];

export const UPCOMING_TEMPLATE_DEFINITIONS: UpcomingTemplateDefinition[] = [
  {
    id: "editorial",
    name: "VELORA Editorial",
    collection: "signature",
    tier: "PREMIUM",
    category: "fashion editorial",
    description:
      "Tipografie puternică, fotografie amplă și mișcare subtilă inspirată de revistele premium.",
    tags: ["Editorial", "Modern", "Motion"],
    experience: "animated",
    status: "coming-soon",
  },
  {
    id: "atelier-garden",
    name: "Atelier Garden",
    collection: "atelier",
    tier: "PRO",
    category: "bespoke illustration",
    description:
      "Colecție de autor cu ilustrații bogate, compoziție personalizată și animații dedicate.",
    tags: ["Atelier", "Bespoke", "Illustrated"],
    experience: "animated",
    status: "coming-soon",
  },
  {
    id: "atelier-cinema",
    name: "Atelier Cinema",
    collection: "atelier",
    tier: "PRO",
    category: "cinematic story",
    description:
      "Experiență cinematografică de tip story, cu scene, fotografie și tranziții premium.",
    tags: ["Atelier", "Cinema", "Story"],
    experience: "animated",
    status: "coming-soon",
  },
];

export function getRegisteredTemplate(key: string): TemplateDefinition {
  return (
    TEMPLATE_DEFINITIONS.find((template) => template.key === key) ||
    TEMPLATE_DEFINITIONS[0]
  );
}
