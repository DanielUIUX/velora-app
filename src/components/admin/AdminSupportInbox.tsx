"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";

export type AdminSupportAttachment = {
  id: string;
  file_name: string;
  mime_type: string | null;
  size_bytes: number | null;
};

export type AdminSupportTicket = {
  id: string;
  ticket_number: number;
  category: string;
  priority: string;
  subject: string;
  description: string;
  status: string;
  created_at: string;
  updated_at: string;
  requester_name: string;
  requester_email: string;
  account_name: string;
  account_type: string;
  wedding_name: string;
  wedding_date: string | null;
  wedding_city: string | null;
  attachments: AdminSupportAttachment[];
};

type SupportMessage = {
  id: string;
  author_kind: "user" | "staff";
  body: string;
  created_at: string;
};

const CATEGORY_LABELS: Record<string, string> = {
  invitation_builder: "Invitation Builder",
  guests_rsvp: "Invitați & RSVP",
  seating: "Planul Meselor",
  qr_seating: "QR Seating",
  guestbook: "Guestbook",
  gallery: "Galerie",
  billing: "Plan & Billing",
  account: "Cont",
  studio: "VELORA Studio",
  other: "Altceva",
};

const STATUS_LABELS: Record<string, string> = {
  open: "Deschis",
  in_progress: "În lucru",
  waiting_user: "Așteaptă client",
  resolved: "Rezolvat",
  closed: "Închis",
};

const PRIORITY_LABELS: Record<string, string> = {
  normal: "Normală",
  important: "Importantă",
  urgent: "Urgentă",
};

function ticketNumber(value: number) {
  return `SUP-${String(value).padStart(6, "0")}`;
}

function fmt(value: string) {
  return new Intl.DateTimeFormat("ro-RO", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value));
}

function fileSize(value: number | null) {
  if (!value) return "";
  if (value < 1024 * 1024) return `${Math.max(1, Math.round(value / 1024))} KB`;
  return `${(value / 1024 / 1024).toFixed(1)} MB`;
}

export default function AdminSupportInbox({
  initialTickets,
  adminRole,
}: {
  initialTickets: AdminSupportTicket[];
  adminRole: string;
}) {
  const router = useRouter();
  const [tickets, setTickets] = useState(initialTickets);
  const [selectedId, setSelectedId] = useState(initialTickets[0]?.id || "");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("active");
  const [priorityFilter, setPriorityFilter] = useState("all");
  const [messages, setMessages] = useState<Record<string, SupportMessage[]>>({});
  const [messageLoading, setMessageLoading] = useState(false);
  const [reply, setReply] = useState("");
  const [sending, setSending] = useState(false);
  const [ticketUpdating, setTicketUpdating] = useState(false);
  const [toast, setToast] = useState("");
  const detailRef = useRef<HTMLDivElement | null>(null);
  const threadRequestRef = useRef(new Set<string>());

  const selected = tickets.find((ticket) => ticket.id === selectedId) || tickets[0] || null;

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    return tickets.filter((ticket) => {
      const activeMatch =
        statusFilter === "all" ||
        (statusFilter === "active" && !["resolved", "closed"].includes(ticket.status)) ||
        ticket.status === statusFilter;
      const priorityMatch = priorityFilter === "all" || ticket.priority === priorityFilter;
      const queryMatch =
        !query ||
        `${ticketNumber(ticket.ticket_number)} ${ticket.subject} ${ticket.requester_name} ${ticket.requester_email} ${ticket.wedding_name}`
          .toLowerCase()
          .includes(query);
      return activeMatch && priorityMatch && queryMatch;
    });
  }, [tickets, search, statusFilter, priorityFilter]);

  const stats = useMemo(() => ({
    active: tickets.filter((t) => !["resolved", "closed"].includes(t.status)).length,
    urgent: tickets.filter((t) => t.priority === "urgent" && !["resolved", "closed"].includes(t.status)).length,
    waiting: tickets.filter((t) => t.status === "waiting_user").length,
    resolved: tickets.filter((t) => t.status === "resolved").length,
  }), [tickets]);

  function showToast(message: string) {
    setToast(message);
    window.setTimeout(() => setToast(""), 2200);
  }

  const loadThread = useCallback(async (ticketId: string, silent = false) => {
    if (!ticketId || threadRequestRef.current.has(ticketId)) return;
    threadRequestRef.current.add(ticketId);
    if (!silent) setMessageLoading(true);

    try {
      const response = await fetch(`/api/admin/support/tickets/${ticketId}/messages`, { cache: "no-store" });
      const payload = await response.json();
      if (!response.ok || !payload?.ok) throw new Error(payload?.error || "Conversația nu a putut fi încărcată.");

      setMessages((current) => ({ ...current, [ticketId]: payload.messages || [] }));
      if (payload.ticket) {
        setTickets((current) => current.map((ticket) =>
          ticket.id === ticketId ? { ...ticket, ...payload.ticket } : ticket
        ));
      }
    } catch (error) {
      if (!silent) showToast(error instanceof Error ? error.message : "A apărut o eroare.");
    } finally {
      threadRequestRef.current.delete(ticketId);
      if (!silent) setMessageLoading(false);
    }
  }, []);

  function selectTicket(ticket: AdminSupportTicket) {
    setSelectedId(ticket.id);
    if (typeof window !== "undefined" && window.innerWidth < 1280) {
      window.setTimeout(() => detailRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 60);
    }
  }

  useEffect(() => {
    setTickets(initialTickets);
    setSelectedId((current) =>
      current && initialTickets.some((ticket) => ticket.id === current)
        ? current
        : initialTickets[0]?.id || ""
    );
  }, [initialTickets]);

  useEffect(() => {
    if (!selected?.id) return;
    void loadThread(selected.id, false);

    const interval = window.setInterval(() => {
      if (document.visibilityState === "visible") void loadThread(selected.id, true);
    }, 8000);

    return () => window.clearInterval(interval);
  }, [selected?.id, loadThread]);

  useEffect(() => {
    const refresh = () => router.refresh();
    const onVisibility = () => {
      if (document.visibilityState === "visible") refresh();
    };

    window.addEventListener("focus", refresh);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      window.removeEventListener("focus", refresh);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [router]);

  async function patchTicket(changes: { status?: string; priority?: string }) {
    if (!selected || ticketUpdating) return;
    setTicketUpdating(true);
    try {
      const response = await fetch(`/api/admin/support/tickets/${selected.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(changes),
      });
      const payload = await response.json();
      if (!response.ok || !payload?.ok) throw new Error(payload?.error || "Ticket-ul nu a putut fi actualizat.");
      setTickets((current) => current.map((ticket) => ticket.id === selected.id ? { ...ticket, ...payload.ticket } : ticket));
      showToast("Ticket actualizat.");
    } catch (error) {
      showToast(error instanceof Error ? error.message : "A apărut o eroare.");
    } finally {
      setTicketUpdating(false);
    }
  }

  async function sendReply() {
    if (!selected || sending || reply.trim().length < 1) return;
    if (["resolved", "closed"].includes(selected.status)) {
      showToast("Redeschide ticket-ul înainte de a răspunde.");
      return;
    }
    setSending(true);
    try {
      const response = await fetch(`/api/admin/support/tickets/${selected.id}/messages`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ body: reply.trim() }),
      });
      const payload = await response.json();
      if (!response.ok || !payload?.ok) throw new Error(payload?.error || "Răspunsul nu a putut fi trimis.");
      setMessages((current) => ({
        ...current,
        [selected.id]: [...(current[selected.id] || []), payload.message],
      }));
      setTickets((current) => current.map((ticket) =>
        ticket.id === selected.id
          ? {
              ...ticket,
              ...(payload.ticket || {}),
              status: payload.ticket?.status || "waiting_user",
              updated_at: payload.ticket?.updated_at || payload.message.created_at,
            }
          : ticket
      ));
      setReply("");
      showToast("Răspuns trimis clientului.");
    } catch (error) {
      showToast(error instanceof Error ? error.message : "A apărut o eroare.");
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="mx-auto max-w-[1680px] px-5 py-7 lg:px-8 lg:py-9">
      <section className="mb-6 flex flex-col gap-5 xl:flex-row xl:items-end xl:justify-between">
        <div>
          <div className="text-[10px] font-black uppercase tracking-[0.2em] text-[#94784f]">VELORA Internal · Support</div>
          <h1 className="mt-2 font-serif text-[46px] leading-[.94] sm:text-[58px]">Support Inbox</h1>
          <p className="mt-4 max-w-[760px] text-[13px] leading-6 text-[#756d65]">Vezi toate solicitările, contextul contului și conversația cu utilizatorul. Accesul este rezervat echipei interne VELORA.</p>
        </div>
        <div className="rounded-[16px] border border-[#dfd6ca] bg-white px-4 py-3 text-[10px] text-[#7c7269] shadow-[0_10px_28px_rgba(50,40,30,.04)]">
          <span className="block font-black uppercase tracking-[0.12em] text-[#9a7c53]">Rol intern</span>
          <b className="mt-1 block text-[13px] text-[#211e1b]">{adminRole.toUpperCase()}</b>
        </div>
      </section>

      <section className="mb-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {[
          ["Active", stats.active, "Necesită atenție"],
          ["Urgente", stats.urgent, "Prioritate critică"],
          ["Așteaptă client", stats.waiting, "Ai răspuns deja"],
          ["Rezolvate", stats.resolved, "Istoric rezolvat"],
        ].map(([label, value, copy]) => (
          <div key={String(label)} className="rounded-[18px] border border-[#e1d9cf] bg-white p-4 shadow-[0_10px_30px_rgba(50,40,30,.035)]">
            <span className="text-[9px] font-black uppercase tracking-[0.13em] text-[#8d8176]">{label}</span>
            <b className="mt-2 block font-serif text-[34px] leading-none">{value}</b>
            <small className="mt-2 block text-[10px] text-[#968b81]">{copy}</small>
          </div>
        ))}
      </section>

      <section className="grid min-h-[690px] overflow-hidden rounded-[24px] border border-[#ddd5cb] bg-white shadow-[0_18px_50px_rgba(50,40,30,.055)] xl:grid-cols-[430px_minmax(0,1fr)]">
        <aside className="border-b border-[#e5ded5] bg-[#faf8f4] xl:border-b-0 xl:border-r">
          <div className="border-b border-[#e5ded5] p-4">
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Caută ticket, client, nuntă..." className="min-h-[46px] w-full rounded-[12px] border border-[#ddd5cb] bg-white px-3 text-[12px] outline-none focus:border-[#c4aa7b] focus:ring-4 focus:ring-[#b99b67]/10" />
            <div className="mt-3 grid grid-cols-2 gap-2">
              <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="min-h-[40px] rounded-[10px] border border-[#ddd5cb] bg-white px-2 text-[10px] font-bold outline-none">
                <option value="active">Active</option><option value="all">Toate</option><option value="open">Deschise</option><option value="in_progress">În lucru</option><option value="waiting_user">Așteaptă client</option><option value="resolved">Rezolvate</option><option value="closed">Închise</option>
              </select>
              <select value={priorityFilter} onChange={(e) => setPriorityFilter(e.target.value)} className="min-h-[40px] rounded-[10px] border border-[#ddd5cb] bg-white px-2 text-[10px] font-bold outline-none">
                <option value="all">Orice prioritate</option><option value="urgent">Urgentă</option><option value="important">Importantă</option><option value="normal">Normală</option>
              </select>
            </div>
          </div>

          <div className="max-h-[420px] overflow-y-auto p-2 sm:max-h-[520px] xl:max-h-[760px]">
            {filtered.length === 0 ? <div className="p-8 text-center text-[11px] text-[#8f857b]">Nu există tichete pentru filtrul curent.</div> : filtered.map((ticket) => {
              const active = ticket.id === selected?.id;
              return (
                <button key={ticket.id} type="button" onClick={() => selectTicket(ticket)} className={`mb-2 w-full rounded-[15px] border p-3.5 text-left transition ${active ? "border-[#cdbb9e] bg-white shadow-[0_10px_24px_rgba(50,40,30,.06)]" : "border-transparent hover:border-[#e1d9ce] hover:bg-white/80"}`}>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[8px] font-black uppercase tracking-[0.1em] text-[#9a7b4f]">{ticketNumber(ticket.ticket_number)}</span>
                    <span className={`rounded-full px-2 py-1 text-[7px] font-black uppercase ${ticket.priority === "urgent" ? "bg-[#fff0ee] text-[#a64b43]" : ticket.priority === "important" ? "bg-[#fff7e8] text-[#8b672f]" : "bg-[#f1eee9] text-[#746d66]"}`}>{PRIORITY_LABELS[ticket.priority] || ticket.priority}</span>
                  </div>
                  <b className="mt-2 line-clamp-2 block text-[12px] leading-5">{ticket.subject}</b>
                  <span className="mt-2 block truncate text-[9px] text-[#847a70]">{ticket.requester_name} · {ticket.wedding_name}</span>
                  <div className="mt-2 flex items-center justify-between gap-2 text-[8px] text-[#988e84]"><span>{STATUS_LABELS[ticket.status] || ticket.status}</span><span>{fmt(ticket.updated_at)}</span></div>
                </button>
              );
            })}
          </div>
        </aside>

        {!selected ? (
          <div className="grid min-h-[520px] place-items-center p-8 text-center"><div><div className="font-serif text-[34px]">Inbox gol</div><p className="mt-3 text-[12px] text-[#847b72]">Selectează un ticket pentru detalii.</p></div></div>
        ) : (
          <div ref={detailRef} className="scroll-mt-24 grid min-w-0 xl:grid-cols-[minmax(0,1fr)_300px]">
            <div className="min-w-0 border-b border-[#e7e0d8] xl:border-b-0 xl:border-r">
              <div className="border-b border-[#e7e0d8] p-5 sm:p-6">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                  <div className="min-w-0">
                    <span className="text-[9px] font-black uppercase tracking-[0.14em] text-[#9a7b4f]">{ticketNumber(selected.ticket_number)} · {CATEGORY_LABELS[selected.category] || selected.category}</span>
                    <h2 className="mt-2 font-serif text-[35px] leading-[1]">{selected.subject}</h2>
                    <p className="mt-3 text-[10px] text-[#857b72]">Creat {fmt(selected.created_at)} · Actualizat {fmt(selected.updated_at)}</p>
                  </div>
                  <div className="flex shrink-0 flex-wrap gap-2">
                    <select value={selected.priority} disabled={ticketUpdating || sending} onChange={(e) => patchTicket({ priority: e.target.value })} className="min-h-[38px] rounded-[10px] border border-[#ded6cc] bg-white px-2 text-[9px] font-black disabled:cursor-not-allowed disabled:opacity-55"><option value="normal">Normală</option><option value="important">Importantă</option><option value="urgent">Urgentă</option></select>
                    <select value={selected.status} disabled={ticketUpdating || sending} onChange={(e) => patchTicket({ status: e.target.value })} className="min-h-[38px] rounded-[10px] border border-[#ded6cc] bg-white px-2 text-[9px] font-black disabled:cursor-not-allowed disabled:opacity-55"><option value="open">Deschis</option><option value="in_progress">În lucru</option><option value="waiting_user">Așteaptă client</option><option value="resolved">Rezolvat</option><option value="closed">Închis</option></select>
                  </div>
                </div>
              </div>

              <div className="max-h-[500px] overflow-y-auto p-5 sm:p-6">
                <div className="rounded-[16px] border border-[#e5ddd4] bg-[#faf7f2] p-4">
                  <span className="text-[8px] font-black uppercase tracking-[0.12em] text-[#8d7d6b]">Mesaj inițial · client</span>
                  <p className="mt-2 whitespace-pre-wrap text-[12px] leading-6 text-[#5f5852]">{selected.description}</p>
                </div>

                {messageLoading && <div className="py-6 text-center text-[10px] text-[#8f857c]">Se încarcă conversația...</div>}
                <div className="mt-4 grid gap-3">
                  {(messages[selected.id] || []).map((message) => (
                    <div key={message.id} className={`max-w-[85%] rounded-[16px] border p-4 ${message.author_kind === "staff" ? "ml-auto border-[#24211e] bg-[#1b1a18] text-white" : "border-[#e3dbd1] bg-white text-[#5f5852]"}`}>
                      <span className={`text-[8px] font-black uppercase tracking-[0.12em] ${message.author_kind === "staff" ? "text-[#d1b57f]" : "text-[#8d7d6b]"}`}>{message.author_kind === "staff" ? "VELORA Support" : "Client"}</span>
                      <p className="mt-2 whitespace-pre-wrap text-[12px] leading-6">{message.body}</p>
                      <span className={`mt-2 block text-[8px] ${message.author_kind === "staff" ? "text-white/45" : "text-[#998f85]"}`}>{fmt(message.created_at)}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="border-t border-[#e7e0d8] bg-[#fcfaf6] p-4 sm:p-5">
                {["resolved", "closed"].includes(selected.status) ? (
                  <div className="rounded-[15px] border border-[#dfd8cf] bg-white p-4">
                    <b className="block text-[11px] text-[#292521]">Conversație blocată</b>
                    <p className="mt-1 text-[10px] leading-5 text-[#837970]">
                      Ticket-ul este {selected.status === "resolved" ? "rezolvat" : "închis"}. Nici clientul, nici echipa VELORA nu mai pot adăuga mesaje până când ticket-ul este redeschis.
                    </p>
                    <button
                      type="button"
                      onClick={() => patchTicket({ status: "in_progress" })}
                      disabled={ticketUpdating}
                      className="mt-3 min-h-[40px] rounded-[11px] bg-[#181716] px-4 text-[10px] font-black text-white disabled:cursor-not-allowed disabled:opacity-55"
                    >
                      Redeschide ticket-ul
                    </button>
                  </div>
                ) : (
                  <>
                    <textarea value={reply} onChange={(e) => setReply(e.target.value)} maxLength={6000} placeholder="Scrie răspunsul către client..." className="min-h-[105px] w-full resize-y rounded-[14px] border border-[#ddd5cb] bg-white p-3 text-[12px] leading-6 outline-none focus:border-[#c4aa7b] focus:ring-4 focus:ring-[#b99b67]/10" />
                    <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                      <span className="text-[9px] text-[#8c8278]">Răspunsul va apărea în ticket-ul clientului. · {reply.length}/6000</span>
                      <button type="button" onClick={sendReply} disabled={sending || ticketUpdating || !reply.trim()} className="min-h-[42px] w-full rounded-[11px] bg-[#181716] px-5 text-[10px] font-black text-white disabled:opacity-40 sm:w-auto">{sending ? "Se trimite..." : "Trimite răspunsul"}</button>
                    </div>
                  </>
                )}
              </div>
            </div>

            <aside className="bg-[#fbfaf7] p-5">
              <span className="text-[9px] font-black uppercase tracking-[0.14em] text-[#92764f]">Context client</span>
              <h3 className="mt-2 font-serif text-[28px] leading-none">{selected.requester_name}</h3>
              <p className="mt-2 break-all text-[10px] text-[#81776e]">{selected.requester_email || "Email indisponibil"}</p>

              <div className="mt-5 grid gap-2">
                {[
                  ["Workspace", `${selected.account_name} · ${selected.account_type}`],
                  ["Nuntă", selected.wedding_name],
                  ["Data", selected.wedding_date || "—"],
                  ["Oraș", selected.wedding_city || "—"],
                  ["Categorie", CATEGORY_LABELS[selected.category] || selected.category],
                  ["Status", STATUS_LABELS[selected.status] || selected.status],
                ].map(([label, value]) => <div key={label} className="rounded-[12px] border border-[#e5ddd4] bg-white px-3 py-3"><span className="block text-[7px] font-black uppercase tracking-[0.12em] text-[#9a9188]">{label}</span><b className="mt-1 block text-[10px] leading-4 text-[#332e29]">{value}</b></div>)}
              </div>

              {selected.attachments.length > 0 && <div className="mt-5"><span className="text-[8px] font-black uppercase tracking-[0.12em] text-[#92764f]">Atașamente</span><div className="mt-2 grid gap-2">{selected.attachments.map((file) => <a key={file.id} href={`/api/support/attachments/${file.id}`} target="_blank" rel="noreferrer" className="flex min-h-[42px] items-center justify-between gap-2 rounded-[11px] border border-[#e2dad1] bg-white px-3 text-[9px] font-bold hover:bg-[#faf7f2]"><span className="min-w-0 truncate">{file.file_name}</span><span className="shrink-0 font-normal text-[#9a9188]">{fileSize(file.size_bytes)}</span></a>)}</div></div>}
            </aside>
          </div>
        )}
      </section>

      <div className={`pointer-events-none fixed bottom-5 left-1/2 z-[100] -translate-x-1/2 rounded-[12px] bg-[#181716] px-4 py-3 text-[10px] font-bold text-white shadow-xl transition ${toast ? "translate-y-0 opacity-100" : "translate-y-3 opacity-0"}`}>{toast || "VELORA"}</div>
    </div>
  );
}
