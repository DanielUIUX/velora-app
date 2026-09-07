/**
 * VELORA Signature System — shared public invitation media runtime.
 *
 * Shared responsibility:
 * - resolve persisted `velora-media:<assetId>` references;
 * - prefer an already supplied public/signed URL when available;
 * - fall back to the protected public media endpoint in LIVE;
 * - optionally support the legacy `media:` / `asset:` reference forms.
 *
 * Art direction stays inside each invitation renderer.
 */

export type PublicInvitationMediaAsset = {
  id: string;
  url?: string | null;
};

export type PublicInvitationMediaResolverOptions = {
  legacyPrefixes?: boolean;
};

export const VELORA_MEDIA_REF_PREFIX = "velora-media:";

export function getPublicInvitationMediaAssetId(
  raw: string | null | undefined,
  options: PublicInvitationMediaResolverOptions = {}
) {
  const value = raw?.trim() || "";

  if (!value) {
    return null;
  }

  if (value.startsWith(VELORA_MEDIA_REF_PREFIX)) {
    return value.slice(VELORA_MEDIA_REF_PREFIX.length) || null;
  }

  if (options.legacyPrefixes && /^(?:media|asset):/i.test(value)) {
    return value.replace(/^(?:media|asset):/i, "") || null;
  }

  return null;
}

export function createPublicInvitationMediaResolver(
  mediaAssets: PublicInvitationMediaAsset[] = [],
  options: PublicInvitationMediaResolverOptions = {}
) {
  const byId = new Map(
    mediaAssets
      .filter((asset) => Boolean(asset.id))
      .map((asset) => [asset.id, asset.url || ""] as const)
  );

  return (raw: string | null | undefined) => {
    const value = raw?.trim() || "";

    if (!value) {
      return "";
    }

    const assetId = getPublicInvitationMediaAssetId(value, options);

    // Ordinary URLs / paths are already usable and must stay untouched.
    if (!assetId) {
      return value;
    }

    return (
      byId.get(assetId) ||
      `/api/public/media/${encodeURIComponent(assetId)}`
    );
  };
}
