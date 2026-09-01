import { NextResponse } from "next/server";

import {
  checkPublicRateLimit,
  publicRateLimitResponse,
} from "@/lib/security/public-rate-limit";
import { createAdminClient } from "@/lib/supabase/admin";

type RouteContext = {
  params: Promise<{
    token: string;
  }>;
};

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function uuidOrNull(value: unknown) {
  return typeof value === "string" && UUID_RE.test(value) ? value : null;
}

export async function POST(request: Request, { params }: RouteContext) {
  const { token } = await params;

  if (!UUID_RE.test(token)) {
    return NextResponse.json({ ok: true, data: [] });
  }

  const rateLimit = await checkPublicRateLimit(request, {
    scope: "qr-search",
    resource: token,
    limit: 60,
    windowSeconds: 300,
  });
  if (!rateLimit.allowed) {
    return publicRateLimitResponse(rateLimit);
  }

  let body: Record<string, unknown> = {};
  try {
    const raw = await request.json();
    if (raw && typeof raw === "object" && !Array.isArray(raw)) {
      body = raw as Record<string, unknown>;
    }
  } catch {
    return NextResponse.json(
      { ok: false, error: "Căutarea nu este validă." },
      { status: 400 }
    );
  }

  const query = typeof body.query === "string" ? body.query.trim() : "";
  if (query.length < 2 || query.length > 90) {
    return NextResponse.json({ ok: true, data: [] });
  }

  const supabase = createAdminClient();
  const { data, error } = await supabase.rpc("qr_public_search", {
    p_public_token: token,
    p_query: query,
    p_session_id: uuidOrNull(body.sessionId),
  });

  if (error) {
    console.error("VELORA QR search RPC error:", error.message);
    return NextResponse.json(
      { ok: false, error: "Căutarea nu este disponibilă momentan." },
      { status: 400 }
    );
  }

  return NextResponse.json(
    { ok: true, data: Array.isArray(data) ? data : [] },
    { headers: { "Cache-Control": "no-store, max-age=0" } }
  );
}
