import { NextResponse } from "next/server";

import { createClient } from "@/lib/supabase/server";

type RouteContext = { params: Promise<{ ticketId: string }> };

const STATUSES = new Set(["open", "in_progress", "waiting_user", "resolved", "closed"]);
const PRIORITIES = new Set(["normal", "important", "urgent"]);

async function requireAdmin() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return { supabase, user: null, admin: false };

  const { data } = await supabase
    .from("platform_admins")
    .select("active")
    .eq("user_id", user.id)
    .maybeSingle();

  return { supabase, user, admin: data?.active === true };
}

export async function PATCH(request: Request, { params }: RouteContext) {
  const { ticketId } = await params;
  const { supabase, user, admin } = await requireAdmin();

  if (!user) {
    return NextResponse.json({ ok: false, error: "Trebuie să fii autentificat." }, { status: 401 });
  }
  if (!admin) {
    return NextResponse.json({ ok: false, error: "Acces intern VELORA necesar." }, { status: 403 });
  }

  const body = await request.json().catch(() => ({}));
  const update: Record<string, string> = {};

  if (body.status !== undefined) {
    const status = String(body.status);
    if (!STATUSES.has(status)) {
      return NextResponse.json({ ok: false, error: "Status invalid." }, { status: 400 });
    }
    update.status = status;
  }

  if (body.priority !== undefined) {
    const priority = String(body.priority);
    if (!PRIORITIES.has(priority)) {
      return NextResponse.json({ ok: false, error: "Prioritate invalidă." }, { status: 400 });
    }
    update.priority = priority;
  }

  if (Object.keys(update).length === 0) {
    return NextResponse.json({ ok: false, error: "Nu există modificări." }, { status: 400 });
  }

  const { data, error } = await supabase
    .from("support_tickets")
    .update(update)
    .eq("id", ticketId)
    .select("status, priority, updated_at")
    .maybeSingle();

  if (error || !data) {
    return NextResponse.json({ ok: false, error: error?.message || "Ticket-ul nu a fost găsit." }, { status: 404 });
  }

  return NextResponse.json({ ok: true, ticket: data });
}
