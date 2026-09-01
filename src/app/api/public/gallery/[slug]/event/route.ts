import { NextResponse } from "next/server";

import { createAdminClient } from "@/lib/supabase/admin";
import { isUuid } from "@/lib/security/public-media";
import {
  checkPublicRateLimit,
  publicRateLimitResponse,
} from "@/lib/security/public-rate-limit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ slug: string }> };
type EventType = "open" | "photo_view" | "download";

export async function POST(request: Request, { params }: Ctx) {
  const { slug: rawSlug } = await params;
  const slug = rawSlug.trim();

  if (!slug || slug.length > 200) {
    return NextResponse.json(
      { ok: false, error: "Galeria nu a fost găsită." },
      { status: 404 }
    );
  }

  const rateLimit = await checkPublicRateLimit(request, {
    scope: "gallery-event",
    resource: slug,
    limit: 300,
    windowSeconds: 300,
  });
  if (!rateLimit.allowed) {
    return publicRateLimitResponse(rateLimit);
  }

  let body: Record<string, unknown> = {};
  try {
    const parsed = await request.json();
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      throw new Error("invalid");
    }
    body = parsed as Record<string, unknown>;
  } catch {
    return NextResponse.json(
      { ok: false, error: "Cerere invalidă." },
      { status: 400 }
    );
  }

  const eventType = String(body.eventType || "") as EventType;
  if (!["open", "photo_view", "download"].includes(eventType)) {
    return NextResponse.json(
      { ok: false, error: "Eveniment invalid." },
      { status: 400 }
    );
  }

  const assetId = typeof body.assetId === "string" ? body.assetId.trim() : "";
  const sessionId =
    typeof body.sessionId === "string" ? body.sessionId.trim() : "";

  if (eventType !== "open" && !isUuid(assetId)) {
    return NextResponse.json(
      { ok: false, error: "Fotografia nu este validă." },
      { status: 400 }
    );
  }

  if (sessionId && !isUuid(sessionId)) {
    return NextResponse.json(
      { ok: false, error: "Sesiunea nu este validă." },
      { status: 400 }
    );
  }

  // Public mutations are intentionally executed only from the VELORA server.
  // Direct anon/authenticated EXECUTE is revoked by the paired SQL hardening.
  const supabase = createAdminClient();
  const { data, error } = await supabase.rpc("gallery_public_event_v1", {
    p_slug: slug,
    p_event_type: eventType,
    p_asset_id: assetId || null,
    p_session_id: sessionId || null,
  });

  if (error) {
    console.error("VELORA public gallery event RPC error:", error.message);
    return NextResponse.json(
      { ok: false, error: "Evenimentul nu a putut fi înregistrat." },
      { status: 400 }
    );
  }

  return NextResponse.json(data ?? { ok: true }, {
    headers: { "Cache-Control": "no-store, max-age=0" },
  });
}
