import { notFound, redirect } from "next/navigation";
import GalleryShell, { type GalleryItem, type GalleryState } from "@/components/weddings/GalleryShell";
import { extractGalleryThemeDocument } from "@/components/weddings/GalleryThemeV54";
import { createClient } from "@/lib/supabase/server";

type Props = { params: Promise<{ weddingId: string }> };

function formatDate(value: string | null) {
  if (!value) return "Dată necompletată";
  return new Intl.DateTimeFormat("ro-RO", { day: "numeric", month: "long", year: "numeric" }).format(new Date(`${value}T12:00:00`));
}


export default async function GalleryPage({ params }: Props) {
  const { weddingId } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const [{ data: wedding, error: weddingError }, { data: plan }, { data: gallery }, { data: invitation }] = await Promise.all([
    supabase.from("weddings").select("id,slug,title,partner_one_name,partner_two_name,event_date,city").eq("id", weddingId).maybeSingle(),
    supabase.rpc("current_wedding_plan", { p_wedding_id: weddingId }),
    supabase.from("galleries").select("id,is_public,allow_guest_uploads,moderation_enabled,show_in_invitation,allow_downloads,updated_at,settings").eq("wedding_id", weddingId).maybeSingle(),
    supabase.from("invitations").select("template_key,status,published_document,draft_document").eq("wedding_id", weddingId).maybeSingle(),
  ]);

  if (weddingError || !wedding) notFound();

  let raw: any[] = [];
  let usedBytes = 0;
  let views7d = 0;
  if (gallery?.id) {
    const { data } = await supabase
      .from("gallery_items")
      .select("id,asset_id,status,source,favorite,caption,created_at,sort_order")
      .eq("gallery_id", gallery.id)
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: true })
      .limit(500);
    raw = data ?? [];
    const { data: sizes } = await supabase.from("media_assets").select("id,size_bytes").eq("wedding_id", weddingId);
    usedBytes = (sizes ?? []).reduce((sum, item) => sum + Number(item.size_bytes ?? 0), 0);
    const since = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString();
    const { count } = await supabase
      .from("gallery_events")
      .select("id", { count: "exact", head: true })
      .eq("gallery_id", gallery.id)
      .eq("event_type", "open")
      .gte("created_at", since);
    views7d = Number(count ?? 0);
  }

  const settings = gallery?.settings && typeof gallery.settings === "object" ? gallery.settings as any : {};
  const state: GalleryState = {
    exists: Boolean(gallery),
    isPublic: Boolean(gallery?.is_public),
    allowGuestUploads: gallery?.allow_guest_uploads ?? true,
    moderationEnabled: gallery?.moderation_enabled ?? true,
    showInInvitation: gallery?.show_in_invitation ?? true,
    allowDownloads: gallery?.allow_downloads ?? true,
    updatedAt: gallery?.updated_at ?? null,
    coverAssetId: typeof settings.cover_asset_id === "string" ? settings.cover_asset_id : null,
    coverMode: settings.cover_mode === "manual" ? "manual" : "auto",
    highlightAssetIds: Array.isArray(settings.highlight_asset_ids) ? settings.highlight_asset_ids.map(String).slice(0, 6) : [],
  };

  const items: GalleryItem[] = raw.map((item, index) => ({
    id: item.id,
    assetId: item.asset_id,
    status: item.status,
    source: item.source,
    favorite: Boolean(item.favorite),
    caption: item.caption,
    createdAt: item.created_at,
    sortOrder: Number(item.sort_order ?? index),
  }));

  const coupleName = wedding.title?.trim() || [wedding.partner_one_name, wedding.partner_two_name].filter(Boolean).join(" & ") || "Nunta mea";
  const invitationPublished = invitation?.status === "published" && Boolean(invitation?.published_document);
  const themeDocument = invitationPublished ? invitation?.published_document : invitation?.draft_document;
  const themeSource: "published" | "draft" | "fallback" = invitationPublished ? "published" : invitation?.draft_document ? "draft" : "fallback";
  const themeInfo = extractGalleryThemeDocument(themeDocument, invitation?.template_key || "basic");

  return <GalleryShell
    weddingId={weddingId}
    slug={wedding.slug}
    coupleName={coupleName}
    eventDateLabel={formatDate(wedding.event_date)}
    city={wedding.city}
    currentPlan={String(plan || "free").toLowerCase() as "free" | "premium" | "pro"}
    templateKey={themeInfo.templateKey}
    templateVariant={themeInfo.variant}
    templateStyle={themeInfo.style}
    invitationPublished={invitationPublished}
    themeSource={themeSource}
    initialGallery={state}
    initialItems={items}
    usedBytes={usedBytes}
    initialViews7d={views7d}
  />;
}
