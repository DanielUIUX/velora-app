"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";

import type { NotificationItem } from "@/components/notifications/NotificationBell";

type NotificationsCenterShellProps = {
  weddingId: string;
  initialItems: NotificationItem[];
  initialUnreadCount: number;
};

type FilterKey = "all" | "unread";

function Icon({ kind }: { kind: NotificationItem["kind"] }) {
  const common = { viewBox: "0 0 24 24", className: "h-5 w-5", fill: "none", stroke: "currentColor", strokeWidth: 1.8, "aria-hidden": true } as const;
  if (kind === "rsvp") return <svg {...common}><path d="M16 19v-1.5a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4V19"/><circle cx="10" cy="7" r="3"/><path d="m16 10 2 2 4-4"/></svg>;
  if (kind === "guestbook") return <svg {...common}><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H11v17H6.5A2.5 2.5 0 0 0 4 22z"/><path d="M20 5.5A2.5 2.5 0 0 0 17.5 3H13v17h4.5A2.5 2.5 0 0 1 20 22z"/></svg>;
  if (kind === "gallery") return <svg {...common}><rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="8.5" cy="9" r="1.5"/><path d="m5 17 4.5-4 3.2 3 2.2-2 4.1 3"/></svg>;
  if (kind === "support") return <svg {...common}><path d="M21 15a4 4 0 0 1-4 4H9l-5 3v-7a8 8 0 1 1 17 0Z"/><path d="M8 10h8M8 14h5"/></svg>;
  if (kind === "billing") return <svg {...common}><rect x="3" y="5" width="18" height="14" rx="3"/><path d="M3 10h18M7 15h3"/></svg>;
  return <svg {...common}><path d="M12 3l1.3 4.2L17.5 8.5l-4.2 1.3L12 14l-1.3-4.2-4.2-1.3 4.2-1.3z"/><path d="M18.5 14.5l.7 2.3 2.3.7-2.3.7-.7 2.3-.7-2.3-2.3-.7 2.3-.7z"/></svg>;
}

const KIND_META: Record<NotificationItem["kind"], { label: string; className: string }> = {
  system: { label: "VELORA", className: "bg-[#f1ece5] text-[#76634b]" },
  rsvp: { label: "RSVP", className: "bg-[#edf6f0] text-[#417354]" },
  guestbook: { label: "Guestbook", className: "bg-[#f7eff1] text-[#855b67]" },
  gallery: { label: "Galerie", className: "bg-[#eef2f6] text-[#5d6f83]" },
  support: { label: "Support", className: "bg-[#f1eff8] text-[#655b89]" },
  billing: { label: "Billing", className: "bg-[#fbf4e8] text-[#8c6b36]" },
};

function formatDate(value: string) {
  const date = new Date(value);
  if (!Number.isFinite(date.getTime())) return "";
  return new Intl.DateTimeFormat("ro-RO", {
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

export default function NotificationsCenterShell({ weddingId, initialItems, initialUnreadCount }: NotificationsCenterShellProps) {
  const router = useRouter();
  const [items, setItems] = useState(initialItems);
  const [unreadCount, setUnreadCount] = useState(Math.max(0, initialUnreadCount));
  const [filter, setFilter] = useState<FilterKey>("all");
  const [busy, setBusy] = useState(false);
  const [syncError, setSyncError] = useState("");
  const mountedRef = useRef(true);
  const mutationRef = useRef(false);
  const loadPromiseRef = useRef<Promise<void> | null>(null);

  const filteredItems = useMemo(
    () => filter === "unread" ? items.filter((item) => !item.read_at) : items,
    [filter, items]
  );

  const load = useCallback(async (force = false) => {
    if (mutationRef.current && !force) return;
    if (loadPromiseRef.current) return loadPromiseRef.current;

    const promise = (async () => {
      try {
        const response = await fetch("/api/notifications?limit=100", { cache: "no-store" });
        const payload = await response.json().catch(() => null);
        if (!response.ok || !payload?.ok) throw new Error("SYNC_FAILED");
        if (!mountedRef.current) return;

        setItems(Array.isArray(payload.items) ? payload.items as NotificationItem[] : []);
        setUnreadCount(Math.max(0, Number(payload.unreadCount || 0)));
        setSyncError("");
      } catch {
        if (mountedRef.current) {
          setSyncError("Nu am putut actualiza notificările acum. VELORA va reîncerca automat.");
        }
      }
    })();

    loadPromiseRef.current = promise;
    try {
      await promise;
    } finally {
      if (loadPromiseRef.current === promise) loadPromiseRef.current = null;
    }
  }, []);

  useEffect(() => {
    mountedRef.current = true;

    const timer = window.setInterval(() => void load(), 15000);
    const onFocus = () => void load();
    const onChanged = () => void load(true);
    const onVisibility = () => {
      if (document.visibilityState === "visible") void load();
    };

    window.addEventListener("focus", onFocus);
    window.addEventListener("velora-notifications-changed", onChanged);
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      mountedRef.current = false;
      window.clearInterval(timer);
      window.removeEventListener("focus", onFocus);
      window.removeEventListener("velora-notifications-changed", onChanged);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [load]);

  async function markRead(item: NotificationItem) {
    if (item.read_at) return;

    mutationRef.current = true;
    const now = new Date().toISOString();
    setItems((current) => current.map((entry) => entry.id === item.id ? { ...entry, read_at: now } : entry));
    setUnreadCount((current) => Math.max(0, current - 1));

    try {
      const response = await fetch("/api/notifications", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "read", id: item.id }),
      });
      const payload = await response.json().catch(() => null);
      if (!response.ok || !payload?.ok) throw new Error("READ_FAILED");
      setSyncError("");
      window.dispatchEvent(new Event("velora-notifications-changed"));
    } catch {
      setSyncError("Notificarea nu a putut fi marcată drept citită. Starea va fi resincronizată.");
      void load(true);
    } finally {
      mutationRef.current = false;
    }
  }

  async function markAllRead() {
    if (unreadCount === 0 || busy) return;
    setBusy(true);
    mutationRef.current = true;

    try {
      const response = await fetch("/api/notifications", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "read_all" }),
      });
      const payload = await response.json().catch(() => null);
      if (!response.ok || !payload?.ok) throw new Error("READ_ALL_FAILED");

      const now = new Date().toISOString();
      setItems((current) => current.map((item) => ({ ...item, read_at: item.read_at || now })));
      setUnreadCount(0);
      setSyncError("");
      window.dispatchEvent(new Event("velora-notifications-changed"));
    } catch {
      setSyncError("Notificările nu au putut fi marcate toate ca citite. Încearcă din nou.");
      void load(true);
    } finally {
      mutationRef.current = false;
      setBusy(false);
    }
  }

  function openItem(item: NotificationItem) {
    if (!item.read_at) void markRead(item);
    if (item.href) router.push(item.href);
  }

  return (
    <main className="mx-auto w-full max-w-[1500px] px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
      <div className="mb-6 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="text-[10px] font-black uppercase tracking-[0.18em] text-[#9a7b50]">CONT VELORA</p>
          <h1 className="mt-2 font-serif text-[48px] leading-[.92] text-[#181716] sm:text-[58px]">Notificări</h1>
          <p className="mt-3 max-w-2xl text-[13px] leading-6 text-[#786e65]">Actualizări importante despre nunțile tale, RSVP, Guestbook, Galerie, suport și plăți.</p>
        </div>
        <button
          type="button"
          onClick={() => void markAllRead()}
          disabled={busy || unreadCount === 0}
          className="min-h-11 w-full rounded-[12px] border border-[#ddd5cc] bg-white px-4 text-[12px] font-extrabold text-[#4f4942] transition hover:bg-[#faf7f2] disabled:cursor-not-allowed disabled:opacity-45 sm:w-auto"
        >
          {busy ? "Se actualizează…" : "Marchează toate ca citite"}
        </button>
      </div>

      {syncError && (
        <div className="mb-4 rounded-[14px] border border-[#eadcc6] bg-[#fff8ea] px-4 py-3 text-[11px] leading-5 text-[#806642]" role="status" aria-live="polite">
          {syncError}
        </div>
      )}

      <section className="overflow-hidden rounded-[22px] border border-[#e2dbd2] bg-white shadow-[0_14px_38px_rgba(55,42,27,.045)]">
        <div className="flex flex-col gap-4 border-b border-[#ece6df] px-5 py-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-serif text-[32px] leading-none text-[#24211e]">Centrul tău de activitate</h2>
            <p className="mt-2 text-[11px] leading-5 text-[#8a8178]">{unreadCount > 0 ? `${unreadCount} ${unreadCount === 1 ? "notificare necitită" : "notificări necitite"}` : "Ești la zi cu toate notificările."}</p>
          </div>
          <div className="inline-flex w-full rounded-[12px] border border-[#e2dbd2] bg-[#faf7f2] p-1 sm:w-auto">
            <button type="button" onClick={() => setFilter("all")} className={`min-h-9 flex-1 rounded-[9px] px-3 text-[10px] font-black transition sm:flex-none ${filter === "all" ? "bg-white text-[#292521] shadow-sm" : "text-[#887e75]"}`}>Toate</button>
            <button type="button" onClick={() => setFilter("unread")} className={`min-h-9 flex-1 rounded-[9px] px-3 text-[10px] font-black transition sm:flex-none ${filter === "unread" ? "bg-white text-[#292521] shadow-sm" : "text-[#887e75]"}`}>Necitite {unreadCount > 0 ? `(${unreadCount})` : ""}</button>
          </div>
        </div>

        {filteredItems.length === 0 ? (
          <div className="px-5 py-16 text-center">
            <div className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-[#f2ede6] text-[#8a7559]">
              <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9"/><path d="M10 21h4"/></svg>
            </div>
            <h3 className="mt-4 font-serif text-[28px] text-[#292521]">Nimic de afișat</h3>
            <p className="mx-auto mt-2 max-w-md text-[12px] leading-5 text-[#8a8178]">{filter === "unread" ? "Nu ai notificări necitite." : "Notificările noi vor apărea aici automat."}</p>
          </div>
        ) : (
          <div>
            {filteredItems.map((item) => {
              const meta = KIND_META[item.kind];
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => openItem(item)}
                  className={`group grid w-full grid-cols-[auto_minmax(0,1fr)] gap-3 border-b border-[#eee8e1] px-4 py-4 text-left transition last:border-b-0 hover:bg-[#faf7f2] sm:grid-cols-[auto_minmax(0,1fr)_auto] sm:px-5 ${item.read_at ? "bg-white" : "bg-[#fffaf0]"}`}
                >
                  <span className={`grid h-11 w-11 place-items-center rounded-[13px] ${meta.className}`}><Icon kind={item.kind} /></span>
                  <span className="min-w-0">
                    <span className="flex flex-wrap items-center gap-2">
                      <b className="min-w-0 break-words text-[13px] leading-5 text-[#2a2622]">{item.title}</b>
                      <span className={`rounded-full px-2 py-1 text-[8px] font-black uppercase tracking-[0.08em] ${meta.className}`}>{meta.label}</span>
                    </span>
                    {item.body && <span className="mt-1 block break-words text-[11px] leading-5 text-[#81776e]">{item.body}</span>}
                    <small className="mt-2 block text-[9px] font-bold text-[#9b9187]">{formatDate(item.created_at)}</small>
                  </span>
                  <span className="col-start-2 flex items-center justify-end gap-3 self-center sm:col-start-auto sm:justify-start">
                    {!item.read_at && <span className="h-2.5 w-2.5 rounded-full bg-[#b89459]" aria-label="Necitită" />}
                    {item.href && <span className="grid h-9 w-9 place-items-center rounded-full border border-[#e1d9d0] bg-white text-[#776d63] transition group-hover:translate-x-0.5"><svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="M5 12h14"/><path d="m14 7 5 5-5 5"/></svg></span>}
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </section>

      <div className="mt-4 rounded-[16px] border border-[#e4ddd4] bg-[#faf7f2] px-4 py-3 text-[10px] leading-5 text-[#81776e]">
        Preferințele generale pentru RSVP și actualizările nunții se pot modifica din <button type="button" onClick={() => router.push(`/app/weddings/${weddingId}/account`)} className="font-black text-[#5c5145] underline decoration-[#c6ae88] underline-offset-2">Contul meu</button>. Mesajele importante de suport și confirmările de plată rămân notificări esențiale.
      </div>
    </main>
  );
}
