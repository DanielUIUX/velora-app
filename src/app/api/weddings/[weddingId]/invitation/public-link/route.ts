import { NextResponse } from "next/server";

import { createClient } from "@/lib/supabase/server";

type RouteContext = {
  params: Promise<{
    weddingId: string;
  }>;
};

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
    .select("id, slug")
    .eq("id", weddingId)
    .maybeSingle();

  if (weddingError) {
    return NextResponse.json(
      { ok: false, error: weddingError.message },
      { status: 500 }
    );
  }

  if (!wedding) {
    return NextResponse.json(
      { ok: false, error: "Nunta nu a fost găsită sau nu ai acces la ea." },
      { status: 404 }
    );
  }

  const { data: invitation, error: invitationError } = await supabase
    .from("invitations")
    .select("status, published_version, published_at")
    .eq("wedding_id", weddingId)
    .maybeSingle();

  if (invitationError) {
    return NextResponse.json(
      { ok: false, error: invitationError.message },
      { status: 500 }
    );
  }

  const published = invitation?.status === "published";
  const slug = published && wedding.slug ? wedding.slug : null;

  return NextResponse.json(
    {
      ok: true,
      published,
      slug,
      path: slug ? `/invite/${encodeURIComponent(slug)}` : null,
      publishedVersion: invitation?.published_version ?? null,
      publishedAt: invitation?.published_at ?? null,
    },
    {
      headers: {
        "Cache-Control": "no-store, max-age=0",
      },
    }
  );
}
