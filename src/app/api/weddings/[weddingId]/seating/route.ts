import { NextResponse } from "next/server";

import { createClient } from "@/lib/supabase/server";

type RouteContext = {
  params: Promise<{
    weddingId: string;
  }>;
};

type PlanCode = "free" | "premium" | "pro";
type GuestType = "adult" | "child" | "infant";

type SupabaseServerClient = Awaited<ReturnType<typeof createClient>>;

function cleanText(value: unknown, maxLength = 200) {
  return typeof value === "string"
    ? value.trim().slice(0, maxLength)
    : "";
}

function cleanUuidList(value: unknown) {
  if (!Array.isArray(value)) return [];

  return [
    ...new Set(
      value
        .filter((item): item is string => typeof item === "string")
        .map((item) => item.trim())
        .filter(Boolean)
    ),
  ].slice(0, 500);
}

function numberValue(
  value: unknown,
  fallback: number,
  min: number,
  max: number
) {
  const parsed = Number(value);
  if (!Number.isFinite(parsed)) return fallback;
  return Math.min(max, Math.max(min, parsed));
}

function tableShape(value: unknown) {
  return value === "rectangle" ||
    value === "square" ||
    value === "oval"
    ? value
    : "round";
}

function asGuestType(value: unknown): GuestType {
  return value === "child" || value === "infant"
    ? value
    : "adult";
}

function asPlanCode(value: unknown): PlanCode {
  return value === "premium" || value === "pro"
    ? value
    : "free";
}

function entitlementEnabled(value: unknown) {
  return value === true ||
    (typeof value === "string" && value.toLowerCase() === "true");
}

function jsonRecord(value: unknown): Record<string, unknown> {
  return value && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : {};
}

function seatingErrorMessage(message: string) {
  if (message.includes("SEATING_TABLE_FULL")) {
    return "Masa nu mai are suficiente locuri libere.";
  }

  if (message.includes("SEATING_GUEST_NOT_ATTENDING")) {
    return "Unul dintre invitați nu mai este confirmat pentru participare.";
  }

  if (message.includes("SEATING_TABLE_NOT_FOUND")) {
    return "Masa nu mai există.";
  }

  if (
    message.includes("SEATING_FORBIDDEN") ||
    message.includes("SEATING_AUTH_REQUIRED")
  ) {
    return "Nu ai dreptul să modifici acest plan al meselor.";
  }

  return message;
}

async function authenticatedWedding(weddingId: string) {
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
            "Nunta nu a fost găsită sau nu ai drept de acces.",
        },
        { status: 404 }
      ),
    };
  }

  const { data: seatingEntitlement, error: entitlementError } =
    await supabase.rpc("wedding_entitlement", {
      p_wedding_id: weddingId,
      p_feature_key: "seating",
    });

  if (entitlementError) {
    return {
      error: NextResponse.json(
        { ok: false, error: entitlementError.message },
        { status: 500 }
      ),
    };
  }

  if (!entitlementEnabled(seatingEntitlement)) {
    return {
      error: NextResponse.json(
        {
          ok: false,
          error:
            "Planul Meselor necesită planul PREMIUM sau PRO.",
        },
        { status: 403 }
      ),
    };
  }

  return { supabase, user };
}

async function loadState(
  supabase: SupabaseServerClient,
  weddingId: string
) {
  const [
    partiesResult,
    guestsResult,
    tablesResult,
    assignmentsResult,
    roomObjectsResult,
  ] = await Promise.all([
      supabase
        .from("guest_parties")
        .select("id, display_name")
        .eq("wedding_id", weddingId),

      supabase
        .from("guests")
        .select(
          `
            id,
            party_id,
            full_name,
            guest_type,
            menu_choice,
            allergies,
            attendance_status
          `
        )
        .eq("wedding_id", weddingId)
        .eq("attendance_status", "attending")
        .order("created_at", { ascending: true }),

      supabase
        .from("seating_tables")
        .select(
          `
            id,
            name,
            shape,
            capacity,
            x,
            y,
            rotation,
            width,
            height,
            sort_order
          `
        )
        .eq("wedding_id", weddingId)
        .order("sort_order", { ascending: true })
        .order("created_at", { ascending: true }),

      supabase
        .from("seat_assignments")
        .select("guest_id, table_id, seat_index")
        .eq("wedding_id", weddingId),

      supabase
        .from("seating_room_objects")
        .select("object_type, label, x, y, rotation, width, height, metadata")
        .eq("wedding_id", weddingId)
        .order("created_at", { ascending: true }),
    ]);

  const error =
    partiesResult.error ??
    guestsResult.error ??
    tablesResult.error ??
    assignmentsResult.error ??
    roomObjectsResult.error;

  if (error) {
    throw new Error(error.message);
  }

  const partyNameById = new Map(
    (partiesResult.data ?? []).map((party) => [
      party.id,
      party.display_name,
    ])
  );

  const tableIdByGuestId = new Map(
    (assignmentsResult.data ?? []).map((assignment) => [
      assignment.guest_id,
      assignment.table_id,
    ])
  );

  const seatIndexByGuestId = new Map(
    (assignmentsResult.data ?? []).map((assignment) => [
      assignment.guest_id,
      assignment.seat_index,
    ])
  );

  return {
    tables: (tablesResult.data ?? []).map((table) => ({
      id: table.id,
      name: table.name,
      shape: table.shape,
      capacity: Number(table.capacity) || 1,
      x: Number(table.x) || 0,
      y: Number(table.y) || 0,
      rotation: Number(table.rotation) || 0,
      width:
        table.width === null ? null : Number(table.width),
      height:
        table.height === null ? null : Number(table.height),
      sortOrder: Number(table.sort_order) || 0,
    })),
    people: (guestsResult.data ?? []).map((guest) => ({
      id: guest.id,
      partyId: guest.party_id,
      partyName:
        partyNameById.get(guest.party_id) ?? "Invitație",
      fullName: guest.full_name,
      guestType: asGuestType(guest.guest_type),
      menuChoice: guest.menu_choice,
      allergies: guest.allergies,
      tableId: tableIdByGuestId.get(guest.id) ?? null,
      seatIndex: seatIndexByGuestId.get(guest.id) ?? null,
    })),
    roomObjects: (roomObjectsResult.data ?? []).map((object) => {
      const metadata = jsonRecord(object.metadata);
      return {
        objectType: object.object_type,
        label: object.label || object.object_type,
        x: Number(object.x) || 0,
        y: Number(object.y) || 0,
        width: Number(object.width) || 0,
        height: Number(object.height) || 0,
        rotation: Number(object.rotation) || 0,
        visible: metadata.visible !== false,
      };
    }),
  };
}

async function markSeatingStarted(
  supabase: SupabaseServerClient,
  weddingId: string,
  userId: string
) {
  await supabase.from("wedding_milestones").upsert(
    {
      wedding_id: weddingId,
      milestone_key: "seating_configured",
      completed_by: userId,
    },
    {
      onConflict: "wedding_id,milestone_key",
      ignoreDuplicates: true,
    }
  );
}

async function assignGuests(
  supabase: SupabaseServerClient,
  weddingId: string,
  tableId: string,
  guestIds: string[]
) {
  const { error } = await supabase.rpc(
    "velora_assign_guests_to_table",
    {
      p_wedding_id: weddingId,
      p_table_id: tableId,
      p_guest_ids: guestIds,
    }
  );

  if (error) {
    throw new Error(seatingErrorMessage(error.message));
  }
}

export async function GET(
  _request: Request,
  { params }: RouteContext
) {
  const { weddingId } = await params;
  const auth = await authenticatedWedding(weddingId);

  if ("error" in auth) return auth.error;

  try {
    const state = await loadState(auth.supabase, weddingId);
    return NextResponse.json({ ok: true, state });
  } catch (error) {
    return NextResponse.json(
      {
        ok: false,
        error:
          error instanceof Error
            ? error.message
            : "Planul meselor nu a putut fi încărcat.",
      },
      { status: 500 }
    );
  }
}

export async function POST(
  request: Request,
  { params }: RouteContext
) {
  const { weddingId } = await params;
  const auth = await authenticatedWedding(weddingId);

  if ("error" in auth) return auth.error;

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

  const action = cleanText(body.action, 50);

  try {
    if (action === "create_table") {
      const name = cleanText(body.name, 100);
      const capacity = Math.round(
        numberValue(body.capacity, 8, 2, 20)
      );
      const shape = tableShape(body.shape);

      if (!name) {
        return NextResponse.json(
          { ok: false, error: "Completează numele mesei." },
          { status: 422 }
        );
      }

      const { data: existingTables, error: countError } =
        await supabase
          .from("seating_tables")
          .select("id, sort_order")
          .eq("wedding_id", weddingId)
          .order("sort_order", { ascending: false });

      if (countError) throw new Error(countError.message);

      const index = existingTables?.length ?? 0;
      const positions = [
        { x: 135, y: 275 },
        { x: 835, y: 275 },
        { x: 135, y: 555 },
        { x: 835, y: 555 },
        { x: 485, y: 595 },
        { x: 485, y: 275 },
        { x: 300, y: 430 },
        { x: 670, y: 430 },
      ];
      const pos = positions[index % positions.length];
      const nextSortOrder =
        (existingTables?.[0]?.sort_order ?? -1) + 1;

      const { error: insertError } = await supabase
        .from("seating_tables")
        .insert({
          wedding_id: weddingId,
          name,
          capacity,
          shape,
          x: pos.x,
          y: pos.y,
          sort_order: nextSortOrder,
        });

      if (insertError) throw new Error(insertError.message);

      await markSeatingStarted(supabase, weddingId, user.id);
    } else if (action === "assign_guests") {
      const tableId = cleanText(body.tableId, 80);
      const guestIds = cleanUuidList(body.guestIds);

      if (!tableId || guestIds.length === 0) {
        return NextResponse.json(
          {
            ok: false,
            error: "Alege invitații și masa.",
          },
          { status: 422 }
        );
      }

      await assignGuests(
        supabase,
        weddingId,
        tableId,
        guestIds
      );
    } else if (action === "unassign_guests") {
      const guestIds = cleanUuidList(body.guestIds);

      const { error } = await supabase.rpc(
        "velora_unassign_guests",
        {
          p_wedding_id: weddingId,
          p_guest_ids: guestIds,
        }
      );

      if (error) {
        throw new Error(seatingErrorMessage(error.message));
      }
    } else if (action === "assign_guest_to_seat") {
      const guestId = cleanText(body.guestId, 80);
      const tableId = cleanText(body.tableId, 80);
      const seatIndex = Math.round(numberValue(body.seatIndex, 0, 0, 199));

      if (!guestId || !tableId) {
        return NextResponse.json(
          { ok: false, error: "Invitatul sau masa nu au fost identificate." },
          { status: 422 }
        );
      }

      const [{ data: table, error: tableError }, { data: assignment, error: assignmentError }] =
        await Promise.all([
          supabase
            .from("seating_tables")
            .select("id, capacity")
            .eq("wedding_id", weddingId)
            .eq("id", tableId)
            .maybeSingle(),
          supabase
            .from("seat_assignments")
            .select("id, table_id, seat_index")
            .eq("wedding_id", weddingId)
            .eq("guest_id", guestId)
            .maybeSingle(),
        ]);

      if (tableError) throw new Error(tableError.message);
      if (assignmentError) throw new Error(assignmentError.message);
      if (!table) {
        return NextResponse.json(
          { ok: false, error: "Masa nu mai există." },
          { status: 404 }
        );
      }
      if (!assignment || assignment.table_id !== tableId) {
        return NextResponse.json(
          { ok: false, error: "Invitatul nu este așezat la această masă." },
          { status: 409 }
        );
      }
      if (seatIndex >= Number(table.capacity)) {
        return NextResponse.json(
          { ok: false, error: "Locul ales depășește capacitatea mesei." },
          { status: 409 }
        );
      }

      const { data: occupiedSeat, error: occupiedError } = await supabase
        .from("seat_assignments")
        .select("guest_id")
        .eq("wedding_id", weddingId)
        .eq("table_id", tableId)
        .eq("seat_index", seatIndex)
        .neq("guest_id", guestId)
        .maybeSingle();

      if (occupiedError) throw new Error(occupiedError.message);
      if (occupiedSeat) {
        return NextResponse.json(
          { ok: false, error: "Locul este deja ocupat." },
          { status: 409 }
        );
      }

      const { error: seatError } = await supabase
        .from("seat_assignments")
        .update({ seat_index: seatIndex })
        .eq("wedding_id", weddingId)
        .eq("guest_id", guestId);

      if (seatError) throw new Error(seatError.message);
    } else if (action === "auto_seat") {
      const { data: planData, error: planError } =
        await supabase.rpc("current_wedding_plan", {
          p_wedding_id: weddingId,
        });

      if (planError) throw new Error(planError.message);

      if (asPlanCode(planData) !== "pro") {
        return NextResponse.json(
          {
            ok: false,
            error:
              "Auto-așezarea inteligentă este disponibilă în planul PRO.",
          },
          { status: 403 }
        );
      }

      let state = await loadState(supabase, weddingId);
      const tables = state.tables.map((table) => ({
        ...table,
        used: state.people.filter(
          (person) => person.tableId === table.id
        ).length,
      }));

      const partyIds = [
        ...new Set(
          state.people
            .filter((person) => !person.tableId)
            .map((person) => person.partyId)
        ),
      ];

      let assignedGroups = 0;

      for (const partyId of partyIds) {
        const unassigned = state.people.filter(
          (person) =>
            person.partyId === partyId && !person.tableId
        );

        if (unassigned.length === 0) continue;

        const assignedPartyMembers = state.people.filter(
          (person) =>
            person.partyId === partyId && Boolean(person.tableId)
        );

        const existingTableId =
          assignedPartyMembers[0]?.tableId ?? null;

        let target =
          existingTableId
            ? tables.find(
                (table) =>
                  table.id === existingTableId &&
                  table.capacity - table.used >=
                    unassigned.length
              )
            : undefined;

        if (!target) {
          target = tables
            .filter(
              (table) =>
                table.capacity - table.used >=
                unassigned.length
            )
            .sort(
              (a, b) =>
                a.capacity -
                a.used -
                (b.capacity - b.used)
            )[0];
        }

        if (!target) continue;

        await assignGuests(
          supabase,
          weddingId,
          target.id,
          unassigned.map((person) => person.id)
        );

        target.used += unassigned.length;
        const movedIds = new Set(
          unassigned.map((person) => person.id)
        );
        state = {
          ...state,
          people: state.people.map((person) =>
            movedIds.has(person.id)
              ? { ...person, tableId: target!.id }
              : person
          ),
        };
        assignedGroups += 1;
      }

      const freshState = await loadState(supabase, weddingId);

      return NextResponse.json({
        ok: true,
        state: freshState,
        autoSeatedGroups: assignedGroups,
      });
    } else {
      return NextResponse.json(
        { ok: false, error: "Acțiune necunoscută." },
        { status: 400 }
      );
    }

    const state = await loadState(supabase, weddingId);
    return NextResponse.json({ ok: true, state });
  } catch (error) {
    return NextResponse.json(
      {
        ok: false,
        error:
          error instanceof Error
            ? seatingErrorMessage(error.message)
            : "Planul meselor nu a putut fi actualizat.",
      },
      { status: 400 }
    );
  }
}

export async function PATCH(
  request: Request,
  { params }: RouteContext
) {
  const { weddingId } = await params;
  const auth = await authenticatedWedding(weddingId);

  if ("error" in auth) return auth.error;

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

  const action = cleanText(body.action, 50);

  try {
    // Room objects do not use a tableId. Handle them before table actions.
    if (action === "upsert_room_object") {
      const objectType = cleanText(body.objectType, 60);
      const label = cleanText(body.label, 120) || objectType;

      if (!objectType) {
        return NextResponse.json(
          { ok: false, error: "Spațiul din sală nu a fost identificat." },
          { status: 422 }
        );
      }

      const x = numberValue(body.x, 0, 0, 1180);
      const y = numberValue(body.y, 0, 0, 840);
      const width = numberValue(body.width, 180, 40, 650);
      const height = numberValue(body.height, 100, 30, 500);
      const rotation = numberValue(body.rotation, 0, -360, 360);
      const visible = body.visible !== false;

      const { data: existing, error: existingError } = await supabase
        .from("seating_room_objects")
        .select("id, metadata")
        .eq("wedding_id", weddingId)
        .eq("object_type", objectType)
        .order("created_at", { ascending: true })
        .limit(1)
        .maybeSingle();

      if (existingError) throw new Error(existingError.message);

      const payload = {
        wedding_id: weddingId,
        object_type: objectType,
        label,
        x,
        y,
        width,
        height,
        rotation,
        metadata: {
          ...jsonRecord(existing?.metadata),
          visible,
        },
        updated_at: new Date().toISOString(),
      };

      if (existing?.id) {
        const { error } = await supabase
          .from("seating_room_objects")
          .update(payload)
          .eq("id", existing.id)
          .eq("wedding_id", weddingId);

        if (error) throw new Error(error.message);
      } else {
        const { error } = await supabase
          .from("seating_room_objects")
          .insert(payload);

        if (error) throw new Error(error.message);
      }

      const state = await loadState(supabase, weddingId);
      return NextResponse.json({ ok: true, state });
    }

    const tableId = cleanText(body.tableId, 80);
    if (!tableId) {
      return NextResponse.json(
        { ok: false, error: "Masa nu a fost identificată." },
        { status: 422 }
      );
    }

    if (action === "update_table") {
      const name = cleanText(body.name, 100);
      const capacity = Math.round(numberValue(body.capacity, 8, 2, 20));
      const shape = tableShape(body.shape);
      const rotation = numberValue(body.rotation, 0, -360, 360);

      if (!name) {
        return NextResponse.json(
          { ok: false, error: "Completează numele mesei." },
          { status: 422 }
        );
      }

      const { count, error: countError } = await supabase
        .from("seat_assignments")
        .select("*", { count: "exact", head: true })
        .eq("wedding_id", weddingId)
        .eq("table_id", tableId);

      if (countError) throw new Error(countError.message);

      if ((count ?? 0) > capacity) {
        return NextResponse.json(
          {
            ok: false,
            error: `Masa are deja ${count ?? 0} persoane. Capacitatea nu poate fi redusă la ${capacity}.`,
          },
          { status: 409 }
        );
      }

      const { error } = await supabase
        .from("seating_tables")
        .update({ name, capacity, shape, rotation })
        .eq("wedding_id", weddingId)
        .eq("id", tableId);

      if (error) throw new Error(error.message);
    } else if (action === "move_table") {
      const x = numberValue(body.x, 0, 0, 1180);
      const y = numberValue(body.y, 0, 0, 840);

      const { error } = await supabase
        .from("seating_tables")
        .update({ x, y })
        .eq("wedding_id", weddingId)
        .eq("id", tableId);

      if (error) throw new Error(error.message);
    } else if (action === "rotate_table") {
      const rotation = numberValue(body.rotation, 0, -360, 360);

      const { error } = await supabase
        .from("seating_tables")
        .update({ rotation })
        .eq("wedding_id", weddingId)
        .eq("id", tableId);

      if (error) throw new Error(error.message);
    } else {
      return NextResponse.json(
        { ok: false, error: "Acțiune necunoscută." },
        { status: 400 }
      );
    }

    const state = await loadState(supabase, weddingId);
    return NextResponse.json({ ok: true, state });
  } catch (error) {
    return NextResponse.json(
      {
        ok: false,
        error:
          error instanceof Error
            ? seatingErrorMessage(error.message)
            : "Planul sălii nu a putut fi actualizat.",
      },
      { status: 400 }
    );
  }
}

export async function DELETE(
  request: Request,
  { params }: RouteContext
) {
  const { weddingId } = await params;
  const auth = await authenticatedWedding(weddingId);

  if ("error" in auth) return auth.error;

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

  const tableId = cleanText(body.tableId, 80);

  if (!tableId) {
    return NextResponse.json(
      { ok: false, error: "Masa nu a fost identificată." },
      { status: 422 }
    );
  }

  const { count, error: countError } = await supabase
    .from("seat_assignments")
    .select("*", { count: "exact", head: true })
    .eq("wedding_id", weddingId)
    .eq("table_id", tableId);

  if (countError) {
    return NextResponse.json(
      { ok: false, error: countError.message },
      { status: 400 }
    );
  }

  if ((count ?? 0) > 0) {
    return NextResponse.json(
      {
        ok: false,
        error:
          "Scoate sau mută persoanele înainte să ștergi masa.",
      },
      { status: 409 }
    );
  }

  const { error } = await supabase
    .from("seating_tables")
    .delete()
    .eq("wedding_id", weddingId)
    .eq("id", tableId);

  if (error) {
    return NextResponse.json(
      { ok: false, error: error.message },
      { status: 400 }
    );
  }

  try {
    const state = await loadState(supabase, weddingId);
    return NextResponse.json({ ok: true, state });
  } catch (stateError) {
    return NextResponse.json(
      {
        ok: false,
        error:
          stateError instanceof Error
            ? stateError.message
            : "Planul nu a putut fi reîncărcat.",
      },
      { status: 500 }
    );
  }
}
