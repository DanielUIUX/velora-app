import { NextResponse } from "next/server";

import { detectPublicImageMime, isUuid } from "@/lib/security/public-media";
import { createClient } from "@/lib/supabase/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type RouteContext = { params: Promise<{ mediaId: string }> };

type MediaPayload = {
  ok?: boolean;
  mimeType?: string;
  dataBase64?: string;
};

export async function GET(_request: Request, { params }: RouteContext) {
  const { mediaId } = await params;

  if (!isUuid(mediaId)) {
    return NextResponse.json({ ok: false }, { status: 404 });
  }

  const supabase = await createClient();
  const { data, error } = await supabase.rpc("guestbook_public_media_v2", {
    p_media_id: mediaId,
  });

  if (error || !data || typeof data !== "object") {
    if (error) {
      console.error("VELORA public guestbook media RPC error:", error.message);
    }
    return NextResponse.json({ ok: false }, { status: 404 });
  }

  const payload = data as MediaPayload;
  if (!payload.ok || !payload.dataBase64) {
    return NextResponse.json({ ok: false }, { status: 404 });
  }

  const bytes = Buffer.from(payload.dataBase64, "base64");
  const detectedMime = detectPublicImageMime(bytes);
  if (!bytes.byteLength || !detectedMime) {
    return NextResponse.json({ ok: false }, { status: 404 });
  }

  return new NextResponse(bytes, {
    status: 200,
    headers: {
      "Content-Type": detectedMime,
      "Content-Length": String(bytes.byteLength),
      "Cache-Control": "no-store, max-age=0",
      "X-Content-Type-Options": "nosniff",
      "Content-Security-Policy": "default-src 'none'; sandbox",
    },
  });
}
