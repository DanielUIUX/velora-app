import {collectionIdentity} from "@/lib/velora/collection-identity";
import type { CSSProperties, ReactNode } from "react";

export type GuestbookTemplateKey = "basic" | "sage" | "flora" | "epoque" | "noir";
export type GuestbookThemeId = "basic-photo" | "sage" | "garden" | "pearl" | "noir";

export type GuestbookHeroStyle = {
  type?: string;
  overlay?: string;
  opacity?: number;
  fit?: string;
  position?: string;
  gradient_1?: string;
  gradient_2?: string;
  angle?: string;
};

export type GuestbookThemeStyle = {
  story_collection?: string;
  accent?: string;
  background?: string;
  altBackground?: string;
  surface?: string;
  text?: string;
  muted?: string;
  border?: string;
  headingFont?: string;
  bodyFont?: string;
  themeLinked?: boolean;
  flowerVariant?: string;
  sageVariant?: string;
  pearlVariant?: string;
  noirVariant?: string;
  decor?: string;
};

export type GuestbookTheme = {
  collectionKey?: string;
  templateKey: GuestbookTemplateKey;
  themeId: GuestbookThemeId;
  variant: string;
  label: string;
  variantLabel: string;
  subtitle: string;
  displayFont: string;
  bodyFont: string;
  paper: string;
  paperAlt: string;
  surface: string;
  ink: string;
  muted: string;
  border: string;
  accent: string;
  coverText: string;
  coverBackground: string;
  coverBackgroundSize: string;
  coverBackgroundPosition: string;
  decorTopLeft: string | null;
  decorBottomRight: string | null;
  decorMode: "none" | "same-rotated" | "separate";
};

type ThemeCssProperties = CSSProperties & Record<`--${string}`, string | number>;

const TEMPLATE_ALIASES: Record<string, GuestbookTemplateKey> = {
  basic: "basic",
  "basic-photo": "basic",
  sage: "sage",
  flora: "flora",
  rose: "flora",
  garden: "flora",
  epoque: "epoque",
  pearl: "epoque",
  noir: "noir",
};

function text(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

export function normalizeGuestbookTemplateKey(value: unknown): GuestbookTemplateKey {
  const raw = text(value).toLowerCase();
  if (TEMPLATE_ALIASES[raw]) return TEMPLATE_ALIASES[raw];
  if (raw.includes("noir")) return "noir";
  if (raw.includes("pearl") || raw.includes("epoque")) return "epoque";
  if (raw.includes("sage")) return "sage";
  if (raw.includes("rose") || raw.includes("garden") || raw.includes("flora")) return "flora";
  return "basic";
}

export function getGuestbookThemeId(templateKey: GuestbookTemplateKey): GuestbookThemeId {
  if (templateKey === "flora") return "garden";
  if (templateKey === "epoque") return "pearl";
  if (templateKey === "sage") return "sage";
  if (templateKey === "noir") return "noir";
  return "basic-photo";
}

export function defaultGuestbookVariant(templateKey: GuestbookTemplateKey) {
  if (templateKey === "sage") return "eucalyptus";
  if (templateKey === "flora") return "peony";
  if (templateKey === "epoque") return "ivory";
  if (templateKey === "noir") return "olive";
  return "";
}

export function normalizeGuestbookVariant(templateKey: GuestbookTemplateKey, value: unknown) {
  const raw = text(value).toLowerCase();
  if (templateKey === "sage") return ["eucalyptus", "olive", "mix"].includes(raw) ? raw : "eucalyptus";
  if (templateKey === "flora") return ["peony", "rose", "mix"].includes(raw) ? raw : "peony";
  if (templateKey === "epoque") return ["ivory", "olive", "eucalyptus"].includes(raw) ? raw : "ivory";
  if (templateKey === "noir") {
    // Latest V54 builder migrated the old ivory default to olive.
    if (raw === "eucalyptus") return "eucalyptus";
    if (raw === "ivory") return "olive";
    return "olive";
  }
  return "";
}

export function getGuestbookVariantFromStyle(templateKey: GuestbookTemplateKey, style: unknown) {
  const record = isRecord(style) ? style : {};
  const field = templateKey === "flora"
    ? "flowerVariant"
    : templateKey === "sage"
      ? "sageVariant"
      : templateKey === "epoque"
        ? "pearlVariant"
        : templateKey === "noir"
          ? "noirVariant"
          : "";
  return normalizeGuestbookVariant(templateKey, field ? record[field] : "");
}

export function extractGuestbookThemeDocument(documentValue: unknown, fallbackKey: unknown = "basic") {
  const document = isRecord(documentValue) ? documentValue : {};
  const template = isRecord(document.template) ? document.template : {};
  const templateKey = normalizeGuestbookTemplateKey(template.key || template.theme || fallbackKey);
  const style = isRecord(template.style) ? (template.style as GuestbookThemeStyle) : {};
  const variant = getGuestbookVariantFromStyle(templateKey, style);
  return { templateKey, style, variant };
}

export function extractBasicHeroReference(documentValue: unknown) {
  if (!isRecord(documentValue)) return null;
  const hero = isRecord(documentValue.hero) ? documentValue.hero : {};
  const background = isRecord(hero.background) ? hero.background : {};
  if (text(background.type).toLowerCase() !== "image") return null;
  return text(background.image) || null;
}

export function extractBasicHeroStyle(documentValue: unknown): GuestbookHeroStyle {
  if (!isRecord(documentValue)) return {};
  const hero = isRecord(documentValue.hero) ? documentValue.hero : {};
  const background = isRecord(hero.background) ? hero.background : {};
  return {
    type: text(background.type) || "gradient",
    overlay: text(background.overlay) || "#171717",
    opacity: typeof background.opacity === "number" ? background.opacity : Number(background.opacity ?? 0.45),
    fit: text(background.fit) || "cover",
    position: text(background.position) || "center center",
    gradient_1: text(background.gradient_1) || "#9c8366",
    gradient_2: text(background.gradient_2) || "#4f4337",
    angle: text(background.angle) || "135deg",
  };
}

export function mediaAssetIdFromVeloraRef(value: string | null | undefined) {
  if (!value) return null;
  const prefix = "velora-media:";
  if (!value.startsWith(prefix)) return null;
  return value.slice(prefix.length) || null;
}

function variantName(templateKey: GuestbookTemplateKey, variant: string) {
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

function themeBase(templateKey: GuestbookTemplateKey, variant: string): GuestbookTheme {
  if (templateKey === "sage") {
    const art = `/velora/templates/sage/${variant}.webp`;
    const palettes = {
      eucalyptus: {
        paper: "#fbfcf7", paperAlt: "#f1f5ee", surface: "#ffffff", ink: "#405346", muted: "#6f7c71", border: "#d7dfd4", accent: "#81947a",
        heroBackground: "radial-gradient(ellipse at center, rgba(251,252,247,.98) 0%, rgba(251,252,247,.9) 36%, rgba(223,232,219,.72) 72%, rgba(189,204,184,.8) 100%)",
      },
      olive: {
        paper: "#fcfbf6", paperAlt: "#f5f2e7", surface: "#ffffff", ink: "#505841", muted: "#79745f", border: "#ddd7c5", accent: "#9a8a63",
        heroBackground: "radial-gradient(ellipse at center, rgba(252,251,246,.98) 0%, rgba(252,251,246,.9) 36%, rgba(232,226,207,.72) 72%, rgba(201,191,159,.8) 100%)",
      },
      mix: {
        paper: "#fbfaf5", paperAlt: "#f2f3e9", surface: "#ffffff", ink: "#465349", muted: "#747466", border: "#d8dccd", accent: "#8d9272",
        heroBackground: "radial-gradient(ellipse at center, rgba(251,250,245,.98) 0%, rgba(251,250,245,.9) 36%, rgba(226,227,211,.72) 72%, rgba(190,196,165,.8) 100%)",
      },
    } as const;
    const palette = palettes[variant as keyof typeof palettes] || palettes.eucalyptus;
    return {
      templateKey, themeId: "sage", variant, label: "Velora Sage Atelier", variantLabel: variantName(templateKey, variant),
      subtitle: "decor, paletă și tipografie sincronizate 1:1 din Invitation Builder",
      displayFont: "Libre Baskerville", bodyFont: "Source Sans 3",
      paper: palette.paper, paperAlt: palette.paperAlt, surface: palette.surface, ink: palette.ink, muted: palette.muted, border: palette.border, accent: palette.accent,
      coverText: palette.ink, coverBackground: palette.heroBackground, coverBackgroundSize: "cover", coverBackgroundPosition: "center center",
      decorTopLeft: art, decorBottomRight: art, decorMode: "same-rotated",
    };
  }

  if (templateKey === "flora") {
    const art = `/velora/templates/rose/${variant}.webp`;
    const palettes = {
      peony: { paper:"#fffaf7", paperAlt:"#fbf1ed", surface:"#fffdfc", ink:"#734c4d", muted:"#8f706d", border:"#ead6d2", accent:"#c98c91" },
      rose: { paper:"#fff9f7", paperAlt:"#f8ecea", surface:"#fffdfc", ink:"#683d44", muted:"#8a6268", border:"#e5c8ca", accent:"#bf7b83" },
      mix: { paper:"#fffaf7", paperAlt:"#f7eee9", surface:"#fffdfb", ink:"#6d4945", muted:"#8d6d68", border:"#e7d4cc", accent:"#c08986" },
    } as const;
    const palette = palettes[variant as keyof typeof palettes] || palettes.peony;
    return {
      templateKey, themeId:"garden", variant, label:"Velora Rose Garden", variantLabel:variantName(templateKey, variant),
      subtitle:"Hero floral, paletă și tipografie sincronizate 1:1 din Invitation Builder",
      displayFont:"Cormorant Garamond", bodyFont:"Inter",
      paper:palette.paper, paperAlt:palette.paperAlt, surface:palette.surface, ink:palette.ink, muted:palette.muted, border:palette.border, accent:palette.accent,
      coverText:palette.ink,
      // V54 Builder rule: Rose Garden uses the selected raster artwork as the complete Hero background.
      coverBackground:`linear-gradient(rgba(255,250,247,.04), rgba(255,250,247,.04)),url("${art}")`,
      coverBackgroundSize:"100% 100%", coverBackgroundPosition:"center center",
      decorTopLeft:null, decorBottomRight:null, decorMode:"none",
    };
  }

  if (templateKey === "epoque") {
    const tl = `/velora/templates/pearl/${variant}-tl.webp`;
    const palettes = {
      ivory: { paper:"#faf8f3", paperAlt:"#f3f3f0", surface:"#ffffff", ink:"#4c6079", muted:"#738094", border:"#d6d4cf", accent:"#8499b2", heroBackground:"radial-gradient(ellipse at center, rgba(255,255,255,.995) 0%, rgba(255,255,255,.965) 31%, rgba(238,241,245,.8) 58%, rgba(211,220,231,.72) 100%)" },
      olive: { paper:"#faf8f4", paperAlt:"#f4f3ef", surface:"#ffffff", ink:"#4f6480", muted:"#73839a", border:"#d8d5cf", accent:"#7c90ab", heroBackground:"radial-gradient(ellipse at center, rgba(255,255,255,.995) 0%, rgba(255,255,255,.96) 31%, rgba(235,239,244,.8) 58%, rgba(196,209,224,.72) 100%)" },
      eucalyptus: { paper:"#fafaf6", paperAlt:"#f1f4f3", surface:"#ffffff", ink:"#516574", muted:"#768694", border:"#d5d8d7", accent:"#8799a6", heroBackground:"radial-gradient(ellipse at center, rgba(255,255,255,.995) 0%, rgba(255,255,255,.96) 31%, rgba(234,240,240,.8) 58%, rgba(197,212,215,.72) 100%)" },
    } as const;
    const palette = palettes[variant as keyof typeof palettes] || palettes.ivory;
    return {
      templateKey, themeId:"pearl", variant, label:"Velora Pearl Editorial", variantLabel:variantName(templateKey, variant),
      subtitle:"ornamente, paper effect și tipografie sincronizate 1:1 din Invitation Builder",
      displayFont:"Playfair Display", bodyFont:"Source Sans 3",
      paper:palette.paper, paperAlt:palette.paperAlt, surface:palette.surface, ink:palette.ink, muted:palette.muted, border:palette.border, accent:palette.accent,
      coverText:palette.ink, coverBackground:palette.heroBackground, coverBackgroundSize:"cover", coverBackgroundPosition:"center center",
      // Current V54 renderer uses the clean top-left Pearl cluster in both corners; the second is rotated.
      decorTopLeft:tl, decorBottomRight:tl, decorMode:"same-rotated",
    };
  }

  if (templateKey === "noir") {
    const normalized = variant === "eucalyptus" ? "eucalyptus" : "olive";
    const art = `/velora/templates/noir/${normalized}-flower.webp`;
    const palettes = {
      olive: { paper:"#171917", paperAlt:"#1b1d1a", surface:"#181A18", ink:"#F2EBDD", muted:"#C0B9A9", border:"#4f4935", accent:"#B9A56F", heroBackground:"radial-gradient(ellipse at center, #25251f 0%, #191b18 50%, #101210 100%)" },
      eucalyptus: { paper:"#171918", paperAlt:"#1b1d1c", surface:"#171918", ink:"#F0ECE2", muted:"#BBB8AC", border:"#434941", accent:"#AFA575", heroBackground:"radial-gradient(ellipse at center, #232722 0%, #181b19 50%, #101210 100%)" },
    } as const;
    const palette = palettes[normalized];
    return {
      templateKey, themeId:"noir", variant:normalized, label:"Velora Noir Héritage", variantLabel:variantName(templateKey, normalized),
      subtitle:"suprafață dark, florile raster și tipografia Cinzel sincronizate 1:1 din Invitation Builder",
      displayFont:"Cinzel", bodyFont:"Manrope",
      paper:palette.paper, paperAlt:palette.paperAlt, surface:palette.surface, ink:palette.ink, muted:palette.muted, border:palette.border, accent:palette.accent,
      coverText:palette.ink, coverBackground:palette.heroBackground, coverBackgroundSize:"cover", coverBackgroundPosition:"center center",
      decorTopLeft:art, decorBottomRight:art, decorMode:"same-rotated",
    };
  }

  return {
    templateKey:"basic", themeId:"basic-photo", variant:"", label:"VELORA Basic", variantLabel:"Fundal Hero",
    subtitle:"fotografia / gradientul Hero publicat din Invitation Builder",
    displayFont:"Cormorant Garamond", bodyFont:"Inter",
    paper:"#fffdf9", paperAlt:"#f7f3ed", surface:"#ffffff", ink:"#171717", muted:"#6f6962", border:"#e4ddd4", accent:"#b99b67",
    coverText:"#ffffff", coverBackground:"linear-gradient(135deg,#9c8366,#4f4337)", coverBackgroundSize:"cover", coverBackgroundPosition:"center center",
    decorTopLeft:null, decorBottomRight:null, decorMode:"none",
  };
}

function hexToRgba(hex: string, alpha: number) {
  const normalized = hex.replace("#", "").trim();
  if (!/^[0-9a-f]{6}$/i.test(normalized)) return `rgba(23,23,23,${alpha})`;
  const r = parseInt(normalized.slice(0,2),16);
  const g = parseInt(normalized.slice(2,4),16);
  const b = parseInt(normalized.slice(4,6),16);
  return `rgba(${r},${g},${b},${alpha})`;
}

export function createGuestbookTheme(
  templateKeyValue: unknown,
  variantValue: unknown,
  styleValue?: unknown,
  heroImage?: string | null,
  heroStyleValue?: GuestbookHeroStyle | null
): GuestbookTheme {
  const templateKey = normalizeGuestbookTemplateKey(templateKeyValue);
  const style = isRecord(styleValue) ? (styleValue as GuestbookThemeStyle) : {};
  const variant = normalizeGuestbookVariant(templateKey, variantValue || getGuestbookVariantFromStyle(templateKey, style));
  const identity=collectionIdentity({template:{style}});
  if(identity){const base=themeBase(templateKey,"");return{...base,collectionKey:identity.key,variantLabel:`Coperta ${identity.label}`,label:`VELORA ${identity.label}`,subtitle:`Guestbook ${identity.label}`,displayFont:identity.displayFont,bodyFont:identity.bodyFont,paper:identity.paper,paperAlt:identity.paper,surface:identity.paper,ink:identity.ink,muted:identity.ink,border:identity.accent,accent:identity.accent,coverText:identity.ink,coverBackground:`url("${identity.cover}")`,coverBackgroundSize:"cover",coverBackgroundPosition:"center center",decorTopLeft:null,decorBottomRight:null,decorMode:"none"};}

  const base = themeBase(templateKey, variant);

  const linked = style.themeLinked !== false;
  const theme = { ...base };
  if (!linked) {
    theme.paper = text(style.background) || theme.paper;
    theme.paperAlt = text(style.altBackground) || theme.paperAlt;
    theme.surface = text(style.surface) || theme.surface;
    theme.ink = text(style.text) || theme.ink;
    theme.muted = text(style.muted) || theme.muted;
    theme.border = text(style.border) || theme.border;
    theme.accent = text(style.accent) || theme.accent;
    theme.displayFont = text(style.headingFont) || theme.displayFont;
    theme.bodyFont = text(style.bodyFont) || theme.bodyFont;
  } else if (text(style.accent)) {
    theme.accent = text(style.accent);
  }

  const decorMode = text(style.decor).toLowerCase();
  if (decorMode === "none" && templateKey !== "flora") {
    theme.decorTopLeft = null;
    theme.decorBottomRight = null;
  }

  if (templateKey === "basic") {
    const heroStyle = heroStyleValue || {};
    const type = text(heroStyle.type).toLowerCase() || (heroImage ? "image" : "gradient");
    const overlay = text(heroStyle.overlay) || "#171717";
    const rawOpacity = Number(heroStyle.opacity ?? 0.45);
    const opacity = Number.isFinite(rawOpacity) ? Math.min(1, Math.max(0, rawOpacity)) : 0.45;
    theme.coverBackgroundPosition = text(heroStyle.position) || "center center";
    theme.coverBackgroundSize = text(heroStyle.fit).toLowerCase() === "contain" ? "contain" : "cover";

    if (type === "image" && heroImage) {
      const safe = heroImage.replaceAll('"', "%22");
      const shade = hexToRgba(overlay, opacity);
      theme.coverBackground = `linear-gradient(${shade},${shade}),url("${safe}")`;
    } else if (type === "color") {
      theme.coverBackground = overlay;
    } else {
      const g1 = text(heroStyle.gradient_1) || "#9c8366";
      const g2 = text(heroStyle.gradient_2) || "#4f4337";
      const angle = text(heroStyle.angle) || "135deg";
      const overlayAlpha = Math.min(0.35, opacity * 0.45);
      const shade = hexToRgba(overlay, overlayAlpha);
      theme.coverBackground = `linear-gradient(${shade},${shade}),linear-gradient(${angle},${g1},${g2})`;
    }
    theme.coverText = "#ffffff";
  }
  return theme;
}

export function guestbookThemeVars(theme: GuestbookTheme): ThemeCssProperties {
  return {
    "--gb-v54-paper": theme.paper,
    "--gb-v54-paper-alt": theme.paperAlt,
    "--gb-v54-surface": theme.surface,
    "--gb-v54-ink": theme.ink,
    "--gb-v54-muted": theme.muted,
    "--gb-v54-border": theme.border,
    "--gb-v54-accent": theme.accent,
    "--gb-v54-cover-text": theme.coverText,
    "--gb-v54-cover-bg": theme.coverBackground,
    "--gb-v54-cover-size": theme.coverBackgroundSize,
    "--gb-v54-cover-position": theme.coverBackgroundPosition,
    "--gb-v54-display": `"${theme.displayFont}", Georgia, serif`,
    "--gb-v54-body": `"${theme.bodyFont}", Inter, sans-serif`,
    "--gb-v54-decor-tl": theme.decorTopLeft ? `url("${theme.decorTopLeft}")` : "none",
    "--gb-v54-decor-br": theme.decorBottomRight ? `url("${theme.decorBottomRight}")` : "none",
  };
}

export function splitCoupleName(value: string) {
  const parts = value.split(/\s*&\s*/).map((part) => part.trim()).filter(Boolean);
  return { first: parts[0] || value, second: parts[1] || "" };
}

export function GuestbookDecor() {
  return (
    <>
      <span className="gb-v54-decor tl" aria-hidden="true" />
      <span className="gb-v54-decor br" aria-hidden="true" />
    </>
  );
}

export function GuestbookCoverContent({
  coupleName,
  dateCity,
  compact = false,
}: {
  coupleName: string;
  dateCity: string;
  compact?: boolean;
}) {
  const names = splitCoupleName(coupleName);
  return (
    <div className={`gb-v54-cover-inner ${compact ? "compact" : ""}`}>
      <div className="gb-v54-cover-ornament">✦ ─── ◇ ─── ✦</div>
      <span className="gb-v54-cover-date">{dateCity}</span>
      <h4 className="gb-v54-cover-names">
        <span>{names.first}</span>
        {names.second ? <><i>&amp;</i><span>{names.second}</span></> : null}
      </h4>
      <div className="gb-v54-cover-kicker">GUESTBOOK</div>
      {!compact ? <p>Mesaje, gânduri și amintiri<br />din ziua noastră.</p> : null}
      <div className="gb-v54-cover-mark">V</div>
    </div>
  );
}

export function GuestbookThemeSurface({
  theme,
  className = "",
  style,
  children,
}: {
  theme: GuestbookTheme;
  className?: string;
  style?: CSSProperties;
  children: ReactNode;
}) {
  return (
    <div
      className={`gb-v54-theme theme-${theme.themeId} template-${theme.templateKey} variant-${theme.variant || "default"} ${className}`}
      style={{
        ...guestbookThemeVars(theme),
        ...style,
      }}
      data-collection={theme.collectionKey}
      data-guestbook-theme={theme.themeId}
      data-template-key={theme.templateKey}
      data-template-variant={theme.variant || "default"}
    >
      {children}
    </div>
  );
}
