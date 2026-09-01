import { notFound } from "next/navigation";

import PublicInvitationRenderer from "@/components/invitations/PublicInvitationRenderer";
import { createClient } from "@/lib/supabase/server";
import {
  isVeloraInvitationDocumentV1,
  type VeloraInvitationDocumentV1,
} from "@/lib/velora/invitation";

export const dynamic = "force-dynamic";
export const revalidate = 0;

type PublicInvitationPageProps = {
  params: Promise<{
    slug: string;
  }>;
};

type UnknownRecord = Record<string, unknown>;

type PublicMediaAsset = {
  id: string;
  url: string | null;
};

function asRecord(value: unknown): UnknownRecord | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return null;
  }

  return value as UnknownRecord;
}

function firstRow(value: unknown) {
  if (Array.isArray(value)) {
    return value[0] ?? null;
  }

  return value;
}

function unwrapRpcPayload(value: unknown) {
  const row = firstRow(value);
  const record = asRecord(row);

  if (!record) {
    return row;
  }

  const wrapped = record.get_public_wedding_invitation;
  return wrapped ?? row;
}

function normalizePublicPayload(value: unknown) {
  const root = asRecord(unwrapRpcPayload(value));

  if (!root) {
    return null;
  }

  const wedding = asRecord(root.wedding);
  const invitation = asRecord(root.invitation);

  const documentCandidate =
    root.document ??
    root.published_document ??
    invitation?.document ??
    invitation?.published_document ??
    null;

  if (!isVeloraInvitationDocumentV1(documentCandidate)) {
    return null;
  }

  const guestbookRecord = asRecord(root.guestbook);
  const guestbookState =
    guestbookRecord &&
    typeof guestbookRecord.state === "string" &&
    ["before", "live", "after"].includes(guestbookRecord.state)
      ? (guestbookRecord.state as "before" | "live" | "after")
      : null;

  const guestbookRuntime = guestbookRecord
    ? {
        ok: guestbookRecord.ok !== false,
        available: guestbookRecord.available === true,
        state: guestbookState,
        opensAt:
          typeof guestbookRecord.opensAt === "string"
            ? guestbookRecord.opensAt
            : null,
        closesAt:
          typeof guestbookRecord.closesAt === "string"
            ? guestbookRecord.closesAt
            : null,
        moderationEnabled:
          typeof guestbookRecord.moderationEnabled === "boolean"
            ? guestbookRecord.moderationEnabled
            : null,
      }
    : null;

  const mediaCandidate =
    root.media_assets ?? root.media ?? invitation?.media_assets ?? [];

  const mediaAssets: PublicMediaAsset[] = Array.isArray(mediaCandidate)
    ? mediaCandidate
        .map((item) => {
          const record = asRecord(item);
          if (!record || typeof record.id !== "string") {
            return null;
          }

          return {
            id: record.id,
            url: typeof record.url === "string" ? record.url : null,
          };
        })
        .filter((item): item is PublicMediaAsset => item !== null)
    : [];

  const stringValue = (...values: unknown[]) => {
    for (const value of values) {
      if (typeof value === "string" && value.trim()) {
        return value;
      }
    }

    return null;
  };

  return {
    document: documentCandidate as VeloraInvitationDocumentV1,
    slug: stringValue(root.slug, wedding?.slug),
    eventDate: stringValue(root.eventDate, root.event_date, wedding?.eventDate, wedding?.event_date),
    title: stringValue(
      root.title,
      wedding?.title,
      documentCandidate.hero.names
    ),
    mediaAssets,
    guestbookRuntime,
  };
}

export default async function PublicInvitationPage({
  params,
}: PublicInvitationPageProps) {
  const { slug } = await params;
  const normalizedSlug = decodeURIComponent(slug).trim();

  if (!normalizedSlug) {
    notFound();
  }

  const supabase = await createClient();

  const { data, error } = await supabase.rpc(
    "get_public_wedding_invitation",
    {
      p_slug: normalizedSlug,
    }
  );

  if (error) {
    console.error("VELORA public invitation RPC error:", error.message);
    notFound();
  }

  const payload = normalizePublicPayload(data);

  if (!payload) {
    notFound();
  }

  return (
    <main className="min-h-screen bg-[#ebe7e0]">
      <div className="mx-auto min-h-screen w-full max-w-[1100px] overflow-hidden bg-white shadow-[0_0_70px_rgba(28,22,18,.12)]">
        <PublicInvitationRenderer
          document={payload.document}
          eventDate={payload.eventDate}
          slug={payload.slug || normalizedSlug}
          mediaAssets={payload.mediaAssets}
          guestbookRuntime={payload.guestbookRuntime}
        />
      </div>
    </main>
  );
}
