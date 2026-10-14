"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";

import {videoSource} from "@/lib/velora/invitation-sections";
import PublicRsvpFlow from "@/components/invitations/PublicRsvpFlow";
import VeloraQrCode from "@/components/invitations/VeloraQrCode";
import { createPublicInvitationMediaResolver } from "@/lib/velora/public-invitation-media";

import type {
  InvitationSectionKey,
  VeloraInvitationDocumentV1,
} from "@/lib/velora/invitation";
import { BLOOM_SIGNATURE_CSS } from "@/lib/velora/bloom-theme";
import BloomOpeningExperience from "@/components/weddings/BloomOpeningExperience";

type DeviceType = "desktop" | "tablet" | "mobile";

type ExtraSectionTier = "FREE" | "PREMIUM" | "PRO";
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

type SectionAnimation = "none" | "fade" | "rise" | "slide" | "scale" | "reveal";

type PublicInvitationDocument = VeloraInvitationDocumentV1 & {
  extra_sections?: ExtraSectionInstance[];
  section_order?: string[];
  animations?: Record<string, SectionAnimation>;
};

type PublicMediaAsset = {
  id: string;
  url?: string | null;
};

type GalleryMode = "grid" | "slider" | "masonry";
type GalleryRatio = "original" | "square" | "portrait" | "landscape";
type GalleryWithExperience = VeloraInvitationDocumentV1["sections"]["gallery"] & {
  images?: string[];
  mode?: GalleryMode;
  ratio?: GalleryRatio;
  lightbox?: boolean;
};
type LocationWithMap = VeloraInvitationDocumentV1["sections"]["location"] & { maps_url?: string };
type PublicGuestbookRuntime = {
  ok?: boolean;
  available?: boolean;
  state?: "before" | "live" | "after" | null;
  opensAt?: string | null;
  closesAt?: string | null;
  moderationEnabled?: boolean | null;
};

export type PublicInvitationRendererProps = {
  document: VeloraInvitationDocumentV1;
  eventDate?: string | null;
  slug?: string | null;
  mediaAssets?: PublicMediaAsset[];
  guestbookRuntime?: PublicGuestbookRuntime | null;
  forcedDevice?: DeviceType | null;
  previewMode?: boolean;
};

const CORE_SECTION_IDS: InvitationSectionKey[] = [
  "story",
  "schedule",
  "gallery",
  "location",
  "rsvp",
  "guestbook",
];

function isCoreSectionId(value: string): value is InvitationSectionKey {
  return CORE_SECTION_IDS.includes(value as InvitationSectionKey);
}

function getExtraSections(document: VeloraInvitationDocumentV1) {
  return (document as PublicInvitationDocument).extra_sections || [];
}

function getUnifiedSectionOrder(document: VeloraInvitationDocumentV1) {
  const publicDocument = document as PublicInvitationDocument;
  const coreOrder = Array.isArray(document.sections.order)
    ? document.sections.order.filter((id): id is InvitationSectionKey =>
        isCoreSectionId(String(id))
      )
    : [...CORE_SECTION_IDS];

  const extraIds = getExtraSections(document).map((section) => section.id);
  const allowed = new Set<string>([...coreOrder, ...extraIds]);
  const stored = Array.isArray(publicDocument.section_order)
    ? publicDocument.section_order.filter(
        (id) => typeof id === "string" && allowed.has(id)
      )
    : [];

  const result = [...stored];
  [...coreOrder, ...extraIds].forEach((id) => {
    if (!result.includes(id)) result.push(id);
  });

  return result;
}

type TemplateKey =
  | "basic"
  | "sage"
  | "flora"
  | "epoque"
  | "noir"
  | "bloom";

type TemplateTier =
  | "FREE"
  | "PREMIUM"
  | "PRO";

type TemplateDefinition = {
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
};

const TEMPLATE_DEFINITIONS: TemplateDefinition[] = [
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
      "radial-gradient(circle at 50% 35%,#fffdf8 0%,#f3e7df 50%,#dcc6b8 100%)",
    previewText: "#433a34",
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
  },
];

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

type GalleryWithMedia = GalleryWithExperience;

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


function createPublicMediaResolver(mediaAssets: PublicMediaAsset[]) {
  return createPublicInvitationMediaResolver(mediaAssets);
}

function getGalleryMediaRefs(document: VeloraInvitationDocumentV1) {
  const gallery = document.sections.gallery as GalleryWithMedia;
  return Array.isArray(gallery.images)
    ? gallery.images.filter((value): value is string => typeof value === "string")
    : [];
}

function useResponsiveDevice(forcedDevice?: DeviceType | null) {
  const [device, setDevice] = useState<DeviceType>(forcedDevice || "mobile");

  useEffect(() => {
    if (forcedDevice) {
      setDevice(forcedDevice);
      return;
    }

    const update = () => {
      const width = window.innerWidth;
      setDevice(width < 700 ? "mobile" : width < 1050 ? "tablet" : "desktop");
    };

    update();
    window.addEventListener("resize", update, { passive: true });
    return () => window.removeEventListener("resize", update);
  }, [forcedDevice]);

  return forcedDevice || device;
}

function getCountdownParts(eventDate?: string | null) {
  if (!eventDate) {
    return [
      ["—", "ZILE"],
      ["—", "ORE"],
      ["—", "MIN"],
    ] as const;
  }

  const target = new Date(`${eventDate}T12:00:00`);
  const now = new Date();
  const diff = Math.max(0, target.getTime() - now.getTime());
  const days = Math.floor(diff / 86400000);
  const hours = Math.floor((diff % 86400000) / 3600000);
  const minutes = Math.floor((diff % 3600000) / 60000);

  return [
    [String(days).padStart(2, "0"), "ZILE"],
    [String(hours).padStart(2, "0"), "ORE"],
    [String(minutes).padStart(2, "0"), "MIN"],
  ] as const;
}

function normalizeVideoUrl(value: unknown) {
  const url = String(value || "").trim();
  if (!url) return null;

  try {
    const parsed = new URL(url);
    if (parsed.hostname.includes("youtube.com")) {
      const id = parsed.searchParams.get("v");
      return id ? `https://www.youtube.com/embed/${id}` : null;
    }
    if (parsed.hostname === "youtu.be") {
      const id = parsed.pathname.replace(/^\//, "");
      return id ? `https://www.youtube.com/embed/${id}` : null;
    }
    if (parsed.hostname.includes("vimeo.com")) {
      const id = parsed.pathname.split("/").filter(Boolean).pop();
      return id ? `https://player.vimeo.com/video/${id}` : null;
    }
  } catch {
    return null;
  }

  return null;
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

function getSectionAnimation(
  document: VeloraInvitationDocumentV1,
  sectionId: string
): SectionAnimation {
  const value = (document as PublicInvitationDocument).animations?.[sectionId];
  return ["none", "fade", "rise", "slide", "scale", "reveal"].includes(String(value))
    ? (value as SectionAnimation)
    : "fade";
}

function safeHttpUrl(value: string | null | undefined) {
  const raw = String(value || "").trim();
  if (!raw) return "";
  try {
    const url = new URL(raw);
    return url.protocol === "https:" || url.protocol === "http:" ? url.toString() : "";
  } catch {
    return "";
  }
}

function formatGuestbookMoment(value: string | null | undefined) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat("ro-RO", {
    day: "numeric",
    month: "long",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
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


export default function ClassicInvitationRenderer({
  document,
  eventDate = null,
  slug = null,
  mediaAssets = [],
  guestbookRuntime = null,
  forcedDevice = null,
  previewMode = false,
}: PublicInvitationRendererProps) {
  const device = useResponsiveDevice(forcedDevice);
  const resolveMediaSource = useMemo(
    () => createPublicMediaResolver(mediaAssets),
    [mediaAssets]
  );

  const story = document.sections.story;
  const schedule = document.sections.schedule;
  const gallery = document.sections.gallery as GalleryWithExperience;
  const location = document.sections.location as LocationWithMap;
  const rsvp = document.sections.rsvp;
  const guestbook = document.sections.guestbook;
  const extraSections = getExtraSections(document);
  const unifiedSectionOrder = getUnifiedSectionOrder(document);
  const invitationRootRef = useRef<HTMLDivElement | null>(null);
  const gallerySliderRef = useRef<HTMLDivElement | null>(null);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [guestbookUrl, setGuestbookUrl] = useState("");
  const [rsvpFlowOpen, setRsvpFlowOpen] = useState(false);
  const [portalReady, setPortalReady] = useState(false);

  const templateKey = document.template.key as TemplateKey;
  const activeTemplate = getTemplateDefinition(templateKey);
  const activeVariant = getSavedTemplateVariant(document, templateKey);
  const savedThemeStyle = document.template.style as ExtendedTemplateStyle;
  const themeLinked = savedThemeStyle.themeLinked !== false;
  const paletteKey =
    savedThemeStyle.paletteKey && savedThemeStyle.paletteKey !== "custom"
      ? savedThemeStyle.paletteKey
      : "velora";
  const palette = V54_THEME_PALETTES[paletteKey];
  const baseVisual = getTemplateVisualPreset(
    templateKey,
    activeVariant,
    document.template.style.accent
  );

  const visual: TemplateVisualPreset = themeLinked
    ? baseVisual
    : {
        ...baseVisual,
        paper: savedThemeStyle.background || palette.background,
        paperAlt: savedThemeStyle.altBackground || palette.altBackground,
        surface: savedThemeStyle.surface || palette.surface,
        ink: savedThemeStyle.text || palette.text,
        muted: savedThemeStyle.muted || palette.muted,
        border: savedThemeStyle.border || palette.border,
        accent: savedThemeStyle.accent || palette.accent,
      };

  const themeContrast = themeLinked
    ? templateKey === "noir"
      ? "#111111"
      : "#171717"
    : savedThemeStyle.contrast || palette.contrast;
  const themeContrastText = themeLinked
    ? "#ffffff"
    : savedThemeStyle.contrastText || palette.contrastText;
  const themeCta = themeLinked
    ? visual.accent
    : savedThemeStyle.cta || palette.cta;
  const themeCtaText = themeLinked
    ? templateKey === "noir"
      ? "#171717"
      : "#ffffff"
    : savedThemeStyle.ctaText || palette.ctaText;

  const displayFont = themeLinked
    ? activeTemplate.displayFont
    : savedThemeStyle.headingFont || activeTemplate.displayFont;
  const bodyFont = themeLinked
    ? activeTemplate.bodyFont
    : savedThemeStyle.bodyFont || activeTemplate.bodyFont;
  const buttonRadius = themeLinked
    ? "999px"
    : savedThemeStyle.buttonRadius || "999px";
  const cardRadius = themeLinked
    ? "14px"
    : savedThemeStyle.cardRadius || "14px";
  const themeSpacing: ThemeSpacing = themeLinked
    ? "comfortable"
    : savedThemeStyle.spacing || "comfortable";
  const surfaceStyle: ThemeSurfaceStyle = themeLinked
    ? "bordered"
    : savedThemeStyle.surfaceStyle || "bordered";

  const sectionPadding =
    themeSpacing === "compact"
      ? "38px 24px"
      : themeSpacing === "airy"
        ? "76px 38px"
        : "56px 34px";
  const surfaceShadow =
    surfaceStyle === "shadow" ? "0 10px 28px rgba(0,0,0,.055)" : undefined;
  const surfaceBorder = surfaceStyle === "borderless" ? "transparent" : visual.border;
  const invitationFlow = document.template.style.flow;
  const invitationLayout = document.template.style.layout;
  const sectionContainerClass =
    invitationLayout === "luxury"
      ? "max-w-[500px]"
      : invitationLayout === "editorial"
        ? "max-w-[640px]"
        : "max-w-[580px]";
  const isNoir = templateKey === "noir";
  const isBasicTemplate = templateKey === "basic";
  const decorMode = document.template.style.decor || "full";
  const showTemplateDecor = !isBasicTemplate && decorMode !== "none";
  const decorOpacity =
    decorMode === "minimal" ? 0.42 : decorMode === "soft" ? 0.62 : 1;
  const sectionRadiusClass = invitationFlow === "cards" ? "rounded-[18px]" : "";
  const showBranding = themeLinked ? true : savedThemeStyle.branding !== false;

  const heroBackground = document.hero.background;
  let heroBackgroundImage = visual.heroBackground;
  let heroBackgroundColor: string | undefined;
  let heroBackgroundSize = templateKey === "flora" && device === "desktop" ? "100% 100%" : "cover";
  let heroBackgroundPosition = heroBackground.position || "center center";

  if (templateKey === "flora") {
    const asset = V54_TEMPLATE_ASSETS.flora[activeVariant] || V54_TEMPLATE_ASSETS.flora.peony;
    heroBackgroundImage = `linear-gradient(rgba(255,250,247,.04), rgba(255,250,247,.04)), url("${asset}")`;
    heroBackgroundColor = "#fffaf7";
  }

  if (isBasicTemplate) {
    if (heroBackground.type === "color") {
      heroBackgroundImage = "none";
      heroBackgroundColor = heroBackground.overlay || "#171717";
    } else if (heroBackground.type === "image" && heroBackground.image) {
      const source = resolveMediaSource(heroBackground.image);
      if (source) {
        const overlay = heroBackground.overlay || "#171717";
        const opacity = Number(heroBackground.opacity ?? 0.45);
        heroBackgroundImage = `linear-gradient(${hexToRgba(overlay, opacity)}, ${hexToRgba(
          overlay,
          opacity
        )}), url("${source}")`;
        heroBackgroundColor = "#171717";
        heroBackgroundSize = heroBackground.fit === "contain" ? "contain" : "cover";
      }
    } else {
      heroBackgroundImage = `linear-gradient(${heroBackground.angle}, ${heroBackground.gradient_1}, ${heroBackground.gradient_2})`;
      heroBackgroundColor = undefined;
    }
  }

  const templateHeroMinHeight = isBasicTemplate
    ? heroBackground.height || "620px"
    : templateKey === "flora"
      ? device === "mobile"
        ? "625px"
        : device === "tablet"
          ? "660px"
          : "700px"
      : templateKey === "sage"
        ? device === "mobile"
          ? "600px"
          : device === "tablet"
            ? "640px"
            : "720px"
        : templateKey === "epoque"
          ? device === "mobile"
            ? "625px"
            : "690px"
          : device === "mobile"
            ? "610px"
            : device === "tablet"
              ? "650px"
              : "690px";

  const templateHeroPadding = isBasicTemplate
    ? undefined
    : templateKey === "flora"
      ? device === "mobile"
        ? "82px 20px 72px"
        : "94px 54px 82px"
      : templateKey === "sage"
        ? device === "mobile"
          ? "82px 20px 62px"
          : device === "tablet"
            ? "88px 28px 72px"
            : "96px 54px 78px"
        : templateKey === "epoque"
          ? device === "mobile"
            ? "108px 20px 112px"
            : "120px 50px 122px"
          : device === "mobile"
            ? "104px 20px 106px"
            : device === "tablet"
              ? "112px 30px 116px"
              : "120px 54px 124px";

  useEffect(() => {
    if (!slug) return;
    setGuestbookUrl(`${window.location.origin}/e/${encodeURIComponent(slug)}/guestbook`);
  }, [slug]);

  useEffect(() => {
    const root = invitationRootRef.current;
    if (!root) return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const selectors = [
      ".section h2",
      ".section > p",
      ".story-content > p",
      ".story-photo",
      ".schedule-shell .text-center > p",
      ".schedule-item",
      ".gallery-item",
      ".location-card",
      ".location-map-preview",
      ".rsvp-box",
      ".guestbook-card",
      ".new-section > *",
    ];
    const elements = Array.from(root.querySelectorAll<HTMLElement>(selectors.join(",")));

    elements.forEach((element) => {
      const parentSection = element.closest<HTMLElement>("section[id]");
      const animation = parentSection?.dataset.animation || "fade";
      element.dataset.revealAnimation = animation;
      element.classList.add("velora-reveal");
    });

    root.classList.add("velora-motion-ready");

    if (reduceMotion || !("IntersectionObserver" in window)) {
      elements.forEach((element) => element.classList.add("velora-in"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const element = entry.target as HTMLElement;
          element.classList.add("velora-in");
          observer.unobserve(element);
        });
      },
      { threshold: 0.14, rootMargin: "0px 0px -7% 0px" }
    );

    elements.forEach((element, index) => {
      const animation = element.dataset.revealAnimation || "fade";
      if (animation === "none") {
        element.classList.add("velora-in");
        return;
      }
      element.style.transitionDelay = `${Math.min(index % 4, 3) * 70}ms`;
      observer.observe(element);
    });

    return () => observer.disconnect();
  }, [document]);

  useEffect(() => {
    if (lightboxIndex === null) return;
    const onKey = (event: KeyboardEvent) => { if (event.key === "Escape") setLightboxIndex(null); };
    window.document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => { window.document.body.style.overflow = ""; window.removeEventListener("keydown", onKey); };
  }, [lightboxIndex]);

  const sectionVisualOrder = (id: string) => {
    const index = unifiedSectionOrder.indexOf(id);
    return index >= 0 ? index + 1 : 500;
  };

  const galleryRefs = getGalleryMediaRefs(document);
  // VELORA_COUNTDOWN_HYDRATION_FIX
  // SSR și primul render din browser trebuie să aibă exact aceeași valoare.
  // Calculul real pornește numai după hydration, apoi se actualizează periodic.
  const [countdownParts, setCountdownParts] = useState<
    ReturnType<typeof getCountdownParts>
  >(
    () =>
      [
        ["--", "ZILE"],
        ["--", "ORE"],
        ["--", "MIN"],
      ] as ReturnType<typeof getCountdownParts>
  );

  useEffect(() => {
    const updateCountdown = () => {
      setCountdownParts(getCountdownParts(eventDate));
    };

    updateCountdown();

    const intervalId = window.setInterval(updateCountdown, 30_000);

    return () => {
      window.clearInterval(intervalId);
    };
  }, [eventDate]);
  const locationQuery = [location.venue_name, location.venue_address]
    .filter(Boolean)
    .join(", ");
  const customMapsOpenUrl = safeHttpUrl(location.maps_url);
  const customMapsEmbedUrl = customMapsOpenUrl && /google\.[^/]+\/maps\/embed/i.test(customMapsOpenUrl)
    ? customMapsOpenUrl
    : "";
  const mapsEmbedUrl = customMapsEmbedUrl || (locationQuery
    ? `https://www.google.com/maps?q=${encodeURIComponent(locationQuery)}&output=embed`
    : "");
  const mapsOpenUrl = customMapsOpenUrl || (locationQuery
    ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(locationQuery)}`
    : "");
  const galleryMode: GalleryMode = gallery.mode || "grid";
  const galleryRatio: GalleryRatio = gallery.ratio || "square";
  const galleryGap = gallery.gap === "small" ? 6 : gallery.gap === "large" ? 18 : 10;
  const galleryAspect = galleryRatio === "portrait" ? "4 / 5" : galleryRatio === "landscape" ? "16 / 10" : galleryRatio === "original" ? undefined : "1 / 1";
  const publicGallerySources = galleryRefs.length > 0
    ? galleryRefs.map(resolveMediaSource).filter(Boolean)
    : [];
  const guestbookAvailable = guestbookRuntime
    ? guestbookRuntime.ok !== false && guestbookRuntime.available === true
    : true;
  const guestbookState = guestbookRuntime?.state || "before";
  const guestbookPath = slug ? `/e/${encodeURIComponent(slug)}/guestbook` : "#guestbook";
  const guestbookOpensLabel = formatGuestbookMoment(guestbookRuntime?.opensAt);
  const guestbookClosesLabel = formatGuestbookMoment(guestbookRuntime?.closesAt);
  const guestbookStateCopy =
    guestbookState === "live"
      ? {
          badge: "DESCHIS ACUM",
          title: "Guestbook-ul este deschis",
          body: guestbookClosesLabel
            ? `Poți lăsa un mesaj sau fotografii până la ${guestbookClosesLabel}.`
            : "Poți lăsa acum un mesaj sau fotografii pentru miri.",
          button: "Lasă o amintire →",
        }
      : guestbookState === "after"
        ? {
            badge: "AMINTIRI PĂSTRATE",
            title: "Mulțumim pentru amintiri",
            body: "Perioada de trimitere s-a încheiat. Guestbook-ul păstrează mesajele și fotografiile pentru miri.",
            button: "Vezi Guestbook-ul →",
          }
        : {
            badge: "SE DESCHIDE ÎN CURÂND",
            title: "Lasă-ne o amintire",
            body: guestbookOpensLabel
              ? `Guestbook-ul se deschide automat pe ${guestbookOpensLabel}. Păstrează acest QR — linkul rămâne același.`
              : "Guestbook-ul este pregătit și va deveni disponibil conform programării mirilor.",
            button: "Deschide Guestbook-ul →",
          };
  const heroAnimation = getSectionAnimation(document, "hero");

  useEffect(() => {
    setPortalReady(true);
  }, []);

  function openRsvpFlow() {
    if (!slug&&!previewMode) return;
    setRsvpFlowOpen(true);
  }

  function scrollToRsvp() {
    window.document.getElementById("rsvp")?.scrollIntoView({ behavior: "smooth" });
  }

  return (
    <>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Cinzel:wght@500;600;700&family=Cormorant+Garamond:wght@500;600;700&family=DM+Sans:wght@400;500;600;700&family=Inter:wght@400;500;600;700&family=Libre+Baskerville:wght@400;700&family=Manrope:wght@400;500;600;700&family=Playfair+Display:wght@500;600;700&family=Source+Sans+3:wght@400;500;600;700&display=swap');
.velora-motion-ready .velora-reveal{will-change:opacity,transform,clip-path,filter;transition:opacity .74s cubic-bezier(.2,.7,.2,1),transform .74s cubic-bezier(.2,.7,.2,1),clip-path .78s cubic-bezier(.2,.7,.2,1),filter .58s ease;}
.velora-motion-ready .velora-reveal[data-reveal-animation="none"]{opacity:1;transform:none;clip-path:none;filter:none;}
.velora-motion-ready .velora-reveal[data-reveal-animation="fade"]{opacity:0;}
.velora-motion-ready .velora-reveal[data-reveal-animation="rise"]{opacity:0;transform:translate3d(0,28px,0);}
.velora-motion-ready .velora-reveal[data-reveal-animation="slide"]{opacity:0;transform:translate3d(28px,0,0);}
.velora-motion-ready .velora-reveal[data-reveal-animation="scale"]{opacity:0;transform:scale(.965);filter:blur(1.5px);}
.velora-motion-ready .velora-reveal[data-reveal-animation="reveal"]{opacity:0;clip-path:inset(0 0 18% 0);transform:translate3d(0,12px,0);}
.velora-motion-ready .velora-reveal.velora-in{opacity:1!important;transform:none!important;clip-path:inset(0 0 0 0)!important;filter:none!important;}
#hero.hero-animation-none .hero-content,#hero.hero-animation-none .hero-content>*{animation:none!important;}
#hero.hero-animation-fade .hero-content>*{animation:veloraHeroFade .82s cubic-bezier(.22,1,.36,1) both;}
#hero.hero-animation-rise .hero-content>*{animation:veloraHeroRise .88s cubic-bezier(.22,1,.36,1) both;}
#hero.hero-animation-slide .hero-content>*{animation:veloraHeroSlide .88s cubic-bezier(.22,1,.36,1) both;}
#hero.hero-animation-scale .hero-content>*{animation:veloraHeroScale .9s cubic-bezier(.22,1,.36,1) both;}
#hero.hero-animation-reveal .hero-content>*{animation:veloraHeroReveal .92s cubic-bezier(.22,1,.36,1) both;}
#hero .hero-content>*:nth-child(2){animation-delay:.10s}#hero .hero-content>*:nth-child(3){animation-delay:.19s}#hero .hero-content>*:nth-child(4){animation-delay:.28s}#hero .hero-content>*:nth-child(5){animation-delay:.37s}
@keyframes veloraHeroFade{from{opacity:0}to{opacity:1}}
@keyframes veloraHeroRise{from{opacity:0;transform:translateY(20px)}to{opacity:1;transform:none}}
@keyframes veloraHeroSlide{from{opacity:0;transform:translateX(24px)}to{opacity:1;transform:none}}
@keyframes veloraHeroScale{from{opacity:0;transform:scale(.96);filter:blur(2px)}to{opacity:1;transform:none;filter:none}}
@keyframes veloraHeroReveal{from{opacity:0;clip-path:inset(0 0 25% 0);transform:translateY(10px)}to{opacity:1;clip-path:inset(0 0 0 0);transform:none}}
@media(prefers-reduced-motion:reduce){.velora-motion-ready .velora-reveal,.velora-motion-ready .velora-reveal.velora-in,#hero .hero-content,#hero .hero-content>*{opacity:1!important;transform:none!important;clip-path:none!important;filter:none!important;animation:none!important;transition:none!important}}`}</style>

      {templateKey === "bloom" && (
        <BloomOpeningExperience
          names={document.hero.names}
          dateText={document.hero.date_text}
        />
      )}

      <div
        ref={invitationRootRef}
        id="velora-invitation-canvas"
        data-device={device}
        data-slug={slug || undefined}
        data-preview-mode={previewMode ? "builder" : "live"}
        className={`invite velora-template-active device-${device} renderDevice-${device} template-${templateKey} ${
          templateKey === "flora"
            ? `rose-flower-${activeVariant}`
            : templateKey === "sage"
              ? `sage-variant-${activeVariant}`
              : templateKey === "epoque"
                ? `pearl-variant-${activeVariant}`
                : templateKey === "noir"
                  ? `noir-variant-${activeVariant}`
                  : ""
        } tpl-flow-${invitationFlow} tpl-layout-${invitationLayout} tpl-decor-${decorMode} overflow-hidden ${
          invitationFlow === "cards" ? "space-y-3 p-3" : ""
        }`}
        style={{
          display: "flex",
          flexDirection: "column",
          width: "100%",
          fontFamily: `${bodyFont}, Inter, Arial, sans-serif`,
          backgroundColor: invitationFlow === "cards" ? visual.border : visual.paper,
          color: visual.ink,
        }}
      >
        <style>{V54_TEMPLATE_FIDELITY_CSS}</style>
        <style>{V54_8B3_SECTION_FIDELITY_CSS}</style>
        <style>{V54_8B4_MICRO_FIDELITY_CSS}</style>
        <style>{BLOOM_SIGNATURE_CSS}</style>

        <section
          id="hero"
          data-animation={heroAnimation}
          className={`hero hero-animation-${heroAnimation} relative flex items-center justify-center overflow-hidden px-8 py-16 text-center ${sectionRadiusClass}`}
          style={{
            order: 0,
            minHeight: templateHeroMinHeight,
            padding: templateHeroPadding,
            backgroundImage: heroBackgroundImage,
            backgroundColor: heroBackgroundColor,
            backgroundSize: heroBackgroundSize,
            backgroundPosition: heroBackgroundPosition,
            backgroundRepeat: "no-repeat",
            color: visual.heroText,
          }}
        >
          {isBasicTemplate && heroBackground.type === "gradient" && (
            <div
              className="absolute inset-0"
              style={{
                background: hexToRgba(
                  heroBackground.overlay || "#171717",
                  Math.min(0.35, Number(heroBackground.opacity ?? 0.45) * 0.45)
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

          {showTemplateDecor && templateKey !== "flora" && (
            <div className="pointer-events-none absolute inset-0 z-[1]" style={{ opacity: decorOpacity }}>
              <TemplateCornerDecor
                templateKey={templateKey}
                variant={activeVariant}
                position="top-left"
                accent={visual.accent}
                muted={visual.muted}
                mode="hero"
                device={device}
              />
              <TemplateCornerDecor
                templateKey={templateKey}
                variant={activeVariant}
                position="bottom-right"
                accent={visual.accent}
                muted={visual.muted}
                mode="hero"
                device={device}
              />
            </div>
          )}

          {isNoir && (
            <>
              <div
                className="pointer-events-none absolute inset-5 z-[1] border"
                style={{ borderColor: visual.accent, opacity: 0.44 }}
              />
              <div
                className="pointer-events-none absolute inset-8 z-[1] border"
                style={{ borderColor: visual.accent, opacity: 0.18 }}
              />
            </>
          )}

          <div className="hero-content relative z-10 mx-auto max-w-[580px]">
            <p
              className="hero-kicker text-[10px] font-extrabold uppercase tracking-[0.24em] opacity-75"
              style={{ color: visual.heroText }}
            >
              {document.hero.kicker}
            </p>

            <h1
              className="hero-names mt-5 text-[46px] font-semibold leading-[0.95] tracking-[-0.035em] md:text-[62px]"
              style={{ fontFamily: `${displayFont}, Georgia, serif`, color: visual.heroText }}
            >
              {document.hero.names}
            </h1>

            <p
              className="hero-date mt-5 text-[13px] font-semibold uppercase tracking-[0.12em] opacity-80"
              style={{ color: visual.heroText }}
            >
              {document.hero.date_text}
            </p>

            {rsvp.enabled && (
              <button
                type="button"
                onClick={scrollToRsvp}
                className="cta mt-8 border px-6 py-3 text-[12px] font-extrabold"
                style={{
                  borderRadius: buttonRadius,
                  background: themeLinked && isBasicTemplate ? "#ffffff" : themeCta,
                  borderColor: themeLinked && isBasicTemplate ? "#ffffff" : themeCta,
                  color: themeLinked && isBasicTemplate ? "#29241f" : themeCtaText,
                }}
              >
                {document.hero.button_text}
              </button>
            )}

            {!isBasicTemplate && (
              <div
                className="mx-auto mt-7 h-px w-16"
                style={{ backgroundColor: visual.accent, opacity: 0.65 }}
              />
            )}
          </div>
        </section>

        {story.enabled && (
          <section
            id="story"
            data-animation={getSectionAnimation(document, "story")}
            className={`section relative overflow-hidden px-8 py-14 text-center ${sectionRadiusClass}`}
            style={{
              order: sectionVisualOrder("story"),
              padding: sectionPadding,
              backgroundColor: visual.paper,
              color: visual.ink,
              borderTop: invitationFlow === "continuous" ? `1px solid ${visual.border}` : undefined,
            }}
          >
            <div className="story-content relative z-[2]">
              <h2
                className="text-[36px] font-semibold"
                style={{ fontFamily: `${displayFont}, Georgia, serif`, color: visual.ink }}
              >
                {story.title}
              </h2>
              <p
                className="mx-auto mt-4 max-w-[560px] text-[14px] leading-7"
                style={{ color: visual.muted }}
              >
                {story.text}
              </p>

              {story.image && resolveMediaSource(story.image) ? (
                <div
                  className="story-photo relative mx-auto mt-8 max-w-[500px] overflow-hidden border"
                  style={{ borderColor: visual.border, borderRadius: cardRadius }}
                >
                  <img
                    src={resolveMediaSource(story.image)}
                    alt={story.title || "Povestea noastră"}
                    className="h-[260px] w-full object-cover"
                  />
                </div>
              ) : (
                <div
                  className="story-photo mx-auto mt-8 h-[210px] max-w-[500px] border"
                  aria-hidden="true"
                  style={{
                    background: visual.storyBackground,
                    borderColor: visual.border,
                    borderRadius: cardRadius,
                  }}
                />
              )}
            </div>
          </section>
        )}

        {schedule.enabled && (
          <section
            id="schedule"
            data-animation={getSectionAnimation(document, "schedule")}
            className={`section px-8 py-14 ${sectionRadiusClass}`}
            style={{
              order: sectionVisualOrder("schedule"),
              padding: sectionPadding,
              backgroundColor: visual.paperAlt,
              color: visual.ink,
              borderTop: invitationFlow === "continuous" ? `1px solid ${visual.border}` : undefined,
            }}
          >
            <div className={`schedule-shell mx-auto ${sectionContainerClass}`}>
              <div className="text-center">
                <h2
                  className="text-[36px] font-semibold"
                  style={{ fontFamily: `${displayFont}, Georgia, serif`, color: visual.ink }}
                >
                  {schedule.title}
                </h2>
                <p className="mt-3 text-[13px] leading-6" style={{ color: visual.muted }}>
                  {schedule.description}
                </p>
              </div>

              <div className="schedule mt-8 grid gap-3">
                {schedule.items.map((item, index) => (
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
                    <b className="block text-[14px]" style={{ color: visual.ink }}>
                      {item.time ? `${item.time} · ` : ""}
                      {item.title}
                    </b>
                    {item.note && (
                      <span className="mt-1 block text-[12px]" style={{ color: visual.muted }}>
                        {item.note}
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {gallery.enabled && (
          <section
            id="gallery"
            data-animation={getSectionAnimation(document, "gallery")}
            className={`section px-8 py-14 text-center ${sectionRadiusClass}`}
            style={{
              order: sectionVisualOrder("gallery"), padding: sectionPadding,
              backgroundColor: visual.paper, color: visual.ink,
              borderTop: invitationFlow === "continuous" ? `1px solid ${visual.border}` : undefined,
            }}
          >
            <h2 className="text-[36px] font-semibold" style={{ fontFamily: `${displayFont}, Georgia, serif`, color: visual.ink }}>{gallery.title}</h2>
            <p className="mt-3 text-[13px]" style={{ color: visual.muted }}>{gallery.description}</p>

            {galleryMode === "slider" && (
              <div className="mx-auto mt-5 flex max-w-[860px] justify-end gap-2">
                <button type="button" aria-label="Fotografia anterioară" onClick={() => gallerySliderRef.current?.scrollBy({ left: -Math.max(260, gallerySliderRef.current.clientWidth * .78), behavior: "smooth" })} className="grid h-10 w-10 place-items-center rounded-full border bg-white text-lg" style={{ borderColor: surfaceBorder, color: visual.ink }}>←</button>
                <button type="button" aria-label="Fotografia următoare" onClick={() => gallerySliderRef.current?.scrollBy({ left: Math.max(260, gallerySliderRef.current.clientWidth * .78), behavior: "smooth" })} className="grid h-10 w-10 place-items-center rounded-full border bg-white text-lg" style={{ borderColor: surfaceBorder, color: visual.ink }}>→</button>
              </div>
            )}

            <div
              ref={galleryMode === "slider" ? gallerySliderRef : undefined}
              className={`gallery mx-auto mt-5 max-w-[900px] ${galleryMode === "slider" ? "flex overflow-x-auto pb-3" : galleryMode === "masonry" ? "block text-left" : "grid"}`}
              style={{
                gridTemplateColumns: galleryMode === "grid" ? `repeat(${Math.max(1, Math.min(4, Number(gallery.layout) || 3))}, minmax(0,1fr))` : undefined,
                gap: galleryMode === "masonry" ? undefined : `${galleryGap}px`,
                columnCount: galleryMode === "masonry" ? (device === "mobile" ? 2 : Math.max(2, Math.min(4, Number(gallery.layout) || 3))) : undefined,
                columnGap: galleryMode === "masonry" ? `${galleryGap}px` : undefined,
                scrollSnapType: galleryMode === "slider" ? "x mandatory" : undefined,
                scrollbarWidth: galleryMode === "slider" ? "thin" : undefined,
              }}
            >
              {(publicGallerySources.length > 0 ? publicGallerySources : visual.galleryBackgrounds).map((item, index) => {
                const real = publicGallerySources.length > 0;
                return (
                  <button
                    type="button"
                    key={`${real ? "media" : "placeholder"}-${index}`}
                    className="gallery-item relative overflow-hidden border p-0 text-left"
                    onClick={() => real && gallery.lightbox && setLightboxIndex(index)}
                    disabled={!real || !gallery.lightbox}
                    style={{
                      borderRadius: cardRadius, borderColor: surfaceBorder, boxShadow: surfaceShadow,
                      aspectRatio: galleryAspect || (galleryMode === "masonry" ? (index % 3 === 1 ? "4 / 5" : index % 3 === 2 ? "5 / 4" : "1 / 1") : undefined),
                      flex: galleryMode === "slider" ? (device === "mobile" ? "0 0 88%" : "0 0 72%") : undefined,
                      scrollSnapAlign: galleryMode === "slider" ? "center" : undefined,
                      breakInside: galleryMode === "masonry" ? "avoid" : undefined,
                      marginBottom: galleryMode === "masonry" ? `${galleryGap}px` : undefined,
                      cursor: real && gallery.lightbox ? "zoom-in" : "default",
                      background: real ? undefined : String(item),
                    }}
                  >
                    {real && <img src={String(item)} alt={`Galerie ${index + 1}`} className={`w-full object-cover transition duration-500 hover:scale-[1.025] ${galleryRatio === "original" ? "h-auto" : "h-full"}`} loading="lazy" />}
                  </button>
                );
              })}
            </div>
          </section>
        )}

        {location.enabled && (
          <section id="location" data-animation={getSectionAnimation(document, "location")} className={`section px-8 py-14 text-center ${sectionRadiusClass}`} style={{ order: sectionVisualOrder("location"), padding: sectionPadding, backgroundColor: visual.paperAlt, color: visual.ink, borderTop: invitationFlow === "continuous" ? `1px solid ${visual.border}` : undefined }}>
            <h2 className="text-[36px] font-semibold" style={{ fontFamily: `${displayFont}, Georgia, serif`, color: visual.ink }}>{location.title}</h2>
            <p className="mx-auto mt-3 max-w-[520px] text-[13px] leading-6" style={{ color: visual.muted }}>{location.description}</p>
            <div className="v19-location-layout mx-auto mt-7 grid max-w-[820px]" style={{ gridTemplateColumns: device === "desktop" ? "minmax(235px,.78fr) minmax(0,1.35fr)" : "1fr", gap: device === "desktop" ? "14px" : "12px" }}>
              <div className="location-card mx-auto w-full max-w-[480px] rounded-[18px] border p-5" style={{ borderColor: surfaceBorder, backgroundColor: visual.surface, borderRadius: cardRadius, boxShadow: surfaceShadow }}>
                <b className="block text-[15px]" style={{ color: visual.ink }}>{location.venue_name}</b>
                {location.venue_address && <span className="mt-2 block text-[12px]" style={{ color: visual.muted }}>{location.venue_address}</span>}
                {location.details && <span className="mt-2 block text-[12px]" style={{ color: visual.muted }}>{location.details}</span>}
                {mapsOpenUrl && <a href={mapsOpenUrl} target="_blank" rel="noreferrer" className="mt-4 inline-flex min-h-11 items-center justify-center rounded-full px-5 text-[11px] font-extrabold transition hover:-translate-y-0.5" style={{ backgroundColor: themeCta, color: themeCtaText }}>Deschide în Google Maps ↗</a>}
              </div>
              {location.map_visible && (
                <div className="location-map-preview relative mx-auto w-full max-w-[520px] overflow-hidden rounded-[18px] border" style={{ minHeight: device === "mobile" ? "240px" : "290px", borderColor: surfaceBorder, background: visual.mapBackground, borderRadius: cardRadius, boxShadow: surfaceShadow }}>
                  {mapsEmbedUrl ? <iframe src={mapsEmbedUrl} title={`Hartă ${location.venue_name || "locație"}`} className="absolute inset-0 h-full w-full border-0" loading="lazy" allowFullScreen referrerPolicy="no-referrer-when-downgrade" /> : <span className="absolute inset-0 grid place-items-center px-5 text-[12px]" style={{ color: visual.muted }}>Locația va apărea pe hartă după completarea adresei.</span>}
                </div>
              )}
            </div>
          </section>
        )}

        {rsvp.enabled && (
          <section
            id="rsvp"
            data-animation={getSectionAnimation(document, "rsvp")}
            className={`section px-8 py-14 text-center ${sectionRadiusClass}`}
            style={{
              order: sectionVisualOrder("rsvp"),
              padding: sectionPadding,
              backgroundColor: visual.paper,
              color: visual.ink,
              borderTop: invitationFlow === "continuous" ? `1px solid ${visual.border}` : undefined,
            }}
          >
            <h2
              className="text-[36px] font-semibold"
              style={{ fontFamily: `${displayFont}, Georgia, serif`, color: visual.ink }}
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
              <p className="text-[13px] leading-6" style={{ color: themeLinked ? visual.muted : themeContrastText }}>
                {rsvp.deadline_text}
              </p>
              <button
                type="button"
                onClick={openRsvpFlow}
                disabled={!slug&&!previewMode}
                aria-haspopup="dialog"
                aria-label={rsvp.button_text || "Completează RSVP"}
                className="cta mt-5 px-6 py-3 text-[12px] font-extrabold disabled:cursor-not-allowed disabled:opacity-55"
                style={{ backgroundColor: themeCta, color: themeCtaText, borderRadius: buttonRadius }}
              >
                {rsvp.button_text}
              </button>
            </div>
          </section>
        )}

        {guestbook.enabled && guestbookAvailable && (
          <section id="guestbook" data-animation={getSectionAnimation(document, "guestbook")} className={`section px-8 py-14 text-center ${sectionRadiusClass}`} style={{ order: sectionVisualOrder("guestbook"), padding: sectionPadding, backgroundColor: visual.paperAlt, color: visual.ink, borderTop: invitationFlow === "continuous" ? `1px solid ${visual.border}` : undefined }}>
            <div className="guestbook-card mx-auto max-w-[720px] rounded-[24px] border p-6 md:p-8" style={{ borderColor: surfaceBorder, backgroundColor: visual.surface, boxShadow: surfaceShadow }}>
              <span className="text-[9px] font-black uppercase tracking-[.18em]" style={{ color: visual.accent }}>GUESTBOOK VELORA</span>
              <h2 className="mt-3 text-[36px] font-semibold" style={{ fontFamily: `${displayFont}, Georgia, serif`, color: visual.ink }}>{guestbook.title}</h2>
              <p className="mx-auto mt-3 max-w-[520px] text-[13px] leading-6" style={{ color: visual.muted }}>{guestbook.description}</p>
              <div className="mx-auto mt-6 grid max-w-[590px] items-center gap-5 text-left sm:grid-cols-[172px_minmax(0,1fr)]">
                <div className="mx-auto w-[172px] rounded-[20px] border bg-white p-3 shadow-sm" style={{ borderColor: surfaceBorder }}>
                  {guestbookUrl ? <VeloraQrCode value={guestbookUrl} className="h-auto w-full" /> : <div className="aspect-square animate-pulse rounded-[12px] bg-[#f1eee8]" />}
                  <span className="mt-2 block text-center text-[7px] font-black uppercase tracking-[.12em] text-[#7e756b]">Scanează pentru Guestbook</span>
                </div>
                <div>
                  <span className="inline-flex rounded-full border px-2.5 py-1 text-[8px] font-black tracking-[.08em]" style={{ borderColor: visual.border, color: visual.accent, backgroundColor: visual.paperAlt }}>
                    {guestbookStateCopy.badge}
                  </span>
                  <b className="mt-3 block text-[16px]" style={{ color: visual.ink }}>{guestbookStateCopy.title}</b>
                  <p className="mt-2 text-[12px] leading-5" style={{ color: visual.muted }}>{guestbookStateCopy.body}</p>
                  <a href={guestbookPath} className="mt-4 inline-flex min-h-11 items-center justify-center rounded-full px-5 text-[11px] font-extrabold transition hover:-translate-y-0.5" style={{ backgroundColor: themeCta, color: themeCtaText }}>{guestbookStateCopy.button}</a>
                </div>
              </div>
            </div>
          </section>
        )}

        {extraSections
          .filter((section) => section.enabled)
          .map((section) => {
            const settings = section.settings || {};
            const colors = (settings.colors as string[] | undefined) || [
              "#d8c5b3",
              "#a58d76",
              "#6d756b",
              "#efe6d7",
            ];
            const videoEmbed = section.type === "video" ? normalizeVideoUrl(settings.url) : null;

            return (
              <section
                key={section.id}
                id={section.id}
                data-extra-section={section.type}
                data-animation={getSectionAnimation(document, section.id)}
                className={`section new-section relative overflow-hidden px-8 py-14 text-center ${sectionRadiusClass}`}
                style={{
                  order: sectionVisualOrder(section.id),
                  padding: sectionPadding,
                  backgroundColor: visual.paper,
                  color: visual.ink,
                  borderTop:
                    invitationFlow === "continuous" ? `1px solid ${visual.border}` : undefined,
                }}
              >
                <h2
                  className="text-[36px] font-semibold"
                  style={{ fontFamily: `${displayFont}, Georgia, serif`, color: visual.ink }}
                >
                  {section.title}
                </h2>
                <p className="mx-auto mt-3 max-w-[580px] text-[13px] leading-6" style={{ color: visual.muted }}>
                  {section.body}
                </p>

                {section.type === "countdown" && (
                  <div className="mx-auto mt-6 flex max-w-[520px] flex-wrap justify-center gap-2.5">
                    {countdownParts.map(([value, label]) => (
                      <div
                        key={label}
                        className="min-w-[76px] border bg-white px-4 py-3"
                        style={{
                          borderColor: surfaceBorder,
                          borderRadius: cardRadius,
                          boxShadow: surfaceShadow,
                        }}
                      >
                        <b className="block text-[23px]">{value}</b>
                        <span className="mt-1 block text-[9px] font-black tracking-[0.12em]" style={{ color: visual.muted }}>
                          {label}
                        </span>
                      </div>
                    ))}
                  </div>
                )}

                {section.type === "dresscode" && (
                  <div className="mt-6 flex justify-center gap-3">
                    {colors.map((color, index) => (
                      <span
                        key={`${color}-${index}`}
                        className="h-11 w-11 rounded-full border-2 border-white shadow-[0_0_0_1px_rgba(60,50,40,.18)]"
                        style={{ backgroundColor: color }}
                      />
                    ))}
                  </div>
                )}

                {section.type === "accommodation" && (
                  <div
                    className="mx-auto mt-6 max-w-[520px] border bg-white p-5 text-left"
                    style={{ borderColor: surfaceBorder, borderRadius: cardRadius, boxShadow: surfaceShadow }}
                  >
                    <b className="block text-[15px]">{String(settings.hotel || "Hotel / Pensiune")}</b>
                    <span className="mt-2 block text-[12px]" style={{ color: visual.muted }}>
                      {String(settings.note || "")}
                    </span>
                  </div>
                )}

                {section.type === "transport" && (
                  <div className="mx-auto mt-6 grid max-w-[560px] gap-2.5 text-left">
                    {[
                      [settings.outbound, settings.outboundNote],
                      [settings.return, settings.returnNote],
                    ].map(([title, note], index) => (
                      <div
                        key={index}
                        className="border bg-white px-4 py-3"
                        style={{ borderColor: surfaceBorder, borderRadius: cardRadius, boxShadow: surfaceShadow }}
                      >
                        <b className="block text-[14px]">{String(title || "")}</b>
                        <span className="mt-1 block text-[11px]" style={{ color: visual.muted }}>
                          {String(note || "")}
                        </span>
                      </div>
                    ))}
                  </div>
                )}

                {section.type === "faq" && (
                  <div className="mx-auto mt-6 grid max-w-[560px] gap-2.5 text-left">
                    {[
                      [settings.q1, settings.a1],
                      [settings.q2, settings.a2],
                    ].map(([question, answer], index) => (
                      <div
                        key={index}
                        className="border bg-white px-4 py-3"
                        style={{ borderColor: surfaceBorder, borderRadius: cardRadius, boxShadow: surfaceShadow }}
                      >
                        <b className="text-[14px]">{String(question || "Întrebare")}</b>
                        <span className="mt-1 block text-[11px] leading-5" style={{ color: visual.muted }}>
                          {String(answer || "")}
                        </span>
                      </div>
                    ))}
                  </div>
                )}

                {section.type === "video" && (
                  <div
                    className="mx-auto mt-6 max-w-[700px] overflow-hidden"
                    style={{ borderRadius: cardRadius, background: visual.paperAlt, color: visual.ink, border: `1px solid ${surfaceBorder}` }}
                  >
                    {videoSource(settings.url)?.kind==="video"?<video controls preload="metadata" src={videoSource(settings.url)!.url} className="aspect-video w-full"/>:videoEmbed ? (
                      <iframe
                        src={videoEmbed}
                        title={section.title || "Video"}
                        className="aspect-video w-full border-0"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                      />
                    ) : (
                      <div className="grid aspect-video place-items-center px-6 text-center" style={{ color: visual.muted }}>
                        Filmul vostru va apărea aici după adăugarea unui link video.
                      </div>
                    )}
                  </div>
                )}

                {section.type === "quote" && (
                  <blockquote
                    className="mx-auto mt-7 max-w-[620px] text-[30px] font-semibold leading-[1.2]"
                    style={{ fontFamily: `${displayFont}, Georgia, serif` }}
                  >
                    “{String(settings.quote || "Iubirea nu va pieri niciodată.")}”
                    <cite
                      className="mt-4 block text-[12px] not-italic"
                      style={{ color: visual.muted, fontFamily: `${bodyFont}, Arial, sans-serif` }}
                    >
                      {String(settings.author || "")}
                    </cite>
                  </blockquote>
                )}

                {section.type === "contacts" && (
                  <div className="mx-auto mt-6 grid max-w-[580px] gap-3 min-[560px]:grid-cols-2">
                    {[
                      [settings.name1, settings.phone1],
                      [settings.name2, settings.phone2],
                    ].map(([name, phone], index) => {
                      const phoneValue = String(phone || "").trim();
                      return (
                        <a
                          key={index}
                          href={phoneValue ? `tel:${phoneValue.replace(/\s+/g, "")}` : undefined}
                          className="border bg-white p-4 no-underline"
                          style={{
                            borderColor: surfaceBorder,
                            borderRadius: cardRadius,
                            boxShadow: surfaceShadow,
                            color: visual.ink,
                          }}
                        >
                          <b className="block text-[14px]">{String(name || "Persoană de contact")}</b>
                          <span className="mt-1 block text-[12px]" style={{ color: visual.muted }}>
                            {phoneValue}
                          </span>
                        </a>
                      );
                    })}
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
              borderColor: visual.border,
              backgroundColor: themeLinked ? (isNoir ? "#101110" : "#171717") : themeContrast,
              color: themeLinked ? (isNoir ? visual.muted : "#bdb6ac") : themeContrastText,
            }}
          >
            <span className="text-[10px] uppercase tracking-[0.1em]">Creat cu</span>
            <span
              className="ml-2 text-[20px] font-semibold"
              style={{ fontFamily: `${displayFont}, Georgia, serif`, color: isNoir ? visual.ink : "#ffffff" }}
            >
              VELORA<span style={{ color: visual.accent }}>.</span>
            </span>
          </footer>
        )}
      </div>

      {previewMode?<PublicRsvpFlow open={rsvpFlowOpen} onClose={()=>setRsvpFlowOpen(false)} slug="" previewMode accent={themeCta} accentText={themeCtaText} displayFont={displayFont} bodyFont={bodyFont} cardRadius={cardRadius} buttonRadius={buttonRadius}/>:portalReady && slug
        ? createPortal(
            <PublicRsvpFlow
              open={rsvpFlowOpen}
              onClose={() => setRsvpFlowOpen(false)}
              slug={slug}
              accent={themeCta}
              accentText={themeCtaText}
              displayFont={displayFont}
              bodyFont={bodyFont}
              cardRadius={cardRadius}
              buttonRadius={buttonRadius}
            />,
            window.document.body
          )
        : null}

      {lightboxIndex !== null && publicGallerySources[lightboxIndex] && (
        <div className="fixed inset-0 z-[999] flex items-center justify-center bg-black/85 p-3 backdrop-blur-sm" role="dialog" aria-modal="true" aria-label="Fotografie galerie" onClick={() => setLightboxIndex(null)}>
          <button type="button" aria-label="Închide" className="absolute right-4 top-4 grid h-11 w-11 place-items-center rounded-full border border-white/25 bg-black/25 text-2xl text-white" onClick={() => setLightboxIndex(null)}>×</button>
          <button type="button" aria-label="Anterior" className="absolute left-3 top-1/2 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-xl text-black" onClick={(event) => { event.stopPropagation(); setLightboxIndex((current) => current === null ? 0 : (current - 1 + publicGallerySources.length) % publicGallerySources.length); }}>←</button>
          <img src={publicGallerySources[lightboxIndex]} alt={`Galerie ${lightboxIndex + 1}`} className="max-h-[90dvh] max-w-[92vw] rounded-[18px] object-contain shadow-2xl" onClick={(event) => event.stopPropagation()} />
          <button type="button" aria-label="Următor" className="absolute right-3 top-1/2 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-xl text-black" onClick={(event) => { event.stopPropagation(); setLightboxIndex((current) => current === null ? 0 : (current + 1) % publicGallerySources.length); }}>→</button>
        </div>
      )}
    </>
  );
}
