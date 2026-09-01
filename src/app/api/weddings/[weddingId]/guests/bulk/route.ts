import { NextResponse } from "next/server";

import { createClient } from "@/lib/supabase/server";

type RouteContext = {
  params: Promise<{
    weddingId: string;
  }>;
};

type PartyStatus = "pending" | "confirmed" | "declined";

type PartyRow = {
  id: string;
  display_name: string;
  capacity: number;
  rsvp_status: PartyStatus;
};

type GuestRow = {
  id: string;
  party_id: string;
  attendance_status: "pending" | "attending" | "not_attending";
};

function cleanIds(value: unknown) {
  if (!Array.isArray(value)) {
    return [];
  }

  return Array.from(
    new Set(
      value
        .filter((item): item is string => typeof item === "string")
        .map((item) => item.trim())
        .filter(Boolean)
    )
  ).slice(0, 200);
}

function cleanStatus(value: unknown): PartyStatus | null {
  if (
    value === "pending" ||
    value === "confirmed" ||
    value === "declined"
  ) {
    return value;
  }

  return null;
}

export async function POST(
  request: Request,
  { params }: RouteContext
) {
  const { weddingId } = await params;
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json(
      { ok: false, error: "Trebuie să fii autentificat." },
      { status: 401 }
    );
  }

  let body: Record<string, unknown>;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { ok: false, error: "Datele trimise nu sunt valide." },
      { status: 400 }
    );
  }

  const action = body.action;
  const partyIds = cleanIds(body.partyIds);

  if (partyIds.length === 0) {
    return NextResponse.json(
      { ok: false, error: "Selectează cel puțin o invitație." },
      { status: 422 }
    );
  }

  const { data: wedding, error: weddingError } = await supabase
    .from("weddings")
    .select("id")
    .eq("id", weddingId)
    .maybeSingle();

  if (weddingError) {
    return NextResponse.json(
      { ok: false, error: weddingError.message },
      { status: 500 }
    );
  }

  if (!wedding) {
    return NextResponse.json(
      {
        ok: false,
        error: "Nunta nu a fost găsită sau nu ai acces la ea.",
      },
      { status: 404 }
    );
  }

  const { data: targetParties, error: targetError } = await supabase
    .from("guest_parties")
    .select("id, display_name, capacity, rsvp_status")
    .eq("wedding_id", weddingId)
    .in("id", partyIds);

  if (targetError) {
    return NextResponse.json(
      { ok: false, error: targetError.message },
      { status: 400 }
    );
  }

  const parties = (targetParties ?? []) as PartyRow[];

  if (parties.length !== partyIds.length) {
    return NextResponse.json(
      {
        ok: false,
        error:
          "Una sau mai multe invitații nu există sau nu pot fi editate.",
      },
      { status: 404 }
    );
  }

  if (action === "delete") {
    const { error: deleteError } = await supabase
      .from("guest_parties")
      .delete()
      .eq("wedding_id", weddingId)
      .in("id", partyIds);

    if (deleteError) {
      return NextResponse.json(
        { ok: false, error: deleteError.message },
        { status: 400 }
      );
    }

    return NextResponse.json({
      ok: true,
      action: "delete",
      deletedCount: parties.length,
    });
  }

  if (action !== "status") {
    return NextResponse.json(
      { ok: false, error: "Acțiunea bulk nu este validă." },
      { status: 422 }
    );
  }

  const status = cleanStatus(body.status);

  if (!status) {
    return NextResponse.json(
      { ok: false, error: "Statusul RSVP nu este valid." },
      { status: 422 }
    );
  }

  const now = new Date().toISOString();

  const { error: partyUpdateError } = await supabase
    .from("guest_parties")
    .update({
      rsvp_status: status,
      last_response_at: status === "pending" ? null : now,
    })
    .eq("wedding_id", weddingId)
    .in("id", partyIds);

  if (partyUpdateError) {
    return NextResponse.json(
      { ok: false, error: partyUpdateError.message },
      { status: 400 }
    );
  }

  const { data: existingGuests, error: guestsReadError } = await supabase
    .from("guests")
    .select("id, party_id, attendance_status")
    .eq("wedding_id", weddingId)
    .in("party_id", partyIds);

  if (guestsReadError) {
    return NextResponse.json(
      { ok: false, error: guestsReadError.message },
      { status: 400 }
    );
  }

  const guests = (existingGuests ?? []) as GuestRow[];

  if (status === "declined" || status === "pending") {
    const guestIds = guests.map((guest) => guest.id);

    if (guestIds.length > 0) {
      const { error: seatDeleteError } = await supabase
        .from("seat_assignments")
        .delete()
        .eq("wedding_id", weddingId)
        .in("guest_id", guestIds);

      if (seatDeleteError) {
        return NextResponse.json(
          { ok: false, error: seatDeleteError.message },
          { status: 400 }
        );
      }
    }

    const { error: guestUpdateError } = await supabase
      .from("guests")
      .update({
        attendance_status:
          status === "declined" ? "not_attending" : "pending",
      })
      .eq("wedding_id", weddingId)
      .in("party_id", partyIds);

    if (guestUpdateError) {
      return NextResponse.json(
        { ok: false, error: guestUpdateError.message },
        { status: 400 }
      );
    }
  }

  if (status === "confirmed") {
    const guestsByParty = new Map<string, GuestRow[]>();

    for (const guest of guests) {
      const current = guestsByParty.get(guest.party_id) ?? [];
      current.push(guest);
      guestsByParty.set(guest.party_id, current);
    }

    const guestsToCreate = parties
      .filter((party) => !(guestsByParty.get(party.id)?.length))
      .map((party) => ({
        wedding_id: weddingId,
        party_id: party.id,
        full_name: party.display_name,
        attendance_status: "attending" as const,
        guest_type: "adult" as const,
      }));

    if (guestsToCreate.length > 0) {
      const { error: createError } = await supabase
        .from("guests")
        .insert(guestsToCreate);

      if (createError) {
        return NextResponse.json(
          { ok: false, error: createError.message },
          { status: 400 }
        );
      }
    }

    const firstGuestIdsWithoutAttending = parties
      .map((party) => {
        const partyGuests = guestsByParty.get(party.id) ?? [];
        const hasAttending = partyGuests.some(
          (guest) => guest.attendance_status === "attending"
        );

        return !hasAttending && partyGuests.length > 0
          ? partyGuests[0].id
          : null;
      })
      .filter((id): id is string => Boolean(id));

    if (firstGuestIdsWithoutAttending.length > 0) {
      const { error: confirmGuestError } = await supabase
        .from("guests")
        .update({ attendance_status: "attending" })
        .eq("wedding_id", weddingId)
        .in("id", firstGuestIdsWithoutAttending);

      if (confirmGuestError) {
        return NextResponse.json(
          { ok: false, error: confirmGuestError.message },
          { status: 400 }
        );
      }
    }
  }

  const historyRows = parties.map((party) => ({
    wedding_id: weddingId,
    party_id: party.id,
    source: "manual" as const,
    payload: {
      action: "bulk_status_update",
      status,
      previousStatus: party.rsvp_status,
    },
  }));

  const { error: historyError } = await supabase
    .from("rsvp_responses")
    .insert(historyRows);

  if (historyError) {
    return NextResponse.json(
      { ok: false, error: historyError.message },
      { status: 400 }
    );
  }

  return NextResponse.json({
    ok: true,
    action: "status",
    updatedCount: parties.length,
    status,
  });
}
