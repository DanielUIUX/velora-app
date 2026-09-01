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
    return NextResponse.json({ ok: false }, { status: 404 });
  }

  const rateLimit = await checkPublicRateLimit(request, {
    scope: "qr-route-view",
    resource: token,
    limit: 120,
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
    return NextResponse.json({ ok: false }, { status: 400 });
  }

  const guestId = uuidOrNull(body.guestId);
  if (!guestId) {
    return NextResponse.json({ ok: false }, { status: 400 });
  }

  const supabase = createAdminClient();
  const { data, error } = await supabase.rpc("qr_public_route_view", {
    p_public_token: token,
    p_guest_id: guestId,
    p_session_id: uuidOrNull(body.sessionId),
  });

  if (error) {
    console.error("VELORA QR route-view RPC error:", error.message);
  }

  return NextResponse.json({ ok: !error && Boolean(data) });
}
