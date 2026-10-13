import {isVeloraInvitationDocumentV1} from "@/lib/velora/invitation";
import {publishedDocument} from "@/lib/velora/collection-identity";
import {extractGuestbookThemeDocument} from "@/components/weddings/GuestbookThemeV54";
import { notFound } from "next/navigation";

import PublicGuestbook, { type PublicGuestbookContext } from "@/components/public/PublicGuestbook";
import { createClient } from "@/lib/supabase/server";

type PageProps = { params: Promise<{ slug: string }> };

export const dynamic = "force-dynamic";

export default async function PublicGuestbookPage({ params }: PageProps) {
  const { slug } = await params;
  const supabase = await createClient();

  const { data, error } = await supabase.rpc("guestbook_public_context_v3", {
    p_slug: slug,
  });

  if (error || !data || typeof data !== "object") notFound();

  const {data:publicInvitation}=await supabase.rpc("get_public_wedding_invitation",{p_slug:slug});
  const document=publishedDocument(publicInvitation);
  const theme=document?extractGuestbookThemeDocument(document):null;
  const context=data as PublicGuestbookContext;
  const selectedDocument=isVeloraInvitationDocumentV1(document)?document:null;
  return <PublicGuestbook slug={slug} context={theme?{...context,coupleName:selectedDocument?.hero.names||context.coupleName,eventDate:selectedDocument?.hero.event_date||context.eventDate,templateKey:theme.templateKey,templateVariant:theme.variant,templateStyle:theme.style as Record<string,unknown>}:context} />;
}
