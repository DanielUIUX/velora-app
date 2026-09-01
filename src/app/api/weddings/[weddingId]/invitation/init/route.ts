import { NextResponse } from "next/server";

import { createClient } from "@/lib/supabase/server";
import { createDefaultInvitationDocument } from "@/lib/velora/invitation";

type RouteContext = {
  params: Promise<{
    weddingId: string;
  }>;
};

export async function POST(
  _request: Request,
  { params }: RouteContext
) {
  const { weddingId } = await params;

  const supabase = await createClient();

  // 1. Verificăm dacă utilizatorul este autentificat.
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json(
      {
        ok: false,
        error: "Trebuie să fii autentificat.",
      },
      {
        status: 401,
      }
    );
  }

  // 2. Citim nunta reală.
  const {
    data: wedding,
    error: weddingError,
  } = await supabase
    .from("weddings")
    .select(
      `
        id,
        partner_one_name,
        partner_two_name,
        event_date,
        event_time,
        city,
        venue_name,
        venue_address
      `
    )
    .eq("id", weddingId)
    .single();

  if (weddingError || !wedding) {
    return NextResponse.json(
      {
        ok: false,
        error:
          "Nunta nu a fost găsită sau nu ai acces la ea.",
      },
      {
        status: 404,
      }
    );
  }

  // 3. Verificăm dacă invitația există deja.
  let {
    data: invitation,
    error: invitationReadError,
  } = await supabase
    .from("invitations")
    .select(
      `
        id,
        wedding_id,
        template_key,
        status,
        draft_document,
        draft_version,
        published_version,
        published_at,
        created_at,
        updated_at
      `
    )
    .eq("wedding_id", weddingId)
    .maybeSingle();

  if (invitationReadError) {
    return NextResponse.json(
      {
        ok: false,
        error: invitationReadError.message,
      },
      {
        status: 500,
      }
    );
  }

  let invitationCreated = false;

  // 4. Dacă nu există invitația, o creăm.
  if (!invitation) {
    const draftDocument =
      createDefaultInvitationDocument(wedding);

    const {
      data: createdInvitation,
      error: invitationInsertError,
    } = await supabase
      .from("invitations")
      .insert({
        wedding_id: weddingId,
        template_key: "basic",
        status: "draft",
        draft_document: draftDocument,
        updated_by: user.id,
      })
      .select(
        `
          id,
          wedding_id,
          template_key,
          status,
          draft_document,
          draft_version,
          published_version,
          published_at,
          created_at,
          updated_at
        `
      )
      .single();

    // Dacă două request-uri ajung aproape simultan,
    // wedding_id este UNIQUE și recitim invitația existentă.
    if (
      invitationInsertError?.code === "23505"
    ) {
      const { data: existingInvitation } =
        await supabase
          .from("invitations")
          .select(
            `
              id,
              wedding_id,
              template_key,
              status,
              draft_document,
              draft_version,
              published_version,
              published_at,
              created_at,
              updated_at
            `
          )
          .eq("wedding_id", weddingId)
          .single();

      invitation = existingInvitation;
    } else if (invitationInsertError) {
      return NextResponse.json(
        {
          ok: false,
          error: invitationInsertError.message,
        },
        {
          status: 500,
        }
      );
    } else {
      invitation = createdInvitation;
      invitationCreated = true;
    }
  }

  // 5. Verificăm milestone-ul invitation_created.
  const {
    data: existingMilestone,
    error: milestoneReadError,
  } = await supabase
    .from("wedding_milestones")
    .select("milestone_key")
    .eq("wedding_id", weddingId)
    .eq(
      "milestone_key",
      "invitation_created"
    )
    .maybeSingle();

  if (milestoneReadError) {
    return NextResponse.json(
      {
        ok: false,
        error: milestoneReadError.message,
      },
      {
        status: 500,
      }
    );
  }

  let milestoneCreated = false;

  // 6. Dacă milestone-ul nu există, îl creăm.
  if (!existingMilestone) {
    const { error: milestoneInsertError } =
      await supabase
        .from("wedding_milestones")
        .insert({
          wedding_id: weddingId,
          milestone_key:
            "invitation_created",
          completed_by: user.id,
        });

    if (
      milestoneInsertError &&
      milestoneInsertError.code !== "23505"
    ) {
      return NextResponse.json(
        {
          ok: false,
          error: milestoneInsertError.message,
        },
        {
          status: 500,
        }
      );
    }

    if (!milestoneInsertError) {
      milestoneCreated = true;
    }
  }

  // 7. Trimitem rezultatul înapoi către Builder.
  return NextResponse.json({
    ok: true,
    invitationCreated,
    milestoneCreated,

    invitation: {
      id: invitation?.id ?? null,
      status: invitation?.status ?? "draft",
      templateKey:
        invitation?.template_key ?? "basic",
      draftVersion:
        invitation?.draft_version ?? 1,
    },
  });
}