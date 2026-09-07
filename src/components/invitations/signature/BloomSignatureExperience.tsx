"use client";

/* VELORA BLOOM 2.0 — COUPLE IDENTITY SYNC 4C.8 */

import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
} from "react";

import PublicRsvpFlow from "@/components/invitations/PublicRsvpFlow";
import VeloraQrCode from "@/components/invitations/VeloraQrCode";
import { createPublicInvitationMediaResolver } from "@/lib/velora/public-invitation-media";
import type { PublicInvitationRendererProps } from "@/components/invitations/ClassicInvitationRenderer";
import { BLOOM_SIGNATURE_V2_CSS } from "@/lib/velora/bloom-signature-v2";
import { resolveSignatureExperienceConfig } from "@/lib/velora/signature-experience";
import {
  getSignatureMusicTrack,
  resolvePlayableSignatureMusicTrack,
} from "@/lib/velora/signature-music";

type GalleryExperience =
  PublicInvitationRendererProps["document"]["sections"]["gallery"] & {
    images?: string[];
    mode?: "grid" | "slider" | "masonry";
    ratio?: "original" | "square" | "portrait" | "landscape";
    lightbox?: boolean;
  };

type LocationExperience =
  PublicInvitationRendererProps["document"]["sections"]["location"] & {
    maps_url?: string;
  };

type ExtraSectionInstance = {
  id: string;
  type: string;
  tier?: string;
  title: string;
  body: string;
  enabled: boolean;
  settings?: Record<string, unknown>;
};

type BloomDocument =
  PublicInvitationRendererProps["document"] & {
    extra_sections?: ExtraSectionInstance[];
    section_order?: string[];
  };

type IntroPhase = "closed" | "opening" | "done";
type CountdownParts = [
  [string, "ZILE"],
  [string, "ORE"],
  [string, "MIN"]
];

const CORE_IDS = [
  "story",
  "schedule",
  "gallery",
  "location",
  "rsvp",
  "guestbook",
] as const;

const INITIAL_COUNTDOWN: CountdownParts = [
  ["--", "ZILE"],
  ["--", "ORE"],
  ["--", "MIN"],
];

function isAbsoluteMedia(value: string) {
  return /^(?:https?:\/\/|data:|blob:|\/)/i.test(value);
}

function mapOpenUrl(location: LocationExperience) {
  if (location.maps_url && /^https?:\/\//i.test(location.maps_url)) {
    return location.maps_url;
  }

  const query = [location.venue_name, location.venue_address]
    .filter(Boolean)
    .join(", ");

  return query
    ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`
    : "";
}

function mapEmbedUrl(location: LocationExperience) {
  const custom = location.maps_url || "";

  if (/google\.[^/]+\/maps\/embed/i.test(custom)) {
    return custom;
  }

  const query = [location.venue_name, location.venue_address]
    .filter(Boolean)
    .join(", ");

  return query
    ? `https://www.google.com/maps?q=${encodeURIComponent(query)}&output=embed`
    : "";
}

function getCountdown(eventDate?: string | null): CountdownParts {
  if (!eventDate) return INITIAL_COUNTDOWN;

  const raw = eventDate.trim();
  const target = new Date(
    /^\d{4}-\d{2}-\d{2}$/.test(raw) ? `${raw}T12:00:00` : raw
  );

  if (Number.isNaN(target.getTime())) return INITIAL_COUNTDOWN;

  const diff = Math.max(0, target.getTime() - Date.now());
  const minutes = Math.floor(diff / 60000);
  const days = Math.floor(minutes / (60 * 24));
  const hours = Math.floor((minutes - days * 24 * 60) / 60);
  const mins = minutes % 60;

  return [
    [String(days).padStart(2, "0"), "ZILE"],
    [String(hours).padStart(2, "0"), "ORE"],
    [String(mins).padStart(2, "0"), "MIN"],
  ];
}

function formatGuestbookMoment(value?: string | null) {
  if (!value) return "";

  try {
    return new Intl.DateTimeFormat("ro-RO", {
      day: "numeric",
      month: "long",
      year: "numeric",
    }).format(new Date(value));
  } catch {
    return "";
  }
}


function getBloomCoupleMonogram(names: string) {
  const normalized = names.replace(/\s+/g, " ").trim();

  if (!normalized) return "V";

  const partners = normalized
    .split(/\s*(?:&|și|si|\+)\s*/i)
    .map((part) => part.trim())
    .filter(Boolean)
    .slice(0, 2);

  if (partners.length >= 2) {
    return partners
      .map((part) => part.charAt(0))
      .join("")
      .toLocaleUpperCase("ro-RO");
  }

  const words = normalized.split(" ").filter(Boolean);

  return words
    .slice(0, 2)
    .map((part) => part.charAt(0))
    .join("")
    .toLocaleUpperCase("ro-RO") || "V";
}

export default function BloomSignatureExperience({
  document,
  eventDate = null,
  slug = null,
  mediaAssets = [],
  guestbookRuntime = null,
  forcedDevice = null,
  previewMode = false,
}: PublicInvitationRendererProps) {
  const bloomDocument = document as BloomDocument;
  const story = document.sections.story;
  const schedule = document.sections.schedule;
  const gallery = document.sections.gallery as GalleryExperience;
  const location = document.sections.location as LocationExperience;
  const rsvp = document.sections.rsvp;
  const guestbook = document.sections.guestbook;

  /*
   * VELORA STEP 5.1D.3A — BLOOM OPENING RUNTIME
   *
   * "template" keeps Bloom's current envelope flow exactly as-is.
   * "direct" starts at the invitation itself, with the Hero awake.
   */
  const signatureExperience =
    resolveSignatureExperienceConfig(
      document.template.style.experience
    );

  const directOpening =
    !previewMode &&
    signatureExperience.opening === "direct";

  /*
   * VELORA STEP 5.1D.3C — BLOOM ATMOSPHERE RUNTIME
   * Template intentionally emits no modifier class.
   */
  const atmosphereClass =
    signatureExperience.atmosphere === "template"
      ? ""
      : `bloom2-atmosphere-${signatureExperience.atmosphere}`;

  /*
   * VELORA STEP 5.1D.4C — BLOOM MUSIC RUNTIME
   *
   * Configured track metadata may exist while its licensed audio asset is
   * still pending. Only the playable resolver can unlock actual playback.
   */
  const configuredMusicTrack =
    getSignatureMusicTrack(signatureExperience.music.track);

  const playableMusicTrack =
    resolvePlayableSignatureMusicTrack(
      signatureExperience.music.track
    );

  const musicEnabled =
    !previewMode &&
    signatureExperience.music.enabled &&
    Boolean(configuredMusicTrack);

  const [introPhase, setIntroPhase] = useState<IntroPhase>(
    previewMode || directOpening ? "done" : "closed"
  );
  const [heroAwake, setHeroAwake] = useState(
    previewMode || directOpening
  );
  const [rsvpOpen, setRsvpOpen] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [countdownParts, setCountdownParts] =
    useState<CountdownParts>(INITIAL_COUNTDOWN);

  const rootRef = useRef<HTMLDivElement | null>(null);
  const introTimersRef = useRef<number[]>([]);
  const musicAudioRef = useRef<HTMLAudioElement | null>(null);
  const [musicPlaying, setMusicPlaying] = useState(false);
  const [musicBlocked, setMusicBlocked] = useState(false);

  /* VELORA STEP 5.1C.3 — EXACT GUESTBOOK QR */
  const [guestbookQrUrl, setGuestbookQrUrl] = useState("");

  useEffect(() => {
    if (!slug) {
      setGuestbookQrUrl("");
      return;
    }

    setGuestbookQrUrl(
      `${window.location.origin}/e/${encodeURIComponent(slug)}/guestbook`
    );
  }, [slug]);

  const sharedResolveMedia = useMemo(
    () =>
      createPublicInvitationMediaResolver(mediaAssets, {
        legacyPrefixes: true,
      }),
    [mediaAssets]
  );

  const resolveMedia = useMemo(
    () => (raw?: string | null) => {
      const value = raw?.trim() || "";

      if (!value) return "";
      if (isAbsoluteMedia(value)) return value;

      return sharedResolveMedia(value);
    },
    [sharedResolveMedia]
  );

  const storyImage = resolveMedia(story.image);
  const galleryImages = (gallery.images || [])
    .map(resolveMedia)
    .filter(Boolean);

  const galleryCountClass =
    galleryImages.length > 0
      ? `gallery-count-${Math.min(galleryImages.length, 5)}`
      : "gallery-count-0";

  const deviceClass = forcedDevice ? `device-${forcedDevice}` : "device-live";

  const extraSections = bloomDocument.extra_sections || [];
  const enabledExtraIds = extraSections
    .filter((section) => section.enabled)
    .map((section) => section.id);

  const sectionOrder = useMemo(() => {
    const coreOrder = Array.isArray(document.sections.order)
      ? document.sections.order.filter((id) =>
          CORE_IDS.includes(id as (typeof CORE_IDS)[number])
        )
      : [...CORE_IDS];

    const allowed = new Set<string>([...coreOrder, ...enabledExtraIds]);

    const stored = Array.isArray(bloomDocument.section_order)
      ? bloomDocument.section_order.filter(
          (id) => typeof id === "string" && allowed.has(id)
        )
      : [];

    const result = [...stored];

    [...coreOrder, ...enabledExtraIds].forEach((id) => {
      if (!result.includes(id)) result.push(id);
    });

    return result;
  }, [bloomDocument.section_order, document.sections.order, enabledExtraIds]);

  useEffect(() => {
    setCountdownParts(getCountdown(eventDate));

    const timer = window.setInterval(() => {
      setCountdownParts(getCountdown(eventDate));
    }, 30000);

    return () => window.clearInterval(timer);
  }, [eventDate]);

  useEffect(() => {
    if (previewMode) {
      setIntroPhase("done");
      setHeroAwake(true);
      return;
    }

    if (introPhase === "done") return;

    const previousOverflow = window.document.body.style.overflow;
    window.document.body.style.overflow = "hidden";

    return () => {
      window.document.body.style.overflow = previousOverflow;
    };
  }, [introPhase, previewMode]);

  useEffect(() => {
    return () => {
      introTimersRef.current.forEach((timer) => window.clearTimeout(timer));
      introTimersRef.current = [];
    };
  }, []);

  /*
   * VELORA STEP 5.1D.3B — BLOOM MOTION RUNTIME
   *
   * "template" keeps Bloom's current reveal architecture exactly as-is.
   * Other presets only add modifier classes / timing behavior.
   */
  useEffect(() => {
    if (introPhase !== "done") return;

    const root = rootRef.current;
    if (!root) return;

    const motionPreset = signatureExperience.motion;
    const items = Array.from(
      root.querySelectorAll<HTMLElement>(".bloom2-reveal")
    );

    root.classList.remove(
      "bloom2-motion",
      "bloom2-motion-soft",
      "bloom2-motion-cinematic",
      "bloom2-motion-reduced"
    );

    items.forEach((item) => item.classList.remove("is-in"));
    root.classList.add("bloom2-motion");

    if (motionPreset === "soft") {
      root.classList.add("bloom2-motion-soft");
    } else if (motionPreset === "cinematic") {
      root.classList.add("bloom2-motion-cinematic");
    } else if (motionPreset === "reduced") {
      root.classList.add("bloom2-motion-reduced");
    }

    if (motionPreset === "reduced") {
      items.forEach((item) => item.classList.add("is-in"));
      return;
    }

    void root.offsetWidth;

    const reveal = (item: HTMLElement) => {
      if (!item.classList.contains("is-in")) {
        item.classList.add("is-in");
      }
    };

    if (!("IntersectionObserver" in window)) {
      items.forEach(reveal);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          reveal(entry.target as HTMLElement);
          observer.unobserve(entry.target);
        });
      },
      {
        threshold: 0.06,
        rootMargin: "0px 0px -7% 0px",
      }
    );

    items.forEach((item) => {
      const rect = item.getBoundingClientRect();

      if (rect.top < window.innerHeight * 0.90 && rect.bottom > 0) {
        reveal(item);
      } else {
        observer.observe(item);
      }
    });

    return () => observer.disconnect();
  }, [introPhase, signatureExperience.motion]);

  useEffect(() => {
    const audio = musicAudioRef.current;
    if (!audio) return;

    audio.volume = signatureExperience.music.volume;
    audio.loop = signatureExperience.music.loop;
  }, [
    playableMusicTrack?.src,
    signatureExperience.music.loop,
    signatureExperience.music.volume,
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
    signatureExperience.music.enabled,
  ]);

  async function requestSignatureMusicPlay() {
    if (
      previewMode ||
      !signatureExperience.music.enabled ||
      !playableMusicTrack
    ) {
      return;
    }

    const audio = musicAudioRef.current;
    if (!audio) return;

    audio.volume = signatureExperience.music.volume;
    audio.loop = signatureExperience.music.loop;

    try {
      await audio.play();
      setMusicPlaying(true);
      setMusicBlocked(false);
    } catch {
      setMusicPlaying(false);
      setMusicBlocked(true);
    }
  }

  function toggleSignatureMusic() {
    const audio = musicAudioRef.current;

    if (!audio || !playableMusicTrack) {
      return;
    }

    if (!audio.paused) {
      audio.pause();
      setMusicPlaying(false);
      return;
    }

    void requestSignatureMusicPlay();
  }

  useEffect(() => {
    if (!signatureExperience.music.enabled) {
      const audio = musicAudioRef.current;

      if (audio) {
        audio.pause();
        audio.currentTime = 0;
      }

      setMusicPlaying(false);
      setMusicBlocked(false);
    }
  }, [signatureExperience.music.enabled]);

  useEffect(() => {
    if (lightboxIndex === null) return;

    const previousOverflow = window.document.body.style.overflow;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setLightboxIndex(null);
    };

    window.document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);

    return () => {
      window.document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [lightboxIndex]);

  function openInvitation() {
    if (introPhase !== "closed") return;

    /*
     * The seal click is a real user gesture. If the selected curated track
     * is ready, this is the only automatic start attempt we make.
     */
    void requestSignatureMusicPlay();

    setIntroPhase("opening");

    const heroTimer = window.setTimeout(() => {
      setHeroAwake(true);
    }, 1760);

    const finishTimer = window.setTimeout(() => {
      setIntroPhase("done");
      window.document.body.style.overflow = "";
    }, 3460);

    introTimersRef.current.push(heroTimer, finishTimer);
  }

  /* VELORA STEP 5.1C.4 — HERO RSVP SCROLL */
  function scrollToRsvpSection() {
    window.document
      .getElementById("rsvp")
      ?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
  }

  function openRsvp() {
    if (previewMode || !slug) {
      scrollToRsvpSection();
      return;
    }

    setRsvpOpen(true);
  }

  const bloomCoupleNames =
    document.hero.names.trim() || "Mirii";

  const monogram =
    getBloomCoupleMonogram(bloomCoupleNames);

  const bloomIdentityKey =
    bloomCoupleNames.toLocaleLowerCase("ro-RO");

  const mapsOpen = mapOpenUrl(location);
  const mapsEmbed = location.map_visible ? mapEmbedUrl(location) : "";

  const guestbookHref = slug
    ? `/e/${encodeURIComponent(slug)}/guestbook`
    : "#guestbook";

  const guestbookAvailable =
    guestbookRuntime?.ok !== false &&
    guestbookRuntime?.available !== false;

  const guestbookState = guestbookRuntime?.state || "before";
  const guestbookOpens = formatGuestbookMoment(guestbookRuntime?.opensAt);

  const guestbookDescription =
    guestbookState === "live"
      ? guestbook.description
      : guestbookState === "after"
        ? "Povestea zilei rămâne aici, în mesajele și amintirile voastre."
        : guestbookOpens
          ? `Guestbook-ul se va deschide pe ${guestbookOpens}.`
          : guestbook.description;

  function renderStory() {
    if (!story.enabled) return null;

    return (
      <section id="story" className="bloom2-scene bloom2-story">
        <div className="bloom2-scene-inner bloom2-story-grid">
          <div className="bloom2-story-copy bloom2-reveal" data-b2-kind="left">
            <p className="bloom2-eyebrow">Capitolul I · Povestea noastră</p>
            <h2 className="bloom2-title">{story.title}</h2>
            <p className="bloom2-copy">{story.text}</p>
            <div className="bloom2-story-flourish" aria-hidden="true" />
          </div>

          <div
            className={`bloom2-story-photo bloom2-reveal ${
              storyImage ? "" : "is-fallback"
            }`}
            data-b2-kind="image"
            style={{ "--b2-delay": "90ms" } as CSSProperties}
          >
            {storyImage ? (
              <img src={storyImage} alt={story.title || "Povestea noastră"} />
            ) : (
              <div className="bloom2-story-emblem">
                <div>
                  {monogram}
                  <span>începutul nostru</span>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>
    );
  }

  function renderSchedule() {
    if (!schedule.enabled) return null;

    return (
      <section id="schedule" className="bloom2-scene bloom2-schedule">
        <div className="bloom2-scene-inner">
          <div className="bloom2-schedule-head bloom2-reveal">
            <p className="bloom2-eyebrow">Capitolul II · Ziua se deschide</p>
            <h2 className="bloom2-title">{schedule.title}</h2>
            <p className="bloom2-copy">{schedule.description}</p>
          </div>

          <div className="bloom2-vine bloom2-reveal">
            {schedule.items.map((item, index) => (
              <div
                key={`${item.time}-${item.title}-${index}`}
                className="bloom2-moment bloom2-reveal"
                data-b2-kind={index % 2 === 0 ? "left" : "right"}
                style={
                  {
                    "--b2-delay": `${Math.min(index * 80 + 180, 420)}ms`,
                  } as CSSProperties
                }
              >
                <span className="bloom2-moment-dot" aria-hidden="true" />
                <div className="bloom2-moment-card">
                  <span className="bloom2-moment-time">{item.time}</span>
                  <strong className="bloom2-moment-title">{item.title}</strong>
                  <span className="bloom2-moment-note">{item.note}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  function renderGallery() {
    if (!gallery.enabled) return null;

    return (
      <section id="gallery" className="bloom2-scene bloom2-gallery">
        <div className="bloom2-scene-inner">
          <div className="bloom2-gallery-head bloom2-reveal">
            <p className="bloom2-eyebrow">Capitolul III · Amintiri în floare</p>
            <h2 className="bloom2-title">{gallery.title}</h2>
            <p className="bloom2-copy">{gallery.description}</p>
          </div>

          {galleryImages.length > 0 ? (
            <div className={`bloom2-collage ${galleryCountClass}`}>
              {galleryImages.slice(0, 5).map((src, index) => (
                <button
                  key={`${src}-${index}`}
                  type="button"
                  className="bloom2-photo bloom2-reveal"
                  data-b2-kind="image"
                  style={
                    {
                      "--b2-delay": `${Math.min(index * 70, 210)}ms`,
                    } as CSSProperties
                  }
                  onClick={() =>
                    !previewMode && gallery.lightbox
                      ? setLightboxIndex(index)
                      : undefined
                  }
                  aria-label={`Deschide fotografia ${index + 1}`}
                >
                  <img src={src} alt={`Galerie ${index + 1}`} />
                </button>
              ))}
            </div>
          ) : (
            <div className="bloom2-gallery-empty bloom2-reveal">
              <span className="bloom2-empty-frame" />
              <span className="bloom2-empty-frame" />
              <span className="bloom2-empty-frame" />
              <div className="bloom2-gallery-empty-copy">
                Aici va prinde viață colecția voastră de fotografii.
              </div>
            </div>
          )}
        </div>
      </section>
    );
  }

  function renderLocation() {
    if (!location.enabled) return null;

    return (
      <section id="location" className="bloom2-scene bloom2-location">
        <div className="bloom2-scene-inner bloom2-location-grid">
          <div className="bloom2-location-card bloom2-reveal" data-b2-kind="left">
            <p className="bloom2-eyebrow">Capitolul IV · Locul întâlnirii</p>
            <h2 className="bloom2-title">{location.title}</h2>
            <p className="bloom2-copy">{location.description}</p>

            <span className="bloom2-location-divider" aria-hidden="true" />

            <strong className="bloom2-venue">
              {location.venue_name || "Locația evenimentului"}
            </strong>

            <span className="bloom2-address">
              {[location.venue_address, location.details]
                .filter(Boolean)
                .join(" · ")}
            </span>

            {mapsOpen && (
              <a
                className="bloom2-link"
                href={mapsOpen}
                target="_blank"
                rel="noreferrer"
              >
                Deschide în Google Maps ↗
              </a>
            )}
          </div>

          <div
            className="bloom2-map bloom2-reveal"
            data-b2-kind="right"
            style={{ "--b2-delay": "90ms" } as CSSProperties}
          >
            {mapsEmbed ? (
              <iframe
                src={mapsEmbed}
                title={`Hartă ${location.venue_name || "locație"}`}
                loading="lazy"
                allowFullScreen
                referrerPolicy="no-referrer-when-downgrade"
              />
            ) : (
              <div className="bloom2-map-empty">
                <span>Harta va apărea aici după completarea locației.</span>
              </div>
            )}
          </div>
        </div>
      </section>
    );
  }

  function renderRsvp() {
    if (!rsvp.enabled) return null;

    return (
      <section id="rsvp" className="bloom2-scene bloom2-rsvp">
        <div className="bloom2-scene-inner">
          <div className="bloom2-response-card bloom2-reveal">
            <p className="bloom2-eyebrow">Capitolul V · Răspunsul vostru</p>
            <h2 className="bloom2-title">{rsvp.title}</h2>
            <p className="bloom2-copy">
              Cel mai frumos răspuns este să știm că veți fi alături de noi.
            </p>

            <p className="bloom2-deadline">{rsvp.deadline_text}</p>

            <button type="button" className="bloom2-primary" onClick={openRsvp}>
              {rsvp.button_text || document.hero.button_text}
            </button>
          </div>
        </div>
      </section>
    );
  }

  function renderGuestbook() {
    if (!guestbook.enabled) return null;

    return (
      <section id="guestbook" className="bloom2-scene bloom2-guestbook">
        <div className="bloom2-scene-inner bloom2-guestbook-grid">
          <div
            className="bloom2-guestbook-book bloom2-reveal"
            data-b2-kind="image"
          >
            {guestbookQrUrl ? (
              <div className="bloom2-book-qr">
                <VeloraQrCode
                  value={guestbookQrUrl}
                  className="bloom2-book-qr-code"
                />
                <span>Scanează pentru Guestbook</span>
              </div>
            ) : (
              <div className="bloom2-book-monogram">{monogram}</div>
            )}
          </div>

          <div
            className="bloom2-guestbook-copy bloom2-reveal"
            data-b2-kind="right"
            style={{ "--b2-delay": "90ms" } as CSSProperties}
          >
            <p className="bloom2-eyebrow">Ultimul capitol · O amintire pentru noi</p>
            <h2 className="bloom2-title">{guestbook.title}</h2>
            <p className="bloom2-copy">{guestbookDescription}</p>

            {guestbookAvailable && (
              <a className="bloom2-link" href={guestbookHref}>
                Deschide Guestbook-ul →
              </a>
            )}
          </div>
        </div>
      </section>
    );
  }

  function renderExtra(section: ExtraSectionInstance) {
    const type = section.type.toLowerCase();

    if (type === "quote") {
      return (
        <section key={section.id} id={section.id} className="bloom2-interlude bloom2-quote">
          <div className="bloom2-interlude-inner bloom2-reveal">
            <span className="bloom2-quote-mark" aria-hidden="true">“</span>
            <p className="bloom2-eyebrow">Un gând pentru povestea noastră</p>
            <h2 className="bloom2-title">{section.title}</h2>
            <p className="bloom2-copy">{section.body}</p>
          </div>
        </section>
      );
    }

    if (type === "countdown") {
      return (
        <section key={section.id} id={section.id} className="bloom2-interlude bloom2-countdown">
          <div className="bloom2-interlude-inner bloom2-reveal">
            <p className="bloom2-eyebrow">Până când grădina se deschide</p>
            <h2 className="bloom2-title">{section.title}</h2>
            <p className="bloom2-copy">{section.body}</p>

            <div className="bloom2-countdown-grid">
              {countdownParts.map(([value, label]) => (
                <div key={label} className="bloom2-countdown-cell">
                  <strong className="bloom2-countdown-value">{value}</strong>
                  <span className="bloom2-countdown-label">{label}</span>
                </div>
              ))}
            </div>
          </div>
        </section>
      );
    }

    if (type === "dresscode") {
      return (
        <section key={section.id} id={section.id} className="bloom2-interlude bloom2-dresscode">
          <div className="bloom2-interlude-inner bloom2-reveal">
            <p className="bloom2-eyebrow">Detaliile care completează povestea</p>
            <h2 className="bloom2-title">{section.title}</h2>
            <p className="bloom2-copy">{section.body}</p>
            <div className="bloom2-palette" aria-hidden="true">
              <span /><span /><span /><span />
            </div>
          </div>
        </section>
      );
    }

    return (
      <section key={section.id} id={section.id} className="bloom2-interlude">
        <div className="bloom2-interlude-inner">
          <div className="bloom2-note-card bloom2-reveal">
            <p className="bloom2-eyebrow">Un detaliu pentru ziua noastră</p>
            <h2 className="bloom2-title">{section.title}</h2>
            <p className="bloom2-copy">{section.body}</p>
          </div>
        </div>
      </section>
    );
  }

  function renderOrderedSection(id: string) {
    switch (id) {
      case "story":
        return <div key={id}>{renderStory()}</div>;
      case "schedule":
        return <div key={id}>{renderSchedule()}</div>;
      case "gallery":
        return <div key={id}>{renderGallery()}</div>;
      case "location":
        return <div key={id}>{renderLocation()}</div>;
      case "rsvp":
        return <div key={id}>{renderRsvp()}</div>;
      case "guestbook":
        return <div key={id}>{renderGuestbook()}</div>;
      default: {
        const extra = extraSections.find(
          (section) => section.id === id && section.enabled
        );

        return extra ? renderExtra(extra) : null;
      }
    }
  }

  return (
    <>
      <style>{BLOOM_SIGNATURE_V2_CSS}</style>

      {!previewMode && !directOpening && (
        <div
          className={`bloom2-intro ${
            introPhase === "opening" ? "is-opening" : ""
          } ${introPhase === "done" ? "is-done" : ""}`}
          aria-hidden={introPhase === "done"}
        >
          <div className="bloom2-intro-paper" />
          <div className="bloom2-intro-grain" />

          <div
            key={`bloom-envelope-${bloomIdentityKey}`}
            className="bloom2-envelope-real-stage"
          >
            <div className="bloom2-envelope-real-shadow" aria-hidden="true" />

            <div className="bloom2-envelope-real-shell">
              <span className="bloom2-envelope-real-papergrain back-grain" aria-hidden="true" />
              <div className="bloom2-envelope-real-back" aria-hidden="true" />

              <div className="bloom2-envelope-real-letter">
                <div className="bloom2-envelope-real-letter-border" />

                <p className="bloom2-envelope-real-kicker">
                  {document.hero.kicker}
                </p>

                <h1 className="bloom2-envelope-real-names">
                  {bloomCoupleNames}
                </h1>

                <p className="bloom2-envelope-real-date">
                  {document.hero.date_text}
                </p>

                <span className="bloom2-envelope-real-flourish" aria-hidden="true" />
              </div>

              <div className="bloom2-envelope-real-front" aria-hidden="true">
                <span className="bloom2-envelope-real-front-seam seam-left" />
                <span className="bloom2-envelope-real-front-seam seam-right" />
                <span className="bloom2-envelope-real-papergrain front-grain" />
                <span className="bloom2-envelope-real-front-edge" />
              </div>

              <div className="bloom2-envelope-real-flap" aria-hidden="true">
                <span className="bloom2-envelope-real-flap-face flap-front" />
                <span className="bloom2-envelope-real-flap-face flap-liner" />
                <span className="bloom2-envelope-real-flap-edge" />
              </div>

              <button
                type="button"
                className="bloom2-envelope-real-seal"
                onClick={openInvitation}
                aria-label="Rupe sigiliul și deschide invitația Bloom"
              >
                <span className="bloom2-envelope-real-seal-shadow" />
                <span className="bloom2-envelope-real-seal-ring" />
                <span className="bloom2-envelope-real-seal-grain" />
                <strong>{monogram}</strong>
                <small>VELORA</small>
              </button>
            </div>
          </div>

          <p className="bloom2-intro-hint">
            Atinge sigiliul pentru a deschide
          </p>
        </div>
      )}

      <div
        ref={rootRef}
        id="velora-invitation-canvas"
        data-preview-mode={previewMode ? "builder" : "live"}
        data-slug={slug || undefined}
        className={`bloom2-root template-bloom signature-experience signature-bloom-v2 ${deviceClass} ${atmosphereClass}`}
      >
        {musicEnabled && playableMusicTrack && (
          <audio
            ref={musicAudioRef}
            src={playableMusicTrack.src}
            preload="metadata"
            loop={signatureExperience.music.loop}
            onPlay={() => {
              setMusicPlaying(true);
              setMusicBlocked(false);
            }}
            onPause={() => setMusicPlaying(false)}
            onEnded={() => setMusicPlaying(false)}
          />
        )}

        {musicEnabled &&
          signatureExperience.music.player_visible &&
          introPhase === "done" &&
          configuredMusicTrack && (
            <div
              className={`bloom2-music-player ${
                playableMusicTrack
                  ? ""
                  : "is-pending"
              } ${musicPlaying ? "is-playing" : ""}`}
              aria-live="polite"
            >
              <button
                type="button"
                className="bloom2-music-player-button"
                onClick={toggleSignatureMusic}
                disabled={!playableMusicTrack}
                aria-label={
                  playableMusicTrack
                    ? musicPlaying
                      ? "Pauză soundtrack"
                      : "Pornește soundtrack"
                    : "Soundtrack în pregătire"
                }
              >
                <span aria-hidden="true">
                  {playableMusicTrack
                    ? musicPlaying
                      ? "Ⅱ"
                      : "▶"
                    : "♪"}
                </span>
              </button>

              <div className="bloom2-music-player-copy">
                <span className="bloom2-music-player-kicker">
                  Soundtrack
                </span>
                <strong>{configuredMusicTrack.title}</strong>
                <small>
                  {!playableMusicTrack
                    ? "Audio în pregătire"
                    : musicBlocked
                      ? "Apasă Play pentru audio"
                      : musicPlaying
                        ? "Se redă"
                        : "Apasă pentru Play"}
                </small>
              </div>
            </div>
          )}

        <section
          id="hero"
          className={`bloom2-hero ${heroAwake ? "is-awake" : ""}`}
        >
          <div className="bloom2-hero-garden" aria-hidden="true">
            <span className="bloom2-hero-flower bloom2-hero-flower-left" />
            <span className="bloom2-hero-flower bloom2-hero-flower-right" />
            <span className="bloom2-hero-petal p1" />
            <span className="bloom2-hero-petal p2" />
            <span className="bloom2-hero-petal p3" />
          </div>

          <div className="bloom2-hero-frame">
            <p className="bloom2-hero-kicker">{document.hero.kicker}</p>
            <h1 className="bloom2-hero-names">{bloomCoupleNames}</h1>
            <p className="bloom2-hero-date">{document.hero.date_text}</p>

            <button
              type="button"
              className="bloom2-primary"
              onClick={scrollToRsvpSection}
            >
              {document.hero.button_text}
            </button>
          </div>

          <span className="bloom2-scroll-cue">Povestea continuă</span>
        </section>

        {sectionOrder.map(renderOrderedSection)}

        {document.branding.show_velora_signature && (
          <footer className="bloom2-signature">
            <span className="bloom2-signature-prefix">CREAT CU</span>
            <strong className="bloom2-signature-brand">
              VELORA<span>.</span>
            </strong>
          </footer>
        )}
      </div>

      {slug && (
        <PublicRsvpFlow
          open={rsvpOpen}
          onClose={() => setRsvpOpen(false)}
          slug={slug}
          accent="#7e5356"
          accentText="#fffaf5"
          displayFont="Cormorant Garamond"
          bodyFont="DM Sans"
          cardRadius="28px"
          buttonRadius="999px"
        />
      )}

      {lightboxIndex !== null && galleryImages[lightboxIndex] && (
        <button
          type="button"
          aria-label="Închide fotografia"
          onClick={() => setLightboxIndex(null)}
          className="fixed inset-0 z-[99999] grid place-items-center bg-black/80 p-5"
        >
          <img
            src={galleryImages[lightboxIndex]}
            alt={`Galerie ${lightboxIndex + 1}`}
            className="max-h-[90dvh] max-w-[92vw] object-contain shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          />
        </button>
      )}
    </>
  );
}
