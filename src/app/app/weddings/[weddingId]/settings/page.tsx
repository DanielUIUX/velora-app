import { notFound, redirect } from "next/navigation";

import WeddingSettingsShell from "@/components/weddings/WeddingSettingsShell";
import { createClient } from "@/lib/supabase/server";

type WeddingSettingsPageProps = {
  params: Promise<{
    weddingId: string;
  }>;
};

type UnknownRecord = Record<string, unknown>;

function asRecord(value: unknown): UnknownRecord {
  if (!value || typeof value !== "object" || Array.isArray(value)) return {};
  return value as UnknownRecord;
}

function asString(value: unknown, fallback = "") {
  return typeof value === "string" ? value : fallback;
}

function asBoolean(value: unknown, fallback: boolean) {
  return typeof value === "boolean" ? value : fallback;
}

function entitlementEnabled(value: unknown) {
  return (
    value === true ||
    (typeof value === "string" && value.toLowerCase() === "true")
  );
}

function templateLabel(key: string | null | undefined) {
  const labels: Record<string, string> = {
    basic: "Velora Basic",
    sage: "Sage Atelier",
    flora: "Rose Garden",
    epoque: "Pearl Editorial",
    noir: "Noir Héritage",
  };

  if (!key) return "Neconfigurat";
  return labels[key] ?? key;
}

export default async function WeddingSettingsPage({
  params,
}: WeddingSettingsPageProps) {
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
      `
        id,
        account_id,
        title,
        partner_one_name,
        partner_two_name,
        event_date,
        timezone,
        city,
        venue_name,
        slug,
        settings
      `
    )
    .eq("id", weddingId)
    .maybeSingle();

  if (weddingError || !wedding) {
    notFound();
  }

  const [
    membershipResult,
    invitationResult,
    planResult,
    publishEntitlementResult,
    guestbookEntitlementResult,
    seatingEntitlementResult,
  ] = await Promise.all([
    supabase
      .from("account_members")
      .select("role")
      .eq("account_id", wedding.account_id)
      .eq("user_id", user.id)
      .maybeSingle(),
    supabase
      .from("invitations")
      .select(
        `
          status,
          template_key,
          published_document,
          published_version
        `
      )
      .eq("wedding_id", weddingId)
      .maybeSingle(),
    supabase.rpc("current_wedding_plan", {
      p_wedding_id: weddingId,
    }),
    supabase.rpc("wedding_entitlement", {
      p_wedding_id: weddingId,
      p_feature_key: "publish_invitation",
    }),
    supabase.rpc("wedding_entitlement", {
      p_wedding_id: weddingId,
      p_feature_key: "guestbook",
    }),
    supabase.rpc("wedding_entitlement", {
      p_wedding_id: weddingId,
      p_feature_key: "seating",
    }),
  ]);

  const invitation = invitationResult.data;
  const role = String(membershipResult.data?.role || "viewer");
  const canEdit = ["owner", "admin", "editor"].includes(role);
  const plan = String(planResult.data || "free").toUpperCase();

  const settings = asRecord(wedding.settings);
  const rsvpSettings = asRecord(settings.rsvp);
  const visibilitySettings = asRecord(settings.visibility);

  const partnerOne = wedding.partner_one_name?.trim() || "";
  const partnerTwo = wedding.partner_two_name?.trim() || "";
  const coupleName =
    wedding.title?.trim() ||
    [partnerOne, partnerTwo].filter(Boolean).join(" & ") ||
    "Nunta mea";

  const publishedSnapshotExists = Boolean(
    invitation?.published_document &&
      Number(invitation?.published_version || 0) > 0
  );

  return (
    <WeddingSettingsShell
      weddingId={weddingId}
      coupleName={coupleName}
      plan={plan}
      templateName={templateLabel(invitation?.template_key)}
      canEdit={canEdit}
      canPublish={entitlementEnabled(publishEntitlementResult.data)}
      guestbookAllowed={entitlementEnabled(guestbookEntitlementResult.data)}
      seatingAllowed={entitlementEnabled(seatingEntitlementResult.data)}
      invitationExists={Boolean(invitation)}
      publishedSnapshotExists={publishedSnapshotExists}
      initial={{
        partnerOne,
        partnerTwo,
        eventDate: wedding.event_date || "",
        city: wedding.city || "",
        venueName: wedding.venue_name || "",
        timezone: wedding.timezone || "Europe/Bucharest",
        slug: wedding.slug || "",
        rsvpDeadline: asString(rsvpSettings.deadline),
        allowGenericRsvp: asBoolean(rsvpSettings.allow_generic, true),
        closeRsvpAfterDeadline: asBoolean(
          rsvpSettings.close_after_deadline,
          false
        ),
        allowRsvpEdit: asBoolean(rsvpSettings.allow_edit, true),
        published: invitation?.status === "published",
        guestbookWeddingDayAvailable:
          entitlementEnabled(guestbookEntitlementResult.data) &&
          asBoolean(visibilitySettings.guestbook_day_available, true),
        galleryPostEventOnly: asBoolean(
          visibilitySettings.gallery_post_event_only,
          true
        ),
      }}
    />
  );
}
