import {
  isSignatureMusicTrackKey,
  type SignatureMusicTrackKey,
} from "@/lib/velora/signature-music";

/* VELORA STEP 5.1D.4A — CURATED MUSIC KEY GUARD */

/**
 * VELORA Signature Experience System — configuration contract.
 *
 * This file contains only neutral, reusable runtime/data primitives.
 * Art direction, opening composition and section storytelling remain
 * owned by each Signature renderer (Bloom, Editorial, Maison, ...).
 *
 * Backward compatibility:
 * - the whole config is optional in Invitation Document V1;
 * - old invitations without `experience` resolve to safe defaults;
 * - malformed optional values fall back instead of breaking rendering;
 * - no Supabase schema migration is required because the invitation
 *   document is persisted as the full JSON document.
 */

export type SignatureOpeningMode =
  | "template"
  | "direct";

export type SignatureMotionPreset =
  | "template"
  | "soft"
  | "cinematic"
  | "reduced";

export type SignatureAtmospherePreset =
  | "template"
  | "airy"
  | "romantic"
  | "editorial"
  | "nocturne";

export type SignatureMusicConfigV1 = {
  enabled?: boolean;

  /**
   * Curated VELORA track key.
   * It is intentionally not treated as an arbitrary public URL here.
   */
  track?: SignatureMusicTrackKey | "";

  /**
   * Normalized 0..1.
   */
  volume?: number;

  loop?: boolean;
  player_visible?: boolean;
};

export type SignatureExperienceConfigV1 = {
  version?: 1;
  opening?: SignatureOpeningMode;
  motion?: SignatureMotionPreset;
  atmosphere?: SignatureAtmospherePreset;
  music?: SignatureMusicConfigV1;
};

export type ResolvedSignatureExperienceConfigV1 = {
  version: 1;
  opening: SignatureOpeningMode;
  motion: SignatureMotionPreset;
  atmosphere: SignatureAtmospherePreset;
  music: {
    enabled: boolean;
    track: SignatureMusicTrackKey | "";
    volume: number;
    loop: boolean;
    player_visible: boolean;
  };
};

export const DEFAULT_SIGNATURE_EXPERIENCE_CONFIG: ResolvedSignatureExperienceConfigV1 = {
  version: 1,
  opening: "template",
  motion: "template",
  atmosphere: "template",
  music: {
    enabled: false,
    track: "",
    volume: 0.55,
    loop: true,
    player_visible: true,
  },
};

const OPENING_VALUES = new Set<SignatureOpeningMode>([
  "template",
  "direct",
]);

const MOTION_VALUES = new Set<SignatureMotionPreset>([
  "template",
  "soft",
  "cinematic",
  "reduced",
]);

const ATMOSPHERE_VALUES = new Set<SignatureAtmospherePreset>([
  "template",
  "airy",
  "romantic",
  "editorial",
  "nocturne",
]);

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

function clampVolume(value: unknown) {
  if (typeof value !== "number" || !Number.isFinite(value)) {
    return DEFAULT_SIGNATURE_EXPERIENCE_CONFIG.music.volume;
  }

  return Math.min(1, Math.max(0, value));
}

export function resolveSignatureExperienceConfig(
  value: unknown
): ResolvedSignatureExperienceConfigV1 {
  if (!isRecord(value)) {
    return {
      ...DEFAULT_SIGNATURE_EXPERIENCE_CONFIG,
      music: {
        ...DEFAULT_SIGNATURE_EXPERIENCE_CONFIG.music,
      },
    };
  }

  const opening =
    typeof value.opening === "string" &&
    OPENING_VALUES.has(value.opening as SignatureOpeningMode)
      ? (value.opening as SignatureOpeningMode)
      : DEFAULT_SIGNATURE_EXPERIENCE_CONFIG.opening;

  const motion =
    typeof value.motion === "string" &&
    MOTION_VALUES.has(value.motion as SignatureMotionPreset)
      ? (value.motion as SignatureMotionPreset)
      : DEFAULT_SIGNATURE_EXPERIENCE_CONFIG.motion;

  const atmosphere =
    typeof value.atmosphere === "string" &&
    ATMOSPHERE_VALUES.has(value.atmosphere as SignatureAtmospherePreset)
      ? (value.atmosphere as SignatureAtmospherePreset)
      : DEFAULT_SIGNATURE_EXPERIENCE_CONFIG.atmosphere;

  const music = isRecord(value.music)
    ? value.music
    : {};

  return {
    version: 1,
    opening,
    motion,
    atmosphere,
    music: {
      enabled:
        typeof music.enabled === "boolean"
          ? music.enabled
          : DEFAULT_SIGNATURE_EXPERIENCE_CONFIG.music.enabled,
      track:
        isSignatureMusicTrackKey(music.track)
          ? music.track
          : DEFAULT_SIGNATURE_EXPERIENCE_CONFIG.music.track,
      volume: clampVolume(music.volume),
      loop:
        typeof music.loop === "boolean"
          ? music.loop
          : DEFAULT_SIGNATURE_EXPERIENCE_CONFIG.music.loop,
      player_visible:
        typeof music.player_visible === "boolean"
          ? music.player_visible
          : DEFAULT_SIGNATURE_EXPERIENCE_CONFIG.music.player_visible,
    },
  };
}
