export type CollectionSoundtrack = {
  key: string;
  title: string;
  src: string;
  volume: number;
};

const tracks: Record<string, CollectionSoundtrack> = {
  aria: {
    key: "aria",
    title: "Ivory & Lilac",
    src: "/velora/audio/collections/aria-ivory-and-lilac.mp3",
    // Gain is baked into the web export: iOS can ignore audio.volume.
    volume: 1,
  },
};

export function getCollectionSoundtrack(collection: string) {
  return tracks[collection];
}
