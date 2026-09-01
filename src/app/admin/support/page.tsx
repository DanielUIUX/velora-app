import Link from "next/link";
import { notFound, redirect } from "next/navigation";

import AdminSupportInbox, {
  type AdminSupportTicket,
} from "@/components/admin/AdminSupportInbox";
import { createClient } from "@/lib/supabase/server";

type ProfileRow = { user_id: string; display_name: string | null };
type WeddingRow = {
  id: string;
  title: string | null;
  partner_one_name: string | null;
  partner_two_name: string | null;
  event_date: string | null;
  city: string | null;
};
type AccountRow = { id: string; name: string | null; type: string };
type AttachmentRow = {
  id: string;
  ticket_id: string;
  file_name: string;
  mime_type: string | null;
  size_bytes: number | null;
};

export default async function AdminSupportPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const { data: adminRow, error: adminError } = await supabase
    .from("platform_admins")
    .select("role, active")
    .eq("user_id", user.id)
    .maybeSingle();

  if (adminError || !adminRow?.active) notFound();

  const { data: ticketRows, error: ticketsError } = await supabase
    .from("support_tickets")
    .select(
      "id, ticket_number, account_id, wedding_id, created_by, requester_name, requester_email, category, priority, subject, description, status, created_at, updated_at"
    )
    .order("updated_at", { ascending: false })
    .limit(200);

  if (ticketsError) throw new Error(ticketsError.message);

  const tickets = ticketRows || [];
  const userIds = [...new Set(tickets.map((t) => t.created_by).filter(Boolean))];
  const weddingIds = [...new Set(tickets.map((t) => t.wedding_id).filter(Boolean))] as string[];
  const accountIds = [...new Set(tickets.map((t) => t.account_id).filter(Boolean))] as string[];
  const ticketIds = tickets.map((t) => t.id);

  const [profilesResult, weddingsResult, accountsResult, attachmentsResult] =
    await Promise.all([
      userIds.length
        ? supabase.from("profiles").select("user_id, display_name").in("user_id", userIds)
        : Promise.resolve({ data: [] as ProfileRow[], error: null }),
      weddingIds.length
        ? supabase
            .from("weddings")
            .select("id, title, partner_one_name, partner_two_name, event_date, city")
            .in("id", weddingIds)
        : Promise.resolve({ data: [] as WeddingRow[], error: null }),
      accountIds.length
        ? supabase.from("accounts").select("id, name, type").in("id", accountIds)
        : Promise.resolve({ data: [] as AccountRow[], error: null }),
      ticketIds.length
        ? supabase
            .from("support_ticket_attachments")
            .select("id, ticket_id, file_name, mime_type, size_bytes")
            .in("ticket_id", ticketIds)
            .order("created_at", { ascending: true })
        : Promise.resolve({ data: [] as AttachmentRow[], error: null }),
    ]);

  for (const result of [profilesResult, weddingsResult, accountsResult, attachmentsResult]) {
    if (result.error) throw new Error(result.error.message);
  }

  const profiles = new Map(
    ((profilesResult.data || []) as ProfileRow[]).map((row) => [row.user_id, row])
  );
  const weddings = new Map(
    ((weddingsResult.data || []) as WeddingRow[]).map((row) => [row.id, row])
  );
  const accounts = new Map(
    ((accountsResult.data || []) as AccountRow[]).map((row) => [row.id, row])
  );
  const attachmentsByTicket = new Map<string, AttachmentRow[]>();
  ((attachmentsResult.data || []) as AttachmentRow[]).forEach((row) => {
    const current = attachmentsByTicket.get(row.ticket_id) || [];
    current.push(row);
    attachmentsByTicket.set(row.ticket_id, current);
  });

  const initialTickets: AdminSupportTicket[] = tickets.map((ticket) => {
    const wedding = ticket.wedding_id ? weddings.get(ticket.wedding_id) : null;
    const account = accounts.get(ticket.account_id);
    const profile = profiles.get(ticket.created_by);
    const generatedCoupleName = wedding
      ? [wedding.partner_one_name, wedding.partner_two_name].filter(Boolean).join(" & ")
      : "";

    return {
      id: ticket.id,
      ticket_number: ticket.ticket_number,
      category: ticket.category,
      priority: ticket.priority,
      subject: ticket.subject,
      description: ticket.description,
      status: ticket.status,
      created_at: ticket.created_at,
      updated_at: ticket.updated_at,
      requester_name:
        ticket.requester_name?.trim() || profile?.display_name?.trim() || "Utilizator VELORA",
      requester_email: ticket.requester_email || "",
      account_name: account?.name || "Cont VELORA",
      account_type: account?.type || "personal",
      wedding_name: wedding?.title?.trim() || generatedCoupleName || "Fără nuntă",
      wedding_date: wedding?.event_date || null,
      wedding_city: wedding?.city || null,
      attachments: (attachmentsByTicket.get(ticket.id) || []).map((file) => ({
        id: file.id,
        file_name: file.file_name,
        mime_type: file.mime_type,
        size_bytes: file.size_bytes,
      })),
    };
  });

  return (
    <main className="min-h-screen bg-[#f2efe9] text-[#181716]">
      <header className="sticky top-0 z-40 border-b border-black/5 bg-[#f8f5ef]/90 backdrop-blur-xl">
        <div className="mx-auto flex min-h-[72px] max-w-[1680px] items-center justify-between gap-4 px-5 lg:px-8">
          <div className="flex items-center gap-4">
            <div className="font-serif text-[30px] font-bold leading-none">VELORA<span className="text-[#b99b67]">.</span></div>
            <span className="hidden rounded-full border border-[#ded5c9] bg-white px-3 py-1.5 text-[9px] font-black uppercase tracking-[0.14em] text-[#776b60] sm:inline-flex">Internal Admin</span>
          </div>
          <div className="flex items-center gap-3">
            <span className="hidden text-right text-[10px] text-[#7d746b] md:block">
              <b className="block text-[#26211e]">{user.email || "VELORA Admin"}</b>
              Rol: {String(adminRow.role).toUpperCase()}
            </span>
            <Link href="/app" className="inline-flex min-h-[42px] items-center rounded-[12px] border border-[#ddd5cb] bg-white px-4 text-[11px] font-black transition hover:bg-[#fbfaf8]">Înapoi în VELORA</Link>
          </div>
        </div>
      </header>

      <AdminSupportInbox initialTickets={initialTickets} adminRole={String(adminRow.role)} />
    </main>
  );
}
