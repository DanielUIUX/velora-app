"use client";

/*
 * VELORA STEP 5.2B — MAISON CINEMATIC OPENING REBUILD
 *
 * Reference principle:
 * - macro physical envelope
 * - seal is the only opening trigger
 * - NO visible invitation card inside the envelope
 * - NO second card flying over the envelope
 * - envelope scene dissolves into the invitation world
 *
 * Art direction and assets are original VELORA Maison.
 */

import {
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import { createPortal } from "react-dom";

import type {
  PublicInvitationRendererProps,
} from "@/components/invitations/ClassicInvitationRenderer";
import PublicRsvpFlow from "@/components/invitations/PublicRsvpFlow";
import VeloraQrCode from "@/components/invitations/VeloraQrCode";
import { MAISON_SIGNATURE_V2_CSS } from "@/lib/velora/maison-signature-v2";
import { resolveSignatureExperienceConfig } from "@/lib/velora/signature-experience";
import { createPublicInvitationMediaResolver } from "@/lib/velora/public-invitation-media";
import {
  getSignatureMusicTrack,
  resolvePlayableSignatureMusicTrack,
} from "@/lib/velora/signature-music";

type IntroPhase = "closed" | "revealing" | "done";

/* VELORA STEP 5.2E1 — SAFE BUILDER PREVIEW MODE */
type MaisonSignatureExperienceProps =
  PublicInvitationRendererProps & {
    builderMode?: boolean;
  };


type MaisonExtraSectionTier = "FREE" | "PREMIUM" | "PRO";
type MaisonExtraSectionType =
  | "countdown"
  | "dresscode"
  | "accommodation"
  | "transport"
  | "faq"
  | "video"
  | "quote"
  | "contacts";

type MaisonExtraSectionInstance = {
  id: string;
  type: MaisonExtraSectionType;
  tier: MaisonExtraSectionTier;
  title: string;
  body: string;
  enabled: boolean;
  settings: Record<string, unknown>;
};

type MaisonDocumentWithExtras =
  MaisonSignatureExperienceProps["document"] & {
    extra_sections?: MaisonExtraSectionInstance[];
    section_order?: string[];
  };

const MAISON_CORE_SECTION_IDS = [
  "story",
  "schedule",
  "gallery",
  "location",
  "rsvp",
  "guestbook",
] as const;

function getMaisonExtraSections(
  document: MaisonSignatureExperienceProps["document"]
) {
  return (document as MaisonDocumentWithExtras).extra_sections || [];
}

function getMaisonUnifiedSectionOrder(
  document: MaisonSignatureExperienceProps["document"]
) {
  const publicDocument = document as MaisonDocumentWithExtras;
  const coreOrder = Array.isArray(document.sections.order)
    ? document.sections.order.filter((id) =>
        MAISON_CORE_SECTION_IDS.includes(
          String(id) as (typeof MAISON_CORE_SECTION_IDS)[number]
        )
      )
    : [...MAISON_CORE_SECTION_IDS];

  const extraIds = getMaisonExtraSections(document).map(
    (section) => section.id
  );

  const allowed = new Set<string>([
    ...coreOrder,
    ...extraIds,
  ]);

  const stored = Array.isArray(publicDocument.section_order)
    ? publicDocument.section_order.filter(
        (id) =>
          typeof id === "string" &&
          allowed.has(id)
      )
    : [];

  const result = [...stored];

  [...coreOrder, ...extraIds].forEach((id) => {
    if (!result.includes(id)) result.push(id);
  });

  return result;
}

function getMaisonCountdownParts(eventDate?: string | null) {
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

function normalizeMaisonVideoUrl(value: unknown) {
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

function normalizeCoupleNames(names: string) {
  const clean = names.replace(/\s+/g, " ").trim();

  if (!clean) {
    return {
      full: "Mirii",
      first: "MIRII",
      second: "",
    };
  }

  const partners = clean
    .split(/\s*(?:&|și|si|\+)\s*/i)
    .map((part) => part.trim())
    .filter(Boolean)
    .slice(0, 2);

  if (partners.length >= 2) {
    return {
      full: `${partners[0]} & ${partners[1]}`,
      first: partners[0],
      second: partners[1],
    };
  }

  return {
    full: clean,
    first: clean,
    second: "",
  };
}

function getMonogram(names: string) {
  const parts = names
    .split(/\s*(?:&|și|si|\+)\s*/i)
    .map((part) => part.trim())
    .filter(Boolean)
    .slice(0, 2);

  if (parts.length >= 2) {
    return parts
      .map((part) => part.charAt(0))
      .join("")
      .toLocaleUpperCase("ro-RO");
  }

  const words = names
    .replace(/\s+/g, " ")
    .trim()
    .split(" ")
    .filter(Boolean);

  return (
    words
      .slice(0, 2)
      .map((part) => part.charAt(0))
      .join("")
      .toLocaleUpperCase("ro-RO") || "V"
  );
}

/* VELORA MAISON GUESTBOOK RUNTIME FORMATTER V1 — reused from Classic */
function formatMaisonGuestbookMoment(value: string | null | undefined) {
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

function safeMaisonHttpUrl(value?: string | null) {
  const candidate = value?.trim();

  if (!candidate) return "";

  try {
    const parsed = new URL(candidate);

    return parsed.protocol === "http:" ||
      parsed.protocol === "https:"
      ? parsed.toString()
      : "";
  } catch {
    return "";
  }
}

function formatDate(value?: string | null) {
  if (!value) return "DATA NUNȚII";

  const raw = value.trim();
  const parsed = new Date(
    /^\d{4}-\d{2}-\d{2}$/.test(raw)
      ? `${raw}T12:00:00`
      : raw
  );

  if (Number.isNaN(parsed.getTime())) {
    return raw.toLocaleUpperCase("ro-RO");
  }

  return new Intl.DateTimeFormat("ro-RO", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  })
    .format(parsed)
    .toLocaleUpperCase("ro-RO");
}

export default function MaisonSignatureExperience(
  props: MaisonSignatureExperienceProps
) {
  const {
    document,
    eventDate = null,
    slug = null,
    mediaAssets = [],
    forcedDevice = null,
    previewMode = false,
    builderMode = false,
  } = props;

  const experience =
    resolveSignatureExperienceConfig(
      document.template.style.experience
    );

  /*
   * VELORA STEP 5.2E3 — FINAL PREVIEW OPENING PARITY
   *
   * previewMode keeps public flows safe, but must NOT suppress
   * Maison's visual opening. Only Builder canvas skips it.
   */
  const directOpening =
    experience.opening === "direct";

  const startsOpen =
    builderMode || directOpening;

  const [introPhase, setIntroPhase] =
    useState<IntroPhase>(
      startsOpen ? "done" : "closed"
    );

  const [heroAwake, setHeroAwake] =
    useState(startsOpen);

  const timerRef = useRef<number[]>([]);
  const musicAudioRef =
    useRef<HTMLAudioElement | null>(null);

  const [musicPlaying, setMusicPlaying] =
    useState(false);
  const [musicBlocked, setMusicBlocked] =
    useState(false);

  const names = useMemo(
    () => normalizeCoupleNames(document.hero.names),
    [document.hero.names]
  );

  const monogram = useMemo(
    () => getMonogram(names.full),
    [names.full]
  );

  const weddingDate = useMemo(
    () => formatDate(eventDate),
    [eventDate]
  );

  const location =
    document.sections.location as
      typeof document.sections.location & {
        maps_url?: string;
      };

  const venueName =
    location.venue_name?.trim() ||
    "LOCAȚIA NUNȚII";
  const venueAddress =
    location.venue_address?.trim() || "";

  const maisonLocationQuery = [
    location.venue_name,
    location.venue_address,
  ]
    .filter(Boolean)
    .join(", ");

  const maisonCustomMapsUrl =
    safeMaisonHttpUrl(location.maps_url);

  const maisonMapsEmbedUrl =
    maisonCustomMapsUrl &&
    /google\.[^/]+\/maps\/embed/i.test(
      maisonCustomMapsUrl
    )
      ? maisonCustomMapsUrl
      : maisonLocationQuery
        ? `https://www.google.com/maps?q=${encodeURIComponent(
            maisonLocationQuery
          )}&output=embed`
        : "";

  const maisonMapsOpenUrl =
    maisonCustomMapsUrl ||
    (maisonLocationQuery
      ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
          maisonLocationQuery
        )}`
      : "");

  /*
   * VELORA STEP 5.2F1 — MAISON ANNOUNCEMENT + STORY
   *
   * Story remains backed by the canonical invitation document.
   * Builder, Final Preview and LIVE therefore share the same data.
   */
  const story = document.sections.story;
  const schedule = document.sections.schedule;
  const gallery = document.sections.gallery as typeof document.sections.gallery & {
    images?: string[];
    mode?: "grid" | "slider" | "masonry";
    ratio?: "original" | "square" | "portrait" | "landscape";
    lightbox?: boolean;
  };
  const rsvp = document.sections.rsvp;

  const guestbook = document.sections.guestbook;
  const guestbookRuntime = props.guestbookRuntime ?? null;


  const resolveMediaSource = useMemo(
    () => createPublicInvitationMediaResolver(mediaAssets),
    [mediaAssets]
  );

  const storyImage = useMemo(
    () => resolveMediaSource(story.image),
    [resolveMediaSource, story.image]
  );

  const galleryMediaRefs = useMemo(
    () =>
      Array.isArray(gallery.images)
        ? gallery.images.filter(
            (value): value is string =>
              typeof value === "string" && value.trim().length > 0
          )
        : [],
    [gallery.images]
  );

  const gallerySources = useMemo(
    () =>
      galleryMediaRefs
        .map(resolveMediaSource)
        .filter((value): value is string => Boolean(value)),
    [galleryMediaRefs, resolveMediaSource]
  );

  const galleryMode =
    gallery.mode || "grid";
  const galleryRatio =
    gallery.ratio || "portrait";
  const galleryGap =
    gallery.gap === "small"
      ? "small"
      : gallery.gap === "large"
        ? "large"
        : "medium";
  const galleryLayout = Math.max(
    2,
    Math.min(4, Number(gallery.layout) || 3)
  );

  const gallerySliderRef =
    useRef<HTMLDivElement | null>(null);
  const [galleryLightboxIndex, setGalleryLightboxIndex] =
    useState<number | null>(null);

  const [maisonRsvpFlowOpen, setMaisonRsvpFlowOpen] =
    useState(false);
  const [maisonPortalReady, setMaisonPortalReady] =
    useState(false);
  const [maisonGuestbookUrl, setMaisonGuestbookUrl] =
    useState("");

  useEffect(() => {
    setMaisonPortalReady(true);
  }, []);

  useEffect(() => {
    if (!slug) {
      setMaisonGuestbookUrl("");
      return;
    }

    setMaisonGuestbookUrl(
      `${window.location.origin}/e/${encodeURIComponent(
        slug
      )}/guestbook`
    );
  }, [slug]);

  function openMaisonRsvpFlow() {
    if (builderMode || !slug) return;
    setMaisonRsvpFlowOpen(true);
  }

  const maisonGuestbookAvailable =
    guestbookRuntime
      ? guestbookRuntime.ok !== false &&
        guestbookRuntime.available === true
      : true;

  const maisonGuestbookState =
    guestbookRuntime?.state || "before";

  const maisonGuestbookPath = slug
    ? `/e/${encodeURIComponent(slug)}/guestbook`
    : "#guestbook";

  const maisonGuestbookOpensLabel =
    formatMaisonGuestbookMoment(
      guestbookRuntime?.opensAt
    );

  const maisonGuestbookClosesLabel =
    formatMaisonGuestbookMoment(
      guestbookRuntime?.closesAt
    );

  const maisonGuestbookStateCopy =
    maisonGuestbookState === "live"
      ? {
          badge: "DESCHIS ACUM",
          title: "Guestbook-ul este deschis",
          body: maisonGuestbookClosesLabel
            ? `Poți lăsa un mesaj sau fotografii până la ${maisonGuestbookClosesLabel}.`
            : "Poți lăsa acum un mesaj sau fotografii pentru miri.",
          button: "Lasă o amintire →",
        }
      : maisonGuestbookState === "after"
        ? {
            badge: "AMINTIRI PĂSTRATE",
            title: "Mulțumim pentru amintiri",
            body:
              "Perioada de trimitere s-a încheiat. Guestbook-ul păstrează mesajele și fotografiile pentru miri.",
            button: "Vezi Guestbook-ul →",
          }
        : {
            badge: "SE DESCHIDE ÎN CURÂND",
            title: "Lasă-ne o amintire",
            body: maisonGuestbookOpensLabel
              ? `Guestbook-ul se deschide automat pe ${maisonGuestbookOpensLabel}. Păstrează acest QR — linkul rămâne același.`
              : "Guestbook-ul este pregătit și va deveni disponibil conform programării mirilor.",
            button: "Deschide Guestbook-ul →",
          };


  const configuredMusicTrack =
    getSignatureMusicTrack(
      experience.music.track
    );

  const playableMusicTrack =
    resolvePlayableSignatureMusicTrack(
      experience.music.track
    );

  const musicEnabled =
    !builderMode &&
    experience.music.enabled &&
    Boolean(configuredMusicTrack);

  const maisonExtraSections = useMemo(() => {
    const extras = getMaisonExtraSections(document).filter(
      (section) => section.enabled
    );

    const order = getMaisonUnifiedSectionOrder(document);

    return [...extras].sort((a, b) => {
      const aIndex = order.indexOf(a.id);
      const bIndex = order.indexOf(b.id);

      return (
        (aIndex === -1 ? Number.MAX_SAFE_INTEGER : aIndex) -
        (bIndex === -1 ? Number.MAX_SAFE_INTEGER : bIndex)
      );
    });
  }, [document]);

  const maisonCountdownParts =
    getMaisonCountdownParts(props.eventDate);

  const maisonThemeStyle =
    document.template.style as
      typeof document.template.style & {
        themeLinked?: boolean;
        branding?: boolean;
      };

  const maisonShowBranding =
    maisonThemeStyle.themeLinked !== false
      ? true
      : maisonThemeStyle.branding !== false;


  /* VELORA MAISON BUILDER PREVIEW PARITY V4
   *
   * Builder-ul nu mai comprimă layout-ul Maison după lățimea
   * coloanei editorului. Randăm aceeași geometrie logică folosită
   * de Final Preview:
   *   desktop = 1000px
   *   tablet  = 760px
   *   mobile  = 390px
   *
   * În Builder, viewport-ul logic este doar scalat vizual pentru
   * a încăpea în spațiul disponibil. Preview/LIVE nu sunt afectate.
   */
  const maisonBuilderViewportRef =
    useRef<HTMLElement | null>(null);

  const [
    maisonBuilderAvailableWidth,
    setMaisonBuilderAvailableWidth,
  ] = useState(0);

  const maisonBuilderLogicalWidth =
    forcedDevice === "mobile"
      ? 390
      : forcedDevice === "tablet"
        ? 760
        : 1000;

  useEffect(() => {
    if (!builderMode) {
      setMaisonBuilderAvailableWidth(0);
      return;
    }

    const root = maisonBuilderViewportRef.current;
    const host = root?.parentElement;

    if (!host) return;

    const updateWidth = () => {
      const nextWidth =
        host.getBoundingClientRect().width;

      setMaisonBuilderAvailableWidth(
        Math.max(0, Math.round(nextWidth))
      );
    };

    updateWidth();

    if (
      typeof ResizeObserver !== "undefined"
    ) {
      const observer =
        new ResizeObserver(updateWidth);

      observer.observe(host);

      return () => observer.disconnect();
    }

    window.addEventListener(
      "resize",
      updateWidth
    );

    return () => {
      window.removeEventListener(
        "resize",
        updateWidth
      );
    };
  }, [builderMode, forcedDevice]);

  const maisonBuilderScale =
    builderMode &&
    maisonBuilderAvailableWidth > 0
      ? Math.min(
          1,
          maisonBuilderAvailableWidth /
            maisonBuilderLogicalWidth
        )
      : 1;

  const maisonBuilderViewportStyle =
    builderMode
      ? {
          width: `${maisonBuilderLogicalWidth}px`,
          minWidth: `${maisonBuilderLogicalWidth}px`,
          maxWidth: "none",
          zoom: maisonBuilderScale,
        }
      : undefined;

  const deviceClass = forcedDevice
    ? `device-${forcedDevice}`
    : "";

  const atmosphereClass =
    experience.atmosphere === "template"
      ? ""
      : `maison2-atmosphere-${experience.atmosphere}`;

  const motionClass =
    experience.motion === "template"
      ? ""
      : `maison2-motion-${experience.motion}`;

  useEffect(() => {
    if (
      builderMode ||
      introPhase === "done"
    ) {
      return;
    }

    const previousOverflow =
      window.document.body.style.overflow;

    window.document.body.style.overflow =
      "hidden";

    return () => {
      window.document.body.style.overflow =
        previousOverflow;
    };
  }, [introPhase, builderMode]);

  useEffect(() => {
    return () => {
      timerRef.current.forEach((timer) =>
        window.clearTimeout(timer)
      );
      timerRef.current = [];

      const audio = musicAudioRef.current;
      if (audio) audio.pause();
    };
  }, []);

  useEffect(() => {
    const audio = musicAudioRef.current;
    if (!audio) return;

    audio.volume = experience.music.volume;
    audio.loop = experience.music.loop;
  }, [
    playableMusicTrack?.src,
    experience.music.loop,
    experience.music.volume,
  ]);

  useEffect(() => {
    const audio = musicAudioRef.current;

    setMusicPlaying(false);
    setMusicBlocked(false);

    if (!audio) return;

    audio.pause();
    audio.currentTime = 0;
    audio.load();

    return () => {
      audio.pause();
    };
  }, [
    playableMusicTrack?.src,
    experience.music.enabled,
  ]);

  async function requestMusicPlay() {
    if (
      builderMode ||
      !experience.music.enabled ||
      !playableMusicTrack
    ) {
      return;
    }

    const audio = musicAudioRef.current;
    if (!audio) return;

    audio.volume = experience.music.volume;
    audio.loop = experience.music.loop;

    try {
      await audio.play();
      setMusicPlaying(true);
      setMusicBlocked(false);
    } catch {
      setMusicPlaying(false);
      setMusicBlocked(true);
    }
  }

  function toggleMusic() {
    const audio = musicAudioRef.current;

    if (!audio || !playableMusicTrack) {
      return;
    }

    if (!audio.paused) {
      audio.pause();
      setMusicPlaying(false);
      return;
    }

    void requestMusicPlay();
  }

  function openInvitation() {
    if (introPhase !== "closed") return;

    /*
     * Music never starts on link load.
     * For Template opening, the seal click is the user gesture.
     */
    void requestMusicPlay();

    setIntroPhase("revealing");

    const reduced =
      experience.motion === "reduced" ||
      window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;

    if (reduced) {
      setHeroAwake(true);

      const done = window.setTimeout(() => {
        setIntroPhase("done");
      }, 160);

      timerRef.current.push(done);
      return;
    }

    /*
     * The Hero wakes UNDER the envelope scene.
     * The intro becomes translucent afterwards, so the same paper field
     * visually turns into the invitation world.
     */
    const motionPreset = experience.motion;

    const heroDelay =
      motionPreset === "cinematic"
        ? 1180
        : motionPreset === "soft"
          ? 760
          : 980;

    const doneDelay =
      motionPreset === "cinematic"
        ? 3520
        : motionPreset === "soft"
          ? 2550
          : 3150;

    const hero = window.setTimeout(() => {
      setHeroAwake(true);
    }, heroDelay);

    const done = window.setTimeout(() => {
      setIntroPhase("done");
    }, doneDelay);

    timerRef.current.push(hero, done);
  }

  function scrollIntoInvitation() {
    const firstSection =
      window.document.getElementById("story") ||
      window.document.getElementById("schedule") ||
      window.document.getElementById("location") ||
      window.document.getElementById("rsvp");

    firstSection?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  }

  return (
    <>
      <style>{MAISON_SIGNATURE_V2_CSS}</style>

      {!builderMode && !directOpening && (
        <div
          className={`maison2-intro ${
            introPhase === "revealing"
              ? "is-revealing"
              : ""
          } ${
            introPhase === "done"
              ? "is-done"
              : ""
          } ${motionClass}`}
          aria-hidden={introPhase === "done"}
        >
          <div
            className="maison2-envelope-macro"
            aria-hidden="true"
          />

          <div
            className="maison2-paper-light"
            aria-hidden="true"
          />

          <div
            className="maison2-seal-aura"
            aria-hidden="true"
          />

          <button
            type="button"
            className="maison2-seal"
            onClick={openInvitation}
            aria-label="Deschide invitația Maison"
          >
            <span className="maison2-seal-outer" />
            <span className="maison2-seal-inner" />
            <span className="maison2-seal-grain" />
            <strong>{monogram}</strong>
            <small>VELORA</small>
          </button>

          <button
            type="button"
            className="maison2-open-hint"
            onClick={openInvitation}
          >
            <span>DESCHIDE INVITAȚIA</span>
            <b>Atinge sigiliul</b>
          </button>
        </div>
      )}

      <main
        ref={maisonBuilderViewportRef}
        style={maisonBuilderViewportStyle}
        className={`maison2-root signature-experience signature-maison-v2 ${builderMode ? "is-builder-preview" : ""} ${deviceClass} ${atmosphereClass} ${motionClass}`}
        data-preview-mode={
          builderMode
            ? "builder-canvas"
            : previewMode
              ? "preview"
              : "live"
        }
        data-slug={slug || undefined}
      >
        {musicEnabled && playableMusicTrack && (
          <audio
            ref={musicAudioRef}
            src={playableMusicTrack.src}
            preload="metadata"
            loop={experience.music.loop}
            onPlay={() => {
              setMusicPlaying(true);
              setMusicBlocked(false);
            }}
            onPause={() =>
              setMusicPlaying(false)
            }
            onEnded={() =>
              setMusicPlaying(false)
            }
          />
        )}

        {musicEnabled &&
          experience.music.player_visible &&
          introPhase === "done" &&
          configuredMusicTrack && (
            <div
              className={`maison2-music-player ${
                musicPlaying ? "is-playing" : ""
              }`}
              aria-live="polite"
            >
              <button
                type="button"
                onClick={toggleMusic}
                disabled={!playableMusicTrack}
                aria-label={
                  playableMusicTrack
                    ? musicPlaying
                      ? "Pauză soundtrack"
                      : "Pornește soundtrack"
                    : "Soundtrack indisponibil"
                }
              >
                {playableMusicTrack
                  ? musicPlaying
                    ? "Ⅱ"
                    : "▶"
                  : "♪"}
              </button>

              <div>
                <span>SOUNDTRACK</span>
                <b>{configuredMusicTrack.title}</b>
                <small>
                  {!playableMusicTrack
                    ? "Audio indisponibil"
                    : musicBlocked
                      ? "Apasă Play pentru audio"
                      : musicPlaying
                        ? "Se redă"
                        : "Play"}
                </small>
              </div>
            </div>
          )}

        <section
          id="hero"
          data-builder-section="hero"
          className={`maison2-hero ${
            heroAwake ? "is-awake" : ""
          }`}
        >
          <div
            className="maison2-world-art"
            aria-hidden="true"
          />

          <div
            className="maison2-world-glow"
            aria-hidden="true"
          />

          <div className="maison2-hero-content">
            <span className="maison2-kicker">
              THE WEDDING OF
            </span>

            <h1>
              <span>{names.first}</span>

              {names.second && (
                <>
                  <i>&</i>
                  <span>{names.second}</span>
                </>
              )}
            </h1>

            <div
              className="maison2-rule"
              aria-hidden="true"
            >
              <span />
              <b>◇</b>
              <span />
            </div>

            <time>{weddingDate}</time>

            <div className="maison2-venue">
              <b>{venueName}</b>
              {venueAddress && (
                <span>{venueAddress}</span>
              )}
            </div>

            <p>
              Cu bucurie vă invităm să luați parte
              la povestea unei zile pe care vrem
              să o păstrăm pentru totdeauna.
            </p>

            <button
              type="button"
              onClick={scrollIntoInvitation}
              className="maison2-enter"
            >
              DESCOPERĂ POVESTEA
              <span aria-hidden="true">↓</span>
            </button>
          </div>

          <div
            className="maison2-bottom-mark"
            aria-hidden="true"
          >
            <span>{monogram}</span>
          </div>
        </section>

        <div
          className="maison2-section-bridge"
          aria-hidden="true"
        >
          <span />
          <b aria-hidden="true">◇</b>
          <span />
        </div>

        {story.enabled && (
          <section
            id="story"
            data-builder-section="story"
            className="maison2-story"
          >
            <div
              className="maison2-story-ornament maison2-story-ornament-left"
              aria-hidden="true"
            />
            <div
              className="maison2-story-ornament maison2-story-ornament-right"
              aria-hidden="true"
            />

            <div className="maison2-announcement">
              <span className="maison2-story-kicker">
                A CELEBRATION OF LOVE
              </span>

              <div
                className="maison2-announcement-rule"
                aria-hidden="true"
              >
                <span />
                <b>◇</b>
                <span />
              </div>

              <p>ÎMPREUNĂ CU FAMILIILE NOASTRE</p>

              <h2>
                {names.first}
                {names.second && (
                  <>
                    <i>&</i>
                    {names.second}
                  </>
                )}
              </h2>

              <div className="maison2-announcement-meta">
                <time>{weddingDate}</time>
                <span aria-hidden="true">•</span>
                <b>{venueName}</b>
              </div>

              <p className="maison2-announcement-copy">
                vă invită să celebrați începutul unui nou capitol,
                într-o zi creată pentru amintiri care rămân.
              </p>
            </div>

            <div className="maison2-story-layout">
              <div className="maison2-story-copy">
                <span className="maison2-story-index">I</span>
                <span className="maison2-story-overline">
                  OUR STORY
                </span>

                <h3>{story.title}</h3>

                <div
                  className="maison2-story-divider"
                  aria-hidden="true"
                >
                  <span />
                  <b>✦</b>
                </div>

                <p>{story.text}</p>

                <div
                  className="maison2-story-signature"
                  aria-hidden="true"
                >
                  <span>{monogram}</span>

                </div>
              </div>

              <figure
                className={`maison2-story-portrait ${
                  storyImage ? "has-image" : "is-placeholder"
                }`}
              >
                <div
                  className="maison2-story-frame"
                  aria-hidden="true"
                />

                {storyImage ? (
                  <img
                    src={storyImage}
                    alt={story.title || "Povestea noastră"}
                    loading="lazy"
                  />
                ) : (
                  <div
                    className="maison2-story-placeholder"
                    aria-hidden="true"
                  >
                    <span>{monogram}</span>
                    <small>OUR STORY</small>
                  </div>
                )}

                <figcaption>
                  <span>{names.full}</span>
                  <small>{weddingDate}</small>
                </figcaption>
              </figure>
            </div>
          </section>
        )}

        {/* VELORA MAISON STORY REBUILD — CHAPTER II SCHEDULE V1.2 */}
        {schedule.enabled && (
          <section
            id="schedule"
            data-builder-section="schedule"
            className="maison2-schedule"
          >
            <div className="maison2-schedule-ornament" aria-hidden="true" />

            <div className="maison2-schedule-layout">
              <header className="maison2-schedule-intro">
                <span className="maison2-schedule-index" aria-hidden="true">
                  II
                </span>

                <span className="maison2-schedule-overline">
                  L&apos;ORDRE DU JOUR
                </span>

                <h2>{schedule.title}</h2>

                <div className="maison2-schedule-divider" aria-hidden="true">
                  <span />
                  <b>◇</b>
                </div>

                {schedule.description && <p>{schedule.description}</p>}

                <div className="maison2-schedule-signature" aria-hidden="true">
                  <span>{monogram}</span>
                  <small>THE WEDDING DAY</small>
                </div>
              </header>

              <div
                className="maison2-schedule-program"
                aria-label={schedule.title || "Programul evenimentului"}
              >
                {schedule.items.map((item, index) => (
                  <article
                    key={`${item.time}-${item.title}-${index}`}
                    className="maison2-schedule-item"
                  >
                    <time>{item.time || "—"}</time>

                    <div className="maison2-schedule-rail" aria-hidden="true">
                      <span />
                    </div>

                    <div className="maison2-schedule-event">
                      <span>{String(index + 1).padStart(2, "0")}</span>
                      <h3>{item.title}</h3>
                      {item.note && <p>{item.note}</p>}
                    </div>
                  </article>
                ))}

                <div className="maison2-schedule-closing" aria-hidden="true">
                  <span />
                  <b aria-hidden="true">◇</b>
                  <span />
                </div>
              </div>
            </div>
          </section>
        )}

        {/* VELORA MAISON STORY REBUILD — CHAPTER III GALLERY V1 */}
        {gallery.enabled && (
          <section
            id="gallery"
            data-builder-section="gallery"
            data-gallery-mode={galleryMode}
            data-gallery-ratio={galleryRatio}
            data-gallery-gap={galleryGap}
            data-gallery-layout={galleryLayout}
            className="maison2-gallery"
          >
            <div className="maison2-gallery-orbit" aria-hidden="true">
              <span />
              <span />
            </div>

            <header className="maison2-gallery-heading">
              <span className="maison2-gallery-index" aria-hidden="true">
                III
              </span>
              <span className="maison2-gallery-overline">
                LES IMAGES
              </span>
              <h2>{gallery.title}</h2>
              {gallery.description && (
                <p>{gallery.description}</p>
              )}
              <div
                className="maison2-gallery-heading-rule"
                aria-hidden="true"
              >
                <span />
                <b>◇</b>
                <span />
              </div>
            </header>

            <div className="maison2-gallery-stage">
              {galleryMode === "slider" && gallerySources.length > 1 && (
                <div className="maison2-gallery-controls">
                  <button
                    type="button"
                    aria-label="Fotografia anterioară"
                    onClick={() =>
                      gallerySliderRef.current?.scrollBy({
                        left: -Math.max(
                          260,
                          gallerySliderRef.current.clientWidth * 0.78
                        ),
                        behavior: "smooth",
                      })
                    }
                  >
                    ←
                  </button>
                  <button
                    type="button"
                    aria-label="Fotografia următoare"
                    onClick={() =>
                      gallerySliderRef.current?.scrollBy({
                        left: Math.max(
                          260,
                          gallerySliderRef.current.clientWidth * 0.78
                        ),
                        behavior: "smooth",
                      })
                    }
                  >
                    →
                  </button>
                </div>
              )}

              <div
                ref={galleryMode === "slider" ? gallerySliderRef : undefined}
                className="maison2-gallery-spread"
              >
                {(gallerySources.length > 0
                  ? gallerySources
                  : Array.from({ length: 5 }, (_, index) => `placeholder-${index}`)
                ).map((source, index) => {
                  const real = gallerySources.length > 0;

                  return (
                    <button
                      type="button"
                      key={`${real ? "media" : "placeholder"}-${index}`}
                      className={`maison2-gallery-photo maison2-gallery-photo-${(index % 6) + 1}`}
                      onClick={() => {
                        if (
                          !builderMode &&
                          real &&
                          gallery.lightbox !== false
                        ) {
                          setGalleryLightboxIndex(index);
                        }
                      }}
                      disabled={!real || builderMode}
                      aria-label={
                        real
                          ? `Deschide fotografia ${index + 1}`
                          : `Spațiu fotografie ${index + 1}`
                      }
                    >
                      {real ? (
                        <img
                          src={source}
                          alt={`Galerie ${index + 1}`}
                          loading="lazy"
                        />
                      ) : (
                        <span className="maison2-gallery-placeholder">
                          <b>{String(index + 1).padStart(2, "0")}</b>
                          <small>PHOTOGRAPHIE</small>
                        </span>
                      )}

                      <span
                        className="maison2-gallery-photo-number"
                        aria-hidden="true"
                      >
                        {String(index + 1).padStart(2, "0")}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div
                className="maison2-gallery-caption"
                aria-hidden="true"
              >
                <span>{weddingDate}</span>
                <b>{monogram}</b>
                <span>{gallerySources.length || 5} PHOTOGRAPHIES</span>
              </div>
            </div>
          </section>
        )}

        {/* VELORA MAISON STORY REBUILD — CHAPTER IV LOCATION V1 */}
        {location.enabled && (
          <section
            id="location"
            data-builder-section="location"
            className="maison2-location"
          >
            <div
              className="maison2-location-compass"
              aria-hidden="true"
            >
              <span />
              <span />
              <b>N</b>
            </div>

            <div className="maison2-location-layout">
              <header className="maison2-location-copy">
                <span
                  className="maison2-location-index"
                  aria-hidden="true"
                >
                  IV
                </span>

                <span className="maison2-location-overline">
                  LE LIEU
                </span>

                <h2>{location.title}</h2>

                {location.description && (
                  <p className="maison2-location-description">
                    {location.description}
                  </p>
                )}

                <div
                  className="maison2-location-rule"
                  aria-hidden="true"
                >
                  <span />
                  <b>◇</b>
                </div>

                <div className="maison2-location-venue">
                  <small>RENDEZ-VOUS</small>
                  <h3>{venueName}</h3>

                  {venueAddress && (
                    <address>{venueAddress}</address>
                  )}

                  {location.details && (
                    <p>{location.details}</p>
                  )}

                  {maisonMapsOpenUrl && (
                    <a
                      href={maisonMapsOpenUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="maison2-location-link"
                      onClick={(event) => {
                        if (builderMode) {
                          event.preventDefault();
                        }
                      }}
                    >
                      <span>Deschide în Google Maps</span>
                      <b aria-hidden="true">↗</b>
                    </a>
                  )}
                </div>

                <div
                  className="maison2-location-signature"
                  aria-hidden="true"
                >
                  <span>{monogram}</span>
                  <small>{weddingDate}</small>
                </div>
              </header>

              <div className="maison2-location-visual">
                <div
                  className={`maison2-location-map ${
                    location.map_visible
                      ? "has-map"
                      : "is-map-hidden"
                  }`}
                >
                  {location.map_visible ? (
                    maisonMapsEmbedUrl ? (
                      <iframe
                        src={maisonMapsEmbedUrl}
                        title={`Hartă ${venueName}`}
                        loading="lazy"
                        allowFullScreen
                        referrerPolicy="no-referrer-when-downgrade"
                        tabIndex={builderMode ? -1 : 0}
                        style={{
                          pointerEvents: builderMode
                            ? "none"
                            : "auto",
                        }}
                      />
                    ) : (
                      <div className="maison2-location-map-empty">
                        <span>{monogram}</span>
                        <p>
                          Harta va apărea după completarea
                          locației.
                        </p>
                      </div>
                    )
                  ) : (
                    <div className="maison2-location-map-empty">
                      <span>{monogram}</span>
                      <p>Harta este ascunsă.</p>
                    </div>
                  )}

                  <div
                    className="maison2-location-map-frame"
                    aria-hidden="true"
                  >
                    <span>04</span>
                    <b>LE LIEU</b>
                  </div>
                </div>

                <div
                  className="maison2-location-note"
                  aria-hidden="true"
                >
                  <span />
                  <p>
                    A place chosen for a day to remember.
                  </p>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* VELORA MAISON STORY REBUILD — CHAPTER V RSVP V1 */}
        {rsvp.enabled && (
          <section
            id="rsvp"
            data-builder-section="rsvp"
            className="maison2-rsvp"
          >
            <div
              className="maison2-rsvp-watermark"
              aria-hidden="true"
            >
              RSVP
            </div>

            <div className="maison2-rsvp-frame">
              <span
                className="maison2-rsvp-index"
                aria-hidden="true"
              >
                V
              </span>

              <header className="maison2-rsvp-heading">
                <span className="maison2-rsvp-overline">
                  RÉPONDEZ, S’IL VOUS PLAÎT
                </span>

                <h2>{rsvp.title}</h2>

                <div
                  className="maison2-rsvp-divider"
                  aria-hidden="true"
                >
                  <span />
                  <b>{monogram}</b>
                  <span />
                </div>

                {rsvp.deadline_text && (
                  <p className="maison2-rsvp-deadline">
                    {rsvp.deadline_text}
                  </p>
                )}
              </header>

              <div className="maison2-rsvp-response">
                <div
                  className="maison2-rsvp-response-meta"
                  aria-hidden="true"
                >
                  <span>05</span>
                  <small>CONFIRMATION</small>
                </div>

                <p>
                  Prezența voastră va face această zi
                  și mai frumoasă.
                </p>

                <button
                  type="button"
                  className="maison2-rsvp-button"
                  onClick={(event) => {
                    if (builderMode) {
                      event.preventDefault();
                      return;
                    }

                    openMaisonRsvpFlow();
                  }}
                  disabled={!slug && !builderMode}
                  aria-haspopup={builderMode ? undefined : "dialog"}
                  aria-label={
                    rsvp.button_text ||
                    "Completează RSVP"
                  }
                >
                  <span>
                    {rsvp.button_text ||
                      "Completează RSVP"}
                  </span>
                  <b aria-hidden="true">→</b>
                </button>

                {!slug && !builderMode && (
                  <small className="maison2-rsvp-unavailable">
                    RSVP va deveni disponibil după publicare.
                  </small>
                )}
              </div>

              <footer
                className="maison2-rsvp-footer"
                aria-hidden="true"
              >
                <span>{names.full}</span>
                <b>◇</b>
                <span>{weddingDate}</span>
              </footer>
            </div>
          </section>
        )}

        {/* VELORA MAISON STORY REBUILD — CHAPTER VI GUESTBOOK V1 */}
        {guestbook.enabled &&
          maisonGuestbookAvailable && (
            <section
              id="guestbook"
              data-builder-section="guestbook"
              className="maison2-guestbook"
              data-guestbook-state={maisonGuestbookState}
            >
              <div
                className="maison2-guestbook-number"
                aria-hidden="true"
              >
                VI
              </div>

              <div className="maison2-guestbook-layout">
                <header className="maison2-guestbook-copy">
                  <span className="maison2-guestbook-overline">
                    LE LIVRE D’OR
                  </span>

                  <h2>{guestbook.title}</h2>

                  {guestbook.description && (
                    <p className="maison2-guestbook-description">
                      {guestbook.description}
                    </p>
                  )}

                  <div
                    className="maison2-guestbook-rule"
                    aria-hidden="true"
                  >
                    <span />
                    <b>◇</b>
                  </div>

                  <div className="maison2-guestbook-state">
                    <span className="maison2-guestbook-badge">
                      {maisonGuestbookStateCopy.badge}
                    </span>

                    <h3>
                      {maisonGuestbookStateCopy.title}
                    </h3>

                    <p>
                      {maisonGuestbookStateCopy.body}
                    </p>

                    <a
                      href={maisonGuestbookPath}
                      className={`maison2-guestbook-button ${
                        !slug ? "is-disabled" : ""
                      }`}
                      onClick={(event) => {
                        if (builderMode || !slug) {
                          event.preventDefault();
                        }
                      }}
                      aria-disabled={!slug ? true : undefined}
                    >
                      <span>
                        {maisonGuestbookStateCopy.button}
                      </span>
                      <b aria-hidden="true">↗</b>
                    </a>
                  </div>

                  <div
                    className="maison2-guestbook-signature"
                    aria-hidden="true"
                  >
                    <span>{names.full}</span>
                    <b>{monogram}</b>
                    <span>{weddingDate}</span>
                  </div>
                </header>

                <div className="maison2-guestbook-object">
                  <div
                    className="maison2-guestbook-book"
                    aria-hidden="true"
                  >
                    <div className="maison2-guestbook-book-spine" />
                    <div className="maison2-guestbook-book-cover">
                      <small>VELORA</small>
                      <span>LE LIVRE</span>
                      <strong>D’OR</strong>
                      <b>{monogram}</b>
                      <em>{weddingDate}</em>
                    </div>
                  </div>

                  <div className="maison2-guestbook-qr-card">
                    <span className="maison2-guestbook-qr-index">
                      06
                    </span>

                    <div className="maison2-guestbook-qr">
                      {maisonGuestbookUrl ? (
                        <VeloraQrCode
                          value={maisonGuestbookUrl}
                          className="h-auto w-full"
                        />
                      ) : (
                        <div
                          className="maison2-guestbook-qr-placeholder"
                          aria-hidden="true"
                        />
                      )}
                    </div>

                    <span className="maison2-guestbook-qr-label">
                      SCANEAZĂ PENTRU GUESTBOOK
                    </span>

                    <small>
                      Mesaje · fotografii · amintiri
                    </small>
                  </div>
                </div>
              </div>

              <footer
                className="maison2-guestbook-footer"
                aria-hidden="true"
              >
                <span>LES SOUVENIRS</span>
                <b>◇</b>
                <span>À CONSERVER</span>
              </footer>
            </section>
          )}

        {/* VELORA MAISON EXTRAS STRUCTURAL FIX V3 */}
        {/* VELORA MAISON STORY REBUILD — FINALE V1 */}
        {maisonExtraSections.length > 0 && (
          <div className="maison2-extras">
            {maisonExtraSections.map((section, index) => {
              const settings = section.settings || {};
              const colors =
                (settings.colors as string[] | undefined) || [
                  "#d8c5b3",
                  "#a58d76",
                  "#6d756b",
                  "#efe6d7",
                ];

              const videoEmbed =
                section.type === "video"
                  ? normalizeMaisonVideoUrl(settings.url)
                  : null;

              const chapterNumber = String(index + 7).padStart(2, "0");

              return (
                <section
                  key={section.id}
                  id={section.id}
                  className={`maison2-extra maison2-extra-${section.type}`}
                  data-extra-section={section.type}
                >
                  <span
                    className="maison2-extra-index"
                    aria-hidden="true"
                  >
                    {chapterNumber}
                  </span>

                  <header className="maison2-extra-heading">
                    <span className="maison2-extra-overline">
                      INFORMATIONS
                    </span>
                    <h2>{section.title}</h2>
                    {section.body && <p>{section.body}</p>}
                  </header>

                  <div className="maison2-extra-content">
                    {section.type === "countdown" && (
                      <div className="maison2-extra-countdown-grid">
                        {maisonCountdownParts.map(([value, label]) => (
                          <div key={label} className="maison2-extra-time">
                            <b>{value}</b>
                            <span>{label}</span>
                          </div>
                        ))}
                      </div>
                    )}

                    {section.type === "dresscode" && (
                      <div className="maison2-extra-dresscode-palette">
                        <span>PALETA EVENIMENTULUI</span>
                        <div>
                          {colors.map((color, colorIndex) => (
                            <i
                              key={`${color}-${colorIndex}`}
                              style={{ backgroundColor: color }}
                            />
                          ))}
                        </div>
                      </div>
                    )}

                    {section.type === "accommodation" && (
                      <div className="maison2-extra-card">
                        <small>CAZARE</small>
                        <h3>
                          {String(
                            settings.hotel || "Hotel / Pensiune"
                          )}
                        </h3>
                        <p>{String(settings.note || "")}</p>
                      </div>
                    )}

                    {section.type === "transport" && (
                      <div className="maison2-extra-routes">
                        {[
                          ["01", settings.outbound, settings.outboundNote],
                          ["02", settings.return, settings.returnNote],
                        ].map(([routeIndex, title, note]) => (
                          <div
                            key={String(routeIndex)}
                            className="maison2-extra-route"
                          >
                            <span>{String(routeIndex)}</span>
                            <div>
                              <h3>{String(title || "")}</h3>
                              <p>{String(note || "")}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    {section.type === "faq" && (
                      <div className="maison2-extra-faq-list">
                        {[
                          [settings.q1, settings.a1],
                          [settings.q2, settings.a2],
                        ].map(([question, answer], faqIndex) => (
                          <article key={faqIndex}>
                            <span>
                              {String(faqIndex + 1).padStart(2, "0")}
                            </span>
                            <div>
                              <h3>
                                {String(question || "Întrebare")}
                              </h3>
                              <p>{String(answer || "")}</p>
                            </div>
                          </article>
                        ))}
                      </div>
                    )}

                    {section.type === "video" && (
                      <div className="maison2-extra-video-frame">
                        {videoEmbed ? (
                          <iframe
                            src={videoEmbed}
                            title={section.title || "Video"}
                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                            allowFullScreen
                          />
                        ) : (
                          <div>
                            <span>PLAY</span>
                            <small>Adaugă un link YouTube sau Vimeo</small>
                          </div>
                        )}
                      </div>
                    )}

                    {section.type === "quote" && (
                      <blockquote className="maison2-extra-quote-body">
                        <span aria-hidden="true">“</span>
                        <p>
                          {String(
                            settings.quote ||
                              "Iubirea nu va pieri niciodată."
                          )}
                        </p>
                        {String(settings.author || "") && (
                          <cite>{String(settings.author)}</cite>
                        )}
                      </blockquote>
                    )}

                    {section.type === "contacts" && (
                      <div className="maison2-extra-contacts-list">
                        {[
                          [settings.name1, settings.phone1],
                          [settings.name2, settings.phone2],
                        ].map(([name, phone], contactIndex) => {
                          const phoneValue = String(phone || "").trim();

                          return (
                            <a
                              key={contactIndex}
                              href={
                                phoneValue
                                  ? `tel:${phoneValue.replace(/\s+/g, "")}`
                                  : undefined
                              }
                              onClick={(event) => {
                                if (builderMode) {
                                  event.preventDefault();
                                }
                              }}
                            >
                              <span>
                                {String(contactIndex + 1).padStart(2, "0")}
                              </span>
                              <div>
                                <h3>
                                  {String(
                                    name || "Persoană de contact"
                                  )}
                                </h3>
                                <p>{phoneValue}</p>
                              </div>
                            </a>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  <footer
                    className="maison2-extra-footer"
                    aria-hidden="true"
                  >
                    <span>{names.full}</span>
                    <b>◇</b>
                    <span>{weddingDate}</span>
                  </footer>
                </section>
              );
            })}
          </div>
        )}

        <section className="maison2-finale">
          <div
            className="maison2-finale-word"
            aria-hidden="true"
          >
            MERCI
          </div>

          <div className="maison2-finale-inner">
            <span className="maison2-finale-overline">
              ÉPILOGUE
            </span>

            <div
              className="maison2-finale-seal"
              aria-hidden="true"
            >
              <span>{monogram}</span>
            </div>

            <h2>{names.full}</h2>
            <p className="maison2-finale-date">{weddingDate}</p>

            <div
              className="maison2-finale-rule"
              aria-hidden="true"
            >
              <span />
              <b>◇</b>
              <span />
            </div>

            <p className="maison2-finale-copy">
              Vă așteptăm să scriem împreună următoarea
              pagină a poveștii noastre.
            </p>

            <span
              className="maison2-finale-signature"
              aria-hidden="true"
            >
              À bientôt
            </span>
          </div>

          {maisonShowBranding && (
            <footer className="maison2-branding">
              <span>CREAT CU</span>
              <b>
                VELORA<i>.</i>
              </b>
            </footer>
          )}
        </section>

        {maisonPortalReady && slug
          ? createPortal(
              <PublicRsvpFlow
                open={maisonRsvpFlowOpen}
                onClose={() =>
                  setMaisonRsvpFlowOpen(false)
                }
                slug={slug}
                accent="#8f7148"
                accentText="#ffffff"
                displayFont="Cormorant Garamond"
                bodyFont="Inter"
                cardRadius="20px"
                buttonRadius="999px"
              />,
              window.document.body
            )
          : null}

        {galleryLightboxIndex !== null &&
          gallerySources[galleryLightboxIndex] && (
            <div
              className="maison2-gallery-lightbox"
              role="dialog"
              aria-modal="true"
              aria-label="Fotografie galerie"
              onClick={() => setGalleryLightboxIndex(null)}
            >
              <button
                type="button"
                className="maison2-gallery-lightbox-close"
                aria-label="Închide"
                onClick={() => setGalleryLightboxIndex(null)}
              >
                ×
              </button>

              {gallerySources.length > 1 && (
                <button
                  type="button"
                  className="maison2-gallery-lightbox-prev"
                  aria-label="Anterior"
                  onClick={(event) => {
                    event.stopPropagation();
                    setGalleryLightboxIndex((current) =>
                      current === null
                        ? 0
                        : (current - 1 + gallerySources.length) %
                          gallerySources.length
                    );
                  }}
                >
                  ←
                </button>
              )}

              <figure onClick={(event) => event.stopPropagation()}>
                <img
                  src={gallerySources[galleryLightboxIndex]}
                  alt={`Galerie ${galleryLightboxIndex + 1}`}
                />
                <figcaption>
                  <span>
                    {String(galleryLightboxIndex + 1).padStart(2, "0")}
                  </span>
                  <b>{names.full}</b>
                </figcaption>
              </figure>

              {gallerySources.length > 1 && (
                <button
                  type="button"
                  className="maison2-gallery-lightbox-next"
                  aria-label="Următor"
                  onClick={(event) => {
                    event.stopPropagation();
                    setGalleryLightboxIndex((current) =>
                      current === null
                        ? 0
                        : (current + 1) % gallerySources.length
                    );
                  }}
                >
                  →
                </button>
              )}
            </div>
          )}
      </main>
    </>
  );
}
