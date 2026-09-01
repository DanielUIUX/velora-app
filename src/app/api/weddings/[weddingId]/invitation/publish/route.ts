import { NextResponse } from "next/server";

import { createClient } from "@/lib/supabase/server";

type RouteContext = {
  params: Promise<{
    weddingId: string;
  }>;
};

type JsonRecord = Record<string, unknown>;

type ValidationIssue = {
  id: string;
  label: string;
};

function isRecord(value: unknown): value is JsonRecord {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

function text(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}

function validateInvitationDocument(document: unknown): ValidationIssue[] {
  const issues: ValidationIssue[] = [];

  if (!isRecord(document) || document.schema_version !== 1) {
    return [{ id: "document", label: "Documentul invitației nu este valid." }];
  }

  const hero = isRecord(document.hero) ? document.hero : {};
  const sections = isRecord(document.sections) ? document.sections : {};
  const heroNames = text(hero.names);
  const heroDate = text(hero.date_text);

  if (
    heroNames.length < 3 ||
    /^(mire|mireasă)(\s*&\s*(mire|mireasă))?$/i.test(heroNames)
  ) {
    issues.push({ id: "couple-names", label: "Completează numele mirilor în Hero." });
  }

  if (heroDate.length < 3 || /data nunții/i.test(heroDate)) {
    issues.push({ id: "event-date", label: "Completează data evenimentului în Hero." });
  }

  const location = isRecord(sections.location) ? sections.location : null;
  if (location?.enabled === true) {
    const venueName = text(location.venue_name);
    if (
      venueName.length < 3 ||
      /locația evenimentului|completează locația/i.test(venueName)
    ) {
      issues.push({ id: "venue-name", label: "Completează numele real al locației." });
    }
  }

  const rsvp = isRecord(sections.rsvp) ? sections.rsvp : null;
  if (rsvp?.enabled === true && text(rsvp.button_text).length < 3) {
    issues.push({ id: "rsvp-button", label: "Completează textul butonului RSVP." });
  }

  const schedule = isRecord(sections.schedule) ? sections.schedule : null;
  if (schedule?.enabled === true) {
    const items = Array.isArray(schedule.items) ? schedule.items : [];
    const hasValidMoment = items.some(
      (item) => isRecord(item) && text(item.title).length >= 2
    );
    if (!hasValidMoment) {
      issues.push({ id: "schedule-content", label: "Păstrează cel puțin un moment valid în Program." });
    }
  }

  const extraSections = Array.isArray(document.extra_sections)
    ? document.extra_sections
    : [];

  for (const section of extraSections) {
    if (!isRecord(section) || section.enabled !== true) continue;
    if (section.type === "video") {
      const settings = isRecord(section.settings) ? section.settings : {};
      const url = text(settings.url);
      if (!/^https?:\/\//i.test(url)) {
        issues.push({
          id: `extra-video-${text(section.id)}`,
          label: "Secțiunea Video are nevoie de un URL valid.",
        });
      }
    }
  }

  return issues;
}

export async function POST(request: Request, { params }: RouteContext) {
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

  let expectedDraftVersion: number | null = null;

  try {
    const body = (await request.json()) as { expectedDraftVersion?: unknown };
    if (body.expectedDraftVersion !== undefined) {
      const parsedVersion = Number(body.expectedDraftVersion);
      if (!Number.isInteger(parsedVersion) || parsedVersion < 1) {
        return NextResponse.json(
          { ok: false, error: "Versiunea draftului nu este validă." },
          { status: 400 }
        );
      }
      expectedDraftVersion = parsedVersion;
    }
  } catch {
    return NextResponse.json(
      { ok: false, error: "Cererea de publicare nu este validă." },
      { status: 400 }
    );
  }

  const { data: invitation, error: invitationError } = await supabase
    .from("invitations")
    .select(`
      id,
      wedding_id,
      status,
      draft_document,
      draft_version,
      published_version,
      published_at
    `)
    .eq("wedding_id", weddingId)
    .maybeSingle();

  if (invitationError) {
    return NextResponse.json(
      { ok: false, error: invitationError.message },
      { status: 500 }
    );
  }

  if (!invitation) {
    return NextResponse.json(
      { ok: false, error: "Invitația nu există încă sau nu ai acces la ea." },
      { status: 404 }
    );
  }

  if (
    expectedDraftVersion !== null &&
    Number(invitation.draft_version) !== expectedDraftVersion
  ) {
    return NextResponse.json(
      {
        ok: false,
        error:
          "Draftul s-a modificat între timp. Așteaptă să apară «Salvat ✓» și încearcă din nou.",
      },
      { status: 409 }
    );
  }

  const validationIssues = validateInvitationDocument(invitation.draft_document);

  if (validationIssues.length > 0) {
    return NextResponse.json(
      {
        ok: false,
        code: "INVITATION_NOT_READY",
        error: "Invitația mai are elemente obligatorii de completat.",
        issues: validationIssues,
      },
      { status: 422 }
    );
  }

  const { data: publication, error: publicationError } = await supabase.rpc(
    "publish_wedding_invitation",
    {
      p_wedding_id: weddingId,
      p_expected_draft_version: expectedDraftVersion,
    }
  );

  if (publicationError) {
    const message = publicationError.message || "Publicarea a eșuat.";
    const status = /PREMIUM|PRO/i.test(message)
      ? 403
      : /modificat între timp|modificat intre timp/i.test(message)
        ? 409
        : 400;

    return NextResponse.json({ ok: false, error: message }, { status });
  }

  const result = isRecord(publication) ? publication : {};

  return NextResponse.json({
    ok: true,
    invitation: {
      status: text(result.status) || "published",
      alreadyCurrent: result.alreadyCurrent === true,
      draftVersion: Number(result.draftVersion || invitation.draft_version),
      publishedVersion: Number(result.publishedVersion || invitation.draft_version),
      publishedAt:
        typeof result.publishedAt === "string"
          ? result.publishedAt
          : invitation.published_at,
      slug: typeof result.slug === "string" ? result.slug : null,
    },
  });
}