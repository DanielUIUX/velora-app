import { NextResponse } from "next/server";

import { createClient } from "@/lib/supabase/server";

type RouteContext = {
  params: Promise<{
    weddingId: string;
  }>;
};

type UnknownRecord = Record<string, unknown>;

function asRecord(value: unknown): UnknownRecord {
  if (!value || typeof value !== "object" || Array.isArray(value)) return {};
  return value as UnknownRecord;
}

function clean(value: unknown, max = 140) {
  return String(value ?? "").trim().slice(0, max);
}

function isDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  return !Number.isNaN(new Date(`${value}T12:00:00Z`).getTime());
}

function isTimezone(value: string) {
  return (
    value.length <= 80 &&
    /^[A-Za-z][A-Za-z0-9._+-]*(?:\/[A-Za-z0-9._+-]+)+$/.test(value)
  );
}

function isSlug(value: string) {
  return (
    value.length >= 3 &&
    value.length <= 100 &&
    /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value)
  );
}

function entitlementEnabled(value: unknown) {
  return (
    value === true ||
    (typeof value === "string" && value.toLowerCase() === "true")
  );
}

function bool(value: unknown, fallback: boolean) {
  return typeof value === "boolean" ? value : fallback;
}

export async function PATCH(request: Request, { params }: RouteContext) {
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
    .select("id, account_id, settings")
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

  const { data: membership } = await supabase
    .from("account_members")
    .select("role")
    .eq("account_id", wedding.account_id)
    .eq("user_id", user.id)
    .maybeSingle();

  const role = String(membership?.role || "viewer");
  if (!["owner", "admin", "editor"].includes(role)) {
    return NextResponse.json(
      { ok: false, error: "Nu ai permisiunea să modifici această nuntă." },
      { status: 403 }
    );
  }

  let body: UnknownRecord;
  try {
    body = asRecord(await request.json());
  } catch {
    return NextResponse.json(
      { ok: false, error: "Cererea nu este validă." },
      { status: 400 }
    );
  }

  const partnerOne = clean(body.partnerOne, 80);
  const partnerTwo = clean(body.partnerTwo, 80);
  const eventDate = clean(body.eventDate, 20);
  const city = clean(body.city, 100);
  const venueName = clean(body.venueName, 160);
  const timezone = clean(body.timezone, 80);
  const slug = clean(body.slug, 100).toLowerCase();
  const rsvpDeadline = clean(body.rsvpDeadline, 20);

  if (!partnerOne || !partnerTwo || !eventDate || !city) {
    return NextResponse.json(
      {
        ok: false,
        error: "Completează prenumele ambilor miri, data nunții și orașul.",
      },
      { status: 422 }
    );
  }

  if (!isDate(eventDate)) {
    return NextResponse.json(
      { ok: false, error: "Data nunții nu este validă." },
      { status: 422 }
    );
  }

  if (rsvpDeadline && !isDate(rsvpDeadline)) {
    return NextResponse.json(
      { ok: false, error: "Deadline-ul RSVP nu este valid." },
      { status: 422 }
    );
  }

  if (rsvpDeadline && rsvpDeadline > eventDate) {
    return NextResponse.json(
      {
        ok: false,
        error: "Deadline-ul RSVP trebuie să fie înainte de data nunții.",
      },
      { status: 422 }
    );
  }

  if (!isTimezone(timezone)) {
    return NextResponse.json(
      { ok: false, error: "Fusul orar nu este valid." },
      { status: 422 }
    );
  }

  if (!isSlug(slug)) {
    return NextResponse.json(
      {
        ok: false,
        error:
          "Linkul trebuie să aibă minimum 3 caractere și să conțină doar litere mici, cifre și cratimă.",
      },
      { status: 422 }
    );
  }

  const allowGenericRsvp = bool(body.allowGenericRsvp, true);
  const closeRsvpAfterDeadline = bool(body.closeRsvpAfterDeadline, false);
  const allowRsvpEdit = bool(body.allowRsvpEdit, true);
  const requestedPublished = bool(body.published, false);
  const publishedChanged = body.publishedChanged === true;
  const requestedGuestbookWeddingDayAvailable = bool(
    body.guestbookWeddingDayAvailable,
    true
  );
  const galleryPostEventOnly = bool(body.galleryPostEventOnly, true);

  const [invitationResult, publishEntitlementResult, guestbookEntitlementResult] =
    await Promise.all([
      supabase
        .from("invitations")
        .select("id, status, published_document, published_version")
        .eq("wedding_id", weddingId)
        .maybeSingle(),
      supabase.rpc("wedding_entitlement", {
        p_wedding_id: weddingId,
        p_feature_key: "publish_invitation",
      }),
      supabase.rpc("wedding_entitlement", {
        p_wedding_id: weddingId,
        p_feature_key: "guestbook",
      }),
    ]);

  if (invitationResult.error) {
    return NextResponse.json(
      { ok: false, error: invitationResult.error.message },
      { status: 500 }
    );
  }

  const invitation = invitationResult.data;
  const canPublish = entitlementEnabled(publishEntitlementResult.data);
  const canUseGuestbook = entitlementEnabled(guestbookEntitlementResult.data);
  const publishedSnapshotExists = Boolean(
    invitation?.published_document &&
      Number(invitation?.published_version || 0) > 0
  );

  if (publishedChanged && requestedPublished && !canPublish) {
    return NextResponse.json(
      {
        ok: false,
        error: "Publicarea invitației necesită planul PREMIUM sau PRO.",
      },
      { status: 403 }
    );
  }

  if (publishedChanged && requestedPublished && !publishedSnapshotExists) {
    return NextResponse.json(
      {
        ok: false,
        code: "NO_PUBLISHED_SNAPSHOT",
        error:
          "Publică mai întâi invitația din Invitation Builder. Setările nu publică automat draftul.",
      },
      { status: 409 }
    );
  }

  const guestbookWeddingDayAvailable =
    canUseGuestbook && requestedGuestbookWeddingDayAvailable;

  const existingSettings = asRecord(wedding.settings);
  const existingRsvp = asRecord(existingSettings.rsvp);
  const existingVisibility = asRecord(existingSettings.visibility);

  const nextSettings = {
    ...existingSettings,
    rsvp: {
      ...existingRsvp,
      deadline: rsvpDeadline || null,
      allow_generic: allowGenericRsvp,
      close_after_deadline: closeRsvpAfterDeadline,
      allow_edit: allowRsvpEdit,
    },
    visibility: {
      ...existingVisibility,
      guestbook_day_available: guestbookWeddingDayAvailable,
      gallery_post_event_only: galleryPostEventOnly,
    },
  };

  const updateResult = await supabase
    .from("weddings")
    .update({
      title: `${partnerOne} & ${partnerTwo}`,
      partner_one_name: partnerOne,
      partner_two_name: partnerTwo,
      event_date: eventDate,
      city,
      venue_name: venueName || null,
      timezone,
      slug,
      settings: nextSettings,
    })
    .eq("id", weddingId)
    .select(
      "id, title, partner_one_name, partner_two_name, event_date, city, venue_name, timezone, slug, settings"
    )
    .single();

  if (updateResult.error) {
    const duplicateSlug = updateResult.error.code === "23505";
    return NextResponse.json(
      {
        ok: false,
        error: duplicateSlug
          ? "Acest link public este deja folosit de altă nuntă. Alege altul."
          : updateResult.error.message,
      },
      { status: duplicateSlug ? 409 : 500 }
    );
  }

  // Publicarea din Settings NU copiază draft_document în published_document.
  // Mai important: statusul LIVE este modificat numai dacă utilizatorul a atins
  // explicit comutatorul în această sesiune. Astfel, un tab Settings vechi nu
  // poate republica accidental invitația după ce ea a fost retrasă din Builder.
  let actualPublished = invitation?.status === "published";

  if (publishedChanged && invitation) {
    const nextInvitationStatus = requestedPublished ? "published" : "draft";
    if (invitation.status !== nextInvitationStatus) {
      const invitationUpdate = await supabase
        .from("invitations")
        .update({ status: nextInvitationStatus })
        .eq("wedding_id", weddingId);

      if (invitationUpdate.error) {
        return NextResponse.json(
          {
            ok: false,
            error:
              "Detaliile nunții au fost salvate, dar starea invitației nu a putut fi actualizată: " +
              invitationUpdate.error.message,
          },
          { status: 500 }
        );
      }
    }
    actualPublished = requestedPublished;
  }

  // Milestone permanent / idempotent.
  const milestone = await supabase.from("wedding_milestones").insert({
    wedding_id: weddingId,
    milestone_key: "wedding_details",
    completed_by: user.id,
  });

  const milestoneWarning =
    milestone.error && milestone.error.code !== "23505"
      ? milestone.error.message
      : null;

  return NextResponse.json(
    {
      ok: true,
      wedding: updateResult.data,
      published: actualPublished,
      publicPath: actualPublished ? `/invite/${encodeURIComponent(slug)}` : null,
      state: {
        partnerOne: updateResult.data.partner_one_name || "",
        partnerTwo: updateResult.data.partner_two_name || "",
        eventDate: updateResult.data.event_date || "",
        city: updateResult.data.city || "",
        venueName: updateResult.data.venue_name || "",
        timezone: updateResult.data.timezone || "Europe/Bucharest",
        slug: updateResult.data.slug || "",
        rsvpDeadline: rsvpDeadline || "",
        allowGenericRsvp,
        closeRsvpAfterDeadline,
        allowRsvpEdit,
        published: actualPublished,
        guestbookWeddingDayAvailable,
        galleryPostEventOnly,
      },
      milestoneWarning,
    },
    {
      headers: {
        "Cache-Control": "no-store, max-age=0",
      },
    }
  );
}
