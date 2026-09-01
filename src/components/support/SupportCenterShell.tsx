"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";

export type SupportAttachmentView = {
  id: string;
  file_name: string;
  mime_type: string | null;
  size_bytes: number | null;
};

export type SupportTicketView = {
  id: string;
  ticket_number: number;
  category: string;
  priority: string;
  subject: string;
  description: string;
  status: string;
  created_at: string;
  updated_at: string;
  attachments: SupportAttachmentView[];
};

type SupportMessageView = {
  id: string;
  author_kind: "user" | "staff";
  body: string;
  created_at: string;
};

type SupportCenterShellProps = {
  weddingId: string;
  coupleName: string;
  plan: string;
  userName: string;
  userEmail: string;
  initialTickets: SupportTicketView[];
};

type IconName =
  | "search"
  | "sparkle"
  | "invitation"
  | "users"
  | "seating"
  | "qr"
  | "heart"
  | "gallery"
  | "paperclip"
  | "send"
  | "ticket"
  | "shield"
  | "arrow"
  | "file"
  | "check"
  | "clock"
  | "studio";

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

const PRIORITY_LABELS: Record<string, string> = {
  normal: "Normală",
  important: "Importantă",
  urgent: "Urgentă",
};

const STATUS_META: Record<
  string,
  { label: string; className: string; icon: IconName }
> = {
  open: {
    label: "Deschisă",
    className: "border-[#eadcc6] bg-[#fff8eb] text-[#8a672f]",
    icon: "clock",
  },
  in_progress: {
    label: "În lucru",
    className: "border-[#dcd9ed] bg-[#f6f4ff] text-[#665e91]",
    icon: "clock",
  },
  waiting_user: {
    label: "Așteaptă răspuns",
    className: "border-[#eadcc6] bg-[#fff8eb] text-[#8a672f]",
    icon: "clock",
  },
  resolved: {
    label: "Rezolvată",
    className: "border-[#cee5d5] bg-[#eef8f1] text-[#417354]",
    icon: "check",
  },
  closed: {
    label: "Închisă",
    className: "border-[#e4e0da] bg-[#f6f4f1] text-[#77716a]",
    icon: "check",
  },
};

const ALLOWED_ATTACHMENT_TYPES = new Set([
  "image/png",
  "image/jpeg",
  "image/webp",
  "application/pdf",
]);
const MAX_ATTACHMENT_SIZE = 10 * 1024 * 1024;

const FAQS = [
  {
    q: "Cum public invitația creată în Invitation Builder?",
    search: "invitation builder invitație template publicare link",
    a: "Deschide Invitation Builder, finalizează conținutul și folosește acțiunea Publică. Publicul vede numai snapshot-ul publicat, nu modificările draft care nu au fost publicate.",
  },
  {
    q: "Care este diferența dintre linkul general și linkul personalizat RSVP?",
    search: "rsvp link general personalizat invitați locuri",
    a: "Ambele folosesc aceeași invitație. Linkul personalizat identifică direct invitatul sau familia, iar linkul general permite persoanei să se identifice în fluxul RSVP.",
  },
  {
    q: "De ce nu pot deschide Planul Meselor sau Guestbook?",
    search: "premium free plan mese seating guestbook blocat",
    a: "Aceste module necesită PREMIUM sau PRO. Planul este asociat separat fiecărei nunți, deci o altă nuntă din același cont poate avea un plan diferit.",
  },
  {
    q: "Cum funcționează QR Seating?",
    search: "qr seating find your seat cod qr pro",
    a: "QR Seating este disponibil pe PRO. După configurarea meselor, generezi materialele QR, iar invitații își caută numele și văd masa atribuită.",
  },
  {
    q: "Cum schimb planul VELORA?",
    search: "free premium pro upgrade stripe plan billing plată",
    a: "Deschide Plan & Billing pentru nunta respectivă. FREE, PREMIUM și PRO sunt per nuntă. După conectarea Stripe, plata confirmată va activa automat planul cumpărat.",
  },
  {
    q: "Ce este VELORA Studio?",
    search: "studio profesionist wedding planner fotograf agenție workspace personal",
    a: "VELORA Studio este un workspace separat pentru profesioniști care gestionează nunțile clienților. Nu înlocuiește contul personal și nu transformă planurile nunților într-un plan global.",
  },
  {
    q: "Datele cardului sunt păstrate de VELORA?",
    search: "stripe securitate card plată date card",
    a: "Nu. În fluxul Stripe Checkout, datele complete ale cardului sunt introduse și procesate de Stripe, nu sunt stocate în baza VELORA.",
  },
];

function Icon({ name, className = "h-5 w-5" }: { name: IconName; className?: string }) {
  const common = {
    className,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.8,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true,
  };

  const paths: Record<IconName, ReactNode> = {
    search: <><circle cx="11" cy="11" r="6.5"/><path d="m16 16 4 4"/></>,
    sparkle: <><path d="M12 3l1.2 3.8L17 8l-3.8 1.2L12 13l-1.2-3.8L7 8l3.8-1.2L12 3Z"/><path d="M19 14l.7 2.3L22 17l-2.3.7L19 20l-.7-2.3L16 17l2.3-.7L19 14Z"/></>,
    invitation: <><rect x="4" y="5" width="16" height="14" rx="3"/><path d="M8 9h8M8 13h5"/></>,
    users: <><path d="M16 19v-1.5a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4V19"/><circle cx="10" cy="7" r="3"/><path d="M17 10a3 3 0 0 1 3 3v1"/></>,
    seating: <><circle cx="12" cy="12" r="5"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/></>,
    qr: <><rect x="4" y="4" width="6" height="6" rx="1"/><rect x="14" y="4" width="6" height="6" rx="1"/><rect x="4" y="14" width="6" height="6" rx="1"/><path d="M14 14h2v2h-2zM18 14h2v6h-2M14 18h2v2h-2"/></>,
    heart: <path d="M20.8 5.8a5.5 5.5 0 0 0-7.8 0L12 6.8l-1-1a5.5 5.5 0 1 0-7.8 7.8L12 22l8.8-8.4a5.5 5.5 0 0 0 0-7.8Z"/>,
    gallery: <><rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="8.5" cy="9" r="1.5"/><path d="m5 17 4.5-4 3.2 3 2.2-2 4.1 3"/></>,
    paperclip: <path d="m20.5 11.5-8.2 8.2a5 5 0 0 1-7.1-7.1l9-9a3.5 3.5 0 0 1 5 5l-9.1 9.1a2 2 0 0 1-2.8-2.8l8.2-8.2"/>,
    send: <><path d="m22 2-7 20-4-9-9-4 20-7Z"/><path d="M22 2 11 13"/></>,
    ticket: <><path d="M4 7a2 2 0 0 0 2-2h12a2 2 0 0 0 2 2v3a2 2 0 0 0 0 4v3a2 2 0 0 0-2 2H6a2 2 0 0 0-2-2v-3a2 2 0 0 0 0-4V7Z"/><path d="M12 7v10" strokeDasharray="2 2"/></>,
    shield: <><path d="M12 3 5 6v5c0 4.6 2.8 8 7 10 4.2-2 7-5.4 7-10V6l-7-3Z"/><path d="m9 12 2 2 4-4"/></>,
    arrow: <><path d="M5 12h14"/><path d="m14 7 5 5-5 5"/></>,
    file: <><path d="M6 3h8l4 4v14H6z"/><path d="M14 3v5h5"/></>,
    check: <path d="m5 12 4 4L19 6"/>,
    clock: <><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></>,
    studio: <><rect x="4" y="6" width="16" height="14" rx="2"/><path d="M8 6V4h8v2M4 11h16M9 15h6"/></>,
  };

  return <svg {...common}>{paths[name]}</svg>;
}

function formatTicketNumber(value: number) {
  return `SUP-${String(value).padStart(6, "0")}`;
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat("ro-RO", {
    day: "numeric",
    month: "long",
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

export default function SupportCenterShell({
  weddingId,
  coupleName,
  plan,
  userName,
  userEmail,
  initialTickets,
}: SupportCenterShellProps) {
  const router = useRouter();
  const formRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const toastTimerRef = useRef<number | null>(null);
  const [faqSearch, setFaqSearch] = useState("");
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [tickets, setTickets] = useState(initialTickets);
  const [selectedTicket, setSelectedTicket] = useState<SupportTicketView | null>(null);
  const [messagesByTicket, setMessagesByTicket] = useState<Record<string, SupportMessageView[]>>({});
  const [messageLoading, setMessageLoading] = useState(false);
  const [followUp, setFollowUp] = useState("");
  const [sendingFollowUp, setSendingFollowUp] = useState(false);
  const [category, setCategory] = useState("invitation_builder");
  const [priority, setPriority] = useState("normal");
  const [subject, setSubject] = useState("");
  const [description, setDescription] = useState("");
  const [attachment, setAttachment] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [toast, setToast] = useState("");

  const planRank = plan === "PRO" ? 2 : plan === "PREMIUM" ? 1 : 0;
  const ticketOpen = selectedTicket !== null;

  const filteredFaqs = useMemo(() => {
    const query = faqSearch.trim().toLowerCase();
    if (!query) return FAQS.map((faq, index) => ({ ...faq, index }));

    return FAQS.map((faq, index) => ({ ...faq, index })).filter((faq) =>
      `${faq.q} ${faq.a} ${faq.search}`.toLowerCase().includes(query)
    );
  }, [faqSearch]);

  function showToast(message: string) {
    setToast(message);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToast("");
      toastTimerRef.current = null;
    }, 3000);
  }

  function clearForm() {
    setCategory("invitation_builder");
    setPriority("normal");
    setSubject("");
    setDescription("");
    setAttachment(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }

  function handleAttachmentChange(file: File | null) {
    if (!file) {
      setAttachment(null);
      return;
    }

    if (file.size > MAX_ATTACHMENT_SIZE) {
      setAttachment(null);
      if (fileInputRef.current) fileInputRef.current.value = "";
      showToast("Atașamentul poate avea maximum 10 MB.");
      return;
    }

    if (!ALLOWED_ATTACHMENT_TYPES.has(file.type)) {
      setAttachment(null);
      if (fileInputRef.current) fileInputRef.current.value = "";
      showToast("Sunt acceptate PNG, JPG, WEBP sau PDF.");
      return;
    }

    setAttachment(file);
  }

  function openTicket(ticket: SupportTicketView) {
    setSelectedTicket(ticket);
    setFollowUp("");
  }

  useEffect(() => {
    setTickets(initialTickets);
    setSelectedTicket((current) => {
      if (!current) return current;
      const fresh = initialTickets.find((ticket) => ticket.id === current.id);
      return fresh ? { ...current, ...fresh } : current;
    });
  }, [initialTickets]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!selectedTicket) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setSelectedTicket(null);
      }
    };

    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [ticketOpen]);

  useEffect(() => {
    const refresh = () => {
      if (document.visibilityState === "visible") {
        router.refresh();
      }
    };
    const onVisibility = () => {
      if (document.visibilityState === "visible") refresh();
    };
    const timer = window.setInterval(refresh, 30000);
    window.addEventListener("focus", refresh);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener("focus", refresh);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [router]);

  useEffect(() => {
    const selectedTicketId = selectedTicket?.id;
    if (!selectedTicketId) return;
    const ticketId: string = selectedTicketId;

    let cancelled = false;
    let inFlight = false;

    async function syncConversation(showLoader: boolean) {
      if (inFlight || cancelled) return;
      inFlight = true;
      if (showLoader) setMessageLoading(true);

      try {
        const response = await fetch(`/api/support/tickets/${ticketId}/messages`, {
          cache: "no-store",
        });
        const payload = await response.json();
        if (!response.ok || !payload?.ok) {
          throw new Error(payload?.error || "Conversația nu a putut fi încărcată.");
        }
        if (cancelled) return;

        setMessagesByTicket((current) => ({
          ...current,
          [ticketId]: payload.messages || [],
        }));

        if (payload.ticket) {
          setSelectedTicket((current) =>
            current?.id === ticketId ? { ...current, ...payload.ticket } : current
          );
          setTickets((current) =>
            current.map((ticket) =>
              ticket.id === ticketId ? { ...ticket, ...payload.ticket } : ticket
            )
          );
        }
      } catch (error) {
        if (!cancelled && showLoader) {
          showToast(error instanceof Error ? error.message : "A apărut o eroare.");
        }
      } finally {
        inFlight = false;
        if (!cancelled && showLoader) setMessageLoading(false);
      }
    }

    void syncConversation(true);
    const timer = window.setInterval(() => {
      if (document.visibilityState === "visible") {
        void syncConversation(false);
      }
    }, 12000);

    const onFocus = () => void syncConversation(false);
    const onVisibility = () => {
      if (document.visibilityState === "visible") void syncConversation(false);
    };
    window.addEventListener("focus", onFocus);
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      cancelled = true;
      window.clearInterval(timer);
      window.removeEventListener("focus", onFocus);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [selectedTicket?.id]);

  async function sendFollowUp() {
    if (!selectedTicket || sendingFollowUp || !followUp.trim()) return;
    if (["resolved", "closed"].includes(selectedTicket.status)) {
      showToast("Acest ticket este finalizat. Creează o solicitare nouă dacă problema persistă.");
      return;
    }
    setSendingFollowUp(true);
    try {
      const response = await fetch(`/api/support/tickets/${selectedTicket.id}/messages`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ body: followUp.trim() }),
      });
      const payload = await response.json();
      if (!response.ok || !payload?.ok) {
        throw new Error(payload?.error || "Mesajul nu a putut fi trimis.");
      }

      const message = payload.message as SupportMessageView;
      setMessagesByTicket((current) => ({
        ...current,
        [selectedTicket.id]: [...(current[selectedTicket.id] || []), message],
      }));
      const updated = {
        ...selectedTicket,
        status: payload.ticket?.status || selectedTicket.status,
        updated_at: payload.ticket?.updated_at || message.created_at,
      };
      setSelectedTicket(updated);
      setTickets((current) =>
        current.map((ticket) => (ticket.id === updated.id ? updated : ticket))
      );
      setFollowUp("");
      showToast("Mesajul a fost trimis către suport.");
    } catch (error) {
      showToast(error instanceof Error ? error.message : "A apărut o eroare.");
    } finally {
      setSendingFollowUp(false);
    }
  }

  function startNewRequest() {
    setSelectedTicket(null);
    setFollowUp("");
    window.setTimeout(() => {
      formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 80);
  }

  async function submitTicket() {
    if (submitting) return;
    if (subject.trim().length < 3) {
      showToast("Completează subiectul solicitării.");
      return;
    }
    if (description.trim().length < 10) {
      showToast("Descrie problema puțin mai detaliat.");
      return;
    }
    if (attachment && attachment.size > 10 * 1024 * 1024) {
      showToast("Atașamentul poate avea maximum 10 MB.");
      return;
    }

    setSubmitting(true);
    try {
      const form = new FormData();
      form.set("weddingId", weddingId);
      form.set("category", category);
      form.set("priority", priority);
      form.set("subject", subject.trim());
      form.set("description", description.trim());
      if (attachment) form.set("attachment", attachment);

      const response = await fetch("/api/support/tickets", {
        method: "POST",
        body: form,
      });
      const payload = await response.json();

      if (!response.ok || !payload?.ok) {
        throw new Error(payload?.error || "Solicitarea nu a putut fi trimisă.");
      }

      const ticket = payload.ticket as SupportTicketView;
      setTickets((current) => [ticket, ...current]);
      clearForm();
      showToast(
        payload.warning || `${formatTicketNumber(ticket.ticket_number)} a fost înregistrată.`
      );
      router.refresh();
    } catch (error) {
      showToast(error instanceof Error ? error.message : "A apărut o eroare.");
    } finally {
      setSubmitting(false);
    }
  }

  const guides = [
    { label: "Creează invitația", copy: "Template, conținut și publicare.", icon: "invitation" as IconName, href: `/app/weddings/${weddingId}/invitation`, rank: 0 },
    { label: "Invitați & RSVP", copy: "Linkuri, răspunsuri și participanți.", icon: "users" as IconName, href: `/app/weddings/${weddingId}/guests`, rank: 0 },
    { label: "Planul Meselor", copy: "Mese, locuri și organizare.", icon: "seating" as IconName, href: `/app/weddings/${weddingId}/seating`, rank: 1 },
    { label: "QR Seating", copy: "Find Your Seat și materiale QR.", icon: "qr" as IconName, href: `/app/weddings/${weddingId}/qr`, rank: 2 },
    { label: "Guestbook", copy: "Mesaje, fotografii și carte digitală.", icon: "heart" as IconName, href: `/app/weddings/${weddingId}/guestbook`, rank: 1 },
    { label: "Galerie", copy: "Fotografii, Highlights și publicare.", icon: "gallery" as IconName, href: `/app/weddings/${weddingId}/gallery`, rank: 0 },
  ];

  return (
    <main className="min-h-screen bg-[#f4f1eb] px-4 pb-16 pt-7 text-[#181716] min-[961px]:px-8 min-[961px]:pt-9 min-[1600px]:px-10">
      <div className="w-full max-w-[1480px]">
        <section className="mb-6 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <div className="text-[10px] font-black uppercase tracking-[0.2em] text-[#94784f]">Ajutor & suport</div>
            <h1 className="mt-2 font-serif text-[44px] leading-[0.95] sm:text-[56px]">Cu ce te putem ajuta?</h1>
            <p className="mt-4 max-w-[720px] text-[14px] leading-7 text-[#786e65]">
              Găsește rapid un răspuns sau trimite o solicitare reală către suport. Tichetele tale rămân salvate în cont.
            </p>
          </div>
          <button
            type="button"
            onClick={() => formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" })}
            className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-[14px] bg-[#181716] px-5 text-[13px] font-black text-white shadow-[0_14px_35px_rgba(24,23,22,.15)] transition hover:-translate-y-0.5"
          >
            <Icon name="send" className="h-4 w-4" />
            Trimite o solicitare
          </button>
        </section>

        <section className="relative mb-5 overflow-hidden rounded-[24px] border border-[#ded2c1] bg-[#fffaf2] p-5 sm:p-6">
          <div className="absolute -right-16 -top-20 h-56 w-56 rounded-full bg-[#c6a870]/15 blur-3xl" />
          <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-4">
              <div className="grid h-11 w-11 shrink-0 place-items-center rounded-[14px] border border-[#ded2c1] bg-white text-[#94784f]">
                <Icon name="shield" />
              </div>
              <div>
                <h2 className="font-serif text-[30px] leading-none">Centru de suport VELORA</h2>
                <p className="mt-2 max-w-[700px] text-[12px] leading-6 text-[#7d7063]">
                  Solicitările sunt asociate contului tău și nunții active. Atașamentele sunt păstrate într-un spațiu privat.
                </p>
              </div>
            </div>
            <span className="inline-flex min-h-[34px] w-max items-center gap-2 rounded-full border border-[#cfe2d4] bg-[#eef7f2] px-3 text-[10px] font-black text-[#417354]">
              <span className="h-2 w-2 rounded-full bg-current" />
              Solicitări disponibile
            </span>
          </div>
        </section>

        <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_350px] 2xl:grid-cols-[minmax(0,1fr)_360px]">
          <div className="grid content-start gap-5">
            <section className="rounded-[22px] border border-[#e5ddd3] bg-white shadow-[0_14px_38px_rgba(55,42,27,.045)]">
              <div className="px-5 pb-4 pt-5 sm:px-6 sm:pt-6">
                <h2 className="font-serif text-[32px] leading-none">Întrebări frecvente</h2>
                <p className="mt-2 text-[12px] text-[#81766d]">Caută după funcție, plan sau problemă.</p>
              </div>
              <div className="px-5 pb-6 sm:px-6">
                <label className="flex min-h-[50px] items-center gap-3 rounded-[14px] border border-[#e1d8cf] bg-[#fdfcf9] px-4 focus-within:border-[#cbb28b] focus-within:ring-4 focus-within:ring-[#b99b67]/10">
                  <Icon name="search" className="h-[18px] w-[18px] text-[#8b7d70]" />
                  <input
                    value={faqSearch}
                    onChange={(event) => setFaqSearch(event.target.value)}
                    className="min-w-0 flex-1 bg-transparent text-[13px] outline-none placeholder:text-[#aaa198]"
                    placeholder="Ex: RSVP, QR Seating, Studio, Stripe..."
                  />
                </label>

                <div className="mt-4 border-t border-[#eee7df]">
                  {filteredFaqs.map((faq) => {
                    const open = openFaq === faq.index;
                    return (
                      <div key={faq.q} className="border-b border-[#eee7df]">
                        <button
                          type="button"
                          onClick={() => setOpenFaq(open ? null : faq.index)}
                          className="flex min-h-[68px] w-full items-center justify-between gap-4 py-2 text-left"
                        >
                          <span className="text-[13px] font-extrabold leading-5 sm:text-[14px]">{faq.q}</span>
                          <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-full border border-[#e5ddd4] text-[19px] transition ${open ? "rotate-45 bg-[#f7f3ed]" : "bg-white"}`}>+</span>
                        </button>
                        {open && <p className="max-w-[760px] pb-5 pr-8 text-[12px] leading-6 text-[#7e746b]">{faq.a}</p>}
                      </div>
                    );
                  })}
                  {filteredFaqs.length === 0 && (
                    <div className="py-6 text-[12px] text-[#8a8077]">Nu am găsit un răspuns pentru această căutare.</div>
                  )}
                </div>
              </div>
            </section>

            <section className="rounded-[22px] border border-[#e5ddd3] bg-white shadow-[0_14px_38px_rgba(55,42,27,.045)]">
              <div className="px-5 pb-4 pt-5 sm:px-6 sm:pt-6">
                <h2 className="font-serif text-[32px] leading-none">Ghiduri rapide</h2>
                <p className="mt-2 text-[12px] text-[#81766d]">Intră direct în modulul de care ai nevoie.</p>
              </div>
              <div className="grid gap-3 px-5 pb-6 sm:grid-cols-2 sm:px-6">
                {guides.map((guide) => {
                  const locked = planRank < guide.rank;
                  const required = guide.rank === 2 ? "PRO" : "PREMIUM";
                  return (
                    <Link
                      key={guide.label}
                      href={locked ? `/app/weddings/${weddingId}/billing` : guide.href}
                      className="group relative min-h-[128px] rounded-[17px] border border-[#e7ded5] bg-[#fdfcf9] p-4 transition hover:-translate-y-0.5 hover:border-[#d5c6b1] hover:bg-white hover:shadow-[0_12px_28px_rgba(40,30,20,.06)]"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <span className="grid h-10 w-10 place-items-center rounded-[12px] bg-[#f3eee7] text-[#6f604f]"><Icon name={guide.icon} className="h-[18px] w-[18px]" /></span>
                        {locked && <span className="rounded-full border border-[#eadfcf] bg-[#fff8ed] px-2.5 py-1 text-[8px] font-black tracking-[0.08em] text-[#8a6b3d]">{required}</span>}
                      </div>
                      <b className="mt-4 block text-[13px]">{guide.label}</b>
                      <small className="mt-1 block text-[11px] leading-5 text-[#8a8077]">{locked ? `Necesită ${required}. Vezi planurile disponibile.` : guide.copy}</small>
                    </Link>
                  );
                })}
              </div>
            </section>

            <section ref={formRef} className="scroll-mt-20 rounded-[22px] border border-[#e5ddd3] bg-white shadow-[0_14px_38px_rgba(55,42,27,.045)]">
              <div className="px-5 pb-4 pt-5 sm:px-6 sm:pt-6">
                <h2 className="font-serif text-[32px] leading-none">Trimite o solicitare</h2>
                <p className="mt-2 text-[12px] leading-5 text-[#81766d]">Dacă nu ai găsit răspunsul, descrie problema cât mai clar.</p>
              </div>
              <div className="px-5 pb-6 sm:px-6">
                <div className="grid gap-3 sm:grid-cols-2">
                  <label className="grid gap-2">
                    <span className="text-[9px] font-black uppercase tracking-[0.12em] text-[#796f66]">Categorie</span>
                    <select value={category} onChange={(e) => setCategory(e.target.value)} className="min-h-[48px] rounded-[12px] border border-[#e1d8cf] bg-white px-3 text-[13px] outline-none focus:border-[#cbb28b] focus:ring-4 focus:ring-[#b99b67]/10">
                      {Object.entries(CATEGORY_LABELS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                    </select>
                  </label>
                  <label className="grid gap-2">
                    <span className="text-[9px] font-black uppercase tracking-[0.12em] text-[#796f66]">Prioritate</span>
                    <select value={priority} onChange={(e) => setPriority(e.target.value)} className="min-h-[48px] rounded-[12px] border border-[#e1d8cf] bg-white px-3 text-[13px] outline-none focus:border-[#cbb28b] focus:ring-4 focus:ring-[#b99b67]/10">
                      <option value="normal">Normală</option>
                      <option value="important">Importantă</option>
                      <option value="urgent">Urgentă</option>
                    </select>
                  </label>
                  <label className="grid gap-2 sm:col-span-2">
                    <span className="text-[9px] font-black uppercase tracking-[0.12em] text-[#796f66]">Subiect</span>
                    <input value={subject} onChange={(e) => setSubject(e.target.value)} maxLength={160} className="min-h-[48px] rounded-[12px] border border-[#e1d8cf] bg-white px-3 text-[13px] outline-none focus:border-[#cbb28b] focus:ring-4 focus:ring-[#b99b67]/10" placeholder="Descrie pe scurt problema" />
                  </label>
                  <label className="grid gap-2 sm:col-span-2">
                    <span className="text-[9px] font-black uppercase tracking-[0.12em] text-[#796f66]">Mesaj</span>
                    <textarea value={description} onChange={(e) => setDescription(e.target.value)} maxLength={6000} className="min-h-[145px] resize-y rounded-[12px] border border-[#e1d8cf] bg-white p-3 text-[13px] leading-6 outline-none focus:border-[#cbb28b] focus:ring-4 focus:ring-[#b99b67]/10" placeholder="Spune-ne ce ai încercat, ce ai apăsat și ce se întâmplă..." />
                  </label>
                </div>

                <label className="mt-4 flex cursor-pointer flex-col gap-3 rounded-[14px] border border-dashed border-[#d8cec3] bg-[#faf8f4] p-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-start gap-3">
                    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-[11px] bg-white text-[#776b5f] shadow-sm"><Icon name="paperclip" className="h-4 w-4" /></span>
                    <div>
                      <b className="block text-[12px]">Atașament privat</b>
                      <span className="mt-1 block text-[10px] leading-5 text-[#8b8076]">{attachment ? `${attachment.name} · ${fileSize(attachment.size)}` : "PNG, JPG, WEBP sau PDF · maximum 10 MB"}</span>
                    </div>
                  </div>
                  <span className="inline-flex min-h-[38px] items-center justify-center rounded-[10px] border border-[#e0d6cb] bg-white px-3 text-[11px] font-black">Alege fișier</span>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".png,.jpg,.jpeg,.webp,.pdf,image/png,image/jpeg,image/webp,application/pdf"
                    className="hidden"
                    disabled={submitting}
                    onChange={(event) => handleAttachmentChange(event.target.files?.[0] || null)}
                  />
                </label>

                <div className="mt-4 rounded-[13px] border border-[#e8dfd4] bg-[#fcf8f2] px-4 py-3 text-[10px] leading-5 text-[#7f7368]">
                  Nu include parole, coduri 2FA, chei API sau date complete de card. Atașamentele de suport sunt private.
                </div>

                <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                  <button type="button" onClick={clearForm} disabled={submitting} className="min-h-[46px] rounded-[13px] border border-[#e1d8cf] bg-white px-5 text-[12px] font-black text-[#4e4842] disabled:opacity-50">Golește</button>
                  <button type="button" onClick={submitTicket} disabled={submitting} className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-[13px] bg-[#181716] px-5 text-[12px] font-black text-white disabled:opacity-55">
                    <Icon name="send" className="h-4 w-4" />
                    {submitting ? "Se trimite..." : "Trimite solicitarea"}
                  </button>
                </div>
              </div>
            </section>

            <section className="rounded-[22px] border border-[#e5ddd3] bg-white shadow-[0_14px_38px_rgba(55,42,27,.045)]">
              <div className="flex items-start justify-between gap-4 px-5 pb-4 pt-5 sm:px-6 sm:pt-6">
                <div>
                  <h2 className="font-serif text-[32px] leading-none">Solicitările mele</h2>
                  <p className="mt-2 text-[12px] text-[#81766d]">Istoricul este păstrat în contul tău VELORA.</p>
                </div>
                <span className="rounded-full bg-[#f3efe9] px-3 py-1.5 text-[9px] font-black text-[#6f655c]">{tickets.length}</span>
              </div>
              <div className="grid gap-3 px-5 pb-6 sm:px-6">
                {tickets.length === 0 ? (
                  <div className="rounded-[16px] border border-dashed border-[#ddd4c9] bg-[#fbfaf7] px-5 py-8 text-center">
                    <Icon name="ticket" className="mx-auto h-6 w-6 text-[#9c8d7d]" />
                    <b className="mt-3 block text-[13px]">Nu ai solicitări încă</b>
                    <p className="mx-auto mt-1 max-w-[420px] text-[11px] leading-5 text-[#8b8178]">Dacă apare o problemă, trimite un ticket și îl vei regăsi aici după refresh sau la următoarea autentificare.</p>
                  </div>
                ) : tickets.map((ticket) => {
                  const status = STATUS_META[ticket.status] || STATUS_META.open;
                  return (
                    <button key={ticket.id} type="button" onClick={() => openTicket(ticket)} className="group rounded-[16px] border border-[#e7dfd6] bg-[#fdfcf9] p-4 text-left transition hover:border-[#d8c9b5] hover:bg-white hover:shadow-[0_10px_28px_rgba(40,30,20,.05)]">
                      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                        <div className="min-w-0">
                          <b className="block truncate text-[13px]">{ticket.subject}</b>
                          <span className="mt-1 block text-[10px] text-[#8b8178]">{formatTicketNumber(ticket.ticket_number)} · {CATEGORY_LABELS[ticket.category] || ticket.category} · {formatDate(ticket.created_at)}</span>
                        </div>
                        <span className={`inline-flex min-h-[29px] w-max shrink-0 items-center gap-1.5 rounded-full border px-2.5 text-[8px] font-black ${status.className}`}><Icon name={status.icon} className="h-3 w-3" />{status.label}</span>
                      </div>
                      <p className="mt-3 line-clamp-2 text-[11px] leading-5 text-[#776f68]">{ticket.description}</p>
                      <div className="mt-3 flex items-center justify-between gap-3 border-t border-[#eee7df] pt-3">
                        <span className="text-[9px] font-bold text-[#8b8178]">Prioritate: {PRIORITY_LABELS[ticket.priority] || ticket.priority}</span>
                        <span className="inline-flex items-center gap-1 text-[9px] font-black text-[#655b51]">Vezi detalii <Icon name="arrow" className="h-3 w-3" /></span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>
          </div>

          <aside className="grid content-start gap-5">
            <section className="overflow-hidden rounded-[22px] border border-[#dfd4c4] bg-[#181716] p-5 text-white shadow-[0_18px_45px_rgba(24,23,22,.16)]">
              <div className="flex items-center justify-between gap-3">
                <span className="text-[9px] font-black uppercase tracking-[0.18em] text-[#c7a865]">Suport VELORA</span>
                <Icon name="sparkle" className="h-5 w-5 text-[#d8c292]" />
              </div>
              <h3 className="mt-3 font-serif text-[31px] leading-none">Suntem aici să te ajutăm.</h3>
              <p className="mt-3 text-[11px] leading-6 text-white/62">Solicitarea include automat contextul contului și al nunții active, fără să trimiți parole sau date de card.</p>
              <div className="mt-5 grid gap-2">
                <div className="rounded-[13px] border border-white/10 bg-white/[0.04] px-3 py-3"><span className="block text-[8px] font-black uppercase tracking-[0.12em] text-white/42">Plan nunta activă</span><b className="mt-1 block text-[12px]">{plan}</b></div>
                <div className="rounded-[13px] border border-white/10 bg-white/[0.04] px-3 py-3"><span className="block text-[8px] font-black uppercase tracking-[0.12em] text-white/42">Nunta activă</span><b className="mt-1 block truncate text-[12px]">{coupleName}</b></div>
                <div className="rounded-[13px] border border-white/10 bg-white/[0.04] px-3 py-3"><span className="block text-[8px] font-black uppercase tracking-[0.12em] text-white/42">Cont</span><b className="mt-1 block truncate text-[12px]">{userName}</b><span className="mt-0.5 block truncate text-[9px] text-white/45">{userEmail}</span></div>
              </div>
            </section>

            <section className="rounded-[22px] border border-[#e5ddd3] bg-white p-5 shadow-[0_14px_38px_rgba(55,42,27,.045)]">
              <div className="flex items-start gap-3">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-[12px] bg-[#f4efe8] text-[#6f604f]"><Icon name="studio" className="h-[18px] w-[18px]" /></span>
                <div><span className="text-[9px] font-black uppercase tracking-[0.15em] text-[#94764f]">VELORA Studio</span><h3 className="mt-1 font-serif text-[27px] leading-none">Personal și Studio pot coexista.</h3></div>
              </div>
              <p className="mt-4 text-[11px] leading-6 text-[#81766d]">Contul personal rămâne pentru nunțile proprii. Un workspace Studio va fi creat separat pentru clienți, echipă și activitatea profesională.</p>
              <div className="mt-4 rounded-[13px] border border-[#e8dfd4] bg-[#fcf8f2] px-3 py-3 text-[10px] leading-5 text-[#7f7368]">Nu trebuie să transformi contul personal în Studio. Același login poate avea acces la ambele workspace-uri.</div>
            </section>

            <section className="rounded-[22px] border border-[#e5ddd3] bg-white p-5 shadow-[0_14px_38px_rgba(55,42,27,.045)]">
              <h3 className="font-serif text-[28px] leading-none">Scurtături</h3>
              <div className="mt-4 grid gap-2">
                <Link href={`/app/weddings/${weddingId}/settings`} className="flex min-h-[45px] items-center justify-between rounded-[12px] border border-[#e5ddd3] px-3 text-[11px] font-black">Setări nuntă <Icon name="arrow" className="h-3.5 w-3.5" /></Link>
                <Link href={`/app/weddings/${weddingId}/billing`} className="flex min-h-[45px] items-center justify-between rounded-[12px] border border-[#e5ddd3] px-3 text-[11px] font-black">Plan & Billing <Icon name="arrow" className="h-3.5 w-3.5" /></Link>
                <Link href={`/app/weddings/${weddingId}/account`} className="flex min-h-[45px] items-center justify-between rounded-[12px] border border-[#e5ddd3] px-3 text-[11px] font-black">Contul meu <Icon name="arrow" className="h-3.5 w-3.5" /></Link>
              </div>
            </section>
          </aside>
        </div>
      </div>

      {selectedTicket && (
        <div
          className="fixed inset-0 z-[23000] flex items-end justify-center bg-black/55 p-0 backdrop-blur-sm sm:items-center sm:p-5"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setSelectedTicket(null);
          }}
          role="presentation"
        >
          <div
            className="flex max-h-[100dvh] w-full flex-col overflow-hidden rounded-t-[24px] bg-[#fffdf9] shadow-[0_30px_90px_rgba(0,0,0,.28)] sm:max-h-[90vh] sm:max-w-[620px] sm:rounded-[24px]"
            role="dialog"
            aria-modal="true"
            aria-labelledby="support-ticket-dialog-title"
          >
            <div className="shrink-0 flex items-start justify-between gap-4 border-b border-[#e8e0d7] p-5 sm:p-6">
              <div>
                <span className="text-[9px] font-black uppercase tracking-[0.16em] text-[#96764e]">{formatTicketNumber(selectedTicket.ticket_number)}</span>
                <h3 id="support-ticket-dialog-title" className="mt-2 font-serif text-[32px] leading-none">{selectedTicket.subject}</h3>
                <p className="mt-2 text-[10px] text-[#81766d]">{CATEGORY_LABELS[selectedTicket.category] || selectedTicket.category} · {formatDate(selectedTicket.created_at)}</p>
              </div>
              <button type="button" onClick={() => setSelectedTicket(null)} className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-[#e3dad1] bg-white text-[20px]">×</button>
            </div>
            <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-5 sm:p-6">
              <div className="flex flex-wrap gap-2">
                {(() => { const meta = STATUS_META[selectedTicket.status] || STATUS_META.open; return <span className={`inline-flex min-h-[29px] items-center gap-1.5 rounded-full border px-2.5 text-[8px] font-black ${meta.className}`}><Icon name={meta.icon} className="h-3 w-3" />{meta.label}</span>; })()}
                <span className="inline-flex min-h-[29px] items-center rounded-full border border-[#e6dfd6] bg-white px-2.5 text-[8px] font-black text-[#756c64]">{PRIORITY_LABELS[selectedTicket.priority] || selectedTicket.priority}</span>
              </div>
              <div className="mt-4 whitespace-pre-wrap rounded-[15px] border border-[#e8dfd4] bg-[#fcf8f2] p-4 text-[12px] leading-6 text-[#655e57]">
                <span className="mb-2 block text-[8px] font-black uppercase tracking-[0.12em] text-[#8c7b69]">Mesaj inițial</span>
                {selectedTicket.description}
              </div>

              <div className="mt-5">
                <span className="text-[9px] font-black uppercase tracking-[0.14em] text-[#796f66]">Conversație</span>
                {messageLoading && <div className="py-4 text-[10px] text-[#8b8178]">Se încarcă răspunsurile...</div>}
                <div className="mt-2 grid gap-2.5">
                  {(messagesByTicket[selectedTicket.id] || []).map((message) => (
                    <div
                      key={message.id}
                      className={`max-w-[88%] rounded-[14px] border p-3.5 ${
                        message.author_kind === "staff"
                          ? "border-[#27231f] bg-[#1b1a18] text-white"
                          : "ml-auto border-[#e5ddd4] bg-white text-[#655e57]"
                      }`}
                    >
                      <span className={`text-[8px] font-black uppercase tracking-[0.12em] ${message.author_kind === "staff" ? "text-[#d4b980]" : "text-[#8c7b69]"}`}>
                        {message.author_kind === "staff" ? "VELORA Support" : "Tu"}
                      </span>
                      <p className="mt-2 whitespace-pre-wrap text-[11px] leading-5">{message.body}</p>
                      <span className={`mt-2 block text-[8px] ${message.author_kind === "staff" ? "text-white/45" : "text-[#9b9188]"}`}>{formatDate(message.created_at)}</span>
                    </div>
                  ))}
                  {!messageLoading && (messagesByTicket[selectedTicket.id] || []).length === 0 && (
                    <p className="rounded-[12px] border border-[#ece5dc] bg-[#faf8f4] px-3 py-3 text-[10px] leading-5 text-[#8b8178]">Nu există încă răspunsuri. Când echipa VELORA răspunde, mesajul va apărea aici.</p>
                  )}
                </div>
              </div>

              {selectedTicket.attachments.length > 0 && (
                <div className="mt-5">
                  <span className="text-[9px] font-black uppercase tracking-[0.14em] text-[#796f66]">Atașamente</span>
                  <div className="mt-2 grid gap-2">
                    {selectedTicket.attachments.map((file) => (
                      <a key={file.id} href={`/api/support/attachments/${file.id}`} target="_blank" rel="noreferrer" className="flex min-h-[48px] items-center justify-between gap-3 rounded-[12px] border border-[#e4ddd4] bg-white px-3 transition hover:bg-[#faf7f2]">
                        <span className="flex min-w-0 items-center gap-2"><Icon name="file" className="h-4 w-4 shrink-0 text-[#796b5e]" /><span className="truncate text-[10px] font-bold">{file.file_name}</span></span>
                        <span className="shrink-0 text-[9px] text-[#958a80]">{fileSize(file.size_bytes)}</span>
                      </a>
                    ))}
                  </div>
                </div>
              )}
              <p className="mt-5 text-[10px] leading-5 text-[#8b8178]">Ultima actualizare: {formatDate(selectedTicket.updated_at)}</p>
            </div>
            <div className="shrink-0 border-t border-[#e8e0d7] bg-[#fcfaf6] px-4 pt-4 pb-[max(1rem,env(safe-area-inset-bottom))] sm:px-6 sm:pb-4">
              {["resolved", "closed"].includes(selectedTicket.status) ? (
                <div className="rounded-[15px] border border-[#e1dbd2] bg-white p-4">
                  <div className="flex items-start gap-3">
                    <div className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[#eef7f2] text-[#417354]">
                      <Icon name="check" className="h-4 w-4" />
                    </div>
                    <div>
                      <b className="block text-[12px] text-[#28231f]">
                        {selectedTicket.status === "resolved" ? "Solicitare rezolvată" : "Solicitare închisă"}
                      </b>
                      <p className="mt-1 text-[10px] leading-5 text-[#81776e]">
                        Această conversație este read-only și nu mai acceptă mesaje. Dacă problema persistă sau ai o întrebare nouă, creează o solicitare nouă.
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={startNewRequest}
                    className="mt-3 min-h-[40px] w-full rounded-[11px] bg-[#181716] px-4 text-[10px] font-black text-white"
                  >
                    Creează solicitare nouă
                  </button>
                </div>
              ) : (
                <div>
                  <textarea
                    value={followUp}
                    onChange={(event) => setFollowUp(event.target.value)}
                    maxLength={6000}
                    placeholder="Răspunde echipei VELORA..."
                    className="min-h-[90px] w-full resize-y rounded-[13px] border border-[#dfd7cd] bg-white p-3 text-[11px] leading-5 outline-none focus:border-[#cbb28b] focus:ring-4 focus:ring-[#b99b67]/10"
                  />
                  <div className="mt-2 flex justify-end">
                    <button type="button" onClick={sendFollowUp} disabled={sendingFollowUp || !followUp.trim()} className="min-h-[40px] rounded-[11px] bg-[#181716] px-4 text-[10px] font-black text-white disabled:opacity-40">{sendingFollowUp ? "Se trimite..." : "Trimite mesajul"}</button>
                  </div>
                </div>
              )}
              <button type="button" onClick={() => setSelectedTicket(null)} className="mt-3 min-h-[42px] w-full rounded-[11px] border border-[#e1d9cf] bg-white px-5 text-[10px] font-black text-[#4d4640]">Închide fereastra</button>
            </div>
          </div>
        </div>
      )}

      <div className={`pointer-events-none fixed bottom-5 left-1/2 z-[24000] max-w-[calc(100vw-28px)] -translate-x-1/2 rounded-[12px] bg-[#171714] px-4 py-3 text-center text-[11px] font-bold text-white shadow-[0_18px_55px_rgba(0,0,0,.24)] transition-all duration-200 ${toast ? "translate-y-0 opacity-100" : "translate-y-3 opacity-0"}`} role="status" aria-live="polite">{toast || "VELORA"}</div>
    </main>
  );
}
