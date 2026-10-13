import {invitationIdentity} from "@/lib/velora/collection-identity";
import {isVeloraInvitationDocumentV1} from "@/lib/velora/invitation";
import { notFound, redirect } from "next/navigation";

import QrSeatingShell, {
  type OrganizerQrActivity,
  type OrganizerQrSettings,
  type OrganizerQrState,
} from "@/components/weddings/QrSeatingShell";
import { createClient } from "@/lib/supabase/server";

type PageProps = {
  params: Promise<{
    weddingId: string;
  }>;
};

type PlanCode = "free" | "premium" | "pro";

type QrRow = {
  status: "draft" | "active";
  public_token: string;
  activated_at: string | null;
  updated_at: string;
  settings: unknown;
};

const DEFAULT_QR_SETTINGS: OrganizerQrSettings = {
  fuzzy: true,
  tablemates: true,
  map: true,
  privacy: true,
  mask: false,
  live: true,
  accessMode: "draft",
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

function readBoolean(
  source: Record<string, unknown>,
  key: string,
  fallback: boolean
) {
  return typeof source[key] === "boolean" ? source[key] : fallback;
}

function normalizeSettings(value: unknown): OrganizerQrSettings {
  const source = isRecord(value) ? value : {};
  const accessMode = source.access_mode === "private" ? "private" : "draft";

  return {
    fuzzy: readBoolean(source, "fuzzy", true),
    tablemates: readBoolean(source, "tablemates", true),
    map: readBoolean(source, "map", true),
    // Privacy stays forced on: menu/allergies are never part of public QR RPCs.
    privacy: true,
    mask: readBoolean(source, "mask", false),
    live: readBoolean(source, "live", true),
    accessMode,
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

function formatTime(value: string | null) {
  if (!value) return null;
  return value.slice(0, 5);
}

export default async function QrSeatingPage({ params }: PageProps) {
  const { weddingId } = await params;
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data: wedding, error: weddingError } = await supabase
    .from("weddings")
    .select(
      "id,title,partner_one_name,partner_two_name,event_date,event_time,city,venue_name"
    )
    .eq("id", weddingId)
    .maybeSingle();

  if (weddingError || !wedding) {
    notFound();
  }

  const since24h = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();

  const [
    planResult,
    statsResult,
    qrResult,
    scans24hResult,
    searchCountResult,
    foundCountResult,
    recentActivityResult,
    invitationResult,
  ] = await Promise.all([
    supabase.rpc("current_wedding_plan", {
      p_wedding_id: weddingId,
    }),
    supabase
      .from("wedding_stats")
      .select("confirmed_guests,seated_guests,table_count")
      .eq("wedding_id", weddingId)
      .maybeSingle(),
    supabase
      .from("qr_seating_settings")
      .select("status,public_token,activated_at,updated_at,settings")
      .eq("wedding_id", weddingId)
      .maybeSingle(),
    supabase
      .from("qr_seating_events")
      .select("id", { count: "exact", head: true })
      .eq("wedding_id", weddingId)
      .eq("event_type", "open")
      .gte("created_at", since24h),
    supabase
      .from("qr_seating_events")
      .select("id", { count: "exact", head: true })
      .eq("wedding_id", weddingId)
      .eq("event_type", "search"),
    supabase
      .from("qr_seating_events")
      .select("id", { count: "exact", head: true })
      .eq("wedding_id", weddingId)
      .eq("event_type", "found"),
    supabase
      .from("qr_seating_events")
      .select("id,event_type,created_at,metadata")
      .eq("wedding_id", weddingId)
      .order("created_at", { ascending: false })
      .limit(8),
    supabase.from("invitations").select("draft_document,published_document").eq("wedding_id",weddingId).maybeSingle(),
  ]);

  const plan = String(planResult.data ?? "free").toLowerCase() as PlanCode;
  const canUseQr = plan === "pro";
  const stats = statsResult.data;
  const qrRow = (qrResult.data ?? null) as QrRow | null;
  const initialSettings = qrRow
    ? normalizeSettings(qrRow.settings)
    : DEFAULT_QR_SETTINGS;

  let initialState: OrganizerQrState = "not_generated";
  if (qrRow?.status === "active") {
    initialState = "active";
  } else if (qrRow) {
    initialState = initialSettings.accessMode === "private" ? "private" : "draft";
  }

  const generatedName = [wedding.partner_one_name, wedding.partner_two_name]
    .filter(Boolean)
    .join(" & ");
  const coupleName = wedding.title?.trim() || generatedName || "Nunta mea";

  const confirmedGuests = Number(stats?.confirmed_guests ?? 0);
  const seatedGuests = Number(stats?.seated_guests ?? 0);
  const unseatedGuests = Math.max(confirmedGuests - seatedGuests, 0);
  const searchCount = Number(searchCountResult.count ?? 0);
  const foundCount = Number(foundCountResult.count ?? 0);

  const activities: OrganizerQrActivity[] = (recentActivityResult.data ?? []).map(
    (row) => ({
      id: String(row.id),
      type: String(row.event_type) as OrganizerQrActivity["type"],
      createdAt: row.created_at,
      metadata: isRecord(row.metadata) ? row.metadata : {},
    })
  );

  const invitationDocument=invitationResult.data?.draft_document||invitationResult.data?.published_document;
  const selectedDocument=isVeloraInvitationDocumentV1(invitationDocument)?invitationDocument:null;
  return (
    <QrSeatingShell
      weddingId={weddingId}
      collectionTheme={invitationIdentity(invitationDocument)}
      coupleName={selectedDocument?.hero.names||coupleName}
      eventDateLabel={selectedDocument?.hero.date_text||formatDate(wedding.event_date)}
      eventDateRaw={selectedDocument?.hero.event_date||wedding.event_date}
      eventTime={formatTime(wedding.event_time)}
      city={wedding.city}
      venueName={selectedDocument?.sections.location.venue_name||wedding.venue_name}
      currentPlan={plan}
      canUseQr={canUseQr}
      initialQr={{
        state: initialState,
        token: qrRow?.public_token ?? null,
        activatedAt: qrRow?.activated_at ?? null,
        updatedAt: qrRow?.updated_at ?? null,
        settings: initialSettings,
      }}
      stats={{
        confirmedGuests,
        seatedGuests,
        unseatedGuests,
        tableCount: Number(stats?.table_count ?? 0),
        scans24h: Number(scans24hResult.count ?? 0),
        searchCount,
        foundCount,
      }}
      initialActivity={activities}
    />
  );
}
