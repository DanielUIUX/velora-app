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

export async function GET(request: Request, { params }: RouteContext) {
  const { token } = await params;
  const url = new URL(request.url);
  const guestId = url.searchParams.get("guestId") || "";

  if (!UUID_RE.test(token) || !UUID_RE.test(guestId)) {
    return NextResponse.json(
      { ok: false, error: "Cererea de sincronizare nu este validă." },
      {
        status: 400,
        headers: { "Cache-Control": "no-store, max-age=0" },
      }
    );
  }

  const rateLimit = await checkPublicRateLimit(request, {
    scope: "qr-live",
    resource: token,
    limit: 180,
    windowSeconds: 300,
  });
  if (!rateLimit.allowed) {
    return publicRateLimitResponse(rateLimit);
  }

  const supabase = createAdminClient();
  const { data, error } = await supabase.rpc("qr_public_live_resolve", {
    p_public_token: token,
    p_guest_id: guestId,
  });

  if (error) {
    console.error("VELORA QR live RPC error:", error.message);
    return NextResponse.json(
      { ok: false, error: "Sincronizarea live nu este disponibilă momentan." },
      {
        status: 503,
        headers: { "Cache-Control": "no-store, max-age=0" },
      }
    );
  }

  return NextResponse.json(
    { ok: true, data },
    { headers: { "Cache-Control": "no-store, max-age=0" } }
  );
}
