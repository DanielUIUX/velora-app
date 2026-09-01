import { NextResponse } from "next/server";

import { createClient } from "@/lib/supabase/server";

import {
  isVeloraInvitationDocumentV1,
  type VeloraInvitationDocumentV1,
} from "@/lib/velora/invitation";

type RouteContext = {
  params: Promise<{
    weddingId: string;
  }>;
};

type SaveInvitationBody = {
  document?: VeloraInvitationDocumentV1;
};

export async function POST(
  request: Request,
  { params }: RouteContext
) {
  const { weddingId } = await params;

  const supabase = await createClient();

  /*
   * 1. Verificăm dacă utilizatorul este autentificat.
   */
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

  /*
   * 2. Citim documentul trimis de Builder.
   */
  let body: SaveInvitationBody;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      {
        ok: false,
        error: "Datele trimise nu sunt valide.",
      },
      {
        status: 400,
      }
    );
  }

  /*
   * 3. Verificăm că este un document VELORA valid.
   */
  if (
    !body.document ||
    !isVeloraInvitationDocumentV1(body.document)
  ) {
    return NextResponse.json(
      {
        ok: false,
        error: "Documentul invitației nu este valid.",
      },
      {
        status: 400,
      }
    );
  }

  /*
   * 4. Căutăm invitația existentă.
   *
   * Aici NU creăm invitația.
   * Crearea este responsabilitatea endpoint-ului /init.
   */
  const {
    data: invitation,
    error: invitationReadError,
  } = await supabase
    .from("invitations")
    .select(
      `
        id,
        wedding_id,
        draft_version,
        status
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

  if (!invitation) {
    return NextResponse.json(
      {
        ok: false,
        error:
          "Invitația nu există încă. Deschide din nou Invitation Builder.",
      },
      {
        status: 404,
      }
    );
  }

  /*
   * 5. Creștem versiunea draftului.
   *
   * Exemplu:
   *
   * v1 -> salvare -> v2
   * v2 -> salvare -> v3
   */
  const currentDraftVersion =
    Number(invitation.draft_version) || 1;

  const nextDraftVersion =
    currentDraftVersion + 1;

  /*
   * 6. Salvăm noul document în Supabase.
   */
  const {
    data: updatedInvitation,
    error: updateError,
  } = await supabase
    .from("invitations")
    .update({
      template_key:
        body.document.template.key,

      draft_document:
        body.document,

      draft_version:
        nextDraftVersion,

      updated_by:
        user.id,
    })
    .eq("id", invitation.id)
    .select(
      `
        id,
        status,
        template_key,
        draft_version,
        updated_at
      `
    )
    .single();

  if (updateError) {
    return NextResponse.json(
      {
        ok: false,
        error: updateError.message,
      },
      {
        status: 500,
      }
    );
  }

  /*
   * 7. Trimitem confirmarea către Builder.
   */
  return NextResponse.json({
    ok: true,

    invitation: {
      id:
        updatedInvitation.id,

      status:
        updatedInvitation.status,

      templateKey:
        updatedInvitation.template_key,

      draftVersion:
        updatedInvitation.draft_version,

      updatedAt:
        updatedInvitation.updated_at,
    },
  });
}