import { NextResponse } from "next/server";

import { createClient } from "@/lib/supabase/server";

type ExportAssignment = { guest_id: string; table_id: string; seat_index: number };
type ExportGuest = { id: string; party_id: string; full_name: string; attendance_status: string };
type ExportTable = { id: string; name: string };
type ExportParty = { id: string; display_name: string };

type RouteContext = {
  params: Promise<{
    weddingId: string;
  }>;
};

function csvCell(value: unknown) {
  return `"${String(value ?? "").replaceAll('"', '""')}"`;
}

export async function GET(_request: Request, { params }: RouteContext) {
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

  const { data: wedding } = await supabase
    .from("weddings")
    .select("id")
    .eq("id", weddingId)
    .maybeSingle();

  if (!wedding) {
    return NextResponse.json(
      { ok: false, error: "Nunta nu a fost găsită sau nu ai acces la ea." },
      { status: 404 }
    );
  }

  const { data: plan } = await supabase.rpc("current_wedding_plan", {
    p_wedding_id: weddingId,
  });

  if (String(plan || "free").toLowerCase() !== "pro") {
    return NextResponse.json(
      { ok: false, error: "Exportul QR Seating necesită planul PRO." },
      { status: 403 }
    );
  }

  const { data: assignments, error: assignmentsError } = await supabase
    .from("seat_assignments")
    .select("guest_id,table_id,seat_index")
    .eq("wedding_id", weddingId)
    .order("seat_index", { ascending: true });

  if (assignmentsError) {
    return NextResponse.json(
      { ok: false, error: assignmentsError.message },
      { status: 500 }
    );
  }

  const assignmentRows = (assignments ?? []) as ExportAssignment[];
  const guestIds = Array.from(
    new Set(assignmentRows.map((row) => row.guest_id).filter(Boolean))
  );
  const tableIds = Array.from(
    new Set(assignmentRows.map((row) => row.table_id).filter(Boolean))
  );

  const [guestsResult, tablesResult] = await Promise.all([
    guestIds.length
      ? supabase
          .from("guests")
          .select("id,party_id,full_name,attendance_status")
          .in("id", guestIds)
      : Promise.resolve({ data: [], error: null }),
    tableIds.length
      ? supabase.from("seating_tables").select("id,name").in("id", tableIds)
      : Promise.resolve({ data: [], error: null }),
  ]);

  if (guestsResult.error || tablesResult.error) {
    return NextResponse.json(
      {
        ok: false,
        error:
          guestsResult.error?.message ||
          tablesResult.error?.message ||
          "Exportul nu a putut fi pregătit.",
      },
      { status: 500 }
    );
  }

  const guests = (guestsResult.data ?? []) as ExportGuest[];
  const tables = (tablesResult.data ?? []) as ExportTable[];
  const partyIds = Array.from(new Set(guests.map((guest) => guest.party_id)));

  const { data: parties, error: partiesError } = partyIds.length
    ? await supabase
        .from("guest_parties")
        .select("id,display_name")
        .in("id", partyIds)
    : { data: [], error: null };

  if (partiesError) {
    return NextResponse.json(
      { ok: false, error: partiesError.message },
      { status: 500 }
    );
  }

  const partyRows = (parties ?? []) as ExportParty[];
  const guestMap = new Map<string, ExportGuest>(guests.map((guest) => [guest.id, guest]));
  const tableMap = new Map<string, ExportTable>(tables.map((table) => [table.id, table]));
  const partyMap = new Map<string, ExportParty>(partyRows.map((party) => [party.id, party]));

  const rows: string[][] = [
    ["Invitat", "Familie/Grup", "Masă", "Loc"],
  ];

  for (const assignment of assignmentRows) {
    const guest = guestMap.get(assignment.guest_id);
    if (!guest || guest.attendance_status !== "attending") continue;

    const table = tableMap.get(assignment.table_id);
    const party = partyMap.get(guest.party_id);

    rows.push([
      guest.full_name,
      party?.display_name ?? "",
      table?.name ?? "",
      String(Number(assignment.seat_index) + 1),
    ]);
  }

  const csv =
    "\ufeff" + rows.map((row) => row.map(csvCell).join(",")).join("\r\n");

  return new Response(csv, {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="velora-qr-seating-invitati.csv"',
      "Cache-Control": "no-store",
    },
  });
}
