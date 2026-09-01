import { NextResponse } from "next/server";

import { createClient } from "@/lib/supabase/server";

type WeddingRow = {
  id: string;
  created_at: string | null;
};

type InvitationRow = {
  wedding_id: string;
  status: string | null;
};

export async function GET() {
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

  const { data: weddings, error: weddingsError } = await supabase
    .from("weddings")
    .select("id,created_at")
    .order("created_at", { ascending: false });

  if (weddingsError) {
    return NextResponse.json(
      { ok: false, error: weddingsError.message },
      { status: 500 }
    );
  }

  const weddingRows = (weddings ?? []) as WeddingRow[];
  const weddingIds = weddingRows.map((wedding) => wedding.id);

  let invitations: InvitationRow[] = [];

  if (weddingIds.length > 0) {
    const { data, error } = await supabase
      .from("invitations")
      .select("wedding_id,status")
      .in("wedding_id", weddingIds);

    if (error) {
      return NextResponse.json(
        { ok: false, error: error.message },
        { status: 500 }
      );
    }

    invitations = (data ?? []) as InvitationRow[];
  }

  const invitationStatusByWedding = new Map(
    invitations.map((invitation) => [
      invitation.wedding_id,
      invitation.status,
    ])
  );

  return NextResponse.json(
    {
      ok: true,
      weddings: weddingRows.map((wedding) => {
        const invitationStatus =
          invitationStatusByWedding.get(wedding.id) ?? "draft";

        return {
          id: wedding.id,
          invitationStatus,
          label: invitationStatus === "published" ? "LIVE" : "DRAFT",
        };
      }),
    },
    {
      headers: {
        "Cache-Control": "no-store, max-age=0",
      },
    }
  );
}
