import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";

import { createClient } from "@/lib/supabase/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const ALLOWED = new Set(["image/jpeg", "image/png", "image/webp"]);
const MAX_BYTES = 8 * 1024 * 1024;

type Ctx = { params: Promise<{ weddingId: string }> };

function safeName(value: string) {
  return value
    .normalize("NFKD")
    .replace(/[^a-zA-Z0-9._-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(-110) || "photo.jpg";
}

export async function POST(request: Request, { params }: Ctx) {
  try {
    const { weddingId } = await params;
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ ok: false, error: "Trebuie să fii autentificat." }, { status: 401 });
    }

    const { data: wedding, error: weddingError } = await supabase
      .from("weddings")
      .select("id,account_id")
      .eq("id", weddingId)
      .maybeSingle();

    if (weddingError || !wedding) {
      return NextResponse.json({ ok: false, error: "Nunta nu a fost găsită sau nu ai acces." }, { status: 404 });
    }

    const contentType = (request.headers.get("content-type") || "").split(";")[0].trim().toLowerCase();
    if (!ALLOWED.has(contentType)) {
      return NextResponse.json({ ok: false, error: "Folosește JPG, PNG sau WEBP." }, { status: 415 });
    }

    const contentLength = Number(request.headers.get("content-length") || 0);
    if (contentLength > MAX_BYTES) {
      return NextResponse.json({ ok: false, error: "Fotografia depășește limita de 8 MB." }, { status: 413 });
    }

    const bytes = Buffer.from(await request.arrayBuffer());
    if (!bytes.byteLength) {
      return NextResponse.json({ ok: false, error: "Fișierul este gol." }, { status: 400 });
    }
    if (bytes.byteLength > MAX_BYTES) {
      return NextResponse.json({ ok: false, error: "Fotografia depășește limita de 8 MB." }, { status: 413 });
    }

    const entitlement = await supabase.rpc("wedding_entitlement", { p_wedding_id: weddingId, p_feature_key: "gallery_storage_mb" });
    const storageMb = Number(entitlement.data ?? 100) || 100;
    const currentUsage = await supabase.from("media_assets").select("size_bytes").eq("wedding_id", weddingId);
    if (currentUsage.error) return NextResponse.json({ ok: false, error: currentUsage.error.message }, { status: 400 });
    const usedBytes = (currentUsage.data ?? []).reduce((sum, row) => sum + Number(row.size_bytes ?? 0), 0);
    if (usedBytes + bytes.byteLength > storageMb * 1024 * 1024) {
      return NextResponse.json({ ok: false, error: `Ai atins limita de spațiu a galeriei (${storageMb >= 1024 ? `${storageMb / 1024} GB` : `${storageMb} MB`}).` }, { status: 413 });
    }

    const url = new URL(request.url);
    const originalName = safeName(url.searchParams.get("name") || "photo.jpg");

    let { data: gallery, error: galleryError } = await supabase
      .from("galleries")
      .select("id")
      .eq("wedding_id", weddingId)
      .maybeSingle();

    if (galleryError) {
      return NextResponse.json({ ok: false, error: galleryError.message }, { status: 400 });
    }

    if (!gallery) {
      const created = await supabase
        .from("galleries")
        .insert({ wedding_id: weddingId })
        .select("id")
        .single();
      if (created.error) {
        return NextResponse.json({ ok: false, error: created.error.message }, { status: 400 });
      }
      gallery = created.data;
    }

    const path = `${weddingId}/gallery/owner/${randomUUID()}-${originalName}`;
    const storageUpload = await supabase.storage.from("wedding-media").upload(path, bytes, {
      contentType,
      cacheControl: "3600",
      upsert: false,
    });

    if (storageUpload.error) {
      return NextResponse.json({ ok: false, error: storageUpload.error.message }, { status: 400 });
    }

    const assetInsert = await supabase
      .from("media_assets")
      .insert({
        account_id: wedding.account_id,
        wedding_id: weddingId,
        uploaded_by: user.id,
        kind: "image",
        storage_bucket: "wedding-media",
        storage_path: path,
        mime_type: contentType,
        size_bytes: bytes.byteLength,
        metadata: { original_name: originalName, source: "gallery_owner" },
      })
      .select("id")
      .single();

    if (assetInsert.error) {
      await supabase.storage.from("wedding-media").remove([path]);
      return NextResponse.json({ ok: false, error: assetInsert.error.message }, { status: 400 });
    }

    const maxOrder = await supabase
      .from("gallery_items")
      .select("sort_order")
      .eq("gallery_id", gallery.id)
      .order("sort_order", { ascending: false })
      .limit(1)
      .maybeSingle();

    const itemInsert = await supabase.from("gallery_items").insert({
      gallery_id: gallery.id,
      asset_id: assetInsert.data.id,
      status: "published",
      source: "owner",
      published_at: new Date().toISOString(),
      sort_order: Number(maxOrder.data?.sort_order ?? -1) + 1,
    });

    if (itemInsert.error) {
      await supabase.storage.from("wedding-media").remove([path]);
      await supabase.from("media_assets").delete().eq("id", assetInsert.data.id);
      return NextResponse.json({ ok: false, error: itemInsert.error.message }, { status: 400 });
    }

    return NextResponse.json({ ok: true, uploaded: 1, assetId: assetInsert.data.id }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    return NextResponse.json(
      { ok: false, error: error instanceof Error ? error.message : "Fotografia nu a putut fi încărcată." },
      { status: 500 },
    );
  }
}
