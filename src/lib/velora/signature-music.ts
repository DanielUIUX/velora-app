/**
 * VELORA Signature Music — curated catalog foundation.
 *
 * Important:
 * - configuration stores a stable track KEY, never an arbitrary public URL;
 * - playback/runtime side effects do NOT belong in this file;
 * - audio assets are intentionally separate from metadata/licensing;
 * - the current catalog reserves the official VELORA Signature slots.
 *
 * STEP 5.1D.4A does not ship audio files yet.
 * Before playback runtime is enabled, licensed/mastered assets must be placed
 * at the declared public paths and the catalog status changed to "ready".
 */

export type SignatureMusicTrackKey =
  | "bloom-piano"
  | "garden-vows"
  | "nocturne-strings";

export type SignatureMusicTrackMood =
  | "romantic"
  | "airy"
  | "cinematic"
  | "nocturne";

export type SignatureMusicTrackStatus =
  | "pending"
  | "ready";

export type SignatureMusicTrackDefinition = {
  key: SignatureMusicTrackKey;
  title: string;
  label: string;
  mood: SignatureMusicTrackMood;
  src: string;
  status: SignatureMusicTrackStatus;
  attribution?: string;
};

export const SIGNATURE_MUSIC_TRACKS: readonly SignatureMusicTrackDefinition[] = [
  {
    key: "bloom-piano",
    title: "Bloom Piano",
    label: "Pian intim · romantic",
    mood: "romantic",
    src: "/velora/audio/signature/bloom-piano.mp3",
    status: "pending",
  },
  {
    key: "garden-vows",
    title: "Garden Vows",
    label: "Ambient luminos · airy",
    mood: "airy",
    src: "/velora/audio/signature/garden-vows.mp3",
    status: "pending",
  },
  {
    key: "nocturne-strings",
    title: "Nocturne Strings",
    label: "Strings cinematic · nocturne",
    mood: "nocturne",
    src: "/velora/audio/signature/nocturne-strings.mp3",
    status: "pending",
  },
] as const;

const SIGNATURE_MUSIC_TRACK_MAP = new Map<
  SignatureMusicTrackKey,
  SignatureMusicTrackDefinition
>(
  SIGNATURE_MUSIC_TRACKS.map((track) => [track.key, track])
);

export function isSignatureMusicTrackKey(
  value: unknown
): value is SignatureMusicTrackKey {
  return (
    typeof value === "string" &&
    SIGNATURE_MUSIC_TRACK_MAP.has(value as SignatureMusicTrackKey)
  );
}

export function getSignatureMusicTrack(
  key: unknown
): SignatureMusicTrackDefinition | null {
  if (!isSignatureMusicTrackKey(key)) return null;

  return SIGNATURE_MUSIC_TRACK_MAP.get(key) || null;
}

export function resolvePlayableSignatureMusicTrack(
  key: unknown
): SignatureMusicTrackDefinition | null {
  const track = getSignatureMusicTrack(key);

  if (!track || track.status !== "ready") {
    return null;
  }

  return track;
}

export const DEFAULT_SIGNATURE_MUSIC_TRACK_KEY: SignatureMusicTrackKey =
  "bloom-piano";
