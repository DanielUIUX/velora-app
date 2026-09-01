import { NextResponse } from "next/server";

import { createClient } from "@/lib/supabase/server";

type RouteContext = { params: Promise<{ slug: string }> };

type PhotoPayload = {
  mimeType?: unknown;
  dataBase64?: unknown;
  fileName?: unknown;
  width?: unknown;
  height?: unknown;
};

export async function POST(request: Request, { params }: RouteContext) {
  const { slug } = await params;
  const supabase = await createClient();

  let body: {
    authorName?: unknown;
    message?: unknown;
    photos?: unknown;
  } = {};

  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Cererea nu este validă." }, { status: 400 });
  }

  const authorName = typeof body.authorName === "string" ? body.authorName.trim() : "";
  const message = typeof body.message === "string" ? body.message.trim() : "";
  const rawPhotos = Array.isArray(body.photos) ? body.photos : [];
  if (rawPhotos.length > 6) {
    return NextResponse.json({ ok: false, error: "Poți adăuga maximum 6 fotografii." }, { status: 400 });
  }

  for (const raw of rawPhotos) {
    const photo = raw && typeof raw === "object" ? (raw as PhotoPayload) : {};
    if (typeof photo.dataBase64 === "string" && photo.dataBase64.length > 1_250_000) {
      return NextResponse.json({ ok: false, error: "Una dintre fotografii este prea mare." }, { status: 413 });
    }
  }

  const photos = rawPhotos.map((raw) => {
    const photo = raw && typeof raw === "object" ? (raw as PhotoPayload) : {};
    return {
      mimeType: typeof photo.mimeType === "string" ? photo.mimeType : "",
      dataBase64: typeof photo.dataBase64 === "string" ? photo.dataBase64 : "",
      fileName: typeof photo.fileName === "string" ? photo.fileName.slice(0, 160) : "guestbook-photo.jpg",
      width: typeof photo.width === "number" ? Math.round(photo.width) : null,
      height: typeof photo.height === "number" ? Math.round(photo.height) : null,
    };
  });

  const { data, error } = await supabase.rpc("guestbook_public_submit_v2", {
    p_slug: slug,
    p_author_name: authorName,
    p_message: message,
    p_photos: photos,
  });

  if (error) {
    return NextResponse.json({ ok: false, error: error.message }, { status: 400 });
  }

  const result = data && typeof data === "object" ? data : { ok: false, error: "Mesajul nu a putut fi trimis." };
  return NextResponse.json(result, { status: (result as { ok?: boolean }).ok ? 200 : 400 });
}
