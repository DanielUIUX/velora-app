import {
  notFound,
  redirect,
} from "next/navigation";

import SimpleInvitationEditor from "@/components/invitations/SimpleInvitationEditor";
import InvitationBuilderShell from "@/components/weddings/InvitationBuilderShell";

import { createClient } from "@/lib/supabase/server";

import {
  createDefaultInvitationDocument,
  formatInvitationDate,
  isVeloraInvitationDocumentV1,
} from "@/lib/velora/invitation";

type InvitationBuilderPageProps = {
  searchParams: Promise<{mode?:string;model?:string}>;
  params: Promise<{
    weddingId: string;
  }>;
};

export default async function InvitationBuilderPage({
  params,searchParams,
}: InvitationBuilderPageProps) {
  const { weddingId } = await params;

  const supabase = await createClient();

  /*
   * 1. Verificăm utilizatorul autentificat.
   */
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  /*
   * 2. Citim nunta reală din Supabase.
   *
   * Important:
   * aici doar CITIM.
   *
   * Invitația este creată de API-ul nostru
   * după ce Builder-ul este deschis efectiv.
   */
  const {
    data: wedding,
    error: weddingError,
  } = await supabase
    .from("weddings")
    .select(
      `
        id,
        title,
        partner_one_name,
        partner_two_name,
        event_date,
        event_time,
        city,
        venue_name,
        venue_address,
        slug
      `
    )
    .eq("id", weddingId)
    .single();

  if (weddingError || !wedding) {
    notFound();
  }

  /*
   * 3. Verificăm dacă această nuntă
   * are deja o invitație.
   *
   * Prima dată când intrăm aici
   * poate să NU existe încă.
   */
  const {
    data: invitation,
    error: invitationError,
  } = await supabase
    .from("invitations")
    .select(
      `
        id,
        template_key,
        status,
        draft_document,
        draft_version,
        published_version,
        published_at,
        updated_at
      `
    )
    .eq("wedding_id", weddingId)
    .maybeSingle();

  if (invitationError) {
    throw new Error(
      `VELORA invitation read error: ${invitationError.message}`
    );
  }

  /*
   * 4. Citim planul real al acestei nunți.
   *
   * FREE / PREMIUM / PRO
   */
  const {
    data: currentPlan,
    error: planError,
  } = await supabase.rpc(
    "current_wedding_plan",
    {
      p_wedding_id: weddingId,
    }
  );

  if (planError) {
    throw new Error(
      `VELORA plan error: ${planError.message}`
    );
  }

  /*
   * 5. Construim numele cuplului.
   */
  const generatedCoupleName = [
    wedding.partner_one_name,
    wedding.partner_two_name,
  ]
    .filter(Boolean)
    .join(" & ");

  const coupleName =
    wedding.title?.trim() ||
    generatedCoupleName ||
    "Nunta mea";

  /*
   * 6. Stabilim documentul care apare în Builder.
   *
   * Dacă invitația există deja și are
   * document VELORA valid:
   * -> folosim documentul din Supabase.
   *
   * Dacă invitația încă nu există:
   * -> generăm temporar documentul implicit.
   *
   * API-ul /init îl va salva în Supabase
   * imediat după deschiderea Builder-ului.
   */
  const invitationDocument =
    isVeloraInvitationDocumentV1(
      invitation?.draft_document
    )
      ? invitation.draft_document
      : createDefaultInvitationDocument(
          wedding
        );

  /*
   * 7. Planul îl trimitem în componentă
   * sub formă FREE / PREMIUM / PRO.
   */
  const plan = String(
    currentPlan || "free"
  ).toUpperCase();

  /*
   * 8. Afișăm Invitation Builder-ul.
   */
  const query=await searchParams;
  if(query.mode!=="advanced")return <SimpleInvitationEditor weddingId={weddingId} initialDocument={invitationDocument} eventDate={wedding.event_date||""} plan={plan} draftVersion={invitation?.draft_version??1} invitationExists={Boolean(invitation)} selectedModel={query.model} />;
  return (
    <InvitationBuilderShell
      weddingId={weddingId}
      coupleName={coupleName}
      eventDateLabel={formatInvitationDate(
        wedding.event_date
      )}
      plan={plan}
      invitationExists={Boolean(invitation)}
      invitationStatus={
        invitation?.status ?? "draft"
      }
      draftVersion={
        invitation?.draft_version ?? 1
      }
      document={invitationDocument}
    />
  );
}