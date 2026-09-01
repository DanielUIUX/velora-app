import { NextResponse } from "next/server";

import { createClient } from "@/lib/supabase/server";

type Context = { params: Promise<{ weddingId: string }> };

function clean(value: unknown, max = 140) {
  return String(value ?? "").trim().slice(0, max);
}

async function access(weddingId: string) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return {
      error: NextResponse.json({ ok: false, error: "Trebuie să fii autentificat." }, { status: 401 }),
    } as const;
  }

  const { data: wedding } = await supabase
    .from("weddings")
    .select("id,account_id")
    .eq("id", weddingId)
    .maybeSingle();

  if (!wedding) {
    return {
      error: NextResponse.json({ ok: false, error: "Nunta nu a fost găsită." }, { status: 404 }),
    } as const;
  }

  const { data: membership } = await supabase
    .from("account_members")
    .select("role")
    .eq("account_id", wedding.account_id)
    .eq("user_id", user.id)
    .maybeSingle();

  return { supabase, user, wedding, role: String(membership?.role || "viewer") } as const;
}

export async function PATCH(request: Request, { params }: Context) {
  const { weddingId } = await params;
  const a = await access(weddingId);
  if ("error" in a) return a.error;

  if (!["owner", "admin", "editor"].includes(a.role)) {
    return NextResponse.json({ ok: false, error: "Nu ai permisiunea să editezi nunta." }, { status: 403 });
  }

  let body: any;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Cerere invalidă." }, { status: 400 });
  }

  const partnerOne = clean(body.partnerOne, 80);
  const partnerTwo = clean(body.partnerTwo, 80);
  const eventDate = clean(body.eventDate, 20);
  const city = clean(body.city, 100);
  const venueName = clean(body.venueName, 160);

  if (!partnerOne || !partnerTwo || !eventDate || !city) {
    return NextResponse.json(
      { ok: false, error: "Completează prenumele ambilor miri, data și orașul." },
      { status: 400 }
    );
  }

  const update = await a.supabase
    .from("weddings")
    .update({
      title: `${partnerOne} & ${partnerTwo}`,
      partner_one_name: partnerOne,
      partner_two_name: partnerTwo,
      event_date: eventDate,
      city,
      venue_name: venueName || null,
    })
    .eq("id", weddingId);

  if (update.error) {
    return NextResponse.json({ ok: false, error: update.error.message }, { status: 500 });
  }

  // wedding_details este milestone permanent. Pentru nunți mai vechi, editarea
  // detaliilor îl completează idempotent fără să modifice alte milestone-uri.
  const milestone = await a.supabase.from("wedding_milestones").insert({
    wedding_id: weddingId,
    milestone_key: "wedding_details",
    completed_by: a.user.id,
  });

  if (milestone.error && milestone.error.code !== "23505") {
    return NextResponse.json({ ok: false, error: milestone.error.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}

export async function DELETE(request: Request, { params }: Context) {
  const { weddingId } = await params;
  const a = await access(weddingId);
  if ("error" in a) return a.error;

  if (!["owner", "admin"].includes(a.role)) {
    return NextResponse.json({ ok: false, error: "Doar owner/admin poate șterge o nuntă." }, { status: 403 });
  }

  let body: any = {};
  try {
    body = await request.json();
  } catch {
    // body opțional
  }

  if (String(body.currentWeddingId || "") === weddingId) {
    return NextResponse.json(
      { ok: false, error: "Setează mai întâi o altă nuntă ca activă." },
      { status: 409 }
    );
  }

  // Curățăm obiectele Storage înainte de cascade-ul PostgreSQL, pentru a nu lăsa fișiere orfane.
  const media = await a.supabase
    .from("media_assets")
    .select("storage_bucket,storage_path")
    .eq("wedding_id", weddingId);

  if (media.error) {
    return NextResponse.json({ ok: false, error: media.error.message }, { status: 500 });
  }

  const byBucket = new Map<string, string[]>();
  for (const asset of media.data ?? []) {
    if (!asset.storage_bucket || !asset.storage_path) continue;
    const list = byBucket.get(asset.storage_bucket) ?? [];
    list.push(asset.storage_path);
    byBucket.set(asset.storage_bucket, list);
  }

  for (const [bucket, paths] of byBucket) {
    for (let index = 0; index < paths.length; index += 100) {
      const removal = await a.supabase.storage.from(bucket).remove(paths.slice(index, index + 100));
      if (removal.error) {
        return NextResponse.json(
          { ok: false, error: `Fișierele nunții nu au putut fi șterse: ${removal.error.message}` },
          { status: 500 }
        );
      }
    }
  }

  const deletion = await a.supabase.from("weddings").delete().eq("id", weddingId);
  if (deletion.error) {
    return NextResponse.json({ ok: false, error: deletion.error.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
