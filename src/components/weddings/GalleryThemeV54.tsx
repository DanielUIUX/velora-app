import type { CSSProperties, ReactNode } from "react";

export type GalleryTemplateKey = "basic" | "sage" | "flora" | "epoque" | "noir";
export type GalleryThemeId = "basic" | "sage" | "garden" | "pearl" | "noir";

export type GalleryTheme = {
  templateKey: GalleryTemplateKey;
  themeId: GalleryThemeId;
  variant: string;
  label: string;
  variantLabel: string;
  displayFont: string;
  bodyFont: string;
  paper: string;
  paperAlt: string;
  surface: string;
  ink: string;
  muted: string;
  border: string;
  accent: string;
  softAccent: string;
  coverOverlayTop: string;
  coverOverlayBottom: string;
  decorTopLeft: string | null;
  decorBottomRight: string | null;
  decorOpacity: number;
  decorMode: "none" | "same-rotated";
};

type ThemeVars = CSSProperties & Record<`--${string}`, string | number>;

function text(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}
function record(value: unknown): Record<string, unknown> {
  return value && typeof value === "object" && !Array.isArray(value) ? value as Record<string, unknown> : {};
}

const ALIASES: Record<string, GalleryTemplateKey> = {
  basic: "basic", "basic-photo": "basic",
  sage: "sage",
  flora: "flora", rose: "flora", garden: "flora",
  epoque: "epoque", pearl: "epoque",
  noir: "noir",
};

export function normalizeGalleryTemplateKey(value: unknown): GalleryTemplateKey {
  const raw = text(value).toLowerCase();
  if (ALIASES[raw]) return ALIASES[raw];
  if (raw.includes("noir")) return "noir";
  if (raw.includes("pearl") || raw.includes("epoque")) return "epoque";
  if (raw.includes("sage")) return "sage";
  if (raw.includes("rose") || raw.includes("garden") || raw.includes("flora")) return "flora";
  return "basic";
}

export function normalizeGalleryVariant(templateKey: GalleryTemplateKey, value: unknown) {
  const raw = text(value).toLowerCase();
  if (templateKey === "sage") return ["eucalyptus", "olive", "mix"].includes(raw) ? raw : "eucalyptus";
  if (templateKey === "flora") return ["peony", "rose", "mix"].includes(raw) ? raw : "peony";
  if (templateKey === "epoque") return ["ivory", "olive", "eucalyptus"].includes(raw) ? raw : "ivory";
  if (templateKey === "noir") return raw === "eucalyptus" ? "eucalyptus" : "olive";
  return "";
}

export function galleryVariantFromStyle(templateKey: GalleryTemplateKey, styleValue: unknown) {
  const style = record(styleValue);
  const key = templateKey === "sage" ? "sageVariant"
    : templateKey === "flora" ? "flowerVariant"
      : templateKey === "epoque" ? "pearlVariant"
        : templateKey === "noir" ? "noirVariant" : "";
  return normalizeGalleryVariant(templateKey, key ? style[key] : "");
}

export function extractGalleryThemeDocument(documentValue: unknown, fallbackKey: unknown = "basic") {
  const doc = record(documentValue);
  const template = record(doc.template);
  const templateKey = normalizeGalleryTemplateKey(template.key || template.theme || fallbackKey);
  const style = record(template.style);
  const variant = galleryVariantFromStyle(templateKey, style);
  return { templateKey, style, variant };
}

function variantLabel(templateKey: GalleryTemplateKey, variant: string) {
  const labels: Record<string, string> = {
    "sage:eucalyptus": "Eucalyptus Bloom",
    "sage:olive": "Olive Ivory",
    "sage:mix": "Botanical Mix",
    "flora:peony": "Bujori roz",
    "flora:rose": "Trandafiri blush",
    "flora:mix": "Mix premium",
    "epoque:ivory": "Pearl Blue",
    "epoque:olive": "Blue Romance",
    "epoque:eucalyptus": "Powder Botanical",
    "noir:olive": "Noir Olive",
    "noir:eucalyptus": "Noir Eucalyptus",
  };
  return labels[`${templateKey}:${variant}`] || "Original";
}

export function createGalleryTheme(templateKeyValue: unknown, variantValue: unknown, styleValue?: unknown): GalleryTheme {
  const templateKey = normalizeGalleryTemplateKey(templateKeyValue);
  const variant = normalizeGalleryVariant(templateKey, variantValue || galleryVariantFromStyle(templateKey, styleValue));

  // IMPORTANT: canonical V54 theme values win over stale cross-template fields that may remain in template.style.
  // This prevents a Noir invitation from inheriting old Rose/Basic colors just because those values still exist in JSON.
  if (templateKey === "sage") {
    const palettes = {
      eucalyptus: ["#fbfcf7", "#f1f5ee", "#ffffff", "#405346", "#6f7c71", "#d7dfd4", "#81947a", "#edf3ea"],
      olive: ["#fcfbf6", "#f5f2e7", "#ffffff", "#505841", "#79745f", "#ddd7c5", "#9a8a63", "#f2eddf"],
      mix: ["#fbfaf5", "#f2f3e9", "#ffffff", "#465349", "#747466", "#d8dccd", "#8d9272", "#eef0e3"],
    } as const;
    const p = palettes[variant as keyof typeof palettes] || palettes.eucalyptus;
    const art = `/velora/templates/sage/${variant}.webp`;
    return { templateKey, themeId:"sage", variant, label:"Sage Atelier", variantLabel:variantLabel(templateKey, variant), displayFont:"Libre Baskerville", bodyFont:"Source Sans 3", paper:p[0], paperAlt:p[1], surface:p[2], ink:p[3], muted:p[4], border:p[5], accent:p[6], softAccent:p[7], coverOverlayTop:"rgba(22,38,26,.03)", coverOverlayBottom:"rgba(26,43,29,.58)", decorTopLeft:art, decorBottomRight:art, decorOpacity:.48, decorMode:"same-rotated" };
  }
  if (templateKey === "flora") {
    const palettes = {
      peony: ["#fffaf7", "#fbf1ed", "#fffdfc", "#734c4d", "#8f706d", "#ead6d2", "#c98c91", "#f8e9e7"],
      rose: ["#fff9f7", "#f8ecea", "#fffdfc", "#683d44", "#8a6268", "#e5c8ca", "#bf7b83", "#f5e3e5"],
      mix: ["#fffaf7", "#f7eee9", "#fffdfb", "#6d4945", "#8d6d68", "#e7d4cc", "#c08986", "#f4e7e2"],
    } as const;
    const p = palettes[variant as keyof typeof palettes] || palettes.peony;
    const art = `/velora/templates/rose/${variant}.webp`;
    return { templateKey, themeId:"garden", variant, label:"Rose Garden", variantLabel:variantLabel(templateKey, variant), displayFont:"Cormorant Garamond", bodyFont:"Inter", paper:p[0], paperAlt:p[1], surface:p[2], ink:p[3], muted:p[4], border:p[5], accent:p[6], softAccent:p[7], coverOverlayTop:"rgba(55,27,37,.02)", coverOverlayBottom:"rgba(55,27,37,.54)", decorTopLeft:art, decorBottomRight:art, decorOpacity:.27, decorMode:"same-rotated" };
  }
  if (templateKey === "epoque") {
    const palettes = {
      ivory: ["#faf8f3", "#f3f3f0", "#ffffff", "#4c6079", "#738094", "#d6d4cf", "#8499b2", "#edf0f5"],
      olive: ["#faf8f4", "#f4f3ef", "#ffffff", "#4f6480", "#73839a", "#d8d5cf", "#7c90ab", "#ebeff4"],
      eucalyptus: ["#fafaf6", "#f1f4f3", "#ffffff", "#516574", "#768694", "#d5d8d7", "#8799a6", "#ebf0f0"],
    } as const;
    const p = palettes[variant as keyof typeof palettes] || palettes.ivory;
    const art = `/velora/templates/pearl/${variant}-tl.webp`;
    return { templateKey, themeId:"pearl", variant, label:"Pearl Editorial", variantLabel:variantLabel(templateKey, variant), displayFont:"Playfair Display", bodyFont:"Source Sans 3", paper:p[0], paperAlt:p[1], surface:p[2], ink:p[3], muted:p[4], border:p[5], accent:p[6], softAccent:p[7], coverOverlayTop:"rgba(24,34,50,.02)", coverOverlayBottom:"rgba(35,52,75,.56)", decorTopLeft:art, decorBottomRight:art, decorOpacity:.44, decorMode:"same-rotated" };
  }
  if (templateKey === "noir") {
    const v = variant === "eucalyptus" ? "eucalyptus" : "olive";
    const palettes = {
      olive: ["#151715", "#1b1d1a", "#1b1d1b", "#f2ebdd", "#c0b9a9", "#4f4935", "#b9a56f", "#27281f"],
      eucalyptus: ["#151716", "#1b1d1c", "#1a1c1b", "#f0ece2", "#bbb8ac", "#434941", "#afa575", "#252925"],
    } as const;
    const p = palettes[v];
    const art = `/velora/templates/noir/${v}-flower.webp`;
    return { templateKey, themeId:"noir", variant:v, label:"Noir Héritage", variantLabel:variantLabel(templateKey, v), displayFont:"Cinzel", bodyFont:"Manrope", paper:p[0], paperAlt:p[1], surface:p[2], ink:p[3], muted:p[4], border:p[5], accent:p[6], softAccent:p[7], coverOverlayTop:"rgba(3,5,4,.08)", coverOverlayBottom:"rgba(5,8,6,.72)", decorTopLeft:art, decorBottomRight:art, decorOpacity:.46, decorMode:"same-rotated" };
  }
  return { templateKey:"basic", themeId:"basic", variant:"", label:"Basic", variantLabel:"Original", displayFont:"Cormorant Garamond", bodyFont:"Inter", paper:"#faf9f7", paperAlt:"#f5f1eb", surface:"#ffffff", ink:"#191714", muted:"#7e756c", border:"#e7dfd6", accent:"#b99b67", softAccent:"#f2eadf", coverOverlayTop:"rgba(25,18,14,.02)", coverOverlayBottom:"rgba(25,18,14,.58)", decorTopLeft:null, decorBottomRight:null, decorOpacity:0, decorMode:"none" };
}

export function galleryThemeVars(theme: GalleryTheme): ThemeVars {
  return {
    "--vg-theme-paper": theme.paper,
    "--vg-theme-paper-alt": theme.paperAlt,
    "--vg-theme-surface": theme.surface,
    "--vg-theme-ink": theme.ink,
    "--vg-theme-muted": theme.muted,
    "--vg-theme-border": theme.border,
    "--vg-theme-accent": theme.accent,
    "--vg-theme-soft": theme.softAccent,
    "--vg-theme-display": `"${theme.displayFont}", Georgia, serif`,
    "--vg-theme-body": `"${theme.bodyFont}", Inter, sans-serif`,
    "--vg-theme-overlay-top": theme.coverOverlayTop,
    "--vg-theme-overlay-bottom": theme.coverOverlayBottom,
    "--vg-theme-decor-tl": theme.decorTopLeft ? `url("${theme.decorTopLeft}")` : "none",
    "--vg-theme-decor-br": theme.decorBottomRight ? `url("${theme.decorBottomRight}")` : "none",
    "--vg-theme-decor-opacity": theme.decorOpacity,
  };
}

export function GalleryThemeDecor() {
  return <><span className="vg-theme-decor tl" aria-hidden="true"/><span className="vg-theme-decor br" aria-hidden="true"/></>;
}

export function GalleryThemeSurface({ theme, className = "", children }: { theme: GalleryTheme; className?: string; children: ReactNode }) {
  return <div className={`vg-theme-surface theme-${theme.themeId} template-${theme.templateKey} variant-${theme.variant || "default"} ${className}`} style={galleryThemeVars(theme)} data-gallery-theme={theme.themeId} data-gallery-template={theme.templateKey} data-gallery-variant={theme.variant || "default"}>{children}</div>;
}
