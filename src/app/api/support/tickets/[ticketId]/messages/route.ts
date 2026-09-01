import { NextResponse } from "next/server";

import { createClient } from "@/lib/supabase/server";

type RouteContext = { params: Promise<{ ticketId: string }> };

export async function GET(_request: Request, { params }: RouteContext) {
  const { ticketId } = await params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return NextResponse.json({ ok: false, error: "Trebuie să fii autentificat." }, { status: 401 });

  const { data: ticket } = await supabase
    .from("support_tickets")
    .select("id, created_by, status, updated_at")
    .eq("id", ticketId)
    .maybeSingle();

  if (!ticket || ticket.created_by !== user.id) {
    return NextResponse.json({ ok: false, error: "Nu ai acces la acest ticket." }, { status: 403 });
  }

  const { data, error } = await supabase
    .from("support_ticket_messages")
    .select("id, author_kind, body, created_at")
    .eq("ticket_id", ticketId)
    .order("created_at", { ascending: true });

  if (error) return NextResponse.json({ ok: false, error: error.message }, { status: 500 });
  return NextResponse.json(
    {
      ok: true,
      messages: data || [],
      ticket: {
        status: ticket.status,
        updated_at: ticket.updated_at,
      },
    },
    { headers: { "Cache-Control": "no-store, max-age=0" } }
  );
}

export async function POST(request: Request, { params }: RouteContext) {
  const { ticketId } = await params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return NextResponse.json({ ok: false, error: "Trebuie să fii autentificat." }, { status: 401 });

  const payload = await request.json().catch(() => ({}));
  const body = String(payload.body || "").trim();
  if (!body || body.length > 6000) {
    return NextResponse.json({ ok: false, error: "Mesajul trebuie să aibă între 1 și 6000 de caractere." }, { status: 400 });
  }

  const { data: ticket } = await supabase
    .from("support_tickets")
    .select("id, created_by, status")
    .eq("id", ticketId)
    .maybeSingle();

  if (!ticket || ticket.created_by !== user.id) {
    return NextResponse.json({ ok: false, error: "Nu ai acces la acest ticket." }, { status: 403 });
  }
  if (["resolved", "closed"].includes(ticket.status)) {
    return NextResponse.json(
      {
        ok: false,
        error:
          ticket.status === "resolved"
            ? "Acest ticket este rezolvat și nu mai acceptă mesaje. Creează o solicitare nouă dacă problema persistă."
            : "Acest ticket este închis și nu mai acceptă mesaje. Creează o solicitare nouă dacă ai nevoie de ajutor.",
      },
      { status: 409 }
    );
  }

  const { data, error } = await supabase
    .from("support_ticket_messages")
    .insert({
      ticket_id: ticketId,
      author_user_id: user.id,
      author_kind: "user",
      body,
    })
    .select("id, author_kind, body, created_at")
    .single();

  if (error || !data) return NextResponse.json({ ok: false, error: error?.message || "Mesajul nu a putut fi trimis." }, { status: 500 });

  const { data: refreshedTicket } = await supabase
    .from("support_tickets")
    .select("status, updated_at")
    .eq("id", ticketId)
    .maybeSingle();

  return NextResponse.json({
    ok: true,
    message: data,
    ticket: refreshedTicket || {
      status: ticket.status,
      updated_at: data.created_at,
    },
  });
}
