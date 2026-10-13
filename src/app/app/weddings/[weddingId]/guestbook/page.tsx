import {isVeloraInvitationDocumentV1} from "@/lib/velora/invitation";
import { notFound, redirect } from "next/navigation";

import GuestbookShell, {
  type GuestbookEntry,
  type GuestbookOrganizerSettings,
} from "@/components/weddings/GuestbookShell";
import {
  extractBasicHeroReference,
  extractBasicHeroStyle,
  extractGuestbookThemeDocument,
  mediaAssetIdFromVeloraRef,
} from "@/components/weddings/GuestbookThemeV54";
import { createClient } from "@/lib/supabase/server";

type PageProps = {
  params: Promise<{ weddingId: string }>;
};

type PlanCode = "free" | "premium" | "pro";

type SettingsRow = {
  is_enabled: boolean;
  moderation_enabled: boolean;
  availability: string;
  settings: unknown;
  updated_at: string;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

function readText(source: Record<string, unknown>, key: string) {
  return typeof source[key] === "string" ? String(source[key]) : null;
}

function normalizeSettings(row: SettingsRow | null): GuestbookOrganizerSettings {
  const source = row && isRecord(row.settings) ? row.settings : {};
  const lifecycleRaw = readText(source, "lifecycle_state");
  const lifecycle =
    lifecycleRaw === "live" || lifecycleRaw === "after" || lifecycleRaw === "scheduled"
      ? lifecycleRaw
      : "before";

  return {
    exists: Boolean(row),
    enabled: row?.is_enabled ?? false,
    moderationEnabled: row?.moderation_enabled ?? true,
    lifecycle,
    opensAt: readText(source, "opens_at"),
    closesAt: readText(source, "closes_at"),
    updatedAt: row?.updated_at ?? null,
  };
}

function formatDate(value: string | null) {
  if (!value) return "Dată necompletată";
  return new Intl.DateTimeFormat("ro-RO", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(`${value}T12:00:00`));
}

function directImageReference(value: string | null) {
  if (!value) return null;
  if (/^(data:image\/|https?:\/\/|\/api\/|\/storage\/|\/uploads\/)/i.test(value)) return value;
  return null;
}

export default async function GuestbookPage({ params }: PageProps) {
  const { weddingId } = await params;
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const { data: wedding, error: weddingError } = await supabase
    .from("weddings")
    .select("id,slug,title,partner_one_name,partner_two_name,event_date,event_time,city,venue_name")
    .eq("id", weddingId)
    .maybeSingle();

  if (weddingError || !wedding) notFound();

  const [planResult, settingsResult, entriesResult, invitationResult] = await Promise.all([
    supabase.rpc("current_wedding_plan", { p_wedding_id: weddingId }),
    supabase
      .from("guestbook_settings")
      .select("is_enabled,moderation_enabled,availability,settings,updated_at")
      .eq("wedding_id", weddingId)
      .maybeSingle(),
    supabase
      .from("guestbook_entries")
      .select("id,author_name,message,status,favorite,media_asset_id,created_at,moderated_at")
      .eq("wedding_id", weddingId)
      .order("created_at", { ascending: false })
      .limit(250),
    supabase
      .from("invitations")
      .select("template_key,status,draft_document,published_document")
      .eq("wedding_id", weddingId)
      .maybeSingle(),
  ]);

  const plan = String(planResult.data ?? "free").toLowerCase() as PlanCode;
  const canUseGuestbook = plan === "premium" || plan === "pro";

  const generatedName = [wedding.partner_one_name, wedding.partner_two_name].filter(Boolean).join(" & ");
  const coupleName = wedding.title?.trim() || generatedName || "Nunta mea";

  const rawEntries = entriesResult.data ?? [];
  const entryIds = rawEntries.map((entry) => entry.id);
  let mediaRows: Array<{ id: string; entry_id: string; sort_order: number }> = [];

  if (entryIds.length) {
    const mediaResult = await supabase
      .from("guestbook_entry_media")
      .select("id,entry_id,sort_order")
      .in("entry_id", entryIds)
      .order("sort_order", { ascending: true });
    mediaRows = mediaResult.data ?? [];
  }

  const mediaByEntry = new Map<string, string[]>();
  for (const media of mediaRows) {
    const current = mediaByEntry.get(media.entry_id) ?? [];
    current.push(media.id);
    mediaByEntry.set(media.entry_id, current);
  }

  const entries: GuestbookEntry[] = rawEntries.map((row) => ({
    id: row.id,
    authorName: row.author_name,
    message: row.message,
    status: row.status,
    favorite: Boolean(row.favorite),
    mediaAssetId: row.media_asset_id,
    mediaIds: mediaByEntry.get(row.id) ?? [],
    createdAt: row.created_at,
    moderatedAt: row.moderated_at,
  }));

  const invitation = invitationResult.data;
  const invitationPublished = invitation?.status === "published";
  const themeDocument = invitation?.draft_document||invitation?.published_document;
  const themeSource: "published"|"draft"|"fallback"=invitation?.draft_document?"draft":invitation?.published_document?"published":"fallback";

  const themeDocumentInfo = extractGuestbookThemeDocument(themeDocument, invitation?.template_key ?? "basic");
  const heroStyle = themeDocumentInfo.templateKey === "basic" ? extractBasicHeroStyle(themeDocument) : {};
  let heroImage: string | null = null;

  // V54 rule: only Basic uses the free Hero photo. Floral templates keep their own art.
  if (themeDocumentInfo.templateKey === "basic") {
    const heroReference = extractBasicHeroReference(themeDocument);
    const mediaAssetId = mediaAssetIdFromVeloraRef(heroReference);

    if (mediaAssetId) {
      if (themeSource === "published") {
        // Reuse the same safe public media endpoint as the published invitation.
        heroImage = `/api/public/media/${encodeURIComponent(mediaAssetId)}`;
      } else {
        const { data: mediaAsset } = await supabase
          .from("media_assets")
          .select("id,storage_bucket,storage_path")
          .eq("id", mediaAssetId)
          .eq("wedding_id", weddingId)
          .maybeSingle();

        if (mediaAsset?.storage_bucket && mediaAsset?.storage_path) {
          const signed = await supabase.storage
            .from(mediaAsset.storage_bucket)
            .createSignedUrl(mediaAsset.storage_path, 60 * 60);
          heroImage = signed.data?.signedUrl ?? null;
        }
      }
    } else {
      heroImage = directImageReference(heroReference);
    }
  }

  return (
    <GuestbookShell
      weddingId={weddingId}
      slug={wedding.slug}
      coupleName={isVeloraInvitationDocumentV1(themeDocument)?themeDocument.hero.names:coupleName}
      eventDateLabel={isVeloraInvitationDocumentV1(themeDocument)?themeDocument.hero.date_text.split(" · ")[0]:formatDate(wedding.event_date)}
      eventDateRaw={wedding.event_date}
      eventTime={wedding.event_time?.slice(0, 5) ?? null}
      city={wedding.city}
      venueName={wedding.venue_name}
      currentPlan={plan}
      canUseGuestbook={canUseGuestbook}
      templateKey={themeDocumentInfo.templateKey}
      templateVariant={themeDocumentInfo.variant}
      templateStyle={themeDocumentInfo.style as Record<string, unknown>}
      invitationPublished={invitationPublished}
      themeSource={themeSource}
      heroImage={heroImage}
      heroStyle={heroStyle}
      initialSettings={normalizeSettings((settingsResult.data ?? null) as SettingsRow | null)}
      initialEntries={entries}
    />
  );
}
