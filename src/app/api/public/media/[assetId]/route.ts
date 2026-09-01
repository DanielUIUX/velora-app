import { NextResponse } from "next/server";

import { createClient } from "@/lib/supabase/server";

type RouteContext = {
  params: Promise<{
    assetId: string;
  }>;
};

type MediaAccessRow = {
  storage_bucket: string;
  storage_path: string;
  mime_type: string | null;
};

function firstRow(value: unknown): MediaAccessRow | null {
  const candidate = Array.isArray(value) ? value[0] : value;

  if (!candidate || typeof candidate !== "object") {
    return null;
  }

  const record = candidate as Record<string, unknown>;

  if (
    typeof record.storage_bucket !== "string" ||
    typeof record.storage_path !== "string"
  ) {
    return null;
  }

  return {
    storage_bucket: record.storage_bucket,
    storage_path: record.storage_path,
    mime_type:
      typeof record.mime_type === "string" ? record.mime_type : null,
  };
}

export async function GET(
  _request: Request,
  { params }: RouteContext
) {
  const { assetId } = await params;

  if (
    !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
      assetId
    )
  ) {
    return NextResponse.json(
      { ok: false, error: "Media invalidă." },
      { status: 400 }
    );
  }

  const supabase = await createClient();

  const { data: accessData, error: accessError } = await supabase.rpc(
    "get_public_media_asset",
    {
      p_asset_id: assetId,
    }
  );

  if (accessError) {
    console.error("VELORA public media RPC error:", accessError.message);
    return NextResponse.json(
      { ok: false, error: "Media indisponibilă." },
      { status: 404 }
    );
  }

  const media = firstRow(accessData);

  if (!media) {
    return NextResponse.json(
      { ok: false, error: "Media indisponibilă." },
      { status: 404 }
    );
  }

  const { data: file, error: downloadError } = await supabase.storage
    .from(media.storage_bucket)
    .download(media.storage_path);

  if (downloadError || !file) {
    console.error(
      "VELORA public media download error:",
      downloadError?.message
    );

    return NextResponse.json(
      { ok: false, error: "Fișierul nu poate fi încărcat." },
      { status: 404 }
    );
  }

  return new Response(file, {
    status: 200,
    headers: {
      "Content-Type": media.mime_type || file.type || "application/octet-stream",
      "Cache-Control": "public, max-age=86400, s-maxage=86400, immutable",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
