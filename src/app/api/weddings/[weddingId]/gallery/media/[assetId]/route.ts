import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ weddingId: string; assetId: string }> };

export async function GET(request: Request, { params }: Ctx) {
  const { weddingId, assetId } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return new NextResponse("Unauthorized", { status: 401 });

  const { data: asset } = await supabase
    .from("media_assets")
    .select("storage_bucket,storage_path,mime_type")
    .eq("id", assetId)
    .eq("wedding_id", weddingId)
    .maybeSingle();
  if (!asset) return new NextResponse("Not found", { status: 404 });

  const downloaded = await supabase.storage.from(asset.storage_bucket).download(asset.storage_path);
  if (downloaded.error || !downloaded.data) return new NextResponse("Not found", { status: 404 });

  const asDownload = new URL(request.url).searchParams.get("download") === "1";
  return new NextResponse(await downloaded.data.arrayBuffer(), {
    headers: {
      "Content-Type": asset.mime_type || downloaded.data.type || "image/jpeg",
      "Cache-Control": "private, max-age=300",
      ...(asDownload ? { "Content-Disposition": `attachment; filename="velora-${assetId}.jpg"` } : {}),
    },
  });
}
