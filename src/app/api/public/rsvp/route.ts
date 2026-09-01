import { NextResponse } from "next/server";

import { createAdminClient } from "@/lib/supabase/admin";
import {
  checkPublicRateLimit,
  publicRateLimitResponse,
} from "@/lib/security/public-rate-limit";

type UnknownRecord = Record<string, unknown>;
type GuestType = "adult" | "child" | "infant";

function asRecord(value: unknown): UnknownRecord | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  return value as UnknownRecord;
}

function unwrap(value: unknown) {
  if (Array.isArray(value)) return value[0] ?? null;
  return value;
}

function cleanText(value: unknown, maxLength: number) {
  return typeof value === "string" ? value.trim().slice(0, maxLength) : "";
}

function normalizeGuestType(value: unknown): GuestType {
  return value === "child" || value === "infant" ? value : "adult";
}

export async function POST(request: Request) {
  const contentLength = Number(request.headers.get("content-length") || 0);
  if (Number.isFinite(contentLength) && contentLength > 64 * 1024) {
    return NextResponse.json(
      { ok: false, error: "Datele RSVP trimise sunt prea mari." },
      { status: 413 }
    );
  }

  let body: UnknownRecord;

  try {
    const parsed = await request.json();
    const record = asRecord(parsed);
    if (!record) throw new Error("invalid");
    body = record;
  } catch {
    return NextResponse.json(
      { ok: false, error: "Datele RSVP trimise nu sunt valide." },
      { status: 400 }
    );
  }

  const slug = cleanText(body.slug, 200);
  const guestToken = cleanText(body.guestToken, 200) || null;
  const genericName = cleanText(body.genericName, 160) || null;
  const attending = body.attending;
  const rawPeople = Array.isArray(body.people) ? body.people : [];

  if (!slug || typeof attending !== "boolean") {
    return NextResponse.json(
      { ok: false, error: "Răspunsul RSVP este incomplet." },
      { status: 422 }
    );
  }

  const rateLimit = await checkPublicRateLimit(request, {
    scope: "rsvp-submit",
    resource: slug,
    limit: 12,
    windowSeconds: 600,
  });
  if (!rateLimit.allowed) {
    return publicRateLimitResponse(rateLimit);
  }

  if (!guestToken && !genericName) {
    return NextResponse.json(
      { ok: false, error: "Completează numele pentru a trimite RSVP-ul." },
      { status: 422 }
    );
  }

  if (attending && (rawPeople.length < 1 || rawPeople.length > 12)) {
    return NextResponse.json(
      { ok: false, error: "Numărul persoanelor confirmate nu este valid." },
      { status: 422 }
    );
  }

  const people = attending
    ? rawPeople.map((value) => {
        const person = asRecord(value) || {};
        return {
          name: cleanText(person.name, 160),
          guestType: normalizeGuestType(person.guestType),
          menuChoice: cleanText(person.menuChoice, 120) || "Standard",
          allergies: cleanText(person.allergies, 500),
        };
      })
    : [];

  if (attending && people.some((person) => !person.name)) {
    return NextResponse.json(
      { ok: false, error: "Completează numele tuturor persoanelor care participă." },
      { status: 422 }
    );
  }

  // The public browser can reach only this Next route.
  // The mutation RPC itself is service_role-only after the paired SQL hardening.
  const supabase = createAdminClient();
  const { data, error } = await supabase.rpc("submit_public_rsvp", {
    p_slug: slug,
    p_guest_token: guestToken,
    p_attending: attending,
    p_generic_name: genericName,
    p_people: people,
  });

  if (error) {
    const message = error.message || "Răspunsul nu a putut fi trimis.";
    const safeMessage = /CAPACITY_EXCEEDED/i.test(message)
      ? "Ai selectat mai multe persoane decât permite invitația."
      : /INVALID_GUEST_LINK/i.test(message)
        ? "Linkul personalizat nu mai este valid."
        : /RSVP_CLOSED/i.test(message)
          ? "Termenul RSVP s-a încheiat. Pentru modificări, contactează mirii."
          : /GENERIC_RSVP_DISABLED/i.test(message)
            ? "RSVP-ul din linkul general este dezactivat. Folosește linkul personalizat primit de la miri."
            : /RSVP_EDIT_DISABLED/i.test(message)
              ? "Mirii au închis modificarea răspunsurilor RSVP."
              : /RSVP_NOT_AVAILABLE/i.test(message)
                ? "RSVP-ul nu este disponibil pentru această invitație."
                : /INVALID_PEOPLE/i.test(message)
                  ? "Completează corect persoanele care participă."
                  : /NAME_REQUIRED/i.test(message)
                    ? "Completează numele pentru a trimite RSVP-ul."
                    : "Răspunsul nu a putut fi trimis. Încearcă din nou.";

    return NextResponse.json(
      { ok: false, error: safeMessage },
      { status: 400 }
    );
  }

  const result = asRecord(unwrap(data));

  if (!result) {
    return NextResponse.json(
      { ok: false, error: "Serverul nu a returnat confirmarea RSVP." },
      { status: 500 }
    );
  }

  return NextResponse.json(
    { ok: true, result },
    { headers: { "Cache-Control": "no-store, max-age=0" } }
  );
}
