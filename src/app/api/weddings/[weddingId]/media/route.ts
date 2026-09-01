import { NextResponse } from "next/server";

import { createClient } from "@/lib/supabase/server";

type RouteContext = {
  params: Promise<{
    weddingId: string;
  }>;
};

type MediaRow = {
  id: string;
  storage_bucket: string;
  storage_path: string;
  kind: "image" | "video" | "audio" | "document";
  mime_type: string | null;
  size_bytes: number | null;
  width: number | null;
  height: number | null;
  metadata: Record<string, unknown> | null;
  created_at: string;
};

const PLAN_FILE_LIMIT: Record<string, number> = {
  FREE: 5,
  PREMIUM: 30,
  PRO: 100,
};

const FALLBACK_STORAGE_MB: Record<string, number> = {
  FREE: 100,
  PREMIUM: 2048,
  PRO: 10240,
};

const ALLOWED_IMAGE_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
]);

const ALLOWED_VIDEO_TYPES = new Set([
  "video/mp4",
  "video/webm",
]);

function extensionForMime(mime: string) {
  const map: Record<string, string> = {
    "image/jpeg": "jpg",
    "image/png": "png",
    "image/webp": "webp",
    "video/mp4": "mp4",
    "video/webm": "webm",
  };

  return map[mime] || "bin";
}

function originalNameFromMetadata(
  metadata: Record<string, unknown> | null
) {
  const value = metadata?.original_name;
  return typeof value === "string" ? value : "Fișier media";
}

async function createSignedMedia(
  supabase: Awaited<ReturnType<typeof createClient>>,
  row: MediaRow
) {
  const { data } = await supabase.storage
    .from(row.storage_bucket)
    .createSignedUrl(row.storage_path, 60 * 60);

  return {
    id: row.id,
    kind: row.kind,
    mimeType: row.mime_type,
    sizeBytes: Number(row.size_bytes || 0),
    width: row.width,
    height: row.height,
    originalName: originalNameFromMetadata(row.metadata),
    createdAt: row.created_at,
    url: data?.signedUrl || "",
  };
}

export async function GET(
  _request: Request,
  { params }: RouteContext
) {
  const { weddingId } = await params;
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json(
      { ok: false, error: "Trebuie să fii autentificat." },
      { status: 401 }
    );
  }

  const { data: wedding, error: weddingError } = await supabase
    .from("weddings")
    .select("id, account_id")
    .eq("id", weddingId)
    .single();

  if (weddingError || !wedding) {
    return NextResponse.json(
      { ok: false, error: "Nunta nu a fost găsită sau nu ai acces." },
      { status: 404 }
    );
  }

  const { data: planData } = await supabase.rpc(
    "current_wedding_plan",
    { p_wedding_id: weddingId }
  );

  const plan = String(planData || "free").toUpperCase();

  const { data: storageEntitlement } = await supabase.rpc(
    "wedding_entitlement",
    {
      p_wedding_id: weddingId,
      p_feature_key: "gallery_storage_mb",
    }
  );

  const storageLimitMb = Number(
    storageEntitlement ?? FALLBACK_STORAGE_MB[plan] ?? 100
  );

  const { data: rows, error: mediaError } = await supabase
    .from("media_assets")
    .select(
      `
        id,
        storage_bucket,
        storage_path,
        kind,
        mime_type,
        size_bytes,
        width,
        height,
        metadata,
        created_at
      `
    )
    .eq("wedding_id", weddingId)
    .order("created_at", { ascending: false });

  if (mediaError) {
    return NextResponse.json(
      { ok: false, error: mediaError.message },
      { status: 500 }
    );
  }

  const mediaRows = (rows || []) as MediaRow[];
  const assets = await Promise.all(
    mediaRows.map((row) => createSignedMedia(supabase, row))
  );

  const usedBytes = mediaRows.reduce(
    (total, row) => total + Number(row.size_bytes || 0),
    0
  );

  return NextResponse.json({
    ok: true,
    plan,
    limits: {
      files: PLAN_FILE_LIMIT[plan] ?? 5,
      storageMb: storageLimitMb,
    },
    usage: {
      files: mediaRows.length,
      bytes: usedBytes,
    },
    assets,
  });
}

export async function POST(
  request: Request,
  { params }: RouteContext
) {
  const { weddingId } = await params;
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json(
      { ok: false, error: "Trebuie să fii autentificat." },
      { status: 401 }
    );
  }

  const { data: wedding, error: weddingError } = await supabase
    .from("weddings")
    .select("id, account_id")
    .eq("id", weddingId)
    .single();

  if (weddingError || !wedding) {
    return NextResponse.json(
      { ok: false, error: "Nunta nu a fost găsită sau nu ai acces." },
      { status: 404 }
    );
  }

  const { data: planData } = await supabase.rpc(
    "current_wedding_plan",
    { p_wedding_id: weddingId }
  );

  const plan = String(planData || "free").toUpperCase();
  const fileLimit = PLAN_FILE_LIMIT[plan] ?? 5;

  const { data: storageEntitlement } = await supabase.rpc(
    "wedding_entitlement",
    {
      p_wedding_id: weddingId,
      p_feature_key: "gallery_storage_mb",
    }
  );

  const storageLimitMb = Number(
    storageEntitlement ?? FALLBACK_STORAGE_MB[plan] ?? 100
  );
  const storageLimitBytes = storageLimitMb * 1024 * 1024;

  const { data: existingRows, error: existingError } = await supabase
    .from("media_assets")
    .select("id, size_bytes")
    .eq("wedding_id", weddingId);

  if (existingError) {
    return NextResponse.json(
      { ok: false, error: existingError.message },
      { status: 500 }
    );
  }

  const currentFiles = existingRows?.length || 0;
  const currentBytes = (existingRows || []).reduce(
    (total, row) => total + Number(row.size_bytes || 0),
    0
  );

  if (currentFiles >= fileLimit) {
    return NextResponse.json(
      {
        ok: false,
        error: `Planul ${plan} permite maximum ${fileLimit} fișiere în Media Library.`,
      },
      { status: 403 }
    );
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json(
      { ok: false, error: "Upload invalid." },
      { status: 400 }
    );
  }

  const fileValue = formData.get("file");

  if (!(fileValue instanceof File)) {
    return NextResponse.json(
      { ok: false, error: "Nu a fost trimis niciun fișier." },
      { status: 400 }
    );
  }

  const file = fileValue;
  const isImage = ALLOWED_IMAGE_TYPES.has(file.type);
  const isVideo = ALLOWED_VIDEO_TYPES.has(file.type);

  if (!isImage && !isVideo) {
    return NextResponse.json(
      {
        ok: false,
        error: "VELORA acceptă JPG, PNG, WEBP, MP4 și WEBM.",
      },
      { status: 415 }
    );
  }

  if (isVideo && plan !== "PRO") {
    return NextResponse.json(
      {
        ok: false,
        error: "Video în Media Library este disponibil doar în PRO.",
      },
      { status: 403 }
    );
  }

  if (currentBytes + file.size > storageLimitBytes) {
    return NextResponse.json(
      {
        ok: false,
        error: `Ai depăși limita de ${storageLimitMb} MB a planului ${plan}.`,
      },
      { status: 413 }
    );
  }

  const widthValue = Number(formData.get("width") || 0);
  const heightValue = Number(formData.get("height") || 0);
  const width = Number.isFinite(widthValue) && widthValue > 0 ? widthValue : null;
  const height = Number.isFinite(heightValue) && heightValue > 0 ? heightValue : null;

  const assetId = crypto.randomUUID();
  const extension = extensionForMime(file.type);
  const storagePath = `${weddingId}/${assetId}.${extension}`;
  const bucket = "wedding-media";

  const { error: uploadError } = await supabase.storage
    .from(bucket)
    .upload(storagePath, file, {
      contentType: file.type,
      cacheControl: "3600",
      upsert: false,
    });

  if (uploadError) {
    return NextResponse.json(
      { ok: false, error: uploadError.message },
      { status: 500 }
    );
  }

  const kind = isVideo ? "video" : "image";

  const { data: inserted, error: insertError } = await supabase
    .from("media_assets")
    .insert({
      id: assetId,
      account_id: wedding.account_id,
      wedding_id: weddingId,
      uploaded_by: user.id,
      kind,
      storage_bucket: bucket,
      storage_path: storagePath,
      mime_type: file.type,
      size_bytes: file.size,
      width,
      height,
      metadata: {
        original_name: file.name,
      },
    })
    .select(
      `
        id,
        storage_bucket,
        storage_path,
        kind,
        mime_type,
        size_bytes,
        width,
        height,
        metadata,
        created_at
      `
    )
    .single();

  if (insertError || !inserted) {
    await supabase.storage.from(bucket).remove([storagePath]);

    return NextResponse.json(
      { ok: false, error: insertError?.message || "Fișierul nu a putut fi înregistrat." },
      { status: 500 }
    );
  }

  const asset = await createSignedMedia(
    supabase,
    inserted as MediaRow
  );

  return NextResponse.json({
    ok: true,
    asset,
  });
}
