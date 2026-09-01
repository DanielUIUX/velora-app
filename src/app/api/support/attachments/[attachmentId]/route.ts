import { NextResponse } from "next/server";

import { createClient } from "@/lib/supabase/server";

type RouteContext = {
  params: Promise<{
    attachmentId: string;
  }>;
};

export async function GET(_request: Request, { params }: RouteContext) {
  const { attachmentId } = await params;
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

  const { data: attachment, error } = await supabase
    .from("support_ticket_attachments")
    .select("id, ticket_id, storage_bucket, storage_path, file_name")
    .eq("id", attachmentId)
    .maybeSingle();

  if (error || !attachment) {
    return NextResponse.json(
      { ok: false, error: "Atașamentul nu a fost găsit." },
      { status: 404 }
    );
  }

  const { data: ticket } = await supabase
    .from("support_tickets")
    .select("id, created_by")
    .eq("id", attachment.ticket_id)
    .maybeSingle();

  const { data: platformAdmin } = await supabase
    .from("platform_admins")
    .select("active")
    .eq("user_id", user.id)
    .maybeSingle();

  const canRead = ticket?.created_by === user.id || platformAdmin?.active === true;

  if (!ticket || !canRead) {
    return NextResponse.json(
      { ok: false, error: "Nu ai acces la acest atașament." },
      { status: 403 }
    );
  }

  const { data: signed, error: signedError } = await supabase.storage
    .from(attachment.storage_bucket)
    .createSignedUrl(attachment.storage_path, 60, {
      download: attachment.file_name,
    });

  if (signedError || !signed?.signedUrl) {
    return NextResponse.json(
      { ok: false, error: "Linkul de descărcare nu a putut fi creat." },
      { status: 500 }
    );
  }

  return NextResponse.redirect(signed.signedUrl);
}
