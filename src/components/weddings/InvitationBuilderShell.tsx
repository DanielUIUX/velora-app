"use client";

/* PAS 8C.4 — V54 real publication
 * Keeps section manager, final preview, validation, device policy, guide and section library.
 * Publication now creates the canonical Supabase published snapshot.
 */

import Link from "next/link";
import { useRouter } from "next/navigation";
import PublicInvitationRenderer from "@/components/invitations/PublicInvitationRenderer";
import {
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import type {
  InvitationSectionKey,
  VeloraInvitationDocumentV1,
} from "@/lib/velora/invitation";

import {
  TEMPLATE_DEFINITIONS,
  UPCOMING_TEMPLATE_DEFINITIONS,
  type TemplateCollection,
  type TemplateDefinition,
  type TemplateKey,
  type TemplateTier,
} from "@/lib/velora/invitation-themes";
import MaisonSignatureExperience from "@/components/invitations/signature/MaisonSignatureExperience";
import { BLOOM_SIGNATURE_CSS } from "@/lib/velora/bloom-theme";
import {
  resolveSignatureExperienceConfig,
  type SignatureAtmospherePreset,
  type SignatureExperienceConfigV1,
  type SignatureMotionPreset,
  type SignatureOpeningMode,
} from "@/lib/velora/signature-experience";
import {
  DEFAULT_SIGNATURE_MUSIC_TRACK_KEY,
  SIGNATURE_MUSIC_TRACKS,
  type SignatureMusicTrackKey,
} from "@/lib/velora/signature-music";
import type { SignatureMusicConfigV1 } from "@/lib/velora/signature-experience";

type DeviceType =
  | "desktop"
  | "tablet"
  | "mobile";

type BuilderInitState =
  | "syncing"
  | "ready"
  | "error";

type SaveState =
  | "saved"
  | "pending"
  | "saving"
  | "error";

type PublishState =
  | "idle"
  | "publishing"
  | "success"
  | "error";

type BuilderPanel =
  | "content"
  | "templates"
  | "theme"
  | "experience"
  | "media";

type TemplatePanelTab =
  | "models"
  | "style";

type MediaContextTarget =
  | "hero"
  | "story"
  | "gallery";

type EditableHeroField =
  | "kicker"
  | "names"
  | "date_text"
  | "button_text";

type EditableStoryField =
  | "title"
  | "text";

type EditableScheduleField =
  | "title"
  | "description";

type EditableScheduleItemField =
  | "time"
  | "title"
  | "note";

type EditableLocationField =
  | "title"
  | "description"
  | "venue_name"
  | "venue_address"
  | "details"
  | "maps_url";

type EditableGalleryField =
  | "title"
  | "description"
  | "gap";

type EditableRsvpField =
  | "title"
  | "deadline_text"
  | "deadline_date"
  | "button_text";

type EditableGuestbookField =
  | "title"
  | "description";

type ExtraSectionTier =
  | "FREE"
  | "PREMIUM"
  | "PRO";

type ExtraSectionCategory =
  | "informatii"
  | "experienta"
  | "media"
  | "logistica";

type ExtraSectionType =
  | "countdown"
  | "dresscode"
  | "accommodation"
  | "transport"
  | "faq"
  | "video"
  | "quote"
  | "contacts";

type ExtraSectionInstance = {
  id: string;
  type: ExtraSectionType;
  tier: ExtraSectionTier;
  title: string;
  body: string;
  enabled: boolean;
  settings: Record<string, unknown>;
};

type BuilderInvitationDocument =
  VeloraInvitationDocumentV1 & {
    extra_sections?: ExtraSectionInstance[];
    /**
     * V54 section manager: ordinea vizuală unificată a secțiunilor.
     * Hero rămâne fix primul și nu este inclus aici.
     * Valoarea poate conține atât secțiuni canonice, cât și extra sections.
     */
    section_order?: string[];
    /** V54 motion system: animația salvată pentru Hero și fiecare secțiune. */
    animations?: Record<string, SectionAnimation>;
  };

type ExtraSectionDefinition = {
  type: ExtraSectionType;
  name: string;
  tier: ExtraSectionTier;
  category: ExtraSectionCategory;
  description: string;
  search: string;
  icon: string;
};

type BuilderValidationSeverity =
  | "required"
  | "warning";

type BuilderValidationTarget =
  | InvitationSectionKey
  | "hero"
  | `extra:${string}`;

type BuilderValidationItem = {
  id: string;
  label: string;
  description: string;
  ok: boolean;
  severity: BuilderValidationSeverity;
  target?: BuilderValidationTarget;
};

type InvitationBuilderShellProps = {
  weddingId: string;
  coupleName: string;
  eventDateLabel: string;
  plan: string;

  invitationExists: boolean;
  invitationStatus: string;
  draftVersion: number;

  document: VeloraInvitationDocumentV1;
};

const SECTION_LABELS: Record<
  InvitationSectionKey | "hero",
  string
> = {
  hero: "Hero",
  story: "Povestea noastră",
  schedule: "Program",
  gallery: "Galerie",
  location: "Locație",
  rsvp: "RSVP",
  guestbook: "Guestbook",
};

const EXTRA_SECTION_DEFINITIONS: ExtraSectionDefinition[] = [
  {
    type: "countdown",
    name: "Countdown",
    tier: "FREE",
    category: "experienta",
    description: "Numărătoare inversă până la ziua evenimentului.",
    search: "countdown numărătoare timp zile ore",
    icon: "◷",
  },
  {
    type: "dresscode",
    name: "Dress Code",
    tier: "FREE",
    category: "informatii",
    description: "Culori recomandate și instrucțiuni pentru ținută.",
    search: "dress code ținută culori haine",
    icon: "◐",
  },
  {
    type: "accommodation",
    name: "Cazare",
    tier: "PREMIUM",
    category: "logistica",
    description: "Recomandări de hotel sau detalii pentru oaspeți.",
    search: "cazare hotel pensiune camere",
    icon: "⌂",
  },
  {
    type: "transport",
    name: "Transport",
    tier: "PREMIUM",
    category: "logistica",
    description: "Microbuz, punct de plecare și ore de transport.",
    search: "transport microbuz plecare retur",
    icon: "→",
  },
  {
    type: "faq",
    name: "FAQ",
    tier: "PREMIUM",
    category: "informatii",
    description: "Întrebări frecvente despre program, copii, parcare etc.",
    search: "faq întrebări frecvente informații",
    icon: "?",
  },
  {
    type: "video",
    name: "Video",
    tier: "PRO",
    category: "media",
    description: "Mesaj video sau clip de prezentare în invitație.",
    search: "video clip media youtube vimeo",
    icon: "▶",
  },
  {
    type: "quote",
    name: "Quote / Verset",
    tier: "PRO",
    category: "experienta",
    description: "Bloc editorial premium pentru citat, verset sau mesaj.",
    search: "quote citat verset mesaj biblie",
    icon: "“",
  },
  {
    type: "contacts",
    name: "Contact persoane",
    tier: "PRO",
    category: "logistica",
    description: "Nași, părinți sau persoane de contact pentru eveniment.",
    search: "contact persoane telefon nași părinți",
    icon: "☎",
  },
];

function extraSectionTierRank(tier: ExtraSectionTier) {
  if (tier === "PRO") {
    return 2;
  }

  if (tier === "PREMIUM") {
    return 1;
  }

  return 0;
}

function getExtraSections(
  document: VeloraInvitationDocumentV1
) {
  return (
    (document as BuilderInvitationDocument)
      .extra_sections || []
  );
}

const CORE_SECTION_IDS: InvitationSectionKey[] = [
  "story",
  "schedule",
  "gallery",
  "location",
  "rsvp",
  "guestbook",
];

function isCoreSectionId(
  value: string
): value is InvitationSectionKey {
  return CORE_SECTION_IDS.includes(
    value as InvitationSectionKey
  );
}

/**
 * V54 avea un singur flux de secțiuni care putea fi mutat sus/jos.
 * În aplicația reală păstrăm aceeași idee, dar o salvăm în JSONB,
 * astfel încât ordinea să supraviețuiască refresh-ului și publicării.
 */
function getUnifiedSectionOrder(
  document: VeloraInvitationDocumentV1
) {
  const builderDocument =
    document as BuilderInvitationDocument;

  const coreOrder = Array.isArray(
    document.sections.order
  )
    ? document.sections.order.filter(
        (id): id is InvitationSectionKey =>
          isCoreSectionId(String(id))
      )
    : [...CORE_SECTION_IDS];

  const extraIds = getExtraSections(document).map(
    (section) => section.id
  );

  const allowedIds = new Set<string>([
    ...coreOrder,
    ...extraIds,
  ]);

  const storedOrder = Array.isArray(
    builderDocument.section_order
  )
    ? builderDocument.section_order.filter(
        (id) =>
          typeof id === "string" &&
          allowedIds.has(id)
      )
    : [];

  const result = [...storedOrder];

  [...coreOrder, ...extraIds].forEach((id) => {
    if (!result.includes(id)) {
      result.push(id);
    }
  });

  return result;
}

function createDefaultExtraSection(
  type: ExtraSectionType
): ExtraSectionInstance {
  const definition =
    EXTRA_SECTION_DEFINITIONS.find(
      (item) => item.type === type
    )!;

  const base: ExtraSectionInstance = {
    id: `${type}-${Date.now()}-${Math.random()
      .toString(36)
      .slice(2, 7)}`,
    type,
    tier: definition.tier,
    title: definition.name,
    body: definition.description,
    enabled: true,
    settings: {},
  };

  if (type === "countdown") {
    return {
      ...base,
      title: "Până la ziua noastră",
      body: "Numărătoarea inversă până la eveniment.",
      settings: {
        style: "cards",
      },
    };
  }

  if (type === "dresscode") {
    return {
      ...base,
      body: "Ne-ar bucura să păstrăm o paletă elegantă și armonioasă.",
      settings: {
        colors: [
          "#d8c5b3",
          "#a58d76",
          "#6d756b",
          "#efe6d7",
        ],
      },
    };
  }

  if (type === "accommodation") {
    return {
      ...base,
      body: "Pentru invitații care vin din alt oraș, am pregătit câteva opțiuni.",
      settings: {
        hotel: "Hotel / Pensiune",
        note: "Adaugă detalii despre cazare.",
      },
    };
  }

  if (type === "transport") {
    return {
      ...base,
      body: "Detalii despre transportul organizat pentru invitați.",
      settings: {
        outbound: "16:30 · Plecare",
        outboundNote: "Punct de plecare",
        return: "03:00 · Retur",
        returnNote: "Restaurant → centru",
      },
    };
  }

  if (type === "faq") {
    return {
      ...base,
      body: "Răspunsuri rapide la întrebările importante ale invitaților.",
      settings: {
        q1: "Există parcare?",
        a1: "Completează răspunsul.",
        q2: "Pot veni cu copiii?",
        a2: "Completează răspunsul.",
      },
    };
  }

  if (type === "video") {
    return {
      ...base,
      body: "Un mesaj video pentru invitații voștri.",
      settings: {
        url: "",
      },
    };
  }

  if (type === "quote") {
    return {
      ...base,
      body: "Un mesaj care ne reprezintă.",
      settings: {
        quote: "Iubirea nu va pieri niciodată.",
        author: "1 Corinteni 13",
      },
    };
  }

  return {
    ...base,
    body: "Persoane pe care invitații le pot contacta pentru detalii.",
    settings: {
      name1: "Persoană de contact",
      phone1: "07xx xxx xxx",
      name2: "Persoană de contact",
      phone2: "07xx xxx xxx",
    },
  };
}


type TemplateVariantDefinition = {
  key: string;
  name: string;
  note: string;
  tier: TemplateTier;
};

type ThemePaletteKey =
  | "velora"
  | "rose"
  | "sage"
  | "midnight"
  | "custom";

type ThemeSpacing =
  | "compact"
  | "comfortable"
  | "airy";

type ThemeSurfaceStyle =
  | "bordered"
  | "shadow"
  | "borderless";

type ExtendedTemplateStyle =
  VeloraInvitationDocumentV1["template"]["style"] & {
    flowerVariant?: string;
    sageVariant?: string;
    pearlVariant?: string;
    noirVariant?: string;

    /* V54 — Theme & Fonts / global override */
    themeLinked?: boolean;
    paletteKey?: ThemePaletteKey;
    background?: string;
    altBackground?: string;
    surface?: string;
    text?: string;
    muted?: string;
    border?: string;
    contrast?: string;
    contrastText?: string;
    cta?: string;
    ctaText?: string;
    headingFont?: string;
    bodyFont?: string;
    buttonRadius?: string;
    cardRadius?: string;
    spacing?: ThemeSpacing;
    surfaceStyle?: ThemeSurfaceStyle;
    branding?: boolean;
  };

type TemplateVisualPreset = {
  paper: string;
  paperAlt: string;
  surface: string;
  ink: string;
  muted: string;
  border: string;
  accent: string;
  heroBackground: string;
  heroText: string;
  storyBackground: string;
  mapBackground: string;
  galleryBackgrounds: string[];
};

type VeloraMediaAsset = {
  id: string;
  kind: "image" | "video" | "audio" | "document";
  mimeType: string | null;
  sizeBytes: number;
  width: number | null;
  height: number | null;
  originalName: string;
  createdAt: string;
  url: string;
};

type MediaLibraryResponse = {
  ok: boolean;
  error?: string;
  plan?: string;
  limits?: {
    files: number;
    storageMb: number;
  };
  usage?: {
    files: number;
    bytes: number;
  };
  assets?: VeloraMediaAsset[];
};

type GalleryMode = "grid" | "slider" | "masonry";
type GalleryRatio = "original" | "square" | "portrait" | "landscape";
type SectionAnimation = "none" | "fade" | "rise" | "slide" | "scale" | "reveal";

type GalleryWithMedia =
  VeloraInvitationDocumentV1["sections"]["gallery"] & {
    images?: string[];
    mode?: GalleryMode;
    ratio?: GalleryRatio;
    lightbox?: boolean;
  };

type LocationWithMap =
  VeloraInvitationDocumentV1["sections"]["location"] & {
    maps_url?: string;
  };

const V54_THEME_PALETTES = {
  velora: {
    paletteKey: "velora" as const,
    accent: "#b99b67",
    background: "#fffdf9",
    altBackground: "#f7f3ed",
    surface: "#ffffff",
    text: "#171717",
    muted: "#6f6962",
    border: "#e4ddd4",
    contrast: "#171717",
    contrastText: "#ffffff",
    cta: "#b99b67",
    ctaText: "#ffffff",
    hero1: "#9c8366",
    hero2: "#4f4337",
    heroAngle: "135deg",
  },
  rose: {
    paletteKey: "rose" as const,
    accent: "#c48f8a",
    background: "#fff9f7",
    altBackground: "#f8ecea",
    surface: "#fffdfc",
    text: "#3b2928",
    muted: "#806866",
    border: "#ead8d6",
    contrast: "#6f4a4d",
    contrastText: "#fff8f6",
    cta: "#b77d79",
    ctaText: "#ffffff",
    hero1: "#d9aaa5",
    hero2: "#704b4e",
    heroAngle: "150deg",
  },
  sage: {
    paletteKey: "sage" as const,
    accent: "#8f9f86",
    background: "#fafbf7",
    altBackground: "#eff2eb",
    surface: "#ffffff",
    text: "#26322b",
    muted: "#687169",
    border: "#d9dfd4",
    contrast: "#33443a",
    contrastText: "#f8fbf6",
    cta: "#778c70",
    ctaText: "#ffffff",
    hero1: "#aebba6",
    hero2: "#435148",
    heroAngle: "140deg",
  },
  midnight: {
    paletteKey: "midnight" as const,
    accent: "#c4a876",
    background: "#17191d",
    altBackground: "#202329",
    surface: "#282b31",
    text: "#f4f0e8",
    muted: "#b7b0a6",
    border: "#3c3f46",
    contrast: "#0f1114",
    contrastText: "#f4f0e8",
    cta: "#c4a876",
    ctaText: "#17191d",
    hero1: "#434955",
    hero2: "#121418",
    heroAngle: "145deg",
  },
};

const MEDIA_REF_PREFIX = "velora-media:";

function mediaRef(assetId: string) {
  return `${MEDIA_REF_PREFIX}${assetId}`;
}

function mediaIdFromRef(value: string | null | undefined) {
  if (!value?.startsWith(MEDIA_REF_PREFIX)) {
    return null;
  }

  return value.slice(MEDIA_REF_PREFIX.length) || null;
}

/*
 * Fișierele de mai jos sunt chiar decorurile raster din prototipul V54,
 * nu aproximările SVG pe care le-am folosit temporar în 7B.
 */
const V54_TEMPLATE_ASSETS = {
  cards: {
    basic: "/velora/templates/cards/basic.webp",
    sage: "/velora/templates/cards/sage.webp",
    flora: "/velora/templates/cards/rose.webp",
    epoque: "/velora/templates/cards/pearl.webp",
    noir: "/velora/templates/cards/noir.webp",
    maison: "/velora/templates/cards/maison.svg",
  } as Record<TemplateKey, string>,

  sage: {
    eucalyptus: "/velora/templates/sage/eucalyptus.webp",
    olive: "/velora/templates/sage/olive.webp",
    mix: "/velora/templates/sage/mix.webp",
  } as Record<string, string>,

  flora: {
    peony: "/velora/templates/rose/peony.webp",
    rose: "/velora/templates/rose/rose.webp",
    mix: "/velora/templates/rose/mix.webp",
  } as Record<string, string>,

  epoque: {
    ivory: {
      thumb: "/velora/templates/pearl/ivory-thumb.webp",
      tl: "/velora/templates/pearl/ivory-tl.webp",
      br: "/velora/templates/pearl/ivory-br.webp",
    },
    olive: {
      thumb: "/velora/templates/pearl/olive-thumb.webp",
      tl: "/velora/templates/pearl/olive-tl.webp",
      br: "/velora/templates/pearl/olive-br.webp",
    },
    eucalyptus: {
      thumb: "/velora/templates/pearl/eucalyptus-thumb.webp",
      tl: "/velora/templates/pearl/eucalyptus-tl.webp",
      br: "/velora/templates/pearl/eucalyptus-br.webp",
    },
  } as Record<string, { thumb: string; tl: string; br: string }>,

  noir: {
    ivory: {
      thumb: "/velora/templates/noir/ivory-thumb.webp",
      flower: "/velora/templates/noir/ivory-flower.webp",
    },
    olive: {
      thumb: "/velora/templates/noir/olive-thumb.webp",
      flower: "/velora/templates/noir/olive-flower.webp",
    },
    eucalyptus: {
      thumb: "/velora/templates/noir/eucalyptus-thumb.webp",
      flower: "/velora/templates/noir/eucalyptus-flower.webp",
    },
  } as Record<string, { thumb: string; flower: string }>,
};

const TEMPLATE_VARIANTS: Partial<
  Record<TemplateKey, TemplateVariantDefinition[]>
> = {
  sage: [
    {
      key: "eucalyptus",
      name: "Eucalyptus Bloom",
      note: "Eucalipt realist + flori albe",
      tier: "FREE",
    },
    {
      key: "olive",
      name: "Olive Ivory",
      note: "Trandafiri ivory + ramuri de măslin",
      tier: "FREE",
    },
    {
      key: "mix",
      name: "Botanical Mix",
      note: "Mix botanical realist, mai bogat",
      tier: "FREE",
    },
  ],

  flora: [
    {
      key: "peony",
      name: "Bujori roz",
      note: "Stilul floral clasic Rose Garden",
      tier: "FREE",
    },
    {
      key: "rose",
      name: "Trandafiri blush",
      note: "Romantic, mai intens și elegant",
      tier: "PREMIUM",
    },
    {
      key: "mix",
      name: "Mix premium",
      note: "Compoziție florală mai bogată",
      tier: "PRO",
    },
  ],

  epoque: [
    {
      key: "ivory",
      name: "Pearl Blue",
      note: "Flori albe + dusty blue, editorial",
      tier: "FREE",
    },
    {
      key: "olive",
      name: "Blue Romance",
      note: "Buchete ivory cu accente dusty blue",
      tier: "PREMIUM",
    },
    {
      key: "eucalyptus",
      name: "Powder Botanical",
      note: "Botanical airy în tonuri blue-sage",
      tier: "PRO",
    },
  ],

  noir: [
    {
      key: "olive",
      name: "Noir Olive",
      note: "Flori albe + olive · editorial",
      tier: "PRO",
    },
    {
      key: "eucalyptus",
      name: "Noir Eucalyptus",
      note: "Alb + eucalyptus · dark botanical",
      tier: "PRO",
    },
  ],
};

function getDefaultTemplateVariant(
  templateKey: TemplateKey
) {
  if (templateKey === "sage") {
    return "eucalyptus";
  }

  if (templateKey === "flora") {
    return "peony";
  }

  if (templateKey === "epoque") {
    return "ivory";
  }

  if (templateKey === "noir") {
    return "olive";
  }

  return "";
}

function getVariantStyleField(
  templateKey: TemplateKey
):
  | "flowerVariant"
  | "sageVariant"
  | "pearlVariant"
  | "noirVariant"
  | null {
  if (templateKey === "flora") {
    return "flowerVariant";
  }

  if (templateKey === "sage") {
    return "sageVariant";
  }

  if (templateKey === "epoque") {
    return "pearlVariant";
  }

  if (templateKey === "noir") {
    return "noirVariant";
  }

  return null;
}

function getSavedTemplateVariant(
  document: VeloraInvitationDocumentV1,
  templateKey: TemplateKey
) {
  const style =
    document.template.style as ExtendedTemplateStyle;

  const field =
    getVariantStyleField(templateKey);

  if (!field) {
    return "";
  }

  const savedVariant =
    style[field] ||
    getDefaultTemplateVariant(templateKey);

  if (
    templateKey === "noir" &&
    savedVariant === "ivory"
  ) {
    return "olive";
  }

  return savedVariant;
}

function getTemplateVisualPreset(
  templateKey: TemplateKey,
  variant: string,
  accentOverride?: string
): TemplateVisualPreset {
  if (templateKey === "bloom") {
    const preset: TemplateVisualPreset = {
      paper: "#fffaf6",
      paperAlt: "#f8f1eb",
      surface: "#fffdf9",
      ink: "#433a34",
      muted: "#806f67",
      border: "#eadbd0",
      accent: "#b77d79",
      heroBackground:
        "radial-gradient(circle at 50% 46%,#fffdf9 0%,#f6e9e1 58%,#dfc9bb 100%)",
      heroText: "#433a34",
      storyBackground:
        "linear-gradient(135deg,#f4e7df,#dcc5b8 55%,#fffaf6)",
      mapBackground:
        "linear-gradient(135deg,#fbf5ef,#eaded4)",
      galleryBackgrounds: [
        "linear-gradient(135deg,#f0ddd7,#cfaaa4)",
        "linear-gradient(135deg,#e7e2d7,#afbaa6)",
        "linear-gradient(135deg,#f4e8df,#d8b9aa)",
        "linear-gradient(135deg,#efe5de,#c5afa3)",
        "linear-gradient(135deg,#e9e6dc,#aeb9a5)",
        "linear-gradient(135deg,#f6ebe5,#d5b5ae)",
      ],
    };

    return {
      ...preset,
      accent: accentOverride || preset.accent,
    };
  }

  if (templateKey === "sage") {
    const palettes: Record<
      string,
      TemplateVisualPreset
    > = {
      eucalyptus: {
        paper: "#fbfcf7",
        paperAlt: "#f1f5ee",
        surface: "#ffffff",
        ink: "#405346",
        muted: "#6f7c71",
        border: "#d7dfd4",
        accent: "#81947a",
        heroBackground:
          "radial-gradient(ellipse at center, rgba(251,252,247,.98) 0%, rgba(251,252,247,.9) 36%, rgba(223,232,219,.72) 72%, rgba(189,204,184,.8) 100%)",
        heroText: "#405346",
        storyBackground:
          "linear-gradient(135deg,#e4ebdf 0%,#cfdbcb 52%,#f6f8f2 100%)",
        mapBackground:
          "linear-gradient(135deg,#f7faf4,#e1e8db)",
        galleryBackgrounds: [
          "linear-gradient(135deg,#dfe7da,#b7c7b2)",
          "linear-gradient(135deg,#eef2e8,#c7d4c0)",
          "linear-gradient(135deg,#d6e1d0,#9fb19a)",
          "linear-gradient(135deg,#f3f6ee,#ccd8c5)",
          "linear-gradient(135deg,#e2e9dd,#b1c0aa)",
          "linear-gradient(135deg,#edf2e8,#c8d2c0)",
        ],
      },

      olive: {
        paper: "#fcfbf6",
        paperAlt: "#f5f2e7",
        surface: "#ffffff",
        ink: "#505841",
        muted: "#79745f",
        border: "#ddd7c5",
        accent: "#9a8a63",
        heroBackground:
          "radial-gradient(ellipse at center, rgba(252,251,246,.98) 0%, rgba(252,251,246,.9) 36%, rgba(232,226,207,.72) 72%, rgba(201,191,159,.8) 100%)",
        heroText: "#505841",
        storyBackground:
          "linear-gradient(135deg,#ece8dc 0%,#d9cfb7 52%,#f8f6ef 100%)",
        mapBackground:
          "linear-gradient(135deg,#faf8f1,#e5dec9)",
        galleryBackgrounds: [
          "linear-gradient(135deg,#e7e1cf,#c3b28d)",
          "linear-gradient(135deg,#f3f0e5,#d2c6a7)",
          "linear-gradient(135deg,#ddd4bd,#b4a27a)",
          "linear-gradient(135deg,#f6f4eb,#d8ceb7)",
          "linear-gradient(135deg,#e8e2d1,#bea980)",
          "linear-gradient(135deg,#f1ede1,#d1c19b)",
        ],
      },

      mix: {
        paper: "#fbfaf5",
        paperAlt: "#f2f3e9",
        surface: "#ffffff",
        ink: "#465349",
        muted: "#747466",
        border: "#d8dccd",
        accent: "#8d9272",
        heroBackground:
          "radial-gradient(ellipse at center, rgba(251,250,245,.98) 0%, rgba(251,250,245,.9) 36%, rgba(226,227,211,.72) 72%, rgba(190,196,165,.8) 100%)",
        heroText: "#465349",
        storyBackground:
          "linear-gradient(135deg,#e9e3da 0%,#d4d5c3 52%,#f8f5ef 100%)",
        mapBackground:
          "linear-gradient(135deg,#f8f6ef,#e2e4d7)",
        galleryBackgrounds: [
          "linear-gradient(135deg,#e0e5d7,#b9c2a7)",
          "linear-gradient(135deg,#efe9e3,#cdc6aa)",
          "linear-gradient(135deg,#dce2d2,#aab397)",
          "linear-gradient(135deg,#f5f0e9,#d7d0bc)",
          "linear-gradient(135deg,#e6ded8,#b9b58e)",
          "linear-gradient(135deg,#eeece2,#c9ccb5)",
        ],
      },
    };

    const preset =
      palettes[variant] ||
      palettes.eucalyptus;

    return {
      ...preset,
      accent:
        accentOverride || preset.accent,
    };
  }

  if (templateKey === "flora") {
    const palettes: Record<
      string,
      TemplateVisualPreset
    > = {
      peony: {
        paper: "#fffaf7",
        paperAlt: "#fbf1ed",
        surface: "#fffdfc",
        ink: "#734c4d",
        muted: "#8f706d",
        border: "#ead6d2",
        accent: "#c98c91",
        heroBackground:
          "radial-gradient(ellipse at center, rgba(255,250,247,.995) 0%, rgba(255,250,247,.965) 32%, rgba(249,225,223,.74) 70%, rgba(226,184,184,.7) 100%)",
        heroText: "#734c4d",
        storyBackground:
          "linear-gradient(135deg,#f2d6d9 0%,#e3b9be 55%,#f7ebe9 100%)",
        mapBackground:
          "linear-gradient(135deg,#fdf1f2,#efd6d8)",
        galleryBackgrounds: [
          "linear-gradient(135deg,#edd0d4,#d7a5af)",
          "linear-gradient(135deg,#f4dfe2,#e7bdc3)",
          "linear-gradient(135deg,#edd7da,#cfa0a7)",
          "linear-gradient(135deg,#f8ebec,#dfbbc1)",
          "linear-gradient(135deg,#ecd0d2,#bc868f)",
          "linear-gradient(135deg,#f6e1e3,#d9a4aa)",
        ],
      },

      rose: {
        paper: "#fff9f7",
        paperAlt: "#f8ecea",
        surface: "#fffdfc",
        ink: "#683d44",
        muted: "#8a6268",
        border: "#e5c8ca",
        accent: "#bf7b83",
        heroBackground:
          "radial-gradient(ellipse at center, rgba(255,249,247,.995) 0%, rgba(255,249,247,.95) 31%, rgba(241,211,215,.72) 69%, rgba(207,151,160,.72) 100%)",
        heroText: "#683d44",
        storyBackground:
          "linear-gradient(135deg,#ebc8cd 0%,#d58d98 58%,#f8e8ea 100%)",
        mapBackground:
          "linear-gradient(135deg,#faecef,#e8c8ce)",
        galleryBackgrounds: [
          "linear-gradient(135deg,#eabfc6,#c97985)",
          "linear-gradient(135deg,#f3d3d8,#de9aa4)",
          "linear-gradient(135deg,#e5b5be,#b46b76)",
          "linear-gradient(135deg,#f8e5e8,#d68b95)",
          "linear-gradient(135deg,#e6c0c7,#c17b85)",
          "linear-gradient(135deg,#f4d7db,#cf8892)",
        ],
      },

      mix: {
        paper: "#fffaf7",
        paperAlt: "#f7eee9",
        surface: "#fffdfb",
        ink: "#6d4945",
        muted: "#8d6d68",
        border: "#e7d4cc",
        accent: "#c08986",
        heroBackground:
          "radial-gradient(ellipse at center, rgba(255,250,247,.995) 0%, rgba(255,250,247,.95) 31%, rgba(238,216,207,.72) 68%, rgba(199,160,151,.72) 100%)",
        heroText: "#6d4945",
        storyBackground:
          "linear-gradient(135deg,#efd2cf 0%,#dcb3ae 48%,#eee0d5 100%)",
        mapBackground:
          "linear-gradient(135deg,#faeee8,#ebd8cf)",
        galleryBackgrounds: [
          "linear-gradient(135deg,#efd1ce,#c08e89)",
          "linear-gradient(135deg,#f2ddd7,#d2b09e)",
          "linear-gradient(135deg,#e8c4bf,#bd8a87)",
          "linear-gradient(135deg,#f7e8e0,#d9b6aa)",
          "linear-gradient(135deg,#ead3cb,#caa299)",
          "linear-gradient(135deg,#f2ddd8,#d4b39f)",
        ],
      },
    };

    const preset =
      palettes[variant] || palettes.peony;

    return {
      ...preset,
      accent:
        accentOverride || preset.accent,
    };
  }

  if (templateKey === "epoque") {
    const palettes: Record<
      string,
      TemplateVisualPreset
    > = {
      ivory: {
        paper: "#faf8f3",
        paperAlt: "#f3f3f0",
        surface: "#ffffff",
        ink: "#4c6079",
        muted: "#738094",
        border: "#d6d4cf",
        accent: "#8499b2",
        heroBackground:
          "radial-gradient(ellipse at center, rgba(255,255,255,.995) 0%, rgba(255,255,255,.965) 31%, rgba(238,241,245,.8) 58%, rgba(211,220,231,.72) 100%)",
        heroText: "#4c6079",
        storyBackground:
          "linear-gradient(135deg,#e7ebf0,#c9d5e1 54%,#f8f8f5)",
        mapBackground:
          "linear-gradient(135deg,#f5f7f8,#dde4ea)",
        galleryBackgrounds: [
          "linear-gradient(135deg,#e7edf3,#bac8d6)",
          "linear-gradient(135deg,#f1f3f4,#cdd8e2)",
          "linear-gradient(135deg,#dce5ed,#aabac9)",
          "linear-gradient(135deg,#f7f7f5,#d8dfe5)",
          "linear-gradient(135deg,#e5eaf0,#b7c4d0)",
          "linear-gradient(135deg,#eef2f4,#cbd5df)",
        ],
      },

      olive: {
        paper: "#faf8f4",
        paperAlt: "#f4f3ef",
        surface: "#ffffff",
        ink: "#4f6480",
        muted: "#73839a",
        border: "#d8d5cf",
        accent: "#7c90ab",
        heroBackground:
          "radial-gradient(ellipse at center, rgba(255,255,255,.995) 0%, rgba(255,255,255,.96) 31%, rgba(235,239,244,.8) 58%, rgba(196,209,224,.72) 100%)",
        heroText: "#4f6480",
        storyBackground:
          "linear-gradient(135deg,#e6eaf0,#c3d0de 54%,#f8f7f4)",
        mapBackground:
          "linear-gradient(135deg,#f4f6f8,#d8e0e8)",
        galleryBackgrounds: [
          "linear-gradient(135deg,#e2e9f0,#adc0d2)",
          "linear-gradient(135deg,#f0f2f4,#c3d1de)",
          "linear-gradient(135deg,#d7e1eb,#9fb4c8)",
          "linear-gradient(135deg,#f6f6f4,#d3dce4)",
          "linear-gradient(135deg,#e0e7ed,#afbfce)",
          "linear-gradient(135deg,#edf0f3,#c1cedb)",
        ],
      },

      eucalyptus: {
        paper: "#fafaf6",
        paperAlt: "#f1f4f3",
        surface: "#ffffff",
        ink: "#516574",
        muted: "#768694",
        border: "#d5d8d7",
        accent: "#8799a6",
        heroBackground:
          "radial-gradient(ellipse at center, rgba(255,255,255,.995) 0%, rgba(255,255,255,.96) 31%, rgba(234,240,240,.8) 58%, rgba(197,212,215,.72) 100%)",
        heroText: "#516574",
        storyBackground:
          "linear-gradient(135deg,#e4e9e9,#c2d2d5 54%,#f7f8f5)",
        mapBackground:
          "linear-gradient(135deg,#f3f6f5,#d7e1e0)",
        galleryBackgrounds: [
          "linear-gradient(135deg,#e1e9e9,#adc0c2)",
          "linear-gradient(135deg,#eff3f2,#c3d2d1)",
          "linear-gradient(135deg,#d7e3e3,#9fb5b6)",
          "linear-gradient(135deg,#f5f7f5,#d2dddd)",
          "linear-gradient(135deg,#dfe8e7,#afc1c0)",
          "linear-gradient(135deg,#edf1f0,#c2d0cf)",
        ],
      },
    };

    const preset =
      palettes[variant] || palettes.ivory;

    return {
      ...preset,
      accent:
        accentOverride || preset.accent,
    };
  }

  if (templateKey === "noir") {
    const palettes: Record<
      string,
      TemplateVisualPreset
    > = {
      ivory: {
        paper: "#161616",
        paperAlt: "#1b1a18",
        surface: "#181817",
        ink: "#F4ECDD",
        muted: "#C9BFAE",
        border: "#54462f",
        accent: "#C7A967",
        heroBackground:
          "radial-gradient(ellipse at center, #24211c 0%, #191817 50%, #111111 100%)",
        heroText: "#F4ECDD",
        storyBackground:
          "linear-gradient(135deg,#302b23,#1b1a18 70%,#171717)",
        mapBackground:
          "linear-gradient(135deg,#25231f,#151515)",
        galleryBackgrounds: [
          "linear-gradient(135deg,#413829,#1f1d19)",
          "linear-gradient(135deg,#2e2b26,#161616)",
          "linear-gradient(135deg,#55472f,#211e19)",
          "linear-gradient(135deg,#2a2824,#151515)",
          "linear-gradient(135deg,#3b3429,#1b1917)",
          "linear-gradient(135deg,#2f2b24,#171717)",
        ],
      },

      olive: {
        paper: "#171917",
        paperAlt: "#1b1d1a",
        surface: "#181A18",
        ink: "#F2EBDD",
        muted: "#C0B9A9",
        border: "#4f4935",
        accent: "#B9A56F",
        heroBackground:
          "radial-gradient(ellipse at center, #25251f 0%, #191b18 50%, #101210 100%)",
        heroText: "#F2EBDD",
        storyBackground:
          "linear-gradient(135deg,#323327,#1a1c19 70%,#151715)",
        mapBackground:
          "linear-gradient(135deg,#262820,#151715)",
        galleryBackgrounds: [
          "linear-gradient(135deg,#3f402f,#1e211c)",
          "linear-gradient(135deg,#2f3128,#161816)",
          "linear-gradient(135deg,#4b4931,#20221d)",
          "linear-gradient(135deg,#2b2d26,#151715)",
          "linear-gradient(135deg,#393a2d,#1a1c19)",
          "linear-gradient(135deg,#313128,#171917)",
        ],
      },

      eucalyptus: {
        paper: "#171918",
        paperAlt: "#1b1d1c",
        surface: "#171918",
        ink: "#F0ECE2",
        muted: "#BBB8AC",
        border: "#434941",
        accent: "#AFA575",
        heroBackground:
          "radial-gradient(ellipse at center, #232722 0%, #181b19 50%, #101210 100%)",
        heroText: "#F0ECE2",
        storyBackground:
          "linear-gradient(135deg,#2c332d,#191c1a 70%,#141615)",
        mapBackground:
          "linear-gradient(135deg,#232823,#141615)",
        galleryBackgrounds: [
          "linear-gradient(135deg,#354038,#1d211e)",
          "linear-gradient(135deg,#29302b,#151816)",
          "linear-gradient(135deg,#41493f,#1e221f)",
          "linear-gradient(135deg,#272d29,#141615)",
          "linear-gradient(135deg,#323a34,#191c1a)",
          "linear-gradient(135deg,#2b312d,#161918)",
        ],
      },
    };

    const preset =
      palettes[variant] || palettes.ivory;

    return {
      ...preset,
      accent:
        accentOverride || preset.accent,
    };
  }

  return {
    paper: "#fffdf9",
    paperAlt: "#f7f3ed",
    surface: "#ffffff",
    ink: "#171717",
    muted: "#6f6962",
    border: "#e4ddd4",
    accent:
      accentOverride || "#b99b67",
    heroBackground:
      "linear-gradient(135deg,#9c8366,#4f4337)",
    heroText: "#ffffff",
    storyBackground:
      "linear-gradient(135deg,#ddd2c4,#c9b8a6 52%,#847263)",
    mapBackground:
      "linear-gradient(135deg,#ece7df,#d9d0c5)",
    galleryBackgrounds: [
      "linear-gradient(135deg,#d7c8b8,#8d7764)",
      "linear-gradient(135deg,#bbb2a9,#5f5b55)",
      "linear-gradient(135deg,#d8c1b6,#8d665e)",
      "linear-gradient(135deg,#bdc4bd,#657066)",
      "linear-gradient(135deg,#ded1bd,#8a7558)",
      "linear-gradient(135deg,#c4ad92,#6c5847)",
    ],
  };
}

function TemplateCornerDecor({
  templateKey,
  variant,
  position,
  accent,
  muted,
  mode = "preview",
  device = "desktop",
}: {
  templateKey: TemplateKey;
  variant: string;
  position: "top-left" | "bottom-right";
  accent: string;
  muted: string;
  mode?: "hero" | "section" | "preview";
  device?: DeviceType;
}) {
  if (templateKey === "basic") {
    return null;
  }

  if (templateKey === "bloom") {
    return null;
  }

  if (templateKey === "maison") {
    return null;
  }

  const isBottom = position === "bottom-right";
  const mobile = device === "mobile";
  const tablet = device === "tablet";

  /*
   * ROSE GARDEN
   * V54 folosește aceeași fotografie florală reală pentru Hero.
   * În aplicația reală NU o întindem pe tot Hero-ul, fiindcă asset-ul
   * este portret. Îl decupăm în două colțuri și îi păstrăm proporțiile.
   */
  if (templateKey === "flora") {
    const source =
      V54_TEMPLATE_ASSETS.flora[variant] ||
      V54_TEMPLATE_ASSETS.flora.peony;

    const desktopLayouts = {
      peony: {
        top: { width: "58%", height: "62%", left: "-1%", top: "-1%" },
        bottom: { width: "45%", height: "55%", right: "-1%", bottom: "-1%" },
      },
      rose: {
        top: { width: "54%", height: "59%", left: "-1%", top: "-1%" },
        bottom: { width: "43%", height: "53%", right: "-1%", bottom: "-1%" },
      },
      mix: {
        top: { width: "60%", height: "64%", left: "-1%", top: "-1%" },
        bottom: { width: "47%", height: "57%", right: "-1%", bottom: "-1%" },
      },
    } as const;

    const tabletLayouts = {
      peony: {
        top: { width: "64%", height: "62%", left: "-2%", top: "-1%" },
        bottom: { width: "49%", height: "54%", right: "-2%", bottom: "-1%" },
      },
      rose: {
        top: { width: "59%", height: "59%", left: "-2%", top: "-1%" },
        bottom: { width: "46%", height: "52%", right: "-2%", bottom: "-1%" },
      },
      mix: {
        top: { width: "66%", height: "64%", left: "-2%", top: "-1%" },
        bottom: { width: "50%", height: "56%", right: "-2%", bottom: "-1%" },
      },
    } as const;

    const mobileLayouts = {
      peony: {
        top: { width: "73%", height: "58%", left: "-5%", top: "-1%" },
        bottom: { width: "55%", height: "49%", right: "-4%", bottom: "-1%" },
      },
      rose: {
        top: { width: "66%", height: "55%", left: "-5%", top: "-1%" },
        bottom: { width: "50%", height: "47%", right: "-4%", bottom: "-1%" },
      },
      mix: {
        top: { width: "74%", height: "60%", left: "-5%", top: "-1%" },
        bottom: { width: "56%", height: "51%", right: "-4%", bottom: "-1%" },
      },
    } as const;

    const layouts = mobile
      ? mobileLayouts
      : tablet
        ? tabletLayouts
        : desktopLayouts;

    const layout =
      layouts[variant as keyof typeof layouts] || layouts.peony;
    const box = isBottom ? layout.bottom : layout.top;

    if (mode === "hero") {
      return (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute z-[1]"
          style={{
            ...box,
            backgroundImage: `url("${source}")`,
            backgroundRepeat: "no-repeat",
            backgroundSize: "cover",
            backgroundPosition: isBottom ? "right bottom" : "left top",
            mixBlendMode: "multiply",
            opacity: 0.98,
            WebkitMaskImage: isBottom
              ? "radial-gradient(125% 120% at 100% 100%, #000 0 48%, rgba(0,0,0,.96) 62%, rgba(0,0,0,.55) 76%, transparent 94%)"
              : "radial-gradient(125% 120% at 0% 0%, #000 0 48%, rgba(0,0,0,.96) 62%, rgba(0,0,0,.55) 76%, transparent 94%)",
            maskImage: isBottom
              ? "radial-gradient(125% 120% at 100% 100%, #000 0 48%, rgba(0,0,0,.96) 62%, rgba(0,0,0,.55) 76%, transparent 94%)"
              : "radial-gradient(125% 120% at 0% 0%, #000 0 48%, rgba(0,0,0,.96) 62%, rgba(0,0,0,.55) 76%, transparent 94%)",
          }}
        />
      );
    }

    if (mode === "section") {
      return (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute z-[1]"
          style={{
            width: "min(170px, 34%)",
            aspectRatio: "1 / 1",
            left: isBottom ? undefined : "-20px",
            right: isBottom ? "-18px" : undefined,
            top: isBottom ? undefined : "-16px",
            bottom: isBottom ? "-16px" : undefined,
            backgroundImage: `url("${source}")`,
            backgroundSize: "cover",
            backgroundRepeat: "no-repeat",
            backgroundPosition: isBottom ? "right bottom" : "left top",
            opacity: 0.105,
            mixBlendMode: "multiply",
            WebkitMaskImage: "radial-gradient(circle at center,#000 0 45%,transparent 88%)",
            maskImage: "radial-gradient(circle at center,#000 0 45%,transparent 88%)",
          }}
        />
      );
    }

    return (
      <div
        aria-hidden="true"
        className="pointer-events-none absolute z-[1]"
        style={{
          width: isBottom ? "45%" : "58%",
          height: isBottom ? "53%" : "62%",
          left: isBottom ? undefined : "-1%",
          right: isBottom ? "-1%" : undefined,
          top: isBottom ? undefined : "-1%",
          bottom: isBottom ? "-1%" : undefined,
          backgroundImage: `url("${source}")`,
          backgroundSize: "cover",
          backgroundPosition: isBottom ? "right bottom" : "left top",
          backgroundRepeat: "no-repeat",
          mixBlendMode: "multiply",
          WebkitMaskImage: isBottom
            ? "radial-gradient(125% 120% at 100% 100%,#000 0 50%,transparent 94%)"
            : "radial-gradient(125% 120% at 0% 0%,#000 0 50%,transparent 94%)",
          maskImage: isBottom
            ? "radial-gradient(125% 120% at 100% 100%,#000 0 50%,transparent 94%)"
            : "radial-gradient(125% 120% at 0% 0%,#000 0 50%,transparent 94%)",
        }}
      />
    );
  }

  /* SAGE ATELIER — geometria ultimelor override-uri din V54. */
  if (templateKey === "sage") {
    const source =
      V54_TEMPLATE_ASSETS.sage[variant] ||
      V54_TEMPLATE_ASSETS.sage.eucalyptus;

    if (mode === "hero") {
      const layouts = {
        eucalyptus: {
          top: mobile
            ? { width: "82%", left: "50%", top: "-18px", transform: "translateX(-50%)" }
            : tablet
              ? { width: "78%", left: "50%", top: "-26px", transform: "translateX(-50%)" }
              : { width: "min(420px, 76%)", left: "50%", top: "-34px", transform: "translateX(-50%)" },
          bottom: mobile
            ? { width: "76%", left: "50%", bottom: "-10px", transform: "translateX(-50%) rotate(180deg)" }
            : tablet
              ? { width: "72%", left: "50%", bottom: "-18px", transform: "translateX(-50%) rotate(180deg)" }
              : { width: "min(390px, 70%)", left: "50%", bottom: "-26px", transform: "translateX(-50%) rotate(180deg)" },
        },
        olive: {
          top: mobile
            ? { width: "58%", left: "-26px", top: "-14px", transform: "none" }
            : { width: "min(460px, 54%)", left: "-18px", top: "-18px", transform: "none" },
          bottom: mobile
            ? { width: "40%", right: "-30px", bottom: "-28px", transform: "rotate(180deg)" }
            : { width: "min(380px, 44%)", right: "-34px", bottom: "-36px", transform: "rotate(180deg)" },
        },
        mix: {
          top: mobile
            ? { width: "61%", left: "-34px", top: "-16px", transform: "none" }
            : { width: "min(470px, 56%)", left: "-26px", top: "-16px", transform: "none" },
          bottom: mobile
            ? { width: "44%", right: "-26px", bottom: "-24px", transform: "rotate(180deg)" }
            : { width: "min(390px, 46%)", right: "-30px", bottom: "-34px", transform: "rotate(180deg)" },
        },
      } as const;

      const layout =
        layouts[variant as keyof typeof layouts] || layouts.eucalyptus;
      const positionStyle = isBottom ? layout.bottom : layout.top;

      return (
        <img
          src={source}
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute z-[1] h-auto object-contain"
          style={{
            ...positionStyle,
            opacity: variant === "eucalyptus" ? 0.97 : 1,
            filter:
              "drop-shadow(0 14px 24px rgba(56,71,59,.08)) saturate(.98) contrast(1.01)",
          }}
        />
      );
    }

    if (mode === "section") {
      return (
        <img
          src={source}
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute z-[1] h-auto object-contain"
          style={{
            width: "min(160px, 31%)",
            left: isBottom ? undefined : "-34px",
            right: isBottom ? "-36px" : undefined,
            top: isBottom ? undefined : "-26px",
            bottom: isBottom ? "-28px" : undefined,
            transform: isBottom ? "rotate(180deg)" : undefined,
            opacity: 0.085,
            filter: "saturate(.88) contrast(.99)",
          }}
        />
      );
    }

    return (
      <img
        src={source}
        alt=""
        aria-hidden="true"
        className={`pointer-events-none absolute z-[1] h-auto object-contain ${
          isBottom ? "rotate-180" : ""
        }`}
        style={{
          width: isBottom ? "52%" : "58%",
          right: isBottom ? "-8%" : undefined,
          left: isBottom ? undefined : "-8%",
          bottom: isBottom ? "-10%" : undefined,
          top: isBottom ? undefined : "-10%",
          opacity: variant === "mix" ? 0.94 : 0.9,
        }}
      />
    );
  }

  /*
   * PEARL EDITORIAL — V54 premium floral composition.
   * Folosim clusterul curat top-left pentru ambele colțuri și îl oglindim
   * în dreapta-jos. Astfel păstrăm florile reale V54, dar evităm complet
   * marginile negre / tăierile dure din unele crop-uri bottom-right.
   */
  if (templateKey === "epoque") {
    const asset =
      V54_TEMPLATE_ASSETS.epoque[variant] ||
      V54_TEMPLATE_ASSETS.epoque.ivory;

    const cleanSource = asset.tl;

    if (mode === "hero") {
      const desktopLayouts = {
        ivory: {
          top: { width: "48%", height: "43%", left: "-2%", top: "-1%" },
          bottom: { width: "45%", height: "40%", right: "-1%", bottom: "-1%" },
        },
        olive: {
          top: { width: "47%", height: "44%", left: "-3%", top: "-1%" },
          bottom: { width: "43%", height: "39%", right: "0%", bottom: "0%" },
        },
        eucalyptus: {
          top: { width: "49%", height: "42%", left: "-2%", top: "0%" },
          bottom: { width: "46%", height: "40%", right: "-1%", bottom: "0%" },
        },
      } as const;

      const mobileLayouts = {
        ivory: {
          top: { width: "57%", height: "25%", left: "-4%", top: "0%" },
          bottom: { width: "55%", height: "24%", right: "-3%", bottom: "0%" },
        },
        olive: {
          top: { width: "56%", height: "25%", left: "-4%", top: "0%" },
          bottom: { width: "53%", height: "23%", right: "-2%", bottom: "1%" },
        },
        eucalyptus: {
          top: { width: "58%", height: "25%", left: "-4%", top: "0%" },
          bottom: { width: "56%", height: "24%", right: "-3%", bottom: "0%" },
        },
      } as const;

      const layouts = mobile ? mobileLayouts : desktopLayouts;
      const layout =
        layouts[variant as keyof typeof layouts] || layouts.ivory;
      const positionStyle = isBottom ? layout.bottom : layout.top;

      return (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute z-[1] overflow-hidden"
          style={{
            ...positionStyle,
            opacity: 0.98,
            filter: "drop-shadow(0 10px 28px rgba(55,64,76,.07))",
            WebkitMaskImage: isBottom
              ? "radial-gradient(125% 115% at 100% 100%,#000 0 54%,rgba(0,0,0,.94) 66%,rgba(0,0,0,.42) 80%,transparent 96%)"
              : "radial-gradient(125% 115% at 0% 0%,#000 0 54%,rgba(0,0,0,.94) 66%,rgba(0,0,0,.42) 80%,transparent 96%)",
            maskImage: isBottom
              ? "radial-gradient(125% 115% at 100% 100%,#000 0 54%,rgba(0,0,0,.94) 66%,rgba(0,0,0,.42) 80%,transparent 96%)"
              : "radial-gradient(125% 115% at 0% 0%,#000 0 54%,rgba(0,0,0,.94) 66%,rgba(0,0,0,.42) 80%,transparent 96%)",
          }}
        >
          <img
            src={cleanSource}
            alt=""
            className="absolute inset-0 h-full w-full object-contain"
            style={{
              objectPosition: isBottom ? "right bottom" : "left top",
              transform: isBottom ? "rotate(180deg) scale(1.03)" : "scale(1.03)",
              transformOrigin: "center",
            }}
          />
        </div>
      );
    }

    if (mode === "section") {
      return (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute z-[1] overflow-hidden"
          style={{
            width: "128px",
            height: "128px",
            left: isBottom ? undefined : "-18px",
            right: isBottom ? "-18px" : undefined,
            top: isBottom ? undefined : "-14px",
            bottom: isBottom ? "-14px" : undefined,
            opacity: 0.055,
            WebkitMaskImage: "radial-gradient(circle at center,#000 0 55%,transparent 94%)",
            maskImage: "radial-gradient(circle at center,#000 0 55%,transparent 94%)",
          }}
        >
          <img
            src={cleanSource}
            alt=""
            className="h-full w-full object-contain"
            style={{ transform: isBottom ? "rotate(180deg)" : undefined }}
          />
        </div>
      );
    }

    return (
      <div
        aria-hidden="true"
        className="pointer-events-none absolute z-[1] overflow-hidden"
        style={{
          width: isBottom ? "46%" : "49%",
          height: "42%",
          right: isBottom ? "-1%" : undefined,
          left: isBottom ? undefined : "-1%",
          bottom: isBottom ? "-1%" : undefined,
          top: isBottom ? undefined : "-1%",
          opacity: 0.97,
          WebkitMaskImage: "radial-gradient(circle at center,#000 0 58%,rgba(0,0,0,.72) 76%,transparent 96%)",
          maskImage: "radial-gradient(circle at center,#000 0 58%,rgba(0,0,0,.72) 76%,transparent 96%)",
        }}
      >
        <img
          src={cleanSource}
          alt=""
          className="h-full w-full object-contain"
          style={{ transform: isBottom ? "rotate(180deg)" : undefined }}
        />
      </div>
    );
  }

  /* NOIR HÉRITAGE — folosim geometria finală V24, mai mică și mai echilibrată. */
  const normalizedNoirVariant =
    variant === "ivory" ? "olive" : variant;

  const noirAsset =
    V54_TEMPLATE_ASSETS.noir[normalizedNoirVariant] ||
    V54_TEMPLATE_ASSETS.noir.olive;

  if (mode === "hero") {
    const desktopLayouts = {
      ivory: { size: "51%", top: "-5.5%", left: "-6.5%", bottom: "-7.5%", right: "-6.5%" },
      olive: { size: "49%", top: "-5%", left: "-6%", bottom: "-7%", right: "-6%" },
      eucalyptus: { size: "47%", top: "-3.5%", left: "-4.5%", bottom: "-6%", right: "-4.5%" },
    } as const;

    const mobileLayouts = {
      ivory: { size: "50%", top: "-5%", left: "-8%", bottom: "-7%", right: "-8%" },
      olive: { size: "48%", top: "-5%", left: "-8%", bottom: "-7%", right: "-8%" },
      eucalyptus: { size: "46%", top: "-5%", left: "-8%", bottom: "-7%", right: "-8%" },
    } as const;

    const layouts = mobile ? mobileLayouts : desktopLayouts;
    const layout =
      layouts[normalizedNoirVariant as keyof typeof layouts] || layouts.olive;

    return (
      <img
        src={noirAsset.flower}
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute z-[1] h-auto object-contain"
        style={{
          width: layout.size,
          left: isBottom ? undefined : layout.left,
          right: isBottom ? layout.right : undefined,
          top: isBottom ? undefined : layout.top,
          bottom: isBottom ? layout.bottom : undefined,
          transform: isBottom ? "rotate(180deg)" : undefined,
          opacity: 0.96,
          filter:
            "drop-shadow(0 16px 30px rgba(0,0,0,.35)) saturate(.90) contrast(1.03)",
        }}
      />
    );
  }

  if (mode === "section") {
    return (
      <img
        src={noirAsset.flower}
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute z-[1] h-auto object-contain"
        style={{
          width: "145px",
          left: isBottom ? undefined : "-32px",
          right: isBottom ? "-34px" : undefined,
          top: isBottom ? "-32px" : undefined,
          bottom: isBottom ? undefined : "-34px",
          transform: isBottom ? "rotate(180deg)" : undefined,
          opacity: 0.055,
        }}
      />
    );
  }

  return (
    <img
      src={noirAsset.flower}
      alt=""
      aria-hidden="true"
      className="pointer-events-none absolute z-[1] h-auto object-contain"
      style={{
        width: "49%",
        left: isBottom ? undefined : "-6%",
        right: isBottom ? "-6%" : undefined,
        top: isBottom ? undefined : "-5%",
        bottom: isBottom ? "-7%" : undefined,
        transform: isBottom ? "rotate(180deg)" : undefined,
        opacity: 0.96,
      }}
    />
  );
}


const V54_TEMPLATE_FIDELITY_CSS = String.raw`
/* =========================================================
   VELORA real app — V54 template fidelity layer
   Source of truth: V54 Builder final overrides (Rose V14.11–14,
   Sage V26, Pearl V14.36, Noir V14.47 + V24), adapted to React.
   Device classes are used so PC/Tablet/Telefon previews match real devices.
   ========================================================= */

#velora-invitation-canvas.invite{min-width:0;box-sizing:border-box}
#velora-invitation-canvas.invite *,
#velora-invitation-canvas.invite *::before,
#velora-invitation-canvas.invite *::after{box-sizing:border-box}
#velora-invitation-canvas.invite img{max-width:100%}
#velora-invitation-canvas.invite .section{position:relative;overflow:hidden}
#velora-invitation-canvas.invite .section > *{position:relative;z-index:2}

/* V54 mobile/tablet story standard: title -> text -> image, always stacked. */
#velora-invitation-canvas.device-mobile #story .story-content,
#velora-invitation-canvas.device-tablet #story .story-content{
  display:flex!important;flex-direction:column!important;align-items:stretch!important;text-align:center!important;
}
#velora-invitation-canvas.device-mobile #story .story-content > h2,
#velora-invitation-canvas.device-tablet #story .story-content > h2{
  order:1!important;width:100%!important;max-width:100%!important;margin:0 0 14px!important;
  font-size:clamp(38px,9vw,54px)!important;line-height:1.02!important;text-align:center!important;
}
#velora-invitation-canvas.device-mobile #story .story-content > p,
#velora-invitation-canvas.device-tablet #story .story-content > p{
  order:2!important;width:100%!important;max-width:590px!important;margin:0 auto 26px!important;
  font-size:16px!important;line-height:1.68!important;text-align:center!important;
}
#velora-invitation-canvas.device-mobile #story .story-photo,
#velora-invitation-canvas.device-tablet #story .story-photo{
  order:3!important;width:100%!important;max-width:620px!important;height:340px!important;margin:0 auto!important;border-radius:24px!important;
}
#velora-invitation-canvas.device-mobile #story .story-photo{height:300px!important;border-radius:22px!important}

/* ---------------- VELORA BASIC ---------------- */
#velora-invitation-canvas.template-basic .section h2{letter-spacing:-.025em}
#velora-invitation-canvas.template-basic.device-mobile .section{padding-left:18px!important;padding-right:18px!important}

/* ---------------- ROSE GARDEN ---------------- */
#velora-invitation-canvas.template-flora{
  --rg-section-bg:#fffdfa;--rg-alt-bg:#fbf5f3;--rg-card-bg:rgba(255,255,255,.76);
  --rg-border:#ead8d3;--rg-heading:#734c4d;--rg-body:#7e6f6b;--rg-shadow:0 14px 34px rgba(91,69,62,.06);
  --rose-hero-button:#d19396;--rose-hero-button-border:#dfb4b5;--rose-hero-ink:#704a4b;--rose-hero-kicker:#967276;--rose-hero-date:#9a787a;
}
#velora-invitation-canvas.template-flora.rose-flower-rose{
  --rg-section-bg:#fffafa;--rg-alt-bg:#f8efef;--rg-heading:#6a3f46;--rg-body:#806a6e;--rg-border:#e7cfd1;
  --rose-hero-button:#c37a82;--rose-hero-button-border:#d99ba1;--rose-hero-ink:#693f45;--rose-hero-kicker:#8c6168;--rose-hero-date:#926c71;
}
#velora-invitation-canvas.template-flora.rose-flower-mix{
  --rg-section-bg:#fffaf8;--rg-alt-bg:#f7f0eb;--rg-heading:#6b4a45;--rg-body:#816f69;--rg-border:#e8d6ce;
  --rose-hero-button:#bd8780;--rose-hero-button-border:#d5aaa2;--rose-hero-ink:#6a4844;--rose-hero-kicker:#8d6b66;--rose-hero-date:#93716c;
}
#velora-invitation-canvas.template-flora .hero{isolation:isolate!important;background-position:center!important}
#velora-invitation-canvas.template-flora .hero::after{
  content:"";position:absolute;inset:0;z-index:2;pointer-events:none;
  background:radial-gradient(ellipse at 50% 51%,rgba(255,250,247,.90) 0%,rgba(255,250,247,.80) 31%,rgba(255,250,247,.49) 47%,rgba(255,250,247,.13) 65%,rgba(255,250,247,0) 78%);
}
#velora-invitation-canvas.template-flora .hero-content{z-index:3!important;max-width:520px!important;padding:40px 30px 38px!important}
#velora-invitation-canvas.template-flora .hero-kicker{max-width:320px!important;margin-left:auto!important;margin-right:auto!important;font-size:13px!important;line-height:1.65!important;letter-spacing:.21em!important;color:var(--rose-hero-kicker)!important}
#velora-invitation-canvas.template-flora .hero-names{max-width:450px!important;margin-left:auto!important;margin-right:auto!important;font-size:clamp(64px,8vw,92px)!important;line-height:.90!important;letter-spacing:-.042em!important;color:var(--rose-hero-ink)!important}
#velora-invitation-canvas.template-flora .hero-date{max-width:340px!important;margin-left:auto!important;margin-right:auto!important;color:var(--rose-hero-date)!important}
#velora-invitation-canvas.template-flora .hero .cta{background:var(--rose-hero-button)!important;border-color:var(--rose-hero-button-border)!important;color:#fff!important;box-shadow:0 14px 28px rgba(86,61,58,.12),inset 0 1px 0 rgba(255,255,255,.18)!important}
#velora-invitation-canvas.template-flora .section{margin:0!important;border-radius:0!important;border:0!important;border-top:1px solid var(--rg-border)!important;background:var(--rg-section-bg)!important;padding:56px 34px!important}
#velora-invitation-canvas.template-flora .section:nth-of-type(odd){background:var(--rg-alt-bg)!important}
#velora-invitation-canvas.template-flora .section h2{color:var(--rg-heading)!important;letter-spacing:-.01em!important}
#velora-invitation-canvas.template-flora .section p,
#velora-invitation-canvas.template-flora .section span{color:var(--rg-body)!important}
#velora-invitation-canvas.template-flora .schedule-item,
#velora-invitation-canvas.template-flora .location-card,
#velora-invitation-canvas.template-flora .guestbook-card,
#velora-invitation-canvas.template-flora .rsvp-box{background:var(--rg-card-bg)!important;border:1px solid var(--rg-border)!important;box-shadow:var(--rg-shadow)!important}
#velora-invitation-canvas.template-flora .schedule-item b,
#velora-invitation-canvas.template-flora .location-card b{color:var(--rg-heading)!important}
#velora-invitation-canvas.template-flora .location-map-preview{border:1px solid var(--rg-border)!important;box-shadow:var(--rg-shadow)!important}
#velora-invitation-canvas.template-flora .gallery-item{border:1px solid var(--rg-border)!important;box-shadow:0 10px 22px rgba(92,71,64,.06)!important}
#velora-invitation-canvas.template-flora.device-mobile .hero{min-height:610px!important;padding:78px 18px 60px!important}
#velora-invitation-canvas.template-flora.device-tablet .hero{min-height:640px!important;padding:82px 22px 64px!important}
#velora-invitation-canvas.template-flora.device-mobile .hero-content{max-width:100%!important;padding:32px 14px 30px!important}
#velora-invitation-canvas.template-flora.device-mobile .hero-kicker{max-width:250px!important;font-size:12px!important}
#velora-invitation-canvas.template-flora.device-mobile .hero-names{max-width:285px!important;font-size:56px!important}
#velora-invitation-canvas.template-flora.device-mobile .hero-date{max-width:270px!important;font-size:15px!important}
#velora-invitation-canvas.template-flora.device-mobile .section{padding:42px 18px!important}

/* ---------------- SAGE ATELIER — V26 structure ---------------- */
#velora-invitation-canvas.template-sage .section{display:block!important;width:auto!important;max-width:none!important;margin:0!important;padding:56px 34px!important;text-align:center!important;border:0!important;border-top:1px solid var(--tpl-border,#d7dfd4)!important;border-radius:0!important;box-shadow:none!important}
#velora-invitation-canvas.template-sage #story .story-content{display:block!important;text-align:center!important}
#velora-invitation-canvas.template-sage #story .story-content > h2,
#velora-invitation-canvas.template-sage #story .story-content > p{max-width:650px!important;margin-left:auto!important;margin-right:auto!important;text-align:center!important}
#velora-invitation-canvas.template-sage #story .story-photo{width:100%!important;max-width:600px!important;height:270px!important;margin:24px auto 0!important;border-radius:16px!important}
#velora-invitation-canvas.template-sage #schedule .schedule{display:grid!important;grid-template-columns:1fr!important;gap:10px!important;width:100%!important;max-width:650px!important;margin:24px auto 0!important;text-align:left!important}
#velora-invitation-canvas.template-sage #schedule .schedule-item{padding:13px 14px!important;text-align:left!important;border-radius:12px!important}
#velora-invitation-canvas.template-sage #gallery .gallery{display:grid!important;grid-template-columns:repeat(3,1fr)!important;gap:8px!important;width:100%!important;max-width:700px!important;margin:24px auto 0!important}
#velora-invitation-canvas.template-sage #gallery .gallery-item{height:150px!important;aspect-ratio:auto!important;border-radius:11px!important}
#velora-invitation-canvas.template-sage .schedule-item,
#velora-invitation-canvas.template-sage .location-card,
#velora-invitation-canvas.template-sage .guestbook-card,
#velora-invitation-canvas.template-sage .rsvp-box{border-radius:12px!important}
#velora-invitation-canvas.template-sage.device-mobile .section{padding:42px 18px!important}
#velora-invitation-canvas.template-sage.device-mobile #story .story-photo{height:260px!important}
#velora-invitation-canvas.template-sage.device-mobile #gallery .gallery{grid-template-columns:repeat(2,1fr)!important;gap:8px!important}
#velora-invitation-canvas.template-sage.device-mobile #gallery .gallery-item{height:120px!important}

/* ---------------- PEARL EDITORIAL — V14.36 ---------------- */
#velora-invitation-canvas.template-epoque{--pearl-paper:#fbf8f2;--pearl-paper-alt:#f5f1ea;--pearl-ink:#4d5c72;--pearl-muted:#7d8795;--pearl-accent:#8f9fb4;--pearl-border:#d9d2c8}
#velora-invitation-canvas.template-epoque .hero{min-height:690px!important;padding:120px 50px 122px!important;background-color:var(--pearl-paper)!important;border:1px solid var(--pearl-border)!important;outline:1px solid rgba(143,159,180,.38)!important;outline-offset:-16px!important}
#velora-invitation-canvas.template-epoque .hero-content{width:min(100%,570px)!important;max-width:570px!important}
#velora-invitation-canvas.template-epoque .hero-kicker{color:var(--pearl-muted)!important;letter-spacing:.23em!important}
#velora-invitation-canvas.template-epoque .hero-names,
#velora-invitation-canvas.template-epoque .section h2{font-family:"Playfair Display","Cormorant Garamond",serif!important;color:var(--pearl-ink)!important;letter-spacing:-.03em!important}
#velora-invitation-canvas.template-epoque .hero-date,
#velora-invitation-canvas.template-epoque .section p{color:var(--pearl-muted)!important}
#velora-invitation-canvas.template-epoque .cta{background:var(--pearl-accent)!important;color:#fff!important;border:1px solid #c5ced9!important;border-radius:15px!important;box-shadow:0 13px 26px rgba(69,82,101,.11)!important}
#velora-invitation-canvas.template-epoque .section{margin:0!important;border-radius:0!important;border-left:1px solid var(--pearl-border)!important;border-right:1px solid var(--pearl-border)!important;border-top:1px solid rgba(143,159,180,.20)!important;box-shadow:none!important}
#velora-invitation-canvas.template-epoque .schedule-item,
#velora-invitation-canvas.template-epoque .location-card,
#velora-invitation-canvas.template-epoque .guestbook-card,
#velora-invitation-canvas.template-epoque .rsvp-box{background:rgba(255,255,255,.72)!important;border:1px solid rgba(143,159,180,.24)!important;box-shadow:0 13px 28px rgba(67,79,96,.055)!important;color:var(--pearl-ink)!important}
#velora-invitation-canvas.template-epoque.device-mobile .hero{min-height:625px!important;padding:108px 20px 112px!important}
#velora-invitation-canvas.template-epoque.device-tablet .hero{min-height:640px!important;padding:112px 24px 112px!important}
#velora-invitation-canvas.template-epoque.device-mobile .section{padding-left:22px!important;padding-right:22px!important}

/* ---------------- NOIR HÉRITAGE — V14.47 + V24 ---------------- */
#velora-invitation-canvas.template-noir{--noir-accent:#C7A967;--noir-ink:#F4ECDD;--noir-muted:#C9BFAE;--noir-section:#181817;--noir-section-alt:#1d1d1b;--noir-card:#22221f;--noir-card-soft:#25241f;--noir-line:rgba(199,169,103,.26);--noir-line-strong:rgba(199,169,103,.44);background:#0f0f0f!important}
#velora-invitation-canvas.template-noir .hero{min-height:700px!important;padding:128px 54px 132px!important;background-color:#111!important}
#velora-invitation-canvas.template-noir .hero-names{color:var(--noir-accent)!important}
#velora-invitation-canvas.template-noir .hero-kicker,
#velora-invitation-canvas.template-noir .hero-date{color:var(--noir-muted)!important}
#velora-invitation-canvas.template-noir .hero .cta{background:var(--noir-accent)!important;color:#171717!important;border-color:var(--noir-accent)!important}
#velora-invitation-canvas.template-noir .section{margin:0!important;border-radius:0!important;border-left:1px solid var(--noir-line)!important;border-right:1px solid var(--noir-line)!important;border-top:1px solid rgba(199,169,103,.16)!important;box-shadow:none!important;padding-top:72px!important;padding-bottom:72px!important;background:var(--noir-section)!important;color:var(--noir-ink)!important}
#velora-invitation-canvas.template-noir .section:nth-of-type(odd){background:var(--noir-section-alt)!important}
#velora-invitation-canvas.template-noir .section h2{font-family:"Playfair Display","Cormorant Garamond",serif!important;font-size:clamp(36px,4.5vw,56px)!important;line-height:1.02!important;letter-spacing:-.025em!important;color:var(--noir-accent)!important}
#velora-invitation-canvas.template-noir .section p,
#velora-invitation-canvas.template-noir .section span{color:var(--noir-muted)!important}
#velora-invitation-canvas.template-noir .schedule-item{background:var(--noir-card)!important;border:1px solid var(--noir-line)!important;border-radius:18px!important;box-shadow:0 16px 34px rgba(0,0,0,.16)!important}
#velora-invitation-canvas.template-noir .gallery-item{border-radius:16px!important;border:1px solid var(--noir-line)!important;box-shadow:0 14px 30px rgba(0,0,0,.14)!important}
#velora-invitation-canvas.template-noir .location-card{background:var(--noir-card)!important;border:1px solid var(--noir-line)!important;border-radius:20px!important;box-shadow:0 18px 38px rgba(0,0,0,.18)!important}
#velora-invitation-canvas.template-noir .location-map-preview{border-radius:16px!important;border:1px solid var(--noir-line)!important;background:#1c1c1a!important}
#velora-invitation-canvas.template-noir .rsvp-box{max-width:660px!important;margin:24px auto 0!important;padding:26px!important;border-radius:22px!important;background:var(--noir-card-soft)!important;border:1px solid var(--noir-line-strong)!important}
#velora-invitation-canvas.template-noir .guestbook-card{padding:24px!important;border-radius:22px!important;background:var(--noir-card-soft)!important;border:1px solid var(--noir-line)!important}
#velora-invitation-canvas.template-noir.device-mobile .hero{min-height:625px!important;padding:112px 20px 118px!important}
#velora-invitation-canvas.template-noir.device-tablet .hero{min-height:650px!important;padding:116px 30px 120px!important}
#velora-invitation-canvas.template-noir.device-mobile .hero-names{font-size:clamp(47px,13vw,64px)!important;line-height:.98!important}

/* V19-style location geometry used throughout V54. */
#velora-invitation-canvas .v19-location-layout{width:min(900px,100%)!important;max-width:900px!important;margin:28px auto 0!important;display:grid!important;grid-template-columns:minmax(235px,.78fr) minmax(0,1.35fr)!important;gap:14px!important;align-items:stretch!important;text-align:left!important}
#velora-invitation-canvas .v19-location-layout .location-card{width:100%!important;max-width:none!important;margin:0!important;min-height:0!important;display:block!important}
#velora-invitation-canvas .v19-location-layout .location-map-preview{width:100%!important;max-width:none!important;height:auto!important;min-height:250px!important;margin:0!important}
#velora-invitation-canvas.device-tablet .v19-location-layout,
#velora-invitation-canvas.device-mobile .v19-location-layout{grid-template-columns:1fr!important;gap:12px!important;margin-top:22px!important}
#velora-invitation-canvas.device-mobile .v19-location-layout .location-map-preview{min-height:220px!important}
`;

const V54_8B3_SECTION_FIDELITY_CSS = String.raw`
/* =========================================================
   VELORA PAS 8B.3 — V54 section fidelity
   PC + Tablet + Telefon. This layer intentionally comes after
   the 8B.2 foundation so the final V54 rules win safely.
   ========================================================= */

/* ---------- GLOBAL RHYTHM ---------- */
#velora-invitation-canvas .section{
  isolation:isolate!important;
}
#velora-invitation-canvas .section h2{
  text-wrap:balance;
}
#velora-invitation-canvas .section p{
  text-wrap:pretty;
}
#velora-invitation-canvas.device-mobile .section h2{
  font-size:clamp(34px,9.5vw,46px)!important;
  line-height:1.04!important;
}
#velora-invitation-canvas.device-mobile .section p{
  font-size:15px!important;
  line-height:1.68!important;
}

/* ---------- VELORA BASIC ---------- */
#velora-invitation-canvas.template-basic .section{
  box-shadow:none!important;
}
#velora-invitation-canvas.template-basic .story-photo,
#velora-invitation-canvas.template-basic .schedule-item,
#velora-invitation-canvas.template-basic .location-card,
#velora-invitation-canvas.template-basic .location-map-preview,
#velora-invitation-canvas.template-basic .rsvp-box{
  box-shadow:none!important;
}
#velora-invitation-canvas.template-basic.device-mobile #location .v19-location-layout,
#velora-invitation-canvas.template-basic.device-tablet #location .v19-location-layout{
  display:grid!important;
  grid-template-columns:1fr!important;
  gap:14px!important;
  width:100%!important;
}
#velora-invitation-canvas.template-basic.device-mobile #location .location-card,
#velora-invitation-canvas.template-basic.device-mobile #location .location-map-preview,
#velora-invitation-canvas.template-basic.device-tablet #location .location-card,
#velora-invitation-canvas.template-basic.device-tablet #location .location-map-preview{
  width:100%!important;
  max-width:none!important;
  margin:0!important;
}
#velora-invitation-canvas.template-basic.device-mobile #location .location-map-preview{
  min-height:220px!important;
}

/* ---------- ROSE GARDEN — V14.12 / V14.13 / V14.14 ---------- */
#velora-invitation-canvas.template-flora{
  --rg-story-fill:linear-gradient(135deg,#f0d5d4,#d9b1b3 48%,#f4e7e4);
  --rg-map-fill:linear-gradient(135deg,#f7ece8,#ead1cf);
  --rg-gallery-border:#ebd7d2;
}
#velora-invitation-canvas.template-flora.rose-flower-peony{
  --rg-card-bg:rgba(255,248,248,.80);
  --rg-story-fill:linear-gradient(135deg,#f2d6d9 0%,#e5bcc0 48%,#f8eceb 100%);
  --rg-map-fill:linear-gradient(135deg,#fcf0f0,#f2d9d7);
  --rg-gallery-border:#ead8d4;
}
#velora-invitation-canvas.template-flora.rose-flower-rose{
  --rg-card-bg:rgba(255,246,246,.82);
  --rg-story-fill:linear-gradient(135deg,#ebc8cd 0%,#d89ca5 55%,#f7e8ea 100%);
  --rg-map-fill:linear-gradient(135deg,#f7e9eb,#ebd1d6);
  --rg-gallery-border:#e6cfd4;
}
#velora-invitation-canvas.template-flora.rose-flower-mix{
  --rg-card-bg:rgba(255,248,244,.82);
  --rg-story-fill:linear-gradient(135deg,#f0d3cf 0%,#ddbdba 45%,#e8d9ce 100%);
  --rg-map-fill:linear-gradient(135deg,#f9ede8,#eee0d8);
  --rg-gallery-border:#e7d8d1;
}
#velora-invitation-canvas.template-flora #story,
#velora-invitation-canvas.template-flora #gallery,
#velora-invitation-canvas.template-flora #rsvp{
  background:
    radial-gradient(circle at 20% 16%,rgba(255,255,255,.44),transparent 24%),
    linear-gradient(180deg,rgba(255,255,255,.15),rgba(255,255,255,0)),
    var(--rg-section-bg)!important;
}
#velora-invitation-canvas.template-flora #schedule,
#velora-invitation-canvas.template-flora #location,
#velora-invitation-canvas.template-flora #guestbook{
  background:
    radial-gradient(circle at 78% 18%,rgba(255,255,255,.45),transparent 22%),
    linear-gradient(180deg,rgba(255,255,255,.18),rgba(255,255,255,0)),
    var(--rg-alt-bg)!important;
}
#velora-invitation-canvas.template-flora .hero-kicker,
#velora-invitation-canvas.template-flora .hero-date{
  text-shadow:0 1px 0 rgba(255,255,255,.55)!important;
}
#velora-invitation-canvas.template-flora .hero-names{
  text-shadow:0 2px 10px rgba(255,255,255,.38)!important;
}
#velora-invitation-canvas.template-flora .section h2{
  text-shadow:0 1px 0 rgba(255,255,255,.45)!important;
}
#velora-invitation-canvas.template-flora .story-photo{
  background:var(--rg-story-fill)!important;
  border:1px solid var(--rg-border)!important;
  box-shadow:var(--rg-shadow)!important;
}
#velora-invitation-canvas.template-flora .schedule-item,
#velora-invitation-canvas.template-flora .location-card,
#velora-invitation-canvas.template-flora .guestbook-card,
#velora-invitation-canvas.template-flora .rsvp-box{
  background:var(--rg-card-bg)!important;
  backdrop-filter:blur(3px);
}
#velora-invitation-canvas.template-flora .location-map-preview{
  background:var(--rg-map-fill)!important;
  color:var(--rg-heading)!important;
}
#velora-invitation-canvas.template-flora .gallery-item{
  border-color:var(--rg-gallery-border)!important;
}
#velora-invitation-canvas.template-flora.rose-flower-peony .section .cta{
  background:#d49797!important;border-color:#e3b8b5!important;
}
#velora-invitation-canvas.template-flora.rose-flower-rose .section .cta{
  background:#c27984!important;border-color:#d99aa3!important;
}
#velora-invitation-canvas.template-flora.rose-flower-mix .section .cta{
  background:#bf8e87!important;border-color:#dcafa8!important;
}
#velora-invitation-canvas.template-flora.device-mobile .section{
  padding:42px 18px!important;
}

/* ---------- SAGE ATELIER — V14.17 + approved V14.23–25 ---------- */
#velora-invitation-canvas.template-sage{
  --sage-paper:#fbfcf7;
  --sage-paper-alt:#f2f5ed;
  --sage-ink:#3f5146;
  --sage-muted:#6e7b70;
  --sage-accent:#819278;
  --sage-line:#d7ded2;
  --sage-card:rgba(255,255,255,.76);
  background:#eef2e9!important;
}
#velora-invitation-canvas.template-sage.sage-variant-eucalyptus{
  --sage-paper:#fbfcf7;--sage-paper-alt:#f1f5ee;--sage-ink:#405346;--sage-muted:#6f7c71;--sage-accent:#81947a;--sage-line:#d7dfd4;--sage-card:rgba(255,255,255,.77);
}
#velora-invitation-canvas.template-sage.sage-variant-olive{
  --sage-paper:#fcfbf6;--sage-paper-alt:#f5f2e7;--sage-ink:#4d5744;--sage-muted:#797660;--sage-accent:#9a8a63;--sage-line:#ddd8c8;--sage-card:rgba(255,255,253,.79);
}
#velora-invitation-canvas.template-sage.sage-variant-mix{
  --sage-paper:#fbfbf6;--sage-paper-alt:#f2f3e9;--sage-ink:#465349;--sage-muted:#737667;--sage-accent:#8d9272;--sage-line:#d9ddd2;--sage-card:rgba(255,255,252,.78);
}
#velora-invitation-canvas.template-sage .hero{
  border:1px solid var(--sage-line)!important;
  outline:1px solid rgba(129,146,120,.46)!important;
  outline-offset:-15px!important;
  box-shadow:inset 0 0 45px rgba(69,86,71,.035)!important;
}
#velora-invitation-canvas.template-sage .hero-content{
  width:min(100%,570px)!important;
  max-width:570px!important;
}
#velora-invitation-canvas.template-sage .hero-kicker{
  color:var(--sage-muted)!important;
  font-family:"Source Sans 3",sans-serif!important;
  font-size:13px!important;
  letter-spacing:.24em!important;
  line-height:1.7!important;
}
#velora-invitation-canvas.template-sage .hero-names{
  color:var(--sage-ink)!important;
  font-family:"Libre Baskerville",serif!important;
  font-size:clamp(58px,7.4vw,88px)!important;
  line-height:.98!important;
  letter-spacing:-.045em!important;
  margin:22px auto 20px!important;
  max-width:500px!important;
  text-shadow:0 2px 10px rgba(255,255,255,.52)!important;
}
#velora-invitation-canvas.template-sage .hero-date{
  color:var(--sage-muted)!important;
  font-family:"Source Sans 3",sans-serif!important;
  font-size:16px!important;
  letter-spacing:.06em!important;
}
#velora-invitation-canvas.template-sage .hero .cta,
#velora-invitation-canvas.template-sage .section .cta{
  background:var(--sage-accent)!important;
  color:#fff!important;
  border:1px solid rgba(255,255,255,.38)!important;
  min-height:56px!important;
  border-radius:14px!important;
  padding:14px 26px!important;
  font-family:"Source Sans 3",sans-serif!important;
  font-weight:700!important;
  box-shadow:0 13px 28px rgba(65,83,70,.13)!important;
}
#velora-invitation-canvas.template-sage #story,
#velora-invitation-canvas.template-sage #gallery,
#velora-invitation-canvas.template-sage #rsvp{
  background:
    radial-gradient(circle at 50% 0%,rgba(255,255,255,.35),transparent 34%),
    linear-gradient(180deg,rgba(255,255,255,.42),rgba(255,255,255,.10)),
    var(--sage-paper)!important;
}
#velora-invitation-canvas.template-sage #schedule,
#velora-invitation-canvas.template-sage #location,
#velora-invitation-canvas.template-sage #guestbook{
  background:
    radial-gradient(circle at 78% 8%,rgba(255,255,255,.44),transparent 28%),
    linear-gradient(180deg,rgba(255,255,255,.38),rgba(255,255,255,.08)),
    var(--sage-paper-alt)!important;
}
#velora-invitation-canvas.template-sage .section{
  border-left:1px solid var(--sage-line)!important;
  border-right:1px solid var(--sage-line)!important;
  border-top:1px solid rgba(215,222,210,.78)!important;
  color:var(--sage-ink)!important;
}
#velora-invitation-canvas.template-sage .section h2{
  font-family:"Libre Baskerville",serif!important;
  color:var(--sage-ink)!important;
  font-size:clamp(32px,4vw,44px)!important;
  line-height:1.13!important;
  letter-spacing:-.035em!important;
}
#velora-invitation-canvas.template-sage .section p{
  font-family:"Source Sans 3",sans-serif!important;
  color:var(--sage-muted)!important;
  line-height:1.7!important;
}
/* V54 desktop: Story editorial split. */
#velora-invitation-canvas.template-sage.device-desktop #story .story-content{
  display:grid!important;
  grid-template-columns:minmax(0,1.02fr) minmax(240px,.98fr)!important;
  grid-template-rows:auto auto!important;
  column-gap:34px!important;
  row-gap:0!important;
  align-items:center!important;
  max-width:760px!important;
  margin:0 auto!important;
  text-align:left!important;
}
#velora-invitation-canvas.template-sage.device-desktop #story .story-content > h2{
  grid-column:1!important;grid-row:1!important;text-align:left!important;margin:0 0 14px!important;
}
#velora-invitation-canvas.template-sage.device-desktop #story .story-content > p{
  grid-column:1!important;grid-row:2!important;text-align:left!important;margin:0!important;max-width:520px!important;
}
#velora-invitation-canvas.template-sage.device-desktop #story .story-photo{
  grid-column:2!important;grid-row:1 / span 2!important;width:100%!important;height:350px!important;margin:0!important;border-radius:22px!important;border:1px solid var(--sage-line)!important;box-shadow:0 18px 36px rgba(66,82,69,.08)!important;
}
/* V54 desktop: three program cards; tablet/mobile: one column. */
#velora-invitation-canvas.template-sage.device-desktop #schedule .schedule{
  display:grid!important;grid-template-columns:repeat(3,minmax(0,1fr))!important;gap:14px!important;max-width:820px!important;
}
#velora-invitation-canvas.template-sage.device-desktop #schedule .schedule-item{
  min-height:130px!important;padding:18px!important;
}
#velora-invitation-canvas.template-sage .schedule-item,
#velora-invitation-canvas.template-sage .location-card,
#velora-invitation-canvas.template-sage .guestbook-card,
#velora-invitation-canvas.template-sage .rsvp-box{
  background:var(--sage-card)!important;
  border:1px solid var(--sage-line)!important;
  box-shadow:0 12px 28px rgba(68,85,71,.055)!important;
  backdrop-filter:blur(3px);
}
#velora-invitation-canvas.template-sage .schedule-item b,
#velora-invitation-canvas.template-sage .location-card b{
  color:var(--sage-ink)!important;
}
#velora-invitation-canvas.template-sage .schedule-item span,
#velora-invitation-canvas.template-sage .location-card span,
#velora-invitation-canvas.template-sage .rsvp-box p{
  color:var(--sage-muted)!important;opacity:1!important;
}
#velora-invitation-canvas.template-sage.device-tablet #story .story-content,
#velora-invitation-canvas.template-sage.device-mobile #story .story-content{
  display:flex!important;flex-direction:column!important;text-align:center!important;
}
#velora-invitation-canvas.template-sage.device-tablet #schedule .schedule,
#velora-invitation-canvas.template-sage.device-mobile #schedule .schedule{
  grid-template-columns:1fr!important;max-width:650px!important;
}
#velora-invitation-canvas.template-sage.device-tablet #story .story-photo{height:280px!important;margin-top:18px!important}
#velora-invitation-canvas.template-sage.device-mobile #story .story-photo{height:260px!important;margin-top:18px!important}
#velora-invitation-canvas.template-sage.device-mobile .hero-names{font-size:52px!important;max-width:310px!important}
#velora-invitation-canvas.template-sage.device-tablet .section{padding:50px 24px!important}
#velora-invitation-canvas.template-sage.device-mobile .section{padding:44px 20px!important}

/* ---------- PEARL EDITORIAL — V14.28 / V14.36, premium-clean floral assets ---------- */
#velora-invitation-canvas.template-epoque{
  --pearl-accent-soft:#c5ced9;
  background:#eee9e2!important;
}
#velora-invitation-canvas.template-epoque #story,
#velora-invitation-canvas.template-epoque #gallery,
#velora-invitation-canvas.template-epoque #rsvp{
  background:
    radial-gradient(circle at 50% 0%,rgba(255,255,255,.94),transparent 36%),
    radial-gradient(circle at 100% 100%,rgba(143,159,180,.07),transparent 29%),
    repeating-linear-gradient(0deg,rgba(71,83,103,.016) 0 1px,transparent 1px 4px),
    var(--pearl-paper)!important;
}
#velora-invitation-canvas.template-epoque #schedule,
#velora-invitation-canvas.template-epoque #location,
#velora-invitation-canvas.template-epoque #guestbook{
  background:
    radial-gradient(circle at 85% 9%,rgba(255,255,255,.62),transparent 27%),
    repeating-linear-gradient(0deg,rgba(71,83,103,.014) 0 1px,transparent 1px 4px),
    var(--pearl-paper-alt)!important;
}
#velora-invitation-canvas.template-epoque .section{
  color:var(--pearl-ink)!important;
}
#velora-invitation-canvas.template-epoque .section h2{
  font-family:"Playfair Display",serif!important;
  color:var(--pearl-ink)!important;
  letter-spacing:-.03em!important;
}
#velora-invitation-canvas.template-epoque .section p{
  color:var(--pearl-muted)!important;
  line-height:1.7!important;
}
#velora-invitation-canvas.template-epoque .story-photo{
  background:
    radial-gradient(circle at 28% 24%,rgba(255,255,255,.58),transparent 24%),
    linear-gradient(135deg,#dbe1d6 0%,#eef1eb 52%,#d8dee7 100%)!important;
  border:1px solid rgba(143,159,180,.28)!important;
  box-shadow:0 18px 38px rgba(67,79,96,.085)!important;
}
#velora-invitation-canvas.template-epoque .schedule-item,
#velora-invitation-canvas.template-epoque .location-card,
#velora-invitation-canvas.template-epoque .guestbook-card,
#velora-invitation-canvas.template-epoque .rsvp-box{
  background:rgba(255,255,255,.72)!important;
  border:1px solid rgba(143,159,180,.24)!important;
  box-shadow:0 13px 28px rgba(67,79,96,.055)!important;
  color:var(--pearl-ink)!important;
}
#velora-invitation-canvas.template-epoque .schedule-item b,
#velora-invitation-canvas.template-epoque .location-card b{
  color:var(--pearl-ink)!important;
}
#velora-invitation-canvas.template-epoque .schedule-item span,
#velora-invitation-canvas.template-epoque .location-card span,
#velora-invitation-canvas.template-epoque .guestbook-card span,
#velora-invitation-canvas.template-epoque .rsvp-box p{
  color:var(--pearl-muted)!important;opacity:1!important;
}
#velora-invitation-canvas.template-epoque .gallery-item{
  border:1px solid rgba(143,159,180,.22)!important;
  box-shadow:0 12px 26px rgba(67,79,96,.055)!important;
}
#velora-invitation-canvas.template-epoque.device-tablet .section{padding-left:26px!important;padding-right:26px!important}
#velora-invitation-canvas.template-epoque.device-mobile .section{padding-left:22px!important;padding-right:22px!important}
#velora-invitation-canvas.template-epoque.device-mobile .hero-names{font-size:clamp(52px,14vw,68px)!important;line-height:.95!important}
#velora-invitation-canvas.template-epoque.device-mobile .hero-kicker{font-size:13px!important;line-height:1.6!important}
#velora-invitation-canvas.template-epoque.device-mobile .hero-date{font-size:16px!important}
#velora-invitation-canvas.template-epoque.device-mobile .hero .cta{width:min(100%,370px)!important;min-height:58px!important}

/* ---------- NOIR HÉRITAGE — V14.47 final section polish ---------- */
#velora-invitation-canvas.template-noir #story,
#velora-invitation-canvas.template-noir #gallery,
#velora-invitation-canvas.template-noir #rsvp{
  background:
    repeating-linear-gradient(0deg,rgba(255,255,255,.007) 0 1px,transparent 1px 4px),
    var(--noir-section)!important;
}
#velora-invitation-canvas.template-noir #schedule,
#velora-invitation-canvas.template-noir #location,
#velora-invitation-canvas.template-noir #guestbook{
  background:
    radial-gradient(circle at 12% 15%,rgba(199,169,103,.035),transparent 30%),
    repeating-linear-gradient(0deg,rgba(255,255,255,.007) 0 1px,transparent 1px 4px),
    var(--noir-section-alt)!important;
}
#velora-invitation-canvas.template-noir .section{
  padding-top:72px!important;
  padding-bottom:72px!important;
}
#velora-invitation-canvas.template-noir .section h2{
  margin-bottom:16px!important;
}
#velora-invitation-canvas.template-noir .section h2::after{
  content:"";
  display:block;
  width:54px;
  height:1px;
  margin:16px auto 0;
  background:linear-gradient(90deg,transparent,var(--noir-accent),transparent);
  opacity:.82;
}
#velora-invitation-canvas.template-noir .section > p,
#velora-invitation-canvas.template-noir .schedule-shell > .text-center > p{
  max-width:680px!important;
  margin-left:auto!important;
  margin-right:auto!important;
  line-height:1.72!important;
}
#velora-invitation-canvas.template-noir #story{
  text-align:center!important;
}
#velora-invitation-canvas.template-noir #story .story-photo{
  margin-top:30px!important;
  border-radius:24px!important;
  border:1px solid var(--noir-line)!important;
  background:
    radial-gradient(circle at 20% 15%,rgba(199,169,103,.06),transparent 35%),
    linear-gradient(145deg,#262622,#1d1d1a)!important;
  box-shadow:0 22px 48px rgba(0,0,0,.22)!important;
}
#velora-invitation-canvas.template-noir #schedule .schedule-item{
  background:
    linear-gradient(180deg,rgba(255,255,255,.018),rgba(255,255,255,.006)),
    var(--noir-card)!important;
}
#velora-invitation-canvas.template-noir #schedule .schedule-item b{color:var(--noir-ink)!important}
#velora-invitation-canvas.template-noir #schedule .schedule-item span{color:var(--noir-muted)!important}
#velora-invitation-canvas.template-noir #gallery .gallery{gap:12px!important}
#velora-invitation-canvas.template-noir #gallery .gallery-item{
  background:
    radial-gradient(circle at 30% 20%,rgba(199,169,103,.055),transparent 34%),
    linear-gradient(145deg,#252522,#1b1b19)!important;
}
#velora-invitation-canvas.template-noir #location .location-card{
  background:
    linear-gradient(180deg,rgba(255,255,255,.018),rgba(255,255,255,.006)),
    var(--noir-card)!important;
}
#velora-invitation-canvas.template-noir #location .location-map-preview{
  background:
    radial-gradient(circle at 50% 45%,rgba(199,169,103,.055),transparent 35%),
    linear-gradient(145deg,#252522,#1b1b19)!important;
}
#velora-invitation-canvas.template-noir #rsvp .rsvp-box{
  background:
    linear-gradient(180deg,rgba(255,255,255,.019),rgba(255,255,255,.006)),
    var(--noir-card-soft)!important;
  box-shadow:0 22px 44px rgba(0,0,0,.18)!important;
}
#velora-invitation-canvas.template-noir #guestbook .guestbook-card{
  padding:24px!important;
  background:
    linear-gradient(180deg,rgba(255,255,255,.018),rgba(255,255,255,.006)),
    var(--noir-card)!important;
}
#velora-invitation-canvas.template-noir.device-tablet .section{
  padding-top:62px!important;padding-bottom:62px!important;
}
#velora-invitation-canvas.template-noir.device-mobile .section{
  padding:54px 20px!important;
}
#velora-invitation-canvas.template-noir.device-mobile .section h2{
  font-size:clamp(34px,10vw,46px)!important;
  margin-bottom:13px!important;
}
#velora-invitation-canvas.template-noir.device-mobile .section p{
  font-size:15px!important;line-height:1.72!important;
}
#velora-invitation-canvas.template-noir.device-mobile #story .story-photo{
  min-height:260px!important;border-radius:20px!important;
}
#velora-invitation-canvas.template-noir.device-mobile #gallery .gallery{gap:9px!important}
#velora-invitation-canvas.template-noir.device-mobile #gallery .gallery-item{
  min-height:128px!important;border-radius:14px!important;
}
#velora-invitation-canvas.template-noir.device-mobile #rsvp .rsvp-box,
#velora-invitation-canvas.template-noir.device-mobile #guestbook .guestbook-card,
#velora-invitation-canvas.template-noir.device-mobile #location .location-card{
  border-radius:18px!important;
}
#velora-invitation-canvas.template-noir.device-mobile #rsvp .rsvp-box{padding:22px!important}
`;

const V54_8B4_MICRO_FIDELITY_CSS = String.raw`
/* =========================================================
   VELORA PAS 8B.4 — V54 micro fidelity
   Source: V54 Template Studio / final per-template overrides.
   Goals:
   - real section stationery decor without sticker-like crops
   - V54 flow + layout modes
   - tighter typography / spacing on PC, Tablet and Telefon
   - decor density controlled from template personalization
   ========================================================= */

/* ---------- GLOBAL TEMPLATE STUDIO VARIABLES ---------- */
#velora-invitation-canvas{
  --v54-section-decor-opacity:.12;
  --v54-section-title-gap:13px;
  --v54-section-copy-width:650px;
}
#velora-invitation-canvas.tpl-decor-full{--v54-section-decor-opacity:.12}
#velora-invitation-canvas.tpl-decor-soft{--v54-section-decor-opacity:.075}
#velora-invitation-canvas.tpl-decor-minimal{--v54-section-decor-opacity:.038}
#velora-invitation-canvas.tpl-decor-none{--v54-section-decor-opacity:0}

#velora-invitation-canvas .section h2{margin-bottom:var(--v54-section-title-gap)!important}
#velora-invitation-canvas .section > p,
#velora-invitation-canvas .story-content > p{max-width:var(--v54-section-copy-width)!important}
#velora-invitation-canvas .schedule,
#velora-invitation-canvas .gallery,
#velora-invitation-canvas .v19-location-layout,
#velora-invitation-canvas .rsvp-box,
#velora-invitation-canvas .guestbook-card{position:relative;z-index:3}

/* V54 flow modes. */
#velora-invitation-canvas.tpl-flow-continuous{box-shadow:0 12px 32px rgba(32,20,12,.08)}
#velora-invitation-canvas.tpl-flow-cards{padding:12px!important;background:#e8e1d7!important}
#velora-invitation-canvas.tpl-flow-cards .hero{
  border-radius:30px!important;margin-bottom:14px!important;overflow:hidden!important;
}
#velora-invitation-canvas.tpl-flow-cards .section{
  border-radius:24px!important;margin-top:14px!important;overflow:hidden!important;
}
#velora-invitation-canvas.device-mobile.tpl-flow-cards{padding:8px!important}
#velora-invitation-canvas.device-mobile.tpl-flow-cards .hero{border-radius:24px!important;margin-bottom:9px!important}
#velora-invitation-canvas.device-mobile.tpl-flow-cards .section{border-radius:21px!important;margin-top:9px!important}

/* V54 layout modes. Desktop owns the editorial split; responsive previews stack. */
#velora-invitation-canvas.tpl-layout-classic .section{text-align:center!important}
#velora-invitation-canvas.device-desktop.tpl-layout-classic #story .story-photo{
  width:min(100%,500px)!important;margin-left:auto!important;margin-right:auto!important;
}
#velora-invitation-canvas.device-desktop.tpl-layout-editorial #story .story-content{
  display:grid!important;grid-template-columns:minmax(0,1.08fr) minmax(250px,.92fr)!important;
  grid-template-rows:auto auto!important;column-gap:30px!important;align-items:center!important;
  max-width:820px!important;margin:0 auto!important;text-align:left!important;
}
#velora-invitation-canvas.device-desktop.tpl-layout-editorial #story .story-content > h2{
  grid-column:1!important;grid-row:1!important;text-align:left!important;margin-left:0!important;margin-right:0!important;
}
#velora-invitation-canvas.device-desktop.tpl-layout-editorial #story .story-content > p{
  grid-column:1!important;grid-row:2!important;text-align:left!important;margin-left:0!important;margin-right:0!important;
}
#velora-invitation-canvas.device-desktop.tpl-layout-editorial #story .story-photo{
  grid-column:2!important;grid-row:1 / span 2!important;width:100%!important;height:350px!important;margin:0!important;
}
#velora-invitation-canvas.device-desktop.tpl-layout-editorial #schedule .schedule{
  grid-template-columns:repeat(3,minmax(0,1fr))!important;max-width:900px!important;gap:14px!important;
}
#velora-invitation-canvas.tpl-layout-luxury .section > p,
#velora-invitation-canvas.tpl-layout-luxury .story-content,
#velora-invitation-canvas.tpl-layout-luxury .schedule,
#velora-invitation-canvas.tpl-layout-luxury .gallery,
#velora-invitation-canvas.tpl-layout-luxury .v19-location-layout,
#velora-invitation-canvas.tpl-layout-luxury .rsvp-box,
#velora-invitation-canvas.tpl-layout-luxury .guestbook-card{max-width:760px!important;margin-left:auto!important;margin-right:auto!important}
#velora-invitation-canvas.tpl-layout-luxury .section{padding-top:76px!important;padding-bottom:76px!important}
#velora-invitation-canvas.device-tablet.tpl-layout-editorial #story .story-content,
#velora-invitation-canvas.device-mobile.tpl-layout-editorial #story .story-content{
  display:flex!important;flex-direction:column!important;text-align:center!important;
}
#velora-invitation-canvas.device-tablet.tpl-layout-editorial #schedule .schedule,
#velora-invitation-canvas.device-mobile.tpl-layout-editorial #schedule .schedule{grid-template-columns:1fr!important}
#velora-invitation-canvas.device-mobile.tpl-layout-luxury .section{padding-top:50px!important;padding-bottom:50px!important}

/* ---------- SAGE ATELIER: real transparent botanical stationery ---------- */
#velora-invitation-canvas.template-sage.sage-variant-eucalyptus{--v54-sage-section-art:url("/velora/templates/sage/eucalyptus.webp")}
#velora-invitation-canvas.template-sage.sage-variant-olive{--v54-sage-section-art:url("/velora/templates/sage/olive.webp")}
#velora-invitation-canvas.template-sage.sage-variant-mix{--v54-sage-section-art:url("/velora/templates/sage/mix.webp")}
#velora-invitation-canvas.template-sage .section::before,
#velora-invitation-canvas.template-sage .section::after{
  content:"";position:absolute;z-index:1;pointer-events:none;width:150px;height:170px;
  background-image:var(--v54-sage-section-art);background-repeat:no-repeat;background-size:contain;
  opacity:var(--v54-section-decor-opacity);filter:saturate(.86) contrast(.98);
}
#velora-invitation-canvas.template-sage .section::before{left:-31px;top:-25px;background-position:left top;transform:rotate(-7deg)}
#velora-invitation-canvas.template-sage .section::after{right:-33px;bottom:-27px;background-position:right bottom;transform:rotate(173deg)}
#velora-invitation-canvas.template-sage .section h2{font-size:42px!important;line-height:1.12!important;margin-bottom:14px!important}
#velora-invitation-canvas.template-sage .section p{font-size:15px!important;line-height:1.72!important}
#velora-invitation-canvas.template-sage .schedule-item{padding:18px!important}
#velora-invitation-canvas.template-sage .gallery-item{border-radius:12px!important}
#velora-invitation-canvas.device-tablet.template-sage .section::before,
#velora-invitation-canvas.device-tablet.template-sage .section::after{width:118px;height:134px}
#velora-invitation-canvas.device-mobile.template-sage .section::before,
#velora-invitation-canvas.device-mobile.template-sage .section::after{width:92px;height:108px;opacity:calc(var(--v54-section-decor-opacity) * .82)}
#velora-invitation-canvas.device-mobile.template-sage .section h2{font-size:36px!important;line-height:1.12!important}

/* ---------- ROSE GARDEN: soft editorial stationery, never hard-cropped ---------- */
#velora-invitation-canvas.template-flora.rose-flower-peony{--v54-rose-section-art:url("/velora/templates/rose/peony.webp")}
#velora-invitation-canvas.template-flora.rose-flower-rose{--v54-rose-section-art:url("/velora/templates/rose/rose.webp")}
#velora-invitation-canvas.template-flora.rose-flower-mix{--v54-rose-section-art:url("/velora/templates/rose/mix.webp")}
#velora-invitation-canvas.template-flora .section::before,
#velora-invitation-canvas.template-flora .section::after{
  content:"";position:absolute;z-index:1;pointer-events:none;width:165px;height:150px;
  background-image:var(--v54-rose-section-art);background-repeat:no-repeat;background-size:310% auto;
  opacity:.07;mix-blend-mode:multiply;
  -webkit-mask-image:radial-gradient(115% 105% at 0% 0%,#000 0 42%,rgba(0,0,0,.70) 62%,transparent 91%);
  mask-image:radial-gradient(115% 105% at 0% 0%,#000 0 42%,rgba(0,0,0,.70) 62%,transparent 91%);
}
#velora-invitation-canvas.template-flora .section::before{left:-22px;top:-17px;background-position:left top}
#velora-invitation-canvas.template-flora .section::after{
  right:-23px;bottom:-17px;background-position:right bottom;transform:rotate(180deg);
  -webkit-mask-image:radial-gradient(115% 105% at 100% 100%,#000 0 42%,rgba(0,0,0,.70) 62%,transparent 91%);
  mask-image:radial-gradient(115% 105% at 100% 100%,#000 0 42%,rgba(0,0,0,.70) 62%,transparent 91%);
}
#velora-invitation-canvas.template-flora .section h2{font-size:46px!important;line-height:1.02!important;margin-bottom:15px!important}
#velora-invitation-canvas.template-flora .section p{font-size:15px!important;line-height:1.72!important}
#velora-invitation-canvas.template-flora .schedule-item,
#velora-invitation-canvas.template-flora .location-card,
#velora-invitation-canvas.template-flora .rsvp-box,
#velora-invitation-canvas.template-flora .guestbook-card{border-radius:18px!important}
#velora-invitation-canvas.device-mobile.template-flora .section::before,
#velora-invitation-canvas.device-mobile.template-flora .section::after{width:108px;height:98px;opacity:.048;background-size:330% auto}
#velora-invitation-canvas.device-mobile.template-flora .section h2{font-size:39px!important;line-height:1.04!important}

/* ---------- PEARL EDITORIAL: two genuine transparent floral corners ---------- */
#velora-invitation-canvas.template-epoque.pearl-variant-ivory{
  --v54-pearl-section-tl:url("/velora/templates/pearl/ivory-tl.webp");--v54-pearl-section-br:url("/velora/templates/pearl/ivory-br.webp");
}
#velora-invitation-canvas.template-epoque.pearl-variant-olive{
  --v54-pearl-section-tl:url("/velora/templates/pearl/olive-tl.webp");--v54-pearl-section-br:url("/velora/templates/pearl/olive-br.webp");
}
#velora-invitation-canvas.template-epoque.pearl-variant-eucalyptus{
  --v54-pearl-section-tl:url("/velora/templates/pearl/eucalyptus-tl.webp");--v54-pearl-section-br:url("/velora/templates/pearl/eucalyptus-br.webp");
}
#velora-invitation-canvas.template-epoque .section::before,
#velora-invitation-canvas.template-epoque .section::after{
  content:"";position:absolute;z-index:1;pointer-events:none;background-repeat:no-repeat;background-size:contain;
  opacity:calc(var(--v54-section-decor-opacity) * .88);filter:drop-shadow(0 7px 18px rgba(55,64,76,.04));
}
#velora-invitation-canvas.template-epoque .section::before{
  width:150px;height:154px;left:-18px;top:-15px;background-image:var(--v54-pearl-section-tl);background-position:left top;
  -webkit-mask-image:radial-gradient(125% 115% at 0% 0%,#000 0 55%,rgba(0,0,0,.72) 75%,transparent 96%);
  mask-image:radial-gradient(125% 115% at 0% 0%,#000 0 55%,rgba(0,0,0,.72) 75%,transparent 96%);
}
#velora-invitation-canvas.template-epoque .section::after{
  width:150px;height:158px;right:-17px;bottom:-15px;background-image:var(--v54-pearl-section-br);background-position:right bottom;
  -webkit-mask-image:radial-gradient(125% 115% at 100% 100%,#000 0 55%,rgba(0,0,0,.72) 75%,transparent 96%);
  mask-image:radial-gradient(125% 115% at 100% 100%,#000 0 55%,rgba(0,0,0,.72) 75%,transparent 96%);
}
#velora-invitation-canvas.template-epoque .section h2{font-size:46px!important;line-height:1.04!important;margin-bottom:15px!important}
#velora-invitation-canvas.template-epoque .section p{font-size:15px!important;line-height:1.74!important}
#velora-invitation-canvas.template-epoque .schedule-item,
#velora-invitation-canvas.template-epoque .location-card,
#velora-invitation-canvas.template-epoque .rsvp-box,
#velora-invitation-canvas.template-epoque .guestbook-card{border-radius:16px!important}
#velora-invitation-canvas.template-epoque #gallery .gallery-item{border-radius:10px 22px 10px 22px!important}
#velora-invitation-canvas.device-tablet.template-epoque .section::before,
#velora-invitation-canvas.device-tablet.template-epoque .section::after{width:118px;height:122px}
#velora-invitation-canvas.device-mobile.template-epoque .section::before,
#velora-invitation-canvas.device-mobile.template-epoque .section::after{width:92px;height:96px;opacity:calc(var(--v54-section-decor-opacity) * .72)}
#velora-invitation-canvas.device-mobile.template-epoque .section h2{font-size:39px!important;line-height:1.06!important}

/* ---------- NOIR HÉRITAGE: restrained botanical emboss + gold rhythm ---------- */
#velora-invitation-canvas.template-noir.noir-variant-olive{--v54-noir-section-art:url("/velora/templates/noir/olive-flower.webp")}
#velora-invitation-canvas.template-noir.noir-variant-eucalyptus{--v54-noir-section-art:url("/velora/templates/noir/eucalyptus-flower.webp")}
#velora-invitation-canvas.template-noir .section::before,
#velora-invitation-canvas.template-noir .section::after{
  content:"";position:absolute;z-index:1;pointer-events:none;width:140px;height:158px;
  background-image:var(--v54-noir-section-art);background-repeat:no-repeat;background-size:contain;
  opacity:.046;filter:saturate(.82) contrast(1.04);
}
#velora-invitation-canvas.template-noir.tpl-decor-soft .section::before,
#velora-invitation-canvas.template-noir.tpl-decor-soft .section::after{opacity:.032}
#velora-invitation-canvas.template-noir.tpl-decor-minimal .section::before,
#velora-invitation-canvas.template-noir.tpl-decor-minimal .section::after{opacity:.018}
#velora-invitation-canvas.template-noir.tpl-decor-none .section::before,
#velora-invitation-canvas.template-noir.tpl-decor-none .section::after{opacity:0}
#velora-invitation-canvas.template-noir .section::before{right:-29px;top:-27px}
#velora-invitation-canvas.template-noir .section::after{left:-31px;bottom:-29px;transform:rotate(180deg)}
#velora-invitation-canvas.template-noir .section h2{font-size:50px!important;margin-bottom:18px!important}
#velora-invitation-canvas.template-noir .section h2::after{
  content:"";display:block;width:52px;height:1px;margin:15px auto 0;background:var(--noir-accent);opacity:.62;
}
#velora-invitation-canvas.template-noir .section p{font-size:15px!important;line-height:1.75!important}
#velora-invitation-canvas.template-noir .schedule-item b,
#velora-invitation-canvas.template-noir .location-card b{color:var(--noir-ink)!important}
#velora-invitation-canvas.device-mobile.template-noir .section::before,
#velora-invitation-canvas.device-mobile.template-noir .section::after{width:94px;height:108px}
#velora-invitation-canvas.device-mobile.template-noir .section h2{font-size:41px!important;line-height:1.04!important}
#velora-invitation-canvas.device-mobile.template-noir .section h2::after{width:42px;margin-top:12px}

/* ---------- RESPONSIVE MICRO-RHYTHM ---------- */
#velora-invitation-canvas.device-tablet .section{padding-top:54px!important;padding-bottom:54px!important}
#velora-invitation-canvas.device-mobile .section{padding-top:44px!important;padding-bottom:44px!important}
#velora-invitation-canvas.device-mobile .schedule{gap:10px!important;margin-top:22px!important}
#velora-invitation-canvas.device-mobile .schedule-item{padding:15px!important}
#velora-invitation-canvas.device-mobile .gallery{margin-top:22px!important}
#velora-invitation-canvas.device-mobile .v19-location-layout{margin-top:22px!important}
#velora-invitation-canvas.device-mobile .rsvp-box,
#velora-invitation-canvas.device-mobile .guestbook-card{margin-top:22px!important;padding:20px!important}
`;

function getTemplateDefinition(key: string) {
  return (
    TEMPLATE_DEFINITIONS.find(
      (template) => template.key === key
    ) || TEMPLATE_DEFINITIONS[0]
  );
}

function templateTierRank(tier: TemplateTier) {
  if (tier === "PRO") {
    return 2;
  }

  if (tier === "PREMIUM") {
    return 1;
  }

  return 0;
}

function currentPlanRank(plan: string) {
  const normalized = plan.toUpperCase();

  if (normalized === "PRO") {
    return 2;
  }

  if (normalized === "PREMIUM") {
    return 1;
  }

  return 0;
}

function hexToRgba(
  hex: string,
  opacity: number
) {
  const normalized = hex.replace("#", "");

  if (!/^[0-9a-fA-F]{6}$/.test(normalized)) {
    return `rgba(23, 23, 23, ${opacity})`;
  }

  const red = parseInt(normalized.slice(0, 2), 16);
  const green = parseInt(normalized.slice(2, 4), 16);
  const blue = parseInt(normalized.slice(4, 6), 16);

  return `rgba(${red}, ${green}, ${blue}, ${opacity})`;
}

function Icon({
  name,
  className = "h-[18px] w-[18px]",
}: {
  name:
    | "back"
    | "eye"
    | "save"
    | "send"
    | "dashboard"
    | "users"
    | "content"
    | "template"
    | "palette"
    | "images"
    | "help"
    | "desktop"
    | "tablet"
    | "mobile"
    | "menu"
    | "close"
    | "undo"
    | "redo"
    | "sliders"
    | "pencil"
    | "arrow-up"
    | "arrow-down"
    | "trash"
    | "check"
    | "external"
    | "copy";
  className?: string;
}) {
  const props = {
    className,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.8,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true,
  };

  if (name === "back") {
    return (
      <svg {...props}>
        <path d="M19 12H5" />
        <path d="m12 19-7-7 7-7" />
      </svg>
    );
  }

  if (name === "menu") {
    return (
      <svg {...props}>
        <path d="M4 7h16" />
        <path d="M4 12h16" />
        <path d="M4 17h16" />
      </svg>
    );
  }

  if (name === "close") {
    return (
      <svg {...props}>
        <path d="m6 6 12 12" />
        <path d="m18 6-12 12" />
      </svg>
    );
  }

  if (name === "check") {
    return (
      <svg {...props}>
        <path d="m5 12 4 4L19 6" />
      </svg>
    );
  }

  if (name === "external") {
    return (
      <svg {...props}>
        <path d="M14 5h5v5" />
        <path d="m19 5-9 9" />
        <path d="M19 13v5a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1h5" />
      </svg>
    );
  }

  if (name === "copy") {
    return (
      <svg {...props}>
        <rect x="8" y="8" width="11" height="11" rx="2" />
        <path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2" />
      </svg>
    );
  }

  if (name === "undo") {
    return (
      <svg {...props}>
        <path d="M9 7 4.5 11.5 9 16" />
        <path d="M5 11.5h8.25a6.25 6.25 0 0 1 6.25 6.25" />
      </svg>
    );
  }

  if (name === "redo") {
    return (
      <svg {...props}>
        <path d="m15 7 4.5 4.5L15 16" />
        <path d="M19 11.5h-8.25a6.25 6.25 0 0 0-6.25 6.25" />
      </svg>
    );
  }

  if (name === "sliders") {
    return (
      <svg {...props}>
        <path d="M4 21v-7" />
        <path d="M4 10V3" />
        <path d="M12 21v-9" />
        <path d="M12 8V3" />
        <path d="M20 21v-5" />
        <path d="M20 12V3" />
        <path d="M1 14h6" />
        <path d="M9 8h6" />
        <path d="M17 16h6" />
      </svg>
    );
  }

  if (name === "pencil") {
    return (
      <svg {...props}>
        <path d="M12 20h9" />
        <path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L8 18l-4 1 1-4Z" />
      </svg>
    );
  }

  if (name === "arrow-up") {
    return (
      <svg {...props}>
        <path d="m18 15-6-6-6 6" />
      </svg>
    );
  }

  if (name === "arrow-down") {
    return (
      <svg {...props}>
        <path d="m6 9 6 6 6-6" />
      </svg>
    );
  }

  if (name === "trash") {
    return (
      <svg {...props}>
        <path d="M3 6h18" />
        <path d="M8 6V4h8v2" />
        <path d="m19 6-1 14H6L5 6" />
        <path d="M10 11v5M14 11v5" />
      </svg>
    );
  }

  if (name === "eye") {
    return (
      <svg {...props}>
        <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" />
        <circle cx="12" cy="12" r="3" />
      </svg>
    );
  }

  if (name === "save") {
    return (
      <svg {...props}>
        <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2Z" />
        <path d="M17 21v-8H7v8" />
        <path d="M7 3v5h8" />
      </svg>
    );
  }

  if (name === "send") {
    return (
      <svg {...props}>
        <path d="m22 2-7 20-4-9-9-4Z" />
        <path d="M22 2 11 13" />
      </svg>
    );
  }

  if (name === "dashboard") {
    return (
      <svg {...props}>
        <rect
          x="3"
          y="3"
          width="7"
          height="7"
          rx="1"
        />
        <rect
          x="14"
          y="3"
          width="7"
          height="7"
          rx="1"
        />
        <rect
          x="3"
          y="14"
          width="7"
          height="7"
          rx="1"
        />
        <rect
          x="14"
          y="14"
          width="7"
          height="7"
          rx="1"
        />
      </svg>
    );
  }

  if (name === "users") {
    return (
      <svg {...props}>
        <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
        <circle cx="9" cy="7" r="4" />
        <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
        <path d="M16 3.13a4 4 0 0 1 0 7.75" />
      </svg>
    );
  }

  if (name === "content") {
    return (
      <svg {...props}>
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z" />
        <path d="M14 2v6h6" />
        <path d="M8 13h8M8 17h6" />
      </svg>
    );
  }

  if (name === "template") {
    return (
      <svg {...props}>
        <rect
          x="3"
          y="3"
          width="18"
          height="18"
          rx="2"
        />
        <path d="M3 9h18M9 21V9" />
      </svg>
    );
  }

  if (name === "palette") {
    return (
      <svg {...props}>
        <circle
          cx="13.5"
          cy="6.5"
          r=".5"
        />
        <circle
          cx="17.5"
          cy="10.5"
          r=".5"
        />
        <circle
          cx="8.5"
          cy="7.5"
          r=".5"
        />
        <circle
          cx="6.5"
          cy="12.5"
          r=".5"
        />

        <path d="M12 2a10 10 0 0 0 0 20h1.2a2 2 0 0 0 1.8-2.9 2 2 0 0 1 1.8-2.9H18A4 4 0 0 0 22 12 10 10 0 0 0 12 2Z" />
      </svg>
    );
  }

  if (name === "images") {
    return (
      <svg {...props}>
        <rect
          x="3"
          y="3"
          width="18"
          height="18"
          rx="2"
        />
        <circle
          cx="8.5"
          cy="8.5"
          r="1.5"
        />
        <path d="m21 15-5-5L5 21" />
      </svg>
    );
  }

  if (name === "help") {
    return (
      <svg {...props}>
        <circle
          cx="12"
          cy="12"
          r="10"
        />

        <path d="M9.1 9a3 3 0 1 1 5.7 1.3c-.8 1.2-2.8 1.5-2.8 3.2" />

        <path d="M12 17h.01" />
      </svg>
    );
  }

  if (name === "desktop") {
    return (
      <svg {...props}>
        <rect
          x="3"
          y="4"
          width="18"
          height="12"
          rx="1.5"
        />
        <path d="M8 20h8M12 16v4" />
      </svg>
    );
  }

  if (name === "tablet") {
    return (
      <svg {...props}>
        <rect
          x="5"
          y="2.5"
          width="14"
          height="19"
          rx="2"
        />
        <path d="M11 18.5h2" />
      </svg>
    );
  }

  return (
    <svg {...props}>
      <rect
        x="7"
        y="2.5"
        width="10"
        height="19"
        rx="2"
      />
      <path d="M11 18.5h2" />
    </svg>
  );
}

export default function InvitationBuilderShell({
  weddingId,
  coupleName,
  eventDateLabel,
  plan,
  invitationExists,
  invitationStatus,
  draftVersion,
  document,
}: InvitationBuilderShellProps) {
  const router = useRouter();
  const weddingBase =
    `/app/weddings/${weddingId}`;

  /*
   * Documentul invitației devine acum STATE.
   *
   * Asta înseamnă că atunci când scriem
   * într-un input, preview-ul se schimbă
   * instant fără refresh.
   */
  const [
    draftDocument,
    setDraftDocument,
  ] =
    useState<BuilderInvitationDocument>(
      document as BuilderInvitationDocument
    );

  const [device, setDevice] =
    useState<DeviceType>("desktop");

  /*
   * PAS 8C.1 — device policy pentru Builder-ul real.
   *
   * Pe telefon edităm doar varianta Telefon.
   * PC / Tabletă rămân disponibile ca PREVIEW scalat, astfel încât
   * utilizatorul să poată verifica invitația fără să vadă layout-ul
   * desktop înghesuit artificial în lățimea telefonului.
   */
  const [isCompactViewport, setIsCompactViewport] = useState(false);
  const [viewportWidth, setViewportWidth] = useState(0);
  const devicePolicyInitializedRef = useRef(false);
  const lastCompactViewportRef = useRef(false);

  const [guideOpen, setGuideOpen] = useState(false);
  const [sectionLibraryOpen, setSectionLibraryOpen] = useState(false);
  const [sectionLibrarySearch, setSectionLibrarySearch] = useState("");
  const [sectionLibraryFilter, setSectionLibraryFilter] =
    useState<"all" | ExtraSectionCategory>("all");
  const [selectedExtraSectionId, setSelectedExtraSectionId] =
    useState<string | null>(null);

  useEffect(() => {
    const media = window.matchMedia("(max-width: 960px)");

    const syncViewport = () => {
      const compact = media.matches;
      const firstRun = !devicePolicyInitializedRef.current;
      const enteredCompact =
        compact && !lastCompactViewportRef.current;

      setIsCompactViewport(compact);
      setViewportWidth(window.innerWidth);

      /*
       * Telefonul devine modul implicit doar:
       * - la prima încărcare pe un ecran compact;
       * - când trecem REAL din desktop în breakpoint-ul mobil.
       *
       * Nu mai resetăm device-ul la fiecare resize. Chrome Android poate
       * emite resize-uri când preview-ul PC este scalat / bara browserului
       * se schimbă, iar asta era cauza revenirii după 2-3 secunde la Telefon.
       */
      if (compact && (firstRun || enteredCompact)) {
        setDevice("mobile");
      }

      lastCompactViewportRef.current = compact;
      devicePolicyInitializedRef.current = true;
    };

    syncViewport();
    media.addEventListener("change", syncViewport);
    window.addEventListener("resize", syncViewport);

    return () => {
      media.removeEventListener("change", syncViewport);
      window.removeEventListener("resize", syncViewport);
    };
  }, []);

  useEffect(() => {
    if (!isCompactViewport) {
      return;
    }

    try {
      const neverShow =
        window.localStorage.getItem(
          "veloraBuilderGuideSeen"
        ) === "1";
      const seenThisSession =
        window.sessionStorage.getItem(
          "veloraBuilderGuideSession"
        ) === "1";

      if (!neverShow && !seenThisSession) {
        const timer = window.setTimeout(
          () => setGuideOpen(true),
          450
        );

        return () => window.clearTimeout(timer);
      }
    } catch {
      const timer = window.setTimeout(
        () => setGuideOpen(true),
        450
      );

      return () => window.clearTimeout(timer);
    }
  }, [isCompactViewport]);

  const [
    previewOpen,
    setPreviewOpen,
  ] =
    useState(false);

  const [previewDevice, setPreviewDevice] =
    useState<DeviceType>("desktop");

  const [publishCheckOpen, setPublishCheckOpen] =
    useState(false);

  const [currentInvitationStatus, setCurrentInvitationStatus] =
    useState(invitationStatus);

  const [publishState, setPublishState] =
    useState<PublishState>("idle");

  const [publishError, setPublishError] =
    useState("");

  const [lastPublishedVersion, setLastPublishedVersion] =
    useState<number | null>(null);

  const [lastPublishedAt, setLastPublishedAt] =
    useState<string | null>(null);

  const [publicSlug, setPublicSlug] =
    useState<string | null>(null);

  const [publicLinkCopied, setPublicLinkCopied] =
    useState(false);

  const [unpublishing, setUnpublishing] =
    useState(false);

  const [unpublishError, setUnpublishError] =
    useState("");

  const publicInvitationPath = publicSlug
    ? `/invite/${encodeURIComponent(publicSlug)}`
    : null;

  useEffect(() => {
    if (currentInvitationStatus !== "published") {
      setPublicSlug(null);
      return;
    }

    let cancelled = false;

    async function loadPublicLink() {
      try {
        const response = await fetch(
          `/api/weddings/${weddingId}/invitation/public-link`,
          { cache: "no-store" }
        );
        const result = await response.json();

        if (cancelled || !response.ok || !result.ok) {
          return;
        }

        if (typeof result.slug === "string" && result.slug.trim()) {
          setPublicSlug(result.slug.trim());
        }

        const loadedPublishedVersion = Number(result.publishedVersion);
        if (Number.isFinite(loadedPublishedVersion)) {
          setLastPublishedVersion(loadedPublishedVersion);
        }

        if (typeof result.publishedAt === "string" && result.publishedAt) {
          setLastPublishedAt(result.publishedAt);
        }
      } catch {
        // Linkul LIVE este un ajutor de UI; Builder-ul rămâne funcțional și fără el.
      }
    }

    loadPublicLink();

    return () => {
      cancelled = true;
    };
  }, [currentInvitationStatus, weddingId]);

  useEffect(() => {
    if (!previewOpen && !publishCheckOpen) {
      return;
    }

    const html = window.document.documentElement;
    const body = window.document.body;
    const previousHtmlOverflow = html.style.overflow;
    const previousBodyOverflow = body.style.overflow;

    html.style.overflow = "hidden";
    body.style.overflow = "hidden";

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") {
        return;
      }

      if (publishCheckOpen) {
        setPublishCheckOpen(false);
        return;
      }

      setPreviewOpen(false);
    };

    window.addEventListener("keydown", onKeyDown);

    return () => {
      html.style.overflow = previousHtmlOverflow;
      body.style.overflow = previousBodyOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [previewOpen, publishCheckOpen]);

  const [
    selectedSection,
    setSelectedSection,
  ] =
    useState<
      InvitationSectionKey | "hero"
    >("hero");

  const [
    builderPanel,
    setBuilderPanel,
  ] =
    useState<BuilderPanel>("content");

  const [
    templatePanelTab,
    setTemplatePanelTab,
  ] = useState<TemplatePanelTab>("models");

  const [
    templateCollection,
    setTemplateCollection,
  ] = useState<TemplateCollection>("essential");

  const historyStackRef = useRef<string[]>([
    JSON.stringify(document),
  ]);
  const historyIndexRef = useRef(0);
  const historyTimerRef = useRef<number | null>(null);
  const restoringHistoryRef = useRef(false);

  const [canUndo, setCanUndo] = useState(false);
  const [canRedo, setCanRedo] = useState(false);
  const [historyFeedback, setHistoryFeedback] = useState("");

  /*
   * V54 responsive shell:
   * - meniul Builder devine drawer pe <= 960px
   * - Inspectorul devine bottom sheet pe <= 960px
   */
  const [
    mobileBuilderMenuOpen,
    setMobileBuilderMenuOpen,
  ] = useState(false);

  const [
    mobileInspectorOpen,
    setMobileInspectorOpen,
  ] = useState(false);

  /*
   * Selectare directă în preview, ca în V54.
   * Elementele principale Hero + Story duc direct la controlul corect.
   */
  const [
    pendingInspectorFocus,
    setPendingInspectorFocus,
  ] = useState<string | null>(null);

  function isMobileBuilderViewport() {
    return (
      typeof window !== "undefined" &&
      window.matchMedia("(max-width: 960px)").matches
    );
  }

  function isReadOnlyDevicePreview() {
    return isMobileBuilderViewport() && device !== "mobile";
  }

  function returnToMobileEditing(message = true) {
    setDevice("mobile");

    if (message) {
      showHistoryMessage("Editarea continuă în modul Telefon.");
    }
  }

  function selectPreviewDevice(nextDevice: DeviceType) {
    setMobileInspectorOpen(false);
    setMobileBuilderMenuOpen(false);
    setDevice(nextDevice);

    if (
      isMobileBuilderViewport() &&
      nextDevice !== "mobile"
    ) {
      showHistoryMessage(
        nextDevice === "desktop"
          ? "Preview PC · editarea este disponibilă pe PC."
          : "Preview Tabletă · editarea este disponibilă pe PC."
      );
    }
  }

  function openFinalPreview() {
    setMobileBuilderMenuOpen(false);
    setMobileInspectorOpen(false);
    setSectionLibraryOpen(false);
    setGuideOpen(false);
    setPublishCheckOpen(false);
    setPreviewDevice(
      isMobileBuilderViewport()
        ? "mobile"
        : device
    );
    setPreviewOpen(true);
  }

  function closeFinalPreview() {
    setPreviewOpen(false);
  }

  function openPublishCheck() {
    setMobileBuilderMenuOpen(false);
    setMobileInspectorOpen(false);
    setSectionLibraryOpen(false);
    setGuideOpen(false);
    setPreviewOpen(false);
    setPublishCheckOpen(true);
  }

  function openSectionEditor(
    section: InvitationSectionKey | "hero"
  ) {
    setBuilder2InspectorOpen(true);
    if (isReadOnlyDevicePreview()) {
      showHistoryMessage(
        "Acesta este doar preview. Revino la Telefon pentru editare."
      );
      return;
    }

    setSelectedExtraSectionId(null);
    setBuilderPanel("content");
    setSelectedSection(section);
    setMobileBuilderMenuOpen(false);

    if (isMobileBuilderViewport()) {
      setMobileInspectorOpen(true);
    }
  }

  function openBuilderPanel(
    panel: BuilderPanel
  ) {
    setBuilder2InspectorOpen(panel !== "content");
    if (isReadOnlyDevicePreview()) {
      returnToMobileEditing(false);
      showHistoryMessage("Am revenit la Telefon pentru editare.");
    }

    if (panel === "templates") {
      setTemplatePanelTab("models");
    }

    setBuilderPanel(panel);
    setMobileBuilderMenuOpen(false);

    if (
      panel !== "content" &&
      isMobileBuilderViewport()
    ) {
      setMobileInspectorOpen(true);
    }
  }

  function openTemplateCustomization() {
    if (isReadOnlyDevicePreview()) {
      returnToMobileEditing(false);
      showHistoryMessage("Personalizarea se face în modul Telefon pe mobil.");
    }
    setPreviewTemplateKey(null);
    setPreviewTemplateVariant(null);
    setBuilderPanel("templates");
    setTemplatePanelTab("style");
    setMobileBuilderMenuOpen(false);
    setPendingInspectorFocus(null);

    if (isMobileBuilderViewport()) {
      setMobileInspectorOpen(true);
    }
  }

  function openBuilderGuide() {
    setMobileBuilderMenuOpen(false);
    setMobileInspectorOpen(false);
    setSectionLibraryOpen(false);
    setGuideOpen(true);
  }

  function dismissBuilderGuide(
    neverShow: boolean
  ) {
    setGuideOpen(false);

    try {
      if (neverShow) {
        window.localStorage.setItem(
          "veloraBuilderGuideSeen",
          "1"
        );
      } else {
        window.sessionStorage.setItem(
          "veloraBuilderGuideSession",
          "1"
        );
      }
    } catch {
      // Storage poate fi blocat în unele browsere private.
    }
  }

  function openSectionLibrary() {
    if (isReadOnlyDevicePreview()) {
      returnToMobileEditing(false);
    }

    setMobileBuilderMenuOpen(false);
    setMobileInspectorOpen(false);
    setGuideOpen(false);
    setSectionLibrarySearch("");
    setSectionLibraryFilter("all");
    setSectionLibraryOpen(true);
  }

  function openExtraSectionEditor(
    id: string
  ) {
    setBuilder2InspectorOpen(true);
    if (isReadOnlyDevicePreview()) {
      showHistoryMessage(
        "Acesta este doar preview. Revino la Telefon pentru editare."
      );
      return;
    }

    setSelectedExtraSectionId(id);
    setBuilderPanel("content");
    setMobileBuilderMenuOpen(false);

    if (isMobileBuilderViewport()) {
      setMobileInspectorOpen(true);
    }
  }

  function addExtraSection(
    type: ExtraSectionType
  ) {
    const definition =
      EXTRA_SECTION_DEFINITIONS.find(
        (item) => item.type === type
      );

    if (!definition) {
      return;
    }

    if (
      currentPlanRank(plan) <
      extraSectionTierRank(definition.tier)
    ) {
      showHistoryMessage(
        `${definition.name} necesită planul ${definition.tier}.`
      );
      return;
    }

    const existing =
      getExtraSections(
        draftDocument
      ).find(
        (section) => section.type === type
      );

    if (existing) {
      setSectionLibraryOpen(false);
      openExtraSectionEditor(existing.id);
      showHistoryMessage(
        `${definition.name} este deja în invitație.`
      );
      return;
    }

    const created =
      createDefaultExtraSection(type);

    setDraftDocument(
      (currentDocument) =>
        ({
          ...currentDocument,
          extra_sections: [
            ...getExtraSections(
              currentDocument
            ),
            created,
          ],
          section_order: [
            ...getUnifiedSectionOrder(
              currentDocument
            ),
            created.id,
          ],
        }) as BuilderInvitationDocument
    );

    setEditRevision(
      (current) => current + 1
    );
    setSaveState("pending");
    setSectionLibraryOpen(false);
    setSelectedExtraSectionId(created.id);
    setBuilderPanel("content");

    if (isMobileBuilderViewport()) {
      setMobileInspectorOpen(true);
    }

    showHistoryMessage(
      `${definition.name} a fost adăugată.`
    );
  }

  function updateExtraSection(
    id: string,
    patch: Partial<ExtraSectionInstance>
  ) {
    setDraftDocument(
      (currentDocument) =>
        ({
          ...currentDocument,
          extra_sections:
            getExtraSections(
              currentDocument
            ).map((section) =>
              section.id === id
                ? {
                    ...section,
                    ...patch,
                  }
                : section
            ),
        }) as BuilderInvitationDocument
    );

    setEditRevision(
      (current) => current + 1
    );
    setSaveState("pending");
  }

  function updateExtraSectionSetting(
    id: string,
    key: string,
    value: unknown
  ) {
    const section =
      getExtraSections(
        draftDocument
      ).find(
        (item) => item.id === id
      );

    if (!section) {
      return;
    }

    updateExtraSection(id, {
      settings: {
        ...section.settings,
        [key]: value,
      },
    });
  }

  function removeExtraSection(
    id: string
  ) {
    setDraftDocument(
      (currentDocument) =>
        ({
          ...currentDocument,
          extra_sections:
            getExtraSections(
              currentDocument
            ).filter(
              (section) =>
                section.id !== id
            ),
          section_order:
            getUnifiedSectionOrder(
              currentDocument
            ).filter(
              (sectionId) => sectionId !== id
            ),
        }) as BuilderInvitationDocument
    );

    setSelectedExtraSectionId(null);
    setEditRevision(
      (current) => current + 1
    );
    setSaveState("pending");
    setMobileInspectorOpen(false);
    showHistoryMessage(
      "Secțiunea a fost eliminată."
    );
  }

  function moveInvitationSection(
    id: string,
    direction: -1 | 1
  ) {
    const currentOrder =
      getUnifiedSectionOrder(draftDocument);
    const currentIndex =
      currentOrder.indexOf(id);
    const targetIndex =
      currentIndex + direction;

    if (
      currentIndex < 0 ||
      targetIndex < 0 ||
      targetIndex >= currentOrder.length
    ) {
      showHistoryMessage(
        "Secțiunea este deja la limită."
      );
      return;
    }

    const nextOrder = [...currentOrder];
    [nextOrder[currentIndex], nextOrder[targetIndex]] = [
      nextOrder[targetIndex],
      nextOrder[currentIndex],
    ];

    setDraftDocument((currentDocument) => ({
      ...currentDocument,
      section_order: nextOrder,
      sections: {
        ...currentDocument.sections,
        order: nextOrder.filter(isCoreSectionId),
      },
    }));

    setEditRevision((current) => current + 1);
    setSaveState("pending");
    showHistoryMessage(
      "Ordinea secțiunilor a fost actualizată."
    );
  }

  function openSectionFieldEditor(
    section: InvitationSectionKey | "hero",
    field: string
  ) {
    setPendingInspectorFocus(field);
    openSectionEditor(section);
  }

  useEffect(() => {
    if (!pendingInspectorFocus) {
      return;
    }

    const timeoutId = window.setTimeout(() => {
      const inspector = window.document.getElementById(
        "velora-builder-inspector"
      );

      const target = inspector?.querySelector<HTMLElement>(
        `[data-inspector-field="${pendingInspectorFocus}"]`
      );

      if (target) {
        target.scrollIntoView({
          block: "center",
          behavior: isMobileBuilderViewport() ? "auto" : "smooth",
        });

        if (
          target instanceof HTMLInputElement ||
          target instanceof HTMLTextAreaElement ||
          target instanceof HTMLSelectElement
        ) {
          try {
            target.focus({ preventScroll: true });
          } catch {
            target.focus();
          }
        }
      }

      setPendingInspectorFocus(null);
    }, isMobileBuilderViewport() ? 180 : 40);

    return () => window.clearTimeout(timeoutId);
  }, [
    pendingInspectorFocus,
    builderPanel,
    selectedSection,
    mobileInspectorOpen,
  ]);

  function closeMobileBuilderPanels() {
    setMobileBuilderMenuOpen(false);
    setMobileInspectorOpen(false);
  }

  function syncHistoryButtons() {
    const index = historyIndexRef.current;
    const length = historyStackRef.current.length;
    setCanUndo(index > 0);
    setCanRedo(index >= 0 && index < length - 1);
  }

  function commitHistorySnapshot(snapshot = JSON.stringify(draftDocument)) {
    const stack = historyStackRef.current;
    const index = historyIndexRef.current;

    if (stack[index] === snapshot) {
      syncHistoryButtons();
      return;
    }

    const nextStack = stack.slice(0, index + 1);
    nextStack.push(snapshot);

    if (nextStack.length > 18) {
      nextStack.shift();
    }

    historyStackRef.current = nextStack;
    historyIndexRef.current = nextStack.length - 1;
    syncHistoryButtons();
  }

  function showHistoryMessage(message: string) {
    setHistoryFeedback(message);

    window.setTimeout(() => {
      setHistoryFeedback((current) =>
        current === message ? "" : current
      );
    }, 1600);
  }

  function restoreHistorySnapshot(snapshot: string) {
    try {
      const restored = JSON.parse(snapshot) as VeloraInvitationDocumentV1;
      restoringHistoryRef.current = true;
      setPreviewTemplateKey(null);
      setPreviewTemplateVariant(null);
      setDraftDocument(restored);
      setEditRevision((current) => current + 1);
      setSaveState("pending");
    } catch {
      showHistoryMessage("Istoricul nu a putut fi restaurat.");
    }
  }

  function undoBuilder() {
    if (historyTimerRef.current !== null) {
      window.clearTimeout(historyTimerRef.current);
      historyTimerRef.current = null;
    }

    const currentSnapshot = JSON.stringify(draftDocument);
    if (
      historyStackRef.current[historyIndexRef.current] !== currentSnapshot
    ) {
      commitHistorySnapshot(currentSnapshot);
    }

    if (historyIndexRef.current <= 0) {
      showHistoryMessage("Nu mai există modificări de anulat.");
      return;
    }

    historyIndexRef.current -= 1;
    restoreHistorySnapshot(
      historyStackRef.current[historyIndexRef.current]
    );
    syncHistoryButtons();
    showHistoryMessage("Modificarea a fost anulată.");
  }

  function redoBuilder() {
    if (historyTimerRef.current !== null) {
      window.clearTimeout(historyTimerRef.current);
      historyTimerRef.current = null;
    }

    if (
      historyIndexRef.current >=
      historyStackRef.current.length - 1
    ) {
      showHistoryMessage("Nu există modificări de refăcut.");
      return;
    }

    historyIndexRef.current += 1;
    restoreHistorySnapshot(
      historyStackRef.current[historyIndexRef.current]
    );
    syncHistoryButtons();
    showHistoryMessage("Modificarea a fost refăcută.");
  }

  /*
   * Preview pentru template-urile sau variantele
   * care nu sunt incluse în planul curent.
   *
   * Ca în V54, preview-ul este permis fără
   * să salvăm accidental o opțiune blocată.
   */
  const [
    previewTemplateKey,
    setPreviewTemplateKey,
  ] =
    useState<TemplateKey | null>(null);

  const [
    previewTemplateVariant,
    setPreviewTemplateVariant,
  ] =
    useState<string | null>(null);

  /*
   * Media Library V54, dar acum pe date reale din Supabase Storage.
   */
  const [
    mediaAssets,
    setMediaAssets,
  ] = useState<VeloraMediaAsset[]>([]);

  const [
    mediaLoading,
    setMediaLoading,
  ] = useState(false);

  const [
    mediaUploading,
    setMediaUploading,
  ] = useState(false);

  const [
    mediaError,
    setMediaError,
  ] = useState("");

  const [
    selectedMediaId,
    setSelectedMediaId,
  ] = useState<string | null>(null);

  const [
    mediaSearch,
    setMediaSearch,
  ] = useState("");

  /*
   * Media contextuală:
   * dacă utilizatorul deschide Media din Hero / Story / Galerie,
   * știm direct unde trebuie aplicată fotografia aleasă.
   */
  const [
    mediaContextTarget,
    setMediaContextTarget,
  ] = useState<MediaContextTarget | null>(null);

  const [
    mediaLimits,
    setMediaLimits,
  ] = useState({
    files: plan === "PRO" ? 100 : plan === "PREMIUM" ? 30 : 5,
    storageMb: plan === "PRO" ? 10240 : plan === "PREMIUM" ? 2048 : 100,
  });

  const [
    mediaUsage,
    setMediaUsage,
  ] = useState({
    files: 0,
    bytes: 0,
  });


  /*
   * Starea inițializării Builder-ului.
   */
  const [
    initState,
    setInitState,
  ] =
    useState<BuilderInitState>(
      "syncing"
    );

  const [
    initError,
    setInitError,
  ] =
    useState("");

  /*
   * Starea autosave-ului.
   */
  const [
    saveState,
    setSaveState,
  ] =
    useState<SaveState>("saved");

  const [
    saveError,
    setSaveError,
  ] =
    useState("");

  /*
   * Versiunea reală a draftului.
   */
  const [
    currentDraftVersion,
    setCurrentDraftVersion,
  ] = useState(draftVersion);

  /*
   * După /init știm sigur că invitația există.
   */
  const [
    hasInvitation,
    setHasInvitation,
  ] =
    useState(invitationExists);

  /*
   * Creștem acest număr doar atunci
   * când UTILIZATORUL modifică ceva.
   *
   * Astfel nu salvăm inutil imediat
   * după simpla deschidere a paginii.
   */
  const [
    editRevision,
    setEditRevision,
  ] =
    useState(0);

  /*
   * VELORA BLOOM 4C.8 — COUPLE IDENTITY SYNC
   *
   * `coupleName` vine din wedding-ul real.
   * Când numele mirilor se schimbă în Wedding Settings,
   * Bloom preia identitatea nouă la deschiderea Builder-ului
   * sau când utilizatorul trece pe template-ul Bloom.
   *
   * Nu depindem de draftDocument.hero.names intenționat:
   * după sincronizare, utilizatorul poate personaliza textul
   * fără să fie rescris la fiecare tastă.
   */
  useEffect(() => {
    const syncedCoupleName = coupleName.trim();

    /* VELORA STEP 5.2E1 — SIGNATURE COUPLE IDENTITY SYNC */
    const shouldSyncSignatureIdentity =
      draftDocument.template.key === "bloom" ||
      draftDocument.template.key === "maison";

    if (
      !syncedCoupleName ||
      !shouldSyncSignatureIdentity ||
      draftDocument.hero.names.trim() === syncedCoupleName
    ) {
      return;
    }

    setDraftDocument((currentDocument) => ({
      ...currentDocument,
      hero: {
        ...currentDocument.hero,
        names: syncedCoupleName,
      },
    }));

    setEditRevision((current) => current + 1);
    setSaveState("pending");
  }, [coupleName, draftDocument.template.key]);

  useEffect(() => {
    if (restoringHistoryRef.current) {
      restoringHistoryRef.current = false;
      return;
    }

    if (editRevision === 0) {
      return;
    }

    if (historyTimerRef.current !== null) {
      window.clearTimeout(historyTimerRef.current);
    }

    historyTimerRef.current = window.setTimeout(() => {
      commitHistorySnapshot(JSON.stringify(draftDocument));
      historyTimerRef.current = null;
    }, 720);

    return () => {
      if (historyTimerRef.current !== null) {
        window.clearTimeout(historyTimerRef.current);
        historyTimerRef.current = null;
      }
    };
    // History intentionally follows the canonical draft document.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [draftDocument, editRevision]);

  /*
   * Când Builder-ul este deschis efectiv,
   * apelăm endpoint-ul /init.
   */
  useEffect(() => {
    let cancelled = false;

    async function initializeBuilder() {
      try {
        const response =
          await fetch(
            `/api/weddings/${weddingId}/invitation/init`,
            {
              method: "POST",
            }
          );

        const result =
          await response.json();

        if (
          !response.ok ||
          !result.ok
        ) {
          throw new Error(
            result.error ||
              "Builder-ul nu a putut fi inițializat."
          );
        }

        if (!cancelled) {
          setHasInvitation(true);
          setInitState("ready");
        }
      } catch (error) {
        if (cancelled) {
          return;
        }

        setInitState("error");

        setInitError(
          error instanceof Error
            ? error.message
            : "A apărut o eroare."
        );
      }
    }

    initializeBuilder();

    return () => {
      cancelled = true;
    };
  }, [weddingId]);

  async function loadMediaLibrary() {
    setMediaLoading(true);
    setMediaError("");

    try {
      const response = await fetch(
        `/api/weddings/${weddingId}/media`,
        { method: "GET" }
      );

      const result =
        (await response.json()) as MediaLibraryResponse;

      if (!response.ok || !result.ok) {
        throw new Error(
          result.error || "Media Library nu a putut fi încărcată."
        );
      }

      const nextAssets = result.assets || [];
      setMediaAssets(nextAssets);
      setMediaLimits({
        files: result.limits?.files ?? mediaLimits.files,
        storageMb: result.limits?.storageMb ?? mediaLimits.storageMb,
      });
      setMediaUsage({
        files: result.usage?.files ?? nextAssets.length,
        bytes: result.usage?.bytes ?? 0,
      });

      setSelectedMediaId((current) => {
        if (current && nextAssets.some((asset) => asset.id === current)) {
          return current;
        }

        return nextAssets[0]?.id || null;
      });
    } catch (error) {
      setMediaError(
        error instanceof Error
          ? error.message
          : "Media Library nu a putut fi încărcată."
      );
    } finally {
      setMediaLoading(false);
    }
  }

  useEffect(() => {
    if (initState !== "ready") {
      return;
    }

    loadMediaLibrary();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initState, weddingId]);

  async function imageDimensions(file: File) {
    if (!file.type.startsWith("image/")) {
      return { width: 0, height: 0 };
    }

    return new Promise<{ width: number; height: number }>((resolve) => {
      const objectUrl = URL.createObjectURL(file);
      const image = new Image();

      image.onload = () => {
        const result = {
          width: image.naturalWidth,
          height: image.naturalHeight,
        };
        URL.revokeObjectURL(objectUrl);
        resolve(result);
      };

      image.onerror = () => {
        URL.revokeObjectURL(objectUrl);
        resolve({ width: 0, height: 0 });
      };

      image.src = objectUrl;
    });
  }

  async function uploadMediaFiles(
    fileList: FileList | null,
    target: MediaContextTarget | null = null
  ) {
    if (!fileList?.length) {
      return;
    }

    setMediaUploading(true);
    setMediaError("");

    const uploadedAssets: VeloraMediaAsset[] = [];

    try {
      for (const file of Array.from(fileList)) {
        const dimensions = await imageDimensions(file);
        const formData = new FormData();
        formData.append("file", file);
        formData.append("width", String(dimensions.width));
        formData.append("height", String(dimensions.height));

        const response = await fetch(
          `/api/weddings/${weddingId}/media`,
          {
            method: "POST",
            body: formData,
          }
        );

        const result = await response.json();

        if (!response.ok || !result.ok) {
          throw new Error(
            result.error || `Nu am putut încărca ${file.name}.`
          );
        }

        if (result.asset) {
          uploadedAssets.push(result.asset as VeloraMediaAsset);
        }
      }

      /*
       * Punem imediat noile fișiere în state, ca preview-ul să le poată
       * afișa fără să aștepte încă o reîncărcare a Media Library.
       */
      if (uploadedAssets.length > 0) {
        setMediaAssets((current) => [
          ...uploadedAssets,
          ...current.filter(
            (asset) => !uploadedAssets.some((uploaded) => uploaded.id === asset.id)
          ),
        ]);

        setSelectedMediaId(uploadedAssets[0].id);
      }

      /*
       * UX contextual: fotografia încărcată este folosită automat
       * în secțiunea din care utilizatorul a pornit upload-ul.
       */
      if (target === "hero" && uploadedAssets[0]) {
        useMediaAsHero(uploadedAssets[0]);
      } else if (target === "story" && uploadedAssets[0]) {
        useMediaAsStory(uploadedAssets[0]);
      } else if (target === "gallery") {
        uploadedAssets.forEach((asset) => addMediaToGallery(asset));
      }

      await loadMediaLibrary();
    } catch (error) {
      setMediaError(
        error instanceof Error
          ? error.message
          : "Upload-ul nu a reușit."
      );
    } finally {
      setMediaUploading(false);
    }
  }

  function openMediaFor(target: MediaContextTarget) {
    setMediaError("");
    setMediaContextTarget(target);
    setBuilderPanel("media");

    if (target === "hero") {
      setSelectedSection("hero");
    } else if (target === "story") {
      setSelectedSection("story");
    } else {
      setSelectedSection("gallery");
    }
  }

  function closeMediaContext() {
    setMediaContextTarget(null);
    setBuilderPanel("content");
  }

  function applyMediaToContext(asset: VeloraMediaAsset) {
    if (mediaContextTarget === "hero") {
      useMediaAsHero(asset);
      return;
    }

    if (mediaContextTarget === "story") {
      useMediaAsStory(asset);
      return;
    }

    if (mediaContextTarget === "gallery") {
      addMediaToGallery(asset);
    }
  }

  function resolveMediaSource(value: string | null | undefined) {
    if (!value) {
      return "";
    }

    const assetId = mediaIdFromRef(value);
    if (!assetId) {
      return value;
    }

    return mediaAssets.find((asset) => asset.id === assetId)?.url || "";
  }

  function getGalleryMediaRefs(documentValue = draftDocument) {
    const galleryValue =
      documentValue.sections.gallery as GalleryWithMedia;

    return Array.isArray(galleryValue.images)
      ? galleryValue.images.filter((value) => typeof value === "string")
      : [];
  }

  function markDocumentChanged() {
    setEditRevision((current) => current + 1);
    setSaveState("pending");
  }

  function useMediaAsHero(asset: VeloraMediaAsset) {
    if (asset.kind !== "image") {
      setMediaError("Hero acceptă momentan doar imagini.");
      return;
    }

    if (draftDocument.template.key !== "basic") {
      setMediaError(
        "În V54, fotografia Hero liberă este disponibilă pe VELORA Basic. Template-urile florale își păstrează arta proprie."
      );
      return;
    }

    setDraftDocument((currentDocument) => ({
      ...currentDocument,
      hero: {
        ...currentDocument.hero,
        background: {
          ...currentDocument.hero.background,
          type: "image",
          image: mediaRef(asset.id),
          fit: "smart",
          zoom: 100,
          position: "center center",
        },
      },
    }));

    setMediaContextTarget(null);
    setBuilderPanel("content");
    setSelectedSection("hero");
    markDocumentChanged();
  }

  function useMediaAsStory(asset: VeloraMediaAsset) {
    if (asset.kind !== "image") {
      setMediaError("Povestea acceptă momentan doar imagini.");
      return;
    }

    setDraftDocument((currentDocument) => ({
      ...currentDocument,
      sections: {
        ...currentDocument.sections,
        story: {
          ...currentDocument.sections.story,
          image: mediaRef(asset.id),
        },
      },
    }));

    setMediaContextTarget(null);
    setBuilderPanel("content");
    setSelectedSection("story");
    markDocumentChanged();
  }

  function addMediaToGallery(asset: VeloraMediaAsset) {
    if (asset.kind !== "image") {
      setMediaError("Galeria invitației acceptă momentan doar imagini.");
      return;
    }

    setDraftDocument((currentDocument) => {
      const currentGallery =
        currentDocument.sections.gallery as GalleryWithMedia;
      const currentImages = Array.isArray(currentGallery.images)
        ? currentGallery.images
        : [];
      const reference = mediaRef(asset.id);

      if (currentImages.includes(reference)) {
        return currentDocument;
      }

      return {
        ...currentDocument,
        sections: {
          ...currentDocument.sections,
          gallery: {
            ...currentGallery,
            images: [...currentImages, reference],
          },
        },
      };
    });

    setMediaContextTarget(null);
    setBuilderPanel("content");
    setSelectedSection("gallery");
    markDocumentChanged();
  }

  function removeStoryMedia() {
    setDraftDocument((currentDocument) => ({
      ...currentDocument,
      sections: {
        ...currentDocument.sections,
        story: {
          ...currentDocument.sections.story,
          image: "",
        },
      },
    }));
    markDocumentChanged();
  }

  function removeHeroMedia() {
    setDraftDocument((currentDocument) => ({
      ...currentDocument,
      hero: {
        ...currentDocument.hero,
        background: {
          ...currentDocument.hero.background,
          type: "gradient",
          image: "",
        },
      },
    }));
    markDocumentChanged();
  }

  function removeGalleryMedia(reference: string) {
    setDraftDocument((currentDocument) => {
      const currentGallery =
        currentDocument.sections.gallery as GalleryWithMedia;
      const currentImages = Array.isArray(currentGallery.images)
        ? currentGallery.images
        : [];

      return {
        ...currentDocument,
        sections: {
          ...currentDocument.sections,
          gallery: {
            ...currentGallery,
            images: currentImages.filter((item) => item !== reference),
          },
        },
      };
    });
    markDocumentChanged();
  }

  async function deleteMediaAsset(asset: VeloraMediaAsset) {
    const reference = mediaRef(asset.id);

    const usedInHero = draftDocument.hero.background.image === reference;
    const usedInStory = draftDocument.sections.story.image === reference;
    const usedInGallery = getGalleryMediaRefs().includes(reference);

    if (usedInHero || usedInStory || usedInGallery) {
      setDraftDocument((currentDocument) => {
        const currentGallery =
          currentDocument.sections.gallery as GalleryWithMedia;
        const currentImages = Array.isArray(currentGallery.images)
          ? currentGallery.images
          : [];

        return {
          ...currentDocument,
          hero: {
            ...currentDocument.hero,
            background: {
              ...currentDocument.hero.background,
              type:
                currentDocument.hero.background.image === reference
                  ? "gradient"
                  : currentDocument.hero.background.type,
              image:
                currentDocument.hero.background.image === reference
                  ? ""
                  : currentDocument.hero.background.image,
            },
          },
          sections: {
            ...currentDocument.sections,
            story: {
              ...currentDocument.sections.story,
              image:
                currentDocument.sections.story.image === reference
                  ? ""
                  : currentDocument.sections.story.image,
            },
            gallery: {
              ...currentGallery,
              images: currentImages.filter((item) => item !== reference),
            },
          },
        };
      });
      markDocumentChanged();
    }

    setMediaError("");

    try {
      const response = await fetch(
        `/api/weddings/${weddingId}/media/${asset.id}`,
        { method: "DELETE" }
      );
      const result = await response.json();

      if (!response.ok || !result.ok) {
        throw new Error(result.error || "Fișierul nu a putut fi șters.");
      }

      await loadMediaLibrary();
    } catch (error) {
      setMediaError(
        error instanceof Error
          ? error.message
          : "Fișierul nu a putut fi șters."
      );
    }
  }

  /*
   * AUTOSAVE REAL
   *
   * După o modificare așteptăm 900ms.
   *
   * Dacă utilizatorul continuă să scrie,
   * timer-ul se resetează.
   *
   * După ce se oprește:
   * POST /save -> Supabase.
   */
  useEffect(() => {
    if (
      editRevision === 0 ||
      initState !== "ready"
    ) {
      return;
    }

    const controller =
      new AbortController();

    const timer =
      window.setTimeout(
        async () => {
          setSaveState("saving");
          setSaveError("");

          try {
            const response =
              await fetch(
                `/api/weddings/${weddingId}/invitation/save`,
                {
                  method: "POST",

                  headers: {
                    "Content-Type":
                      "application/json",
                  },

                  body: JSON.stringify({
                    document:
                      draftDocument,
                  }),

                  signal:
                    controller.signal,
                }
              );

            const result =
              await response.json();

            if (
              !response.ok ||
              !result.ok
            ) {
              throw new Error(
                result.error ||
                  "Invitația nu a putut fi salvată."
              );
            }

            const receivedVersion =
              Number(
                result.invitation
                  ?.draftVersion
              );

            if (
              Number.isFinite(
                receivedVersion
              ) &&
              receivedVersion > 0
            ) {
              setCurrentDraftVersion(
                receivedVersion
              );
            }

            setHasInvitation(true);
            setSaveState("saved");
          } catch (error) {
            if (
              error instanceof DOMException &&
              error.name ===
                "AbortError"
            ) {
              return;
            }

            setSaveState("error");

            setSaveError(
              error instanceof Error
                ? error.message
                : "A apărut o eroare la salvare."
            );
          }
        },
        900
      );

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [
    editRevision,
    initState,
    draftDocument,
    weddingId,
  ]);

  /*
   * Funcția folosită de input-urile Hero.
   */
  function updateHeroField(
    field: EditableHeroField,
    value: string
  ) {
    setDraftDocument(
      (currentDocument) => ({
        ...currentDocument,

        hero: {
          ...currentDocument.hero,
          [field]: value,
        },
      })
    );

    /*
     * Marcăm faptul că utilizatorul
     * a făcut o schimbare reală.
     */
    setEditRevision(
      (current) => current + 1
    );

    setSaveState("pending");
  }

  /*
   * Funcția folosită de câmpurile
   * din secțiunea „Povestea noastră”.
   *
   * Folosește același autosave real
   * deja construit pentru Hero.
   */
  function updateHeroBackground(
    patch: Partial<
      VeloraInvitationDocumentV1["hero"]["background"]
    >
  ) {
    setDraftDocument(
      (currentDocument) => ({
        ...currentDocument,

        hero: {
          ...currentDocument.hero,

          background: {
            ...currentDocument.hero.background,
            ...patch,
          },
        },
      })
    );

    setEditRevision(
      (current) => current + 1
    );

    setSaveState("pending");
  }

  function applyHeroGradientPreset(
    gradient1: string,
    gradient2: string,
    angle: string
  ) {
    updateHeroBackground({
      type: "gradient",
      gradient_1: gradient1,
      gradient_2: gradient2,
      angle,
    });
  }

  function resetBasicHeroAppearance() {
    updateHeroBackground({
      type: "gradient",
      image: "",
      overlay: "#171717",
      opacity: 0.45,
      gradient_1: "#9c8366",
      gradient_2: "#4f4337",
      angle: "135deg",
      position: "center center",
      fit: "smart",
      zoom: 100,
      height: "620px",
    });
  }

  function applyTemplate(
    template: TemplateDefinition
  ) {
    const allowed =
      currentPlanRank(plan) >=
      templateTierRank(template.tier);

    /*
     * V54 permite compararea vizuală a unui
     * template blocat fără să îl salveze.
     */
    if (!allowed) {
      setPreviewTemplateKey(
        template.key
      );

      setPreviewTemplateVariant(
        getDefaultTemplateVariant(
          template.key
        )
      );

      return;
    }

    const defaultVariant =
      getDefaultTemplateVariant(
        template.key
      );

    setPreviewTemplateKey(null);
    setPreviewTemplateVariant(null);

    setDraftDocument(
      (currentDocument) => {
        const currentStyle =
          currentDocument.template
            .style as ExtendedTemplateStyle;

        return {
          ...currentDocument,

          template: {
            ...currentDocument.template,
            key: template.key,
            name: template.name,
            theme: template.theme,

            style: {
              ...currentStyle,
              accent: template.accent,
              flow: "continuous",
              layout:
                template.defaultLayout,

              flowerVariant:
                template.key === "flora"
                  ? defaultVariant
                  : currentStyle.flowerVariant,

              sageVariant:
                template.key === "sage"
                  ? defaultVariant
                  : currentStyle.sageVariant,

              pearlVariant:
                template.key === "epoque"
                  ? defaultVariant
                  : currentStyle.pearlVariant,

              noirVariant:
                template.key === "noir"
                  ? defaultVariant
                  : currentStyle.noirVariant,
            },
          },
        };
      }
    );

    setEditRevision(
      (current) => current + 1
    );

    setSaveState("pending");

    /*
     * V54 mobile rule:
     * după „Aplică template”, inspectorul se închide imediat
     * ca utilizatorul să vadă invitația actualizată.
     * La următoarea deschidere, Template-uri rămâne panelul activ.
     */
    if (isMobileBuilderViewport()) {
      setBuilderPanel("templates");
      setTemplatePanelTab("models");
      setMobileBuilderMenuOpen(false);
      setPendingInspectorFocus(null);
      setMobileInspectorOpen(false);
    } else {
      /* V54 desktop: după aplicare intrăm direct în Personalizare. */
      setBuilderPanel("templates");
      setTemplatePanelTab("style");
    }
  }

  function previewLockedTemplate(
    templateKey: TemplateKey
  ) {
    setPreviewTemplateKey(
      templateKey
    );

    setPreviewTemplateVariant(
      getDefaultTemplateVariant(
        templateKey
      )
    );
  }

  function closeTemplatePreview() {
    setPreviewTemplateKey(null);
    setPreviewTemplateVariant(null);
  }

  function selectTemplateVariant(
    templateKey: TemplateKey,
    variant: TemplateVariantDefinition
  ) {
    const allowed =
      currentPlanRank(plan) >=
      templateTierRank(variant.tier);

    const persistedTemplateKey =
      draftDocument.template
        .key as TemplateKey;

    /*
     * Dacă template-ul însuși este doar în preview
     * sau varianta nu este inclusă în plan,
     * schimbarea rămâne strict locală.
     */
    if (
      previewTemplateKey ===
        templateKey ||
      persistedTemplateKey !==
        templateKey ||
      !allowed
    ) {
      setPreviewTemplateKey(
        templateKey
      );

      setPreviewTemplateVariant(
        variant.key
      );

      return;
    }

    const field =
      getVariantStyleField(
        templateKey
      );

    if (!field) {
      return;
    }

    const visual =
      getTemplateVisualPreset(
        templateKey,
        variant.key
      );

    setPreviewTemplateKey(null);
    setPreviewTemplateVariant(null);

    setDraftDocument(
      (currentDocument) => {
        const currentStyle =
          currentDocument.template
            .style as ExtendedTemplateStyle;

        return {
          ...currentDocument,

          template: {
            ...currentDocument.template,

            style: {
              ...currentStyle,
              [field]: variant.key,
              accent: visual.accent,
            },
          },
        };
      }
    );

    setEditRevision(
      (current) => current + 1
    );

    setSaveState("pending");
  }

  function updateTemplateStyle(
    field: "accent" | "flow" | "layout" | "decor",
    value: string
  ) {
    setDraftDocument(
      (currentDocument) => ({
        ...currentDocument,

        template: {
          ...currentDocument.template,

          style: {
            ...currentDocument.template.style,
            [field]: value,
          },
        },
      })
    );

    setEditRevision(
      (current) => current + 1
    );

    setSaveState("pending");
  }

  function commitThemeStyle(
    patch: Partial<ExtendedTemplateStyle>
  ) {
    setDraftDocument((currentDocument) => {
      const currentStyle =
        currentDocument.template.style as ExtendedTemplateStyle;

      return {
        ...currentDocument,
        template: {
          ...currentDocument.template,
          style: {
            ...currentStyle,
            ...patch,
          },
        },
      };
    });

    setEditRevision((current) => current + 1);
    setSaveState("pending");
  }

  /*
   * VELORA STEP 5.1D.2A — SIGNATURE EXPERIENCE CONTROLS
   * Persistă doar contractul neutru Experience.
   */
  function commitSignatureExperience(
    patch: Partial<SignatureExperienceConfigV1>
  ) {
    setDraftDocument((currentDocument) => {
      const template = getTemplateDefinition(
        currentDocument.template.key as TemplateKey
      );

      if (template.collection !== "signature") {
        return currentDocument;
      }

      const currentStyle =
        currentDocument.template.style as ExtendedTemplateStyle;

      return {
        ...currentDocument,
        template: {
          ...currentDocument.template,
          style: {
            ...currentStyle,
            experience: {
              ...(currentStyle.experience || {}),
              version: 1,
              ...patch,
            },
          },
        },
      };
    });

    setEditRevision((current) => current + 1);
    setSaveState("pending");
  }

  /*
   * VELORA STEP 5.1D.4B — BUILDER MUSIC CONTROLS
   * Persistă nested music fără să piardă Opening / Motion / Atmosphere.
   */
  function commitSignatureMusic(
    patch: Partial<SignatureMusicConfigV1>
  ) {
    setDraftDocument((currentDocument) => {
      const template = getTemplateDefinition(
        currentDocument.template.key as TemplateKey
      );

      if (template.collection !== "signature") {
        return currentDocument;
      }

      const currentStyle =
        currentDocument.template.style as ExtendedTemplateStyle;

      const currentExperience =
        currentStyle.experience || {};

      const currentMusic =
        currentExperience.music || {};

      return {
        ...currentDocument,
        template: {
          ...currentDocument.template,
          style: {
            ...currentStyle,
            experience: {
              ...currentExperience,
              version: 1,
              music: {
                ...currentMusic,
                ...patch,
              },
            },
          },
        },
      };
    });

    setEditRevision((current) => current + 1);
    setSaveState("pending");
  }

  function enableGlobalThemeOverride() {
    const templateKey =
      draftDocument.template.key as TemplateKey;

    const variant = getSavedTemplateVariant(
      draftDocument,
      templateKey
    );

    const template =
      getTemplateDefinition(templateKey);

    const visual = getTemplateVisualPreset(
      templateKey,
      variant,
      draftDocument.template.style.accent
    );

    const currentStyle =
      draftDocument.template.style as ExtendedTemplateStyle;

    commitThemeStyle({
      themeLinked: false,
      paletteKey:
        currentStyle.paletteKey || "velora",
      background:
        currentStyle.background || visual.paper,
      altBackground:
        currentStyle.altBackground || visual.paperAlt,
      surface:
        currentStyle.surface || visual.surface,
      text:
        currentStyle.text || visual.ink,
      muted:
        currentStyle.muted || visual.muted,
      border:
        currentStyle.border || visual.border,
      contrast:
        currentStyle.contrast || "#171717",
      contrastText:
        currentStyle.contrastText || "#ffffff",
      cta:
        currentStyle.cta || visual.accent,
      ctaText:
        currentStyle.ctaText || "#ffffff",
      headingFont:
        currentStyle.headingFont || template.displayFont,
      bodyFont:
        currentStyle.bodyFont || template.bodyFont,
      buttonRadius:
        currentStyle.buttonRadius || "999px",
      cardRadius:
        currentStyle.cardRadius || "14px",
      spacing:
        currentStyle.spacing || "comfortable",
      surfaceStyle:
        currentStyle.surfaceStyle || "bordered",
      branding:
        currentStyle.branding ?? true,
    });
  }

  function relinkThemeToTemplate() {
    commitThemeStyle({
      themeLinked: true,
    });
  }

  function applyThemePalette(
    key: Exclude<ThemePaletteKey, "custom">
  ) {
    const requiredRank =
      key === "midnight"
        ? 2
        : key === "rose" || key === "sage"
          ? 1
          : 0;

    if (currentPlanRank(plan) < requiredRank) {
      return;
    }

    const palette = V54_THEME_PALETTES[key];
    const templateStyle =
      draftDocument.template.style as ExtendedTemplateStyle;

    const patch: Partial<ExtendedTemplateStyle> = {
      themeLinked: false,
      paletteKey: key,
      accent: palette.accent,
      background: palette.background,
      altBackground: palette.altBackground,
      surface: palette.surface,
      text: palette.text,
      muted: palette.muted,
      border: palette.border,
      contrast: palette.contrast,
      contrastText: palette.contrastText,
      cta: palette.cta,
      ctaText: palette.ctaText,
      headingFont:
        templateStyle.headingFont ||
        getTemplateDefinition(draftDocument.template.key).displayFont,
      bodyFont:
        templateStyle.bodyFont ||
        getTemplateDefinition(draftDocument.template.key).bodyFont,
      buttonRadius:
        templateStyle.buttonRadius || "999px",
      cardRadius:
        templateStyle.cardRadius || "14px",
      spacing:
        templateStyle.spacing || "comfortable",
      surfaceStyle:
        templateStyle.surfaceStyle || "bordered",
      branding:
        templateStyle.branding ?? true,
    };

    setDraftDocument((currentDocument) => {
      const nextDocument = {
        ...currentDocument,
        template: {
          ...currentDocument.template,
          style: {
            ...(currentDocument.template.style as ExtendedTemplateStyle),
            ...patch,
          },
        },
      };

      if (
        currentDocument.template.key === "basic" &&
        currentDocument.hero.background.type === "gradient"
      ) {
        nextDocument.hero = {
          ...currentDocument.hero,
          background: {
            ...currentDocument.hero.background,
            gradient_1: palette.hero1,
            gradient_2: palette.hero2,
            angle: palette.heroAngle,
          },
        };
      } else if (
        currentDocument.template.key === "basic" &&
        currentDocument.hero.background.type !== "gradient"
      ) {
        nextDocument.hero = {
          ...currentDocument.hero,
          background: {
            ...currentDocument.hero.background,
            overlay: palette.contrast,
          },
        };
      }

      return nextDocument;
    });

    setEditRevision((current) => current + 1);
    setSaveState("pending");
  }

  function setThemeColor(
    field: "accent" | "background" | "text",
    value: string
  ) {
    if (currentPlanRank(plan) < 1) {
      return;
    }

    const patch: Partial<ExtendedTemplateStyle> = {
      themeLinked: false,
      paletteKey: "custom",
      [field]: value,
    };

    if (field === "accent") {
      patch.cta = value;
    }

    commitThemeStyle(patch);
  }

  function setThemeFont(
    field: "headingFont" | "bodyFont",
    value: string
  ) {
    const requiredRank =
      value === "Cinzel" || value === "Manrope"
        ? 2
        : [
              "Libre Baskerville",
              "DM Sans",
              "Source Sans 3",
            ].includes(value)
          ? 1
          : 0;

    if (currentPlanRank(plan) < requiredRank) {
      return;
    }

    commitThemeStyle({
      themeLinked: false,
      [field]: value,
    });
  }

  function setThemeAppearance(
    patch: Partial<ExtendedTemplateStyle>
  ) {
    commitThemeStyle({
      themeLinked: false,
      ...patch,
    });
  }

  function updateStoryField(
    field: EditableStoryField,
    value: string
  ) {
    setDraftDocument(
      (currentDocument) => ({
        ...currentDocument,

        sections: {
          ...currentDocument.sections,

          story: {
            ...currentDocument.sections.story,
            [field]: value,
          },
        },
      })
    );

    /*
     * Spunem autosave-ului că
     * utilizatorul a modificat ceva.
     */
    setEditRevision(
      (current) => current + 1
    );

    setSaveState("pending");
  }

  /*
   * Modifică titlul sau descrierea
   * secțiunii Program.
   */
  function updateScheduleField(
    field: EditableScheduleField,
    value: string
  ) {
    setDraftDocument(
      (currentDocument) => ({
        ...currentDocument,

        sections: {
          ...currentDocument.sections,

          schedule: {
            ...currentDocument.sections.schedule,
            [field]: value,
          },
        },
      })
    );

    setEditRevision(
      (current) => current + 1
    );

    setSaveState("pending");
  }

  /*
   * Modifică un moment individual
   * din Program: ora, titlul sau nota.
   */
  function updateScheduleItemField(
    index: number,
    field: EditableScheduleItemField,
    value: string
  ) {
    setDraftDocument(
      (currentDocument) => ({
        ...currentDocument,

        sections: {
          ...currentDocument.sections,

          schedule: {
            ...currentDocument.sections.schedule,

            items:
              currentDocument.sections.schedule.items.map(
                (item, itemIndex) =>
                  itemIndex === index
                    ? {
                        ...item,
                        [field]: value,
                      }
                    : item
              ),
          },
        },
      })
    );

    setEditRevision(
      (current) => current + 1
    );

    setSaveState("pending");
  }

  /*
   * Modifică textele din secțiunea Locație.
   * Folosește același autosave real.
   */
  function updateLocationField(
    field: EditableLocationField,
    value: string
  ) {
    setDraftDocument(
      (currentDocument) => ({
        ...currentDocument,

        sections: {
          ...currentDocument.sections,

          location: {
            ...currentDocument.sections.location,
            [field]: value,
          },
        },
      })
    );

    setEditRevision(
      (current) => current + 1
    );

    setSaveState("pending");
  }

  /*
   * Arată sau ascunde harta din invitație.
   */
  function updateLocationMapVisible(
    value: boolean
  ) {
    setDraftDocument(
      (currentDocument) => ({
        ...currentDocument,

        sections: {
          ...currentDocument.sections,

          location: {
            ...currentDocument.sections.location,
            map_visible: value,
          },
        },
      })
    );

    setEditRevision(
      (current) => current + 1
    );

    setSaveState("pending");
  }

  /*
   * Modifică textele și spațierea Galeriei.
   * Folosește același autosave real
   * deja conectat la Supabase.
   */
  function updateGalleryField(
    field: EditableGalleryField,
    value: string
  ) {
    setDraftDocument(
      (currentDocument) => ({
        ...currentDocument,

        sections: {
          ...currentDocument.sections,

          gallery: {
            ...currentDocument.sections.gallery,
            [field]: value,
          },
        },
      })
    );

    setEditRevision(
      (current) => current + 1
    );

    setSaveState("pending");
  }

  /*
   * Modifică numărul de coloane din Galerie.
   */
  function updateGalleryLayout(
    value: number
  ) {
    setDraftDocument(
      (currentDocument) => ({
        ...currentDocument,

        sections: {
          ...currentDocument.sections,

          gallery: {
            ...currentDocument.sections.gallery,
            layout: value,
          },
        },
      })
    );

    setEditRevision(
      (current) => current + 1
    );

    setSaveState("pending");
  }

  function sectionAnimationFor(sectionId: string): SectionAnimation {
    return draftDocument.animations?.[sectionId] || "fade";
  }

  function animationAllowed(animation: SectionAnimation) {
    if (animation === "rise" || animation === "slide") {
      return plan !== "FREE";
    }

    if (animation === "scale" || animation === "reveal") {
      return plan === "PRO";
    }

    return true;
  }

  function updateSectionAnimation(sectionId: string, animation: SectionAnimation) {
    if (!animationAllowed(animation)) {
      showHistoryMessage(
        animation === "scale" || animation === "reveal"
          ? "Această animație este disponibilă în PRO."
          : "Această animație este disponibilă în PREMIUM și PRO."
      );
      return;
    }

    setDraftDocument((currentDocument) => ({
      ...currentDocument,
      animations: {
        ...(currentDocument.animations || {}),
        [sectionId]: animation,
      },
    }));
    setEditRevision((current) => current + 1);
    setSaveState("pending");
  }

  function renderSectionAnimationControl(sectionId: string) {
    const currentAnimation = sectionAnimationFor(sectionId);
    const isHero = sectionId === "hero";

    return (
      <div className="mt-5 rounded-[15px] border border-[#e1d8cc] bg-[#fbf8f2] p-3.5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <span className="text-[8px] font-black uppercase tracking-[0.13em] text-[#9b7c4d]">
              Motion V54
            </span>
            <b className="mt-1 block text-[10px] text-[#5d554d]">
              {isHero ? "Animație intro Hero" : "Animație la apariție"}
            </b>
          </div>
          <span className="rounded-full border border-[#dfd4c4] bg-white px-2 py-1 text-[7px] font-black text-[#8b7553]">
            LIVE
          </span>
        </div>

        <select
          value={currentAnimation}
          onChange={(event) =>
            updateSectionAnimation(sectionId, event.target.value as SectionAnimation)
          }
          className="mt-3 h-11 w-full rounded-[11px] border border-[#ded7cd] bg-white px-3 text-[10px] outline-none transition focus:border-[#b99b67] focus:ring-2 focus:ring-[#b99b67]/15"
        >
          <option value="none">Fără animație</option>
          <option value="fade">Fade · FREE</option>
          <option value="rise" disabled={plan === "FREE"}>Fade Up · PREMIUM</option>
          <option value="slide" disabled={plan === "FREE"}>Slide Soft · PREMIUM</option>
          <option value="scale" disabled={plan !== "PRO"}>Scale Soft · PRO</option>
          <option value="reveal" disabled={plan !== "PRO"}>Reveal · PRO</option>
        </select>

        <div className="mt-3 grid grid-cols-3 gap-1.5 text-[7px] font-bold text-[#81776b]">
          <span className="rounded-[8px] bg-white px-2 py-2">FREE · Fade</span>
          <span className="rounded-[8px] bg-white px-2 py-2">PREMIUM · Up / Slide</span>
          <span className="rounded-[8px] bg-white px-2 py-2">PRO · Scale / Reveal</span>
        </div>

        <p className="mt-3 text-[8px] leading-4 text-[#8b8176]">
          {isHero
            ? "Pornește când invitatul deschide invitația. Textele intră elegant, cu stagger discret."
            : "Pornește când secțiunea intră în ecran. Titlurile, textele, cardurile și imaginile apar progresiv."}
          {" "}VELORA respectă automat setarea Reduce Motion a dispozitivului.
        </p>
      </div>
    );
  }

  function updateGalleryExperience(
    patch: Partial<Pick<GalleryWithMedia, "mode" | "ratio" | "lightbox">>
  ) {
    setDraftDocument((currentDocument) => ({
      ...currentDocument,
      sections: {
        ...currentDocument.sections,
        gallery: {
          ...(currentDocument.sections.gallery as GalleryWithMedia),
          ...patch,
        },
      },
    }));
    setEditRevision((current) => current + 1);
    setSaveState("pending");
  }

  /*
   * Arată / ascunde secțiunea Galerie
   * în invitație.
   */
  function updateGalleryEnabled(
    enabled: boolean
  ) {
    setDraftDocument(
      (currentDocument) => ({
        ...currentDocument,

        sections: {
          ...currentDocument.sections,

          gallery: {
            ...currentDocument.sections.gallery,
            enabled,
          },
        },
      })
    );

    setEditRevision(
      (current) => current + 1
    );

    setSaveState("pending");
  }

  /*
   * Modifică secțiunea RSVP.
   * Folosește același autosave real
   * deja conectat la Supabase.
   */
  function updateRsvpField(
    field: EditableRsvpField,
    value: string
  ) {
    setDraftDocument(
      (currentDocument) => ({
        ...currentDocument,

        sections: {
          ...currentDocument.sections,

          rsvp: {
            ...currentDocument.sections.rsvp,
            [field]: value,
          },
        },
      })
    );

    setEditRevision(
      (current) => current + 1
    );

    setSaveState("pending");
  }

  /*
   * Arată / ascunde Povestea.
   */
  function updateStoryEnabled(
    enabled: boolean
  ) {
    setDraftDocument(
      (currentDocument) => ({
        ...currentDocument,

        sections: {
          ...currentDocument.sections,

          story: {
            ...currentDocument.sections.story,
            enabled,
          },
        },
      })
    );

    setEditRevision(
      (current) => current + 1
    );

    setSaveState("pending");
  }

  /*
   * Arată / ascunde Programul.
   */
  function updateScheduleEnabled(
    enabled: boolean
  ) {
    setDraftDocument(
      (currentDocument) => ({
        ...currentDocument,

        sections: {
          ...currentDocument.sections,

          schedule: {
            ...currentDocument.sections.schedule,
            enabled,
          },
        },
      })
    );

    setEditRevision(
      (current) => current + 1
    );

    setSaveState("pending");
  }

  /*
   * Adaugă un moment nou în Program.
   */
  function addScheduleItem() {
    setDraftDocument(
      (currentDocument) => ({
        ...currentDocument,

        sections: {
          ...currentDocument.sections,

          schedule: {
            ...currentDocument.sections.schedule,

            items: [
              ...currentDocument.sections.schedule.items,
              {
                time: "",
                title: "Moment nou",
                note: "",
              },
            ],
          },
        },
      })
    );

    setEditRevision(
      (current) => current + 1
    );

    setSaveState("pending");
  }

  /*
   * Șterge un moment din Program.
   * Păstrăm minimum un moment.
   */
  function removeScheduleItem(
    index: number
  ) {
    if (
      draftDocument.sections.schedule.items.length <= 1
    ) {
      return;
    }

    setDraftDocument(
      (currentDocument) => ({
        ...currentDocument,

        sections: {
          ...currentDocument.sections,

          schedule: {
            ...currentDocument.sections.schedule,

            items:
              currentDocument.sections.schedule.items.filter(
                (_, itemIndex) =>
                  itemIndex !== index
              ),
          },
        },
      })
    );

    setEditRevision(
      (current) => current + 1
    );

    setSaveState("pending");
  }

  /*
   * Arată / ascunde secțiunea Locație.
   */
  function updateLocationEnabled(
    enabled: boolean
  ) {
    setDraftDocument(
      (currentDocument) => ({
        ...currentDocument,

        sections: {
          ...currentDocument.sections,

          location: {
            ...currentDocument.sections.location,
            enabled,
          },
        },
      })
    );

    setEditRevision(
      (current) => current + 1
    );

    setSaveState("pending");
  }

  /*
   * Arată / ascunde RSVP-ul din invitație.
   */
  function updateRsvpEnabled(
    enabled: boolean
  ) {
    setDraftDocument(
      (currentDocument) => ({
        ...currentDocument,

        sections: {
          ...currentDocument.sections,

          rsvp: {
            ...currentDocument.sections.rsvp,
            enabled,
          },
        },
      })
    );

    setEditRevision(
      (current) => current + 1
    );

    setSaveState("pending");
  }

  /*
   * Textele Guestbook-ului.
   * Editorul este activ pentru PREMIUM / PRO.
   */
  function updateGuestbookField(
    field: EditableGuestbookField,
    value: string
  ) {
    if (plan === "FREE") {
      return;
    }

    setDraftDocument(
      (currentDocument) => ({
        ...currentDocument,

        sections: {
          ...currentDocument.sections,

          guestbook: {
            ...currentDocument.sections.guestbook,
            [field]: value,
          },
        },
      })
    );

    setEditRevision(
      (current) => current + 1
    );

    setSaveState("pending");
  }

  function updateGuestbookEnabled(
    enabled: boolean
  ) {
    if (plan === "FREE") {
      return;
    }

    setDraftDocument(
      (currentDocument) => ({
        ...currentDocument,

        sections: {
          ...currentDocument.sections,

          guestbook: {
            ...currentDocument.sections.guestbook,
            enabled,
          },
        },
      })
    );

    setEditRevision(
      (current) => current + 1
    );

    setSaveState("pending");
  }

  function updateGuestbookAutoPublish(
    autoPublish: boolean
  ) {
    if (plan === "FREE") {
      return;
    }

    setDraftDocument(
      (currentDocument) => ({
        ...currentDocument,

        sections: {
          ...currentDocument.sections,

          guestbook: {
            ...currentDocument.sections.guestbook,
            auto_publish: autoPublish,
          },
        },
      })
    );

    setEditRevision(
      (current) => current + 1
    );

    setSaveState("pending");
  }

  function updateGuestbookMediaEnabled(
    mediaEnabled: boolean
  ) {
    if (plan === "FREE") {
      return;
    }

    setDraftDocument(
      (currentDocument) => ({
        ...currentDocument,

        sections: {
          ...currentDocument.sections,

          guestbook: {
            ...currentDocument.sections.guestbook,
            media_enabled: mediaEnabled,
          },
        },
      })
    );

    setEditRevision(
      (current) => current + 1
    );

    setSaveState("pending");
  }

  const deviceWidth =
    useMemo(() => {
      if (device === "mobile") {
        return "max-w-[390px]";
      }

      if (device === "tablet") {
        return "max-w-[560px]";
      }

      return "max-w-[760px]";
    }, [device]);

  const deviceOptions = useMemo(
    () =>
      isCompactViewport
        ? ([
            { id: "mobile", label: "Telefon", icon: "mobile" },
            { id: "tablet", label: "Tabletă", icon: "tablet" },
            { id: "desktop", label: "PC", icon: "desktop" },
          ] as const)
        : ([
            { id: "desktop", label: "PC", icon: "desktop" },
            { id: "tablet", label: "Tabletă", icon: "tablet" },
            { id: "mobile", label: "Telefon", icon: "mobile" },
          ] as const),
    [isCompactViewport]
  );

  const readOnlyDevicePreview =
    isCompactViewport && device !== "mobile";

  const logicalPreviewWidth =
    device === "desktop" ? 760 : device === "tablet" ? 560 : 390;

  const compactPreviewScale =
    readOnlyDevicePreview && viewportWidth > 0
      ? Math.min(1, Math.max(0.34, (viewportWidth - 28) / logicalPreviewWidth))
      : 1;

  const extraSections =
    getExtraSections(draftDocument);

  const unifiedSectionOrder = useMemo(
    () => getUnifiedSectionOrder(draftDocument),
    [draftDocument]
  );

  const sectionManagerRows = useMemo(
    () => {
      const rows: Array<{
        id: string;
        kind: "core" | "extra";
        label: string;
        status: string;
        icon?: string;
      }> = [];

      unifiedSectionOrder.forEach((id) => {
        if (isCoreSectionId(id)) {
          rows.push({
            id,
            kind: "core",
            label: SECTION_LABELS[id],
            status:
              id === "guestbook" &&
              plan === "FREE"
                ? "Premium"
                : draftDocument.sections[id]
                    .enabled
                  ? "Activ"
                  : "Ascuns",
          });
          return;
        }

        const section = extraSections.find(
          (item) => item.id === id
        );

        if (!section) {
          return;
        }

        const definition =
          EXTRA_SECTION_DEFINITIONS.find(
            (item) =>
              item.type === section.type
          );

        rows.push({
          id: section.id,
          kind: "extra",
          label: section.title,
          status: section.enabled
            ? "Activ"
            : "Ascuns",
          icon: definition?.icon || "✦",
        });
      });

      return rows;
    },
    [
      draftDocument,
      extraSections,
      plan,
      unifiedSectionOrder,
    ]
  );

  const selectedExtraSection =
    extraSections.find(
      (section) =>
        section.id ===
        selectedExtraSectionId
    ) || null;

  const filteredExtraSectionDefinitions =
    EXTRA_SECTION_DEFINITIONS.filter(
      (definition) => {
        const matchesFilter =
          sectionLibraryFilter === "all" ||
          definition.category ===
            sectionLibraryFilter;

        const query =
          sectionLibrarySearch
            .trim()
            .toLowerCase();

        const matchesSearch =
          !query ||
          `${definition.name} ${definition.description} ${definition.search}`
            .toLowerCase()
            .includes(query);

        return matchesFilter && matchesSearch;
      }
    );

  /*
   * Textul din bara de sus.
   */
  const currentStatusText =
    initState === "syncing"
      ? "Se sincronizează…"
      : initState === "error"
        ? "Eroare"
        : saveState ===
            "pending"
          ? "Modificări..."
          : saveState ===
              "saving"
            ? "Se salvează..."
            : saveState ===
                "error"
              ? "Eroare salvare"
              : "Salvat ✓";

  const selectedMedia =
    mediaAssets.find((asset) => asset.id === selectedMediaId) || null;

  const filteredMediaAssets = mediaAssets.filter((asset) =>
    asset.originalName
      .toLowerCase()
      .includes(mediaSearch.trim().toLowerCase())
  );

  const mediaStoragePercent = Math.min(
    100,
    mediaLimits.storageMb > 0
      ? (mediaUsage.bytes / (mediaLimits.storageMb * 1024 * 1024)) * 100
      : 0
  );

  const mediaUsedMb = mediaUsage.bytes / 1024 / 1024;

  const hasError =
    initState === "error" ||
    saveState === "error";

  const isWorking =
    initState === "syncing" ||
    saveState === "pending" ||
    saveState === "saving";

  const validationItems = useMemo<BuilderValidationItem[]>(() => {
    const items: BuilderValidationItem[] = [];
    const heroNames = draftDocument.hero.names.trim();
    const heroDate = draftDocument.hero.date_text.trim();
    const location = draftDocument.sections.location;
    const rsvp = draftDocument.sections.rsvp;
    const schedule = draftDocument.sections.schedule;
    const story = draftDocument.sections.story;
    const gallery = draftDocument.sections.gallery as GalleryWithMedia;
    const extraSections = getExtraSections(draftDocument);

    const namesReady =
      heroNames.length >= 3 &&
      !/^(mire|mireasă)(\s*&\s*(mire|mireasă))?$/i.test(heroNames);

    items.push({
      id: "couple-names",
      label: "Numele mirilor",
      description: "Numele trebuie să fie completate în Hero.",
      ok: namesReady,
      severity: "required",
      target: "hero",
    });

    items.push({
      id: "event-date",
      label: "Data / locația din Hero",
      description: "Invitația trebuie să afișeze clar data evenimentului.",
      ok:
        heroDate.length >= 3 &&
        !/data nunții/i.test(heroDate),
      severity: "required",
      target: "hero",
    });

    if (location.enabled) {
      const venueName = location.venue_name.trim();
      const venueAddress = location.venue_address.trim();

      items.push({
        id: "venue-name",
        label: "Locația evenimentului",
        description: "Completează numele real al locației.",
        ok:
          venueName.length >= 3 &&
          !/locația evenimentului|completează locația/i.test(venueName),
        severity: "required",
        target: "location",
      });

      items.push({
        id: "venue-address",
        label: "Adresa locației",
        description: "Adresa îi ajută pe invitați să ajungă fără confuzie.",
        ok: venueAddress.length >= 4,
        severity: "warning",
        target: "location",
      });
    } else {
      items.push({
        id: "location-hidden",
        label: "Secțiunea Locație este ascunsă",
        description: "Poți publica așa, dar invitații nu vor vedea locația în invitație.",
        ok: false,
        severity: "warning",
        target: "location",
      });
    }

    if (rsvp.enabled) {
      items.push({
        id: "rsvp-button",
        label: "Buton RSVP",
        description: "Textul butonului de confirmare trebuie să fie completat.",
        ok: rsvp.button_text.trim().length >= 3,
        severity: "required",
        target: "rsvp",
      });

      items.push({
        id: "rsvp-deadline",
        label: "Termen RSVP",
        description: "Recomandăm o dată-limită clară pentru confirmări.",
        ok:
          rsvp.deadline_date.trim().length > 0 ||
          rsvp.deadline_text.trim().length >= 8,
        severity: "warning",
        target: "rsvp",
      });
    } else {
      items.push({
        id: "rsvp-hidden",
        label: "RSVP este ascuns",
        description: "Invitația poate fi publicată, dar nu va colecta confirmări din această secțiune.",
        ok: false,
        severity: "warning",
        target: "rsvp",
      });
    }

    if (schedule.enabled) {
      const validMoments = schedule.items.filter(
        (item) => item.title.trim().length >= 2
      );
      const allHaveTimes = schedule.items.every(
        (item) => item.time.trim().length > 0
      );

      items.push({
        id: "schedule-content",
        label: "Programul zilei",
        description: "Păstrează cel puțin un moment valid în program.",
        ok: validMoments.length > 0,
        severity: "required",
        target: "schedule",
      });

      items.push({
        id: "schedule-times",
        label: "Orele din program",
        description: "Unele momente nu au încă ora completată.",
        ok: allHaveTimes,
        severity: "warning",
        target: "schedule",
      });
    }

    if (story.enabled) {
      items.push({
        id: "story-copy",
        label: "Povestea noastră",
        description: "Un text complet face invitația să pară finalizată.",
        ok: story.text.trim().length >= 24,
        severity: "warning",
        target: "story",
      });
    }

    if (gallery.enabled) {
      const galleryImages = gallery.images || [];
      items.push({
        id: "gallery-media",
        label: "Galerie",
        description: "Galeria este activă, dar nu are încă fotografii.",
        ok: galleryImages.length > 0,
        severity: "warning",
        target: "gallery",
      });
    }

    extraSections
      .filter((section) => section.enabled)
      .forEach((section) => {
        if (section.type === "video") {
          const url = String(section.settings.url || "").trim();
          items.push({
            id: `extra-video-${section.id}`,
            label: section.title || "Video",
            description: "Secțiunea Video este activă și are nevoie de un URL.",
            ok: /^https?:\/\//i.test(url),
            severity: "required",
            target: `extra:${section.id}`,
          });
        }

        if (section.type === "contacts") {
          const phone = String(section.settings.phone1 || "").trim();
          items.push({
            id: `extra-contact-${section.id}`,
            label: section.title || "Contact persoane",
            description: "Înlocuiește numărul demonstrativ cu un contact real.",
            ok:
              phone.length >= 8 &&
              !/x/i.test(phone),
            severity: "warning",
            target: `extra:${section.id}`,
          });
        }
      });

    return items;
  }, [draftDocument]);

  const blockingValidationItems = validationItems.filter(
    (item) => item.severity === "required" && !item.ok
  );

  const warningValidationItems = validationItems.filter(
    (item) => item.severity === "warning" && !item.ok
  );

  const requiredValidationItems = validationItems.filter(
    (item) => item.severity === "required"
  );

  const requiredValidationPassed = requiredValidationItems.filter(
    (item) => item.ok
  ).length;

  const publishReady = blockingValidationItems.length === 0;

  useEffect(() => {
    if (publishState === "success") {
      setPublishState("idle");
      setPublishError("");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editRevision]);

  function openPublicInvitation() {
    if (!publicInvitationPath) {
      return;
    }

    window.open(
      publicInvitationPath,
      "_blank",
      "noopener,noreferrer"
    );
  }

  async function copyPublicInvitationLink() {
    if (!publicInvitationPath) {
      return;
    }

    const absoluteUrl = `${window.location.origin}${publicInvitationPath}`;

    try {
      await navigator.clipboard.writeText(absoluteUrl);
    } catch {
      const textarea = window.document.createElement("textarea");
      textarea.value = absoluteUrl;
      textarea.setAttribute("readonly", "");
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      window.document.body.appendChild(textarea);
      textarea.select();
      window.document.execCommand("copy");
      textarea.remove();
    }

    setPublicLinkCopied(true);
    window.setTimeout(() => setPublicLinkCopied(false), 1800);
  }

  async function publishInvitation() {
    if (plan === "FREE" || !publishReady || publishState === "publishing") {
      return;
    }

    if (saveState !== "saved") {
      setPublishState("error");
      setPublishError(
        "Așteaptă până când Builder-ul afișează «Salvat ✓», apoi publică din nou."
      );
      return;
    }

    setPublishState("publishing");
    setPublishError("");

    try {
      const response = await fetch(
        `/api/weddings/${weddingId}/invitation/publish`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            expectedDraftVersion: currentDraftVersion,
          }),
        }
      );

      const result = await response.json();

      if (!response.ok || !result.ok) {
        throw new Error(
          result.error || "Invitația nu a putut fi publicată."
        );
      }

      const publishedVersion = Number(
        result.invitation?.publishedVersion
      );

      setCurrentInvitationStatus("published");
      setLastPublishedVersion(
        Number.isFinite(publishedVersion)
          ? publishedVersion
          : currentDraftVersion
      );
      setLastPublishedAt(
        typeof result.invitation?.publishedAt === "string"
          ? result.invitation.publishedAt
          : null
      );

      if (
        typeof result.invitation?.slug === "string" &&
        result.invitation.slug.trim()
      ) {
        setPublicSlug(result.invitation.slug.trim());
      }

      setPublishState("success");

      showHistoryMessage(
        result.invitation?.alreadyCurrent
          ? "Această versiune este deja publicată ✓"
          : `Invitația a fost publicată · v${
              Number.isFinite(publishedVersion)
                ? publishedVersion
                : currentDraftVersion
            } ✓`
      );
    } catch (error) {
      setPublishState("error");
      setPublishError(
        error instanceof Error
          ? error.message
          : "Invitația nu a putut fi publicată."
      );
    }
  }

  async function unpublishInvitation() {
    if (
      currentInvitationStatus !== "published" ||
      unpublishing
    ) {
      return;
    }

    const confirmed = window.confirm(
      "Scoți invitația din public? Linkul LIVE nu va mai fi accesibil invitaților, dar draftul și istoricul publicărilor rămân salvate."
    );

    if (!confirmed) {
      return;
    }

    setUnpublishing(true);
    setUnpublishError("");
    setPublishError("");

    try {
      const response = await fetch(
        `/api/weddings/${weddingId}/invitation/unpublish`,
        {
          method: "POST",
        }
      );

      const result = await response.json();

      if (!response.ok || !result.ok) {
        throw new Error(
          result.error ||
            "Invitația nu a putut fi scoasă din public."
        );
      }

      setCurrentInvitationStatus("draft");
      setPublicSlug(null);
      setLastPublishedVersion(null);
      setLastPublishedAt(null);
      setPublishState("idle");
      setPublishCheckOpen(false);
      router.refresh();

      showHistoryMessage(
        "Invitația a fost scoasă din public. Draftul rămâne salvat."
      );
    } catch (error) {
      setUnpublishError(
        error instanceof Error
          ? error.message
          : "Invitația nu a putut fi scoasă din public."
      );
    } finally {
      setUnpublishing(false);
    }
  }

  function focusValidationTarget(item: BuilderValidationItem) {
    const target = item.target;
    if (!target) {
      return;
    }

    setPublishCheckOpen(false);
    setPreviewOpen(false);

    if (isMobileBuilderViewport() && device !== "mobile") {
      setDevice("mobile");
    }

    if (target.startsWith("extra:")) {
      const id = target.slice("extra:".length);
      setSelectedExtraSectionId(id);
      setBuilderPanel("content");
      setMobileBuilderMenuOpen(false);
      if (isMobileBuilderViewport()) {
        setMobileInspectorOpen(true);
      }
      return;
    }

    setSelectedExtraSectionId(null);
    setBuilderPanel("content");
    setSelectedSection(target as InvitationSectionKey | "hero");
    setMobileBuilderMenuOpen(false);
    if (isMobileBuilderViewport()) {
      setMobileInspectorOpen(true);
    }
  }

  const publicPreviewLogicalWidth =
    previewDevice === "desktop"
      ? 1000
      : previewDevice === "tablet"
        ? 760
        : 390;

  const publicPreviewScale =
    isCompactViewport && previewDevice !== "mobile" && viewportWidth > 0
      ? Math.min(
          1,
          Math.max(
            0.3,
            (viewportWidth - 18) / publicPreviewLogicalWidth
          )
        )
      : 1;

  /* VELORA BUILDER 2.0 — STEP 5A2B FOCUS MODE */
  const [builder2InspectorOpen, setBuilder2InspectorOpen] =
    useState(false);

  function renderInvitationPreview(renderDevice: DeviceType = device) {
    const story =
      draftDocument.sections.story;

    const schedule =
      draftDocument.sections
        .schedule;

    const gallery =
      draftDocument.sections.gallery as GalleryWithMedia;

    const location =
      draftDocument.sections.location as LocationWithMap;

    const rsvp =
      draftDocument.sections.rsvp;

    const guestbook =
      draftDocument.sections
        .guestbook;

    const galleryMode: GalleryMode = gallery.mode || "grid";
    const galleryRatio: GalleryRatio = gallery.ratio || "square";
    const galleryGap = gallery.gap === "small" ? 6 : gallery.gap === "large" ? 18 : 10;
    const galleryAspect = galleryRatio === "portrait" ? "4 / 5" : galleryRatio === "landscape" ? "16 / 10" : galleryRatio === "original" ? undefined : "1 / 1";
    const locationQuery = [location.venue_name, location.venue_address].filter(Boolean).join(", ");
    const mapsEmbedUrl = locationQuery
      ? `https://www.google.com/maps?q=${encodeURIComponent(locationQuery)}&output=embed`
      : "";

    const persistedTemplateKey =
      draftDocument.template
        .key as TemplateKey;

    const effectiveTemplateKey =
      previewTemplateKey ||
      persistedTemplateKey;

    const activeTemplate =
      getTemplateDefinition(
        effectiveTemplateKey
      );

    const isTemplatePreview =
      previewTemplateKey !== null;

    /*
     * VELORA STEP 5.2E1 — MAISON BUILDER PREVIEW PARITY
     *
     * Maison does NOT use the legacy generic canvas. It renders the exact
     * Maison Hero component used by LIVE, with a bounded builderMode.
     * This intentionally avoids the old full PublicInvitationRenderer
     * experiment that caused scroll/media instability in the Builder.
     */
    if (effectiveTemplateKey === "maison") {
      const maisonPreviewDocument =
        effectiveTemplateKey === persistedTemplateKey
          ? draftDocument
          : ({
              ...draftDocument,
              template: {
                ...draftDocument.template,
                key: effectiveTemplateKey,
                name: activeTemplate.name,
                theme: activeTemplate.theme,
              },
            } as BuilderInvitationDocument);

      /*
       * VELORA STEP 5.2E2 — MAISON BUILDER FULL CONTENT EDITING
       *
       * Hero + secțiunile canonice sunt vizibile în același canvas.
       * Click pe o secțiune deschide inspectorul existent al Builder-ului.
       * Nu duplicăm editorul și nu schimbăm documentul/publish contract.
       */
      const maisonEditableSections = [
        "hero",
        "story",
        "schedule",
        "gallery",
        "location",
        "rsvp",
        "guestbook",
      ] as const;

      return (
        <div
          id="velora-maison-builder-preview"
          data-device={renderDevice}
          data-selected-section={selectedSection || ""}
          className="relative w-full"
          style={{
            minHeight:
              renderDevice === "mobile"
                ? "610px"
                : renderDevice === "tablet"
                  ? "650px"
                  : "690px",
          }}
          onClickCapture={(event) => {
            const target = event.target as HTMLElement;
            const section =
              target.closest<HTMLElement>(
                '[data-builder-section="hero"], section[id]'
              );

            if (!section) return;

            const sectionId =
              section.dataset.builderSection ||
              section.id;

            if (
              !maisonEditableSections.includes(
                sectionId as (typeof maisonEditableSections)[number]
              )
            ) {
              return;
            }

            event.preventDefault();
            event.stopPropagation();

            openSectionEditor(
              sectionId as InvitationSectionKey | "hero"
            );
          }}
        >
          <MaisonSignatureExperience
            document={maisonPreviewDocument}
            eventDate={eventDateLabel}
            slug={publicSlug}
            mediaAssets={mediaAssets}
            forcedDevice={renderDevice}
            previewMode
            builderMode
          />
        </div>
      );
    }

    const activeVariant =
      isTemplatePreview
        ? previewTemplateVariant ||
          getDefaultTemplateVariant(
            effectiveTemplateKey
          )
        : getSavedTemplateVariant(
            draftDocument,
            effectiveTemplateKey
          );

    const savedAccent =
      !isTemplatePreview &&
      effectiveTemplateKey ===
        persistedTemplateKey
        ? draftDocument.template
            .style.accent
        : undefined;

    const baseVisual =
      getTemplateVisualPreset(
        effectiveTemplateKey,
        activeVariant,
        savedAccent
      );

    const savedThemeStyle =
      draftDocument.template.style as ExtendedTemplateStyle;

    const themeLinked =
      isTemplatePreview ||
      savedThemeStyle.themeLinked !== false;

    const paletteKey =
      savedThemeStyle.paletteKey &&
      savedThemeStyle.paletteKey !== "custom"
        ? savedThemeStyle.paletteKey
        : "velora";

    const palette =
      V54_THEME_PALETTES[paletteKey];

    const visual: TemplateVisualPreset =
      themeLinked
        ? baseVisual
        : {
            ...baseVisual,
            paper:
              savedThemeStyle.background || palette.background,
            paperAlt:
              savedThemeStyle.altBackground || palette.altBackground,
            surface:
              savedThemeStyle.surface || palette.surface,
            ink:
              savedThemeStyle.text || palette.text,
            muted:
              savedThemeStyle.muted || palette.muted,
            border:
              savedThemeStyle.border || palette.border,
            accent:
              savedThemeStyle.accent || palette.accent,
          };

    const themeContrast =
      themeLinked
        ? effectiveTemplateKey === "noir"
          ? "#111111"
          : "#171717"
        : savedThemeStyle.contrast || palette.contrast;

    const themeContrastText =
      themeLinked
        ? "#ffffff"
        : savedThemeStyle.contrastText || palette.contrastText;

    const themeCta =
      themeLinked
        ? visual.accent
        : savedThemeStyle.cta || palette.cta;

    const themeCtaText =
      themeLinked
        ? effectiveTemplateKey === "noir"
          ? "#171717"
          : "#ffffff"
        : savedThemeStyle.ctaText || palette.ctaText;

    const isBasicTemplate =
      effectiveTemplateKey ===
      "basic";

    const heroBackground =
      draftDocument.hero.background;

    /*
     * Nu amestecăm `background` shorthand cu backgroundPosition/Size.
     * React avertizează în development, iar pe mobil poate produce
     * repaint-uri inutile când schimbăm template-ul.
     */
    let heroBackgroundImage =
      visual.heroBackground;
    let heroBackgroundColor: string | undefined;

    if (effectiveTemplateKey === "flora") {
      const roseHeroAsset =
        V54_TEMPLATE_ASSETS.flora[activeVariant] ||
        V54_TEMPLATE_ASSETS.flora.peony;

      // V54 final: Rose Garden uses the selected floral artwork as the
      // actual Hero background (one composition), not duplicated corner art.
      heroBackgroundImage = `linear-gradient(rgba(255,250,247,.04), rgba(255,250,247,.04)), url("${roseHeroAsset}")`;
      heroBackgroundColor = "#fffaf7";
    }

    let heroBackgroundSize =
      effectiveTemplateKey === "flora"
        ? renderDevice === "desktop"
          ? "100% 100%"
          : "cover"
        : "cover";

    let heroBackgroundPosition =
      heroBackground.position ||
      "center center";

    /*
     * Hero-ul liber rămâne exclusiv VELORA Basic,
     * exact după regula V54.
     */
    if (
      isBasicTemplate &&
      !isTemplatePreview
    ) {
      if (
        heroBackground.type ===
        "color"
      ) {
        heroBackgroundImage = "none";
        heroBackgroundColor =
          heroBackground.overlay ||
          "#171717";
      } else if (
        heroBackground.type ===
          "image" &&
        heroBackground.image
      ) {
        heroBackgroundImage = `linear-gradient(${hexToRgba(
          heroBackground.overlay ||
            "#171717",
          Number(
            heroBackground.opacity ??
              0.45
          )
        )}, ${hexToRgba(
          heroBackground.overlay ||
            "#171717",
          Number(
            heroBackground.opacity ??
              0.45
          )
        )}), url("${resolveMediaSource(heroBackground.image)}")`;
        heroBackgroundColor = "#171717";

        heroBackgroundSize =
          heroBackground.fit ===
          "contain"
            ? "contain"
            : "cover";
      } else {
        heroBackgroundImage =
          `linear-gradient(${heroBackground.angle}, ${heroBackground.gradient_1}, ${heroBackground.gradient_2})`;
        heroBackgroundColor = undefined;
      }
    }

    const displayFont =
      themeLinked
        ? activeTemplate.displayFont
        : savedThemeStyle.headingFont ||
          activeTemplate.displayFont;

    const bodyFont =
      themeLinked
        ? activeTemplate.bodyFont
        : savedThemeStyle.bodyFont ||
          activeTemplate.bodyFont;

    const buttonRadius =
      themeLinked
        ? "999px"
        : savedThemeStyle.buttonRadius || "999px";

    const cardRadius =
      themeLinked
        ? "14px"
        : savedThemeStyle.cardRadius || "14px";

    const themeSpacing: ThemeSpacing =
      themeLinked
        ? "comfortable"
        : savedThemeStyle.spacing || "comfortable";

    const surfaceStyle: ThemeSurfaceStyle =
      themeLinked
        ? "bordered"
        : savedThemeStyle.surfaceStyle || "bordered";

    const showBranding =
      plan === "FREE"
        ? true
        : themeLinked
          ? true
          : savedThemeStyle.branding !== false;

    const sectionPadding =
      themeSpacing === "compact"
        ? "38px 24px"
        : themeSpacing === "airy"
          ? "76px 38px"
          : "56px 34px";

    const surfaceShadow =
      surfaceStyle === "shadow"
        ? "0 10px 28px rgba(0,0,0,.055)"
        : undefined;

    const surfaceBorder =
      surfaceStyle === "borderless"
        ? "transparent"
        : visual.border;

    const invitationFlow =
      draftDocument.template.style.flow;

    const invitationLayout =
      draftDocument.template.style.layout;

    const sectionContainerClass =
      invitationLayout === "luxury"
        ? "max-w-[500px]"
        : invitationLayout ===
            "editorial"
          ? "max-w-[640px]"
          : "max-w-[580px]";

    const isNoir =
      effectiveTemplateKey === "noir";

    const decorMode =
      draftDocument.template.style
        .decor || "full";

    const showTemplateDecor =
      !isBasicTemplate &&
      decorMode !== "none";

    const decorOpacity =
      decorMode === "minimal"
        ? 0.42
        : decorMode === "soft"
          ? 0.62
          : 1;

    const sectionRadiusClass =
      invitationFlow === "cards"
        ? "rounded-[18px]"
        : "";

    const templateHeroMinHeight =
      isBasicTemplate
        ? draftDocument.hero.background.height || "620px"
        : effectiveTemplateKey === "flora"
          ? renderDevice === "mobile" ? "625px" : renderDevice === "tablet" ? "660px" : "700px"
          : effectiveTemplateKey === "sage"
            ? renderDevice === "mobile" ? "600px" : renderDevice === "tablet" ? "640px" : "720px"
            : effectiveTemplateKey === "epoque"
              ? renderDevice === "mobile" ? "625px" : "690px"
              : renderDevice === "mobile" ? "610px" : renderDevice === "tablet" ? "650px" : "690px";

    const templateHeroPadding =
      isBasicTemplate
        ? undefined
        : effectiveTemplateKey === "flora"
          ? renderDevice === "mobile" ? "82px 20px 72px" : "94px 54px 82px"
          : effectiveTemplateKey === "sage"
            ? renderDevice === "mobile" ? "82px 20px 62px" : renderDevice === "tablet" ? "88px 28px 72px" : "96px 54px 78px"
            : effectiveTemplateKey === "epoque"
              ? renderDevice === "mobile" ? "108px 20px 112px" : "120px 50px 122px"
              : renderDevice === "mobile" ? "104px 20px 106px" : renderDevice === "tablet" ? "112px 30px 116px" : "120px 54px 124px";

    const sectionVisualOrder = (id: string) => {
      const index = unifiedSectionOrder.indexOf(id);
      return index >= 0 ? index + 1 : 500;
    };

    return (
      <div
        id="velora-invitation-canvas"
        data-device={renderDevice}
        className={`invite velora-template-active renderDevice-${renderDevice} template-${effectiveTemplateKey} ${
          effectiveTemplateKey === "flora"
            ? `rose-flower-${activeVariant}`
            : effectiveTemplateKey === "sage"
              ? `sage-variant-${activeVariant}`
              : effectiveTemplateKey === "epoque"
                ? `pearl-variant-${activeVariant}`
                : effectiveTemplateKey === "noir"
                  ? `noir-variant-${activeVariant}`
                  : ""
        } tpl-flow-${invitationFlow} tpl-layout-${invitationLayout} tpl-decor-${decorMode} overflow-hidden ${
          invitationFlow === "cards"
            ? "space-y-3 p-3"
            : ""
        }`}
        style={{
          display: "flex",
          flexDirection: "column",
          fontFamily: `${bodyFont}, Inter, Arial, sans-serif`,
          backgroundColor:
            invitationFlow === "cards"
              ? visual.border
              : visual.paper,
          color: visual.ink,
        }}
      >
        <style>{V54_TEMPLATE_FIDELITY_CSS}</style>
        <style>{V54_8B3_SECTION_FIDELITY_CSS}</style>
        <style>{V54_8B4_MICRO_FIDELITY_CSS}</style>
        <style>{BLOOM_SIGNATURE_CSS}</style>

        {/* HERO */}
        <section
          onClick={() => openSectionEditor("hero")}
          id="hero"
          className={`hero relative flex cursor-pointer items-center justify-center overflow-hidden px-8 py-16 text-center transition ${sectionRadiusClass} ${
            selectedSection ===
            "hero"
              ? "ring-2 ring-inset ring-[#c7a96c]"
              : ""
          }`}
          style={{
            order: 0,
            minHeight: templateHeroMinHeight,
            padding: templateHeroPadding,
            backgroundImage:
              heroBackgroundImage,
            backgroundColor:
              heroBackgroundColor,
            backgroundSize:
              heroBackgroundSize,
            backgroundPosition:
              heroBackgroundPosition,
            backgroundRepeat:
              "no-repeat",
            color: visual.heroText,
          }}
        >
          {isBasicTemplate &&
            heroBackground.type ===
              "gradient" &&
            !isTemplatePreview && (
              <div
                className="absolute inset-0"
                style={{
                  background: hexToRgba(
                    heroBackground.overlay ||
                      "#171717",
                    Math.min(
                      0.35,
                      Number(
                        heroBackground.opacity ??
                          0.45
                      ) * 0.45
                    )
                  ),
                }}
              />
            )}

          {!isBasicTemplate && (
            <div
              className="pointer-events-none absolute inset-0 z-[1]"
              style={{
                background: isNoir
                  ? "radial-gradient(ellipse at 50% 48%, rgba(27,25,22,.20) 0%, rgba(20,19,17,.12) 38%, rgba(0,0,0,0) 68%)"
                  : "radial-gradient(ellipse at 50% 48%, rgba(255,255,255,.96) 0%, rgba(255,255,255,.88) 30%, rgba(255,255,255,.46) 48%, rgba(255,255,255,0) 72%)",
              }}
            />
          )}

          {showTemplateDecor && effectiveTemplateKey !== "flora" && (
            <div
              className="pointer-events-none absolute inset-0 z-[1]"
              style={{
                opacity: decorOpacity,
              }}
            >
              <TemplateCornerDecor
                templateKey={
                  effectiveTemplateKey
                }
                variant={activeVariant}
                position="top-left"
                accent={visual.accent}
                muted={visual.muted}
                mode="hero"
                device={renderDevice}
              />

              <TemplateCornerDecor
                templateKey={
                  effectiveTemplateKey
                }
                variant={activeVariant}
                position="bottom-right"
                accent={visual.accent}
                muted={visual.muted}
                mode="hero"
                device={renderDevice}
              />
            </div>
          )}

          {isNoir && (
            <>
              <div
                className="pointer-events-none absolute inset-5 z-[1] border"
                style={{
                  borderColor:
                    visual.accent,
                  opacity: 0.44,
                }}
              />

              <div
                className="pointer-events-none absolute inset-8 z-[1] border"
                style={{
                  borderColor:
                    visual.accent,
                  opacity: 0.18,
                }}
              />
            </>
          )}

          <span className="absolute left-4 top-4 z-20 rounded-full bg-white/90 px-3 py-1.5 text-[10px] font-bold text-[#39342e] shadow-sm">
            Editează Hero
          </span>

          {isTemplatePreview && (
            <span className="absolute right-4 top-4 z-20 rounded-full bg-[#171717] px-3 py-1.5 text-[9px] font-black text-white shadow-sm">
              PREVIEW · {activeTemplate.tier}
            </span>
          )}

          <div className="hero-content relative z-10 mx-auto max-w-[580px]">
            <p
              onClick={(event) => {
                event.stopPropagation();
                openSectionFieldEditor("hero", "hero.kicker");
              }}
              className="hero-kicker cursor-text text-[10px] font-extrabold uppercase tracking-[0.24em] opacity-75"
              style={{
                color:
                  visual.heroText,
              }}
            >
              {
                draftDocument.hero
                  .kicker
              }
            </p>

            <h1
              onClick={(event) => {
                event.stopPropagation();
                openSectionFieldEditor("hero", "hero.names");
              }}
              className="hero-names mt-5 cursor-text text-[46px] font-semibold leading-[0.95] tracking-[-0.035em] md:text-[62px]"
              style={{
                fontFamily: `${displayFont}, Georgia, serif`,
                color:
                  visual.heroText,
              }}
            >
              {
                draftDocument.hero
                  .names
              }
            </h1>

            <p
              onClick={(event) => {
                event.stopPropagation();
                openSectionFieldEditor("hero", "hero.date_text");
              }}
              className="hero-date mt-5 cursor-text text-[13px] font-semibold uppercase tracking-[0.12em] opacity-80"
              style={{
                color:
                  visual.heroText,
              }}
            >
              {
                draftDocument.hero
                  .date_text
              }
            </p>

            <button
              type="button"
              onClick={(event) => {
                event.stopPropagation();
                openSectionFieldEditor("hero", "hero.button_text");
              }}
              className="cta mt-8 border px-6 py-3 text-[12px] font-extrabold"
              style={{
                borderRadius: buttonRadius,
                background:
                  themeLinked && isBasicTemplate
                    ? "#ffffff"
                    : themeCta,
                borderColor:
                  themeLinked && isBasicTemplate
                    ? "#ffffff"
                    : themeCta,
                color:
                  themeLinked && isBasicTemplate
                    ? "#29241f"
                    : themeCtaText,
              }}
            >
              {
                draftDocument.hero
                  .button_text
              }
            </button>

            {!isBasicTemplate && (
              <div
                className="mx-auto mt-7 h-px w-16"
                style={{
                  backgroundColor:
                    visual.accent,
                  opacity: 0.65,
                }}
              />
            )}
          </div>
        </section>

        {/* STORY */}
        {story.enabled && (
          <section
            id="story"
            onClick={() => openSectionEditor("story")}
            className={`section relative cursor-pointer overflow-hidden px-8 py-14 text-center transition ${sectionRadiusClass} ${
              selectedSection ===
              "story"
                ? "ring-2 ring-inset ring-[#c7a96c]"
                : ""
            }`}
            style={{
              order: sectionVisualOrder("story"),
              padding: sectionPadding,
              backgroundColor:
                visual.paper,
              color: visual.ink,
              borderTop:
                invitationFlow ===
                "continuous"
                  ? `1px solid ${visual.border}`
                  : undefined,
            }}
          >
            <div className="story-content relative z-[2]">
              <h2
                onClick={(event) => {
                  event.stopPropagation();
                  openSectionFieldEditor("story", "story.title");
                }}
                className="cursor-text text-[36px] font-semibold"
                style={{
                  fontFamily: `${displayFont}, Georgia, serif`,
                  color: visual.ink,
                }}
              >
                {story.title}
              </h2>

              <p
                onClick={(event) => {
                  event.stopPropagation();
                  openSectionFieldEditor("story", "story.text");
                }}
                className="mx-auto mt-4 max-w-[560px] cursor-text text-[14px] leading-7"
                style={{
                  color:
                    visual.muted,
                }}
              >
                {story.text}
              </p>

              {story.image && resolveMediaSource(story.image) ? (
                <div
                  className="story-photo group relative mx-auto mt-8 max-w-[500px] overflow-hidden border"
                  style={{
                    borderColor: visual.border,
                    borderRadius: cardRadius,
                  }}
                  onClick={(event) => {
                    event.stopPropagation();
                    openSectionEditor("story");
                  }}
                >
                  <img
                    src={resolveMediaSource(story.image)}
                    alt="Povestea noastră"
                    className="h-[260px] w-full object-cover"
                  />
                  <span className="absolute bottom-3 left-1/2 -translate-x-1/2 rounded-full bg-black/75 px-3 py-1.5 text-[8px] font-black text-white opacity-0 backdrop-blur-sm transition group-hover:opacity-100">
                    Editează fotografia
                  </span>
                </div>
              ) : (
                <div
                  className="story-photo group relative mx-auto mt-8 grid h-[210px] max-w-[500px] place-items-center border"
                  style={{
                    background: visual.storyBackground,
                    borderColor: visual.border,
                    borderRadius: cardRadius,
                  }}
                  onClick={(event) => {
                    event.stopPropagation();
                    openSectionEditor("story");
                  }}
                >
                  <span className="rounded-full bg-white/90 px-3 py-1.5 text-[8px] font-black text-[#6f675e] shadow-sm">
                    + Adaugă fotografie
                  </span>
                </div>
              )}
            </div>
          </section>
        )}

        {/* PROGRAM */}
        {schedule.enabled && (
          <section
            id="schedule"
            onClick={() => openSectionEditor("schedule")}
            className={`section cursor-pointer px-8 py-14 transition ${sectionRadiusClass} ${
              selectedSection ===
              "schedule"
                ? "ring-2 ring-inset ring-[#c7a96c]"
                : ""
            }`}
            style={{
              order: sectionVisualOrder("schedule"),
              padding: sectionPadding,
              backgroundColor:
                visual.paperAlt,
              color: visual.ink,
              borderTop:
                invitationFlow ===
                "continuous"
                  ? `1px solid ${visual.border}`
                  : undefined,
            }}
          >
            <div
              className={`schedule-shell mx-auto ${sectionContainerClass}`}
            >
              <div className="text-center">
                <h2
                  onClick={(event) => {
                    event.stopPropagation();
                    openSectionFieldEditor("schedule", "schedule.title");
                  }}
                  className="cursor-text text-[36px] font-semibold"
                  style={{
                    fontFamily: `${displayFont}, Georgia, serif`,
                    color:
                      visual.ink,
                  }}
                >
                  {schedule.title}
                </h2>

                <p
                  onClick={(event) => {
                    event.stopPropagation();
                    openSectionFieldEditor("schedule", "schedule.description");
                  }}
                  className="mt-3 cursor-text text-[13px] leading-6"
                  style={{
                    color:
                      visual.muted,
                  }}
                >
                  {
                    schedule.description
                  }
                </p>
              </div>

              <div className="schedule mt-8 grid gap-3">
                {schedule.items.map(
                  (
                    item,
                    index
                  ) => (
                    <div
                      key={`${item.time}-${index}`}
                      className="schedule-item rounded-[16px] border p-4"
                      style={{
                        borderColor: surfaceBorder,
                        backgroundColor: visual.surface,
                        borderRadius: cardRadius,
                        boxShadow: surfaceShadow,
                      }}
                    >
                      <b
                        onClick={(event) => {
                          event.stopPropagation();
                          openSectionFieldEditor(
                            "schedule",
                            `schedule.items.${index}.title`
                          );
                        }}
                        className="block cursor-text text-[14px]"
                        style={{
                          color:
                            visual.ink,
                        }}
                      >
                        {item.time} ·{" "}
                        {item.title}
                      </b>

                      <span
                        onClick={(event) => {
                          event.stopPropagation();
                          openSectionFieldEditor(
                            "schedule",
                            `schedule.items.${index}.note`
                          );
                        }}
                        className="mt-1 block cursor-text text-[12px]"
                        style={{
                          color:
                            visual.muted,
                        }}
                      >
                        {item.note}
                      </span>
                    </div>
                  )
                )}
              </div>
            </div>
          </section>
        )}

        {/* GALERIE */}
        {gallery.enabled && (
          <section
            id="gallery"
            onClick={() => openSectionEditor("gallery")}
            className={`section cursor-pointer px-8 py-14 text-center transition ${sectionRadiusClass} ${
              selectedSection ===
              "gallery"
                ? "ring-2 ring-inset ring-[#c7a96c]"
                : ""
            }`}
            style={{
              order: sectionVisualOrder("gallery"),
              padding: sectionPadding,
              backgroundColor:
                visual.paper,
              color: visual.ink,
              borderTop:
                invitationFlow ===
                "continuous"
                  ? `1px solid ${visual.border}`
                  : undefined,
            }}
          >
            <h2
              onClick={(event) => {
                event.stopPropagation();
                openSectionFieldEditor("gallery", "gallery.title");
              }}
              className="cursor-text text-[36px] font-semibold"
              style={{
                fontFamily: `${displayFont}, Georgia, serif`,
                color: visual.ink,
              }}
            >
              {gallery.title}
            </h2>

            <p
              onClick={(event) => {
                event.stopPropagation();
                openSectionFieldEditor("gallery", "gallery.description");
              }}
              className="mt-3 cursor-text text-[13px]"
              style={{
                color:
                  visual.muted,
              }}
            >
              {
                gallery.description
              }
            </p>

            <div
              className={`gallery mt-8 ${galleryMode === "slider" ? "flex overflow-x-auto" : galleryMode === "masonry" ? "block text-left" : "grid"}`}
              style={{
                gridTemplateColumns: galleryMode === "grid"
                  ? `repeat(${Math.max(1, Math.min(4, Number(gallery.layout) || 3))}, minmax(0, 1fr))`
                  : undefined,
                gap: galleryMode === "masonry" ? undefined : `${galleryGap}px`,
                columnCount: galleryMode === "masonry" ? Math.max(2, Math.min(4, Number(gallery.layout) || 3)) : undefined,
                columnGap: galleryMode === "masonry" ? `${galleryGap}px` : undefined,
                scrollSnapType: galleryMode === "slider" ? "x mandatory" : undefined,
                scrollbarWidth: galleryMode === "slider" ? "thin" : undefined,
              }}
            >
              {getGalleryMediaRefs().length > 0
                ? getGalleryMediaRefs().map((reference, index) => {
                    const source = resolveMediaSource(reference);
                    return source ? (
                      <div
                        key={`${reference}-${index}`}
                        className="gallery-item overflow-hidden border"
                        style={{
                          borderRadius: cardRadius,
                          borderColor: surfaceBorder,
                          aspectRatio: galleryAspect,
                          height: galleryRatio === "original" ? "auto" : undefined,
                          flex: galleryMode === "slider" ? "0 0 84%" : undefined,
                          scrollSnapAlign: galleryMode === "slider" ? "center" : undefined,
                          breakInside: galleryMode === "masonry" ? "avoid" : undefined,
                          marginBottom: galleryMode === "masonry" ? `${galleryGap}px` : undefined,
                        }}
                      >
                        <img
                          src={source}
                          alt={`Galerie ${index + 1}`}
                          className="h-full w-full object-cover"
                        />
                      </div>
                    ) : null;
                  })
                : visual.galleryBackgrounds.map((background, index) => (
                    <div
                      key={index}
                      className="gallery-item aspect-square border"
                      style={{
                        background,
                        borderColor: surfaceBorder,
                        borderRadius: cardRadius,
                        boxShadow: surfaceShadow,
                      }}
                    />
                  ))}
            </div>
          </section>
        )}

        {/* LOCAȚIE */}
        {location.enabled && (
          <section
            id="location"
            onClick={() => openSectionEditor("location")}
            className={`section cursor-pointer px-8 py-14 text-center transition ${sectionRadiusClass} ${
              selectedSection ===
              "location"
                ? "ring-2 ring-inset ring-[#c7a96c]"
                : ""
            }`}
            style={{
              order: sectionVisualOrder("location"),
              padding: sectionPadding,
              backgroundColor:
                visual.paperAlt,
              color: visual.ink,
              borderTop:
                invitationFlow ===
                "continuous"
                  ? `1px solid ${visual.border}`
                  : undefined,
            }}
          >
            <h2
              onClick={(event) => {
                event.stopPropagation();
                openSectionFieldEditor("location", "location.title");
              }}
              className="cursor-text text-[36px] font-semibold"
              style={{
                fontFamily: `${displayFont}, Georgia, serif`,
                color: visual.ink,
              }}
            >
              {location.title}
            </h2>

            <p
              onClick={(event) => {
                event.stopPropagation();
                openSectionFieldEditor("location", "location.description");
              }}
              className="mx-auto mt-3 max-w-[520px] cursor-text text-[13px] leading-6"
              style={{
                color:
                  visual.muted,
              }}
            >
              {
                location.description
              }
            </p>

            <div
              className="v19-location-layout mx-auto mt-7"
              style={{
                gridTemplateColumns:
                  renderDevice === "desktop"
                    ? "minmax(235px,.78fr) minmax(0,1.35fr)"
                    : "1fr",
                gap: renderDevice === "desktop" ? "14px" : "12px",
              }}
            >
            <div
              className="location-card mx-auto max-w-[480px] rounded-[18px] border p-5"
              style={{
                borderColor: surfaceBorder,
                backgroundColor: visual.surface,
                borderRadius: cardRadius,
                boxShadow: surfaceShadow,
              }}
            >
              <b
                onClick={(event) => {
                  event.stopPropagation();
                  openSectionFieldEditor("location", "location.venue_name");
                }}
                className="block cursor-text text-[15px]"
                style={{
                  color:
                    visual.ink,
                }}
              >
                {
                  location.venue_name
                }
              </b>

              {location.venue_address && (
                <span
                  onClick={(event) => {
                    event.stopPropagation();
                    openSectionFieldEditor("location", "location.venue_address");
                  }}
                  className="mt-2 block cursor-text text-[12px]"
                  style={{
                    color:
                      visual.muted,
                  }}
                >
                  {
                    location.venue_address
                  }
                </span>
              )}

              {location.details && (
                <span
                  onClick={(event) => {
                    event.stopPropagation();
                    openSectionFieldEditor("location", "location.details");
                  }}
                  className="mt-2 block cursor-text text-[12px]"
                  style={{
                    color:
                      visual.muted,
                  }}
                >
                  {
                    location.details
                  }
                </span>
              )}
            </div>

            {location.map_visible && (
              <div
                className="location-map-preview relative mx-auto w-full max-w-[480px] overflow-hidden rounded-[18px] border"
                style={{
                  minHeight: renderDevice === "mobile" ? "220px" : renderDevice === "tablet" ? "230px" : "250px",
                  borderColor: surfaceBorder,
                  background: visual.mapBackground,
                  borderRadius: cardRadius,
                  boxShadow: surfaceShadow,
                }}
              >
                {mapsEmbedUrl ? (
                  <iframe
                    src={mapsEmbedUrl}
                    title="Previzualizare Google Maps"
                    className="absolute inset-0 h-full w-full border-0"
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                    style={{ pointerEvents: "none" }}
                  />
                ) : (
                  <span className="absolute inset-0 grid place-items-center text-[12px] font-bold" style={{ color: visual.muted }}>
                    Completează numele sau adresa locației
                  </span>
                )}
              </div>
            )}
            </div>
          </section>
        )}

        {/* RSVP */}
        {rsvp.enabled && (
          <section
            id="rsvp"
            onClick={() => openSectionEditor("rsvp")}
            className={`section cursor-pointer px-8 py-14 text-center transition ${sectionRadiusClass} ${
              selectedSection ===
              "rsvp"
                ? "ring-2 ring-inset ring-[#c7a96c]"
                : ""
            }`}
            style={{
              order: sectionVisualOrder("rsvp"),
              padding: sectionPadding,
              backgroundColor:
                visual.paper,
              color: visual.ink,
              borderTop:
                invitationFlow ===
                "continuous"
                  ? `1px solid ${visual.border}`
                  : undefined,
            }}
          >
            <h2
              onClick={(event) => {
                event.stopPropagation();
                openSectionFieldEditor("rsvp", "rsvp.title");
              }}
              className="cursor-text text-[36px] font-semibold"
              style={{
                fontFamily: `${displayFont}, Georgia, serif`,
                color: visual.ink,
              }}
            >
              {rsvp.title}
            </h2>

            <div
              className="rsvp-box mx-auto mt-6 max-w-[480px] border p-6"
              style={{
                borderColor: surfaceBorder,
                backgroundColor: themeLinked ? visual.surface : themeContrast,
                color: themeLinked ? visual.ink : themeContrastText,
                borderRadius: cardRadius,
                boxShadow: surfaceShadow,
              }}
            >
              <p
                onClick={(event) => {
                  event.stopPropagation();
                  openSectionFieldEditor("rsvp", "rsvp.deadline_text");
                }}
                className="cursor-text text-[13px] leading-6"
                style={{
                  color: themeLinked ? visual.muted : themeContrastText,
                }}
              >
                {
                  rsvp.deadline_text
                }
              </p>

              <button
                type="button"
                onClick={(event) => {
                  event.stopPropagation();
                  openSectionFieldEditor("rsvp", "rsvp.button_text");
                }}
                className="cta mt-5 px-6 py-3 text-[12px] font-extrabold"
                style={{
                  backgroundColor: themeCta,
                  color: themeCtaText,
                  borderRadius: buttonRadius,
                }}
              >
                {
                  rsvp.button_text
                }
              </button>
            </div>
          </section>
        )}

        {/* GUESTBOOK */}
        {guestbook.enabled && (
          <section
            id="guestbook"
            onClick={() => openSectionEditor("guestbook")}
            className={`section cursor-pointer px-8 py-14 text-center transition ${sectionRadiusClass} ${
              selectedSection ===
              "guestbook"
                ? "ring-2 ring-inset ring-[#c7a96c]"
                : ""
            }`}
            style={{
              order: sectionVisualOrder("guestbook"),
              padding: sectionPadding,
              backgroundColor:
                visual.paperAlt,
              color: visual.ink,
              borderTop:
                invitationFlow ===
                "continuous"
                  ? `1px solid ${visual.border}`
                  : undefined,
            }}
          >
            <div className="guestbook-card mx-auto max-w-[500px]">
              <div className="flex items-center justify-center gap-2">
                <h2
                  onClick={(event) => {
                    event.stopPropagation();
                    openSectionFieldEditor("guestbook", "guestbook.title");
                  }}
                  className="cursor-text text-[36px] font-semibold"
                  style={{
                    fontFamily: `${displayFont}, Georgia, serif`,
                    color:
                      visual.ink,
                  }}
                >
                  {
                    guestbook.title
                  }
                </h2>

                {plan ===
                  "FREE" && (
                  <span
                    className="rounded-full px-2.5 py-1 text-[8px] font-black"
                    style={{
                      backgroundColor:
                        isNoir
                          ? visual.accent
                          : "#171717",
                      color: isNoir
                        ? "#171717"
                        : "#ffffff",
                    }}
                  >
                    PREMIUM
                  </span>
                )}
              </div>

              <p
                onClick={(event) => {
                  event.stopPropagation();
                  openSectionFieldEditor("guestbook", "guestbook.description");
                }}
                className="mt-3 cursor-text text-[13px] leading-6"
                style={{
                  color:
                    visual.muted,
                }}
              >
                {
                  guestbook.description
                }
              </p>
            </div>
          </section>
        )}

        {/* SECȚIUNI OPȚIONALE V54 */}
        {extraSections
          .filter(
            (section) =>
              section.enabled
          )
          .map((section) => {
            const settings =
              section.settings as Record<
                string,
                unknown
              >;

            const colors =
              (settings.colors as
                | string[]
                | undefined) || [
                "#d8c5b3",
                "#a58d76",
                "#6d756b",
                "#efe6d7",
              ];

            return (
              <section
                key={section.id}
                id={section.id}
                onClick={() =>
                  openExtraSectionEditor(
                    section.id
                  )
                }
                className={`section new-section relative cursor-pointer overflow-hidden px-8 py-14 text-center transition ${sectionRadiusClass} ${
                  selectedExtraSectionId ===
                  section.id
                    ? "ring-2 ring-inset ring-[#c7a96c]"
                    : ""
                }`}
                style={{
                  order: sectionVisualOrder(section.id),
                  padding:
                    sectionPadding,
                  backgroundColor:
                    visual.paper,
                  color: visual.ink,
                  borderTop:
                    invitationFlow ===
                    "continuous"
                      ? `1px solid ${visual.border}`
                      : undefined,
                }}
              >
                <span className="absolute left-4 top-4 z-[3] rounded-full border border-[#e9d6b8] bg-[#fff7e8] px-2 py-1 text-[8px] font-black uppercase tracking-[0.08em] text-[#8b6b38]">
                  Nou
                </span>

                <h2
                  className="text-[36px] font-semibold"
                  style={{
                    fontFamily: `${displayFont}, Georgia, serif`,
                    color:
                      visual.ink,
                  }}
                >
                  {section.title}
                </h2>

                <p
                  className="mx-auto mt-3 max-w-[580px] text-[13px] leading-6"
                  style={{
                    color:
                      visual.muted,
                  }}
                >
                  {section.body}
                </p>

                {section.type ===
                  "countdown" && (
                  <div className="mx-auto mt-6 flex max-w-[520px] flex-wrap justify-center gap-2.5">
                    {[
                      ["05", "ZILE"],
                      ["12", "ORE"],
                      ["41", "MIN"],
                    ].map(
                      ([value, label]) => (
                        <div
                          key={label}
                          className="min-w-[76px] border bg-white px-4 py-3"
                          style={{
                            borderColor:
                              surfaceBorder,
                            borderRadius:
                              cardRadius,
                            boxShadow:
                              surfaceShadow,
                          }}
                        >
                          <b className="block text-[23px]">
                            {value}
                          </b>
                          <span
                            className="mt-1 block text-[9px] font-black tracking-[0.12em]"
                            style={{
                              color:
                                visual.muted,
                            }}
                          >
                            {label}
                          </span>
                        </div>
                      )
                    )}
                  </div>
                )}

                {section.type ===
                  "dresscode" && (
                  <div className="mt-6 flex justify-center gap-3">
                    {colors.map(
                      (color, index) => (
                        <span
                          key={`${color}-${index}`}
                          className="h-11 w-11 rounded-full border-2 border-white shadow-[0_0_0_1px_rgba(60,50,40,.18)]"
                          style={{
                            backgroundColor:
                              color,
                          }}
                        />
                      )
                    )}
                  </div>
                )}

                {section.type ===
                  "accommodation" && (
                  <div
                    className="mx-auto mt-6 max-w-[520px] border bg-white p-5 text-left"
                    style={{
                      borderColor:
                        surfaceBorder,
                      borderRadius:
                        cardRadius,
                      boxShadow:
                        surfaceShadow,
                    }}
                  >
                    <b className="block text-[15px]">
                      {String(
                        settings.hotel ||
                          "Hotel / Pensiune"
                      )}
                    </b>
                    <span
                      className="mt-2 block text-[12px]"
                      style={{
                        color:
                          visual.muted,
                      }}
                    >
                      {String(
                        settings.note ||
                          "Adaugă detalii despre cazare."
                      )}
                    </span>
                  </div>
                )}

                {section.type ===
                  "transport" && (
                  <div className="mx-auto mt-6 grid max-w-[560px] gap-2.5 text-left">
                    {[
                      [
                        settings.outbound,
                        settings.outboundNote,
                      ],
                      [
                        settings.return,
                        settings.returnNote,
                      ],
                    ].map(
                      (
                        [title, note],
                        index
                      ) => (
                        <div
                          key={index}
                          className="border bg-white px-4 py-3"
                          style={{
                            borderColor:
                              surfaceBorder,
                            borderRadius:
                              cardRadius,
                            boxShadow:
                              surfaceShadow,
                          }}
                        >
                          <b className="block text-[14px]">
                            {String(
                              title || ""
                            )}
                          </b>
                          <span
                            className="mt-1 block text-[11px]"
                            style={{
                              color:
                                visual.muted,
                            }}
                          >
                            {String(
                              note || ""
                            )}
                          </span>
                        </div>
                      )
                    )}
                  </div>
                )}

                {section.type ===
                  "faq" && (
                  <div className="mx-auto mt-6 grid max-w-[560px] gap-2.5 text-left">
                    {[
                      [
                        settings.q1,
                        settings.a1,
                      ],
                      [
                        settings.q2,
                        settings.a2,
                      ],
                    ].map(
                      (
                        [question, answer],
                        index
                      ) => (
                        <div
                          key={index}
                          className="border bg-white px-4 py-3"
                          style={{
                            borderColor:
                              surfaceBorder,
                            borderRadius:
                              cardRadius,
                            boxShadow:
                              surfaceShadow,
                          }}
                        >
                          <b className="text-[14px]">
                            {String(
                              question ||
                                "Întrebare"
                            )}
                          </b>
                          <span
                            className="mt-1 block text-[11px] leading-5"
                            style={{
                              color:
                                visual.muted,
                            }}
                          >
                            {String(
                              answer ||
                                "Răspuns"
                            )}
                          </span>
                        </div>
                      )
                    )}
                  </div>
                )}

                {section.type ===
                  "video" && (
                  <div
                    className="mx-auto mt-6 grid h-[260px] max-w-[580px] place-items-center bg-[#171717] text-white"
                    style={{
                      borderRadius:
                        cardRadius,
                    }}
                  >
                    <div className="text-center">
                      <span className="mx-auto grid h-14 w-14 place-items-center rounded-full border border-white/35 text-[22px]">
                        ▶
                      </span>
                      <small className="mt-3 block text-[10px] uppercase tracking-[0.12em] text-white/60">
                        Video
                      </small>
                    </div>
                  </div>
                )}

                {section.type ===
                  "quote" && (
                  <blockquote
                    className="mx-auto mt-7 max-w-[620px] text-[30px] font-semibold leading-[1.2]"
                    style={{
                      fontFamily: `${displayFont}, Georgia, serif`,
                    }}
                  >
                    “
                    {String(
                      settings.quote ||
                        "Iubirea nu va pieri niciodată."
                    )}
                    ”
                    <cite
                      className="mt-4 block text-[12px] not-italic"
                      style={{
                        color:
                          visual.muted,
                        fontFamily: `${bodyFont}, Arial, sans-serif`,
                      }}
                    >
                      {String(
                        settings.author ||
                          ""
                      )}
                    </cite>
                  </blockquote>
                )}

                {section.type ===
                  "contacts" && (
                  <div className="mx-auto mt-6 grid max-w-[580px] gap-3 min-[560px]:grid-cols-2">
                    {[
                      [
                        settings.name1,
                        settings.phone1,
                      ],
                      [
                        settings.name2,
                        settings.phone2,
                      ],
                    ].map(
                      (
                        [name, phone],
                        index
                      ) => (
                        <div
                          key={index}
                          className="border bg-white p-4"
                          style={{
                            borderColor:
                              surfaceBorder,
                            borderRadius:
                              cardRadius,
                            boxShadow:
                              surfaceShadow,
                          }}
                        >
                          <b className="block text-[14px]">
                            {String(
                              name ||
                                "Persoană de contact"
                            )}
                          </b>
                          <span
                            className="mt-1 block text-[12px]"
                            style={{
                              color:
                                visual.muted,
                            }}
                          >
                            {String(
                              phone ||
                                "07xx xxx xxx"
                            )}
                          </span>
                        </div>
                      )
                    )}
                  </div>
                )}
              </section>
            );
          })}

        {showBranding && (
        <footer
          className="border-t px-5 py-8 text-center"
          style={{
            order: 9999,
            borderColor:
              visual.border,
            backgroundColor:
              themeLinked
                ? isNoir
                  ? "#101110"
                  : "#171717"
                : themeContrast,
            color:
              themeLinked
                ? isNoir
                  ? visual.muted
                  : "#bdb6ac"
                : themeContrastText,
          }}
        >
          <span className="text-[10px] uppercase tracking-[0.1em]">
            Creat cu
          </span>

          <span
            className="ml-2 text-[20px] font-semibold"
            style={{
              fontFamily: `${displayFont}, Georgia, serif`,
              color: isNoir
                ? visual.ink
                : "#ffffff",
            }}
          >
            VELORA
            <span
              style={{
                color:
                  visual.accent,
              }}
            >
              .
            </span>
          </span>
        </footer>
        )}
      </div>
    );
  }

  return (
    <>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Cinzel:wght@500;600;700&family=Cormorant+Garamond:wght@500;600;700&family=DM+Sans:wght@400;500;600;700&family=Inter:wght@400;500;600;700&family=Libre+Baskerville:wght@400;700&family=Manrope:wght@400;500;600;700&family=Playfair+Display:wght@500;600;700&family=Source+Sans+3:wght@400;500;600;700&display=swap');`}</style>
      <div className="min-h-[100dvh] overflow-x-hidden bg-[#f4f1eb] text-[#171717] min-[961px]:h-[100dvh] min-[961px]:overflow-hidden">
        {/* V54 MOBILE BUILDER HEADER */}
        <header className="sticky top-0 z-[80] flex h-[60px] shrink-0 items-center justify-between gap-2 border-b border-[#e8e1d8] bg-white/95 px-2.5 shadow-[0_1px_0_rgba(26,22,18,.02)] backdrop-blur-xl min-[961px]:hidden">
          <div className="flex min-w-0 items-center gap-2">
            <button
              type="button"
              onClick={() => {
                closeMobileBuilderPanels();
                window.document
                  .getElementById("velora-dashboard-focus-open-trigger")
                  ?.click();
              }}
              className="grid h-10 w-10 shrink-0 place-items-center rounded-[12px] border border-[#e4ddd4] bg-[#fcfaf7] text-[#2d2925] shadow-[0_3px_10px_rgba(48,40,31,.05)] transition active:scale-[0.97]"
              aria-label="Deschide meniul VELORA"
              title="Deschide meniul VELORA"
            >
              <Icon name="menu" className="h-5 w-5" />
            </button>

            <div className="min-w-0">
              <div className="truncate font-serif text-[18px] leading-none tracking-tight text-[#211e1a]">
                Invitația ta
              </div>
              <div className="mt-1 flex min-w-0 items-center gap-1.5">
                <span className="max-w-[118px] truncate text-[8px] font-bold text-[#7d756c]">
                  {coupleName}
                </span>
                <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#78a98a]" />
                <span className="text-[8px] font-black uppercase text-[#7c756d]">
                  {currentInvitationStatus === "published" ? "Publicată" : "Draft"}
                </span>
              </div>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            {currentInvitationStatus === "published" && publicInvitationPath && (
              <button
                type="button"
                onClick={openPublicInvitation}
                className="grid h-10 min-w-10 place-items-center rounded-[12px] border border-[#d8e8dc] bg-[#f5faf6] px-2 text-[#54745c] shadow-[0_3px_10px_rgba(63,100,72,.04)] transition active:scale-[0.97]"
                aria-label="Deschide invitația LIVE"
                title="Deschide invitația LIVE"
              >
                <Icon name="external" className="h-[18px] w-[18px]" />
              </button>
            )}

            <button
              type="button"
              onClick={openFinalPreview}
              className="grid h-10 min-w-10 place-items-center rounded-[12px] border border-[#e4ddd4] bg-[#fcfaf7] px-2 text-[#2f2b27] shadow-[0_3px_10px_rgba(48,40,31,.04)] transition active:scale-[0.97]"
              aria-label="Preview invitație"
            >
              <Icon name="eye" className="h-[18px] w-[18px]" />
            </button>

            <button
              type="button"
              onClick={openPublishCheck}
              disabled={initState !== "ready"}
              className="grid h-10 min-w-10 place-items-center rounded-[12px] bg-[#171717] px-2 text-white shadow-[0_7px_18px_rgba(23,23,23,.18)] transition active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-40"
              aria-label="Verifică și publică invitația"
            >
              <Icon name="send" className="h-[18px] w-[18px]" />
            </button>
          </div>
        </header>

        {/* DESKTOP TOP BAR */}
        <header className="relative z-30 hidden h-[72px] shrink-0 items-center justify-between gap-4 border-b border-[#e5dfd7] bg-white px-4 min-[961px]:flex">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() =>
                window.document
                  .getElementById("velora-dashboard-focus-open-trigger")
                  ?.click()
              }
              className="grid h-10 w-10 shrink-0 place-items-center rounded-[11px] border border-[#e5dfd7] bg-white text-[#4d4842] transition hover:bg-[#f7f4ef]"
              title="Deschide meniul VELORA"
              aria-label="Deschide meniul VELORA"
            >
              <Icon name="menu" />
            </button>

            <div className="min-w-0">
              <div className="truncate text-[12px] text-[#777068]">
                <span>
                  {coupleName}
                </span>

                <span className="mx-1.5 text-[#bbb3a8]">
                  /
                </span>

                <b className="text-[#282522]">
                  Invitația ta
                </b>
              </div>

              <div className="mt-1 flex items-center gap-2 text-[10px] text-[#9a9288]">
                <span>
                  {eventDateLabel}
                </span>

                <span className="h-1 w-1 rounded-full bg-[#c2b9ad]" />

                <span>
                  {
                    draftDocument
                      .template.name
                  }
                </span>
              </div>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">

            <div className="hidden overflow-hidden rounded-[11px] border border-[#ded8cf] bg-white md:flex">
              <button
                type="button"
                onClick={undoBuilder}
                disabled={!canUndo}
                className="grid h-10 w-10 place-items-center border-r border-[#e6dfd6] text-[#2f2b27] transition hover:bg-[#fff8ed] disabled:cursor-not-allowed disabled:opacity-30"
                title="Înapoi"
                aria-label="Înapoi"
              >
                <Icon name="undo" className="h-[17px] w-[17px]" />
              </button>
              <button
                type="button"
                onClick={redoBuilder}
                disabled={!canRedo}
                className="grid h-10 w-10 place-items-center text-[#2f2b27] transition hover:bg-[#fff8ed] disabled:cursor-not-allowed disabled:opacity-30"
                title="Înainte"
                aria-label="Înainte"
              >
                <Icon name="redo" className="h-[17px] w-[17px]" />
              </button>
            </div>



            <span
              className={`hidden items-center gap-2 rounded-full px-3 py-2 text-[10px] font-bold lg:inline-flex ${
                hasError
                  ? "bg-[#fbe9e9] text-[#9b4949]"
                  : "bg-[#f4f6f3] text-[#69736b]"
              }`}
            >
              <span
                className={`h-2 w-2 rounded-full ${
                  hasError
                    ? "bg-[#b65c5c]"
                    : isWorking
                      ? "animate-pulse bg-[#c29c59]"
                      : "bg-[#78a98a]"
                }`}
              />

              {
                currentStatusText
              }
            </span>



            {builder2InspectorOpen && (
              <button
                type="button"
                onClick={() => setBuilder2InspectorOpen(false)}
                className="hidden min-h-10 items-center rounded-[11px] border border-[#ded8cf] bg-[#faf8f4] px-3 text-[11px] font-black text-[#665f57] transition hover:bg-white md:inline-flex"
              >
                Gata
              </button>
            )}

            <button
              type="button"
              onClick={openFinalPreview}
              className="inline-flex min-h-10 items-center gap-2 rounded-[11px] border border-[#ded8cf] bg-white px-3 text-[12px] font-bold transition hover:bg-[#f8f5f0]"
            >
              <Icon name="eye" />

              <span className="hidden md:inline">
                Preview
              </span>
            </button>



            <button
              type="button"
              onClick={openPublishCheck}
              disabled={initState !== "ready"}
              title="Verifică invitația înainte de publicare"
              className="inline-flex min-h-10 items-center gap-2 rounded-[11px] bg-[#171717] px-3 text-[12px] font-bold text-white transition hover:bg-[#2b2926] disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Icon name="send" />

              <span className="hidden md:inline">
                Publică
              </span>
            </button>
          </div>
        </header>

        {/* VELORA BUILDER 2.0 — STEP 5A2B.3 WIDE EDITOR */}
        <div
          data-builder2-focus-shell
          data-builder2-wide-editor
          data-inspector-open={builder2InspectorOpen ? "true" : "false"}
          className={`min-h-0 overflow-visible min-[961px]:grid min-[961px]:h-[calc(100dvh-72px)] min-[961px]:overflow-hidden ${
            builder2InspectorOpen
              ? "min-[961px]:grid-cols-[300px_minmax(420px,1fr)_300px]"
              : "min-[961px]:grid-cols-[300px_minmax(460px,1fr)]"
          }`}
        >
          {/* LEFT BUILDER MENU */}
          <aside
            id="velora-builder-content-sheet"
            className={`fixed inset-x-0 bottom-0 z-[130] h-[min(80dvh,760px)] max-h-[80dvh] w-full overflow-y-auto overscroll-contain rounded-t-[28px] border-t border-[#ebe3da] bg-[#fcfbf8] px-4 pb-[calc(96px+env(safe-area-inset-bottom))] pt-3 shadow-[0_-24px_70px_rgba(34,28,22,.18)] transition-transform duration-[260ms] ease-out [touch-action:pan-y] [-webkit-overflow-scrolling:touch] min-[961px]:static min-[961px]:z-auto min-[961px]:h-full min-[961px]:max-h-none min-[961px]:w-auto min-[961px]:translate-y-0 min-[961px]:rounded-none min-[961px]:border-r min-[961px]:border-t-0 min-[961px]:bg-white min-[961px]:px-3 min-[961px]:py-4 min-[961px]:shadow-none ${
              mobileBuilderMenuOpen ? "translate-y-0" : "translate-y-full"
            }`}
          >
            <div className="sticky -top-3 z-20 -mx-4 -mt-3 mb-2 border-b border-[#ebe4dc] bg-[#fcfbf8]/95 px-4 pb-3 pt-2 backdrop-blur-xl min-[961px]:hidden">
              <div className="mx-auto mb-2 h-1 w-10 rounded-full bg-[#d8d0c7]" />
              <div className="flex min-h-[48px] items-center justify-between gap-3">
                <div>
                  <span className="text-[8px] font-black uppercase tracking-[0.14em] text-[#a18455]">
                    Invitația ta
                  </span>
                  <b className="mt-0.5 block font-serif text-[22px]">Conținut</b>
                </div>
                <button
                  type="button"
                  onClick={() => setMobileBuilderMenuOpen(false)}
                  className="grid h-10 w-10 place-items-center rounded-[10px] border border-[#ded7ce] bg-white"
                  aria-label="Închide Conținut"
                >
                  <Icon name="close" className="h-5 w-5" />
                </button>
              </div>
            </div>

            {/* VELORA BUILDER 2.0 — STEP 5A1 SIMPLIFIED SHELL */}
            <div className="hidden rounded-[16px] border border-[#e5dfd7] bg-[#fbfaf7] px-3.5 py-3 min-[961px]:block">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <span className="text-[8px] font-black uppercase tracking-[0.16em] text-[#a18455]">
                    Invitația ta
                  </span>
                  <b className="mt-1 block truncate font-serif text-[17px] leading-tight text-[#26231f]">
                    {coupleName}
                  </b>
                  <span className="mt-1 block truncate text-[9px] text-[#8a8178]">
                    {eventDateLabel}
                  </span>
                </div>

                <span className="shrink-0 rounded-full border border-[#e2d8c9] bg-white px-2 py-1 text-[7px] font-black uppercase tracking-[0.08em] text-[#8a7352]">
                  {draftDocument.template.name}
                </span>
              </div>
            </div>

            <div className="mt-5 hidden px-1 min-[961px]:block">
              <span className="text-[8px] font-black uppercase tracking-[0.16em] text-[#9b938a]">
                Editează
              </span>
              <h2 className="mt-1 font-serif text-[19px] leading-tight text-[#282522]">
                Ce vrei să modifici?
              </h2>
              <p className="mt-1 text-[9px] leading-4 text-[#8a8279]">
                Conținutul, aspectul și experiența invitației sunt separate ca să găsești rapid ce cauți.
              </p>
            </div>

            <nav className="mt-3 hidden gap-2 min-[961px]:grid" aria-label="VELORA Builder 2.0">
              <button
                type="button"
                onClick={() => openBuilderPanel("content")}
                className={`group flex min-h-[58px] items-center gap-3 rounded-[14px] border px-3 text-left transition ${
                  builderPanel === "content"
                    ? "border-[#27231f] bg-[#27231f] text-white shadow-[0_9px_26px_rgba(39,35,31,.12)]"
                    : "border-[#e7e0d7] bg-white text-[#332f2a] hover:border-[#d7c9b6] hover:bg-[#fcfaf6]"
                }`}
              >
                <span
                  className={`grid h-9 w-9 shrink-0 place-items-center rounded-[11px] ${
                    builderPanel === "content"
                      ? "bg-white/10 text-[#ead8b6]"
                      : "bg-[#f4efe7] text-[#8a6e45]"
                  }`}
                >
                  <Icon name="content" className="h-[17px] w-[17px]" />
                </span>
                <span className="min-w-0">
                  <b className="block text-[11px]">Conținut</b>
                  <small
                    className={`mt-0.5 block text-[8px] leading-3 ${
                      builderPanel === "content" ? "text-white/60" : "text-[#918980]"
                    }`}
                  >
                    Nume, poveste, program, locație, RSVP
                  </small>
                </span>
              </button>

              <button
                type="button"
                onClick={() => openBuilderPanel("templates")}
                className={`group flex min-h-[58px] items-center gap-3 rounded-[14px] border px-3 text-left transition ${
                  builderPanel === "templates" ||
                  builderPanel === "theme" ||
                  builderPanel === "media"
                    ? "border-[#27231f] bg-[#27231f] text-white shadow-[0_9px_26px_rgba(39,35,31,.12)]"
                    : "border-[#e7e0d7] bg-white text-[#332f2a] hover:border-[#d7c9b6] hover:bg-[#fcfaf6]"
                }`}
              >
                <span
                  className={`grid h-9 w-9 shrink-0 place-items-center rounded-[11px] ${
                    builderPanel === "templates" ||
                    builderPanel === "theme" ||
                    builderPanel === "media"
                      ? "bg-white/10 text-[#ead8b6]"
                      : "bg-[#f4efe7] text-[#8a6e45]"
                  }`}
                >
                  <Icon name="palette" className="h-[17px] w-[17px]" />
                </span>
                <span className="min-w-0">
                  <b className="block text-[11px]">Design</b>
                  <small
                    className={`mt-0.5 block text-[8px] leading-3 ${
                      builderPanel === "templates" ||
                      builderPanel === "theme" ||
                      builderPanel === "media"
                        ? "text-white/60"
                        : "text-[#918980]"
                    }`}
                  >
                    Invitație, stil vizual și fotografii
                  </small>
                </span>
              </button>

              {getTemplateDefinition(
                draftDocument.template.key as TemplateKey
              ).collection === "signature" && (
                <button
                  type="button"
                  onClick={() => openBuilderPanel("experience")}
                  className={`group flex min-h-[58px] items-center gap-3 rounded-[14px] border px-3 text-left transition ${
                    builderPanel === "experience"
                      ? "border-[#27231f] bg-[#27231f] text-white shadow-[0_9px_26px_rgba(39,35,31,.12)]"
                      : "border-[#e7e0d7] bg-white text-[#332f2a] hover:border-[#d7c9b6] hover:bg-[#fcfaf6]"
                  }`}
                >
                  <span
                    className={`grid h-9 w-9 shrink-0 place-items-center rounded-[11px] text-[15px] ${
                      builderPanel === "experience"
                        ? "bg-white/10 text-[#ead8b6]"
                        : "bg-[#f4efe7] text-[#8a6e45]"
                    }`}
                    aria-hidden="true"
                  >
                    ✦
                  </span>
                  <span className="min-w-0">
                    <span className="flex items-center gap-2">
                      <b className="block text-[11px]">Experiență</b>
                      <small
                        className={`rounded-full px-1.5 py-0.5 text-[6px] font-black uppercase tracking-[0.08em] ${
                          builderPanel === "experience"
                            ? "bg-white/10 text-[#ead8b6]"
                            : "bg-[#efe5d7] text-[#8d704b]"
                        }`}
                      >
                        Signature
                      </small>
                    </span>
                    <small
                      className={`mt-0.5 block text-[8px] leading-3 ${
                        builderPanel === "experience" ? "text-white/60" : "text-[#918980]"
                      }`}
                    >
                      Deschidere, animații și muzică
                    </small>
                  </span>
                </button>
              )}
            </nav>

            {(builderPanel === "templates" ||
              builderPanel === "theme" ||
              builderPanel === "media") && (
              <div className="mt-3 hidden rounded-[14px] border border-[#e7e0d7] bg-[#faf8f4] p-2 min-[961px]:block">
                <div className="grid grid-cols-3 gap-1">
                  <button
                    type="button"
                    onClick={() => openBuilderPanel("templates")}
                    className={`min-h-9 rounded-[9px] px-2 text-[8px] font-black transition ${
                      builderPanel === "templates"
                        ? "bg-white text-[#2d2925] shadow-sm"
                        : "text-[#877f76] hover:bg-white/70"
                    }`}
                  >
                    Invitații
                  </button>
                  <button
                    type="button"
                    onClick={() => openBuilderPanel("theme")}
                    className={`min-h-9 rounded-[9px] px-2 text-[8px] font-black transition ${
                      builderPanel === "theme"
                        ? "bg-white text-[#2d2925] shadow-sm"
                        : "text-[#877f76] hover:bg-white/70"
                    }`}
                  >
                    Stil
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMediaContextTarget(null);
                      openBuilderPanel("media");
                    }}
                    className={`min-h-9 rounded-[9px] px-2 text-[8px] font-black transition ${
                      builderPanel === "media"
                        ? "bg-white text-[#2d2925] shadow-sm"
                        : "text-[#877f76] hover:bg-white/70"
                    }`}
                  >
                    Media · {mediaUsage.files}/{mediaLimits.files}
                  </button>
                </div>
              </div>
            )}

            <button
              type="button"
              onClick={openBuilderGuide}
              className="mt-3 hidden min-h-9 w-full items-center justify-between rounded-[10px] px-2.5 text-left text-[9px] font-bold text-[#8b837a] transition hover:bg-[#f8f5f0] hover:text-[#3a3530] min-[961px]:flex"
            >
              <span>Ai nevoie de ajutor?</span>
              <Icon name="help" className="h-4 w-4" />
            </button>

            {/* VELORA BUILDER 2.0 — STEP 5A2A FOCUSED CONTENT */}
            {builderPanel === "content" && (
              <div className="mt-1 min-[961px]:mt-5">
                <div className="px-1">
                  <span className="text-[8px] font-black uppercase tracking-[0.15em] text-[#9b938a]">
                    Conținut
                  </span>

                  <h3 className="mt-1 font-serif text-[18px] leading-tight text-[#292622]">
                    Povestea voastră
                  </h3>

                  <p className="mt-1 text-[9px] leading-4 text-[#8d857c]">
                    Alege o secțiune și editează doar ceea ce ai nevoie.
                  </p>
                </div>

                <div className="mt-3 grid gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setMobileBuilderMenuOpen(false);
                      openSectionEditor("hero");
                    }}
                    className="group flex min-h-[60px] w-full items-center gap-3 rounded-[16px] border border-[#ebe4db] bg-white/95 px-3.5 text-left shadow-[0_4px_16px_rgba(58,47,35,.035)] transition active:scale-[0.995] hover:border-[#d8cab8] hover:bg-white"
                  >
                    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-[11px] bg-[#f4efe7] text-[14px] text-[#8a6e45]">
                      ✦
                    </span>

                    <span className="min-w-0 flex-1">
                      <b className="block text-[11px] text-[#302c28]">
                        Nume & data
                      </b>
                      <small className="mt-0.5 block truncate text-[8px] text-[#918980]">
                        Coperta și detaliile principale
                      </small>
                    </span>

                    <span aria-hidden="true" className="text-[20px] font-light text-[#b5ada4]">
                      ›
                    </span>
                  </button>

                  {sectionManagerRows.map((section) => {
                    const hint =
                      section.id === "story"
                        ? "Textul și fotografia poveștii voastre"
                        : section.id === "schedule"
                          ? "Momentele importante ale zilei"
                          : section.id === "gallery"
                            ? "Fotografiile invitației"
                            : section.id === "location"
                              ? "Locația și harta"
                              : section.id === "rsvp"
                                ? "Confirmarea participării"
                                : section.id === "guestbook"
                                  ? "Mesajele invitaților"
                                  : "Editează această secțiune";

                    return (
                      <button
                        type="button"
                        key={section.id}
                        onClick={() => {
                          setMobileBuilderMenuOpen(false);
                          if (section.kind === "core") {
                            openSectionEditor(
                              section.id as InvitationSectionKey
                            );
                          } else {
                            openExtraSectionEditor(section.id);
                          }
                        }}
                        className="group flex min-h-[60px] w-full items-center gap-3 rounded-[16px] border border-[#ebe4db] bg-white/95 px-3.5 text-left shadow-[0_4px_16px_rgba(58,47,35,.035)] transition active:scale-[0.995] hover:border-[#d8cab8] hover:bg-white"
                      >
                        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-[11px] bg-[#f4efe7] text-[12px] font-black text-[#8a6e45]">
                          {section.kind === "extra" ? section.icon : "•"}
                        </span>

                        <span className="min-w-0 flex-1">
                          <span className="flex items-center gap-2">
                            <b className="truncate text-[11px] text-[#302c28]">
                              {section.label}
                            </b>

                            {section.status === "Premium" && (
                              <small className="rounded-full bg-[#f2e9dc] px-1.5 py-0.5 text-[6px] font-black uppercase tracking-[0.08em] text-[#8b6c42]">
                                Premium
                              </small>
                            )}
                          </span>

                          <small className="mt-0.5 block truncate text-[8px] text-[#918980]">
                            {hint}
                          </small>
                        </span>

                        <span aria-hidden="true" className="text-[20px] font-light text-[#b5ada4]">
                          ›
                        </span>
                      </button>
                    );
                  })}
                </div>

                <details className="mt-3 overflow-hidden rounded-[16px] border border-[#e9e1d8] bg-white/70 shadow-[0_3px_14px_rgba(58,47,35,.025)]">
                  <summary className="flex min-h-[44px] cursor-pointer list-none items-center justify-between gap-3 px-3 text-[9px] font-bold text-[#766f67]">
                    <span>Organizează secțiunile</span>
                    <span aria-hidden="true" className="text-[15px] text-[#aaa198]">⌄</span>
                  </summary>

                  <div className="border-t border-[#e7e0d7] p-2">
                    {sectionManagerRows.map((section, index) => {
                      const canMoveUp = index > 0;
                      const canMoveDown = index < sectionManagerRows.length - 1;

                      return (
                        <div
                          key={`builder2-order-${section.id}`}
                          className="flex min-h-[44px] items-center gap-2 border-b border-[#eee8df] px-1 last:border-b-0"
                        >
                          <span className="min-w-0 flex-1 truncate text-[9px] font-bold text-[#4e4943]">
                            {section.label}
                          </span>

                          <button
                            type="button"
                            disabled={!canMoveUp}
                            onClick={() => moveInvitationSection(section.id, -1)}
                            aria-label={`Mută ${section.label} mai sus`}
                            title="Mută mai sus"
                            className="grid h-8 w-8 place-items-center rounded-[8px] border border-[#e0d9cf] bg-white text-[#645d55] disabled:cursor-not-allowed disabled:opacity-25"
                          >
                            <Icon name="arrow-up" className="h-3.5 w-3.5" />
                          </button>

                          <button
                            type="button"
                            disabled={!canMoveDown}
                            onClick={() => moveInvitationSection(section.id, 1)}
                            aria-label={`Mută ${section.label} mai jos`}
                            title="Mută mai jos"
                            className="grid h-8 w-8 place-items-center rounded-[8px] border border-[#e0d9cf] bg-white text-[#645d55] disabled:cursor-not-allowed disabled:opacity-25"
                          >
                            <Icon name="arrow-down" className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      );
                    })}

                    <button
                      type="button"
                      onClick={() => {
                        setMobileBuilderMenuOpen(false);
                        openSectionLibrary();
                      }}
                      className="mt-2 min-h-10 w-full rounded-[10px] border border-dashed border-[#cdbfae] bg-white px-3 text-[9px] font-black text-[#6d655d]"
                    >
                      + Adaugă o secțiune
                    </button>
                  </div>
                </details>
              </div>
            )}

          </aside>

          {/* CANVAS */}
          <main className="min-h-0 overflow-visible bg-[#efeae2] px-0 pb-24 pt-0 [touch-action:pan-y] min-[961px]:h-full min-[961px]:overflow-y-auto min-[961px]:overflow-x-hidden min-[961px]:overscroll-contain min-[961px]:p-[18px] min-[961px]:pb-[18px]">
            <div className="mx-auto max-w-[900px]">
              <div className="mb-3 hidden w-full items-center rounded-[12px] border border-[#ddd6cc] bg-white p-1 shadow-sm min-[961px]:mb-4 min-[961px]:inline-flex min-[961px]:w-auto">
                {deviceOptions.map((option) => {
                  const active = device === option.id;
                  const previewOnly =
                    isCompactViewport && option.id !== "mobile";

                  return (
                    <button
                      key={option.id}
                      type="button"
                      onClick={() => selectPreviewDevice(option.id)}
                      className={`relative inline-flex min-h-10 flex-1 items-center justify-center gap-2 rounded-[9px] px-3 text-[10px] font-bold transition min-[961px]:flex-none ${
                        active
                          ? "bg-[#171717] text-white"
                          : "text-[#746d65] hover:bg-[#f7f3ed]"
                      }`}
                    >
                      <Icon name={option.icon} />
                      {option.label}

                      {previewOnly && (
                        <span
                          className={`absolute right-1 top-1 h-1.5 w-1.5 rounded-full ${
                            active ? "bg-[#d8bd85]" : "bg-[#b99b67]"
                          }`}
                          aria-hidden="true"
                        />
                      )}
                    </button>
                  );
                })}
              </div>

              {readOnlyDevicePreview && (
                <div className="mb-3 flex items-start justify-between gap-3 rounded-[14px] border border-[#dfd3bd] bg-[#fffaf0] px-3 py-3 text-left shadow-sm min-[961px]:hidden">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="rounded-full bg-[#171717] px-2 py-1 text-[8px] font-black uppercase tracking-[0.08em] text-white">
                        Preview {device === "desktop" ? "PC" : "Tabletă"}
                      </span>
                      <span className="text-[8px] font-black uppercase tracking-[0.08em] text-[#9c7c45]">
                        Read-only
                      </span>
                    </div>
                    <p className="mt-2 text-[10px] leading-4 text-[#756b60]">
                      Previzualizarea este scalată pentru ecranul telefonului. Editarea pentru PC și Tabletă este disponibilă pe desktop.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => returnToMobileEditing()}
                    className="shrink-0 rounded-[10px] border border-[#171717] bg-[#171717] px-3 py-2 text-[9px] font-black text-white"
                  >
                    Editează Telefon
                  </button>
                </div>
              )}

              <div
                className={`mx-auto ${readOnlyDevicePreview ? "" : `w-full ${deviceWidth}`} rounded-[18px] bg-[#171717] p-[5px] shadow-[0_14px_38px_rgba(0,0,0,0.14)] transition-[width,border-radius,padding] duration-200 min-[961px]:rounded-[24px] min-[961px]:p-[10px] min-[961px]:shadow-[0_24px_70px_rgba(0,0,0,0.18)]`}
                style={
                  readOnlyDevicePreview
                    ? {
                        width: `${logicalPreviewWidth}px`,
                        maxWidth: "none",
                        zoom: compactPreviewScale,
                      }
                    : undefined
                }
              >
                <div className="overflow-hidden rounded-[16px] bg-white">
                  {renderInvitationPreview()}
                </div>
              </div>
            </div>
          </main>

          {/* INSPECTOR */}
          <aside
            id="velora-builder-inspector"
            className={`fixed inset-x-0 bottom-0 z-[140] h-[88dvh] max-h-[88dvh] overflow-hidden rounded-t-[28px] border-t border-[#ebe3da] bg-[#fcfbf8] p-0 shadow-[0_-24px_70px_rgba(34,28,22,.18)] transition-transform duration-[260ms] ease-out min-[961px]:relative min-[961px]:static min-[961px]:z-auto min-[961px]:h-full min-[961px]:max-h-none min-[961px]:translate-y-0 min-[961px]:rounded-none min-[961px]:border-l min-[961px]:border-t-0 min-[961px]:bg-white min-[961px]:shadow-none ${builder2InspectorOpen ? "min-[961px]:block" : "min-[961px]:hidden"} ${
              mobileInspectorOpen ? "translate-y-0" : "translate-y-full"
            }`}
          >
            <div
              id="velora-builder-inspector-content"
              className="h-full overflow-y-auto overscroll-contain p-4 pb-[calc(112px+env(safe-area-inset-bottom))] [touch-action:pan-y] [-webkit-overflow-scrolling:touch] min-[961px]:pb-4"
            >
            <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-[#d8d0c7] min-[961px]:hidden" />

            <div className="sticky top-0 z-[60] -mx-4 -mt-1 flex items-start justify-between gap-3 border-b border-[#ece6de] bg-white px-4 pb-4 pt-1 min-[961px]:static min-[961px]:mx-0 min-[961px]:mt-0 min-[961px]:block min-[961px]:px-0 min-[961px]:pt-0">
              <div>
              <span className="text-[8px] font-black uppercase tracking-[0.14em] text-[#a18455]">
                Inspector
              </span>

              <h2 className="mt-1 font-serif text-[24px] font-semibold">
                {builderPanel === "templates"
                  ? templatePanelTab === "style"
                    ? "Personalizează"
                    : "Template-uri VELORA"
                  : builderPanel === "theme"
                    ? "Temă & fonturi"
                    : builderPanel === "experience"
                      ? "Experiență"
                      : builderPanel === "media"
                      ? mediaContextTarget === "hero"
                        ? "Alege fotografia Hero"
                        : mediaContextTarget === "story"
                          ? "Alege fotografia Poveste"
                          : mediaContextTarget === "gallery"
                            ? "Alege pentru Galerie"
                            : "Media Library"
                      : SECTION_LABELS[
                        selectedSection
                      ]}
              </h2>

              <div className="mt-2 hidden flex-wrap items-center gap-1.5 min-[961px]:flex">
                <span className="inline-flex rounded-full bg-[#f1ede7] px-2 py-1 text-[8px] font-black text-[#777067]">
                  Draft v{currentDraftVersion}
                </span>
                <span className="inline-flex rounded-full border border-[#dec99f] bg-[#fff9eb] px-2 py-1 text-[8px] font-black tracking-[0.06em] text-[#8a6b32]">
                  9N.2B2 · ACTIVE BUILDER
                </span>
              </div>
              </div>

              <div className="flex shrink-0 items-center gap-1.5 min-[961px]:hidden">
                <button
                  type="button"
                  onClick={undoBuilder}
                  disabled={!canUndo}
                  className="grid h-10 w-10 place-items-center rounded-[10px] border border-[#ded7ce] bg-white text-[#2f2b27] disabled:opacity-30"
                  aria-label="Înapoi"
                  title="Înapoi"
                >
                  <Icon name="undo" className="h-[17px] w-[17px]" />
                </button>
                <button
                  type="button"
                  onClick={redoBuilder}
                  disabled={!canRedo}
                  className="grid h-10 w-10 place-items-center rounded-[10px] border border-[#ded7ce] bg-white text-[#2f2b27] disabled:opacity-30"
                  aria-label="Înainte"
                  title="Înainte"
                >
                  <Icon name="redo" className="h-[17px] w-[17px]" />
                </button>
                <button
                  type="button"
                  onClick={() => setMobileInspectorOpen(false)}
                  className="grid h-10 w-10 place-items-center rounded-[10px] border border-[#ded7ce] bg-white"
                  aria-label="Închide inspectorul"
                >
                  <Icon name="close" className="h-5 w-5" />
                </button>
              </div>
            </div>

            {builderPanel === "content" &&
              renderSectionAnimationControl(
                selectedExtraSectionId || selectedSection
              )}

            {builderPanel === "media" ? (
              <div className="mt-5 grid gap-4">
                {mediaContextTarget && (
                  <div className="rounded-[14px] border border-[#d8c6a4] bg-[#fff9ed] p-3">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <span className="text-[8px] font-black uppercase tracking-[0.13em] text-[#987443]">
                          Alegi pentru secțiune
                        </span>
                        <b className="mt-1 block text-[11px]">
                          {mediaContextTarget === "hero"
                            ? "Fotografie Hero"
                            : mediaContextTarget === "story"
                              ? "Fotografie Poveste"
                              : "Fotografii Galerie"}
                        </b>
                        <p className="mt-1 text-[8px] leading-4 text-[#81715d]">
                          Selectează o fotografie existentă sau încarcă una nouă. VELORA o aplică direct aici.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={closeMediaContext}
                        className="shrink-0 rounded-[9px] border border-[#ddcfb7] bg-white px-2.5 py-2 text-[8px] font-black"
                      >
                        Înapoi
                      </button>
                    </div>
                  </div>
                )}

                <div className="rounded-[15px] border border-[#e3dbd0] bg-[#faf8f4] p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <span className="text-[8px] font-black uppercase tracking-[0.14em] text-[#9b7e53]">
                        Media Library V54
                      </span>
                      <b className="mt-1 block text-[12px]">Fișierele nunții</b>
                      <p className="mt-1 text-[9px] leading-4 text-[#7d756c]">
                        JPG, PNG, WEBP{plan === "PRO" ? ", MP4 și WEBM" : ""}. Imaginile sunt păstrate privat în Supabase Storage.
                      </p>
                    </div>
                    <span className="rounded-full bg-[#171717] px-2.5 py-1 text-[8px] font-black text-white">
                      {plan}
                    </span>
                  </div>

                  <div className="mt-4 grid grid-cols-2 gap-2">
                    <div className="rounded-[11px] border border-[#e6dfd6] bg-white p-3">
                      <small className="block text-[8px] font-black uppercase text-[#9a9187]">Fișiere</small>
                      <b className="mt-1 block text-[15px]">{mediaUsage.files} / {mediaLimits.files}</b>
                    </div>
                    <div className="rounded-[11px] border border-[#e6dfd6] bg-white p-3">
                      <small className="block text-[8px] font-black uppercase text-[#9a9187]">Spațiu</small>
                      <b className="mt-1 block text-[15px]">{mediaUsedMb.toFixed(mediaUsedMb < 10 ? 1 : 0)} / {mediaLimits.storageMb} MB</b>
                    </div>
                  </div>

                  <div className="mt-3 h-2 overflow-hidden rounded-full bg-[#e9e3da]">
                    <i
                      className="block h-full rounded-full bg-[#b99b67] transition-all"
                      style={{ width: `${mediaStoragePercent}%` }}
                    />
                  </div>
                </div>

                <label className={`grid min-h-[118px] cursor-pointer place-items-center rounded-[15px] border-2 border-dashed p-4 text-center transition ${
                  mediaUploading
                    ? "cursor-wait border-[#cdbb9b] bg-[#fbf7ef]"
                    : "border-[#d8d0c5] bg-white hover:border-[#b99b67] hover:bg-[#fffaf1]"
                }`}>
                  <input
                    type="file"
                    multiple
                    accept={plan === "PRO" ? "image/jpeg,image/png,image/webp,video/mp4,video/webm" : "image/jpeg,image/png,image/webp"}
                    className="hidden"
                    disabled={mediaUploading}
                    onChange={(event) => {
                      uploadMediaFiles(
                        event.target.files,
                        mediaContextTarget
                      );
                      event.currentTarget.value = "";
                    }}
                  />
                  <div>
                    <span className="mx-auto grid h-10 w-10 place-items-center rounded-full bg-[#f1ede6] text-[#7e6b4e]">
                      <Icon name="images" />
                    </span>
                    <b className="mt-2 block text-[11px]">
                      {mediaUploading ? "Se încarcă..." : "Încarcă fotografii"}
                    </b>
                    <span className="mt-1 block text-[8px] text-[#8a8178]">
                      {plan === "PRO" ? "JPG · PNG · WEBP · MP4 · WEBM" : "JPG · PNG · WEBP"}
                    </span>
                  </div>
                </label>

                {mediaError && (
                  <div className="rounded-[12px] border border-[#e5bcbc] bg-[#fff4f4] p-3 text-[9px] leading-4 text-[#945555]">
                    {mediaError}
                  </div>
                )}

                <div>
                  <div className="flex items-center justify-between gap-2">
                    <b className="text-[10px]">Bibliotecă</b>
                    <button
                      type="button"
                      onClick={loadMediaLibrary}
                      className="rounded-[9px] border border-[#ded7ce] px-2.5 py-1.5 text-[8px] font-bold"
                    >
                      Reîncarcă
                    </button>
                  </div>

                  <input
                    value={mediaSearch}
                    onChange={(event) => setMediaSearch(event.target.value)}
                    placeholder="Caută după numele fișierului..."
                    className="mt-3 h-10 w-full rounded-[10px] border border-[#ded7cd] bg-white px-3 text-[10px] outline-none focus:border-[#b99b67]"
                  />

                  {mediaLoading ? (
                    <div className="mt-3 rounded-[12px] border border-[#e6dfd6] bg-[#faf8f4] p-5 text-center text-[9px] text-[#817970]">
                      Se încarcă Media Library...
                    </div>
                  ) : filteredMediaAssets.length === 0 ? (
                    <div className="mt-3 rounded-[12px] border border-[#e6dfd6] bg-[#faf8f4] p-5 text-center text-[9px] leading-4 text-[#817970]">
                      Nu ai încă fișiere media. Încarcă prima fotografie de mai sus.
                    </div>
                  ) : (
                    <div className="mt-3 grid grid-cols-2 gap-2">
                      {filteredMediaAssets.map((asset) => {
                        const active = selectedMediaId === asset.id;
                        return (
                          <button
                            key={asset.id}
                            type="button"
                            onClick={() => setSelectedMediaId(asset.id)}
                            className={`overflow-hidden rounded-[12px] border text-left transition ${
                              active
                                ? "border-[#b99b67] ring-2 ring-[#b99b67]/15"
                                : "border-[#e2dbd2] hover:border-[#cab998]"
                            }`}
                          >
                            <div className="aspect-square bg-[#eee9e2]">
                              {asset.kind === "video" ? (
                                <video src={asset.url} className="h-full w-full object-cover" muted />
                              ) : (
                                <img src={asset.url} alt={asset.originalName} className="h-full w-full object-cover" />
                              )}
                            </div>
                            <div className="p-2">
                              <b className="block truncate text-[8px]">{asset.originalName}</b>
                              <span className="mt-0.5 block text-[7px] text-[#91887f]">
                                {(asset.sizeBytes / 1024 / 1024).toFixed(1)} MB
                              </span>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>

                {selectedMedia && (
                  <div className="rounded-[15px] border border-[#ddd5cb] bg-[#faf8f4] p-4">
                    <span className="text-[8px] font-black uppercase tracking-[0.12em] text-[#9a7d52]">Selectat</span>
                    <b className="mt-1 block truncate text-[11px]">{selectedMedia.originalName}</b>
                    <p className="mt-1 text-[8px] text-[#8b8278]">
                      {selectedMedia.width && selectedMedia.height
                        ? `${selectedMedia.width} × ${selectedMedia.height} · `
                        : ""}
                      {(selectedMedia.sizeBytes / 1024 / 1024).toFixed(1)} MB
                    </p>

                    {selectedMedia.kind === "image" && (
                      mediaContextTarget ? (
                        <div className="mt-3 grid gap-2">
                          <button
                            type="button"
                            onClick={() => applyMediaToContext(selectedMedia)}
                            className="min-h-11 rounded-[10px] bg-[#171717] px-3 text-[9px] font-black text-white"
                          >
                            {mediaContextTarget === "hero"
                              ? "Folosește ca fotografie Hero"
                              : mediaContextTarget === "story"
                                ? "Folosește în Poveste"
                                : "Adaugă în Galerie"}
                          </button>
                          <span className="text-center text-[8px] leading-4 text-[#8c8379]">
                            După alegere revii automat în secțiunea pe care o editezi.
                          </span>
                        </div>
                      ) : (
                        <div className="mt-3 grid gap-2">
                          <button
                            type="button"
                            onClick={() => useMediaAsHero(selectedMedia)}
                            className="min-h-10 rounded-[10px] bg-[#171717] px-3 text-[9px] font-black text-white"
                          >
                            Folosește ca Hero
                          </button>
                          <button
                            type="button"
                            onClick={() => useMediaAsStory(selectedMedia)}
                            className="min-h-10 rounded-[10px] border border-[#dcd4ca] bg-white px-3 text-[9px] font-black"
                          >
                            Folosește în Poveste
                          </button>
                          <button
                            type="button"
                            onClick={() => addMediaToGallery(selectedMedia)}
                            className="min-h-10 rounded-[10px] border border-[#dcd4ca] bg-white px-3 text-[9px] font-black"
                          >
                            Adaugă în Galerie
                          </button>
                        </div>
                      )
                    )}

                    <button
                      type="button"
                      onClick={() => deleteMediaAsset(selectedMedia)}
                      className="mt-3 min-h-10 w-full rounded-[10px] border border-[#e2bcbc] bg-[#fff6f6] px-3 text-[9px] font-black text-[#995454]"
                    >
                      Șterge definitiv fișierul
                    </button>
                  </div>
                )}

                <div className="rounded-[13px] border border-[#eadcc6] bg-[#fbf7ef] p-3">
                  <b className="text-[9px] text-[#735e3e]">Regulile V54 sunt păstrate</b>
                  <p className="mt-1 text-[8px] leading-4 text-[#837461]">
                    FREE: 5 fișiere · PREMIUM: 30 · PRO: 100. Video este PRO. Spațiul real rămâne cel din planul VELORA.
                  </p>
                </div>
              </div>
            ) : builderPanel ===
            "templates" ? (
              <div className="mt-5 grid gap-4">
                <div className={`${templatePanelTab === "style" ? "hidden" : "block"} rounded-[14px] border border-[#eadcc6] bg-[#fbf7ef] p-4`}>
                  <b className="block text-[11px] text-[#6f5b3d]">
                    Template = identitatea invitației
                  </b>

                  <p className="mt-1 text-[9px] leading-5 text-[#817464]">
                    Ca în V54: Basic și Sage sunt FREE, Rose Garden și Pearl Editorial sunt PREMIUM, iar Noir Héritage este PRO. Modelele blocate pot fi previzualizate fără să fie salvate.
                  </p>
                </div>

                {templatePanelTab === "models" && (
                  <div className="grid gap-3">
                    <div className="rounded-[15px] border border-[#e4ddd3] bg-white p-2">
                      <div className="grid grid-cols-3 gap-1.5">
                        {([
                          ["essential", "Essential"],
                          ["signature", "Signature"],
                          ["atelier", "Atelier"],
                        ] as const).map(([collectionKey, label]) => {
                          const selected =
                            templateCollection === collectionKey;

                          return (
                            <button
                              key={collectionKey}
                              type="button"
                              onClick={() => {
                                setTemplateCollection(collectionKey);

                                if (collectionKey !== "essential") {
                                  setPreviewTemplateKey(null);
                                  setPreviewTemplateVariant(null);
                                }
                              }}
                              className={`min-h-10 rounded-[10px] px-2 text-[8px] font-black transition ${
                                selected
                                  ? "bg-[#171717] text-white"
                                  : "bg-[#f6f2ec] text-[#756d63] hover:bg-[#efe8de]"
                              }`}
                            >
                              {label}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="px-1">
                      <span className="text-[8px] font-black uppercase tracking-[0.14em] text-[#a08761]">
                        {templateCollection === "essential"
                          ? "VELORA Essential"
                          : templateCollection === "signature"
                            ? "VELORA Signature"
                            : "VELORA Atelier"}
                      </span>

                      <p className="mt-1 text-[9px] leading-4 text-[#81786d]">
                        {templateCollection === "essential"
                          ? "Template-urile V54 existente, complet funcționale și compatibile cu invitațiile deja create."
                          : templateCollection === "signature"
                            ? "Experiențe animate premium. Bloom și Maison sunt disponibile, iar Editorial este în dezvoltare."
                            : "Colecții de autor cu ilustrații și animații mai complexe, gândite pentru experiențe VELORA de top."}
                      </p>
                    </div>
                  </div>
                )}

                {previewTemplateKey && templatePanelTab === "models" && (
                  <div className="rounded-[13px] border border-[#d8c6a4] bg-[#fff9ed] p-3">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <span className="text-[8px] font-black uppercase tracking-[0.12em] text-[#9a7745]">
                          Preview nesalvat
                        </span>

                        <b className="mt-1 block text-[11px] text-[#5f513d]">
                          {
                            getTemplateDefinition(
                              previewTemplateKey
                            ).name
                          }
                        </b>

                        <p className="mt-1 text-[8px] leading-4 text-[#8a7659]">
                          Poți compara designul și variantele. La F5 revii automat la template-ul salvat.
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={
                          closeTemplatePreview
                        }
                        className="shrink-0 rounded-[9px] border border-[#ddcfb8] bg-white px-2.5 py-2 text-[8px] font-black text-[#6b5b45]"
                      >
                        Închide
                      </button>
                    </div>
                  </div>
                )}

                <div className={templatePanelTab === "style" ? "hidden" : "grid gap-3"}>
                  {TEMPLATE_DEFINITIONS.filter(
                    (template) =>
                      template.collection === templateCollection
                  ).map(
                    (template) => {
                      const active =
                        draftDocument.template.key ===
                        template.key;

                      const previewing =
                        previewTemplateKey ===
                        template.key;

                      const allowed =
                        currentPlanRank(plan) >=
                        templateTierRank(
                          template.tier
                        );

                      const defaultVariant =
                        getDefaultTemplateVariant(
                          template.key
                        );

                      const cardVisual =
                        getTemplateVisualPreset(
                          template.key,
                          defaultVariant
                        );

                      return (
                        <div
                          key={template.key}
                          className={`overflow-hidden rounded-[15px] border bg-white ${
                            active
                              ? "border-[#b99b67] ring-2 ring-[#b99b67]/15"
                              : previewing
                                ? "border-[#bca67c] ring-2 ring-[#bca67c]/15"
                                : "border-[#e4ddd3]"
                          }`}
                        >
                          <div
                            className="relative flex min-h-[150px] items-center justify-center overflow-hidden px-4 text-center"
                            style={{
                              background:
                                cardVisual.heroBackground,
                              color:
                                cardVisual.heroText,
                            }}
                          >
                            <img
                              src={V54_TEMPLATE_ASSETS.cards[template.key]}
                              alt=""
                              aria-hidden="true"
                              className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-45"
                            />

                            {template.key !==
                              "basic" && (
                              <>
                                <TemplateCornerDecor
                                  templateKey={
                                    template.key
                                  }
                                  variant={
                                    defaultVariant
                                  }
                                  position="top-left"
                                  accent={
                                    cardVisual.accent
                                  }
                                  muted={
                                    cardVisual.muted
                                  }
                                />

                                <TemplateCornerDecor
                                  templateKey={
                                    template.key
                                  }
                                  variant={
                                    defaultVariant
                                  }
                                  position="bottom-right"
                                  accent={
                                    cardVisual.accent
                                  }
                                  muted={
                                    cardVisual.muted
                                  }
                                />

                                <div
                                  className="pointer-events-none absolute inset-0 z-[1]"
                                  style={{
                                    background:
                                      template.key ===
                                      "noir"
                                        ? "radial-gradient(ellipse at center, rgba(25,24,21,.16), rgba(0,0,0,0) 70%)"
                                        : "radial-gradient(ellipse at center, rgba(255,255,255,.96), rgba(255,255,255,.65) 45%, rgba(255,255,255,0) 76%)",
                                  }}
                                />
                              </>
                            )}

                            <div className="relative z-10">
                              <span className="text-[7px] font-black uppercase tracking-[0.18em] opacity-70">
                                ÎMPREUNĂ PENTRU TOTDEAUNA
                              </span>

                              <b
                                className="mt-2 block text-[24px] leading-none"
                                style={{
                                  fontFamily: `${template.displayFont}, Georgia, serif`,
                                }}
                              >
                                Mire & Mireasă
                              </b>

                              <span className="mt-2 block text-[8px] font-bold opacity-75">
                                24 August 2026 · Suceava
                              </span>
                            </div>

                            <span className="absolute right-2 top-2 z-20 rounded-full bg-white/90 px-2 py-1 text-[7px] font-black text-[#2f2a25]">
                              {template.tier}
                            </span>

                            {active && (
                              <span className="absolute left-2 top-2 z-20 rounded-full bg-[#171717] px-2 py-1 text-[7px] font-black text-white">
                                ACTIV ✓
                              </span>
                            )}

                            {previewing &&
                              !active && (
                              <span className="absolute left-2 top-2 z-20 rounded-full bg-[#9b7e4d] px-2 py-1 text-[7px] font-black text-white">
                                PREVIEW
                              </span>
                            )}
                          </div>

                          <div className="p-3">
                            <div className="flex items-start justify-between gap-2">
                              <div>
                                <b className="block text-[11px]">
                                  {template.name}
                                </b>

                                <span className="mt-0.5 block text-[8px] uppercase tracking-[0.08em] text-[#9a9187]">
                                  {template.category}
                                </span>
                              </div>
                            </div>

                            <p className="mt-2 text-[9px] leading-4 text-[#7f776e]">
                              {template.description}
                            </p>

                            <div className="mt-2 flex flex-wrap gap-1">
                              {template.tags.map(
                                (tag) => (
                                  <span
                                    key={tag}
                                    className="rounded-full bg-[#f3efe9] px-2 py-1 text-[7px] font-bold text-[#7c7369]"
                                  >
                                    {tag}
                                  </span>
                                )
                              )}
                            </div>

                            {active ? (
                              <button
                                type="button"
                                onClick={openTemplateCustomization}
                                className="mt-3 min-h-10 w-full rounded-[10px] border border-[#171717] bg-[#171717] px-3 text-[9px] font-black text-white"
                              >
                                Personalizează
                              </button>
                            ) : allowed ? (
                              <button
                                type="button"
                                onClick={() =>
                                  applyTemplate(
                                    template
                                  )
                                }
                                className="mt-3 min-h-10 w-full rounded-[10px] border border-[#171717] bg-[#171717] px-3 text-[9px] font-black text-white"
                              >
                                Aplică template
                              </button>
                            ) : (
                              <div className="mt-3 grid grid-cols-2 gap-2">
                                <button
                                  type="button"
                                  onClick={() =>
                                    previewing
                                      ? closeTemplatePreview()
                                      : previewLockedTemplate(
                                          template.key
                                        )
                                  }
                                  className="min-h-10 rounded-[10px] border border-[#cdbb9e] bg-[#fffaf0] px-2 text-[8px] font-black text-[#7b623d]"
                                >
                                  {previewing
                                    ? "Închide preview"
                                    : "Previzualizează"}
                                </button>

                                <Link
                                  href={`${weddingBase}/billing`}
                                  className="flex min-h-10 items-center justify-center rounded-[10px] border border-[#171717] bg-[#171717] px-2 text-center text-[8px] font-black text-white"
                                >
                                  Upgrade {template.tier}
                                </Link>
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    }
                  )}

                  {templateCollection !== "essential" &&
                    UPCOMING_TEMPLATE_DEFINITIONS.filter(
                      (template) =>
                        template.collection === templateCollection
                    ).map((template) => (
                      <div
                        key={template.id}
                        className="overflow-hidden rounded-[15px] border border-[#e4ddd3] bg-white"
                      >
                        <div
                          className={`relative flex min-h-[150px] items-center justify-center overflow-hidden px-5 text-center ${
                            template.collection === "signature"
                              ? "bg-[radial-gradient(circle_at_50%_35%,#fffdf8_0%,#eee5d7_48%,#d9c6ab_100%)]"
                              : "bg-[radial-gradient(circle_at_50%_30%,#2e2a27_0%,#171615_58%,#0e0d0c_100%)]"
                          }`}
                        >
                          <div
                            className={`absolute inset-x-8 top-6 h-px ${
                              template.collection === "signature"
                                ? "bg-[#b99b67]/45"
                                : "bg-[#d8b979]/45"
                            }`}
                          />
                          <div
                            className={`absolute inset-x-8 bottom-6 h-px ${
                              template.collection === "signature"
                                ? "bg-[#b99b67]/45"
                                : "bg-[#d8b979]/45"
                            }`}
                          />

                          <div className="relative z-10">
                            <span
                              className={`text-[7px] font-black uppercase tracking-[0.18em] ${
                                template.collection === "signature"
                                  ? "text-[#8f7652]"
                                  : "text-[#d8b979]"
                              }`}
                            >
                              {template.collection === "signature"
                                ? "SIGNATURE EXPERIENCE"
                                : "ATELIER EXPERIENCE"}
                            </span>

                            <b
                              className={`mt-2 block font-serif text-[24px] leading-none ${
                                template.collection === "signature"
                                  ? "text-[#3d3328]"
                                  : "text-[#f2eadb]"
                              }`}
                            >
                              {template.name.replace("VELORA ", "")}
                            </b>

                            <span
                              className={`mt-2 block text-[8px] font-bold ${
                                template.collection === "signature"
                                  ? "text-[#7f705f]"
                                  : "text-[#b9aa95]"
                              }`}
                            >
                              Animated invitation experience
                            </span>
                          </div>

                          <span className="absolute right-2 top-2 rounded-full bg-white/90 px-2 py-1 text-[7px] font-black text-[#2f2a25]">
                            {template.tier}
                          </span>
                        </div>

                        <div className="p-3">
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <b className="block text-[11px]">
                                {template.name}
                              </b>
                              <span className="mt-0.5 block text-[8px] uppercase tracking-[0.08em] text-[#9a9187]">
                                {template.category}
                              </span>
                            </div>

                            <span className="rounded-full bg-[#f2ede5] px-2 py-1 text-[7px] font-black text-[#8a7659]">
                              ÎN CURÂND
                            </span>
                          </div>

                          <p className="mt-2 text-[9px] leading-4 text-[#7f776e]">
                            {template.description}
                          </p>

                          <div className="mt-2 flex flex-wrap gap-1">
                            {template.tags.map((tag) => (
                              <span
                                key={tag}
                                className="rounded-full bg-[#f3efe9] px-2 py-1 text-[7px] font-bold text-[#7c7369]"
                              >
                                {tag}
                              </span>
                            ))}
                          </div>

                          <button
                            type="button"
                            disabled
                            className="mt-3 min-h-10 w-full cursor-not-allowed rounded-[10px] border border-[#ddd5ca] bg-[#f5f1eb] px-3 text-[9px] font-black text-[#9c9287]"
                          >
                            În dezvoltare
                          </button>
                        </div>
                      </div>
                    ))}
                </div>

                {templatePanelTab === "style" && (
                  <div className="rounded-[14px] border border-[#dccfb9] bg-[#fffaf0] p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <span className="text-[8px] font-black uppercase tracking-[0.14em] text-[#9b7b49]">
                          Personalizare template
                        </span>
                        <b className="mt-1 block font-serif text-[20px]">
                          {draftDocument.template.name}
                        </b>
                        <p className="mt-1 text-[9px] leading-4 text-[#7f7466]">
                          Ca în V54: aici modifici identitatea template-ului activ. Pentru paletă, fonturi, butoane și suprafețe poți continua în Temă & fonturi.
                        </p>
                      </div>
                      <span className="rounded-full bg-white px-2 py-1 text-[7px] font-black text-[#776b5d] ring-1 ring-[#dfd4c5]">
                        {getTemplateDefinition(draftDocument.template.key).tier}
                      </span>
                    </div>

                    <div className="mt-3 grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setTemplatePanelTab("models")}
                        className="min-h-10 rounded-[10px] border border-[#d9d1c7] bg-white px-2 text-[8px] font-black"
                      >
                        ← Modele
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setBuilderPanel("theme");
                          if (isMobileBuilderViewport()) {
                            setMobileInspectorOpen(true);
                          }
                        }}
                        className="min-h-10 rounded-[10px] bg-[#171717] px-2 text-[8px] font-black text-white"
                      >
                        Temă & fonturi
                      </button>
                    </div>
                  </div>
                )}

                {templatePanelTab === "style" && (() => {
                  const effectiveKey =
                    previewTemplateKey ||
                    (draftDocument.template
                      .key as TemplateKey);

                  const variants =
                    TEMPLATE_VARIANTS[
                      effectiveKey
                    ] || [];

                  if (
                    !variants.length ||
                    effectiveKey === "basic"
                  ) {
                    return null;
                  }

                  const currentVariant =
                    previewTemplateKey ===
                    effectiveKey
                      ? previewTemplateVariant ||
                        getDefaultTemplateVariant(
                          effectiveKey
                        )
                      : getSavedTemplateVariant(
                          draftDocument,
                          effectiveKey
                        );

                  return (
                    <div className="rounded-[15px] border border-[#e3dbd1] bg-[#faf8f4] p-4">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <span className="text-[8px] font-black uppercase tracking-[0.13em] text-[#9b8b72]">
                            Stil vizual V54
                          </span>

                          <b className="mt-1 block text-[12px]">
                            {
                              getTemplateDefinition(
                                effectiveKey
                              ).name
                            }
                          </b>
                        </div>

                        <span className="rounded-full bg-white px-2 py-1 text-[7px] font-black text-[#756c62] ring-1 ring-[#ddd5ca]">
                          {
                            getTemplateDefinition(
                              effectiveKey
                            ).tier
                          }
                        </span>
                      </div>

                      <p className="mt-2 text-[9px] leading-4 text-[#80776d]">
                        Variantele de mai jos sunt cele din V54 și schimbă paleta, decorul Hero, galeria și suprafețele secțiunilor.
                      </p>

                      <div className="mt-3 grid gap-2">
                        {variants.map(
                          (variant) => {
                            const selected =
                              currentVariant ===
                              variant.key;

                            const variantAllowed =
                              currentPlanRank(
                                plan
                              ) >=
                              templateTierRank(
                                variant.tier
                              );

                            const variantVisual =
                              getTemplateVisualPreset(
                                effectiveKey,
                                variant.key
                              );

                            const canPersist =
                              !previewTemplateKey &&
                              draftDocument
                                .template
                                .key ===
                                effectiveKey &&
                              variantAllowed;

                            return (
                              <button
                                key={
                                  variant.key
                                }
                                type="button"
                                onClick={() =>
                                  selectTemplateVariant(
                                    effectiveKey,
                                    variant
                                  )
                                }
                                className={`overflow-hidden rounded-[12px] border text-left transition ${
                                  selected
                                    ? "border-[#b99b67] ring-2 ring-[#b99b67]/10"
                                    : "border-[#ded7cd]"
                                }`}
                              >
                                <div
                                  className="relative h-[88px] overflow-hidden"
                                  style={{
                                    background:
                                      variantVisual.heroBackground,
                                  }}
                                >
                                  <TemplateCornerDecor
                                    templateKey={
                                      effectiveKey
                                    }
                                    variant={
                                      variant.key
                                    }
                                    position="top-left"
                                    accent={
                                      variantVisual.accent
                                    }
                                    muted={
                                      variantVisual.muted
                                    }
                                  />

                                  <TemplateCornerDecor
                                    templateKey={
                                      effectiveKey
                                    }
                                    variant={
                                      variant.key
                                    }
                                    position="bottom-right"
                                    accent={
                                      variantVisual.accent
                                    }
                                    muted={
                                      variantVisual.muted
                                    }
                                  />

                                  <div className="absolute inset-0 bg-white/25" />

                                  <span
                                    className="absolute bottom-2 left-2 z-10 rounded-full bg-white/90 px-2 py-1 text-[7px] font-black"
                                    style={{
                                      color:
                                        variantVisual.ink,
                                    }}
                                  >
                                    {variant.tier}
                                  </span>

                                  {selected && (
                                    <span className="absolute right-2 top-2 z-10 rounded-full bg-[#171717] px-2 py-1 text-[7px] font-black text-white">
                                      SELECTAT ✓
                                    </span>
                                  )}
                                </div>

                                <div className="bg-white p-3">
                                  <div className="flex items-center justify-between gap-2">
                                    <b className="text-[10px]">
                                      {
                                        variant.name
                                      }
                                    </b>

                                    {!variantAllowed && (
                                      <span className="rounded-full bg-[#f5ede0] px-2 py-1 text-[7px] font-black text-[#8b6a39]">
                                        PREVIEW
                                      </span>
                                    )}
                                  </div>

                                  <span className="mt-1 block text-[8px] leading-4 text-[#81786e]">
                                    {
                                      variant.note
                                    }
                                  </span>

                                  <span className="mt-2 block text-[8px] font-bold text-[#81786e]">
                                    {canPersist
                                      ? "Se salvează în invitație"
                                      : !variantAllowed
                                        ? `Preview · necesită ${variant.tier}`
                                        : previewTemplateKey
                                          ? "Preview template · nesalvat"
                                          : "Selectează pentru aplicare"}
                                  </span>
                                </div>
                              </button>
                            );
                          }
                        )}
                      </div>
                    </div>
                  );
                })()}

                {templatePanelTab === "style" && !previewTemplateKey && draftDocument.template.key !== "basic" && (() => {
                  const templateKey = draftDocument.template.key as TemplateKey;
                  const currentStyle = draftDocument.template.style as ExtendedTemplateStyle;
                  const flow = currentStyle.flow || "continuous";
                  const layout = currentStyle.layout || "classic";
                  const decor = currentStyle.decor || "full";
                  const roseOwnsDecor = templateKey === "flora";

                  return (
                    <div className="rounded-[15px] border border-[#ddd5ca] bg-white p-4 shadow-[0_12px_30px_rgba(29,25,20,.035)]">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <span className="text-[8px] font-black uppercase tracking-[0.14em] text-[#9b8b72]">
                            Structură V54
                          </span>
                          <b className="mt-1 block text-[12px]">Flow, layout & decor</b>
                          <p className="mt-1 text-[8px] leading-4 text-[#81786e]">
                            Aceste controale sunt parte din identitatea template-ului și se aplică simultan pe PC, Tabletă și Telefon.
                          </p>
                        </div>
                        <span className="rounded-full bg-[#f5f1ea] px-2 py-1 text-[7px] font-black text-[#776b5d]">
                          LIVE
                        </span>
                      </div>

                      <div className="mt-4">
                        <span className="text-[8px] font-black uppercase tracking-[0.08em] text-[#8c8379]">Flow invitație</span>
                        <div className="mt-2 grid grid-cols-2 gap-2">
                          {[
                            ["continuous", "Continuu", "Secțiunile curg ca o singură invitație"],
                            ["cards", "Carduri", "Fiecare secțiune devine o suprafață separată"],
                          ].map(([value, label, note]) => (
                            <button
                              key={value}
                              type="button"
                              onClick={() => updateTemplateStyle("flow", value)}
                              className={`rounded-[11px] border p-3 text-left transition ${flow === value ? "border-[#b99b67] bg-[#fffaf0] ring-2 ring-[#b99b67]/10" : "border-[#e2dbd2] bg-[#faf8f4] hover:bg-white"}`}
                            >
                              <b className="block text-[9px]">{label}</b>
                              <span className="mt-1 block text-[7px] leading-3 text-[#8a8177]">{note}</span>
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="mt-4 border-t border-[#eee8df] pt-4">
                        <span className="text-[8px] font-black uppercase tracking-[0.08em] text-[#8c8379]">Layout</span>
                        <div className="mt-2 grid grid-cols-3 gap-2">
                          {[
                            ["classic", "Classic"],
                            ["editorial", "Editorial"],
                            ["luxury", "Luxury"],
                          ].map(([value, label]) => (
                            <button
                              key={value}
                              type="button"
                              onClick={() => updateTemplateStyle("layout", value)}
                              className={`min-h-[54px] rounded-[10px] border px-2 text-[8px] font-black transition ${layout === value ? "border-[#b99b67] bg-[#fffaf0] ring-2 ring-[#b99b67]/10" : "border-[#e2dbd2] bg-white"}`}
                            >
                              {label}
                            </button>
                          ))}
                        </div>
                        <p className="mt-2 text-[7px] leading-3 text-[#90877d]">
                          Editorial folosește compoziții split pe PC și se rearanjează automat vertical pe Tabletă/Telefon. Luxury păstrează o coloană mai îngustă și mai aerisită.
                        </p>
                      </div>

                      <div className="mt-4 border-t border-[#eee8df] pt-4">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[8px] font-black uppercase tracking-[0.08em] text-[#8c8379]">Decor floral</span>
                          {roseOwnsDecor && (
                            <span className="rounded-full bg-[#f5ede8] px-2 py-1 text-[7px] font-black text-[#8a6762]">CONTROLAT DE MODEL</span>
                          )}
                        </div>

                        {roseOwnsDecor ? (
                          <div className="mt-2 rounded-[11px] border border-[#ead8d3] bg-[#fff9f7] p-3">
                            <b className="text-[8px] text-[#795653]">Rose Garden păstrează decorul legat de varianta florală.</b>
                            <p className="mt-1 text-[7px] leading-3 text-[#8b7571]">
                              Ca în V54, Bujori / Trandafiri / Mix controlează compoziția florală. Nu afișăm un control separat care ar putea rupe designul.
                            </p>
                          </div>
                        ) : (
                          <div className="mt-2 grid grid-cols-4 gap-2">
                            {[
                              ["full", "Full"],
                              ["soft", "Soft"],
                              ["minimal", "Minimal"],
                              ["none", "Fără"],
                            ].map(([value, label]) => (
                              <button
                                key={value}
                                type="button"
                                onClick={() => updateTemplateStyle("decor", value)}
                                className={`min-h-[52px] rounded-[10px] border px-1 text-[7px] font-black transition ${decor === value ? "border-[#b99b67] bg-[#fffaf0] ring-2 ring-[#b99b67]/10" : "border-[#e2dbd2] bg-white"}`}
                              >
                                {label}
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })()}

                {templatePanelTab === "style" && draftDocument.template.key === "basic" && (
                  <div className="rounded-[15px] border border-[#e3dbd1] bg-[#faf8f4] p-4">
                    <span className="text-[8px] font-black uppercase tracking-[0.13em] text-[#9b8b72]">
                      VELORA Basic
                    </span>
                    <b className="mt-1 block text-[12px]">Hero liber configurabil</b>
                    <p className="mt-2 text-[9px] leading-4 text-[#80776d]">
                      Basic nu are decor floral fix. Selectează Hero în invitație pentru culoare, gradient, fotografie, overlay, poziție și zoom.
                    </p>
                    <button
                      type="button"
                      onClick={() => openSectionEditor("hero")}
                      className="mt-3 min-h-10 w-full rounded-[10px] bg-[#171717] px-3 text-[9px] font-black text-white"
                    >
                      Editează Hero Basic
                    </button>
                  </div>
                )}

                <div className={`${templatePanelTab === "style" ? "hidden" : "block"} rounded-[13px] border border-[#dbe5da] bg-[#f7faf6] p-3`}>
                  <b className="text-[10px] text-[#60715f]">
                    PASUL 7B · identitate V54 activă
                  </b>

                  <p className="mt-1 text-[9px] leading-4 text-[#768174]">
                    Preview-ul folosește acum palete, contraste, suprafețe și decoruri diferite pentru Sage, Rose Garden, Pearl Editorial și Noir Héritage. În PASUL 7C conectăm imaginile reale prin Media Library + Supabase Storage.
                  </p>
                </div>
              </div>
            ) : builderPanel ===
              "experience" ? (
              <div className="mt-5 grid gap-4">
                {(() => {
                  const template = getTemplateDefinition(
                    draftDocument.template.key as TemplateKey
                  );

                  if (template.collection !== "signature") {
                    return (
                      <div className="rounded-[14px] border border-[#e4ddd3] bg-white p-4">
                        <span className="text-[8px] font-black uppercase tracking-[0.14em] text-[#9a8f82]">
                          VELORA Signature
                        </span>
                        <b className="mt-2 block font-serif text-[21px] text-[#2d2925]">
                          Experiența este disponibilă pentru Signature
                        </b>
                        <p className="mt-2 text-[9px] leading-5 text-[#786f66]">
                          Alege Bloom sau alt template Signature pentru Opening, Motion și Atmosphere.
                        </p>
                        <button
                          type="button"
                          onClick={() => openBuilderPanel("templates")}
                          className="mt-4 min-h-10 w-full rounded-[10px] bg-[#171717] px-3 text-[9px] font-black text-white"
                        >
                          Vezi Signature
                        </button>
                      </div>
                    );
                  }

                  const experience =
                    resolveSignatureExperienceConfig(
                      draftDocument.template.style.experience
                    );

                  const openingItems: Array<{
                    key: SignatureOpeningMode;
                    label: string;
                    note: string;
                  }> = [
                    {
                      key: "template",
                      label: "Template",
                      note: "Deschiderea originală creată pentru design.",
                    },
                    {
                      key: "direct",
                      label: "Direct",
                      note: "Intră direct în invitație.",
                    },
                  ];

                  const motionItems: Array<{
                    key: SignatureMotionPreset;
                    label: string;
                    note: string;
                  }> = [
                    {
                      key: "template",
                      label: "Template",
                      note: "Mișcarea originală a experienței.",
                    },
                    {
                      key: "soft",
                      label: "Soft",
                      note: "Tranziții discrete.",
                    },
                    {
                      key: "cinematic",
                      label: "Cinematic",
                      note: "Ritm mai amplu.",
                    },
                    {
                      key: "reduced",
                      label: "Reduced",
                      note: "Minimizează animațiile.",
                    },
                  ];

                  const atmosphereItems: Array<{
                    key: SignatureAtmospherePreset;
                    label: string;
                    note: string;
                  }> = [
                    {
                      key: "template",
                      label: "Template",
                      note: "Direcția artistică originală.",
                    },
                    {
                      key: "airy",
                      label: "Airy",
                      note: "Luminos și aerisit.",
                    },
                    {
                      key: "romantic",
                      label: "Romantic",
                      note: "Cald și poetic.",
                    },
                    {
                      key: "editorial",
                      label: "Editorial",
                      note: "Curat și fashion.",
                    },
                    {
                      key: "nocturne",
                      label: "Nocturne",
                      note: "Profund și dramatic.",
                    },
                  ];

                  const optionClass = (active: boolean) =>
                    `rounded-[12px] border p-3 text-left transition ${
                      active
                        ? "border-[#b99b67] bg-[#fffaf0] ring-2 ring-[#b99b67]/10"
                        : "border-[#e3dcd2] bg-white hover:border-[#cfc3b4]"
                    }`;

                  return (
                    <>
                      <div className="overflow-hidden rounded-[16px] border border-[#ded3c4] bg-[linear-gradient(145deg,#fffaf0,#f7efe3)] p-4">
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <span className="text-[8px] font-black uppercase tracking-[0.16em] text-[#9a7745]">
                              VELORA Signature
                            </span>
                            <b className="mt-1 block font-serif text-[22px] leading-tight text-[#2f2924]">
                              Experiența invitației
                            </b>
                          </div>
                          <span className="rounded-full bg-[#171717] px-2.5 py-1 text-[7px] font-black uppercase tracking-[0.09em] text-white">
                            {template.name}
                          </span>
                        </div>
                        <p className="mt-2 text-[9px] leading-5 text-[#776d62]">
                          Conținutul rămâne portabil. Aici controlezi felul în care invitația Signature este trăită.
                        </p>
                      </div>

                      <div className="rounded-[14px] border border-[#e5ddd3] bg-[#fbfaf8] p-4">
                        <span className="text-[8px] font-black uppercase tracking-[0.13em] text-[#9a8a78]">
                          Opening
                        </span>
                        <b className="mt-1 block text-[11px] text-[#332e29]">
                          Cum începe invitația
                        </b>
                        <div className="mt-3 grid grid-cols-2 gap-2">
                          {openingItems.map((item) => (
                            <button
                              key={item.key}
                              type="button"
                              onClick={() =>
                                commitSignatureExperience({
                                  opening: item.key,
                                })
                              }
                              className={optionClass(
                                experience.opening === item.key
                              )}
                            >
                              <b className="block text-[9px] text-[#3b342d]">
                                {item.label}
                              </b>
                              <span className="mt-1 block text-[8px] leading-4 text-[#81776d]">
                                {item.note}
                              </span>
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="rounded-[14px] border border-[#e5ddd3] bg-[#fbfaf8] p-4">
                        <span className="text-[8px] font-black uppercase tracking-[0.13em] text-[#9a8a78]">
                          Motion
                        </span>
                        <b className="mt-1 block text-[11px] text-[#332e29]">
                          Ritmul animațiilor
                        </b>
                        <div className="mt-3 grid grid-cols-2 gap-2">
                          {motionItems.map((item) => (
                            <button
                              key={item.key}
                              type="button"
                              onClick={() =>
                                commitSignatureExperience({
                                  motion: item.key,
                                })
                              }
                              className={optionClass(
                                experience.motion === item.key
                              )}
                            >
                              <b className="block text-[9px] text-[#3b342d]">
                                {item.label}
                              </b>
                              <span className="mt-1 block text-[8px] leading-4 text-[#81776d]">
                                {item.note}
                              </span>
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="rounded-[14px] border border-[#e5ddd3] bg-[#fbfaf8] p-4">
                        <span className="text-[8px] font-black uppercase tracking-[0.13em] text-[#9a8a78]">
                          Atmosphere
                        </span>
                        <b className="mt-1 block text-[11px] text-[#332e29]">
                          Tonul experienței
                        </b>
                        <div className="mt-3 grid grid-cols-2 gap-2">
                          {atmosphereItems.map((item) => (
                            <button
                              key={item.key}
                              type="button"
                              onClick={() =>
                                commitSignatureExperience({
                                  atmosphere: item.key,
                                })
                              }
                              className={optionClass(
                                experience.atmosphere === item.key
                              )}
                            >
                              <b className="block text-[9px] text-[#3b342d]">
                                {item.label}
                              </b>
                              <span className="mt-1 block text-[8px] leading-4 text-[#81776d]">
                                {item.note}
                              </span>
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="rounded-[14px] border border-[#ddd2c5] bg-[#fbf8f3] p-4">
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <span className="text-[8px] font-black uppercase tracking-[0.13em] text-[#9b8060]">
                              Music
                            </span>
                            <b className="mt-1 block text-[11px] text-[#3c342d]">
                              Soundtrack Signature
                            </b>
                            <p className="mt-1 text-[8px] leading-4 text-[#827568]">
                              Configurează soundtrack-ul invitației. Playback-ul LIVE îl conectăm în pasul următor.
                            </p>
                          </div>

                          <button
                            type="button"
                            onClick={() =>
                              commitSignatureMusic({
                                enabled: !experience.music.enabled,
                                track:
                                  experience.music.track ||
                                  DEFAULT_SIGNATURE_MUSIC_TRACK_KEY,
                              })
                            }
                            className={`min-h-8 shrink-0 rounded-full px-3 text-[7px] font-black uppercase tracking-[0.08em] ring-1 transition ${
                              experience.music.enabled
                                ? "bg-[#28231f] text-white ring-[#28231f]"
                                : "bg-white text-[#8f806f] ring-[#ddd2c5]"
                            }`}
                            aria-pressed={experience.music.enabled}
                          >
                            {experience.music.enabled ? "Activă" : "Oprită"}
                          </button>
                        </div>

                        <div className="mt-4 border-t border-[#e7ded3] pt-4">
                          <span className="text-[8px] font-black uppercase tracking-[0.12em] text-[#8f8172]">
                            Track
                          </span>

                          <div className="mt-2 grid gap-2">
                            {SIGNATURE_MUSIC_TRACKS.map((track) => {
                              const selected =
                                experience.music.track === track.key;

                              return (
                                <button
                                  key={track.key}
                                  type="button"
                                  onClick={() =>
                                    commitSignatureMusic({
                                      track:
                                        track.key as SignatureMusicTrackKey,
                                    })
                                  }
                                  className={`rounded-[11px] border px-3 py-3 text-left transition ${
                                    selected
                                      ? "border-[#8f7862] bg-white shadow-[0_8px_24px_rgba(61,47,35,0.06)]"
                                      : "border-[#e4dbd0] bg-[#fdfbf8] hover:bg-white"
                                  }`}
                                >
                                  <div className="flex items-center justify-between gap-3">
                                    <div>
                                      <b className="block text-[9px] text-[#3d352e]">
                                        {track.title}
                                      </b>
                                      <span className="mt-1 block text-[8px] text-[#85786c]">
                                        {track.label}
                                      </span>
                                    </div>

                                    <span className={`rounded-full px-2 py-1 text-[7px] font-black uppercase tracking-[0.07em] ${
                                      selected
                                        ? "bg-[#28231f] text-white"
                                        : "bg-[#f1ebe4] text-[#9a8b7a]"
                                    }`}>
                                      {selected ? "Selectat" : "Alege"}
                                    </span>
                                  </div>
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        <div className="mt-4 border-t border-[#e7ded3] pt-4">
                          <div className="flex items-center justify-between gap-3">
                            <div>
                              <span className="text-[8px] font-black uppercase tracking-[0.12em] text-[#8f8172]">
                                Volum
                              </span>
                              <b className="mt-1 block text-[10px] text-[#3d352e]">
                                {Math.round(experience.music.volume * 100)}%
                              </b>
                            </div>

                            <span className="text-[8px] text-[#9b8e82]">
                              Recomandat 55%
                            </span>
                          </div>

                          <input
                            type="range"
                            min={0}
                            max={100}
                            step={5}
                            value={Math.round(
                              experience.music.volume * 100
                            )}
                            onChange={(event) =>
                              commitSignatureMusic({
                                volume:
                                  Number(event.currentTarget.value) / 100,
                              })
                            }
                            className="mt-3 w-full accent-[#6f5c4c]"
                            aria-label="Volum soundtrack Signature"
                          />
                        </div>

                        <div className="mt-4 grid grid-cols-2 gap-2 border-t border-[#e7ded3] pt-4">
                          <button
                            type="button"
                            onClick={() =>
                              commitSignatureMusic({
                                loop: !experience.music.loop,
                              })
                            }
                            className={`rounded-[11px] border px-3 py-3 text-left transition ${
                              experience.music.loop
                                ? "border-[#8f7862] bg-white"
                                : "border-[#e4dbd0] bg-[#fdfbf8]"
                            }`}
                            aria-pressed={experience.music.loop}
                          >
                            <span className="text-[8px] font-black uppercase tracking-[0.10em] text-[#8f8172]">
                              Loop
                            </span>
                            <b className="mt-1 block text-[9px] text-[#3d352e]">
                              {experience.music.loop
                                ? "Repetă"
                                : "O singură dată"}
                            </b>
                          </button>

                          <button
                            type="button"
                            onClick={() =>
                              commitSignatureMusic({
                                player_visible:
                                  !experience.music.player_visible,
                              })
                            }
                            className={`rounded-[11px] border px-3 py-3 text-left transition ${
                              experience.music.player_visible
                                ? "border-[#8f7862] bg-white"
                                : "border-[#e4dbd0] bg-[#fdfbf8]"
                            }`}
                            aria-pressed={
                              experience.music.player_visible
                            }
                          >
                            <span className="text-[8px] font-black uppercase tracking-[0.10em] text-[#8f8172]">
                              Player
                            </span>
                            <b className="mt-1 block text-[9px] text-[#3d352e]">
                              {experience.music.player_visible
                                ? "Vizibil"
                                : "Ascuns"}
                            </b>
                          </button>
                        </div>

                        <div className="mt-3 rounded-[10px] bg-[#f1ebe4] px-3 py-2.5">
                          <p className="text-[8px] leading-4 text-[#817568]">
                            Track-urile sunt rezervate în catalogul VELORA. Fișierele audio și player-ul LIVE vor fi conectate separat, fără autoplay forțat.
                          </p>
                        </div>
                      </div>
                    </>
                  );
                })()}
              </div>
            ) : builderPanel ===
              "theme" ? (
              <div className="mt-5 grid gap-4">
                {(() => {
                  const template = getTemplateDefinition(
                    draftDocument.template.key
                  );

                  const style =
                    draftDocument.template.style as ExtendedTemplateStyle;

                  const linked = style.themeLinked !== false;

                  const paletteKey =
                    style.paletteKey && style.paletteKey !== "custom"
                      ? style.paletteKey
                      : "velora";

                  const palette = V54_THEME_PALETTES[paletteKey];

                  const headingFont = linked
                    ? template.displayFont
                    : style.headingFont || template.displayFont;

                  const bodyFont = linked
                    ? template.bodyFont
                    : style.bodyFont || template.bodyFont;

                  const buttonRadius = linked
                    ? "999px"
                    : style.buttonRadius || "999px";

                  const cardRadius = linked
                    ? "14px"
                    : style.cardRadius || "14px";

                  const spacing = linked
                    ? "comfortable"
                    : style.spacing || "comfortable";

                  const surfaceStyle = linked
                    ? "bordered"
                    : style.surfaceStyle || "bordered";

                  const branding =
                    plan === "FREE"
                      ? true
                      : linked
                        ? true
                        : style.branding !== false;

                  const premiumAllowed = currentPlanRank(plan) >= 1;
                  const proAllowed = currentPlanRank(plan) >= 2;

                  const paletteItems = [
                    {
                      key: "velora" as const,
                      name: "Velora Ivory",
                      colors: ["#fffdf9", "#171717", "#b99b67"],
                      allowed: true,
                      tier: "",
                    },
                    {
                      key: "rose" as const,
                      name: "Rose",
                      colors: ["#fff9f7", "#6f4a4d", "#c48f8a"],
                      allowed: premiumAllowed,
                      tier: "PREMIUM",
                    },
                    {
                      key: "sage" as const,
                      name: "Sage",
                      colors: ["#fafbf7", "#33443a", "#8f9f86"],
                      allowed: premiumAllowed,
                      tier: "PREMIUM",
                    },
                    {
                      key: "midnight" as const,
                      name: "Midnight",
                      colors: ["#17191d", "#f4f0e8", "#c4a876"],
                      allowed: proAllowed,
                      tier: "PRO",
                    },
                  ];

                  return (
                    <>
                      <div className={`rounded-[14px] border p-4 ${linked ? "border-[#d8e2d7] bg-[#f7faf6]" : "border-[#dfcfb4] bg-[#fffaf0]"}`}>
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <span className="text-[7px] font-black uppercase tracking-[0.14em] text-[#8e7651]">
                              {linked ? "LEGAT DE TEMPLATE" : "OVERRIDE GLOBAL"}
                            </span>
                            <b className="mt-1 block text-[12px]">{template.name}</b>
                          </div>
                          <span
                            className="h-4 w-4 shrink-0 rounded-full border border-black/5"
                            style={{ background: linked ? template.accent : style.accent || palette.accent }}
                          />
                        </div>

                        <div className="mt-3 grid grid-cols-2 gap-2">
                          <div className="rounded-[10px] bg-white/80 p-2">
                            <small className="block text-[7px] font-black uppercase text-[#9b9186]">Titluri</small>
                            <b className="mt-1 block truncate text-[9px]">{headingFont}</b>
                          </div>
                          <div className="rounded-[10px] bg-white/80 p-2">
                            <small className="block text-[7px] font-black uppercase text-[#9b9186]">Text</small>
                            <b className="mt-1 block truncate text-[9px]">{bodyFont}</b>
                          </div>
                        </div>

                        <p className="mt-3 text-[8px] leading-4 text-[#817566]">
                          {linked
                            ? "Paleta și fonturile pornesc din template. Pentru editare liberă apasă „Personalizează global”; alternativ, prima modificare a unui control activează automat override-ul."
                            : "Personalizarea globală este activă peste template. Poți modifica paleta, fonturile, butoanele și suprafețele."}
                        </p>

                        <div className="mt-3 grid grid-cols-2 gap-2">
                          <button
                            type="button"
                            onClick={() => setBuilderPanel("templates")}
                            className="min-h-10 rounded-[10px] border border-[#d9d1c7] bg-white px-2 text-[8px] font-black"
                          >
                            Template-uri
                          </button>
                          <button
                            type="button"
                            onClick={linked ? enableGlobalThemeOverride : relinkThemeToTemplate}
                            className="min-h-10 rounded-[10px] bg-[#171717] px-2 text-[8px] font-black text-white"
                          >
                            {linked ? "Personalizează global" : "Revino la template"}
                          </button>
                        </div>
                      </div>

                      <div className={linked ? "grid gap-4 opacity-70" : "grid gap-4"}>
                        <div>
                          <span className="text-[9px] font-black uppercase tracking-[0.09em] text-[#8c8379]">Paletă</span>
                          <div className="mt-2 grid grid-cols-2 gap-2">
                            {paletteItems.map((item) => {
                              const active =
                                style.paletteKey === item.key ||
                                (!style.paletteKey && item.key === "velora");

                              return (
                                <button
                                  key={item.key}
                                  type="button"
                                  disabled={!item.allowed}
                                  onClick={() => applyThemePalette(item.key)}
                                  className={`rounded-[11px] border p-2 text-left transition ${active ? "border-[#b99b67] bg-[#fffaf0] ring-2 ring-[#b99b67]/10" : "border-[#e3dcd2] bg-white"} ${!item.allowed ? "cursor-not-allowed opacity-50" : ""}`}
                                >
                                  <div className="flex gap-1">
                                    {item.colors.map((color) => (
                                      <i
                                        key={color}
                                        className="h-5 w-5 rounded-full border border-black/5"
                                        style={{ background: color }}
                                      />
                                    ))}
                                  </div>
                                  <b className="mt-2 block text-[8px]">{item.name}{item.tier ? ` · ${item.tier}` : ""}</b>
                                </button>
                              );
                            })}
                          </div>

                          <div
                            className="mt-3 overflow-hidden rounded-[12px] border border-[#e2dbd2]"
                            style={{ background: style.background || palette.background }}
                          >
                            <div className="p-3" style={{ color: style.text || palette.text }}>
                              <b className="block text-[10px]">Mire & Mireasă</b>
                              <span className="mt-1 block text-[8px]" style={{ color: style.muted || palette.muted }}>
                                Previzualizarea paletei active
                              </span>
                            </div>
                            <div className="grid grid-cols-2 gap-2 p-3 pt-0">
                              <i className="h-8 rounded-[8px]" style={{ background: style.surface || palette.surface, border: `1px solid ${style.border || palette.border}` }} />
                              <i className="h-8 rounded-[8px]" style={{ background: style.altBackground || palette.altBackground, border: `1px solid ${style.border || palette.border}` }} />
                            </div>
                            <div className="h-1.5" style={{ background: style.accent || palette.accent }} />
                          </div>
                        </div>

                        {premiumAllowed ? (
                          <div className="rounded-[13px] border border-[#e4ddd3] bg-[#faf8f4] p-3">
                            <div className="mb-3 flex items-center justify-between">
                              <b className="text-[9px]">Culori personalizate</b>
                              <span className="rounded-full bg-[#f2eadf] px-2 py-1 text-[7px] font-black text-[#806640]">PREMIUM+</span>
                            </div>
                            <div className="grid grid-cols-2 gap-2">
                              <label className="grid gap-1">
                                <span className="text-[7px] font-black uppercase text-[#91877c]">Accent</span>
                                <input type="color" value={style.accent || palette.accent} onChange={(event) => setThemeColor("accent", event.target.value)} className="h-10 w-full rounded-[9px] border border-[#ded7cd] p-1" />
                              </label>
                              <label className="grid gap-1">
                                <span className="text-[7px] font-black uppercase text-[#91877c]">Fundal</span>
                                <input type="color" value={style.background || palette.background} onChange={(event) => setThemeColor("background", event.target.value)} className="h-10 w-full rounded-[9px] border border-[#ded7cd] p-1" />
                              </label>
                            </div>
                            <label className="mt-2 grid gap-1">
                              <span className="text-[7px] font-black uppercase text-[#91877c]">Text principal</span>
                              <input type="color" value={style.text || palette.text} onChange={(event) => setThemeColor("text", event.target.value)} className="h-10 w-full rounded-[9px] border border-[#ded7cd] p-1" />
                            </label>
                          </div>
                        ) : (
                          <div className="rounded-[12px] border border-[#eadcc6] bg-[#fbf7ef] p-3">
                            <b className="text-[9px] text-[#765f3c]">Culori personalizate · PREMIUM</b>
                            <p className="mt-1 text-[8px] leading-4 text-[#887a67]">Pe FREE poți folosi paleta Velora Ivory și opțiunile gratuite de font/stil.</p>
                          </div>
                        )}

                        <div className="grid gap-3">
                          <label className="grid gap-1.5">
                            <span className="text-[9px] font-black uppercase text-[#8c8379]">Font titluri</span>
                            <select
                              value={headingFont}
                              onChange={(event) => setThemeFont("headingFont", event.target.value)}
                              className="h-11 rounded-[10px] border border-[#ded7cd] bg-white px-3 text-[10px]"
                            >
                              <option value="Cormorant Garamond">Cormorant Garamond</option>
                              <option value="Playfair Display">Playfair Display</option>
                              <option value="Libre Baskerville" disabled={!premiumAllowed}>Libre Baskerville · Premium</option>
                              <option value="Cinzel" disabled={!proAllowed}>Cinzel · PRO</option>
                            </select>
                            <div className="rounded-[10px] border border-[#e3dcd2] bg-[#faf8f4] p-3">
                              <strong className="block text-[20px] leading-none" style={{ fontFamily: `${headingFont}, Georgia, serif` }}>Mire & Mireasă</strong>
                              <span className="mt-1 block text-[8px] text-[#8c8379]">Previzualizare titlu</span>
                            </div>
                          </label>

                          <label className="grid gap-1.5">
                            <span className="text-[9px] font-black uppercase text-[#8c8379]">Font text</span>
                            <select
                              value={bodyFont}
                              onChange={(event) => setThemeFont("bodyFont", event.target.value)}
                              className="h-11 rounded-[10px] border border-[#ded7cd] bg-white px-3 text-[10px]"
                            >
                              <option value="Inter">Inter</option>
                              <option value="DM Sans" disabled={!premiumAllowed}>DM Sans · Premium</option>
                              <option value="Source Sans 3" disabled={!premiumAllowed}>Source Sans 3 · Premium</option>
                              <option value="Manrope" disabled={!proAllowed}>Manrope · PRO</option>
                            </select>
                          </label>
                        </div>

                        <div>
                          <span className="text-[9px] font-black uppercase text-[#8c8379]">Stil butoane</span>
                          <div className="mt-2 grid grid-cols-3 gap-2">
                            {[
                              ["999px", "Pill"],
                              ["14px", "Rotunjit"],
                              ["4px", "Minimal"],
                            ].map(([value, label]) => (
                              <button
                                key={value}
                                type="button"
                                onClick={() => setThemeAppearance({ buttonRadius: value })}
                                className={`min-h-[54px] rounded-[10px] border px-2 text-[8px] font-black ${buttonRadius === value ? "border-[#b99b67] bg-[#fffaf0]" : "border-[#e3dcd2] bg-white"}`}
                              >
                                {label}
                              </button>
                            ))}
                          </div>
                        </div>

                        <label className="grid gap-1.5">
                          <span className="text-[9px] font-black uppercase text-[#8c8379]">Colțuri carduri</span>
                          <select value={cardRadius} onChange={(event) => setThemeAppearance({ cardRadius: event.target.value })} className="h-11 rounded-[10px] border border-[#ded7cd] bg-white px-3 text-[10px]">
                            <option value="8px">Subtile · 8 px</option>
                            <option value="14px">Standard · 14 px</option>
                            <option value="22px">Soft · 22 px</option>
                          </select>
                        </label>

                        <label className="grid gap-1.5">
                          <span className="text-[9px] font-black uppercase text-[#8c8379]">Spațiere secțiuni</span>
                          <select value={spacing} onChange={(event) => setThemeAppearance({ spacing: event.target.value as ThemeSpacing })} className="h-11 rounded-[10px] border border-[#ded7cd] bg-white px-3 text-[10px]">
                            <option value="compact">Compactă</option>
                            <option value="comfortable">Confortabilă</option>
                            <option value="airy">Aerisit</option>
                          </select>
                        </label>

                        <div>
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[9px] font-black uppercase text-[#8c8379]">Stil suprafețe</span>
                            <span className="rounded-full bg-[#171717] px-2 py-1 text-[7px] font-black text-white">PRO</span>
                          </div>
                          <div className="mt-2 grid grid-cols-3 gap-2">
                            {[
                              ["bordered", "Contur", true],
                              ["shadow", "Shadow", proAllowed],
                              ["borderless", "Borderless", proAllowed],
                            ].map(([value, label, allowed]) => (
                              <button
                                key={String(value)}
                                type="button"
                                disabled={!allowed}
                                onClick={() => setThemeAppearance({ surfaceStyle: value as ThemeSurfaceStyle })}
                                className={`min-h-[54px] rounded-[10px] border px-2 text-[8px] font-black ${surfaceStyle === value ? "border-[#b99b67] bg-[#fffaf0]" : "border-[#e3dcd2] bg-white"} ${!allowed ? "cursor-not-allowed opacity-45" : ""}`}
                              >
                                {String(label)}
                              </button>
                            ))}
                          </div>
                        </div>

                        <div className="flex items-center justify-between gap-3 rounded-[12px] border border-[#e3dcd2] bg-[#faf8f4] p-3">
                          <div>
                            <b className="block text-[9px]">Branding VELORA</b>
                            <span className="mt-1 block text-[8px] leading-4 text-[#8b8278]">
                              {plan === "FREE" ? "Rămâne vizibil în FREE." : "Poate fi eliminat în planul tău."}
                            </span>
                          </div>
                          <button
                            type="button"
                            disabled={plan === "FREE"}
                            onClick={() => setThemeAppearance({ branding: !branding })}
                            className={`relative h-7 w-12 shrink-0 rounded-full transition ${branding ? "bg-[#171717]" : "bg-[#d8d2ca]"} ${plan === "FREE" ? "cursor-not-allowed opacity-55" : ""}`}
                          >
                            <span className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow-sm transition-all ${branding ? "left-6" : "left-1"}`} />
                          </button>
                        </div>
                      </div>

                      {linked && (
                        <div className="rounded-[12px] border border-[#e4ddd3] bg-[#faf8f4] p-3">
                          <b className="text-[9px] text-[#675f56]">De ce sunt blocate controalele?</b>
                          <p className="mt-1 text-[8px] leading-4 text-[#8a8178]">Tema este încă legată de template. Poți apăsa „Personalizează global” sau poți modifica direct un control; prima modificare activează automat override-ul global.</p>
                        </div>
                      )}

                      {!linked && (
                        <button
                          type="button"
                          onClick={relinkThemeToTemplate}
                          className="min-h-10 rounded-[10px] border border-[#ded7cd] bg-white px-3 text-[9px] font-black text-[#6f675e]"
                        >
                          Reset · revino la template
                        </button>
                      )}
                    </>
                  );
                })()}
              </div>
            ) : selectedExtraSection ? (
              <div className="mt-5 grid gap-4">
                {(() => {
                  const section =
                    selectedExtraSection;
                  const settings =
                    section.settings as Record<
                      string,
                      unknown
                    >;
                  const definition =
                    EXTRA_SECTION_DEFINITIONS.find(
                      (item) =>
                        item.type ===
                        section.type
                    );

                  const textInputClass =
                    "h-11 rounded-[11px] border border-[#ded7cd] bg-white px-3 text-[11px] outline-none transition focus:border-[#b99b67] focus:ring-2 focus:ring-[#b99b67]/15";
                  const textAreaClass =
                    "resize-y rounded-[11px] border border-[#ded7cd] bg-white px-3 py-3 text-[11px] leading-5 outline-none transition focus:border-[#b99b67] focus:ring-2 focus:ring-[#b99b67]/15";

                  return (
                    <>
                      <div className="rounded-[14px] border border-[#e4ddd3] bg-[#faf8f4] p-3">
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="grid h-8 w-8 place-items-center rounded-[9px] bg-[#f2ede5] text-[13px] font-black text-[#785f3e]">
                                {definition?.icon || "✦"}
                              </span>
                              <b className="font-serif text-[20px]">
                                {definition?.name || section.title}
                              </b>
                              <span
                                className={`rounded-full px-2 py-1 text-[7px] font-black ${
                                  section.tier === "PRO"
                                    ? "bg-[#171717] text-[#d8bd85]"
                                    : section.tier === "PREMIUM"
                                      ? "bg-[#f3e7cf] text-[#866735]"
                                      : "bg-[#edf3ea] text-[#60715b]"
                                }`}
                              >
                                {section.tier}
                              </span>
                            </div>
                            <p className="mt-2 text-[9px] leading-4 text-[#8b8278]">
                              Secțiune opțională V54. Poate fi ascunsă sau eliminată fără să afecteze restul invitației.
                            </p>
                          </div>

                          <button
                            type="button"
                            role="switch"
                            aria-checked={section.enabled}
                            onClick={() =>
                              updateExtraSection(
                                section.id,
                                {
                                  enabled:
                                    !section.enabled,
                                }
                              )
                            }
                            className={`relative h-7 w-12 shrink-0 rounded-full transition ${
                              section.enabled
                                ? "bg-[#171717]"
                                : "bg-[#d8d2ca]"
                            }`}
                          >
                            <span
                              className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow-sm transition-all ${
                                section.enabled
                                  ? "left-6"
                                  : "left-1"
                              }`}
                            />
                          </button>
                        </div>
                      </div>

                      <label className="grid gap-1.5">
                        <span className="text-[9px] font-black uppercase text-[#8c8379]">
                          Titlu secțiune
                        </span>
                        <input
                          value={section.title}
                          onChange={(event) =>
                            updateExtraSection(
                              section.id,
                              {
                                title:
                                  event.target.value,
                              }
                            )
                          }
                          className={textInputClass}
                        />
                      </label>

                      <label className="grid gap-1.5">
                        <span className="text-[9px] font-black uppercase text-[#8c8379]">
                          Text / descriere
                        </span>
                        <textarea
                          value={section.body}
                          onChange={(event) =>
                            updateExtraSection(
                              section.id,
                              {
                                body:
                                  event.target.value,
                              }
                            )
                          }
                          rows={3}
                          className={textAreaClass}
                        />
                      </label>

                      {section.type === "accommodation" && (
                        <>
                          <label className="grid gap-1.5">
                            <span className="text-[9px] font-black uppercase text-[#8c8379]">
                              Hotel / Pensiune
                            </span>
                            <input
                              value={String(settings.hotel || "")}
                              onChange={(event) =>
                                updateExtraSectionSetting(
                                  section.id,
                                  "hotel",
                                  event.target.value
                                )
                              }
                              className={textInputClass}
                            />
                          </label>
                          <label className="grid gap-1.5">
                            <span className="text-[9px] font-black uppercase text-[#8c8379]">
                              Detalii cazare
                            </span>
                            <textarea
                              value={String(settings.note || "")}
                              onChange={(event) =>
                                updateExtraSectionSetting(
                                  section.id,
                                  "note",
                                  event.target.value
                                )
                              }
                              rows={3}
                              className={textAreaClass}
                            />
                          </label>
                        </>
                      )}

                      {section.type === "transport" && (
                        <>
                          {[
                            ["outbound", "Plecare"],
                            ["outboundNote", "Detalii plecare"],
                            ["return", "Retur"],
                            ["returnNote", "Detalii retur"],
                          ].map(([key, label]) => (
                            <label
                              key={key}
                              className="grid gap-1.5"
                            >
                              <span className="text-[9px] font-black uppercase text-[#8c8379]">
                                {label}
                              </span>
                              <input
                                value={String(settings[key] || "")}
                                onChange={(event) =>
                                  updateExtraSectionSetting(
                                    section.id,
                                    key,
                                    event.target.value
                                  )
                                }
                                className={textInputClass}
                              />
                            </label>
                          ))}
                        </>
                      )}

                      {section.type === "faq" && (
                        <>
                          {[
                            ["q1", "Întrebarea 1"],
                            ["a1", "Răspunsul 1"],
                            ["q2", "Întrebarea 2"],
                            ["a2", "Răspunsul 2"],
                          ].map(([key, label]) => (
                            <label
                              key={key}
                              className="grid gap-1.5"
                            >
                              <span className="text-[9px] font-black uppercase text-[#8c8379]">
                                {label}
                              </span>
                              {key.startsWith("a") ? (
                                <textarea
                                  value={String(settings[key] || "")}
                                  onChange={(event) =>
                                    updateExtraSectionSetting(
                                      section.id,
                                      key,
                                      event.target.value
                                    )
                                  }
                                  rows={2}
                                  className={textAreaClass}
                                />
                              ) : (
                                <input
                                  value={String(settings[key] || "")}
                                  onChange={(event) =>
                                    updateExtraSectionSetting(
                                      section.id,
                                      key,
                                      event.target.value
                                    )
                                  }
                                  className={textInputClass}
                                />
                              )}
                            </label>
                          ))}
                        </>
                      )}

                      {section.type === "video" && (
                        <label className="grid gap-1.5">
                          <span className="text-[9px] font-black uppercase text-[#8c8379]">
                            Link video
                          </span>
                          <input
                            value={String(settings.url || "")}
                            onChange={(event) =>
                              updateExtraSectionSetting(
                                section.id,
                                "url",
                                event.target.value
                              )
                            }
                            placeholder="https://..."
                            className={textInputClass}
                          />
                          <small className="text-[8px] leading-4 text-[#91887e]">
                            În următorul pass conectăm embed-ul sigur YouTube/Vimeo. În draft păstrăm deja URL-ul.
                          </small>
                        </label>
                      )}

                      {section.type === "quote" && (
                        <>
                          <label className="grid gap-1.5">
                            <span className="text-[9px] font-black uppercase text-[#8c8379]">
                              Citat / Verset
                            </span>
                            <textarea
                              value={String(settings.quote || "")}
                              onChange={(event) =>
                                updateExtraSectionSetting(
                                  section.id,
                                  "quote",
                                  event.target.value
                                )
                              }
                              rows={4}
                              className={textAreaClass}
                            />
                          </label>
                          <label className="grid gap-1.5">
                            <span className="text-[9px] font-black uppercase text-[#8c8379]">
                              Sursă / Autor
                            </span>
                            <input
                              value={String(settings.author || "")}
                              onChange={(event) =>
                                updateExtraSectionSetting(
                                  section.id,
                                  "author",
                                  event.target.value
                                )
                              }
                              className={textInputClass}
                            />
                          </label>
                        </>
                      )}

                      {section.type === "contacts" && (
                        <>
                          {[
                            ["name1", "Persoana 1"],
                            ["phone1", "Telefon 1"],
                            ["name2", "Persoana 2"],
                            ["phone2", "Telefon 2"],
                          ].map(([key, label]) => (
                            <label
                              key={key}
                              className="grid gap-1.5"
                            >
                              <span className="text-[9px] font-black uppercase text-[#8c8379]">
                                {label}
                              </span>
                              <input
                                value={String(settings[key] || "")}
                                onChange={(event) =>
                                  updateExtraSectionSetting(
                                    section.id,
                                    key,
                                    event.target.value
                                  )
                                }
                                className={textInputClass}
                              />
                            </label>
                          ))}
                        </>
                      )}

                      {section.type === "dresscode" && (
                        <div className="rounded-[13px] border border-[#e4ddd3] bg-[#faf8f4] p-3">
                          <b className="text-[9px] uppercase tracking-[0.08em] text-[#6e655c]">
                            Paletă Dress Code
                          </b>
                          <div className="mt-3 grid grid-cols-4 gap-2">
                            {(
                              (settings.colors as
                                | string[]
                                | undefined) || [
                                "#d8c5b3",
                                "#a58d76",
                                "#6d756b",
                                "#efe6d7",
                              ]
                            ).map((color, index, colors) => (
                              <input
                                key={index}
                                type="color"
                                value={color}
                                onChange={(event) => {
                                  const next = [...colors];
                                  next[index] =
                                    event.target.value;
                                  updateExtraSectionSetting(
                                    section.id,
                                    "colors",
                                    next
                                  );
                                }}
                                className="h-11 w-full rounded-[9px] border border-[#ded7cd] bg-white p-1"
                              />
                            ))}
                          </div>
                        </div>
                      )}

                      <button
                        type="button"
                        onClick={() =>
                          removeExtraSection(
                            section.id
                          )
                        }
                        className="min-h-11 rounded-[11px] border border-[#efd0d0] bg-[#fffafa] px-3 text-[10px] font-black text-[#a45151]"
                      >
                        Elimină secțiunea
                      </button>
                    </>
                  );
                })()}
              </div>
            ) : selectedSection ===
            "hero" ? (
              <div className="mt-5 grid gap-4">
                <label className="grid gap-1.5">
                  <span className="text-[9px] font-black uppercase text-[#8c8379]">
                    Text mic Hero
                  </span>

                  <input
                    data-inspector-field="hero.kicker"
                    value={
                      draftDocument
                        .hero.kicker
                    }
                    onChange={(
                      event
                    ) =>
                      updateHeroField(
                        "kicker",
                        event.target
                          .value
                      )
                    }
                    className="h-11 rounded-[11px] border border-[#ded7cd] bg-white px-3 text-[11px] outline-none transition focus:border-[#b99b67] focus:ring-2 focus:ring-[#b99b67]/15"
                  />
                </label>

                <label className="grid gap-1.5">
                  <span className="text-[9px] font-black uppercase text-[#8c8379]">
                    Numele mirilor
                  </span>

                  <input
                    data-inspector-field="hero.names"
                    value={
                      draftDocument
                        .hero.names
                    }
                    onChange={(
                      event
                    ) =>
                      updateHeroField(
                        "names",
                        event.target
                          .value
                      )
                    }
                    className="h-11 rounded-[11px] border border-[#ded7cd] bg-white px-3 text-[11px] outline-none transition focus:border-[#b99b67] focus:ring-2 focus:ring-[#b99b67]/15"
                  />
                </label>

                <label className="grid gap-1.5">
                  <span className="text-[9px] font-black uppercase text-[#8c8379]">
                    Data / locația
                  </span>

                  <input
                    data-inspector-field="hero.date_text"
                    value={
                      draftDocument
                        .hero.date_text
                    }
                    onChange={(
                      event
                    ) =>
                      updateHeroField(
                        "date_text",
                        event.target
                          .value
                      )
                    }
                    className="h-11 rounded-[11px] border border-[#ded7cd] bg-white px-3 text-[11px] outline-none transition focus:border-[#b99b67] focus:ring-2 focus:ring-[#b99b67]/15"
                  />
                </label>

                <label className="grid gap-1.5">
                  <span className="text-[9px] font-black uppercase text-[#8c8379]">
                    Text buton
                  </span>

                  <input
                    data-inspector-field="hero.button_text"
                    value={
                      draftDocument
                        .hero
                        .button_text
                    }
                    onChange={(
                      event
                    ) =>
                      updateHeroField(
                        "button_text",
                        event.target
                          .value
                      )
                    }
                    className="h-11 rounded-[11px] border border-[#ded7cd] bg-white px-3 text-[11px] outline-none transition focus:border-[#b99b67] focus:ring-2 focus:ring-[#b99b67]/15"
                  />
                </label>

                <div className="border-t border-[#ece6de] pt-4">
                  <div className="mb-3 flex items-center justify-between gap-2">
                    <div>
                      <span className="text-[8px] font-black uppercase tracking-[0.12em] text-[#a18455]">
                        VELORA BASIC
                      </span>

                      <b className="mt-1 block text-[11px]">
                        Fundal Hero · editare liberă
                      </b>
                    </div>

                    <span className="rounded-full bg-[#eef5ef] px-2 py-1 text-[7px] font-black text-[#66806b]">
                      LIVE
                    </span>
                  </div>

                  {draftDocument.template.key !==
                  "basic" ? (
                    <div className="rounded-[13px] border border-[#eadfca] bg-[#fffaf0] p-3">
                      <b className="text-[10px] text-[#7e6337]">
                        Hero controlat de template
                      </b>

                      <p className="mt-1 text-[9px] leading-4 text-[#8d7a5c]">
                        Ca în V54, editarea liberă Culoare / Gradient / Imagine aparține VELORA Basic. Pentru fundal liber, aplică VELORA Basic din Template-uri.
                      </p>

                      <button
                        type="button"
                        onClick={() =>
                          applyTemplate(
                            TEMPLATE_DEFINITIONS[0]
                          )
                        }
                        className="mt-3 min-h-10 w-full rounded-[10px] bg-[#171717] px-3 text-[9px] font-black text-white"
                      >
                        Editează Hero folosind Basic →
                      </button>
                    </div>
                  ) : (
                    <div className="grid gap-4">
                      <div className="rounded-[13px] border border-[#ded7cd] bg-[#faf8f4] p-3">
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <b className="block text-[9px]">Fotografie Hero</b>
                            <span className="mt-1 block text-[8px] leading-4 text-[#8b8278]">
                              Încarcă direct aici. Fotografia intră automat și în Media Library.
                            </span>
                          </div>
                          {draftDocument.hero.background.image && (
                            <button
                              type="button"
                              onClick={removeHeroMedia}
                              className="shrink-0 text-[8px] font-black text-[#9a5959]"
                            >
                              Elimină
                            </button>
                          )}
                        </div>

                        {resolveMediaSource(draftDocument.hero.background.image) && (
                          <div className="mt-3 overflow-hidden rounded-[10px] border border-[#e1d9cf] bg-[#eae4dc]">
                            <img
                              src={resolveMediaSource(draftDocument.hero.background.image)}
                              alt="Fotografie Hero"
                              className="h-24 w-full object-cover"
                            />
                          </div>
                        )}

                        <div className="mt-3 grid grid-cols-2 gap-2">
                          <label className={`grid min-h-10 cursor-pointer place-items-center rounded-[10px] bg-[#171717] px-3 text-center text-[8px] font-black text-white ${mediaUploading ? "opacity-60" : ""}`}>
                            <input
                              type="file"
                              accept="image/jpeg,image/png,image/webp"
                              className="hidden"
                              disabled={mediaUploading}
                              onChange={(event) => {
                                uploadMediaFiles(event.target.files, "hero");
                                event.currentTarget.value = "";
                              }}
                            />
                            {draftDocument.hero.background.image
                              ? "Schimbă fotografia"
                              : "+ Adaugă fotografie"}
                          </label>

                          <button
                            type="button"
                            onClick={() => openMediaFor("hero")}
                            className="min-h-10 rounded-[10px] border border-[#dcd4ca] bg-white px-3 text-[8px] font-black"
                          >
                            Alege din Media
                          </button>
                        </div>
                      </div>

                      <div>
                        <span className="text-[9px] font-black uppercase text-[#8c8379]">
                          Tip fundal
                        </span>

                        <div className="mt-2 grid grid-cols-3 gap-2">
                          {[
                            ["color", "Culoare"],
                            ["gradient", "Gradient"],
                            ["image", "Imagine"],
                          ].map(
                            ([value, label]) => (
                              <button
                                key={value}
                                type="button"
                                onClick={() =>
                                  updateHeroBackground({
                                    type: value as
                                      | "color"
                                      | "gradient"
                                      | "image",
                                  })
                                }
                                className={`min-h-16 rounded-[11px] border p-2 text-[8px] font-black ${
                                  draftDocument.hero.background.type ===
                                  value
                                    ? "border-[#b99b67] bg-[#fffaf0]"
                                    : "border-[#e4ddd3] bg-white"
                                }`}
                              >
                                <span
                                  className="mx-auto mb-2 block h-5 w-8 rounded-[5px]"
                                  style={{
                                    background:
                                      value ===
                                      "color"
                                        ? draftDocument.hero.background.overlay
                                        : value ===
                                            "gradient"
                                          ? `linear-gradient(${draftDocument.hero.background.angle}, ${draftDocument.hero.background.gradient_1}, ${draftDocument.hero.background.gradient_2})`
                                          : "linear-gradient(135deg,#cbc0b3,#8e7f70)",
                                  }}
                                />
                                {label}
                              </button>
                            )
                          )}
                        </div>
                      </div>

                      {draftDocument.hero.background.type ===
                        "color" && (
                        <div className="grid gap-3 rounded-[13px] border border-[#e4ddd3] bg-[#faf8f4] p-3">
                          <span className="text-[9px] font-black uppercase text-[#8c8379]">
                            Culoare fundal
                          </span>

                          <div className="grid grid-cols-4 gap-2">
                            {[
                              "#fffdf9",
                              "#e8e1d7",
                              "#6e746d",
                              "#171717",
                            ].map(
                              (color) => (
                                <button
                                  key={color}
                                  type="button"
                                  onClick={() =>
                                    updateHeroBackground({
                                      overlay: color,
                                    })
                                  }
                                  className={`h-9 rounded-[9px] border-2 ${
                                    draftDocument.hero.background.overlay.toLowerCase() ===
                                    color.toLowerCase()
                                      ? "border-[#b99b67]"
                                      : "border-white ring-1 ring-[#ddd5cb]"
                                  }`}
                                  style={{
                                    background: color,
                                  }}
                                />
                              )
                            )}
                          </div>

                          <div className="flex items-center gap-2">
                            <input
                              type="color"
                              value={
                                draftDocument.hero.background.overlay
                              }
                              onChange={(event) =>
                                updateHeroBackground({
                                  overlay:
                                    event.target.value,
                                })
                              }
                              className="h-10 w-12 rounded-[9px] border border-[#ded7cd] p-1"
                            />

                            <input
                              value={
                                draftDocument.hero.background.overlay
                              }
                              onChange={(event) =>
                                updateHeroBackground({
                                  overlay:
                                    event.target.value,
                                })
                              }
                              className="h-10 min-w-0 flex-1 rounded-[9px] border border-[#ded7cd] px-3 text-[10px] uppercase"
                            />
                          </div>
                        </div>
                      )}

                      {draftDocument.hero.background.type ===
                        "gradient" && (
                        <div className="grid gap-3 rounded-[13px] border border-[#e4ddd3] bg-[#faf8f4] p-3">
                          <span className="text-[9px] font-black uppercase text-[#8c8379]">
                            Gradient Hero
                          </span>

                          <div className="grid grid-cols-2 gap-2">
                            {[
                              [
                                "Velora Classic",
                                "#9c8366",
                                "#4f4337",
                                "135deg",
                              ],
                              [
                                "Champagne",
                                "#d7c0a5",
                                "#7a5e47",
                                "145deg",
                              ],
                              [
                                "Stone Blue",
                                "#c9b7a2",
                                "#5d6674",
                                "135deg",
                              ],
                              [
                                "Rose Evening",
                                "#ecd7c7",
                                "#8b6c6f",
                                "160deg",
                              ],
                            ].map(
                              ([
                                label,
                                color1,
                                color2,
                                angle,
                              ]) => (
                                <button
                                  key={label}
                                  type="button"
                                  onClick={() =>
                                    applyHeroGradientPreset(
                                      color1,
                                      color2,
                                      angle
                                    )
                                  }
                                  className="overflow-hidden rounded-[10px] border border-[#ded7cd] bg-white text-left"
                                >
                                  <span
                                    className="block h-10"
                                    style={{
                                      background: `linear-gradient(${angle}, ${color1}, ${color2})`,
                                    }}
                                  />
                                  <b className="block px-2 py-2 text-[8px]">
                                    {label}
                                  </b>
                                </button>
                              )
                            )}
                          </div>

                          <div className="grid grid-cols-2 gap-2">
                            <label className="grid gap-1">
                              <span className="text-[8px] font-black uppercase text-[#91877c]">
                                Culoare 1
                              </span>
                              <input
                                type="color"
                                value={
                                  draftDocument.hero.background.gradient_1
                                }
                                onChange={(event) =>
                                  updateHeroBackground({
                                    gradient_1:
                                      event.target.value,
                                  })
                                }
                                className="h-10 w-full rounded-[9px] border border-[#ded7cd] p-1"
                              />
                            </label>

                            <label className="grid gap-1">
                              <span className="text-[8px] font-black uppercase text-[#91877c]">
                                Culoare 2
                              </span>
                              <input
                                type="color"
                                value={
                                  draftDocument.hero.background.gradient_2
                                }
                                onChange={(event) =>
                                  updateHeroBackground({
                                    gradient_2:
                                      event.target.value,
                                  })
                                }
                                className="h-10 w-full rounded-[9px] border border-[#ded7cd] p-1"
                              />
                            </label>
                          </div>

                          <label className="grid gap-1.5">
                            <span className="text-[8px] font-black uppercase text-[#91877c]">
                              Unghi gradient
                            </span>
                            <select
                              value={
                                draftDocument.hero.background.angle
                              }
                              onChange={(event) =>
                                updateHeroBackground({
                                  angle:
                                    event.target.value,
                                })
                              }
                              className="h-10 rounded-[9px] border border-[#ded7cd] bg-white px-3 text-[10px]"
                            >
                              <option value="90deg">
                                90° — Vertical
                              </option>
                              <option value="120deg">
                                120°
                              </option>
                              <option value="135deg">
                                135° — Clasic
                              </option>
                              <option value="145deg">
                                145°
                              </option>
                              <option value="160deg">
                                160°
                              </option>
                              <option value="180deg">
                                180° — Orizontal
                              </option>
                            </select>
                          </label>
                        </div>
                      )}

                      {draftDocument.hero.background.type ===
                        "image" && (
                        <div className="grid gap-3 rounded-[13px] border border-[#e4ddd3] bg-[#faf8f4] p-3">
                          <span className="text-[9px] font-black uppercase text-[#8c8379]">
                            Imagine Hero
                          </span>

                          <label className="grid gap-1.5">
                            <span className="text-[8px] font-black uppercase text-[#91877c]">
                              URL imagine
                            </span>
                            <input
                              value={
                                draftDocument.hero.background.image
                              }
                              onChange={(event) =>
                                updateHeroBackground({
                                  image:
                                    event.target.value,
                                })
                              }
                              placeholder="https://..."
                              className="h-10 rounded-[9px] border border-[#ded7cd] bg-white px-3 text-[9px]"
                            />
                          </label>

                          <div className="mt-2 flex gap-2">
                            <button
                              type="button"
                              onClick={() => openMediaFor("hero")}
                              className="min-h-9 flex-1 rounded-[9px] border border-[#dcd4ca] bg-white px-2 text-[8px] font-black"
                            >
                              Alege din Media
                            </button>
                            {draftDocument.hero.background.image && (
                              <button
                                type="button"
                                onClick={removeHeroMedia}
                                className="min-h-9 rounded-[9px] border border-[#e3c6c6] bg-[#fff7f7] px-2 text-[8px] font-black text-[#955b5b]"
                              >
                                Elimină
                              </button>
                            )}
                          </div>

                          <p className="mt-2 text-[8px] leading-4 text-[#8b8278]">
                            Media Library este acum conectată la Supabase Storage. Poți păstra și un URL extern, dar fișierele VELORA sunt recomandate.
                          </p>

                          <label className="grid gap-1.5">
                            <span className="text-[8px] font-black uppercase text-[#91877c]">
                              Încadrare fotografie
                            </span>
                            <select
                              value={
                                draftDocument.hero.background.fit
                              }
                              onChange={(event) =>
                                updateHeroBackground({
                                  fit: event.target.value,
                                })
                              }
                              className="h-10 rounded-[9px] border border-[#ded7cd] bg-white px-3 text-[10px]"
                            >
                              <option value="smart">
                                Smart
                              </option>
                              <option value="cover">
                                Umple
                              </option>
                              <option value="contain">
                                Completă
                              </option>
                            </select>
                          </label>

                          <label className="grid gap-1.5">
                            <span className="text-[8px] font-black uppercase text-[#91877c]">
                              Poziție / punct de interes
                            </span>
                            <select
                              value={
                                draftDocument.hero.background.position
                              }
                              onChange={(event) =>
                                updateHeroBackground({
                                  position:
                                    event.target.value,
                                })
                              }
                              className="h-10 rounded-[9px] border border-[#ded7cd] bg-white px-3 text-[10px]"
                            >
                              <option value="left top">Stânga sus</option>
                              <option value="center top">Centru sus</option>
                              <option value="right top">Dreapta sus</option>
                              <option value="left center">Stânga centru</option>
                              <option value="center center">Centru</option>
                              <option value="right center">Dreapta centru</option>
                              <option value="left bottom">Stânga jos</option>
                              <option value="center bottom">Centru jos</option>
                              <option value="right bottom">Dreapta jos</option>
                            </select>
                          </label>

                          <label className="grid gap-1.5">
                            <span className="flex items-center justify-between text-[8px] font-black uppercase text-[#91877c]">
                              <span>Zoom fotografie</span>
                              <span>
                                {draftDocument.hero.background.zoom}%
                              </span>
                            </span>
                            <input
                              type="range"
                              min="85"
                              max="160"
                              step="1"
                              value={
                                draftDocument.hero.background.zoom
                              }
                              onChange={(event) =>
                                updateHeroBackground({
                                  zoom: Number(
                                    event.target.value
                                  ),
                                })
                              }
                            />
                          </label>

                          <label className="grid gap-1.5">
                            <span className="text-[8px] font-black uppercase text-[#91877c]">
                              Culoare overlay
                            </span>
                            <input
                              type="color"
                              value={
                                draftDocument.hero.background.overlay
                              }
                              onChange={(event) =>
                                updateHeroBackground({
                                  overlay:
                                    event.target.value,
                                })
                              }
                              className="h-10 w-full rounded-[9px] border border-[#ded7cd] p-1"
                            />
                          </label>

                          <label className="grid gap-1.5">
                            <span className="flex items-center justify-between text-[8px] font-black uppercase text-[#91877c]">
                              <span>Opacitate overlay</span>
                              <span>
                                {Math.round(
                                  Number(
                                    draftDocument.hero.background.opacity
                                  ) * 100
                                )}%
                              </span>
                            </span>
                            <input
                              type="range"
                              min="0"
                              max="90"
                              step="1"
                              value={Math.round(
                                Number(
                                  draftDocument.hero.background.opacity
                                ) * 100
                              )}
                              onChange={(event) =>
                                updateHeroBackground({
                                  opacity:
                                    Number(
                                      event.target.value
                                    ) / 100,
                                })
                              }
                            />
                          </label>
                        </div>
                      )}

                      <label className="grid gap-1.5">
                        <span className="text-[8px] font-black uppercase text-[#91877c]">
                          Dimensiune Hero
                        </span>
                        <select
                          value={
                            draftDocument.hero.background.height
                          }
                          onChange={(event) =>
                            updateHeroBackground({
                              height:
                                event.target.value,
                            })
                          }
                          className="h-10 rounded-[9px] border border-[#ded7cd] bg-white px-3 text-[10px]"
                        >
                          <option value="560px">Compact</option>
                          <option value="620px">Standard</option>
                          <option value="720px">Cinematic</option>
                        </select>
                      </label>

                      <button
                        type="button"
                        onClick={
                          resetBasicHeroAppearance
                        }
                        className="min-h-10 rounded-[10px] border border-[#ded7cd] bg-white px-3 text-[9px] font-black text-[#6f675e]"
                      >
                        Reset Hero Basic
                      </button>
                    </div>
                  )}
                </div>



<div
                  className={`rounded-[13px] border p-3 ${
                    saveState ===
                    "error"
                      ? "border-[#e5bcbc] bg-[#fff4f4]"
                      : saveState ===
                          "saving" ||
                        saveState ===
                          "pending"
                        ? "border-[#eadfca] bg-[#fffaf0]"
                        : "border-[#dbe6dc] bg-[#f6faf6]"
                  }`}
                >
                  <b className="text-[10px] text-[#625a50]">
                    {saveState ===
                    "pending"
                      ? "Modificări detectate..."
                      : saveState ===
                          "saving"
                        ? "Se salvează automat..."
                        : saveState ===
                            "error"
                          ? "Salvarea a eșuat"
                          : "Autosave activ ✓"}
                  </b>

                  <p className="mt-1 text-[9px] leading-4 text-[#81786e]">
                    {saveState ===
                    "error"
                      ? saveError
                      : "Modificările din Hero sunt salvate automat în Supabase după ce te oprești din scris."}
                  </p>
                </div>
              </div>
            ) : selectedSection ===
              "story" ? (
              <div className="mt-5 grid gap-4">
                <div className="flex items-center justify-between gap-3 rounded-[13px] border border-[#e4ddd3] bg-[#faf8f4] p-3">
                  <div>
                    <b className="block text-[10px] text-[#625a50]">
                      Afișează Povestea
                    </b>

                    <span className="mt-1 block text-[9px] leading-4 text-[#91887e]">
                      Poți ascunde secțiunea fără să pierzi textele salvate.
                    </span>
                  </div>

                  <button
                    type="button"
                    role="switch"
                    aria-checked={
                      draftDocument.sections.story.enabled
                    }
                    onClick={() =>
                      updateStoryEnabled(
                        !draftDocument.sections.story.enabled
                      )
                    }
                    className={`relative h-7 w-12 shrink-0 rounded-full transition ${
                      draftDocument.sections.story.enabled
                        ? "bg-[#171717]"
                        : "bg-[#d8d2ca]"
                    }`}
                  >
                    <span
                      className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow-sm transition-all ${
                        draftDocument.sections.story.enabled
                          ? "left-6"
                          : "left-1"
                      }`}
                    />
                  </button>
                </div>

                <label className="grid gap-1.5">
                  <span className="text-[9px] font-black uppercase text-[#8c8379]">
                    Titlu secțiune
                  </span>

                  <input
                    data-inspector-field="story.title"
                    value={
                      draftDocument
                        .sections.story
                        .title
                    }
                    onChange={(
                      event
                    ) =>
                      updateStoryField(
                        "title",
                        event.target.value
                      )
                    }
                    className="h-11 rounded-[11px] border border-[#ded7cd] bg-white px-3 text-[11px] outline-none transition focus:border-[#b99b67] focus:ring-2 focus:ring-[#b99b67]/15"
                  />
                </label>

                <label className="grid gap-1.5">
                  <span className="text-[9px] font-black uppercase text-[#8c8379]">
                    Poveste
                  </span>

                  <textarea
                    data-inspector-field="story.text"
                    value={
                      draftDocument
                        .sections.story
                        .text
                    }
                    onChange={(
                      event
                    ) =>
                      updateStoryField(
                        "text",
                        event.target.value
                      )
                    }
                    rows={7}
                    className="resize-y rounded-[11px] border border-[#ded7cd] bg-white px-3 py-3 text-[11px] leading-5 outline-none transition focus:border-[#b99b67] focus:ring-2 focus:ring-[#b99b67]/15"
                  />
                </label>

                <div className="rounded-[13px] border border-[#e1dad0] bg-[#faf8f4] p-3">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <b className="block text-[9px]">Fotografie Poveste</b>
                      <span className="mt-1 block text-[8px] leading-4 text-[#8b8278]">
                        Încarcă fotografia direct aici; VELORA o adaugă automat și în Media Library.
                      </span>
                    </div>
                    {draftDocument.sections.story.image && (
                      <button
                        type="button"
                        onClick={removeStoryMedia}
                        className="shrink-0 text-[8px] font-black text-[#9a5959]"
                      >
                        Elimină
                      </button>
                    )}
                  </div>

                  {resolveMediaSource(draftDocument.sections.story.image) && (
                    <div className="mt-3 overflow-hidden rounded-[10px] border border-[#e1d9cf] bg-[#eae4dc]">
                      <img
                        src={resolveMediaSource(draftDocument.sections.story.image)}
                        alt="Fotografie Poveste"
                        className="h-28 w-full object-cover"
                      />
                    </div>
                  )}

                  <div className="mt-3 grid grid-cols-2 gap-2">
                    <label className={`grid min-h-10 cursor-pointer place-items-center rounded-[10px] bg-[#171717] px-3 text-center text-[8px] font-black text-white ${mediaUploading ? "opacity-60" : ""}`}>
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        className="hidden"
                        disabled={mediaUploading}
                        onChange={(event) => {
                          uploadMediaFiles(event.target.files, "story");
                          event.currentTarget.value = "";
                        }}
                      />
                      {draftDocument.sections.story.image
                        ? "Schimbă fotografia"
                        : "+ Adaugă fotografie"}
                    </label>

                    <button
                      type="button"
                      onClick={() => openMediaFor("story")}
                      className="min-h-10 rounded-[10px] border border-[#dcd4ca] bg-white px-3 text-[8px] font-black"
                    >
                      Alege din Media
                    </button>
                  </div>
                </div>

                <div
                  className={`rounded-[13px] border p-3 ${
                    saveState ===
                    "error"
                      ? "border-[#e5bcbc] bg-[#fff4f4]"
                      : saveState ===
                          "saving" ||
                        saveState ===
                          "pending"
                        ? "border-[#eadfca] bg-[#fffaf0]"
                        : "border-[#dbe6dc] bg-[#f6faf6]"
                  }`}
                >
                  <b className="text-[10px] text-[#625a50]">
                    {saveState ===
                    "pending"
                      ? "Modificări detectate..."
                      : saveState ===
                          "saving"
                        ? "Se salvează automat..."
                        : saveState ===
                            "error"
                          ? "Salvarea a eșuat"
                          : "Autosave activ ✓"}
                  </b>

                  <p className="mt-1 text-[9px] leading-4 text-[#81786e]">
                    {saveState ===
                    "error"
                      ? saveError
                      : "Titlul și povestea sunt salvate automat în Supabase."}
                  </p>
                </div>
              </div>
            ) : selectedSection ===
              "schedule" ? (
              <div className="mt-5 grid gap-4">
                <div className="flex items-center justify-between gap-3 rounded-[13px] border border-[#e4ddd3] bg-[#faf8f4] p-3">
                  <div>
                    <b className="block text-[10px] text-[#625a50]">
                      Afișează Programul
                    </b>

                    <span className="mt-1 block text-[9px] leading-4 text-[#91887e]">
                      Ascunde sau reactivează Programul fără să pierzi momentele.
                    </span>
                  </div>

                  <button
                    type="button"
                    role="switch"
                    aria-checked={
                      draftDocument.sections.schedule.enabled
                    }
                    onClick={() =>
                      updateScheduleEnabled(
                        !draftDocument.sections.schedule.enabled
                      )
                    }
                    className={`relative h-7 w-12 shrink-0 rounded-full transition ${
                      draftDocument.sections.schedule.enabled
                        ? "bg-[#171717]"
                        : "bg-[#d8d2ca]"
                    }`}
                  >
                    <span
                      className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow-sm transition-all ${
                        draftDocument.sections.schedule.enabled
                          ? "left-6"
                          : "left-1"
                      }`}
                    />
                  </button>
                </div>

                <label className="grid gap-1.5">
                  <span className="text-[9px] font-black uppercase text-[#8c8379]">
                    Titlu secțiune
                  </span>

                  <input
                    data-inspector-field="schedule.title"
                    value={
                      draftDocument
                        .sections.schedule
                        .title
                    }
                    onChange={(
                      event
                    ) =>
                      updateScheduleField(
                        "title",
                        event.target.value
                      )
                    }
                    className="h-11 rounded-[11px] border border-[#ded7cd] bg-white px-3 text-[11px] outline-none transition focus:border-[#b99b67] focus:ring-2 focus:ring-[#b99b67]/15"
                  />
                </label>

                <label className="grid gap-1.5">
                  <span className="text-[9px] font-black uppercase text-[#8c8379]">
                    Descriere
                  </span>

                  <textarea
                    data-inspector-field="schedule.description"
                    value={
                      draftDocument
                        .sections.schedule
                        .description
                    }
                    onChange={(
                      event
                    ) =>
                      updateScheduleField(
                        "description",
                        event.target.value
                      )
                    }
                    rows={3}
                    className="resize-y rounded-[11px] border border-[#ded7cd] bg-white px-3 py-3 text-[11px] leading-5 outline-none transition focus:border-[#b99b67] focus:ring-2 focus:ring-[#b99b67]/15"
                  />
                </label>

                <div className="border-t border-[#ece6de] pt-4">
                  <div className="mb-3 flex items-center justify-between gap-3">
                    <div>
                      <span className="text-[9px] font-black uppercase text-[#8c8379]">
                        Momentele zilei
                      </span>

                      <p className="mt-1 text-[9px] leading-4 text-[#91887e]">
                        Modifică ora, denumirea și nota fiecărui moment.
                      </p>
                    </div>

                    <span className="shrink-0 rounded-full bg-[#f1ede7] px-2 py-1 text-[8px] font-black text-[#777067]">
                      {
                        draftDocument
                          .sections.schedule
                          .items.length
                      } momente
                    </span>
                  </div>

                  <div className="grid gap-3">
                    {draftDocument.sections.schedule.items.map(
                      (item, index) => (
                        <div
                          key={index}
                          className="rounded-[14px] border border-[#e4ddd3] bg-[#faf8f4] p-3"
                        >
                          <div className="mb-3 flex items-center justify-between gap-2">
                            <b className="text-[10px] text-[#625a50]">
                              Moment {index + 1}
                            </b>

                            <div className="flex items-center gap-2">
                              <span className="rounded-full bg-white px-2 py-1 text-[8px] font-bold text-[#8a8177]">
                                {item.time || "Fără oră"}
                              </span>

                              <button
                                type="button"
                                disabled={
                                  draftDocument.sections.schedule.items.length <= 1
                                }
                                onClick={() =>
                                  removeScheduleItem(index)
                                }
                                className="rounded-full border border-[#e1d9cf] bg-white px-2 py-1 text-[8px] font-bold text-[#8b665f] transition hover:bg-[#fff4f2] disabled:cursor-not-allowed disabled:opacity-35"
                                title="Șterge momentul"
                              >
                                Șterge
                              </button>
                            </div>
                          </div>

                          <div className="grid gap-3">
                            <label className="grid gap-1.5">
                              <span className="text-[8px] font-black uppercase text-[#91887e]">
                                Ora
                              </span>

                              <input
                                data-inspector-field={`schedule.items.${index}.time`}
                                type="time"
                                value={item.time}
                                onChange={(event) =>
                                  updateScheduleItemField(
                                    index,
                                    "time",
                                    event.target.value
                                  )
                                }
                                className="h-10 rounded-[10px] border border-[#ded7cd] bg-white px-3 text-[10px] outline-none transition focus:border-[#b99b67] focus:ring-2 focus:ring-[#b99b67]/15"
                              />
                            </label>

                            <label className="grid gap-1.5">
                              <span className="text-[8px] font-black uppercase text-[#91887e]">
                                Denumire
                              </span>

                              <input
                                data-inspector-field={`schedule.items.${index}.title`}
                                value={item.title}
                                onChange={(event) =>
                                  updateScheduleItemField(
                                    index,
                                    "title",
                                    event.target.value
                                  )
                                }
                                className="h-10 rounded-[10px] border border-[#ded7cd] bg-white px-3 text-[10px] outline-none transition focus:border-[#b99b67] focus:ring-2 focus:ring-[#b99b67]/15"
                              />
                            </label>

                            <label className="grid gap-1.5">
                              <span className="text-[8px] font-black uppercase text-[#91887e]">
                                Notă / locație
                              </span>

                              <input
                                data-inspector-field={`schedule.items.${index}.note`}
                                value={item.note}
                                onChange={(event) =>
                                  updateScheduleItemField(
                                    index,
                                    "note",
                                    event.target.value
                                  )
                                }
                                className="h-10 rounded-[10px] border border-[#ded7cd] bg-white px-3 text-[10px] outline-none transition focus:border-[#b99b67] focus:ring-2 focus:ring-[#b99b67]/15"
                              />
                            </label>
                          </div>
                        </div>
                      )
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={addScheduleItem}
                    className="mt-3 flex h-10 w-full items-center justify-center rounded-[11px] border border-dashed border-[#cfc4b7] bg-white text-[10px] font-black text-[#625a50] transition hover:border-[#b99b67] hover:bg-[#fffaf0]"
                  >
                    + Adaugă moment
                  </button>
                </div>

                <div
                  className={`rounded-[13px] border p-3 ${
                    saveState ===
                    "error"
                      ? "border-[#e5bcbc] bg-[#fff4f4]"
                      : saveState ===
                          "saving" ||
                        saveState ===
                          "pending"
                        ? "border-[#eadfca] bg-[#fffaf0]"
                        : "border-[#dbe6dc] bg-[#f6faf6]"
                  }`}
                >
                  <b className="text-[10px] text-[#625a50]">
                    {saveState ===
                    "pending"
                      ? "Modificări detectate..."
                      : saveState ===
                          "saving"
                        ? "Se salvează automat..."
                        : saveState ===
                            "error"
                          ? "Salvarea a eșuat"
                          : "Autosave activ ✓"}
                  </b>

                  <p className="mt-1 text-[9px] leading-4 text-[#81786e]">
                    {saveState ===
                    "error"
                      ? saveError
                      : "Programul zilei este salvat automat în Supabase."}
                  </p>
                </div>
              </div>
            ) : selectedSection ===
              "gallery" ? (
              <div className="mt-5 grid gap-4">
                <div className="flex items-center justify-between gap-3 rounded-[13px] border border-[#e4ddd3] bg-[#faf8f4] p-3">
                  <div>
                    <b className="block text-[10px] text-[#625a50]">
                      Afișează Galeria
                    </b>

                    <span className="mt-1 block text-[9px] leading-4 text-[#91887e]">
                      Poți ascunde temporar secțiunea fără să pierzi setările.
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      updateGalleryEnabled(
                        !draftDocument.sections.gallery.enabled
                      )
                    }
                    className={`relative h-6 w-11 shrink-0 rounded-full transition ${
                      draftDocument.sections.gallery.enabled
                        ? "bg-[#171717]"
                        : "bg-[#d8d2c9]"
                    }`}
                    aria-pressed={
                      draftDocument.sections.gallery.enabled
                    }
                  >
                    <span
                      className={`absolute top-1 h-4 w-4 rounded-full bg-white shadow-sm transition ${
                        draftDocument.sections.gallery.enabled
                          ? "left-6"
                          : "left-1"
                      }`}
                    />
                  </button>
                </div>

                <div className="rounded-[16px] border border-[#d9c8a8] bg-[linear-gradient(145deg,#fffaf0,#fbf7ef)] p-3.5 shadow-[0_8px_24px_rgba(95,72,37,.06)]">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <span className="text-[8px] font-black uppercase tracking-[0.14em] text-[#9b7d4e]">Experiență Galerie</span>
                      <p className="mt-1 text-[9px] leading-4 text-[#7f756a]">Alege exact cum vor vedea invitații secțiunea „Momentele noastre”. Schimbarea se vede imediat în canvas și în Preview.</p>
                    </div>
                    <span className="shrink-0 rounded-full bg-white px-2 py-1 text-[7px] font-black text-[#8d744d] shadow-sm">LIVE</span>
                  </div>

                  <div className="mt-3 grid grid-cols-3 gap-2">
                    {([
                      ["grid", "Grid", "FREE"],
                      ["slider", "Slider", "PREMIUM"],
                      ["masonry", "Masonry", "PRO"],
                    ] as const).map(([mode, label, tier]) => {
                      const allowed = tier === "FREE" || (tier === "PREMIUM" && plan !== "FREE") || (tier === "PRO" && plan === "PRO");
                      const active = ((draftDocument.sections.gallery as GalleryWithMedia).mode || "grid") === mode;
                      return (
                        <button
                          key={mode}
                          type="button"
                          disabled={!allowed}
                          onClick={() => allowed && updateGalleryExperience({ mode })}
                          className={`min-h-[62px] rounded-[11px] border px-2 py-2 text-left transition ${active ? "border-[#b99b67] bg-white shadow-[0_5px_14px_rgba(102,75,35,.09)]" : "border-[#e4ddd3] bg-white/75"} ${!allowed ? "cursor-not-allowed opacity-45" : "hover:border-[#c8b18b]"}`}
                        >
                          <b className="block text-[10px] text-[#554d45]">{label}</b>
                          <span className="mt-1 block text-[7px] font-black text-[#9a8260]">{tier}</span>
                        </button>
                      );
                    })}
                  </div>

                  <div className="mt-3 grid gap-2 min-[1180px]:grid-cols-[1fr_auto]">
                    <label className="grid gap-1.5">
                      <span className="text-[8px] font-black uppercase tracking-[0.1em] text-[#8c8379]">Format fotografii</span>
                      <select
                        value={(draftDocument.sections.gallery as GalleryWithMedia).ratio || "square"}
                        onChange={(event) => updateGalleryExperience({ ratio: event.target.value as GalleryRatio })}
                        className="h-10 rounded-[10px] border border-[#ded7cd] bg-white px-3 text-[10px] outline-none transition focus:border-[#b99b67] focus:ring-2 focus:ring-[#b99b67]/15"
                      >
                        <option value="original">Original</option>
                        <option value="square">Pătrat · 1:1</option>
                        <option value="portrait">Portret · 4:5</option>
                        <option value="landscape">Landscape · 16:10</option>
                      </select>
                    </label>

                    <div className="flex min-h-10 items-center justify-between gap-3 rounded-[10px] border border-[#e4ddd3] bg-white px-3 py-2 min-[1180px]:min-w-[150px]">
                      <div>
                        <b className="block text-[9px] text-[#625a50]">Lightbox</b>
                        <span className="text-[7px] font-bold text-[#958b80]">PREMIUM+</span>
                      </div>
                      <button
                        type="button"
                        role="switch"
                        aria-checked={Boolean((draftDocument.sections.gallery as GalleryWithMedia).lightbox)}
                        disabled={plan === "FREE"}
                        onClick={() => plan !== "FREE" && updateGalleryExperience({ lightbox: !(draftDocument.sections.gallery as GalleryWithMedia).lightbox })}
                        className={`relative h-6 w-11 shrink-0 rounded-full transition ${plan === "FREE" ? "cursor-not-allowed opacity-45" : ""} ${(draftDocument.sections.gallery as GalleryWithMedia).lightbox ? "bg-[#171717]" : "bg-[#d8d2ca]"}`}
                      >
                        <span className={`absolute top-1 h-4 w-4 rounded-full bg-white shadow-sm transition-all ${(draftDocument.sections.gallery as GalleryWithMedia).lightbox ? "left-6" : "left-1"}`} />
                      </button>
                    </div>
                  </div>
                </div>

                <label className="grid gap-1.5">
                  <span className="text-[9px] font-black uppercase text-[#8c8379]">
                    Titlu secțiune
                  </span>

                  <input
                    data-inspector-field="gallery.title"
                    value={
                      draftDocument
                        .sections.gallery
                        .title
                    }
                    onChange={(event) =>
                      updateGalleryField(
                        "title",
                        event.target.value
                      )
                    }
                    className="h-11 rounded-[11px] border border-[#ded7cd] bg-white px-3 text-[11px] outline-none transition focus:border-[#b99b67] focus:ring-2 focus:ring-[#b99b67]/15"
                  />
                </label>

                <label className="grid gap-1.5">
                  <span className="text-[9px] font-black uppercase text-[#8c8379]">
                    Descriere
                  </span>

                  <textarea
                    data-inspector-field="gallery.description"
                    value={
                      draftDocument
                        .sections.gallery
                        .description
                    }
                    onChange={(event) =>
                      updateGalleryField(
                        "description",
                        event.target.value
                      )
                    }
                    rows={3}
                    className="resize-y rounded-[11px] border border-[#ded7cd] bg-white px-3 py-3 text-[11px] leading-5 outline-none transition focus:border-[#b99b67] focus:ring-2 focus:ring-[#b99b67]/15"
                  />
                </label>

                <label className="grid gap-1.5">
                  <span className="text-[9px] font-black uppercase text-[#8c8379]">
                    Coloane
                  </span>

                  <select
                    data-inspector-field="gallery.layout"
                    value={
                      draftDocument
                        .sections.gallery
                        .layout
                    }
                    onChange={(event) =>
                      updateGalleryLayout(
                        Number(event.target.value)
                      )
                    }
                    className="h-11 rounded-[11px] border border-[#ded7cd] bg-white px-3 text-[11px] outline-none transition focus:border-[#b99b67] focus:ring-2 focus:ring-[#b99b67]/15"
                  >
                    <option value={2}>
                      2 coloane
                    </option>
                    <option value={3}>
                      3 coloane
                    </option>
                    <option value={4}>
                      4 coloane
                    </option>
                  </select>
                </label>

                <label className="grid gap-1.5">
                  <span className="text-[9px] font-black uppercase text-[#8c8379]">
                    Spațiu între fotografii
                  </span>

                  <select
                    data-inspector-field="gallery.gap"
                    value={
                      draftDocument
                        .sections.gallery
                        .gap
                    }
                    onChange={(event) =>
                      updateGalleryField(
                        "gap",
                        event.target.value
                      )
                    }
                    className="h-11 rounded-[11px] border border-[#ded7cd] bg-white px-3 text-[11px] outline-none transition focus:border-[#b99b67] focus:ring-2 focus:ring-[#b99b67]/15"
                  >
                    <option value="small">
                      Mic
                    </option>
                    <option value="medium">
                      Mediu
                    </option>
                    <option value="large">
                      Mare
                    </option>
                  </select>
                </label>

                <div className="rounded-[13px] border border-[#ded7cd] bg-[#faf8f4] p-3">
                  <div>
                    <b className="block text-[9px]">Fotografiile Galeriei</b>
                    <span className="mt-1 block text-[8px] leading-4 text-[#8b8278]">
                      {getGalleryMediaRefs().length} selectate · poți încărca mai multe fotografii deodată. Toate intră automat și în Media Library.
                    </span>
                  </div>

                  <div className="mt-3 grid grid-cols-2 gap-2">
                    <label className={`grid min-h-10 cursor-pointer place-items-center rounded-[10px] bg-[#171717] px-3 text-center text-[8px] font-black text-white ${mediaUploading ? "opacity-60" : ""}`}>
                      <input
                        type="file"
                        multiple
                        accept="image/jpeg,image/png,image/webp"
                        className="hidden"
                        disabled={mediaUploading}
                        onChange={(event) => {
                          uploadMediaFiles(event.target.files, "gallery");
                          event.currentTarget.value = "";
                        }}
                      />
                      + Adaugă fotografii
                    </label>

                    <button
                      type="button"
                      onClick={() => openMediaFor("gallery")}
                      className="min-h-10 rounded-[10px] border border-[#dcd4ca] bg-white px-3 text-[8px] font-black"
                    >
                      Alege din Media
                    </button>
                  </div>

                  {getGalleryMediaRefs().length > 0 && (
                    <div className="mt-3 grid grid-cols-3 gap-2">
                      {getGalleryMediaRefs().map((reference) => {
                        const source = resolveMediaSource(reference);
                        return (
                          <div key={reference} className="relative aspect-square overflow-hidden rounded-[9px] bg-[#eae4dc]">
                            {source && <img src={source} alt="" className="h-full w-full object-cover" />}
                            <button
                              type="button"
                              onClick={() => removeGalleryMedia(reference)}
                              className="absolute right-1 top-1 grid h-6 w-6 place-items-center rounded-full bg-black/70 text-[10px] font-black text-white"
                              title="Scoate din galerie"
                            >
                              ×
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                <div
                  className={`rounded-[13px] border p-3 ${
                    saveState ===
                    "error"
                      ? "border-[#e5bcbc] bg-[#fff4f4]"
                      : saveState ===
                          "saving" ||
                        saveState ===
                          "pending"
                        ? "border-[#eadfca] bg-[#fffaf0]"
                        : "border-[#dbe6dc] bg-[#f6faf6]"
                  }`}
                >
                  <b className="text-[10px] text-[#625a50]">
                    {saveState ===
                    "pending"
                      ? "Modificări detectate..."
                      : saveState ===
                          "saving"
                        ? "Se salvează automat..."
                        : saveState ===
                            "error"
                          ? "Salvarea a eșuat"
                          : "Autosave activ ✓"}
                  </b>

                  <p className="mt-1 text-[9px] leading-4 text-[#81786e]">
                    {saveState ===
                    "error"
                      ? saveError
                      : "Setările Galeriei sunt salvate automat în Supabase."}
                  </p>
                </div>
              </div>
            ) : selectedSection ===
              "location" ? (
              <div className="mt-5 grid gap-4">
                <div className="flex items-center justify-between gap-3 rounded-[13px] border border-[#e4ddd3] bg-[#faf8f4] p-3">
                  <div>
                    <b className="block text-[10px] text-[#625a50]">
                      Afișează Locația
                    </b>

                    <span className="mt-1 block text-[9px] leading-4 text-[#91887e]">
                      Controlează întreaga secțiune Locație din invitație.
                    </span>
                  </div>

                  <button
                    type="button"
                    role="switch"
                    aria-checked={
                      draftDocument.sections.location.enabled
                    }
                    onClick={() =>
                      updateLocationEnabled(
                        !draftDocument.sections.location.enabled
                      )
                    }
                    className={`relative h-7 w-12 shrink-0 rounded-full transition ${
                      draftDocument.sections.location.enabled
                        ? "bg-[#171717]"
                        : "bg-[#d8d2ca]"
                    }`}
                  >
                    <span
                      className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow-sm transition-all ${
                        draftDocument.sections.location.enabled
                          ? "left-6"
                          : "left-1"
                      }`}
                    />
                  </button>
                </div>

                <div className="rounded-[16px] border border-[#d9c8a8] bg-[linear-gradient(145deg,#fffaf0,#fbf7ef)] p-3.5 shadow-[0_8px_24px_rgba(95,72,37,.06)]">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <span className="text-[8px] font-black uppercase tracking-[0.14em] text-[#9b7d4e]">Google Maps</span>
                      <p className="mt-1 text-[9px] leading-4 text-[#7f756a]">Lipește linkul real al locației. Butonul din invitație va deschide exact acest link.</p>
                    </div>
                    <span className="shrink-0 rounded-full bg-white px-2 py-1 text-[7px] font-black text-[#8d744d] shadow-sm">LINK REAL</span>
                  </div>
                  <input
                    data-inspector-field="location.maps_url"
                    type="url"
                    inputMode="url"
                    value={(draftDocument.sections.location as LocationWithMap).maps_url || ""}
                    onChange={(event) => updateLocationField("maps_url", event.target.value)}
                    placeholder="https://maps.app.goo.gl/..."
                    className="mt-3 h-11 w-full rounded-[11px] border border-[#d8cdbd] bg-white px-3 text-[10px] outline-none transition focus:border-[#b99b67] focus:ring-2 focus:ring-[#b99b67]/15"
                  />
                  <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[8px] leading-4 text-[#91887e]">Pentru hartă folosim numele + adresa; dacă lipești un URL Google Maps Embed, îl folosim direct.</span>
                    {(draftDocument.sections.location as LocationWithMap).maps_url?.trim() && (
                      <a
                        href={(draftDocument.sections.location as LocationWithMap).maps_url}
                        target="_blank"
                        rel="noreferrer"
                        className="rounded-[9px] border border-[#d9d0c4] bg-white px-2.5 py-1.5 text-[8px] font-black text-[#665a4b] hover:bg-[#f8f4ee]"
                      >
                        Testează linkul ↗
                      </a>
                    )}
                  </div>
                </div>

                <label className="grid gap-1.5">
                  <span className="text-[9px] font-black uppercase text-[#8c8379]">
                    Titlu secțiune
                  </span>

                  <input
                    data-inspector-field="location.title"
                    value={
                      draftDocument
                        .sections.location
                        .title
                    }
                    onChange={(event) =>
                      updateLocationField(
                        "title",
                        event.target.value
                      )
                    }
                    className="h-11 rounded-[11px] border border-[#ded7cd] bg-white px-3 text-[11px] outline-none transition focus:border-[#b99b67] focus:ring-2 focus:ring-[#b99b67]/15"
                  />
                </label>

                <label className="grid gap-1.5">
                  <span className="text-[9px] font-black uppercase text-[#8c8379]">
                    Descriere
                  </span>

                  <textarea
                    data-inspector-field="location.description"
                    value={
                      draftDocument
                        .sections.location
                        .description
                    }
                    onChange={(event) =>
                      updateLocationField(
                        "description",
                        event.target.value
                      )
                    }
                    rows={3}
                    className="resize-y rounded-[11px] border border-[#ded7cd] bg-white px-3 py-3 text-[11px] leading-5 outline-none transition focus:border-[#b99b67] focus:ring-2 focus:ring-[#b99b67]/15"
                  />
                </label>

                <label className="grid gap-1.5">
                  <span className="text-[9px] font-black uppercase text-[#8c8379]">
                    Numele locației
                  </span>

                  <input
                    data-inspector-field="location.venue_name"
                    value={
                      draftDocument
                        .sections.location
                        .venue_name
                    }
                    onChange={(event) =>
                      updateLocationField(
                        "venue_name",
                        event.target.value
                      )
                    }
                    placeholder="Ex: Restaurant Bucovina"
                    className="h-11 rounded-[11px] border border-[#ded7cd] bg-white px-3 text-[11px] outline-none transition focus:border-[#b99b67] focus:ring-2 focus:ring-[#b99b67]/15"
                  />
                </label>

                <label className="grid gap-1.5">
                  <span className="text-[9px] font-black uppercase text-[#8c8379]">
                    Adresa locației
                  </span>

                  <input
                    data-inspector-field="location.venue_address"
                    value={
                      draftDocument
                        .sections.location
                        .venue_address
                    }
                    onChange={(event) =>
                      updateLocationField(
                        "venue_address",
                        event.target.value
                      )
                    }
                    placeholder="Stradă, număr, oraș"
                    className="h-11 rounded-[11px] border border-[#ded7cd] bg-white px-3 text-[11px] outline-none transition focus:border-[#b99b67] focus:ring-2 focus:ring-[#b99b67]/15"
                  />
                </label>

                <label className="grid gap-1.5">
                  <span className="text-[9px] font-black uppercase text-[#8c8379]">
                    Detalii
                  </span>

                  <textarea
                    data-inspector-field="location.details"
                    value={
                      draftDocument
                        .sections.location
                        .details
                    }
                    onChange={(event) =>
                      updateLocationField(
                        "details",
                        event.target.value
                      )
                    }
                    rows={3}
                    placeholder="Ex: Suceava · 17 August 2028 · 18:00"
                    className="resize-y rounded-[11px] border border-[#ded7cd] bg-white px-3 py-3 text-[11px] leading-5 outline-none transition focus:border-[#b99b67] focus:ring-2 focus:ring-[#b99b67]/15"
                  />
                </label>


                <div className="rounded-[13px] border border-[#e4ddd3] bg-[#faf8f4] p-3">
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <b className="text-[10px] text-[#625a50]">
                        Afișează harta
                      </b>

                      <p className="mt-1 text-[9px] leading-4 text-[#91887e]">
                        Activează sau ascunde zona de hartă din invitație.
                      </p>
                    </div>

                    <button
                      type="button"
                      role="switch"
                      aria-checked={
                        draftDocument
                          .sections.location
                          .map_visible
                      }
                      onClick={() =>
                        updateLocationMapVisible(
                          !draftDocument
                            .sections.location
                            .map_visible
                        )
                      }
                      className={`relative h-7 w-12 shrink-0 rounded-full transition ${
                        draftDocument
                          .sections.location
                          .map_visible
                          ? "bg-[#171717]"
                          : "bg-[#d8d2ca]"
                      }`}
                    >
                      <span
                        className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow-sm transition-all ${
                          draftDocument
                            .sections.location
                            .map_visible
                            ? "left-6"
                            : "left-1"
                        }`}
                      />
                    </button>
                  </div>
                </div>

                <div
                  className={`rounded-[13px] border p-3 ${
                    saveState ===
                    "error"
                      ? "border-[#e5bcbc] bg-[#fff4f4]"
                      : saveState ===
                          "saving" ||
                        saveState ===
                          "pending"
                        ? "border-[#eadfca] bg-[#fffaf0]"
                        : "border-[#dbe6dc] bg-[#f6faf6]"
                  }`}
                >
                  <b className="text-[10px] text-[#625a50]">
                    {saveState ===
                    "pending"
                      ? "Modificări detectate..."
                      : saveState ===
                          "saving"
                        ? "Se salvează automat..."
                        : saveState ===
                            "error"
                          ? "Salvarea a eșuat"
                          : "Autosave activ ✓"}
                  </b>

                  <p className="mt-1 text-[9px] leading-4 text-[#81786e]">
                    {saveState ===
                    "error"
                      ? saveError
                      : "Datele locației sunt salvate automat în Supabase."}
                  </p>
                </div>
              </div>
            ) : selectedSection ===
              "rsvp" ? (
              <div className="mt-5 grid gap-4">
                <div className="flex items-center justify-between gap-3 rounded-[13px] border border-[#e4ddd3] bg-[#faf8f4] p-3">
                  <div>
                    <b className="block text-[10px] text-[#625a50]">
                      Afișează RSVP
                    </b>

                    <span className="mt-1 block text-[9px] leading-4 text-[#91887e]">
                      Poți ascunde formularul din invitație fără să pierzi setările.
                    </span>
                  </div>

                  <button
                    type="button"
                    role="switch"
                    aria-checked={
                      draftDocument.sections.rsvp.enabled
                    }
                    onClick={() =>
                      updateRsvpEnabled(
                        !draftDocument.sections.rsvp.enabled
                      )
                    }
                    className={`relative h-7 w-12 shrink-0 rounded-full transition ${
                      draftDocument.sections.rsvp.enabled
                        ? "bg-[#171717]"
                        : "bg-[#d8d2ca]"
                    }`}
                  >
                    <span
                      className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow-sm transition-all ${
                        draftDocument.sections.rsvp.enabled
                          ? "left-6"
                          : "left-1"
                      }`}
                    />
                  </button>
                </div>

                <label className="grid gap-1.5">
                  <span className="text-[9px] font-black uppercase text-[#8c8379]">
                    Titlu secțiune
                  </span>

                  <input
                    data-inspector-field="rsvp.title"
                    value={
                      draftDocument
                        .sections.rsvp
                        .title
                    }
                    onChange={(event) =>
                      updateRsvpField(
                        "title",
                        event.target.value
                      )
                    }
                    className="h-11 rounded-[11px] border border-[#ded7cd] bg-white px-3 text-[11px] outline-none transition focus:border-[#b99b67] focus:ring-2 focus:ring-[#b99b67]/15"
                  />
                </label>

                <label className="grid gap-1.5">
                  <span className="text-[9px] font-black uppercase text-[#8c8379]">
                    Text termen-limită
                  </span>

                  <textarea
                    data-inspector-field="rsvp.deadline_text"
                    value={
                      draftDocument
                        .sections.rsvp
                        .deadline_text
                    }
                    onChange={(event) =>
                      updateRsvpField(
                        "deadline_text",
                        event.target.value
                      )
                    }
                    rows={3}
                    placeholder="Ex: Te rugăm să confirmi până la 3 August 2028."
                    className="resize-y rounded-[11px] border border-[#ded7cd] bg-white px-3 py-3 text-[11px] leading-5 outline-none transition focus:border-[#b99b67] focus:ring-2 focus:ring-[#b99b67]/15"
                  />
                </label>

                <label className="grid gap-1.5">
                  <span className="text-[9px] font-black uppercase text-[#8c8379]">
                    Data limită RSVP
                  </span>

                  <input
                    data-inspector-field="rsvp.deadline_date"
                    type="date"
                    value={
                      draftDocument
                        .sections.rsvp
                        .deadline_date
                    }
                    onChange={(event) =>
                      updateRsvpField(
                        "deadline_date",
                        event.target.value
                      )
                    }
                    className="h-11 rounded-[11px] border border-[#ded7cd] bg-white px-3 text-[11px] outline-none transition focus:border-[#b99b67] focus:ring-2 focus:ring-[#b99b67]/15"
                  />

                  <span className="text-[9px] leading-4 text-[#91887e]">
                    Această dată va fi folosită ulterior și de fluxul real RSVP.
                  </span>
                </label>

                <label className="grid gap-1.5">
                  <span className="text-[9px] font-black uppercase text-[#8c8379]">
                    Text buton RSVP
                  </span>

                  <input
                    data-inspector-field="rsvp.button_text"
                    value={
                      draftDocument
                        .sections.rsvp
                        .button_text
                    }
                    onChange={(event) =>
                      updateRsvpField(
                        "button_text",
                        event.target.value
                      )
                    }
                    placeholder="Ex: Completează RSVP"
                    className="h-11 rounded-[11px] border border-[#ded7cd] bg-white px-3 text-[11px] outline-none transition focus:border-[#b99b67] focus:ring-2 focus:ring-[#b99b67]/15"
                  />
                </label>

                <div className="rounded-[13px] border border-[#e4ddd3] bg-[#faf8f4] p-3">
                  <b className="text-[10px] text-[#625a50]">
                    Data tehnică vs. textul afișat
                  </b>

                  <p className="mt-1 text-[9px] leading-4 text-[#91887e]">
                    Data limită este salvată separat. Textul termenului-limită rămâne editabil, ca să poți formula mesajul exact cum dorești.
                  </p>
                </div>

                <div
                  className={`rounded-[13px] border p-3 ${
                    saveState ===
                    "error"
                      ? "border-[#e5bcbc] bg-[#fff4f4]"
                      : saveState ===
                          "saving" ||
                        saveState ===
                          "pending"
                        ? "border-[#eadfca] bg-[#fffaf0]"
                        : "border-[#dbe6dc] bg-[#f6faf6]"
                  }`}
                >
                  <b className="text-[10px] text-[#625a50]">
                    {saveState ===
                    "pending"
                      ? "Modificări detectate..."
                      : saveState ===
                          "saving"
                        ? "Se salvează automat..."
                        : saveState ===
                            "error"
                          ? "Salvarea a eșuat"
                          : "Autosave activ ✓"}
                  </b>

                  <p className="mt-1 text-[9px] leading-4 text-[#81786e]">
                    {saveState ===
                    "error"
                      ? saveError
                      : "Setările RSVP sunt salvate automat în Supabase."}
                  </p>
                </div>
              </div>
            ) : selectedSection ===
              "guestbook" ? (
              <div className="mt-5 grid gap-4">
                {plan === "FREE" ? (
                  <div className="rounded-[16px] border border-[#ddc99e] bg-[#fffaf0] p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <span className="inline-flex rounded-full bg-[#171717] px-2.5 py-1 text-[8px] font-black tracking-[0.08em] text-white">
                          PREMIUM
                        </span>

                        <b className="mt-3 block font-serif text-[21px] text-[#29251f]">
                          Guestbook este disponibil în PREMIUM
                        </b>

                        <p className="mt-2 text-[10px] leading-5 text-[#786b59]">
                          Editorul este deja construit. După activarea PREMIUM vei putea modifica textele, publicarea automată și opțiunile media.
                        </p>
                      </div>
                    </div>

                    <Link
                      href={`${weddingBase}/billing`}
                      className="mt-4 inline-flex min-h-10 items-center justify-center rounded-[11px] bg-[#171717] px-4 text-[10px] font-black text-white"
                    >
                      Vezi PREMIUM →
                    </Link>
                  </div>
                ) : (
                  <>
                    <div className="flex items-center justify-between gap-3 rounded-[13px] border border-[#e4ddd3] bg-[#faf8f4] p-3">
                      <div>
                        <b className="block text-[10px] text-[#625a50]">
                          Afișează Guestbook
                        </b>

                        <span className="mt-1 block text-[9px] leading-4 text-[#91887e]">
                          Ascunde sau reactivează secțiunea fără să pierzi configurarea.
                        </span>
                      </div>

                      <button
                        type="button"
                        role="switch"
                        aria-checked={
                          draftDocument.sections.guestbook.enabled
                        }
                        onClick={() =>
                          updateGuestbookEnabled(
                            !draftDocument.sections.guestbook.enabled
                          )
                        }
                        className={`relative h-7 w-12 shrink-0 rounded-full transition ${
                          draftDocument.sections.guestbook.enabled
                            ? "bg-[#171717]"
                            : "bg-[#d8d2ca]"
                        }`}
                      >
                        <span
                          className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow-sm transition-all ${
                            draftDocument.sections.guestbook.enabled
                              ? "left-6"
                              : "left-1"
                          }`}
                        />
                      </button>
                    </div>

                    <label className="grid gap-1.5">
                      <span className="text-[9px] font-black uppercase text-[#8c8379]">
                        Titlu secțiune
                      </span>

                      <input
                        data-inspector-field="guestbook.title"
                        value={
                          draftDocument.sections.guestbook.title
                        }
                        onChange={(event) =>
                          updateGuestbookField(
                            "title",
                            event.target.value
                          )
                        }
                        className="h-11 rounded-[11px] border border-[#ded7cd] bg-white px-3 text-[11px] outline-none transition focus:border-[#b99b67] focus:ring-2 focus:ring-[#b99b67]/15"
                      />
                    </label>

                    <label className="grid gap-1.5">
                      <span className="text-[9px] font-black uppercase text-[#8c8379]">
                        Descriere
                      </span>

                      <textarea
                        data-inspector-field="guestbook.description"
                        value={
                          draftDocument.sections.guestbook.description
                        }
                        onChange={(event) =>
                          updateGuestbookField(
                            "description",
                            event.target.value
                          )
                        }
                        rows={4}
                        className="resize-y rounded-[11px] border border-[#ded7cd] bg-white px-3 py-3 text-[11px] leading-5 outline-none transition focus:border-[#b99b67] focus:ring-2 focus:ring-[#b99b67]/15"
                      />
                    </label>

                    <div className="rounded-[13px] border border-[#e4ddd3] bg-[#faf8f4] p-3">
                      <div className="flex items-center justify-between gap-4">
                        <div>
                          <b className="text-[10px] text-[#625a50]">
                            Publicare automată
                          </b>

                          <p className="mt-1 text-[9px] leading-4 text-[#91887e]">
                            Mesajele aprobate pot fi afișate automat conform fluxului Guestbook.
                          </p>
                        </div>

                        <button
                          type="button"
                          role="switch"
                          aria-checked={
                            draftDocument.sections.guestbook.auto_publish
                          }
                          onClick={() =>
                            updateGuestbookAutoPublish(
                              !draftDocument.sections.guestbook.auto_publish
                            )
                          }
                          className={`relative h-7 w-12 shrink-0 rounded-full transition ${
                            draftDocument.sections.guestbook.auto_publish
                              ? "bg-[#171717]"
                              : "bg-[#d8d2ca]"
                          }`}
                        >
                          <span
                            className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow-sm transition-all ${
                              draftDocument.sections.guestbook.auto_publish
                                ? "left-6"
                                : "left-1"
                            }`}
                          />
                        </button>
                      </div>
                    </div>

                    <div className="rounded-[13px] border border-[#e4ddd3] bg-[#faf8f4] p-3">
                      <div className="flex items-center justify-between gap-4">
                        <div>
                          <b className="text-[10px] text-[#625a50]">
                            Media în Guestbook
                          </b>

                          <p className="mt-1 text-[9px] leading-4 text-[#91887e]">
                            Pregătește Guestbook-ul pentru fotografii și media atunci când conectăm upload-ul real.
                          </p>
                        </div>

                        <button
                          type="button"
                          role="switch"
                          aria-checked={
                            draftDocument.sections.guestbook.media_enabled
                          }
                          onClick={() =>
                            updateGuestbookMediaEnabled(
                              !draftDocument.sections.guestbook.media_enabled
                            )
                          }
                          className={`relative h-7 w-12 shrink-0 rounded-full transition ${
                            draftDocument.sections.guestbook.media_enabled
                              ? "bg-[#171717]"
                              : "bg-[#d8d2ca]"
                          }`}
                        >
                          <span
                            className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow-sm transition-all ${
                              draftDocument.sections.guestbook.media_enabled
                                ? "left-6"
                                : "left-1"
                            }`}
                          />
                        </button>
                      </div>
                    </div>

                    <div className="rounded-[15px] border border-[#d9c7a4] bg-[#fffaf0] p-3.5">
                      <div className="flex items-start gap-3">
                        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[#171717] text-[14px] text-white">⌁</span>
                        <div className="min-w-0">
                          <b className="block text-[10px] text-[#5e503a]">
                            Guestbook LIVE conectat
                          </b>
                          <p className="mt-1 text-[9px] leading-4 text-[#7c6d58]">
                            Programarea înainte / în ziua nunții / după eveniment se configurează în modul Guestbook. Invitația publică folosește automat aceeași stare și același link QR.
                          </p>
                          <Link
                            href={`${weddingBase}/guestbook`}
                            className="mt-3 inline-flex min-h-9 items-center justify-center rounded-[10px] border border-[#d9c7a4] bg-white px-3 text-[9px] font-black text-[#5e503a] transition hover:bg-[#fff7e8]"
                          >
                            Deschide programarea Guestbook →
                          </Link>
                        </div>
                      </div>
                    </div>

                    <div
                      className={`rounded-[13px] border p-3 ${
                        saveState === "error"
                          ? "border-[#e5bcbc] bg-[#fff4f4]"
                          : saveState === "saving" ||
                              saveState === "pending"
                            ? "border-[#eadfca] bg-[#fffaf0]"
                            : "border-[#dbe6dc] bg-[#f6faf6]"
                      }`}
                    >
                      <b className="text-[10px] text-[#625a50]">
                        {saveState === "pending"
                          ? "Modificări detectate..."
                          : saveState === "saving"
                            ? "Se salvează automat..."
                            : saveState === "error"
                              ? "Salvarea a eșuat"
                              : "Autosave activ ✓"}
                      </b>

                      <p className="mt-1 text-[9px] leading-4 text-[#81786e]">
                        {saveState === "error"
                          ? saveError
                          : "Setările Guestbook sunt salvate automat în Supabase."}
                      </p>
                    </div>
                  </>
                )}
              </div>
            ) : (
              <div className="mt-5 rounded-[14px] border border-[#e4ddd3] bg-[#faf8f4] p-4">
                <b className="text-[12px]">
                  {
                    SECTION_LABELS[
                      selectedSection
                    ]
                  }
                </b>

                <p className="mt-2 text-[10px] leading-5 text-[#81796f]">
                  Inspectorul complet
                  al acestei secțiuni
                  îl construim în
                  pașii următori.
                </p>
              </div>
            )}

            <div className="mt-5 hidden border-t border-[#ece6de] pt-4 min-[961px]:block">
              <p className="text-[9px] leading-5 text-[#938a80]">
                Stare invitație:{" "}
                <b>
                  {
                    currentInvitationStatus
                  }
                </b>
              </p>

              <p className="mt-1 text-[9px] leading-5 text-[#938a80]">
                Invitație existentă:{" "}
                <b>
                  {hasInvitation
                    ? "Da"
                    : "Nu încă"}
                </b>
              </p>

              <p className="mt-1 text-[9px] leading-5 text-[#938a80]">
                Versiune draft:{" "}
                <b>
                  v
                  {
                    currentDraftVersion
                  }
                </b>
              </p>
            </div>

            </div>

            {/* VELORA BUILDER 2.0 — STEP 5A2C.2 MOBILE POLISH V2.1 */}
            <div className="absolute inset-x-0 bottom-0 z-[145] border-t border-[#ebe4dc] bg-[#fcfbf8]/95 px-3 pb-[calc(10px+env(safe-area-inset-bottom))] pt-2.5 backdrop-blur-xl min-[961px]:hidden">
              <div className="mb-2 flex min-h-5 items-center justify-center gap-1.5 text-[8px] font-bold text-[#8d857c]">
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    saveState === "error"
                      ? "bg-[#b85e5e]"
                      : saveState === "saving" || saveState === "pending"
                        ? "bg-[#b99b67]"
                        : "bg-[#78a98a]"
                  }`}
                  aria-hidden="true"
                />
                <span>
                  {saveState === "saving"
                    ? "Se salvează automat..."
                    : saveState === "pending"
                      ? "Se pregătesc modificările..."
                      : saveState === "error"
                        ? "Salvarea automată a întâmpinat o problemă"
                        : "Salvat automat"}
                </span>
              </div>

              <button
                type="button"
                onClick={() => setMobileInspectorOpen(false)}
                className="flex min-h-12 w-full items-center justify-center rounded-[14px] bg-[#171717] px-4 text-[12px] font-black text-white shadow-[0_8px_22px_rgba(23,23,23,.16)] transition active:scale-[0.99]"
                aria-label="Închide inspectorul și revino la invitație"
              >
                Gata
              </button>
            </div>
          </aside>
        </div>

        {/* VELORA BUILDER 2.0 — STEP 5A2C.2 MOBILE POLISH V1 */}
        {!mobileBuilderMenuOpen && !mobileInspectorOpen && !readOnlyDevicePreview && (
          <div className="fixed bottom-[calc(84px+env(safe-area-inset-bottom))] right-3 z-[112] flex items-center rounded-[14px] border border-white/80 bg-white/92 p-1 shadow-[0_10px_28px_rgba(37,30,23,.13)] ring-1 ring-black/[0.035] backdrop-blur-xl min-[961px]:hidden">
            <button
              type="button"
              onClick={undoBuilder}
              disabled={!canUndo}
              className="grid h-9 w-9 place-items-center rounded-[10px] text-[#3c3732] transition hover:bg-[#f4efe7] active:scale-[0.96] disabled:cursor-not-allowed disabled:opacity-25"
              aria-label="Anulează ultima modificare"
              title="Undo"
            >
              <Icon name="undo" className="h-[16px] w-[16px]" />
            </button>
            <span className="h-5 w-px bg-[#e8e0d7]" aria-hidden="true" />
            <button
              type="button"
              onClick={redoBuilder}
              disabled={!canRedo}
              className="grid h-9 w-9 place-items-center rounded-[10px] text-[#3c3732] transition hover:bg-[#f4efe7] active:scale-[0.96] disabled:cursor-not-allowed disabled:opacity-25"
              aria-label="Refă ultima modificare"
              title="Redo"
            >
              <Icon name="redo" className="h-[16px] w-[16px]" />
            </button>
          </div>
        )}

        {/* VELORA BUILDER 2.0 — STEP 5A2C.1 MOBILE FOUNDATION V5 */}
        {!mobileBuilderMenuOpen && !mobileInspectorOpen && !readOnlyDevicePreview && (
          <div
            className={`fixed bottom-[max(10px,env(safe-area-inset-bottom))] left-1/2 z-[110] grid w-[min(430px,calc(100vw-24px))] -translate-x-1/2 gap-1 rounded-[22px] border border-white/80 bg-white/92 p-1.5 shadow-[0_18px_48px_rgba(37,30,23,.16)] ring-1 ring-black/[0.035] backdrop-blur-xl min-[961px]:hidden ${
              getTemplateDefinition(
                draftDocument.template.key as TemplateKey
              ).collection === "signature"
                ? "grid-cols-3"
                : "grid-cols-2"
            }`}
            aria-label="VELORA Builder mobile"
          >
            <button
              type="button"
              onClick={() => {
                openBuilderPanel("content");
                setMobileInspectorOpen(false);
                setMobileBuilderMenuOpen(true);
                window.requestAnimationFrame(() => {
                  window.document
                    .getElementById("velora-builder-content-sheet")
                    ?.scrollTo({ top: 0, behavior: "auto" });
                });
              }}
              className={`flex min-h-[58px] flex-col items-center justify-center gap-1 rounded-[17px] px-2 text-[9px] font-black transition active:scale-[0.98] ${
                builderPanel === "content"
                  ? "bg-[#171717] text-white shadow-[0_8px_20px_rgba(23,23,23,.16)]"
                  : "text-[#514a43] hover:bg-[#f6f1ea]"
              }`}
              aria-label="Editează conținutul invitației"
            >
              <Icon name="content" className="h-[18px] w-[18px]" />
              <span>Conținut</span>
            </button>

            <button
              type="button"
              onClick={() => {
                openBuilderPanel("templates");
                setMobileBuilderMenuOpen(false);
                setMobileInspectorOpen(true);
              }}
              className={`flex min-h-[58px] flex-col items-center justify-center gap-1 rounded-[17px] px-2 text-[9px] font-black transition active:scale-[0.98] ${
                builderPanel === "templates" ||
                builderPanel === "theme" ||
                builderPanel === "media"
                  ? "bg-[#171717] text-white shadow-[0_8px_20px_rgba(23,23,23,.16)]"
                  : "text-[#514a43] hover:bg-[#f6f1ea]"
              }`}
              aria-label="Editează designul invitației"
            >
              <Icon name="palette" className="h-[18px] w-[18px]" />
              <span>Design</span>
            </button>

            {getTemplateDefinition(
              draftDocument.template.key as TemplateKey
            ).collection === "signature" && (
              <button
                type="button"
                onClick={() => {
                  openBuilderPanel("experience");
                  setMobileBuilderMenuOpen(false);
                  setMobileInspectorOpen(true);
                }}
                className={`flex min-h-[58px] flex-col items-center justify-center gap-1 rounded-[17px] px-2 text-[9px] font-black transition active:scale-[0.98] ${
                  builderPanel === "experience"
                    ? "bg-[#171717] text-white shadow-[0_8px_20px_rgba(23,23,23,.16)]"
                    : "text-[#514a43] hover:bg-[#f6f1ea]"
                }`}
                aria-label="Editează experiența invitației"
              >
                <span
                  aria-hidden="true"
                  className={`text-[16px] leading-none ${
                    builderPanel === "experience" ? "text-[#e5cf9f]" : "text-[#9a7848]"
                  }`}
                >
                  ✦
                </span>
                <span>Experiență</span>
              </button>
            )}
          </div>
        )}

        {!mobileBuilderMenuOpen && !mobileInspectorOpen && readOnlyDevicePreview && (
          <div className="fixed bottom-[max(10px,env(safe-area-inset-bottom))] left-1/2 z-[110] w-[min(360px,calc(100vw-20px))] -translate-x-1/2 rounded-[15px] border border-[#dfd3bd] bg-white/97 p-2 shadow-[0_10px_30px_rgba(0,0,0,.14)] backdrop-blur-sm min-[961px]:hidden">
            <button
              type="button"
              onClick={() => returnToMobileEditing()}
              className="flex min-h-12 w-full items-center justify-center gap-2 rounded-[11px] bg-[#171717] px-4 text-[11px] font-black text-white"
            >
              <Icon name="mobile" className="h-[18px] w-[18px]" />
              Revino la editarea Telefon
            </button>
          </div>
        )}

        {historyFeedback && (
          <div className="fixed bottom-[132px] left-1/2 z-[170] -translate-x-1/2 rounded-full bg-[#171717] px-3 py-2 text-[10px] font-bold text-white shadow-xl min-[961px]:bottom-5">
            {historyFeedback}
          </div>
        )}

        {(mobileBuilderMenuOpen || mobileInspectorOpen) && (
          <button
            type="button"
            aria-label="Închide panourile editorului"
            onClick={closeMobileBuilderPanels}
            className="fixed inset-0 z-[120] bg-black/45 min-[961px]:hidden"
          />
        )}
      </div>

      {/* V54 — CUM EDITEZ? */}
      {guideOpen && (
        <div className="fixed inset-0 z-[260] flex items-center justify-center bg-black/65 p-4 backdrop-blur-[3px]">
          <div className="w-full max-w-[620px] rounded-[22px] bg-white p-5 shadow-[0_28px_80px_rgba(0,0,0,.24)] min-[961px]:p-6">
            <div className="flex items-start gap-3">
              <div className="grid h-12 w-12 shrink-0 place-items-center rounded-[14px] bg-[#171717] text-[20px] text-white">
                ✦
              </div>

              <div className="min-w-0 flex-1">
                <div className="text-[8px] font-black uppercase tracking-[0.16em] text-[#a18453]">
                  Invitation Builder
                </div>
                <h3 className="mt-1 font-serif text-[30px] font-semibold leading-none text-[#171717]">
                  Editează direct invitația
                </h3>
                <p className="mt-3 text-[12px] leading-5 text-[#81786f]">
                  Nu trebuie să cauți fiecare opțiune în meniuri. Selectezi elementul direct din invitație, iar VELORA îți arată doar setările relevante.
                </p>
              </div>

              <button
                type="button"
                onClick={() =>
                  dismissBuilderGuide(false)
                }
                className="grid h-10 w-10 shrink-0 place-items-center rounded-[10px] border border-[#ded7ce] bg-white"
                aria-label="Închide ghidul"
              >
                <Icon name="close" className="h-[18px] w-[18px]" />
              </button>
            </div>

            <div className="mt-5 grid gap-2.5 min-[700px]:grid-cols-3">
              {[
                {
                  step: "1. Text",
                  copy: "Apasă pe nume, dată sau orice text și îl editezi imediat.",
                },
                {
                  step: "2. Butoane & imagini",
                  copy: "Atinge butonul sau fotografia pentru text, Media, upload și setări.",
                },
                {
                  step: "3. Secțiuni",
                  copy: "Atinge secțiunea pentru configurare sau adaugă una nouă din Biblioteca de secțiuni.",
                },
              ].map((item) => (
                <div
                  key={item.step}
                  className="rounded-[12px] border border-[#e4ddd3] bg-[#fbfaf7] p-3"
                >
                  <b className="text-[12px]">
                    {item.step}
                  </b>
                  <span className="mt-1 block text-[11px] leading-5 text-[#81786f]">
                    {item.copy}
                  </span>
                </div>
              ))}
            </div>

            <div className="mt-4 rounded-[11px] border border-[#eadcc6] bg-[#fbf7ef] p-3 text-[11px] leading-5 text-[#70685e]">
              <b>Pe telefon:</b> editezi în modul Telefon. PC și Tabletă rămân preview read-only, scalate corect, ca invitația să nu pară înghesuită pe ecranul mic. Pe desktop poți edita toate cele trei moduri.
            </div>

            <div className="mt-5 grid gap-2 min-[560px]:grid-cols-[auto_1fr]">
              <button
                type="button"
                onClick={() =>
                  dismissBuilderGuide(true)
                }
                className="min-h-11 rounded-[11px] px-4 text-[11px] font-bold text-[#81786f]"
              >
                Nu mai afișa
              </button>

              <button
                type="button"
                onClick={() =>
                  dismissBuilderGuide(false)
                }
                className="min-h-11 rounded-[11px] bg-[#171717] px-4 text-[11px] font-black text-white"
              >
                Am înțeles
              </button>
            </div>
          </div>
        </div>
      )}

      {/* V54 — BIBLIOTECĂ DE SECȚIUNI */}
      {sectionLibraryOpen && (
        <div className="fixed inset-0 z-[255] flex items-end bg-black/60 backdrop-blur-[3px] min-[961px]:items-center min-[961px]:justify-center min-[961px]:p-5">
          <div className="flex h-[94dvh] w-full flex-col overflow-hidden rounded-t-[24px] bg-white shadow-[0_28px_80px_rgba(0,0,0,.24)] min-[961px]:h-auto min-[961px]:max-h-[88vh] min-[961px]:max-w-[860px] min-[961px]:rounded-[20px]">
            <div className="mx-auto mt-2 h-1.5 w-11 shrink-0 rounded-full bg-[#d8d3cc] min-[961px]:hidden" />

            <div className="flex shrink-0 items-start justify-between gap-3 border-b border-[#ebe5dd] bg-white px-4 pb-3 pt-3 min-[961px]:p-5">
              <div>
                <div className="text-[8px] font-black uppercase tracking-[0.16em] text-[#a18453]">
                  Bibliotecă de secțiuni
                </div>
                <h3 className="mt-1 font-serif text-[28px] font-semibold leading-none">
                  Adaugă o secțiune
                </h3>
                <p className="mt-2 text-[10px] leading-5 text-[#81786f]">
                  Alege secțiunea potrivită și adaug-o în invitație. După adăugare o poți ascunde, edita sau elimina.
                </p>
              </div>

              <button
                type="button"
                onClick={() =>
                  setSectionLibraryOpen(false)
                }
                className="grid h-10 w-10 shrink-0 place-items-center rounded-[10px] border border-[#ded7ce] bg-white"
                aria-label="Închide biblioteca"
              >
                <Icon name="close" className="h-[18px] w-[18px]" />
              </button>
            </div>

            <div className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden p-4 [overscroll-behavior:contain] [-webkit-overflow-scrolling:touch] min-[961px]:p-5">
              <div className="relative">
                <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[16px] text-[#91887e]">
                  ⌕
                </span>
                <input
                  value={sectionLibrarySearch}
                  onChange={(event) =>
                    setSectionLibrarySearch(
                      event.target.value
                    )
                  }
                  placeholder="Caută: transport, video, dress code..."
                  className="h-12 w-full rounded-[11px] border border-[#ded7cd] bg-white pl-10 pr-3 text-[12px] outline-none focus:border-[#b99b67] focus:ring-2 focus:ring-[#b99b67]/15"
                />
              </div>

              <div className="mt-3 flex max-w-full gap-2 overflow-x-auto pb-1 [scrollbar-width:none]">
                {[
                  ["all", "Toate"],
                  ["informatii", "Informații"],
                  ["experienta", "Experiență"],
                  ["media", "Media"],
                  ["logistica", "Logistică"],
                ].map(([value, label]) => (
                  <button
                    key={value}
                    type="button"
                    onClick={() =>
                      setSectionLibraryFilter(
                        value as
                          | "all"
                          | ExtraSectionCategory
                      )
                    }
                    className={`shrink-0 rounded-full border px-3 py-2 text-[9px] font-black ${
                      sectionLibraryFilter ===
                      value
                        ? "border-[#171717] bg-[#171717] text-white"
                        : "border-[#e2dbd2] bg-white text-[#71685f]"
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>

              <div className="mt-4 grid gap-3 min-[700px]:grid-cols-2">
                {filteredExtraSectionDefinitions.map(
                  (definition) => {
                    const requiredRank =
                      extraSectionTierRank(
                        definition.tier
                      );
                    const allowed =
                      currentPlanRank(plan) >=
                      requiredRank;
                    const existing =
                      extraSections.find(
                        (section) =>
                          section.type ===
                          definition.type
                      );

                    return (
                      <div
                        key={definition.type}
                        className={`rounded-[15px] border p-4 ${
                          allowed
                            ? "border-[#e5ded5] bg-white"
                            : "border-[#e8e1d8] bg-[#fcfbf9]"
                        }`}
                      >
                        <div className="grid grid-cols-[46px_minmax(0,1fr)] gap-3">
                          <div className="grid h-[46px] w-[46px] place-items-center rounded-[12px] bg-[#f2ede5] text-[16px] font-black text-[#785f3e]">
                            {definition.icon}
                          </div>

                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <b className="text-[15px]">
                                {definition.name}
                              </b>
                              <span
                                className={`rounded-full px-2 py-1 text-[7px] font-black ${
                                  definition.tier ===
                                  "PRO"
                                    ? "bg-[#171717] text-[#d8bd85]"
                                    : definition.tier ===
                                        "PREMIUM"
                                      ? "bg-[#f3e7cf] text-[#866735]"
                                      : "bg-[#edf3ea] text-[#60715b]"
                                }`}
                              >
                                {definition.tier}
                              </span>
                            </div>

                            <p className="mt-2 text-[11px] leading-5 text-[#81786f]">
                              {definition.description}
                            </p>
                          </div>
                        </div>

                        <div className="mt-4 border-t border-[#eee9e3] pt-3">
                          {existing ? (
                            <button
                              type="button"
                              onClick={() => {
                                setSectionLibraryOpen(
                                  false
                                );
                                openExtraSectionEditor(
                                  existing.id
                                );
                              }}
                              className="min-h-11 w-full rounded-[10px] border border-[#cdb783] bg-[#fffaf0] px-3 text-[10px] font-black text-[#6f5a34]"
                            >
                              Deja adăugată · Editează
                            </button>
                          ) : allowed ? (
                            <button
                              type="button"
                              onClick={() =>
                                addExtraSection(
                                  definition.type
                                )
                              }
                              className="min-h-11 w-full rounded-[10px] border border-[#171717] bg-[#171717] px-3 text-[10px] font-black text-white"
                            >
                              Adaugă
                            </button>
                          ) : (
                            <Link
                              href={`${weddingBase}/billing`}
                              className="flex min-h-11 w-full items-center justify-center rounded-[10px] bg-[#171717] px-3 text-[10px] font-black text-white"
                            >
                              Deblochează {definition.tier}
                            </Link>
                          )}
                        </div>
                      </div>
                    );
                  }
                )}
              </div>

              {filteredExtraSectionDefinitions.length ===
                0 && (
                <div className="py-12 text-center text-[11px] text-[#8b8278]">
                  Nu am găsit o secțiune pentru căutarea ta.
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* V54 FINAL PUBLIC PREVIEW — fără UI de editare */}
      {previewOpen && (
        <div className="velora-final-preview fixed inset-0 z-[300] flex flex-col bg-[#ebe7e1]">
          <style>{`
            .velora-final-preview #velora-invitation-canvas { pointer-events:none !important; }
            .velora-final-preview #velora-invitation-canvas * { cursor:default !important; }
            .velora-final-preview #velora-invitation-canvas .ring-2 {
              --tw-ring-shadow:0 0 #0000 !important;
              --tw-ring-offset-shadow:0 0 #0000 !important;
            }
          `}</style>

          <div className="relative z-10 flex min-h-[64px] shrink-0 flex-wrap items-center justify-between gap-2 border-b border-[#ddd6cd] bg-white px-3 py-2 min-[700px]:px-5">
            <div className="flex min-w-0 items-center gap-3">
              <button
                type="button"
                onClick={closeFinalPreview}
                className="grid h-10 w-10 shrink-0 place-items-center rounded-[11px] border border-[#ded7ce] bg-white text-[#2f2b27]"
                aria-label="Închide preview"
              >
                <Icon name="close" className="h-[18px] w-[18px]" />
              </button>

              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <b className="truncate text-[12px]">Preview final</b>
                  <span className="rounded-full bg-[#f3efe8] px-2 py-1 text-[7px] font-black uppercase tracking-[0.08em] text-[#7b7063]">
                    {currentInvitationStatus === "published" ? "Publicată" : "Draft"}
                  </span>
                </div>
                <span className="mt-0.5 block max-w-[180px] truncate text-[9px] text-[#8c847b] min-[700px]:max-w-none">
                  Exact fără inspector, selecții sau controale de editare · {coupleName}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <div className="flex overflow-hidden rounded-[11px] border border-[#ded8cf] bg-white">
                {deviceOptions.map((option) => (
                  <button
                    key={`public-preview-${option.id}`}
                    type="button"
                    onClick={() => setPreviewDevice(option.id)}
                    className={`grid h-10 min-w-10 place-items-center px-2 transition ${
                      previewDevice === option.id
                        ? "bg-[#171717] text-white"
                        : "text-[#635d56] hover:bg-[#f7f3ed]"
                    }`}
                    title={option.label}
                    aria-label={`Preview ${option.label}`}
                  >
                    <Icon name={option.icon} className="h-[17px] w-[17px]" />
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => {
                  setPreviewOpen(false);
                  setPublishCheckOpen(true);
                }}
                className={`hidden min-h-10 items-center gap-2 rounded-[11px] border px-3 text-[10px] font-black min-[600px]:inline-flex ${
                  publishReady
                    ? "border-[#b8d1bd] bg-[#f2f8f3] text-[#477054]"
                    : "border-[#e2c6a5] bg-[#fff8ed] text-[#8b6338]"
                }`}
              >
                {publishReady ? "Pregătită" : `${blockingValidationItems.length} de rezolvat`}
              </button>
            </div>
          </div>

          <div className="min-h-0 flex-1 overflow-auto overscroll-contain px-2 py-4 [touch-action:pan-y] [-webkit-overflow-scrolling:touch] min-[700px]:p-5">
            <div
              className={`mx-auto bg-white shadow-[0_24px_80px_rgba(0,0,0,.16)] ${
                previewDevice === "mobile"
                  ? "overflow-hidden rounded-[28px] border-[7px] border-[#171717]"
                  : previewDevice === "tablet"
                    ? "overflow-hidden rounded-[20px] border-[5px] border-[#2d2b29]"
                    : "overflow-hidden rounded-[10px]"
              }`}
              style={{
                width:
                  isCompactViewport && previewDevice === "mobile"
                    ? "min(390px, calc(100vw - 16px))"
                    : `${publicPreviewLogicalWidth}px`,
                maxWidth:
                  isCompactViewport && previewDevice === "mobile"
                    ? "calc(100vw - 16px)"
                    : "none",
                zoom: publicPreviewScale,
              }}
            >
              <PublicInvitationRenderer
                document={draftDocument}
                slug={publicSlug}
                mediaAssets={mediaAssets}
                forcedDevice={previewDevice}
                previewMode
              />
            </div>
          </div>

          <div className="flex shrink-0 items-center justify-between gap-3 border-t border-[#ded7ce] bg-white px-3 py-2.5 min-[600px]:hidden">
            <div>
              <b className="block text-[9px]">{previewDevice === "mobile" ? "Telefon" : previewDevice === "tablet" ? "Tabletă" : "PC"}</b>
              <span className="text-[8px] text-[#8b837a]">
                {previewDevice === "mobile" ? "Preview la dimensiune mobilă" : "Scalat proporțional pe telefon"}
              </span>
            </div>
            <button
              type="button"
              onClick={() => {
                setPreviewOpen(false);
                setPublishCheckOpen(true);
              }}
              className="min-h-10 rounded-[10px] bg-[#171717] px-3 text-[9px] font-black text-white"
            >
              Verifică publicarea
            </button>
          </div>
        </div>
      )}

      {/* V54 PUBLISH CONTROL CENTER / VALIDATOR */}
      {publishCheckOpen && (
        <div className="fixed inset-0 z-[310] flex items-end justify-center bg-black/65 p-0 backdrop-blur-[3px] min-[700px]:items-center min-[700px]:p-5">
          <div className="flex h-[94dvh] max-h-[860px] w-full max-w-[760px] flex-col overflow-hidden rounded-t-[24px] bg-white shadow-[0_30px_100px_rgba(0,0,0,.28)] min-[700px]:h-auto min-[700px]:max-h-[92dvh] min-[700px]:rounded-[24px]">
            {/* Header fix */}
            <div className="shrink-0 border-b border-[#e7e0d7] bg-white px-4 py-3.5 min-[700px]:px-5 min-[700px]:py-4">
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[8px] font-black uppercase tracking-[0.15em] text-[#a18455]">
                      Publicare
                    </span>
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[8px] font-black uppercase tracking-[0.08em] ${
                        currentInvitationStatus === "published"
                          ? "bg-[#e8f4eb] text-[#3f7350]"
                          : "bg-[#f1ede7] text-[#776f66]"
                      }`}
                    >
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${
                          currentInvitationStatus === "published"
                            ? "bg-[#69a57a]"
                            : "bg-[#aaa198]"
                        }`}
                      />
                      {currentInvitationStatus === "published" ? "LIVE" : "DRAFT"}
                    </span>
                  </div>

                  <h3 className="mt-1.5 font-serif text-[25px] font-semibold leading-none min-[700px]:text-[32px]">
                    {publishReady ? "Invitația este pregătită" : "Mai sunt lucruri de completat"}
                  </h3>
                  <p className="mt-1.5 hidden max-w-[560px] text-[10px] leading-4 text-[#777068] min-[520px]:block min-[700px]:text-[11px]">
                    Controlezi starea LIVE de aici. Doar lista de revizuiri de mai jos se derulează.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setPublishCheckOpen(false)}
                  className="grid h-10 w-10 shrink-0 place-items-center rounded-[11px] border border-[#ded7ce] bg-white"
                  aria-label="Închide verificarea"
                >
                  <Icon name="close" className="h-[18px] w-[18px]" />
                </button>
              </div>
            </div>

            {/* Control center fix: status, snapshot și acțiunile LIVE rămân mereu vizibile */}
            <div className="shrink-0 border-b border-[#e7e0d7] bg-[#fbfaf8] px-4 py-3 min-[700px]:px-5">
              <div className="grid gap-3 min-[660px]:grid-cols-[minmax(0,1fr)_auto] min-[660px]:items-center">
                <div className="min-w-0">
                  {currentInvitationStatus === "published" ? (
                    <>
                      <div className="flex flex-wrap items-center gap-2">
                        <b className="text-[11px] text-[#355b3e]">
                          Snapshot public activ
                        </b>
                        {lastPublishedVersion !== null && (
                          <span className="rounded-full border border-[#c8dccd] bg-white px-2 py-1 text-[8px] font-black text-[#52715a]">
                            v{lastPublishedVersion}
                          </span>
                        )}
                        {publishState === "success" && (
                          <span className="rounded-full bg-[#dcecdf] px-2 py-1 text-[8px] font-black text-[#477054]">
                            Actualizat ✓
                          </span>
                        )}
                      </div>

                      <p className="mt-1 text-[9px] leading-4 text-[#607866]">
                        Linkul public este activ. Modificările noi rămân în draft până când apeși „Publică modificările”.
                      </p>

                      <div className="mt-1.5 flex flex-wrap gap-x-3 gap-y-1 text-[8px] font-bold uppercase tracking-[0.06em] text-[#7b857d]">
                        {lastPublishedAt && (
                          <span>
                            Publicată · {new Intl.DateTimeFormat("ro-RO", { dateStyle: "medium", timeStyle: "short" }).format(new Date(lastPublishedAt))}
                          </span>
                        )}
                        {publicInvitationPath && (
                          <span className="max-w-[320px] truncate normal-case tracking-normal text-[#6f766f]">
                            {publicInvitationPath}
                          </span>
                        )}
                      </div>
                    </>
                  ) : (
                    <>
                      <b className="text-[11px] text-[#4a4540]">
                        Invitația este în Draft
                      </b>
                      <p className="mt-1 text-[9px] leading-4 text-[#7b746c]">
                        După publicare, VELORA creează snapshot-ul public și activează linkul pentru invitați.
                      </p>
                    </>
                  )}
                </div>

                {currentInvitationStatus === "published" && (
                  <div className="grid grid-cols-2 gap-2 min-[660px]:flex min-[660px]:items-center">
                    <button
                      type="button"
                      onClick={openPublicInvitation}
                      disabled={!publicInvitationPath}
                      className="inline-flex min-h-10 items-center justify-center gap-2 rounded-[10px] bg-[#315b3b] px-3 text-[9px] font-black text-white transition hover:bg-[#284d32] disabled:cursor-not-allowed disabled:opacity-45"
                    >
                      <Icon name="external" className="h-[14px] w-[14px]" />
                      Deschide
                    </button>

                    <button
                      type="button"
                      onClick={copyPublicInvitationLink}
                      disabled={!publicInvitationPath}
                      className="inline-flex min-h-10 items-center justify-center gap-2 rounded-[10px] border border-[#c8dccd] bg-white px-3 text-[9px] font-black text-[#45664d] transition hover:bg-[#f8fbf8] disabled:cursor-not-allowed disabled:opacity-45"
                    >
                      <Icon
                        name={publicLinkCopied ? "check" : "copy"}
                        className="h-[14px] w-[14px]"
                      />
                      {publicLinkCopied ? "Copiat ✓" : "Copiază"}
                    </button>

                    <button
                      type="button"
                      onClick={unpublishInvitation}
                      disabled={unpublishing}
                      className="col-span-2 inline-flex min-h-10 items-center justify-center gap-2 rounded-[10px] border border-[#e3c7c7] bg-white px-3 text-[9px] font-black text-[#9a5454] transition hover:bg-[#fff7f7] disabled:cursor-not-allowed disabled:opacity-50 min-[660px]:col-span-1"
                    >
                      <Icon name="back" className="h-[14px] w-[14px]" />
                      {unpublishing ? "Se retrage..." : "Scoate din public"}
                    </button>
                  </div>
                )}
              </div>

              {(publishError || unpublishError) && (
                <div className="mt-2 rounded-[10px] border border-[#e3bcbc] bg-[#fff4f4] px-3 py-2 text-[9px] leading-4 text-[#934f4f]">
                  {unpublishError || publishError}
                </div>
              )}

              <div className="mt-3 flex items-center gap-3 rounded-[12px] border border-[#e4ddd4] bg-white px-3 py-2.5">
                <div
                  className={`grid h-10 w-10 shrink-0 place-items-center rounded-full text-[10px] font-black ${
                    publishReady
                      ? "bg-[#dcecdf] text-[#477054]"
                      : "bg-[#f6e4cc] text-[#8b6338]"
                  }`}
                >
                  {requiredValidationItems.length
                    ? Math.round((requiredValidationPassed / requiredValidationItems.length) * 100)
                    : 100}%
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-3">
                    <b className="text-[10px] text-[#403b36]">
                      {requiredValidationPassed}/{requiredValidationItems.length} verificări obligatorii
                    </b>
                    <span
                      className={`shrink-0 text-[8px] font-black uppercase tracking-[0.08em] ${
                        publishReady ? "text-[#568064]" : "text-[#9a7042]"
                      }`}
                    >
                      {publishReady ? "Pregătită" : "Necesită atenție"}
                    </span>
                  </div>
                  <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-[#ece7e0]">
                    <div
                      className={`h-full rounded-full transition-all ${
                        publishReady ? "bg-[#6f9a79]" : "bg-[#c7985f]"
                      }`}
                      style={{
                        width: `${requiredValidationItems.length ? (requiredValidationPassed / requiredValidationItems.length) * 100 : 100}%`,
                      }}
                    />
                  </div>
                </div>
              </div>

              {plan === "FREE" && (
                <div className="mt-2 rounded-[12px] border border-[#e3d1ad] bg-[#fff9eb] px-3 py-2 text-[9px] leading-4 text-[#7b6c55]">
                  <b>Publicarea necesită PREMIUM.</b> Preview-ul rămâne disponibil pe FREE.
                </div>
              )}
            </div>

            {/* Doar revizuirile se derulează */}
            <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain bg-white px-4 py-3 [touch-action:pan-y] [-webkit-overflow-scrolling:touch] min-[700px]:px-5 min-[700px]:py-4">
              <div className="sticky top-0 z-10 -mx-1 mb-3 flex items-center justify-between gap-3 bg-white/95 px-1 pb-2 backdrop-blur-sm">
                <div>
                  <span className="text-[8px] font-black uppercase tracking-[0.14em] text-[#9a8057]">
                    Revizuiri
                  </span>
                  <b className="mt-0.5 block text-[11px] text-[#3e3934]">
                    Conținut înainte de publicare
                  </b>
                </div>
                <span className="rounded-full bg-[#f2eee8] px-2.5 py-1 text-[8px] font-black text-[#756d64]">
                  {validationItems.length} verificări
                </span>
              </div>

              <div className="grid gap-2">
                {validationItems.map((item) => {
                  const failed = !item.ok;
                  const required = item.severity === "required";

                  return (
                    <div
                      key={item.id}
                      className={`flex items-start gap-3 rounded-[14px] border p-3 ${
                        item.ok
                          ? "border-[#dfe7df] bg-[#fafcfa]"
                          : required
                            ? "border-[#e5c0b9] bg-[#fff7f5]"
                            : "border-[#e7dac5] bg-[#fffbf4]"
                      }`}
                    >
                      <div
                        className={`grid h-8 w-8 shrink-0 place-items-center rounded-full text-[11px] font-black ${
                          item.ok
                            ? "bg-[#dcecdf] text-[#477054]"
                            : required
                              ? "bg-[#f0d7d1] text-[#9a4f47]"
                              : "bg-[#f3e7d2] text-[#8a673d]"
                        }`}
                      >
                        {item.ok ? "✓" : required ? "!" : "i"}
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <b className="text-[10px]">{item.label}</b>
                          <span
                            className={`rounded-full px-2 py-1 text-[7px] font-black uppercase tracking-[0.08em] ${
                              required
                                ? "bg-[#f3e7e4] text-[#95534c]"
                                : "bg-[#f3ede2] text-[#8a6a42]"
                            }`}
                          >
                            {required ? "Obligatoriu" : "Recomandat"}
                          </span>
                        </div>
                        <p className="mt-1 text-[9px] leading-4 text-[#7d756c]">
                          {item.description}
                        </p>
                      </div>

                      {failed && item.target && (
                        <button
                          type="button"
                          onClick={() => focusValidationTarget(item)}
                          className="shrink-0 rounded-[9px] border border-[#d9d0c4] bg-white px-2.5 py-2 text-[8px] font-black"
                        >
                          Rezolvă
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>

              {warningValidationItems.length === 0 && publishReady && (
                <div className="mt-3 rounded-[14px] border border-[#d9e7dc] bg-[#f7fbf8] p-3 text-[9px] leading-4 text-[#5f7564]">
                  Nu există avertismente. Conținutul este pregătit pentru snapshot-ul public.
                </div>
              )}
            </div>

            {/* Footer fix */}
            <div className="grid shrink-0 gap-2 border-t border-[#e7e0d7] bg-white px-4 py-3 min-[600px]:grid-cols-[1fr_auto] min-[700px]:px-5">
              <button
                type="button"
                onClick={() => {
                  setPublishCheckOpen(false);
                  openFinalPreview();
                }}
                className="min-h-11 rounded-[11px] border border-[#dcd4ca] bg-white px-4 text-[10px] font-black"
              >
                Vezi preview final
              </button>

              {plan === "FREE" ? (
                <Link
                  href={`${weddingBase}/billing`}
                  className="flex min-h-11 items-center justify-center rounded-[11px] bg-[#171717] px-5 text-[10px] font-black text-white"
                >
                  Deblochează PREMIUM
                </Link>
              ) : publishReady ? (
                <button
                  type="button"
                  onClick={publishInvitation}
                  disabled={
                    publishState === "publishing" ||
                    saveState === "pending" ||
                    saveState === "saving"
                  }
                  title={
                    saveState === "saved"
                      ? "Creează snapshot-ul public al invitației"
                      : "Așteaptă salvarea draftului înainte de publicare"
                  }
                  className="inline-flex min-h-11 items-center justify-center gap-2 rounded-[11px] bg-[#171717] px-5 text-[10px] font-black text-white transition hover:bg-[#292724] disabled:cursor-not-allowed disabled:opacity-45"
                >
                  <Icon
                    name={publishState === "success" ? "check" : "send"}
                    className="h-[15px] w-[15px]"
                  />
                  {publishState === "publishing"
                    ? "Se publică..."
                    : publishState === "success"
                      ? "Publicată ✓"
                      : saveState === "pending" || saveState === "saving"
                        ? "Așteaptă salvarea..."
                        : currentInvitationStatus === "published"
                          ? "Publică modificările"
                          : "Publică invitația"}
                </button>
              ) : (
                <button
                  type="button"
                  disabled
                  className="min-h-11 cursor-not-allowed rounded-[11px] bg-[#171717] px-5 text-[10px] font-black text-white opacity-40"
                >
                  Rezolvă {blockingValidationItems.length} {blockingValidationItems.length === 1 ? "problemă" : "probleme"}
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* INIT ERROR */}
      {initState === "error" && (
        <div className="fixed bottom-5 right-5 z-[110] max-w-[420px] rounded-[16px] border border-[#e2bbbb] bg-[#fff5f5] p-4 shadow-xl">
          <b className="text-[12px] text-[#8d4242]">
            Builder-ul nu s-a
            putut sincroniza
          </b>

          <p className="mt-1 text-[10px] leading-5 text-[#9c6060]">
            {initError}
          </p>
        </div>
      )}

      {/* SAVE ERROR */}
      {saveState === "error" &&
        initState !== "error" && (
          <div className="fixed bottom-5 right-5 z-[110] max-w-[420px] rounded-[16px] border border-[#e2bbbb] bg-[#fff5f5] p-4 shadow-xl">
            <b className="text-[12px] text-[#8d4242]">
              Modificările nu s-au
              putut salva
            </b>

            <p className="mt-1 text-[10px] leading-5 text-[#9c6060]">
              {saveError}
            </p>
          </div>
        )}
    </>
  );
}