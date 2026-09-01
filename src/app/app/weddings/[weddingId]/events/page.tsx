import { notFound, redirect } from "next/navigation";

import MyWeddingsShell, {
  type MyWeddingCard,
} from "@/components/weddings/MyWeddingsShell";
import { createClient } from "@/lib/supabase/server";

type Props = {
  params: Promise<{ weddingId: string }>;
};

type MilestoneKey =
  | "wedding_details"
  | "invitation_created"
  | "invitation_published"
  | "guests_added"
  | "seating_configured"
  | "qr_seating_activated";

type WeddingPlan = "free" | "premium" | "pro";

function normalizePlan(value: unknown): WeddingPlan {
  const raw = Array.isArray(value) ? value[0] : value;

  if (typeof raw === "string") {
    const normalized = raw.toLowerCase();
    if (normalized === "premium" || normalized === "pro") return normalized;
    return "free";
  }

  if (raw && typeof raw === "object") {
    const record = raw as Record<string, unknown>;
    const nested = record.current_wedding_plan;
    if (typeof nested === "string") return normalizePlan(nested);
  }

  return "free";
}

function templateLabel(key: string | null | undefined) {
  const value = String(key || "basic").toLowerCase();
  if (value === "flora") return "Rose Garden";
  if (value === "sage") return "Sage Atelier";
  if (value === "epoque") return "Pearl Editorial";
  if (value === "noir") return "Noir Héritage";
  return "VELORA Basic";
}

function templateVisual(key: string | null | undefined): MyWeddingCard["visual"] {
  const value = String(key || "basic").toLowerCase();
  if (value === "flora") return "rose";
  if (value === "sage") return "sage";
  if (value === "epoque") return "pearl";
  if (value === "noir") return "noir";
  return "basic";
}

function progressFor(plan: WeddingPlan, completed: Set<string>) {
  const expected: MilestoneKey[] = [
    "wedding_details",
    "invitation_created",
    "invitation_published",
    "guests_added",
  ];

  // Seating contributes only when the current wedding plan allows it.
  if (plan !== "free") expected.push("seating_configured");

  // QR Seating is part of the preparation checklist only for PRO.
  if (plan === "pro") expected.push("qr_seating_activated");

  const done = expected.filter((key) => completed.has(key)).length;
  return Math.round((done / expected.length) * 100);
}

export default async function MyWeddingsPage({ params }: Props) {
  const { weddingId } = await params;
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const { data: currentWedding, error: currentError } = await supabase
    .from("weddings")
    .select("id,account_id")
    .eq("id", weddingId)
    .maybeSingle();

  if (currentError || !currentWedding) notFound();

  const { data: weddings, error: weddingsError } = await supabase
    .from("weddings")
    .select(
      "id,account_id,title,partner_one_name,partner_two_name,event_date,city,venue_name,slug,status,created_at"
    )
    .eq("account_id", currentWedding.account_id)
    .order("event_date", { ascending: true, nullsFirst: false });

  if (weddingsError) throw new Error(weddingsError.message);

  const weddingRows = weddings ?? [];
  const ids = weddingRows.map((row) => row.id);

  const [statsResult, invitationResult, milestoneResult, membershipResult, planPairs] =
    await Promise.all([
      ids.length
        ? supabase
            .from("wedding_stats")
            .select("wedding_id,party_count,invited_capacity,confirmed_guests")
            .in("wedding_id", ids)
        : Promise.resolve({ data: [], error: null } as any),
      ids.length
        ? supabase
            .from("invitations")
            .select("wedding_id,status,template_key")
            .in("wedding_id", ids)
        : Promise.resolve({ data: [], error: null } as any),
      ids.length
        ? supabase
            .from("wedding_milestones")
            .select("wedding_id,milestone_key")
            .in("wedding_id", ids)
        : Promise.resolve({ data: [], error: null } as any),
      supabase
        .from("account_members")
        .select("role")
        .eq("account_id", currentWedding.account_id)
        .eq("user_id", user.id)
        .maybeSingle(),
      Promise.all(
        ids.map(async (id) => {
          const { data, error } = await supabase.rpc("current_wedding_plan", {
            p_wedding_id: id,
          });

          if (error) {
            throw new Error(
              `Planul nunții ${id} nu a putut fi citit prin current_wedding_plan: ${error.message}`
            );
          }

          return [id, normalizePlan(data)] as const;
        })
      ),
    ]);

  if (statsResult.error) throw new Error(statsResult.error.message);
  if (invitationResult.error) throw new Error(invitationResult.error.message);
  if (milestoneResult.error) throw new Error(milestoneResult.error.message);
  if (membershipResult.error) throw new Error(membershipResult.error.message);

  const statsRows = statsResult.data ?? [];
  const invitations = invitationResult.data ?? [];
  const milestones = milestoneResult.data ?? [];
  const planByWedding = new Map<string, WeddingPlan>(planPairs);

  const membershipRole = String(membershipResult.data?.role || "viewer");
  const canEdit = ["owner", "admin", "editor"].includes(membershipRole);
  const canDelete = ["owner", "admin"].includes(membershipRole);

  const cards: MyWeddingCard[] = weddingRows.map((wedding) => {
    const stats: any =
      statsRows.find((row: any) => row.wedding_id === wedding.id) || {};
    const invitation: any = invitations.find(
      (row: any) => row.wedding_id === wedding.id
    );
    const plan = planByWedding.get(wedding.id) ?? "free";
    const completed = new Set<string>(
      milestones
        .filter((row: any) => row.wedding_id === wedding.id)
        .map((row: any) => String(row.milestone_key))
    );

    const generatedName = [wedding.partner_one_name, wedding.partner_two_name]
      .filter(Boolean)
      .join(" & ");
    const coupleName = wedding.title?.trim() || generatedName || "Nunta mea";

    return {
      id: wedding.id,
      coupleName,
      partnerOne: wedding.partner_one_name || "",
      partnerTwo: wedding.partner_two_name || "",
      eventDate: wedding.event_date,
      city: wedding.city,
      venueName: wedding.venue_name,
      slug: wedding.slug,
      plan,
      invitationExists: Boolean(invitation),
      published: invitation?.status === "published",
      template: templateLabel(invitation?.template_key),
      visual: templateVisual(invitation?.template_key),
      guests: Number(stats.invited_capacity || stats.party_count || 0),
      confirmed: Number(stats.confirmed_guests || 0),
      progress: progressFor(plan, completed),
    };
  });

  return (
    <MyWeddingsShell
      currentWeddingId={weddingId}
      accountWeddingCount={cards.length}
      canEdit={canEdit}
      canDelete={canDelete}
      initialWeddings={cards}
    />
  );
}
