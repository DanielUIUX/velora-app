import { NextResponse } from "next/server";

import { createClient } from "@/lib/supabase/server";

type RouteContext = {
  params: Promise<{
    weddingId: string;
  }>;
};

type PartyStatus = "pending" | "confirmed" | "declined";
type GuestStatus = "pending" | "attending" | "not_attending";
type GuestType = "adult" | "child" | "infant";

function cleanText(value: unknown, maxLength = 500) {
  if (typeof value !== "string") {
    return "";
  }

  return value.trim().slice(0, maxLength);
}

function nullableText(value: unknown, maxLength = 500) {
  const text = cleanText(value, maxLength);
  return text || null;
}

function partyStatus(value: unknown): PartyStatus {
  return value === "confirmed" || value === "declined"
    ? value
    : "pending";
}

function guestStatus(value: unknown): GuestStatus {
  return value === "attending" || value === "not_attending"
    ? value
    : "pending";
}

function guestType(value: unknown): GuestType {
  return value === "child" || value === "infant"
    ? value
    : "adult";
}

async function authenticatedWedding(
  weddingId: string
) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return {
      error: NextResponse.json(
        { ok: false, error: "Trebuie să fii autentificat." },
        { status: 401 }
      ),
    };
  }

  const { data: wedding, error } = await supabase
    .from("weddings")
    .select("id")
    .eq("id", weddingId)
    .maybeSingle();

  if (error) {
    return {
      error: NextResponse.json(
        { ok: false, error: error.message },
        { status: 500 }
      ),
    };
  }

  if (!wedding) {
    return {
      error: NextResponse.json(
        {
          ok: false,
          error:
            "Nunta nu a fost găsită sau nu ai drept de editare.",
        },
        { status: 404 }
      ),
    };
  }

  return { supabase, user };
}

async function loadParty(
  supabase: Awaited<ReturnType<typeof createClient>>,
  weddingId: string,
  partyId: string
) {
  const { data: party, error: partyError } = await supabase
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
    .eq("id", partyId)
    .maybeSingle();

  if (partyError || !party) {
    return {
      party: null,
      guests: [],
      error:
        partyError?.message ??
        "Invitatul nu a fost găsit.",
    };
  }

  const { data: guests, error: guestsError } = await supabase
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
    .eq("wedding_id", weddingId)
    .eq("party_id", partyId)
    .order("created_at", { ascending: true });

  return {
    party,
    guests: guests ?? [],
    error: guestsError?.message ?? null,
  };
}

export async function POST(
  request: Request,
  { params }: RouteContext
) {
  const { weddingId } = await params;
  const auth = await authenticatedWedding(weddingId);

  if ("error" in auth) {
    return auth.error;
  }

  const { supabase, user } = auth;

  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { ok: false, error: "Datele trimise nu sunt valide." },
      { status: 400 }
    );
  }

  const displayName = cleanText(body.displayName, 160);
  const capacity = Math.min(
    12,
    Math.max(1, Number(body.capacity) || 1)
  );
  const status = partyStatus(body.rsvpStatus);

  if (!displayName) {
    return NextResponse.json(
      {
        ok: false,
        error: "Completează numele invitatului / familiei.",
      },
      { status: 422 }
    );
  }

  const { data: party, error: partyError } = await supabase
    .from("guest_parties")
    .insert({
      wedding_id: weddingId,
      display_name: displayName,
      email: nullableText(body.email, 254),
      phone: nullableText(body.phone, 60),
      capacity,
      rsvp_status: status,
      notes: nullableText(body.notes, 1200),
      last_response_at:
        status === "pending"
          ? null
          : new Date().toISOString(),
    })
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
    .single();

  if (partyError || !party) {
    return NextResponse.json(
      {
        ok: false,
        error:
          partyError?.message ??
          "Invitatul nu a putut fi salvat.",
      },
      { status: 400 }
    );
  }

  if (status === "confirmed") {
    const { error: guestError } = await supabase
      .from("guests")
      .insert({
        wedding_id: weddingId,
        party_id: party.id,
        full_name: displayName,
        attendance_status: "attending",
        guest_type: "adult",
      });

    if (guestError) {
      await supabase
        .from("guest_parties")
        .delete()
        .eq("id", party.id)
        .eq("wedding_id", weddingId);

      return NextResponse.json(
        { ok: false, error: guestError.message },
        { status: 400 }
      );
    }
  }

  if (status !== "pending") {
    await supabase.from("rsvp_responses").insert({
      wedding_id: weddingId,
      party_id: party.id,
      source: "manual",
      payload: {
        status,
        capacity,
        action: "party_created",
      },
    });
  }

  await supabase.from("wedding_milestones").upsert(
    {
      wedding_id: weddingId,
      milestone_key: "guests_added",
      completed_by: user.id,
    },
    {
      onConflict: "wedding_id,milestone_key",
      ignoreDuplicates: true,
    }
  );

  const loaded = await loadParty(
    supabase,
    weddingId,
    party.id
  );

  return NextResponse.json({
    ok: true,
    party: loaded.party,
    guests: loaded.guests,
  });
}

export async function PATCH(
  request: Request,
  { params }: RouteContext
) {
  const { weddingId } = await params;
  const auth = await authenticatedWedding(weddingId);

  if ("error" in auth) {
    return auth.error;
  }

  const { supabase } = auth;

  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { ok: false, error: "Datele trimise nu sunt valide." },
      { status: 400 }
    );
  }

  if (body.entity === "guest") {
    const guestId = cleanText(body.guestId, 80);
    const partyId = cleanText(body.partyId, 80);
    const fullName = cleanText(body.fullName, 160);

    if (!guestId || !partyId || !fullName) {
      return NextResponse.json(
        {
          ok: false,
          error: "Datele persoanei sunt incomplete.",
        },
        { status: 422 }
      );
    }

    const { error: guestUpdateError } = await supabase
      .from("guests")
      .update({
        full_name: fullName,
        attendance_status: guestStatus(
          body.attendanceStatus
        ),
        guest_type: guestType(body.guestType),
        menu_choice: nullableText(body.menuChoice, 120),
        allergies: nullableText(body.allergies, 500),
      })
      .eq("wedding_id", weddingId)
      .eq("party_id", partyId)
      .eq("id", guestId);

    if (guestUpdateError) {
      return NextResponse.json(
        { ok: false, error: guestUpdateError.message },
        { status: 400 }
      );
    }

    const { data: partyGuests, error: partyGuestsError } =
      await supabase
        .from("guests")
        .select("attendance_status")
        .eq("wedding_id", weddingId)
        .eq("party_id", partyId);

    if (partyGuestsError) {
      return NextResponse.json(
        { ok: false, error: partyGuestsError.message },
        { status: 400 }
      );
    }

    const statuses = partyGuests ?? [];
    const hasAttending = statuses.some(
      (item) => item.attendance_status === "attending"
    );
    const allDeclined =
      statuses.length > 0 &&
      statuses.every(
        (item) =>
          item.attendance_status === "not_attending"
      );

    const nextPartyStatus: PartyStatus = hasAttending
      ? "confirmed"
      : allDeclined
        ? "declined"
        : "pending";

    await supabase
      .from("guest_parties")
      .update({
        rsvp_status: nextPartyStatus,
        last_response_at:
          nextPartyStatus === "pending"
            ? null
            : new Date().toISOString(),
      })
      .eq("wedding_id", weddingId)
      .eq("id", partyId);

    await supabase.from("rsvp_responses").insert({
      wedding_id: weddingId,
      party_id: partyId,
      source: "manual",
      payload: {
        action: "guest_updated",
        guestId,
        status: nextPartyStatus,
      },
    });

    const loaded = await loadParty(
      supabase,
      weddingId,
      partyId
    );

    return NextResponse.json({
      ok: true,
      party: loaded.party,
      guests: loaded.guests,
    });
  }

  const partyId = cleanText(body.partyId, 80);
  const displayName = cleanText(body.displayName, 160);
  const capacity = Math.min(
    12,
    Math.max(1, Number(body.capacity) || 1)
  );
  const status = partyStatus(body.rsvpStatus);

  if (!partyId || !displayName) {
    return NextResponse.json(
      {
        ok: false,
        error: "Datele invitatului sunt incomplete.",
      },
      { status: 422 }
    );
  }

  const { data: existingParty, error: existingPartyError } =
    await supabase
      .from("guest_parties")
      .select("id, display_name")
      .eq("wedding_id", weddingId)
      .eq("id", partyId)
      .maybeSingle();

  if (existingPartyError || !existingParty) {
    return NextResponse.json(
      {
        ok: false,
        error:
          existingPartyError?.message ??
          "Invitatul nu a fost găsit.",
      },
      { status: 404 }
    );
  }

  const { error: updateError } = await supabase
    .from("guest_parties")
    .update({
      display_name: displayName,
      email: nullableText(body.email, 254),
      phone: nullableText(body.phone, 60),
      capacity,
      rsvp_status: status,
      notes: nullableText(body.notes, 1200),
      last_response_at:
        status === "pending"
          ? null
          : new Date().toISOString(),
    })
    .eq("wedding_id", weddingId)
    .eq("id", partyId);

  if (updateError) {
    return NextResponse.json(
      { ok: false, error: updateError.message },
      { status: 400 }
    );
  }

  const { data: existingGuests, error: guestsError } =
    await supabase
      .from("guests")
      .select("id, full_name")
      .eq("wedding_id", weddingId)
      .eq("party_id", partyId)
      .order("created_at", { ascending: true });

  if (guestsError) {
    return NextResponse.json(
      { ok: false, error: guestsError.message },
      { status: 400 }
    );
  }

  if (status === "confirmed" && !existingGuests?.length) {
    await supabase.from("guests").insert({
      wedding_id: weddingId,
      party_id: partyId,
      full_name: displayName,
      attendance_status: "attending",
      guest_type: "adult",
    });
  } else if (status === "declined" && existingGuests?.length) {
    await supabase
      .from("guests")
      .update({ attendance_status: "not_attending" })
      .eq("wedding_id", weddingId)
      .eq("party_id", partyId);
  } else if (status === "pending" && existingGuests?.length) {
    await supabase
      .from("guests")
      .update({ attendance_status: "pending" })
      .eq("wedding_id", weddingId)
      .eq("party_id", partyId);
  }

  if (
    existingGuests?.length === 1 &&
    existingGuests[0].full_name === existingParty.display_name
  ) {
    await supabase
      .from("guests")
      .update({ full_name: displayName })
      .eq("id", existingGuests[0].id)
      .eq("wedding_id", weddingId);
  }

  await supabase.from("rsvp_responses").insert({
    wedding_id: weddingId,
    party_id: partyId,
    source: "manual",
    payload: {
      action: "party_updated",
      status,
      capacity,
    },
  });

  const loaded = await loadParty(
    supabase,
    weddingId,
    partyId
  );

  return NextResponse.json({
    ok: true,
    party: loaded.party,
    guests: loaded.guests,
  });
}

export async function DELETE(
  request: Request,
  { params }: RouteContext
) {
  const { weddingId } = await params;
  const auth = await authenticatedWedding(weddingId);

  if ("error" in auth) {
    return auth.error;
  }

  const { supabase } = auth;

  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { ok: false, error: "Datele trimise nu sunt valide." },
      { status: 400 }
    );
  }

  const partyId = cleanText(body.partyId, 80);

  if (!partyId) {
    return NextResponse.json(
      { ok: false, error: "Invitatul nu a fost identificat." },
      { status: 422 }
    );
  }

  const { error } = await supabase
    .from("guest_parties")
    .delete()
    .eq("wedding_id", weddingId)
    .eq("id", partyId);

  if (error) {
    return NextResponse.json(
      { ok: false, error: error.message },
      { status: 400 }
    );
  }

  return NextResponse.json({ ok: true });
}
