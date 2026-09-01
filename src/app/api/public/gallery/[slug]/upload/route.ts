import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";

import { createClient } from "@/lib/supabase/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const ALLOWED = new Set(["image/jpeg", "image/png", "image/webp"]);
const MAX_BYTES = 8 * 1024 * 1024;

type Ctx = { params: Promise<{ slug: string }> };

function safeName(value: string) {
  return value.normalize("NFKD").replace(/[^a-zA-Z0-9._-]+/g, "-").replace(/^-+|-+$/g, "").slice(-110) || "guest-photo.jpg";
}

export async function POST(request: Request, { params }: Ctx) {
  try {
    const { slug } = await params;
    const supabase = await createClient();
    const context = await supabase.rpc("gallery_public_upload_context_v1", { p_slug: slug });

    if (context.error || !context.data?.ok) {
      return NextResponse.json({ ok: false, error: context.error?.message || context.data?.error || "Upload indisponibil." }, { status: 403 });
    }

    const contentType = (request.headers.get("content-type") || "").split(";")[0].trim().toLowerCase();
    if (!ALLOWED.has(contentType)) {
      return NextResponse.json({ ok: false, error: "Folosește JPG, PNG sau WEBP." }, { status: 415 });
    }

    const bytes = Buffer.from(await request.arrayBuffer());
    if (!bytes.byteLength || bytes.byteLength > MAX_BYTES) {
      return NextResponse.json({ ok: false, error: "Fotografia trebuie să aibă maximum 8 MB." }, { status: 413 });
    }

    const url = new URL(request.url);
    const originalName = safeName(url.searchParams.get("name") || "guest-photo.jpg");
    const path = `${context.data.weddingId}/gallery/guest/${randomUUID()}-${originalName}`;

    const upload = await supabase.storage.from("wedding-media").upload(path, bytes, {
      contentType,
      cacheControl: "3600",
      upsert: false,
    });

    if (upload.error) {
      return NextResponse.json({ ok: false, error: upload.error.message }, { status: 400 });
    }

    const registered = await supabase.rpc("gallery_public_register_upload_v1", {
      p_slug: slug,
      p_storage_path: path,
      p_mime_type: contentType,
      p_size_bytes: bytes.byteLength,
      p_original_name: originalName,
    });

    if (registered.error || !registered.data?.ok) {
      await supabase.storage.from("wedding-media").remove([path]);
      return NextResponse.json({ ok: false, error: registered.error?.message || registered.data?.error || "Fotografia nu a putut fi înregistrată." }, { status: 400 });
    }

    return NextResponse.json({
      ok: true,
      uploaded: 1,
      pending: Boolean(context.data.moderationEnabled),
      assetId: registered.data.assetId,
    });
  } catch (error) {
    return NextResponse.json({ ok: false, error: error instanceof Error ? error.message : "Upload nereușit." }, { status: 500 });
  }
}
