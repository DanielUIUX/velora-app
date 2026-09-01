import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";

import { createAdminClient } from "@/lib/supabase/admin";
import {
  detectPublicImageMime,
  SAFE_PUBLIC_IMAGE_MIME_TYPES,
} from "@/lib/security/public-media";
import {
  checkPublicRateLimit,
  publicRateLimitResponse,
} from "@/lib/security/public-rate-limit";
import { createClient } from "@/lib/supabase/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_BYTES = 8 * 1024 * 1024;

type Ctx = { params: Promise<{ slug: string }> };

function safeName(value: string) {
  return (
    value
      .normalize("NFKD")
      .replace(/[^a-zA-Z0-9._-]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(-110) || "guest-photo.jpg"
  );
}

export async function POST(request: Request, { params }: Ctx) {
  try {
    const { slug: rawSlug } = await params;
    const slug = rawSlug.trim();

    if (!slug || slug.length > 200) {
      return NextResponse.json(
        { ok: false, error: "Galeria nu a fost găsită." },
        { status: 404 }
      );
    }

    const rateLimit = await checkPublicRateLimit(request, {
      scope: "gallery-upload",
      resource: slug,
      limit: 20,
      windowSeconds: 600,
    });
    if (!rateLimit.allowed) {
      return publicRateLimitResponse(rateLimit);
    }

    // Read-only public context stays available through the normal public client.
    const publicSupabase = await createClient();
    const context = await publicSupabase.rpc("gallery_public_upload_context_v1", {
      p_slug: slug,
    });

    if (context.error || !context.data?.ok) {
      if (context.error) {
        console.error(
          "VELORA public gallery upload context RPC error:",
          context.error.message
        );
      }
      return NextResponse.json(
        { ok: false, error: "Uploadul nu este disponibil pentru această galerie." },
        { status: 403 }
      );
    }

    if (typeof context.data.weddingId !== "string") {
      console.error("VELORA public gallery upload context missing weddingId");
      return NextResponse.json(
        { ok: false, error: "Uploadul nu este disponibil momentan." },
        { status: 500 }
      );
    }

    const contentType = (request.headers.get("content-type") || "")
      .split(";")[0]
      .trim()
      .toLowerCase();

    if (
      !SAFE_PUBLIC_IMAGE_MIME_TYPES.has(
        contentType as "image/jpeg" | "image/png" | "image/webp"
      )
    ) {
      return NextResponse.json(
        { ok: false, error: "Folosește JPG, PNG sau WEBP." },
        { status: 415 }
      );
    }

    const contentLength = Number(request.headers.get("content-length") || 0);
    if (Number.isFinite(contentLength) && contentLength > MAX_BYTES) {
      return NextResponse.json(
        { ok: false, error: "Fotografia trebuie să aibă maximum 8 MB." },
        { status: 413 }
      );
    }

    const bytes = Buffer.from(await request.arrayBuffer());
    if (!bytes.byteLength || bytes.byteLength > MAX_BYTES) {
      return NextResponse.json(
        { ok: false, error: "Fotografia trebuie să aibă maximum 8 MB." },
        { status: 413 }
      );
    }

    const detectedMime = detectPublicImageMime(bytes);
    if (!detectedMime || detectedMime !== contentType) {
      return NextResponse.json(
        { ok: false, error: "Conținutul fotografiei nu corespunde formatului declarat." },
        { status: 415 }
      );
    }

    const url = new URL(request.url);
    const originalName = safeName(
      url.searchParams.get("name") || "guest-photo.jpg"
    );
    const path = `${context.data.weddingId}/gallery/guest/${randomUUID()}-${originalName}`;

    // The actual write is server-only. After the paired SQL is applied,
    // anon/authenticated users can no longer insert directly into wedding-media.
    const adminSupabase = createAdminClient();

    const upload = await adminSupabase.storage
      .from("wedding-media")
      .upload(path, bytes, {
        contentType: detectedMime,
        cacheControl: "3600",
        upsert: false,
      });

    if (upload.error) {
      console.error(
        "VELORA public gallery storage upload error:",
        upload.error.message
      );
      return NextResponse.json(
        { ok: false, error: "Fotografia nu a putut fi încărcată." },
        { status: 400 }
      );
    }

    const registered = await adminSupabase.rpc(
      "gallery_public_register_upload_v1",
      {
        p_slug: slug,
        p_storage_path: path,
        p_mime_type: detectedMime,
        p_size_bytes: bytes.byteLength,
        p_original_name: originalName,
      }
    );

    if (registered.error || !registered.data?.ok) {
      await adminSupabase.storage.from("wedding-media").remove([path]);

      if (registered.error) {
        console.error(
          "VELORA public gallery register RPC error:",
          registered.error.message
        );
      }

      return NextResponse.json(
        { ok: false, error: "Fotografia nu a putut fi înregistrată." },
        { status: 400 }
      );
    }

    return NextResponse.json(
      {
        ok: true,
        uploaded: 1,
        pending: Boolean(context.data.moderationEnabled),
        assetId: registered.data.assetId,
      },
      { headers: { "Cache-Control": "no-store, max-age=0" } }
    );
  } catch (error) {
    console.error("VELORA public gallery upload error:", error);
    return NextResponse.json(
      { ok: false, error: "Uploadul nu a putut fi procesat." },
      { status: 500 }
    );
  }
}
