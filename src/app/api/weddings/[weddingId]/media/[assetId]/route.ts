import { NextResponse } from "next/server";

import { createClient } from "@/lib/supabase/server";

type RouteContext = {
  params: Promise<{
    weddingId: string;
    assetId: string;
  }>;
};

export async function DELETE(
  _request: Request,
  { params }: RouteContext
) {
  const { weddingId, assetId } = await params;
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

  const { data: asset, error: readError } = await supabase
    .from("media_assets")
    .select("id, wedding_id, storage_bucket, storage_path")
    .eq("id", assetId)
    .eq("wedding_id", weddingId)
    .maybeSingle();

  if (readError) {
    return NextResponse.json(
      { ok: false, error: readError.message },
      { status: 500 }
    );
  }

  if (!asset) {
    return NextResponse.json(
      { ok: false, error: "Fișierul media nu a fost găsit." },
      { status: 404 }
    );
  }

  const { error: storageError } = await supabase.storage
    .from(asset.storage_bucket)
    .remove([asset.storage_path]);

  if (storageError) {
    return NextResponse.json(
      { ok: false, error: storageError.message },
      { status: 500 }
    );
  }

  const { error: deleteError } = await supabase
    .from("media_assets")
    .delete()
    .eq("id", assetId)
    .eq("wedding_id", weddingId);

  if (deleteError) {
    return NextResponse.json(
      { ok: false, error: deleteError.message },
      { status: 500 }
    );
  }

  return NextResponse.json({ ok: true });
}
