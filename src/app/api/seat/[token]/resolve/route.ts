import { NextResponse } from "next/server";

import { createClient } from "@/lib/supabase/server";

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
    return NextResponse.json(
      { ok: false, error: "Codul QR nu este valid." },
      { status: 404 }
    );
  }

  let body: Record<string, unknown> = {};
  try {
    const raw = await request.json();
    if (raw && typeof raw === "object" && !Array.isArray(raw)) {
      body = raw as Record<string, unknown>;
    }
  } catch {
    return NextResponse.json(
      { ok: false, error: "Cererea nu este validă." },
      { status: 400 }
    );
  }

  const guestId = uuidOrNull(body.guestId);
  if (!guestId) {
    return NextResponse.json(
      { ok: false, error: "Invitatul nu este valid." },
      { status: 400 }
    );
  }

  const supabase = await createClient();
  const { data, error } = await supabase.rpc("qr_public_resolve", {
    p_public_token: token,
    p_guest_id: guestId,
    p_session_id: uuidOrNull(body.sessionId),
  });

  if (error || !data) {
    return NextResponse.json(
      { ok: false, error: "Locul nu mai este disponibil momentan." },
      { status: 404 }
    );
  }

  return NextResponse.json(
    { ok: true, data },
    { headers: { "Cache-Control": "no-store, max-age=0" } }
  );
}
