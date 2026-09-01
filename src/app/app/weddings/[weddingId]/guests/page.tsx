import { notFound, redirect } from "next/navigation";

import GuestsRsvpShell, {
  type GuestsPartyModel,
} from "@/components/weddings/GuestsRsvpShell";
import { createClient } from "@/lib/supabase/server";

type GuestsPageProps = {
  params: Promise<{
    weddingId: string;
  }>;
};

function record(value: unknown): Record<string, unknown> | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return null;
  }

  return value as Record<string, unknown>;
}

function extractRsvpDeadline(document: unknown) {
  const root = record(document);
  const sections = record(root?.sections);
  const rsvp = record(sections?.rsvp);

  const date =
    typeof rsvp?.deadline_date === "string"
      ? rsvp.deadline_date
      : null;

  const text =
    typeof rsvp?.deadline_text === "string"
      ? rsvp.deadline_text
      : null;

  return { date, text };
}

export default async function WeddingGuestsPage({
  params,
}: GuestsPageProps) {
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
        title,
        partner_one_name,
        partner_two_name,
        event_date,
        city,
        slug
      `
    )
    .eq("id", weddingId)
    .maybeSingle();

  if (weddingError || !wedding) {
    notFound();
  }

  const [
    invitationResult,
    partiesResult,
    guestsResult,
    assignmentsResult,
    tablesResult,
  ] = await Promise.all([
    supabase
      .from("invitations")
      .select(
        `
          status,
          template_key,
          published_document,
          draft_document
        `
      )
      .eq("wedding_id", weddingId)
      .maybeSingle(),

    supabase
      .from("guest_parties")
      .select(
        `
          id,
          display_name,
          email,
          phone,
          capacity,
          rsvp_status,
          notes,
          invite_token,
          last_response_at,
          created_at,
          updated_at
        `
      )
      .eq("wedding_id", weddingId)
      .order("updated_at", { ascending: false }),

    supabase
      .from("guests")
      .select(
        `
          id,
          party_id,
          full_name,
          attendance_status,
          guest_type,
          menu_choice,
          allergies,
          plus_one,
          created_at,
          updated_at
        `
      )
      .eq("wedding_id", weddingId),

    supabase
      .from("seat_assignments")
      .select("guest_id, table_id")
      .eq("wedding_id", weddingId),

    supabase
      .from("seating_tables")
      .select("id, name")
      .eq("wedding_id", weddingId),
  ]);

  if (partiesResult.error) {
    throw new Error(partiesResult.error.message);
  }

  if (guestsResult.error) {
    throw new Error(guestsResult.error.message);
  }

  const tableNameById = new Map(
    (tablesResult.data ?? []).map((table) => [
      table.id,
      table.name,
    ])
  );

  const tableIdByGuestId = new Map(
    (assignmentsResult.data ?? []).map((assignment) => [
      assignment.guest_id,
      assignment.table_id,
    ])
  );

  const guestsByParty = new Map<
    string,
    GuestsPartyModel["guests"]
  >();

  for (const guest of guestsResult.data ?? []) {
    const tableId = tableIdByGuestId.get(guest.id);
    const current = guestsByParty.get(guest.party_id) ?? [];

    current.push({
      id: guest.id,
      fullName: guest.full_name,
      attendanceStatus: guest.attendance_status,
      guestType: guest.guest_type,
      menuChoice: guest.menu_choice,
      allergies: guest.allergies,
      plusOne: Boolean(guest.plus_one),
      tableName: tableId
        ? tableNameById.get(tableId) ?? null
        : null,
      updatedAt: guest.updated_at,
    });

    guestsByParty.set(guest.party_id, current);
  }

  const parties: GuestsPartyModel[] = (partiesResult.data ?? []).map(
    (party) => ({
      id: party.id,
      displayName: party.display_name,
      email: party.email,
      phone: party.phone,
      capacity: party.capacity,
      rsvpStatus: party.rsvp_status,
      notes: party.notes,
      inviteToken: party.invite_token,
      lastResponseAt: party.last_response_at,
      createdAt: party.created_at,
      updatedAt: party.updated_at,
      guests: guestsByParty.get(party.id) ?? [],
    })
  );

  const invitation = invitationResult.data;
  const invitationPublished =
    invitation?.status === "published" &&
    Boolean(wedding.slug);

  const invitationDocument =
    invitationPublished
      ? invitation?.published_document
      : invitation?.draft_document;

  const deadline = extractRsvpDeadline(invitationDocument);

  const generatedCoupleName = [
    wedding.partner_one_name,
    wedding.partner_two_name,
  ]
    .filter(Boolean)
    .join(" & ");

  const coupleName =
    wedding.title?.trim() ||
    generatedCoupleName ||
    "Nunta mea";

  return (
    <GuestsRsvpShell
      weddingId={weddingId}
      coupleName={coupleName}
      eventDate={wedding.event_date}
      city={wedding.city}
      slug={wedding.slug}
      invitationPublished={invitationPublished}
      templateKey={invitation?.template_key ?? "basic"}
      rsvpDeadlineDate={deadline.date}
      rsvpDeadlineText={deadline.text}
      initialParties={parties}
    />
  );
}
