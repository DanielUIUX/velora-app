import { NextResponse } from "next/server";

import { createClient } from "@/lib/supabase/server";

type RouteContext = { params: Promise<{ ticketId: string }> };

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

export async function GET(_request: Request, { params }: RouteContext) {
  const { ticketId } = await params;
  const { supabase, user, admin } = await requireAdmin();

  if (!user) {
    return NextResponse.json(
      { ok: false, error: "Trebuie să fii autentificat." },
      { status: 401 }
    );
  }

  if (!admin) {
    return NextResponse.json(
      { ok: false, error: "Acces intern VELORA necesar." },
      { status: 403 }
    );
  }

  const [ticketResult, messagesResult] = await Promise.all([
    supabase
      .from("support_tickets")
      .select("id, status, priority, updated_at")
      .eq("id", ticketId)
      .maybeSingle(),
    supabase
      .from("support_ticket_messages")
      .select("id, author_kind, body, created_at")
      .eq("ticket_id", ticketId)
      .order("created_at", { ascending: true }),
  ]);

  if (ticketResult.error) {
    return NextResponse.json(
      { ok: false, error: ticketResult.error.message },
      { status: 500 }
    );
  }

  if (!ticketResult.data) {
    return NextResponse.json(
      { ok: false, error: "Ticket-ul nu a fost găsit." },
      { status: 404 }
    );
  }

  if (messagesResult.error) {
    return NextResponse.json(
      { ok: false, error: messagesResult.error.message },
      { status: 500 }
    );
  }

  return NextResponse.json(
    {
      ok: true,
      ticket: ticketResult.data,
      messages: messagesResult.data || [],
    },
    { headers: { "Cache-Control": "no-store, max-age=0" } }
  );
}

export async function POST(request: Request, { params }: RouteContext) {
  const { ticketId } = await params;
  const { supabase, user, admin } = await requireAdmin();

  if (!user) {
    return NextResponse.json(
      { ok: false, error: "Trebuie să fii autentificat." },
      { status: 401 }
    );
  }

  if (!admin) {
    return NextResponse.json(
      { ok: false, error: "Acces intern VELORA necesar." },
      { status: 403 }
    );
  }

  const payload = await request.json().catch(() => ({}));
  const body = String(payload.body || "").trim();

  if (!body || body.length > 6000) {
    return NextResponse.json(
      {
        ok: false,
        error: "Răspunsul trebuie să aibă între 1 și 6000 de caractere.",
      },
      { status: 400 }
    );
  }

  const { data: ticket, error: ticketError } = await supabase
    .from("support_tickets")
    .select("id, status")
    .eq("id", ticketId)
    .maybeSingle();

  if (ticketError) {
    return NextResponse.json(
      { ok: false, error: ticketError.message },
      { status: 500 }
    );
  }

  if (!ticket) {
    return NextResponse.json(
      { ok: false, error: "Ticket-ul nu a fost găsit." },
      { status: 404 }
    );
  }

  if (["resolved", "closed"].includes(ticket.status)) {
    return NextResponse.json(
      {
        ok: false,
        error: "Redeschide ticket-ul înainte de a răspunde.",
      },
      { status: 409 }
    );
  }

  const { data, error } = await supabase
    .from("support_ticket_messages")
    .insert({
      ticket_id: ticketId,
      author_user_id: user.id,
      author_kind: "staff",
      body,
    })
    .select("id, author_kind, body, created_at")
    .single();

  if (error || !data) {
    return NextResponse.json(
      {
        ok: false,
        error: error?.message || "Răspunsul nu a putut fi trimis.",
      },
      { status: 500 }
    );
  }

  const { data: updatedTicket } = await supabase
    .from("support_tickets")
    .select("status, priority, updated_at")
    .eq("id", ticketId)
    .maybeSingle();

  return NextResponse.json({
    ok: true,
    message: data,
    ticket: updatedTicket || {
      status: "waiting_user",
      updated_at: data.created_at,
    },
  });
}
