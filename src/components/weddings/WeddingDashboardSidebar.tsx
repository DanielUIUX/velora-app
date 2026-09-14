"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import NotificationBell from "@/components/notifications/NotificationBell";

type WeddingDashboardSidebarProps = {
  weddingId: string;
  coupleName: string;
  weddingDate: string;
  city: string | null;
  plan: string;
  invitationPublished: boolean;
  featureAccess?: {
    seating: boolean;
    guestbook: boolean;
    qrSeating: boolean;
  };
};

type FeatureKey = "seating" | "guestbook" | "qrSeating";

type NavIconName =
  | "home"
  | "edit"
  | "users"
  | "seating"
  | "qr"
  | "heart"
  | "gallery"
  | "weddings"
  | "settings"
  | "billing"
  | "bell"
  | "account"
  | "support";

type MenuItem = {
  label: string;
  href: string;
  icon: NavIconName;
  exact?: boolean;
  feature?: FeatureKey;
  requiredPlan?: "PREMIUM" | "PRO";
};

function MenuIcon({ name }: { name: "menu" | "close" }) {
  if (name === "close") {
    return (
      <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
        <path d="M6 6l12 12M18 6L6 18" strokeLinecap="round" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <path d="M4 7h16M4 12h16M4 17h16" strokeLinecap="round" />
    </svg>
  );
}


function NavIcon({ name }: { name: NavIconName }) {
  const common = "h-[18px] w-[18px] shrink-0";
  const props = {
    viewBox: "0 0 24 24",
    className: common,
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.75,
    "aria-hidden": true,
  } as const;

  if (name === "home") return <svg {...props}><path d="M3.5 10.5 12 3l8.5 7.5"/><path d="M5.5 9.5V21h13V9.5"/><path d="M9.5 21v-6h5v6"/></svg>;
  if (name === "edit") return <svg {...props}><path d="M4 20h4l11-11a2.8 2.8 0 0 0-4-4L4 16v4Z"/><path d="m13.5 6.5 4 4"/></svg>;
  if (name === "users") return <svg {...props}><circle cx="9" cy="8" r="3"/><path d="M3.5 20v-1.5A4.5 4.5 0 0 1 8 14h2a4.5 4.5 0 0 1 4.5 4.5V20"/><path d="M15.5 5.5a3 3 0 0 1 0 5.5M16.5 14a4.5 4.5 0 0 1 4 4.5V20"/></svg>;
  if (name === "seating") return <svg {...props}><circle cx="12" cy="12" r="5"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/><path d="m4.9 4.9 2.1 2.1M17 17l2.1 2.1M19.1 4.9 17 7M7 17l-2.1 2.1"/></svg>;
  if (name === "qr") return <svg {...props}><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><path d="M14 14h3v3h-3zM18 14h3M21 18v3h-3M14 19v2"/></svg>;
  if (name === "heart") return <svg {...props}><path d="M20.8 4.7a5.5 5.5 0 0 0-7.8 0L12 5.8l-1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.5a5.5 5.5 0 0 0 0-7.8Z"/></svg>;
  if (name === "gallery") return <svg {...props}><rect x="3" y="4" width="18" height="16" rx="2.5"/><circle cx="8.5" cy="9" r="1.5"/><path d="m5 17 4.5-4 3 3 2.4-2.2L19 17"/></svg>;
  if (name === "weddings") return <svg {...props}><path d="M12 3 21 12 12 21 3 12 12 3Z"/><path d="m8.5 12 3.5-3.5 3.5 3.5-3.5 3.5L8.5 12Z"/></svg>;
  if (name === "settings") return <svg {...props}><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1-2.8 2.8-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.6v.2h-4V21a1.7 1.7 0 0 0-1-1.6 1.7 1.7 0 0 0-1.9.3l-.1.1L4.2 17l.1-.1a1.7 1.7 0 0 0 .3-1.9A1.7 1.7 0 0 0 3 14H2.8v-4H3a1.7 1.7 0 0 0 1.6-1 1.7 1.7 0 0 0-.3-1.9L4.2 7 7 4.2l.1.1a1.7 1.7 0 0 0 1.9.3A1.7 1.7 0 0 0 10 3V2.8h4V3a1.7 1.7 0 0 0 1 1.6 1.7 1.7 0 0 0 1.9-.3l.1-.1L19.8 7l-.1.1a1.7 1.7 0 0 0-.3 1.9 1.7 1.7 0 0 0 1.6 1h.2v4H21a1.7 1.7 0 0 0-1.6 1Z"/></svg>;
  if (name === "billing") return <svg {...props}><path d="m12 3 1.6 5 5.2.1-4.2 3 1.5 5-4.1-3-4.1 3 1.5-5-4.2-3 5.2-.1L12 3Z"/><path d="M6 21h12"/></svg>;
  if (name === "bell") return <svg {...props}><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9"/><path d="M10 21h4"/></svg>;
  if (name === "account") return <svg {...props}><circle cx="12" cy="8" r="4"/><path d="M4.5 21a7.5 7.5 0 0 1 15 0"/></svg>;
  return <svg {...props}><circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.7 2.7 0 1 1 4.7 1.8c-1.2 1.1-2.2 1.5-2.2 3.2"/><path d="M12 18h.01"/></svg>;
}

function LockIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-[13px] w-[13px]"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      aria-hidden="true"
    >
      <rect x="5" y="10" width="14" height="10" rx="2.5" />
      <path d="M8 10V7a4 4 0 0 1 8 0v3" strokeLinecap="round" />
    </svg>
  );
}

export default function WeddingDashboardSidebar({
  weddingId,
  coupleName,
  weddingDate,
  city,
  plan,
  invitationPublished,
  featureAccess,
}: WeddingDashboardSidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [lockedNotice, setLockedNotice] = useState("");
  const [navigatingTo, setNavigatingTo] = useState("");
  const mobileAsideRef = useRef<HTMLElement | null>(null);
  const mobileMenuButtonRef = useRef<HTMLButtonElement | null>(null);
  const mobileCloseButtonRef = useRef<HTMLButtonElement | null>(null);
  const previousMobileOpenRef = useRef(false);

  const normalizedPlan = plan.toUpperCase();
  const effectiveFeatureAccess = featureAccess ?? {
    seating: normalizedPlan === "PREMIUM" || normalizedPlan === "PRO",
    guestbook: normalizedPlan === "PREMIUM" || normalizedPlan === "PRO",
    qrSeating: normalizedPlan === "PRO",
  };

  const weddingBase = `/app/weddings/${weddingId}`;
  const isBuilderRoute =
    pathname === `${weddingBase}/invitation` ||
    pathname.startsWith(`${weddingBase}/invitation/`);

  const weddingMenu: MenuItem[] = [
    { label: "Overview", href: weddingBase, icon: "home", exact: true },
    { label: "Invitation Builder", href: `${weddingBase}/invitation`, icon: "edit" },
    { label: "Invitați & RSVP", href: `${weddingBase}/guests`, icon: "users" },
    {
      label: "Planul Meselor",
      href: `${weddingBase}/seating`,
      icon: "seating",
      feature: "seating",
      requiredPlan: "PREMIUM",
    },
    {
      label: "QR Seating",
      href: `${weddingBase}/qr`,
      icon: "qr",
      feature: "qrSeating",
      requiredPlan: "PRO",
    },
    {
      label: "Guestbook",
      href: `${weddingBase}/guestbook`,
      icon: "heart",
      feature: "guestbook",
      requiredPlan: "PREMIUM",
    },
    { label: "Galerie", href: `${weddingBase}/gallery`, icon: "gallery" },
  ];

  const weddingsMenu: MenuItem[] = [
    { label: "Setări nuntă", href: `${weddingBase}/settings`, icon: "settings" },
  ];

  const accountMenu: MenuItem[] = [
    { label: "Plan & Billing", href: `${weddingBase}/billing`, icon: "billing" },
    { label: "Notificări", href: `${weddingBase}/notifications`, icon: "bell" },
    { label: "Contul meu", href: `${weddingBase}/account`, icon: "account" },
    { label: "Ajutor & suport", href: `${weddingBase}/support`, icon: "support" },
  ];

  useEffect(() => {
    setMobileOpen(false);
    setNavigatingTo("");
  }, [pathname]);

  /*
   * 9I.1 — Navigation Performance
   *
   * Prefetch controlat pentru rutele folosite cel mai des. Nu încărcăm
   * agresiv toate modulele grele; celelalte sunt prefetch-uite la hover/focus.
   */
  useEffect(() => {
    const coreTargets = [
      weddingBase,
      `${weddingBase}/guests`,
      `${weddingBase}/settings`,
      `${weddingBase}/billing`,
      `${weddingBase}/account`,
      `${weddingBase}/support`,
      `${weddingBase}/notifications`,
    ].filter((href) => href !== pathname);

    const timers: number[] = [];
    const run = () => {
      coreTargets.forEach((href, index) => {
        const timer = window.setTimeout(() => {
          router.prefetch(href);
        }, index * 140);
        timers.push(timer);
      });
    };

    const browser = window as Window & {
      requestIdleCallback?: (callback: () => void, options?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };

    let idleId: number | null = null;
    let fallbackId: number | null = null;

    if (browser.requestIdleCallback) {
      idleId = browser.requestIdleCallback(run, { timeout: 1200 });
    } else {
      fallbackId = window.setTimeout(run, 450);
    }

    return () => {
      timers.forEach((timer) => window.clearTimeout(timer));
      if (idleId !== null) browser.cancelIdleCallback?.(idleId);
      if (fallbackId !== null) window.clearTimeout(fallbackId);
    };
  }, [pathname, router, weddingBase]);

  useEffect(() => {
    if (!lockedNotice) return;

    const timer = window.setTimeout(() => {
      setLockedNotice("");
    }, 2300);

    return () => window.clearTimeout(timer);
  }, [lockedNotice]);

  useEffect(() => {
    if (!mobileOpen) {
      if (previousMobileOpenRef.current) {
        mobileMenuButtonRef.current?.focus({ preventScroll: true });
      }
      previousMobileOpenRef.current = false;
      return;
    }

    previousMobileOpenRef.current = true;

    const oldBodyOverflow = document.body.style.overflow;
    const oldHtmlOverflow = document.documentElement.style.overflow;
    const oldBodyOverscroll = document.body.style.overscrollBehavior;
    const oldHtmlOverscroll = document.documentElement.style.overscrollBehavior;

    document.body.style.overflow = "hidden";
    document.documentElement.style.overflow = "hidden";
    document.body.style.overscrollBehavior = "none";
    document.documentElement.style.overscrollBehavior = "none";

    window.requestAnimationFrame(() => {
      mobileCloseButtonRef.current?.focus({ preventScroll: true });
    });

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        setMobileOpen(false);
        return;
      }

      if (event.key !== "Tab") return;

      const aside = mobileAsideRef.current;
      if (!aside) return;

      const focusable = Array.from(
        aside.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
        )
      ).filter((element) => !element.hasAttribute("disabled") && element.offsetParent !== null);

      if (focusable.length === 0) {
        event.preventDefault();
        return;
      }

      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const active = document.activeElement;

      if (event.shiftKey && active === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && active === last) {
        event.preventDefault();
        first.focus();
      }
    }

    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = oldBodyOverflow;
      document.documentElement.style.overflow = oldHtmlOverflow;
      document.body.style.overscrollBehavior = oldBodyOverscroll;
      document.documentElement.style.overscrollBehavior = oldHtmlOverscroll;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [mobileOpen]);

  useEffect(() => {
    if (!navigatingTo) return;

    const timer = window.setTimeout(() => {
      setNavigatingTo("");
    }, 8000);

    return () => window.clearTimeout(timer);
  }, [navigatingTo]);

  function isActive(item: MenuItem) {
    if (item.exact) {
      return pathname === item.href;
    }

    return pathname === item.href || pathname.startsWith(`${item.href}/`);
  }

  function renderMenuItem(item: MenuItem) {
    const active = isActive(item);
    const locked = item.feature
      ? !effectiveFeatureAccess[item.feature]
      : false;

    if (locked) {
      return (
        <button
          key={item.href}
          type="button"
          onClick={() => {
            setLockedNotice(
              `${item.label} necesită planul ${item.requiredPlan}.`
            );
            setMobileOpen(false);
          }}
          className="group relative flex min-h-[47px] w-full items-center gap-3 rounded-[13px] px-3.5 text-left text-sm text-white/38 transition hover:bg-white/[0.04] hover:text-white/58 focus-visible:outline-none"
          aria-label={`${item.label} blocat · necesită ${item.requiredPlan}`}
        >
          <span className="grid h-8 w-8 shrink-0 place-items-center rounded-[10px] bg-white/[0.035] transition group-hover:bg-white/[0.06]"><NavIcon name={item.icon} /></span>
          <span className="min-w-0 flex-1 truncate">{item.label}</span>
          <span className="ml-1 inline-flex shrink-0 items-center gap-1 rounded-full border border-white/10 bg-white/[0.05] px-2 py-1 text-[7px] font-black tracking-[0.08em] text-[#d8c39b]">
            <LockIcon />
            {item.requiredPlan}
          </span>
        </button>
      );
    }

    const pending = navigatingTo === item.href;

    return (
      <Link
        key={item.href}
        href={item.href}
        prefetch={false}
        onPointerEnter={() => router.prefetch(item.href)}
        onFocus={() => router.prefetch(item.href)}
        onTouchStart={() => router.prefetch(item.href)}
        onClick={() => {
          if (pathname !== item.href) setNavigatingTo(item.href);
          setMobileOpen(false);
        }}
        aria-current={active ? "page" : undefined}
        className={`group relative flex min-h-[47px] items-center gap-3 rounded-[13px] px-3.5 text-sm transition focus-visible:outline-none ${
          active
            ? "bg-white/10 font-semibold text-white"
            : pending
              ? "bg-white/[0.075] text-white"
              : "text-white/65 hover:bg-white/[0.05] hover:text-white"
        }`}
      >
        {active && (
          <span className="absolute left-0 top-1/2 h-6 w-[3px] -translate-y-1/2 rounded-r-full bg-[#c7a865]" />
        )}

        <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-[10px] transition ${active ? "bg-[#c7a865]/15 text-[#e3ca97]" : "bg-white/[0.025] text-current group-hover:bg-white/[0.055]"}`}><NavIcon name={item.icon} /></span>
        <span className="min-w-0 flex-1 truncate">{item.label}</span>
      </Link>
    );
  }

  function sidebarContent(mobile = false) {
    return (
      <div className="flex min-h-full flex-col">
        {mobile && (
          <div className="sticky top-0 z-20 -mx-[13px] -mt-[14px] mb-3 flex min-h-[62px] items-center justify-between border-b border-white/10 bg-[#151513] px-[15px]">
            <Link href="/app" onClick={() => setMobileOpen(false)} className="font-serif text-[34px] leading-none tracking-tight">
              VELORA<span className="text-[#c7a865]">.</span>
            </Link>

            <button
              ref={mobileCloseButtonRef}
              type="button"
              onClick={() => setMobileOpen(false)}
              className="grid h-10 w-10 place-items-center rounded-xl border border-white/10 bg-white/[0.04] text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c7a865]"
              aria-label="Închide meniul"
            >
              <MenuIcon name="close" />
            </button>
          </div>
        )}

        {!mobile && (
          <div className="flex items-center justify-between gap-3">
            <Link href="/app" className="inline-block font-serif text-4xl">
              VELORA<span className="text-[#c7a865]">.</span>
            </Link>
            <NotificationBell weddingId={weddingId} variant="dark" />
          </div>
        )}

        <div className={`${mobile ? "mt-1" : "mt-8"} rounded-[19px] border border-white/10 bg-white/[0.03] p-[15px]`}>
          <div className="flex items-center justify-between gap-3">
            <p className="text-[9px] font-semibold uppercase tracking-[0.2em] text-[#c7a865]">
              Nunta activă
            </p>

            <span className="min-w-12 rounded-full bg-white/10 px-3 py-1 text-center text-[8px] font-semibold">
              {plan}
            </span>
          </div>

          <h2 className="mt-3 break-words font-serif text-[23px] leading-tight [overflow-wrap:anywhere]">{coupleName}</h2>

          <p className="mt-2 text-[11px] leading-5 text-white/55">
            {weddingDate}
            {city ? ` · ${city}` : ""}
          </p>

          <div className="mt-4 border-t border-white/10 pt-3">
            <div className="flex items-center gap-2 text-[11px] text-white/65">
              <span
                className={`h-2 w-2 rounded-full ${invitationPublished ? "bg-[#76b58a]" : "bg-[#8e8e8e]"}`}
              />
              {invitationPublished ? "Invitație publicată" : "Invitație nepublicată"}
            </div>
          </div>
        </div>

        <nav className="mt-5">
          <p className="mb-2 px-3 text-[8px] font-semibold uppercase tracking-[0.22em] text-white/35">
            Nuntă
          </p>

          <div className="space-y-0.5">{weddingMenu.map(renderMenuItem)}</div>

          <p className="mb-2 mt-5 px-3 text-[8px] font-semibold uppercase tracking-[0.22em] text-white/35">
            Nunți
          </p>

          <Link
            href="/app"
            prefetch={false}
            onPointerEnter={() => router.prefetch("/app")}
            onFocus={() => router.prefetch("/app")}
            onTouchStart={() => router.prefetch("/app")}
            onClick={() => {
              setNavigatingTo("/app");
              setMobileOpen(false);
            }}
            className="group flex min-h-[47px] items-center gap-3 rounded-[13px] px-3.5 text-sm text-white/65 transition hover:bg-white/[0.05] hover:text-white focus-visible:outline-none"
          >
            <span className="grid h-8 w-8 shrink-0 place-items-center rounded-[10px] bg-white/[0.025] transition group-hover:bg-white/[0.055]"><NavIcon name="weddings" /></span>
            <span>Nunțile mele</span>
          </Link>

          <div className="space-y-0.5">{weddingsMenu.map(renderMenuItem)}</div>

          <p className="mb-2 mt-5 px-3 text-[8px] font-semibold uppercase tracking-[0.22em] text-white/35">
            Cont
          </p>

          <div className="space-y-0.5">{accountMenu.map(renderMenuItem)}</div>
        </nav>

        <div className="mt-auto pt-7">
          <div className={`border-t border-white/10 ${mobile ? "px-3 pb-2 pt-5" : "px-2 pb-1 pt-4"} text-center`}>
            <div className={`${mobile ? "text-[22px]" : "text-[16px]"} font-serif leading-none tracking-[0.035em] text-white/90`}>
              VELORA<span className="text-[#c7a865]">.</span>
            </div>
            <div className={`${mobile ? "mt-2 text-[10px] leading-4 text-white/58" : "mt-2 text-[9px] leading-4 text-white/40"} font-semibold tracking-[0.035em]`}>
              un singur meniu, aceeași nuntă
            </div>
          </div>
        </div>
      </div>
    );
  }


  /* VELORA BUILDER 2.0 — STEP 5A2B DASHBOARD OVERLAY */
  if (isBuilderRoute) {
    return (
      <>
        <button
          id="velora-dashboard-focus-open-trigger"
          type="button"
          onClick={() => setMobileOpen(true)}
          className="hidden"
          aria-hidden="true"
          tabIndex={-1}
        />

        {mobileOpen && (
          <button
            type="button"
            aria-label="Închide meniul VELORA"
            onClick={() => setMobileOpen(false)}
            className="fixed inset-0 z-[24000] bg-black/45 backdrop-blur-[2px]"
          />
        )}

        <aside
          id="velora-builder-dashboard-focus-menu"
          aria-label="Meniu VELORA"
          className={`fixed inset-y-0 left-0 z-[24100] h-[100dvh] w-[min(320px,88vw)] overflow-y-auto overscroll-contain bg-[#151513] px-[13px] pb-6 pt-[14px] text-white shadow-[22px_0_70px_rgba(0,0,0,.30)] transition-transform duration-300 ease-out [touch-action:pan-y] [-webkit-overflow-scrolling:touch] ${
            mobileOpen ? "translate-x-0" : "-translate-x-full"
          }`}
        >
          {sidebarContent(true)}
        </aside>
      </>
    );
  }

  return (
    <>

      <div
        className={`pointer-events-none fixed left-0 top-0 z-[22000] h-[3px] bg-[#c7a865] shadow-[0_0_18px_rgba(199,168,101,.55)] transition-all duration-300 ${
          navigatingTo ? "w-[72%] opacity-100" : "w-0 opacity-0"
        }`}
        aria-hidden="true"
      />
      {/* V54: în Builder, header-ul mobil este deținut de editorul invitației. */}
      {!isBuilderRoute && (
        <header className="sticky top-0 z-[70] flex h-[calc(60px+env(safe-area-inset-top))] items-center justify-between border-b border-[#e6dfd6] bg-white px-3 pt-[env(safe-area-inset-top)] min-[961px]:hidden">
          <div className="flex min-w-0 items-center gap-2.5">
            <button
              ref={mobileMenuButtonRef}
              type="button"
              onClick={() => setMobileOpen(true)}
              className="grid h-[42px] w-[42px] shrink-0 place-items-center rounded-xl border border-[#ded7ce] bg-white text-[#2d2925] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#b99b67]"
              aria-expanded={mobileOpen}
              aria-controls="velora-mobile-dashboard-menu"
              aria-label="Deschide meniul"
            >
              <MenuIcon name="menu" />
            </button>

            <div className="min-w-0">
              <div className="font-serif text-[22px] leading-none text-[#171714]">
                VELORA<span className="text-[#c7a865]">.</span>
              </div>
              <div className="mt-1 truncate text-[9px] font-semibold text-[#8a8279]">
                {coupleName}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="rounded-full bg-[#f1ede6] px-2.5 py-1.5 text-[8px] font-black tracking-[0.06em] text-[#6e655c]">
              {plan}
            </span>
            <NotificationBell weddingId={weddingId} variant="light" />
          </div>
        </header>
      )}

      {!isBuilderRoute && (
        <button
          type="button"
          aria-label="Închide meniul"
          tabIndex={-1}
          onClick={() => setMobileOpen(false)}
          className={`fixed inset-0 z-[20000] bg-[rgba(16,15,13,.54)] backdrop-blur-[3px] transition-opacity duration-200 min-[961px]:hidden ${
            mobileOpen ? "pointer-events-auto opacity-100" : "pointer-events-none opacity-0"
          }`}
        />
      )}

      {!isBuilderRoute && (
        <aside
          ref={mobileAsideRef}
          id="velora-mobile-dashboard-menu"
          aria-hidden={!mobileOpen}
          inert={!mobileOpen}
          className={`fixed inset-y-0 left-0 z-[20001] flex w-[min(88vw,382px)] flex-col overflow-y-auto overscroll-contain border-r border-white/[0.06] bg-[#151513] px-[13px] pb-[calc(24px+env(safe-area-inset-bottom))] pt-[calc(14px+env(safe-area-inset-top))] text-white shadow-[28px_0_70px_rgba(0,0,0,.30)] transition-transform duration-[240ms] ease-out [touch-action:pan-y] [-webkit-overflow-scrolling:touch] min-[961px]:hidden ${
            mobileOpen ? "translate-x-0" : "pointer-events-none -translate-x-[105%]"
          }`}
        >
          {sidebarContent(true)}
        </aside>
      )}

      {/* Desktop: sidebar V54 fix, ocupă permanent viewport-ul.
          Scroll intern există doar dacă înălțimea ecranului nu încape, iar bara rămâne ascunsă. */}
      <aside className="fixed inset-y-0 left-0 z-[60] hidden w-[318px] overflow-y-auto overscroll-contain border-r border-white/10 bg-[#151513] px-[15px] pb-8 pt-4 text-white [scrollbar-width:none] min-[961px]:block [&::-webkit-scrollbar]:hidden">
        {sidebarContent(false)}
      </aside>

      <div
        className={`pointer-events-none fixed bottom-5 left-1/2 z-[21000] max-w-[calc(100vw-28px)] -translate-x-1/2 rounded-[12px] bg-[#171714] px-4 py-3 text-center text-[11px] font-bold text-white shadow-[0_18px_55px_rgba(0,0,0,.24)] transition-all duration-200 ${
          lockedNotice
            ? "translate-y-0 opacity-100"
            : "translate-y-3 opacity-0"
        }`}
        role="status"
        aria-live="polite"
      >
        {lockedNotice || "Funcție indisponibilă"}
      </div>
    </>
  );
}
