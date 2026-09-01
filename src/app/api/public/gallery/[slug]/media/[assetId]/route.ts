import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ slug: string; assetId: string }> };

export async function GET(request: Request, { params }: Ctx) {
  const { slug, assetId } = await params;
  const supabase = await createClient();
  const asDownload = new URL(request.url).searchParams.get("download") === "1";

  if (asDownload) {
    const context = await supabase.rpc("gallery_public_context_v1", { p_slug: slug });
    if (context.error || !context.data?.ok || !context.data?.published) return new NextResponse("Not found", { status: 404 });
    if (context.data.allowDownloads === false) return new NextResponse("Downloads disabled", { status: 403 });
  }

  const { data, error } = await supabase.rpc("gallery_public_asset_v1", { p_slug: slug, p_asset_id: assetId });
  if (error || !data?.ok) return new NextResponse("Not found", { status: 404 });

  const downloaded = await supabase.storage.from(data.bucket).download(data.path);
  if (downloaded.error || !downloaded.data) return new NextResponse("Not found", { status: 404 });

  return new NextResponse(await downloaded.data.arrayBuffer(), {
    headers: {
      "Content-Type": data.mimeType || downloaded.data.type || "image/jpeg",
      "Cache-Control": "public, max-age=600",
      ...(asDownload ? { "Content-Disposition": `attachment; filename="velora-${assetId}.jpg"` } : {}),
    },
  });
}
