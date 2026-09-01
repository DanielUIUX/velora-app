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

  return <PublicGuestbook slug={slug} context={data as PublicGuestbookContext} />;
}
