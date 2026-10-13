import { NextResponse } from "next/server";

import { createClient } from "@/lib/supabase/server";
import {isStoryCollection} from "@/lib/velora/story-collections";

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
  expectedDraftVersion?: number;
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
    !body || !body.document ||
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

  const doc=body.document;
  if(!doc.template||!doc.sections||!doc.sections.story||!doc.sections.gallery||typeof doc.sections.story.image!=="string"||(doc.sections.gallery.images!==undefined&&!Array.isArray(doc.sections.gallery.images))){
    return NextResponse.json({ok:false,error:"Conținutul invitației nu este valid."},{status:400});
  }
  const collection=doc.template.style?.story_collection;
  if(collection){
    const expectedKey=collection==="maison"||collection==="sage"?collection:"bloom";
    if(!isStoryCollection(collection)||doc.template.key!==expectedKey)return NextResponse.json({ok:false,error:"Modelul invitației nu este valid."},{status:400});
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

  if(body.expectedDraftVersion!==undefined && (!Number.isInteger(body.expectedDraftVersion)||body.expectedDraftVersion!==Number(invitation.draft_version))){
    return NextResponse.json({ok:false,error:"Invitația a fost modificată în altă filă. Reîncarcă pagina înainte de a salva."},{status:409});
  }

  // Only owned, persisted assets can be referenced by the account editor.
  const references=[body.document.sections.story.image,...(body.document.sections.gallery.images||[])];
  if(references.some(ref=>typeof ref!=="string"||/^(blob:|data:|javascript:)/i.test(ref))){
    return NextResponse.json({ok:false,error:"Fotografiile trebuie încărcate în cont înainte de salvare."},{status:400});
  }
  const mediaIds=Array.from(new Set(references.filter(ref=>ref.startsWith("velora-media:")).map(ref=>ref.slice(13))));
  if(mediaIds.length){
    const {data:assets,error:assetError}=await supabase.from("media_assets").select("id").eq("wedding_id",weddingId).in("id",mediaIds);
    if(assetError||assets?.length!==mediaIds.length)return NextResponse.json({ok:false,error:"Una dintre fotografii nu aparține acestei nunți sau nu mai este disponibilă."},{status:400});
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
    .eq("draft_version",currentDraftVersion)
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
    if(updateError.code==="PGRST116")return NextResponse.json({ok:false,error:"Draftul s-a modificat între timp. Reîncarcă pagina înainte de a salva."},{status:409});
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
