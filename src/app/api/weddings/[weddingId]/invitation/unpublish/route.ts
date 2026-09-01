import { NextResponse } from "next/server";

import { createClient } from "@/lib/supabase/server";

type RouteContext = {
  params: Promise<{
    weddingId: string;
  }>;
};

type JsonRecord = Record<string, unknown>;

function isRecord(value: unknown): value is JsonRecord {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

export async function POST(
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
      {
        ok: false,
        error: "Trebuie să fii autentificat.",
      },
      { status: 401 }
    );
  }

  const { data, error } = await supabase.rpc(
    "unpublish_wedding_invitation",
    {
      p_wedding_id: weddingId,
    }
  );

  if (error) {
    const message =
      error.message || "Invitația nu a putut fi scoasă din public.";

    const status = /permisiunea|permisiune|acces/i.test(message)
      ? 403
      : /nu există|nu exista/i.test(message)
        ? 404
        : 400;

    return NextResponse.json(
      {
        ok: false,
        error: message,
      },
      { status }
    );
  }

  const result = isRecord(data) ? data : {};

  return NextResponse.json({
    ok: true,
    invitation: {
      status: "draft",
      alreadyDraft: result.alreadyDraft === true,
      draftVersion: Number(result.draftVersion || 0),
      previousPublishedVersion: Number(
        result.previousPublishedVersion || 0
      ),
    },
  });
}
