import { NextResponse } from "next/server";

import { createClient } from "@/lib/supabase/server";

type RouteContext = {
  params: Promise<{
    weddingId: string;
  }>;
};

type QrState = "not_generated" | "draft" | "private" | "active";

type QrSettings = {
  fuzzy: boolean;
  tablemates: boolean;
  map: boolean;
  privacy: boolean;
  mask: boolean;
  live: boolean;
  accessMode: "draft" | "private";
};

type QrRow = {
  status: "draft" | "active";
  public_token: string;
  activated_at: string | null;
  updated_at: string;
  settings: unknown;
};

const DEFAULT_SETTINGS: QrSettings = {
  fuzzy: true,
  tablemates: true,
  map: true,
  privacy: true,
  mask: false,
  live: true,
  accessMode: "draft",
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

function readBoolean(source: Record<string, unknown>, key: string, fallback: boolean) {
  return typeof source[key] === "boolean" ? source[key] : fallback;
}

function normalizeSettings(value: unknown): QrSettings {
  const source = isRecord(value) ? value : {};

  return {
    fuzzy: readBoolean(source, "fuzzy", true),
    tablemates: readBoolean(source, "tablemates", true),
    map: readBoolean(source, "map", true),
    privacy: true,
    mask: readBoolean(source, "mask", false),
    live: readBoolean(source, "live", true),
    accessMode: source.access_mode === "private" ? "private" : "draft",
  };
}

function toDbSettings(settings: QrSettings): Record<string, unknown> {
  return {
    fuzzy: settings.fuzzy,
    tablemates: settings.tablemates,
    map: settings.map,
    // Always true. Public RPCs never return menu/allergies either way.
    privacy: true,
    mask: settings.mask,
    live: settings.live,
    access_mode: settings.accessMode,
  };
}

function serializeQr(row: QrRow | null) {
  if (!row) {
    return {
      state: "not_generated" as QrState,
      token: null,
      activatedAt: null,
      updatedAt: null,
      settings: DEFAULT_SETTINGS,
    };
  }

  const settings = normalizeSettings(row.settings);
  const state: QrState =
    row.status === "active"
      ? "active"
      : settings.accessMode === "private"
        ? "private"
        : "draft";

  return {
    state,
    token: row.public_token,
    activatedAt: row.activated_at,
    updatedAt: row.updated_at,
    settings,
  };
}

async function loadQrRow(
  supabase: Awaited<ReturnType<typeof createClient>>,
  weddingId: string
) {
  const { data, error } = await supabase
    .from("qr_seating_settings")
    .select("status,public_token,activated_at,updated_at,settings")
    .eq("wedding_id", weddingId)
    .maybeSingle();

  if (error) throw new Error(error.message);
  return (data ?? null) as QrRow | null;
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

  // RLS on weddings is the canonical access check for the organizer dashboard.
  const { data: wedding, error: weddingError } = await supabase
    .from("weddings")
    .select("id")
    .eq("id", weddingId)
    .maybeSingle();

  if (weddingError) {
    return NextResponse.json(
      { ok: false, error: weddingError.message },
      { status: 500 }
    );
  }

  if (!wedding) {
    return NextResponse.json(
      { ok: false, error: "Nunta nu a fost găsită sau nu ai acces la ea." },
      { status: 404 }
    );
  }

  const since24h = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();

  try {
    const [
      statsResult,
      qrRow,
      scans24hResult,
      searchCountResult,
      foundCountResult,
      recentActivityResult,
    ] = await Promise.all([
      supabase
        .from("wedding_stats")
        .select("confirmed_guests,seated_guests,table_count")
        .eq("wedding_id", weddingId)
        .maybeSingle(),
      loadQrRow(supabase, weddingId),
      supabase
        .from("qr_seating_events")
        .select("id", { count: "exact", head: true })
        .eq("wedding_id", weddingId)
        .eq("event_type", "open")
        .gte("created_at", since24h),
      supabase
        .from("qr_seating_events")
        .select("id", { count: "exact", head: true })
        .eq("wedding_id", weddingId)
        .eq("event_type", "search"),
      supabase
        .from("qr_seating_events")
        .select("id", { count: "exact", head: true })
        .eq("wedding_id", weddingId)
        .eq("event_type", "found"),
      supabase
        .from("qr_seating_events")
        .select("id,event_type,created_at,metadata")
        .eq("wedding_id", weddingId)
        .order("created_at", { ascending: false })
        .limit(8),
    ]);

    const firstError =
      statsResult.error ||
      scans24hResult.error ||
      searchCountResult.error ||
      foundCountResult.error ||
      recentActivityResult.error;

    if (firstError) {
      throw new Error(firstError.message);
    }

    const confirmedGuests = Number(statsResult.data?.confirmed_guests ?? 0);
    const seatedGuests = Number(statsResult.data?.seated_guests ?? 0);

    return NextResponse.json(
      {
        ok: true,
        qr: serializeQr(qrRow),
        stats: {
          confirmedGuests,
          seatedGuests,
          unseatedGuests: Math.max(confirmedGuests - seatedGuests, 0),
          tableCount: Number(statsResult.data?.table_count ?? 0),
          scans24h: Number(scans24hResult.count ?? 0),
          searchCount: Number(searchCountResult.count ?? 0),
          foundCount: Number(foundCountResult.count ?? 0),
        },
        activity: (recentActivityResult.data ?? []).map((row) => ({
          id: String(row.id),
          type: String(row.event_type),
          createdAt: row.created_at,
          metadata: isRecord(row.metadata) ? row.metadata : {},
        })),
      },
      {
        headers: {
          "Cache-Control": "no-store, max-age=0",
        },
      }
    );
  } catch (error) {
    return NextResponse.json(
      {
        ok: false,
        error:
          error instanceof Error
            ? error.message
            : "Datele live QR Seating nu au putut fi încărcate.",
      },
      { status: 500 }
    );
  }
}

export async function POST(request: Request, { params }: RouteContext) {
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

  // RLS on weddings establishes that this user can at least access the wedding.
  const { data: wedding, error: weddingError } = await supabase
    .from("weddings")
    .select("id")
    .eq("id", weddingId)
    .maybeSingle();

  if (weddingError) {
    return NextResponse.json(
      { ok: false, error: weddingError.message },
      { status: 500 }
    );
  }

  if (!wedding) {
    return NextResponse.json(
      { ok: false, error: "Nunta nu a fost găsită sau nu ai acces la ea." },
      { status: 404 }
    );
  }

  const { data: currentPlan, error: planError } = await supabase.rpc(
    "current_wedding_plan",
    {
      p_wedding_id: weddingId,
    }
  );

  if (planError) {
    return NextResponse.json(
      { ok: false, error: planError.message },
      { status: 500 }
    );
  }

  if (String(currentPlan || "free").toLowerCase() !== "pro") {
    return NextResponse.json(
      { ok: false, error: "QR Seating / Find Your Seat necesită planul PRO." },
      { status: 403 }
    );
  }

  let body: Record<string, unknown>;

  try {
    const raw = await request.json();
    body = isRecord(raw) ? raw : {};
  } catch {
    return NextResponse.json(
      { ok: false, error: "Cererea QR nu este validă." },
      { status: 400 }
    );
  }

  const action = String(body.action || "");

  try {
    const current = await loadQrRow(supabase, weddingId);

    if (action === "generate") {
      if (current) {
        return NextResponse.json({ ok: true, qr: serializeQr(current) });
      }

      const { error } = await supabase.from("qr_seating_settings").insert({
        wedding_id: weddingId,
        status: "draft",
        settings: toDbSettings(DEFAULT_SETTINGS),
      });

      if (error) {
        return NextResponse.json(
          { ok: false, error: error.message },
          { status: 400 }
        );
      }

      const created = await loadQrRow(supabase, weddingId);
      return NextResponse.json({ ok: true, qr: serializeQr(created) });
    }

    if (action === "set_state") {
      const requestedState = String(body.state || "") as QrState;

      if (
        !["not_generated", "draft", "private", "active"].includes(
          requestedState
        )
      ) {
        return NextResponse.json(
          { ok: false, error: "Starea QR nu este validă." },
          { status: 400 }
        );
      }

      if (requestedState === "not_generated") {
        if (current) {
          const { error } = await supabase
            .from("qr_seating_settings")
            .delete()
            .eq("wedding_id", weddingId);

          if (error) {
            return NextResponse.json(
              { ok: false, error: error.message },
              { status: 400 }
            );
          }
        }

        return NextResponse.json({ ok: true, qr: serializeQr(null) });
      }

      if (!current) {
        return NextResponse.json(
          { ok: false, error: "Generează codul QR înainte să îi schimbi starea." },
          { status: 400 }
        );
      }

      const currentSettings = normalizeSettings(current.settings);
      const accessMode: "draft" | "private" =
        requestedState === "private" ? "private" : "draft";

      const nextSettings: QrSettings = {
        ...currentSettings,
        accessMode,
      };

      const payload: Record<string, unknown> = {
        status: requestedState === "active" ? "active" : "draft",
        settings: toDbSettings(nextSettings),
      };

      if (requestedState === "active" && !current.activated_at) {
        payload.activated_at = new Date().toISOString();
      }

      const { error } = await supabase
        .from("qr_seating_settings")
        .update(payload)
        .eq("wedding_id", weddingId);

      if (error) {
        return NextResponse.json(
          { ok: false, error: error.message },
          { status: 400 }
        );
      }

      if (requestedState === "active") {
        const { error: milestoneError } = await supabase
          .from("wedding_milestones")
          .insert({
            wedding_id: weddingId,
            milestone_key: "qr_seating_activated",
            completed_by: user.id,
          });

        if (milestoneError && milestoneError.code !== "23505") {
          console.error("VELORA QR milestone error:", milestoneError);
        }
      }

      const updated = await loadQrRow(supabase, weddingId);
      return NextResponse.json({ ok: true, qr: serializeQr(updated) });
    }

    if (action === "update_settings") {
      if (!current) {
        return NextResponse.json(
          { ok: false, error: "Generează codul QR înainte să salvezi setările." },
          { status: 400 }
        );
      }

      const patch = isRecord(body.settings) ? body.settings : {};
      const currentSettings = normalizeSettings(current.settings);
      const nextSettings: QrSettings = { ...currentSettings };

      for (const key of ["fuzzy", "tablemates", "map", "mask", "live"] as const) {
        if (typeof patch[key] === "boolean") {
          nextSettings[key] = patch[key];
        }
      }

      const { error } = await supabase
        .from("qr_seating_settings")
        .update({
          settings: toDbSettings(nextSettings),
        })
        .eq("wedding_id", weddingId);

      if (error) {
        return NextResponse.json(
          { ok: false, error: error.message },
          { status: 400 }
        );
      }

      const updated = await loadQrRow(supabase, weddingId);
      return NextResponse.json({ ok: true, qr: serializeQr(updated) });
    }

    if (action === "regenerate") {
      if (!current) {
        return NextResponse.json(
          { ok: false, error: "Generează codul QR mai întâi." },
          { status: 400 }
        );
      }

      // Regeneration intentionally keeps public_token stable so printed QR codes
      // never break. A harmless settings update refreshes updated_at.
      const currentSettings = normalizeSettings(current.settings);
      const { error } = await supabase
        .from("qr_seating_settings")
        .update({ settings: toDbSettings(currentSettings) })
        .eq("wedding_id", weddingId);

      if (error) {
        return NextResponse.json(
          { ok: false, error: error.message },
          { status: 400 }
        );
      }

      const updated = await loadQrRow(supabase, weddingId);
      return NextResponse.json({ ok: true, qr: serializeQr(updated) });
    }

    return NextResponse.json(
      { ok: false, error: "Acțiunea QR nu este recunoscută." },
      { status: 400 }
    );
  } catch (error) {
    return NextResponse.json(
      {
        ok: false,
        error:
          error instanceof Error
            ? error.message
            : "QR Seating nu a putut fi actualizat.",
      },
      { status: 500 }
    );
  }
}
