import { NextResponse } from "next/server";

import { createClient } from "@/lib/supabase/server";

type RouteContext = {
  params: Promise<{
    weddingId: string;
  }>;
};

function displayStatus(
  weddingStatus: string | null | undefined,
  invitationStatus: string | null | undefined
) {
  const wedding = String(weddingStatus || "draft").toLowerCase();
  const invitation = String(invitationStatus || "draft").toLowerCase();

  if (wedding === "cancelled") {
    return { label: "ANULATĂ", code: "cancelled" };
  }

  if (wedding === "archived") {
    return { label: "ARHIVATĂ", code: "archived" };
  }

  // Pentru utilizator acesta este semnalul cel mai important:
  // invitația publică este live, chiar dacă un wedding vechi a rămas draft.
  if (invitation === "published") {
    return { label: "LIVE", code: "live" };
  }

  if (wedding === "active") {
    return { label: "ACTIVĂ", code: "active" };
  }

  return { label: "DRAFT", code: "draft" };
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
    .select("id, status")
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
    .select("status")
    .eq("wedding_id", weddingId)
    .maybeSingle();

  if (invitationError) {
    return NextResponse.json(
      { ok: false, error: invitationError.message },
      { status: 500 }
    );
  }

  const status = displayStatus(wedding.status, invitation?.status);

  return NextResponse.json(
    {
      ok: true,
      ...status,
      weddingStatus: wedding.status,
      invitationStatus: invitation?.status ?? null,
    },
    {
      headers: {
        "Cache-Control": "no-store, max-age=0",
      },
    }
  );
}
