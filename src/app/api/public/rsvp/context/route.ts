import { NextResponse } from "next/server";

import { createClient } from "@/lib/supabase/server";

type UnknownRecord = Record<string, unknown>;

function asRecord(value: unknown): UnknownRecord | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  return value as UnknownRecord;
}

function unwrap(value: unknown) {
  if (Array.isArray(value)) return value[0] ?? null;
  return value;
}

export async function GET(request: Request) {
  const url = new URL(request.url);
  const slug = url.searchParams.get("slug")?.trim() ?? "";
  const guestToken = url.searchParams.get("guest")?.trim() || null;

  if (!slug || slug.length > 200 || (guestToken && guestToken.length > 200)) {
    return NextResponse.json(
      { ok: false, error: "Invitația nu a fost identificată." },
      { status: 400 }
    );
  }

  const supabase = await createClient();
  const { data, error } = await supabase.rpc("get_public_rsvp_context", {
    p_slug: slug,
    p_guest_token: guestToken,
  });

  if (error) {
    console.error("VELORA public RSVP context RPC error:", error.message);
    return NextResponse.json(
      { ok: false, error: "RSVP-ul nu este disponibil momentan." },
      { status: 400 }
    );
  }

  const context = asRecord(unwrap(data));

  if (!context) {
    return NextResponse.json(
      { ok: false, error: "RSVP-ul nu este disponibil pentru această invitație." },
      { status: 404 }
    );
  }

  if (context.mode === "invalid") {
    return NextResponse.json(
      {
        ok: false,
        error:
          "Linkul personalizat nu mai este valid. Cere mirilor un link nou sau folosește invitația generală.",
      },
      { status: 404 }
    );
  }

  if (context.mode === "generic_disabled") {
    return NextResponse.json(
      {
        ok: false,
        error:
          "RSVP-ul din linkul general este dezactivat. Folosește linkul personalizat primit de la miri.",
      },
      { status: 403 }
    );
  }

  if (context.mode === "generic" && context.closed === true) {
    return NextResponse.json(
      {
        ok: false,
        error:
          "Termenul RSVP s-a încheiat. Pentru modificări, contactează mirii.",
      },
      { status: 403 }
    );
  }

  return NextResponse.json(
    { ok: true, context },
    { headers: { "Cache-Control": "no-store, max-age=0" } }
  );
}
