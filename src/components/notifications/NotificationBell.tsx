"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";

export type NotificationItem = {
  id: string;
  kind: "system" | "rsvp" | "guestbook" | "gallery" | "support" | "billing";
  title: string;
  body: string | null;
  href: string | null;
  wedding_id: string | null;
  read_at: string | null;
  created_at: string;
};

type NotificationBellProps = {
  weddingId: string;
  variant?: "dark" | "light";
};

function BellIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-[19px] w-[19px]" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M10 21h4" strokeLinecap="round" />
    </svg>
  );
}

function kindIcon(kind: NotificationItem["kind"]) {
  const common = "h-4 w-4";
  if (kind === "rsvp") {
    return <svg viewBox="0 0 24 24" className={common} fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="M16 19v-1.5a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4V19"/><circle cx="10" cy="7" r="3"/><path d="m16 10 2 2 4-4"/></svg>;
  }
  if (kind === "guestbook") {
    return <svg viewBox="0 0 24 24" className={common} fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H11v17H6.5A2.5 2.5 0 0 0 4 22z"/><path d="M20 5.5A2.5 2.5 0 0 0 17.5 3H13v17h4.5A2.5 2.5 0 0 1 20 22z"/></svg>;
  }
  if (kind === "gallery") {
    return <svg viewBox="0 0 24 24" className={common} fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="8.5" cy="9" r="1.5"/><path d="m5 17 4.5-4 3.2 3 2.2-2 4.1 3"/></svg>;
  }
  if (kind === "support") {
    return <svg viewBox="0 0 24 24" className={common} fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="M21 15a4 4 0 0 1-4 4H9l-5 3v-7a8 8 0 1 1 17 0Z"/><path d="M8 10h8M8 14h5"/></svg>;
  }
  if (kind === "billing") {
    return <svg viewBox="0 0 24 24" className={common} fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="3"/><path d="M3 10h18M7 15h3"/></svg>;
  }
  return <svg viewBox="0 0 24 24" className={common} fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="M12 3l1.3 4.2L17.5 8.5l-4.2 1.3L12 14l-1.3-4.2-4.2-1.3 4.2-1.3z"/><path d="M18.5 14.5l.7 2.3 2.3.7-2.3.7-.7 2.3-.7-2.3-2.3-.7 2.3-.7z"/></svg>;
}

function relativeTime(value: string) {
  const timestamp = new Date(value).getTime();
  if (!Number.isFinite(timestamp)) return "";
  const seconds = Math.max(0, Math.round((Date.now() - timestamp) / 1000));
  if (seconds < 60) return "acum";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes} min`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} h`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days} z`;
  return new Intl.DateTimeFormat("ro-RO", { day: "numeric", month: "short" }).format(new Date(value));
}

export default function NotificationBell({ weddingId, variant = "dark" }: NotificationBellProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState<NotificationItem[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const mounted = useRef(true);
  const buttonRef = useRef<HTMLButtonElement | null>(null);
  const itemsRef = useRef<NotificationItem[]>([]);
  const loadPromiseRef = useRef<Promise<void> | null>(null);

  useEffect(() => {
    itemsRef.current = items;
  }, [items]);

  const isVisible = useCallback(() => {
    const button = buttonRef.current;
    return !button || button.getClientRects().length > 0;
  }, []);

  const load = useCallback(async (force = false) => {
    if (!force && !isVisible()) return;
    if (loadPromiseRef.current) return loadPromiseRef.current;

    const promise = (async () => {
      try {
        const response = await fetch("/api/notifications?limit=8", { cache: "no-store" });
        const payload = await response.json().catch(() => null);
        if (!response.ok || !payload?.ok || !mounted.current) return;
        const nextItems = Array.isArray(payload.items) ? payload.items as NotificationItem[] : [];
        itemsRef.current = nextItems;
        setItems(nextItems);
        setUnreadCount(Math.max(0, Number(payload.unreadCount || 0)));
      } catch {
        // Clopoțelul nu trebuie să blocheze dashboard-ul la o eroare temporară de rețea.
      }
    })();

    loadPromiseRef.current = promise;
    try {
      await promise;
    } finally {
      if (loadPromiseRef.current === promise) loadPromiseRef.current = null;
    }
  }, [isVisible]);

  useEffect(() => {
    mounted.current = true;
    void load();

    const timer = window.setInterval(() => void load(), 30000);
    const onFocus = () => void load();
    const onChanged = () => void load(true);
    const onResize = () => void load();
    const onVisibility = () => {
      if (document.visibilityState === "visible") void load();
    };

    window.addEventListener("focus", onFocus);
    window.addEventListener("resize", onResize);
    window.addEventListener("velora-notifications-changed", onChanged);
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      mounted.current = false;
      window.clearInterval(timer);
      window.removeEventListener("focus", onFocus);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("velora-notifications-changed", onChanged);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [load]);

  useEffect(() => {
    if (!open) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  async function markRead(id: string) {
    const target = itemsRef.current.find((item) => item.id === id);
    const wasUnread = Boolean(target && !target.read_at);
    const now = new Date().toISOString();

    if (wasUnread) {
      const nextItems = itemsRef.current.map((item) => item.id === id ? { ...item, read_at: now } : item);
      itemsRef.current = nextItems;
      setItems(nextItems);
      setUnreadCount((current) => Math.max(0, current - 1));
    }

    try {
      const response = await fetch("/api/notifications", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "read", id }),
      });
      const payload = await response.json().catch(() => null);
      if (!response.ok || !payload?.ok) throw new Error("READ_FAILED");
      window.dispatchEvent(new Event("velora-notifications-changed"));
    } catch {
      void load(true);
    }
  }

  async function markAllRead() {
    if (loading || unreadCount === 0) return;
    setLoading(true);
    try {
      const response = await fetch("/api/notifications", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "read_all" }),
      });
      const payload = await response.json().catch(() => null);
      if (!response.ok || !payload?.ok) throw new Error("READ_ALL_FAILED");

      const now = new Date().toISOString();
      const nextItems = itemsRef.current.map((item) => ({ ...item, read_at: item.read_at || now }));
      itemsRef.current = nextItems;
      setItems(nextItems);
      setUnreadCount(0);
      window.dispatchEvent(new Event("velora-notifications-changed"));
    } catch {
      void load(true);
    } finally {
      setLoading(false);
    }
  }

  function openItem(item: NotificationItem) {
    if (!item.read_at) void markRead(item.id);
    setOpen(false);
    router.push(item.href || `/app/weddings/${weddingId}/notifications`);
  }

  const dark = variant === "dark";
  const panelId = `velora-notifications-panel-${variant}`;

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        onClick={() => {
          setOpen((value) => {
            const next = !value;
            if (next) void load(true);
            return next;
          });
        }}
        className={`relative grid h-10 w-10 shrink-0 place-items-center rounded-xl border transition ${
          dark
            ? "border-white/10 bg-white/[0.04] text-white/75 hover:bg-white/[0.08] hover:text-white"
            : "border-[#ded7ce] bg-white text-[#4b443d] hover:bg-[#faf8f4]"
        }`}
        aria-label={unreadCount > 0 ? `Notificări · ${unreadCount} necitite` : "Notificări"}
        aria-expanded={open}
        aria-controls={panelId}
        aria-haspopup="dialog"
      >
        <BellIcon />
        {unreadCount > 0 && (
          <span className={`absolute -right-1 -top-1 grid min-h-[18px] min-w-[18px] place-items-center rounded-full border-2 bg-[#c7a865] px-1 text-[8px] font-black leading-none text-[#171714] ${dark ? "border-[#151513]" : "border-white"}`}>
            {unreadCount > 99 ? "99+" : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <>
          <button
            type="button"
            className="fixed inset-0 z-[22020] cursor-default bg-black/10 backdrop-blur-[1px]"
            aria-label="Închide notificările"
            onClick={() => setOpen(false)}
          />
          <section
            id={panelId}
            role="dialog"
            aria-modal="true"
            aria-label="Notificări VELORA"
            className="fixed left-3 right-3 top-[68px] z-[22021] flex max-h-[calc(100dvh-80px)] flex-col overflow-hidden rounded-[20px] border border-[#e2d9cf] bg-[#fffdf9] text-[#181716] shadow-[0_28px_90px_rgba(31,25,19,.24)] min-[961px]:left-[286px] min-[961px]:right-auto min-[961px]:top-[58px] min-[961px]:w-[410px] min-[961px]:max-h-[min(72vh,640px)]"
          >
            <div className="flex shrink-0 items-center justify-between gap-3 border-b border-[#ece5dd] px-4 py-4">
              <div>
                <p className="text-[9px] font-black uppercase tracking-[0.16em] text-[#9a7b50]">VELORA</p>
                <h3 className="mt-1 font-serif text-[28px] leading-none">Notificări</h3>
              </div>
              {unreadCount > 0 && (
                <button
                  type="button"
                  disabled={loading}
                  onClick={() => void markAllRead()}
                  className="min-h-10 rounded-[10px] border border-[#e3dbd2] bg-white px-3 py-2 text-[10px] font-extrabold text-[#645b52] disabled:opacity-50"
                >
                  {loading ? "Se actualizează…" : "Marchează citite"}
                </button>
              )}
            </div>

            <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
              {items.length === 0 ? (
                <div className="px-5 py-10 text-center">
                  <div className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-[#f3eee7] text-[#8e785d]"><BellIcon /></div>
                  <p className="mt-4 text-sm font-bold">Nicio notificare încă</p>
                  <p className="mx-auto mt-2 max-w-[270px] text-[11px] leading-5 text-[#8a8178]">Actualizările importante despre nunți și suport vor apărea aici.</p>
                </div>
              ) : (
                items.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => openItem(item)}
                    className={`flex w-full gap-3 border-b border-[#eee8e1] px-4 py-3.5 text-left transition hover:bg-[#faf7f2] ${item.read_at ? "bg-white" : "bg-[#fffaf0]"}`}
                  >
                    <span className={`mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-[11px] ${item.read_at ? "bg-[#f2eee8] text-[#776c61]" : "bg-[#eadcc4] text-[#765d39]"}`}>
                      {kindIcon(item.kind)}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex items-start justify-between gap-2">
                        <b className="min-w-0 text-[12px] leading-5 text-[#2a2622]">{item.title}</b>
                        <small className="shrink-0 pt-0.5 text-[9px] font-bold text-[#9b9187]">{relativeTime(item.created_at)}</small>
                      </span>
                      {item.body && <span className="mt-1 block line-clamp-2 text-[10px] leading-4 text-[#81776e]">{item.body}</span>}
                    </span>
                    {!item.read_at && <span className="mt-3 h-2 w-2 shrink-0 rounded-full bg-[#b89459]" aria-label="Necitită" />}
                  </button>
                ))
              )}
            </div>

            <button
              type="button"
              onClick={() => {
                setOpen(false);
                router.push(`/app/weddings/${weddingId}/notifications`);
              }}
              className="flex min-h-12 w-full shrink-0 items-center justify-center border-t border-[#e9e1d8] bg-[#faf7f2] px-4 py-3.5 text-[11px] font-black text-[#4d463f] transition hover:bg-[#f4efe8]"
            >
              Vezi toate notificările →
            </button>
          </section>
        </>
      )}
    </>
  );
}
