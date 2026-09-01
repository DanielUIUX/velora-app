import { NextResponse } from "next/server";

import { createClient } from "@/lib/supabase/server";

export const runtime = "nodejs";

type RouteContext = { params: Promise<{ mediaId: string }> };

type MediaPayload = {
  ok?: boolean;
  mimeType?: string;
  dataBase64?: string;
};

export async function GET(_request: Request, { params }: RouteContext) {
  const { mediaId } = await params;
  const supabase = await createClient();

  const { data, error } = await supabase.rpc("guestbook_public_media_v2", {
    p_media_id: mediaId,
  });

  if (error || !data || typeof data !== "object") {
    return NextResponse.json({ ok: false }, { status: 404 });
  }

  const payload = data as MediaPayload;
  if (!payload.ok || !payload.dataBase64 || !payload.mimeType) {
    return NextResponse.json({ ok: false }, { status: 404 });
  }

  const bytes = Buffer.from(payload.dataBase64, "base64");
  return new NextResponse(bytes, {
    status: 200,
    headers: {
      "Content-Type": payload.mimeType,
      "Content-Length": String(bytes.byteLength),
      "Cache-Control": "no-store, max-age=0",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
