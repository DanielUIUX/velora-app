import Link from "next/link";
import { notFound, redirect } from "next/navigation";

import SeatingPlannerShell, {
  type SeatingGuestModel,
  type SeatingRoomObjectModel,
  type SeatingTableModel,
} from "@/components/weddings/SeatingPlannerShell";
import { createClient } from "@/lib/supabase/server";

type SeatingPageProps = {
  params: Promise<{
    weddingId: string;
  }>;
};

type GuestType = "adult" | "child" | "infant";
type PlanCode = "free" | "premium" | "pro";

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

function SeatingLocked({
  weddingId,
  currentPlan,
}: {
  weddingId: string;
  currentPlan: PlanCode;
}) {
  return (
    <main className="min-h-[calc(100vh-60px)] bg-[#f7f4ef] px-4 py-10 sm:px-6 lg:px-10 lg:py-14">
      <section className="mx-auto flex min-h-[560px] max-w-[980px] items-center justify-center">
        <div className="w-full max-w-[620px] rounded-[26px] border border-[#e2d8ca] bg-[#fffdf9] px-6 py-10 text-center shadow-[0_24px_70px_rgba(67,51,32,.08)] sm:px-10 sm:py-12">
          <div className="mx-auto grid h-14 w-14 place-items-center rounded-full border border-[#e4d6c1] bg-[#f8efe1] text-[#8b6a3c]">
            <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
              <rect x="5" y="10" width="14" height="10" rx="2.5" />
              <path d="M8 10V7a4 4 0 0 1 8 0v3" strokeLinecap="round" />
            </svg>
          </div>

          <p className="mt-6 text-[10px] font-black uppercase tracking-[0.18em] text-[#9a794a]">
            VELORA PREMIUM
          </p>
          <h1 className="mt-3 font-serif text-[42px] leading-[.98] text-[#201d19] sm:text-[52px]">
            Planul meselor este blocat
          </h1>
          <p className="mx-auto mt-5 max-w-[500px] text-[13px] leading-6 text-[#766f67] sm:text-[14px]">
            Creează mese, așază invitații și gestionează sala după ce această nuntă are planul PREMIUM sau PRO activ.
          </p>

          <div className="mx-auto mt-6 inline-flex items-center gap-2 rounded-full border border-[#e3dbd1] bg-white px-3 py-2 text-[9px] font-black tracking-[0.08em] text-[#6f675f]">
            PLAN CURENT
            <span className="rounded-full bg-[#171714] px-2.5 py-1 text-white">
              {currentPlan.toUpperCase()}
            </span>
          </div>

          <div className="mt-8 grid gap-2 sm:grid-cols-2">
            <Link
              href={`/app/weddings/${weddingId}`}
              className="inline-flex min-h-12 items-center justify-center rounded-[12px] bg-[#171714] px-5 text-[12px] font-extrabold text-white transition hover:bg-black"
            >
              Înapoi la Overview
            </Link>
            <Link
              href="/app"
              className="inline-flex min-h-12 items-center justify-center rounded-[12px] border border-[#ddd5cb] bg-white px-5 text-[12px] font-extrabold text-[#2d2925] transition hover:bg-[#faf7f2]"
            >
              Nunțile mele
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}

export default async function WeddingSeatingPage({
  params,
}: SeatingPageProps) {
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
        venue_name
      `
    )
    .eq("id", weddingId)
    .maybeSingle();

  if (weddingError || !wedding) {
    notFound();
  }

  const [planResult, seatingEntitlementResult] = await Promise.all([
    supabase.rpc("current_wedding_plan", {
      p_wedding_id: weddingId,
    }),
    supabase.rpc("wedding_entitlement", {
      p_wedding_id: weddingId,
      p_feature_key: "seating",
    }),
  ]);

  if (planResult.error) {
    throw new Error(planResult.error.message);
  }

  if (seatingEntitlementResult.error) {
    throw new Error(seatingEntitlementResult.error.message);
  }

  const currentPlan = asPlanCode(planResult.data);
  const canUseSeating = entitlementEnabled(
    seatingEntitlementResult.data
  );

  if (!canUseSeating) {
    return (
      <SeatingLocked
        weddingId={weddingId}
        currentPlan={currentPlan}
      />
    );
  }

  const [
    partiesResult,
    guestsResult,
    tablesResult,
    assignmentsResult,
    roomObjectsResult,
    invitationResult,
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

    supabase
      .from("invitations")
      .select("status")
      .eq("wedding_id", weddingId)
      .maybeSingle(),
  ]);

  if (partiesResult.error) {
    throw new Error(partiesResult.error.message);
  }

  if (guestsResult.error) {
    throw new Error(guestsResult.error.message);
  }

  if (tablesResult.error) {
    throw new Error(tablesResult.error.message);
  }

  if (assignmentsResult.error) {
    throw new Error(assignmentsResult.error.message);
  }

  if (roomObjectsResult.error) {
    throw new Error(roomObjectsResult.error.message);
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

  const initialPeople: SeatingGuestModel[] = (
    guestsResult.data ?? []
  ).map((guest) => ({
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
  }));

  const initialTables: SeatingTableModel[] = (
    tablesResult.data ?? []
  ).map((table) => ({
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
  }));

  const initialRoomObjects: SeatingRoomObjectModel[] = (
    roomObjectsResult.data ?? []
  ).map((object) => {
    const metadata =
      object.metadata &&
      typeof object.metadata === "object" &&
      !Array.isArray(object.metadata)
        ? (object.metadata as Record<string, unknown>)
        : {};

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
  });

  const generatedCoupleName = [
    wedding.partner_one_name,
    wedding.partner_two_name,
  ]
    .filter(Boolean)
    .join(" & ");

  const coupleName =
    wedding.title?.trim() || generatedCoupleName || "Nunta mea";

  const profileLabel =
    user.email?.trim().slice(0, 2).toUpperCase() || "VE";

  return (
    <SeatingPlannerShell
      weddingId={weddingId}
      coupleName={coupleName}
      eventDate={wedding.event_date}
      city={wedding.city}
      venueName={wedding.venue_name}
      invitationPublished={
        invitationResult.data?.status === "published"
      }
      currentPlan={currentPlan}
      profileLabel={profileLabel}
      initialTables={initialTables}
      initialPeople={initialPeople}
      initialRoomObjects={initialRoomObjects}
    />
  );
}
