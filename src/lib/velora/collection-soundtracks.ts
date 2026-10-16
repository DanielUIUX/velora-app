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
    src: "/velora/audio/collections/aria-ivory-and-lilac.wav",
    volume: 0.24,
  },
};

export function getCollectionSoundtrack(collection: string) {
  return tracks[collection];
}
