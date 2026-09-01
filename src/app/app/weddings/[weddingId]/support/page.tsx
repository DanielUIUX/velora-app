import { notFound, redirect } from "next/navigation";

import SupportCenterShell, {
  type SupportTicketView,
} from "@/components/support/SupportCenterShell";
import { createClient } from "@/lib/supabase/server";

type SupportPageProps = {
  params: Promise<{
    weddingId: string;
  }>;
};

type AttachmentRow = {
  id: string;
  ticket_id: string;
  file_name: string;
  mime_type: string | null;
  size_bytes: number | null;
};

export default async function SupportPage({ params }: SupportPageProps) {
  const { weddingId } = await params;
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data: wedding, error: weddingError } = await supabase
    .from("weddings")
    .select(
      "id, account_id, title, partner_one_name, partner_two_name, event_date, city"
    )
    .eq("id", weddingId)
    .maybeSingle();

  if (weddingError || !wedding) {
    notFound();
  }

  const [profileResult, planResult, ticketsResult] = await Promise.all([
    supabase
      .from("profiles")
      .select("display_name")
      .eq("user_id", user.id)
      .maybeSingle(),
    supabase.rpc("current_wedding_plan", {
      p_wedding_id: weddingId,
    }),
    supabase
      .from("support_tickets")
      .select(
        "id, ticket_number, category, priority, subject, description, status, created_at, updated_at"
      )
      .eq("created_by", user.id)
      .eq("wedding_id", weddingId)
      .order("created_at", { ascending: false })
      .limit(30),
  ]);

  if (profileResult.error) {
    throw new Error(profileResult.error.message);
  }

  if (planResult.error) {
    throw new Error(planResult.error.message);
  }

  if (ticketsResult.error) {
    throw new Error(ticketsResult.error.message);
  }

  const ticketRows = ticketsResult.data || [];
  const ticketIds = ticketRows.map((ticket) => ticket.id);
  let attachmentRows: AttachmentRow[] = [];

  if (ticketIds.length > 0) {
    const { data, error } = await supabase
      .from("support_ticket_attachments")
      .select("id, ticket_id, file_name, mime_type, size_bytes")
      .in("ticket_id", ticketIds)
      .order("created_at", { ascending: true });

    if (error) {
      throw new Error(error.message);
    }

    attachmentRows = (data || []) as AttachmentRow[];
  }

  const attachmentsByTicket = new Map<string, AttachmentRow[]>();
  attachmentRows.forEach((attachment) => {
    const current = attachmentsByTicket.get(attachment.ticket_id) || [];
    current.push(attachment);
    attachmentsByTicket.set(attachment.ticket_id, current);
  });

  const tickets: SupportTicketView[] = ticketRows.map((ticket) => ({
    id: ticket.id,
    ticket_number: ticket.ticket_number,
    category: ticket.category,
    priority: ticket.priority,
    subject: ticket.subject,
    description: ticket.description,
    status: ticket.status,
    created_at: ticket.created_at,
    updated_at: ticket.updated_at,
    attachments: (attachmentsByTicket.get(ticket.id) || []).map((attachment) => ({
      id: attachment.id,
      file_name: attachment.file_name,
      mime_type: attachment.mime_type,
      size_bytes: attachment.size_bytes,
    })),
  }));

  const generatedCoupleName = [
    wedding.partner_one_name,
    wedding.partner_two_name,
  ]
    .filter(Boolean)
    .join(" & ");

  const coupleName =
    wedding.title?.trim() || generatedCoupleName || "Nunta mea";

  const displayName =
    profileResult.data?.display_name?.trim() ||
    String(user.user_metadata?.full_name || user.user_metadata?.name || "").trim() ||
    user.email ||
    "Utilizator VELORA";

  return (
    <SupportCenterShell
      weddingId={weddingId}
      coupleName={coupleName}
      plan={String(planResult.data || "free").toUpperCase()}
      userName={displayName}
      userEmail={user.email || ""}
      initialTickets={tickets}
    />
  );
}
