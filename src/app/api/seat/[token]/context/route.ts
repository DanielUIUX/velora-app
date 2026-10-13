import {invitationIdentity} from "@/lib/velora/collection-identity";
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

function uuidOrNull(value: string | null) {
  return value && UUID_RE.test(value) ? value : null;
}

export async function GET(request: Request, { params }: RouteContext) {
  const { token } = await params;

  if (!UUID_RE.test(token)) {
    return NextResponse.json(
      { ok: false, error: "Codul QR nu este valid." },
      { status: 404 }
    );
  }

  const rateLimit = await checkPublicRateLimit(request, {
    scope: "qr-context",
    resource: token,
    limit: 120,
    windowSeconds: 300,
  });
  if (!rateLimit.allowed) {
    return publicRateLimitResponse(rateLimit);
  }

  const url = new URL(request.url);
  const sessionId = uuidOrNull(url.searchParams.get("session"));
  const supabase = createAdminClient();

  const { data, error } = await supabase.rpc("qr_public_context", {
    p_public_token: token,
    p_session_id: sessionId,
  });

  if (error) {
    console.error("VELORA QR context RPC error:", error.message);
    return NextResponse.json(
      { ok: false, error: "Find Your Seat nu este disponibil momentan." },
      { status: 404 }
    );
  }

  if (!data) {
    return NextResponse.json(
      { ok: false, error: "Codul QR nu este activ." },
      { status: 404 }
    );
  }

  // Resolve only the published design after the RPC has validated QR/session access.
  const {data:qr}=await supabase.from("qr_seating_settings").select("wedding_id").eq("public_token",token).maybeSingle();
  let theme=null;
  if(qr?.wedding_id){const {data:invitation}=await supabase.from("invitations").select("published_document").eq("wedding_id",qr.wedding_id).eq("status","published").maybeSingle();theme=invitationIdentity(invitation?.published_document);}
  return NextResponse.json(
    { ok: true, data:{...data,collectionTheme:theme} },
    { headers: { "Cache-Control": "no-store, max-age=0" } }
  );
}
