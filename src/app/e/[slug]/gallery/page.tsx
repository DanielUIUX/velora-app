import { notFound } from "next/navigation";
import PublicGallery from "@/components/public/PublicGallery";
import { createClient } from "@/lib/supabase/server";

type Props = { params: Promise<{ slug: string }> };
function date(value: string | null) {
  if (!value) return "";
  return new Intl.DateTimeFormat("ro-RO", { day: "numeric", month: "long", year: "numeric" }).format(new Date(`${value}T12:00:00`));
}

export default async function Page({ params }: Props) {
  const { slug } = await params;
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("gallery_public_context_v1", { p_slug: slug });
  if (error || !data?.ok || !data?.published) notFound();
  return <PublicGallery
    slug={slug}
    coupleName={data.coupleName}
    eventDateLabel={date(data.eventDate)}
    city={data.city ?? null}
    allowGuestUploads={Boolean(data.allowGuestUploads)}
    allowDownloads={Boolean(data.allowDownloads)}
    coverAssetId={typeof data.coverAssetId === "string" ? data.coverAssetId : null}
    highlightAssetIds={Array.isArray(data.highlightAssetIds) ? data.highlightAssetIds.map(String) : []}
    items={Array.isArray(data.items) ? data.items : []}
    templateKey={typeof data.templateKey === "string" ? data.templateKey : "basic"}
    templateVariant={typeof data.templateVariant === "string" ? data.templateVariant : ""}
    templateStyle={data.templateStyle && typeof data.templateStyle === "object" ? data.templateStyle : {}}
  />;
}
