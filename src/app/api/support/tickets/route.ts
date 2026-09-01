import { randomUUID } from "crypto";
import { NextResponse } from "next/server";

import { createClient } from "@/lib/supabase/server";

const CATEGORIES = new Set([
  "invitation_builder",
  "guests_rsvp",
  "seating",
  "qr_seating",
  "guestbook",
  "gallery",
  "billing",
  "account",
  "studio",
  "other",
]);

const PRIORITIES = new Set(["normal", "important", "urgent"]);
const ALLOWED_MIME = new Set([
  "image/png",
  "image/jpeg",
  "image/webp",
  "application/pdf",
]);
const MAX_FILE_SIZE = 10 * 1024 * 1024;

function cleanFileName(value: string) {
  const base = value.split(/[\\/]/).pop() || "attachment";
  return base
    .normalize("NFKD")
    .replace(/[^a-zA-Z0-9._-]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 100) || "attachment";
}

export async function POST(request: Request) {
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

  const formData = await request.formData();
  const weddingId = String(formData.get("weddingId") || "").trim();
  const category = String(formData.get("category") || "").trim();
  const priority = String(formData.get("priority") || "normal").trim();
  const subject = String(formData.get("subject") || "").trim();
  const description = String(formData.get("description") || "").trim();
  const file = formData.get("attachment");

  if (!weddingId) {
    return NextResponse.json(
      { ok: false, error: "Nunta activă lipsește." },
      { status: 400 }
    );
  }

  if (!CATEGORIES.has(category)) {
    return NextResponse.json(
      { ok: false, error: "Categoria nu este validă." },
      { status: 400 }
    );
  }

  if (!PRIORITIES.has(priority)) {
    return NextResponse.json(
      { ok: false, error: "Prioritatea nu este validă." },
      { status: 400 }
    );
  }

  if (subject.length < 3 || subject.length > 160) {
    return NextResponse.json(
      { ok: false, error: "Subiectul trebuie să aibă între 3 și 160 de caractere." },
      { status: 400 }
    );
  }

  if (description.length < 10 || description.length > 6000) {
    return NextResponse.json(
      { ok: false, error: "Mesajul trebuie să aibă între 10 și 6000 de caractere." },
      { status: 400 }
    );
  }

  const { data: wedding, error: weddingError } = await supabase
    .from("weddings")
    .select("id, account_id")
    .eq("id", weddingId)
    .maybeSingle();

  if (weddingError || !wedding) {
    return NextResponse.json(
      { ok: false, error: "Nunta nu a fost găsită sau nu ai acces la ea." },
      { status: 404 }
    );
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("display_name")
    .eq("user_id", user.id)
    .maybeSingle();

  const requesterName =
    profile?.display_name?.trim() ||
    String(user.user_metadata?.full_name || user.user_metadata?.name || "").trim() ||
    user.email ||
    "Utilizator VELORA";

  let upload:
    | {
        storageBucket: string;
        storagePath: string;
        fileName: string;
        mimeType: string;
        sizeBytes: number;
      }
    | null = null;

  const ticketId = randomUUID();

  if (file instanceof File && file.size > 0) {
    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json(
        { ok: false, error: "Atașamentul poate avea maximum 10 MB." },
        { status: 400 }
      );
    }

    if (!ALLOWED_MIME.has(file.type)) {
      return NextResponse.json(
        { ok: false, error: "Sunt acceptate PNG, JPG, WEBP sau PDF." },
        { status: 400 }
      );
    }

    const fileName = cleanFileName(file.name);
    const storageBucket = "support-attachments";
    const storagePath = `${user.id}/${ticketId}/${randomUUID()}-${fileName}`;

    const { error: uploadError } = await supabase.storage
      .from(storageBucket)
      .upload(storagePath, file, {
        cacheControl: "3600",
        contentType: file.type,
        upsert: false,
      });

    if (uploadError) {
      return NextResponse.json(
        { ok: false, error: `Atașamentul nu a putut fi încărcat: ${uploadError.message}` },
        { status: 500 }
      );
    }

    upload = {
      storageBucket,
      storagePath,
      fileName: file.name.slice(0, 180),
      mimeType: file.type,
      sizeBytes: file.size,
    };
  }

  const { data: ticket, error: ticketError } = await supabase
    .from("support_tickets")
    .insert({
      id: ticketId,
      account_id: wedding.account_id,
      wedding_id: wedding.id,
      created_by: user.id,
      requester_name: requesterName,
      requester_email: user.email || null,
      category,
      priority,
      subject,
      description,
    })
    .select(
      "id, ticket_number, category, priority, subject, description, status, created_at, updated_at"
    )
    .single();

  if (ticketError || !ticket) {
    if (upload) {
      await supabase.storage.from(upload.storageBucket).remove([upload.storagePath]);
    }

    return NextResponse.json(
      { ok: false, error: ticketError?.message || "Solicitarea nu a putut fi creată." },
      { status: 500 }
    );
  }

  let attachment = null;
  let warning: string | null = null;

  if (upload) {
    const { data: attachmentRow, error: attachmentError } = await supabase
      .from("support_ticket_attachments")
      .insert({
        ticket_id: ticket.id,
        uploaded_by: user.id,
        storage_bucket: upload.storageBucket,
        storage_path: upload.storagePath,
        file_name: upload.fileName,
        mime_type: upload.mimeType,
        size_bytes: upload.sizeBytes,
      })
      .select("id, file_name, mime_type, size_bytes")
      .single();

    if (attachmentError) {
      await supabase.storage.from(upload.storageBucket).remove([upload.storagePath]);
      warning =
        "Solicitarea a fost creată, dar atașamentul nu a putut fi salvat. Îl poți retrimite într-o solicitare nouă.";
    } else {
      attachment = attachmentRow;
    }
  }

  return NextResponse.json({
    ok: true,
    ticket: {
      ...ticket,
      attachments: attachment ? [attachment] : [],
    },
    warning,
  });
}
