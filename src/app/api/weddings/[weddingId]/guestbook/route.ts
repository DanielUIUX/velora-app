import { NextResponse } from "next/server";

import { createClient } from "@/lib/supabase/server";

type RouteContext = {
  params: Promise<{ weddingId: string }>;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

async function requireGuestbookAccess(weddingId: string) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: NextResponse.json({ ok: false, error: "Trebuie să fii autentificat." }, { status: 401 }) };
  }

  const { data: wedding, error: weddingError } = await supabase
    .from("weddings")
    .select("id")
    .eq("id", weddingId)
    .maybeSingle();

  if (weddingError) {
    return { error: NextResponse.json({ ok: false, error: weddingError.message }, { status: 500 }) };
  }
  if (!wedding) {
    return { error: NextResponse.json({ ok: false, error: "Nunta nu a fost găsită sau nu ai acces la ea." }, { status: 404 }) };
  }

  const { data: plan, error: planError } = await supabase.rpc("current_wedding_plan", {
    p_wedding_id: weddingId,
  });
  if (planError) {
    return { error: NextResponse.json({ ok: false, error: planError.message }, { status: 500 }) };
  }
  if (String(plan ?? "free").toLowerCase() === "free") {
    return { error: NextResponse.json({ ok: false, error: "Guestbook necesită planul PREMIUM sau PRO." }, { status: 403 }) };
  }

  return { supabase, user };
}

async function loadState(
  supabase: Awaited<ReturnType<typeof createClient>>,
  weddingId: string
) {
  const [settingsResult, entriesResult] = await Promise.all([
    supabase
      .from("guestbook_settings")
      .select("is_enabled,moderation_enabled,availability,settings,updated_at")
      .eq("wedding_id", weddingId)
      .maybeSingle(),
    supabase
      .from("guestbook_entries")
      .select("id,author_name,message,status,favorite,media_asset_id,created_at,moderated_at")
      .eq("wedding_id", weddingId)
      .order("created_at", { ascending: false })
      .limit(250),
  ]);

  const firstError = settingsResult.error || entriesResult.error;
  if (firstError) throw new Error(firstError.message);

  const entries = entriesResult.data ?? [];
  const entryIds = entries.map((entry) => entry.id);
  let mediaRows: Array<{ id: string; entry_id: string; sort_order: number }> = [];

  if (entryIds.length) {
    const mediaResult = await supabase
      .from("guestbook_entry_media")
      .select("id,entry_id,sort_order")
      .in("entry_id", entryIds)
      .order("sort_order", { ascending: true });
    if (mediaResult.error) throw new Error(mediaResult.error.message);
    mediaRows = mediaResult.data ?? [];
  }

  const mediaByEntry = new Map<string, string[]>();
  for (const media of mediaRows) {
    const current = mediaByEntry.get(media.entry_id) ?? [];
    current.push(media.id);
    mediaByEntry.set(media.entry_id, current);
  }

  return {
    settings: settingsResult.data,
    entries: entries.map((entry) => ({
      ...entry,
      media_ids: mediaByEntry.get(entry.id) ?? [],
    })),
  };
}

export async function GET(_request: Request, { params }: RouteContext) {
  const { weddingId } = await params;
  const access = await requireGuestbookAccess(weddingId);
  if ("error" in access) return access.error;

  try {
    const state = await loadState(access.supabase, weddingId);
    return NextResponse.json({ ok: true, ...state }, { headers: { "Cache-Control": "no-store, max-age=0" } });
  } catch (error) {
    return NextResponse.json(
      { ok: false, error: error instanceof Error ? error.message : "Guestbook-ul nu a putut fi încărcat." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request, { params }: RouteContext) {
  const { weddingId } = await params;
  const access = await requireGuestbookAccess(weddingId);
  if ("error" in access) return access.error;
  const { supabase, user } = access;

  let body: Record<string, unknown> = {};
  try {
    const raw = await request.json();
    body = isRecord(raw) ? raw : {};
  } catch {
    return NextResponse.json({ ok: false, error: "Cererea Guestbook nu este validă." }, { status: 400 });
  }

  const action = String(body.action || "");

  try {
    if (action === "initialize") {
      const { data: existing } = await supabase
        .from("guestbook_settings")
        .select("wedding_id")
        .eq("wedding_id", weddingId)
        .maybeSingle();

      if (!existing) {
        const { error } = await supabase.from("guestbook_settings").insert({
          wedding_id: weddingId,
          is_enabled: true,
          moderation_enabled: true,
          availability: "before_and_after",
          settings: { lifecycle_state: "before", opens_at: null, closes_at: null },
        });
        if (error) throw new Error(error.message);
      }
    } else if (action === "lifecycle") {
      const state = String(body.state || "");
      if (!["before", "live", "after"].includes(state)) {
        return NextResponse.json({ ok: false, error: "Starea Guestbook nu este validă." }, { status: 400 });
      }

      const { data: current } = await supabase
        .from("guestbook_settings")
        .select("settings,moderation_enabled")
        .eq("wedding_id", weddingId)
        .maybeSingle();
      const currentSettings = isRecord(current?.settings) ? current.settings : {};

      const { error } = await supabase.from("guestbook_settings").upsert(
        {
          wedding_id: weddingId,
          is_enabled: true,
          moderation_enabled: current?.moderation_enabled ?? true,
          availability: "before_and_after",
          settings: { ...currentSettings, lifecycle_state: state },
        },
        { onConflict: "wedding_id" }
      );
      if (error) throw new Error(error.message);
    } else if (action === "schedule") {
      const opensAt = typeof body.opensAt === "string" && body.opensAt ? body.opensAt : null;
      const closesAt = typeof body.closesAt === "string" && body.closesAt ? body.closesAt : null;
      if (!opensAt || !closesAt || new Date(opensAt).getTime() >= new Date(closesAt).getTime()) {
        return NextResponse.json({ ok: false, error: "Alege o perioadă validă pentru Guestbook." }, { status: 400 });
      }

      const { data: current } = await supabase
        .from("guestbook_settings")
        .select("settings,moderation_enabled")
        .eq("wedding_id", weddingId)
        .maybeSingle();
      const currentSettings = isRecord(current?.settings) ? current.settings : {};

      const { error } = await supabase.from("guestbook_settings").upsert(
        {
          wedding_id: weddingId,
          is_enabled: true,
          moderation_enabled: current?.moderation_enabled ?? true,
          availability: "before_and_after",
          settings: {
            ...currentSettings,
            lifecycle_state: "scheduled",
            opens_at: opensAt,
            closes_at: closesAt,
          },
        },
        { onConflict: "wedding_id" }
      );
      if (error) throw new Error(error.message);
    } else if (action === "moderation") {
      const mode = String(body.mode || "");
      if (!["direct", "review"].includes(mode)) {
        return NextResponse.json({ ok: false, error: "Modul de publicare nu este valid." }, { status: 400 });
      }

      const { error } = await supabase
        .from("guestbook_settings")
        .update({ moderation_enabled: mode === "review" })
        .eq("wedding_id", weddingId);
      if (error) throw new Error(error.message);
    } else if (action === "moderate") {
      const entryId = String(body.entryId || "");
      const nextStatus = String(body.status || "");
      if (!entryId || !["approved", "rejected"].includes(nextStatus)) {
        return NextResponse.json({ ok: false, error: "Acțiunea asupra mesajului nu este validă." }, { status: 400 });
      }

      const { error } = await supabase
        .from("guestbook_entries")
        .update({
          status: nextStatus,
          moderated_at: new Date().toISOString(),
          moderated_by: user.id,
        })
        .eq("id", entryId)
        .eq("wedding_id", weddingId);
      if (error) throw new Error(error.message);
    } else if (action === "favorite") {
      const entryId = String(body.entryId || "");
      const favorite = Boolean(body.favorite);
      const { error } = await supabase
        .from("guestbook_entries")
        .update({ favorite })
        .eq("id", entryId)
        .eq("wedding_id", weddingId);
      if (error) throw new Error(error.message);
    } else {
      return NextResponse.json({ ok: false, error: "Acțiunea Guestbook nu este recunoscută." }, { status: 400 });
    }

    const state = await loadState(supabase, weddingId);
    return NextResponse.json({ ok: true, ...state }, { headers: { "Cache-Control": "no-store, max-age=0" } });
  } catch (error) {
    return NextResponse.json(
      { ok: false, error: error instanceof Error ? error.message : "Guestbook-ul nu a putut fi actualizat." },
      { status: 500 }
    );
  }
}
