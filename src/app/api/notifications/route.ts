import { NextResponse } from "next/server";

import { createClient } from "@/lib/supabase/server";

export async function GET(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ ok: false, error: "Trebuie să fii autentificat." }, { status: 401 });
  }

  const url = new URL(request.url);
  const requestedLimit = Number(url.searchParams.get("limit") || "20");
  const limit = Number.isFinite(requestedLimit)
    ? Math.min(100, Math.max(1, Math.round(requestedLimit)))
    : 20;

  const [itemsResult, unreadResult] = await Promise.all([
    supabase
      .from("notifications")
      .select("id, kind, title, body, href, wedding_id, read_at, created_at")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(limit),
    supabase
      .from("notifications")
      .select("id", { count: "exact", head: true })
      .eq("user_id", user.id)
      .is("read_at", null),
  ]);

  if (itemsResult.error) {
    return NextResponse.json({ ok: false, error: itemsResult.error.message }, { status: 500 });
  }

  if (unreadResult.error) {
    return NextResponse.json({ ok: false, error: unreadResult.error.message }, { status: 500 });
  }

  return NextResponse.json(
    {
      ok: true,
      items: itemsResult.data || [],
      unreadCount: unreadResult.count || 0,
    },
    { headers: { "Cache-Control": "private, no-store, max-age=0" } }
  );
}

type PatchPayload = {
  action?: unknown;
  id?: unknown;
};

export async function PATCH(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ ok: false, error: "Trebuie să fii autentificat." }, { status: 401 });
  }

  let body: PatchPayload;
  try {
    body = (await request.json()) as PatchPayload;
  } catch {
    return NextResponse.json({ ok: false, error: "Datele trimise nu sunt valide." }, { status: 400 });
  }

  const action = typeof body.action === "string" ? body.action : "";

  if (action === "read_all") {
    const { data, error } = await supabase.rpc("mark_all_notifications_read");
    if (error) {
      return NextResponse.json({ ok: false, error: error.message }, { status: 500 });
    }
    return NextResponse.json({ ok: true, updated: Number(data || 0) });
  }

  if (action === "read") {
    const id = typeof body.id === "string" ? body.id.trim() : "";
    if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id)) {
      return NextResponse.json({ ok: false, error: "Notificarea nu este validă." }, { status: 400 });
    }

    const { data, error } = await supabase.rpc("mark_notification_read", {
      p_notification_id: id,
    });

    if (error) {
      return NextResponse.json({ ok: false, error: error.message }, { status: 500 });
    }

    if (!data) {
      return NextResponse.json({ ok: false, error: "Notificarea nu a fost găsită." }, { status: 404 });
    }

    return NextResponse.json({ ok: true, updated: true });
  }

  return NextResponse.json({ ok: false, error: "Acțiune necunoscută." }, { status: 400 });
}
