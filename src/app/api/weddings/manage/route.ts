import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";

import { createClient } from "@/lib/supabase/server";

function clean(value: unknown, max = 120) {
  return String(value ?? "").trim().slice(0, max);
}

function slugBase(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 45) || "nunta";
}

export async function POST(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ ok: false, error: "Trebuie să fii autentificat." }, { status: 401 });
  }

  let body: any;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Cerere invalidă." }, { status: 400 });
  }

  const sourceWeddingId = clean(body.currentWeddingId, 64);
  const partnerOne = clean(body.partnerOne, 80);
  const partnerTwo = clean(body.partnerTwo, 80);
  const eventDate = clean(body.eventDate, 20);
  const city = clean(body.city, 100);
  const venueName = clean(body.venueName, 160);

  if (!sourceWeddingId || !partnerOne || !partnerTwo || !eventDate || !city) {
    return NextResponse.json(
      { ok: false, error: "Completează prenumele ambilor miri, data și orașul." },
      { status: 400 }
    );
  }

  const { data: source } = await supabase
    .from("weddings")
    .select("id,account_id")
    .eq("id", sourceWeddingId)
    .maybeSingle();

  if (!source) {
    return NextResponse.json({ ok: false, error: "Nunta activă nu a fost găsită." }, { status: 404 });
  }

  const { data: membership } = await supabase
    .from("account_members")
    .select("role")
    .eq("account_id", source.account_id)
    .eq("user_id", user.id)
    .maybeSingle();

  if (!["owner", "admin", "editor"].includes(String(membership?.role || ""))) {
    return NextResponse.json({ ok: false, error: "Nu ai permisiunea să creezi o nuntă." }, { status: 403 });
  }

  const title = `${partnerOne} & ${partnerTwo}`;
  let created: any = null;
  let lastError: any = null;

  for (let attempt = 0; attempt < 3; attempt += 1) {
    const suffix = randomUUID().replaceAll("-", "").slice(0, 8);
    const slug = `${slugBase(title)}-${suffix}`;
    const result = await supabase
      .from("weddings")
      .insert({
        account_id: source.account_id,
        created_by: user.id,
        title,
        partner_one_name: partnerOne,
        partner_two_name: partnerTwo,
        event_date: eventDate,
        city,
        venue_name: venueName || null,
        slug,
        status: "draft",
      })
      .select("id,slug")
      .single();

    if (!result.error) {
      created = result.data;
      break;
    }

    lastError = result.error;
    if (result.error.code !== "23505") break;
  }

  if (!created) {
    return NextResponse.json(
      { ok: false, error: lastError?.message || "Nunta nu a putut fi creată." },
      { status: 500 }
    );
  }

  // Datele obligatorii au fost completate chiar în formularul de creare.
  // Milestone-ul este permanent și idempotent.
  const milestone = await supabase.from("wedding_milestones").insert({
    wedding_id: created.id,
    milestone_key: "wedding_details",
    completed_by: user.id,
  });

  if (milestone.error && milestone.error.code !== "23505") {
    console.error("VELORA 9G wedding_details milestone:", milestone.error.message);
  }

  return NextResponse.json({ ok: true, weddingId: created.id, slug: created.slug });
}
