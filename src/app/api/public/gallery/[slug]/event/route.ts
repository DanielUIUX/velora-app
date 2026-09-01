import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ slug: string }> };

export async function POST(request: Request, { params }: Ctx) {
  const { slug } = await params;
  const supabase = await createClient();

  let body: any = {};
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Cerere invalidă." }, { status: 400 });
  }

  const eventType = String(body.eventType || "");
  if (!["open", "photo_view", "download"].includes(eventType)) {
    return NextResponse.json({ ok: false, error: "Eveniment invalid." }, { status: 400 });
  }

  const { data, error } = await supabase.rpc("gallery_public_event_v1", {
    p_slug: slug,
    p_event_type: eventType,
    p_asset_id: body.assetId ? String(body.assetId) : null,
    p_session_id: body.sessionId ? String(body.sessionId) : null,
  });

  if (error) return NextResponse.json({ ok: false, error: error.message }, { status: 400 });
  return NextResponse.json(data ?? { ok: true }, { headers: { "Cache-Control": "no-store" } });
}
