import { NextResponse } from "next/server";

import {
  detectPublicImageMime,
  imageExtensionForMime,
  isUuid,
} from "@/lib/security/public-media";
import { createClient } from "@/lib/supabase/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ slug: string; assetId: string }> };

export async function GET(request: Request, { params }: Ctx) {
  const { slug: rawSlug, assetId } = await params;
  const slug = rawSlug.trim();

  if (!slug || slug.length > 200 || !isUuid(assetId)) {
    return new NextResponse("Not found", { status: 404 });
  }

  const supabase = await createClient();
  const asDownload = new URL(request.url).searchParams.get("download") === "1";

  if (asDownload) {
    const context = await supabase.rpc("gallery_public_context_v1", {
      p_slug: slug,
    });
    if (context.error || !context.data?.ok || !context.data?.published) {
      return new NextResponse("Not found", { status: 404 });
    }
    if (context.data.allowDownloads === false) {
      return new NextResponse("Downloads disabled", { status: 403 });
    }
  }

  const { data, error } = await supabase.rpc("gallery_public_asset_v1", {
    p_slug: slug,
    p_asset_id: assetId,
  });

  if (error || !data?.ok || data.bucket !== "wedding-media") {
    if (error) {
      console.error("VELORA public gallery asset RPC error:", error.message);
    }
    return new NextResponse("Not found", { status: 404 });
  }

  const downloaded = await supabase.storage.from("wedding-media").download(data.path);
  if (downloaded.error || !downloaded.data) {
    return new NextResponse("Not found", { status: 404 });
  }

  const bytes = new Uint8Array(await downloaded.data.arrayBuffer());
  const detectedMime = detectPublicImageMime(bytes);
  if (!detectedMime) {
    console.error("VELORA public gallery rejected non-image asset:", assetId);
    return new NextResponse("Not found", { status: 404 });
  }

  const extension = imageExtensionForMime(detectedMime);

  return new NextResponse(bytes, {
    headers: {
      "Content-Type": detectedMime,
      "Content-Length": String(bytes.byteLength),
      "Cache-Control": "public, max-age=600",
      "X-Content-Type-Options": "nosniff",
      "Content-Security-Policy": "default-src 'none'; sandbox",
      ...(asDownload
        ? {
            "Content-Disposition": `attachment; filename="velora-${assetId}.${extension}"`,
          }
        : {}),
    },
  });
}
