import { NextResponse } from "next/server";

import { createClient } from "@/lib/supabase/server";

type Ctx = { params: Promise<{ slug: string }> };

export async function GET(_request: Request, { params }: Ctx) {
  const { slug: rawSlug } = await params;
  const slug = rawSlug.trim();

  if (!slug || slug.length > 200) {
    return NextResponse.json(
      { ok: false, error: "Galeria nu a fost găsită." },
      { status: 404 }
    );
  }

  const supabase = await createClient();
  const { data, error } = await supabase.rpc("gallery_public_context_v1", {
    p_slug: slug,
  });

  if (error) {
    console.error("VELORA public gallery context RPC error:", error.message);
    return NextResponse.json(
      { ok: false, error: "Galeria nu este disponibilă momentan." },
      { status: 404 }
    );
  }

  return NextResponse.json(data, {
    headers: { "Cache-Control": "no-store, max-age=0" },
  });
}
