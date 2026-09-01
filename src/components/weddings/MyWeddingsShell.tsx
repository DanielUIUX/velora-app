"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";

export type MyWeddingCard = {
  id: string;
  coupleName: string;
  partnerOne: string;
  partnerTwo: string;
  eventDate: string | null;
  city: string | null;
  venueName: string | null;
  slug: string;
  plan: "free" | "premium" | "pro";
  invitationExists: boolean;
  published: boolean;
  template: string;
  visual: "basic" | "sage" | "rose" | "pearl" | "noir";
  guests: number;
  confirmed: number;
  progress: number;
};

type Props = {
  currentWeddingId: string;
  accountWeddingCount: number;
  canEdit: boolean;
  canDelete: boolean;
  initialWeddings: MyWeddingCard[];
};

type FormState = {
  partnerOne: string;
  partnerTwo: string;
  eventDate: string;
  city: string;
  venueName: string;
};

type MenuPosition = {
  top: number;
  left: number;
};

type IconName =
  | "plus"
  | "dashboard"
  | "pen"
  | "copy"
  | "more"
  | "calendar"
  | "check"
  | "close"
  | "trash"
  | "heart"
  | "arrow"
  | "credit";

const emptyForm: FormState = {
  partnerOne: "",
  partnerTwo: "",
  eventDate: "",
  city: "",
  venueName: "",
};

function normalizeForm(form: FormState): FormState {
  return {
    partnerOne: form.partnerOne.trim(),
    partnerTwo: form.partnerTwo.trim(),
    eventDate: form.eventDate.trim(),
    city: form.city.trim(),
    venueName: form.venueName.trim(),
  };
}

function validateForm(form: FormState) {
  if (!form.partnerOne || !form.partnerTwo) return "Completează prenumele ambilor miri.";
  if (!form.eventDate) return "Alege data nunții.";
  if (!form.city) return "Completează orașul.";
  return "";
}

function safeProgress(value: number) {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(100, Math.round(value)));
}

function Icon({ name, className = "h-[17px] w-[17px]" }: { name: IconName; className?: string }) {
  const p = {
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.8,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    className,
    "aria-hidden": true,
  };
  if (name === "plus") return <svg {...p}><path d="M12 5v14M5 12h14" /></svg>;
  if (name === "dashboard") return <svg {...p}><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg>;
  if (name === "pen") return <svg {...p}><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4Z"/></svg>;
  if (name === "copy") return <svg {...p}><rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>;
  if (name === "more") return <svg {...p}><circle cx="5" cy="12" r="1" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1" fill="currentColor" stroke="none"/><circle cx="19" cy="12" r="1" fill="currentColor" stroke="none"/></svg>;
  if (name === "calendar") return <svg {...p}><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/></svg>;
  if (name === "check") return <svg {...p}><path d="m5 12 4 4L19 6"/></svg>;
  if (name === "close") return <svg {...p}><path d="M6 6l12 12M18 6 6 18"/></svg>;
  if (name === "trash") return <svg {...p}><path d="M3 6h18M8 6V4h8v2M19 6l-1 15H6L5 6M10 11v5M14 11v5"/></svg>;
  if (name === "heart") return <svg {...p}><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.6l-1-1a5.5 5.5 0 0 0-7.8 7.8L12 21l7.8-7.6a5.5 5.5 0 0 0 1-8.8Z"/></svg>;
  if (name === "credit") return <svg {...p}><rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20M6 15h4"/></svg>;
  return <svg {...p}><path d="M5 12h14M13 6l6 6-6 6"/></svg>;
}

function fmtDate(value: string | null) {
  if (!value) return "Dată necompletată";
  return new Intl.DateTimeFormat("ro-RO", { day: "numeric", month: "long", year: "numeric" }).format(
    new Date(`${value}T12:00:00`)
  );
}

function countdown(value: string | null) {
  if (!value) return "Dată nesetată";
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  const target = new Date(`${value}T00:00:00`);
  const diff = Math.round((target.getTime() - now.getTime()) / 86400000);
  if (diff === 0) return "Astăzi";
  if (diff === 1) return "Mâine";
  if (diff > 1) return `Peste ${diff} zile`;
  if (diff === -1) return "Ieri";
  return `Acum ${Math.abs(diff)} zile`;
}

function planLabel(plan: MyWeddingCard["plan"]) {
  return plan.toUpperCase();
}

function coverStyle(visual: MyWeddingCard["visual"]): React.CSSProperties {
  if (visual === "rose") {
    return { background: "radial-gradient(circle at 15% 10%,rgba(255,255,255,.6),transparent 26%),radial-gradient(circle at 90% 85%,#c9949a 0 12%,transparent 31%),linear-gradient(145deg,#d9b8bc,#8f5c63)" };
  }
  if (visual === "sage") {
    return { background: "radial-gradient(ellipse at 10% 10%,#dce8d5 0 15%,transparent 40%),radial-gradient(ellipse at 90% 90%,#6f866b 0 15%,transparent 42%),linear-gradient(145deg,#aebda7,#566b54)" };
  }
  if (visual === "pearl") {
    return { background: "radial-gradient(circle at 75% 15%,rgba(255,255,255,.72),transparent 28%),linear-gradient(145deg,#c9c4bb,#756f68)" };
  }
  if (visual === "noir") {
    return { background: "radial-gradient(circle at 90% 5%,rgba(198,162,92,.28),transparent 28%),linear-gradient(145deg,#312a24,#11100f 72%)" };
  }
  return { background: "radial-gradient(circle at 18% 15%,rgba(255,255,255,.22),transparent 25%),linear-gradient(145deg,#9f8770,#4d4137)" };
}

async function readJson(response: Response) {
  const text = await response.text();
  try {
    return JSON.parse(text);
  } catch {
    return { ok: false, error: text || `Eroare ${response.status}` };
  }
}

export default function MyWeddingsShell({
  currentWeddingId,
  accountWeddingCount,
  canEdit,
  canDelete,
  initialWeddings,
}: Props) {
  const router = useRouter();
  const [createOpen, setCreateOpen] = useState(false);
  const [editWedding, setEditWedding] = useState<MyWeddingCard | null>(null);
  const [deleteWedding, setDeleteWedding] = useState<MyWeddingCard | null>(null);
  const [menuWeddingId, setMenuWeddingId] = useState<string | null>(null);
  const [menuPosition, setMenuPosition] = useState<MenuPosition | null>(null);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState("");
  const toastTimer = useRef<number | null>(null);

  const active = useMemo(
    () => initialWeddings.find((wedding) => wedding.id === currentWeddingId) ?? initialWeddings[0],
    [initialWeddings, currentWeddingId]
  );

  const menuWedding = useMemo(
    () => initialWeddings.find((wedding) => wedding.id === menuWeddingId) ?? null,
    [initialWeddings, menuWeddingId]
  );

  const orderedWeddings = useMemo(() => {
    return [...initialWeddings].sort((a, b) => {
      if (a.id === currentWeddingId) return -1;
      if (b.id === currentWeddingId) return 1;

      const aTime = a.eventDate ? new Date(`${a.eventDate}T12:00:00`).getTime() : Number.MAX_SAFE_INTEGER;
      const bTime = b.eventDate ? new Date(`${b.eventDate}T12:00:00`).getTime() : Number.MAX_SAFE_INTEGER;
      return aTime - bTime;
    });
  }, [initialWeddings, currentWeddingId]);

  useEffect(() => {
    if (!createOpen && !editWedding && !deleteWedding) return;
    const old = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || busy) return;
      setCreateOpen(false);
      setEditWedding(null);
      setDeleteWedding(null);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = old;
      window.removeEventListener("keydown", onKey);
    };
  }, [createOpen, editWedding, deleteWedding, busy]);

  useEffect(() => {
    if (!menuWeddingId) return;

    const close = () => {
      setMenuWeddingId(null);
      setMenuPosition(null);
    };

    const onPointerDown = (event: PointerEvent) => {
      const target = event.target as HTMLElement | null;
      if (target?.closest?.('[data-wedding-action-menu="true"]')) return;
      if (target?.closest?.('[data-wedding-menu-trigger="true"]')) return;
      close();
    };

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") close();
    };

    window.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("resize", close);
    window.addEventListener("scroll", close, true);

    return () => {
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("resize", close);
      window.removeEventListener("scroll", close, true);
    };
  }, [menuWeddingId]);

  function notify(message: string) {
    setToast(message);
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(""), 2300);
  }

  function closeActionMenu() {
    setMenuWeddingId(null);
    setMenuPosition(null);
  }

  function openActionMenu(weddingId: string, trigger: HTMLButtonElement) {
    if (menuWeddingId === weddingId) {
      closeActionMenu();
      return;
    }

    const rect = trigger.getBoundingClientRect();
    const menuWidth = 238;
    const estimatedHeight = 204;
    const gap = 7;
    const viewportPadding = 10;

    let left = rect.right - menuWidth;
    left = Math.max(viewportPadding, Math.min(left, window.innerWidth - menuWidth - viewportPadding));

    let top = rect.bottom + gap;
    if (top + estimatedHeight > window.innerHeight - viewportPadding) {
      top = Math.max(viewportPadding, rect.top - estimatedHeight - gap);
    }

    setMenuPosition({ top, left });
    setMenuWeddingId(weddingId);
  }

  function openCreate() {
    if (!canEdit) return notify("Nu ai permisiunea să creezi o nuntă.");
    setForm(emptyForm);
    setCreateOpen(true);
  }

  function openEdit(wedding: MyWeddingCard) {
    if (!canEdit) return notify("Nu ai permisiunea să editezi nunta.");
    closeActionMenu();
    setForm({
      partnerOne: wedding.partnerOne,
      partnerTwo: wedding.partnerTwo,
      eventDate: wedding.eventDate || "",
      city: wedding.city || "",
      venueName: wedding.venueName || "",
    });
    setEditWedding(wedding);
  }

  async function createWedding() {
    if (busy) return;
    const normalized = normalizeForm(form);
    const validationError = validateForm(normalized);
    if (validationError) return notify(validationError);

    setBusy(true);
    try {
      const response = await fetch("/api/weddings/manage", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentWeddingId, ...normalized }),
      });
      const result = await readJson(response);
      if (!response.ok || !result.ok) throw new Error(result.error || "Nunta nu a putut fi creată.");
      setCreateOpen(false);
      notify("Nunta a fost creată.");
      router.refresh();
    } catch (error) {
      notify(error instanceof Error ? error.message : "Nunta nu a putut fi creată.");
    } finally {
      setBusy(false);
    }
  }

  async function saveEdit() {
    if (!editWedding || busy) return;
    const normalized = normalizeForm(form);
    const validationError = validateForm(normalized);
    if (validationError) return notify(validationError);

    setBusy(true);
    try {
      const response = await fetch(`/api/weddings/${editWedding.id}/manage`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(normalized),
      });
      const result = await readJson(response);
      if (!response.ok || !result.ok) throw new Error(result.error || "Modificările nu au putut fi salvate.");
      setEditWedding(null);
      notify("Detaliile nunții au fost actualizate.");
      router.refresh();
    } catch (error) {
      notify(error instanceof Error ? error.message : "Modificările nu au putut fi salvate.");
    } finally {
      setBusy(false);
    }
  }

  async function confirmDelete() {
    if (!deleteWedding || busy) return;
    if (deleteWedding.id === currentWeddingId) {
      return notify("Setează mai întâi o altă nuntă ca activă.");
    }
    setBusy(true);
    try {
      const response = await fetch(`/api/weddings/${deleteWedding.id}/manage`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentWeddingId }),
      });
      const result = await readJson(response);
      if (!response.ok || !result.ok) throw new Error(result.error || "Nunta nu a putut fi ștearsă.");
      setDeleteWedding(null);
      notify("Nunta a fost ștearsă.");
      router.refresh();
    } catch (error) {
      notify(error instanceof Error ? error.message : "Nunta nu a putut fi ștearsă.");
    } finally {
      setBusy(false);
    }
  }

  async function copyLink(wedding: MyWeddingCard) {
    closeActionMenu();
    if (!wedding.invitationExists) return notify("Deschide Invitation Builder și creează invitația înainte de distribuire.");
    if (!wedding.published) return notify("Publică invitația înainte să distribui linkul.");
    const url = `${window.location.origin}/invite/${encodeURIComponent(wedding.slug)}`;
    try {
      await navigator.clipboard.writeText(url);
      notify("Linkul invitației a fost copiat.");
    } catch {
      const field = document.createElement("textarea");
      field.value = url;
      field.style.position = "fixed";
      field.style.opacity = "0";
      document.body.appendChild(field);
      field.select();
      document.execCommand("copy");
      field.remove();
      notify("Linkul invitației a fost copiat.");
    }
  }

  function activate(wedding: MyWeddingCard) {
    closeActionMenu();
    if (wedding.id === currentWeddingId) return;
    router.push(`/app/weddings/${wedding.id}/events`);
  }

  function openDashboard(wedding: MyWeddingCard) {
    router.push(`/app/weddings/${wedding.id}`);
  }

  function openInvitation(wedding: MyWeddingCard) {
    router.push(`/app/weddings/${wedding.id}/invitation`);
  }

  return (
    <div className="min-h-[100dvh] bg-[#f4f1eb] text-[#181716]">
      <main className="mx-auto max-w-[1440px] px-[14px] pb-10 pt-[18px] sm:px-6 sm:pt-7 lg:px-[30px]">
        <section className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between lg:gap-8">
          <div>
            <div className="text-[10px] font-extrabold uppercase tracking-[.16em] text-[#94784f]">NUNȚI</div>
            <h1 className="mt-1 font-serif text-[46px] font-semibold leading-[.92] sm:text-[58px] xl:text-[70px]">Nunțile mele</h1>
            <p className="mt-3 max-w-[720px] text-[13px] leading-6 text-[#786e65] sm:text-[15px] sm:leading-7">
              Gestionează fiecare nuntă separat. Invitația, RSVP-ul, mesele, QR Seating, Guestbook-ul și Galeria rămân legate strict de nunta lor.
            </p>
          </div>

          {canEdit && (
            <button type="button" onClick={openCreate} className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-[#181716] bg-[#181716] px-4 text-[12px] font-extrabold text-white lg:w-auto">
              <Icon name="plus" /> Creează nuntă
            </button>
          )}
        </section>

        <section className="mt-[22px] flex flex-col gap-3 rounded-2xl border border-[#e5d9c8] bg-[#fffaf1] p-[14px] sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3 sm:items-center">
            <span className="rounded-full bg-[#181716] px-2.5 py-1.5 text-[8px] font-black tracking-[.08em] text-white">PER NUNTĂ</span>
            <div>
              <b className="block text-[12px]">{accountWeddingCount} {accountWeddingCount === 1 ? "nuntă" : "nunți"} în acest spațiu</b>
              <small className="mt-1 block text-[10px] leading-4 text-[#887a69]">FREE / PREMIUM / PRO se aplică separat fiecărei nunți. Nu există un plan global care schimbă toate nunțile.</small>
            </div>
          </div>
          {active && (
            <button type="button" onClick={() => router.push(`/app/weddings/${active.id}/billing`)} className="inline-flex min-h-9 items-center justify-center gap-2 rounded-[10px] border border-[#e0d2c0] bg-white px-3 text-[10px] font-extrabold">
              <Icon name="credit" className="h-4 w-4" /> Planul nunții active
            </button>
          )}
        </section>

        {active && (
          <section className="mt-[14px] grid gap-3 rounded-2xl border border-[#dce8df] bg-[#f7fbf8] p-[15px] sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center">
            <div className="flex items-center gap-3">
              <div className="grid h-[35px] w-[35px] shrink-0 place-items-center rounded-full bg-[#e8f4eb] text-[#3f7b60]"><Icon name="check" className="h-4 w-4" /></div>
              <div>
                <span className="block text-[8px] font-black tracking-[.12em] text-[#557361]">NUNTA ACTIVĂ</span>
                <b className="mt-1 block text-[12px]">{active.coupleName}</b>
                <p className="mt-1 text-[10px] leading-4 text-[#7d897f]">Modulele din meniul VELORA lucrează acum cu această nuntă.</p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex min-h-9 items-center rounded-full border border-[#d9e5dc] bg-white px-3 text-[10px] font-extrabold text-[#4c7158]">{countdown(active.eventDate)}</span>
              <button type="button" onClick={() => openDashboard(active)} className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-[#ded8cf] bg-white px-3 text-[10px] font-extrabold"><Icon name="dashboard" className="h-4 w-4" /> Deschide Dashboard</button>
            </div>
          </section>
        )}

        <section className="mt-[14px] grid grid-cols-1 gap-[14px] xl:grid-cols-2">
          {orderedWeddings.map((wedding) => {
            const isActive = wedding.id === currentWeddingId;
            return (
              <article key={wedding.id} className={`overflow-hidden rounded-[20px] border bg-white shadow-[0_18px_50px_rgba(51,39,27,.07)] ${isActive ? "border-[#ceb98e] shadow-[0_20px_60px_rgba(75,55,30,.11)]" : "border-[#e5ddd3]"}`}>
                <div className="relative flex min-h-[220px] flex-col justify-between overflow-hidden p-[18px] text-white sm:min-h-[235px]" style={coverStyle(wedding.visual)}>
                  <div className="pointer-events-none absolute inset-3 rounded-[14px] border border-white/35" />
                  <div className="relative z-[2] flex items-start justify-between gap-3">
                    <div className="flex flex-wrap gap-1.5">
                      {isActive && <span className="rounded-full bg-[#181716] px-2.5 py-1.5 text-[8px] font-black">Nunta activă</span>}
                      <span className="rounded-full bg-white/90 px-2.5 py-1.5 text-[8px] font-black text-[#332c27]">{wedding.published ? "Invitație publicată" : wedding.invitationExists ? "Invitație draft" : "Invitație necreată"}</span>
                      <span className="rounded-full bg-white/90 px-2.5 py-1.5 text-[8px] font-black text-[#332c27]">{planLabel(wedding.plan)}</span>
                    </div>
                    <button
                      type="button"
                      data-wedding-menu-trigger="true"
                      onClick={(event) => openActionMenu(wedding.id, event.currentTarget)}
                      className="grid h-[42px] w-[42px] place-items-center rounded-full border border-white/35 bg-white/10 text-white backdrop-blur-md transition hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80"
                      aria-label={`Acțiuni pentru ${wedding.coupleName}`}
                      aria-haspopup="menu"
                      aria-expanded={menuWeddingId === wedding.id}
                    >
                      <Icon name="more" />
                    </button>
                  </div>
                  <div className="relative z-[2]">
                    <span className="text-[8px] font-black uppercase tracking-[.16em] text-white/80">{wedding.template}</span>
                    <h2 className="mt-1.5 max-w-[92%] text-balance font-serif text-[clamp(32px,9vw,46px)] font-semibold leading-[.92] [overflow-wrap:anywhere] sm:text-[46px]">{wedding.coupleName}</h2>
                    <p className="mt-2 text-[10px] text-white/85">{fmtDate(wedding.eventDate)}{wedding.city ? ` · ${wedding.city}` : ""}</p>
                  </div>
                </div>

                <div className="p-4">
                  <div className="mb-2.5 flex items-center justify-between gap-3 text-[10px]"><span className="text-[#857a70]">{wedding.venueName || "Locație nesetată"}</span><b>{countdown(wedding.eventDate)}</b></div>
                  <div className="grid grid-cols-3 gap-2">
                    <div className="rounded-[11px] border border-[#e9e1d8] bg-[#fcfaf7] p-2.5"><span className="block text-[7px] font-black tracking-[.09em] text-[#94887d]">INVITAȚI</span><b className="mt-1 block text-[12px]">{wedding.guests}</b></div>
                    <div className="rounded-[11px] border border-[#e9e1d8] bg-[#fcfaf7] p-2.5"><span className="block text-[7px] font-black tracking-[.09em] text-[#94887d]">CONFIRMAȚI</span><b className="mt-1 block text-[12px]">{wedding.confirmed}</b></div>
                    <div className="rounded-[11px] border border-[#e9e1d8] bg-[#fcfaf7] p-2.5"><span className="block text-[7px] font-black tracking-[.09em] text-[#94887d]">PLAN</span><b className="mt-1 block text-[12px]">{planLabel(wedding.plan)}</b></div>
                  </div>
                  <div className="mt-2.5 rounded-xl border border-[#e8e0d7] p-[11px]">
                    <div className="flex items-center justify-between gap-3 text-[10px]"><span className="text-[#82776e]">Pregătirea nunții</span><b>{safeProgress(wedding.progress)}%</b></div>
                    <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-[#eee7df]"><span className="block h-full rounded-full bg-[#b99b67] transition-[width]" style={{ width: `${safeProgress(wedding.progress)}%` }} /></div>
                  </div>
                  <div className="mt-3 grid grid-cols-[minmax(0,1fr)_42px] gap-2 sm:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)_42px]">
                    <button type="button" onClick={() => openDashboard(wedding)} className="col-span-2 inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-[#181716] bg-[#181716] px-2 text-[9px] font-extrabold text-white transition hover:bg-black focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b99b67] sm:col-span-1"><Icon name="dashboard" className="h-4 w-4" /> {isActive ? "Deschide Dashboard" : "Activează & deschide"}</button>
                    <button type="button" onClick={() => openInvitation(wedding)} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-[#e5ddd3] bg-white px-2 text-[9px] font-extrabold transition hover:bg-[#faf7f2] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b99b67]"><Icon name="pen" className="h-4 w-4" /> Invitation Builder</button>
                    <button type="button" onClick={() => copyLink(wedding)} className="grid h-11 w-[42px] place-items-center rounded-xl border border-[#e5ddd3] bg-white transition hover:bg-[#faf7f2] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b99b67]" aria-label="Copiază link"><Icon name="copy" className="h-4 w-4" /></button>
                  </div>
                </div>
              </article>
            );
          })}

          {canEdit && (
            <article className="grid min-h-[400px] place-items-center rounded-[20px] border border-dashed border-[#cfc2b2] bg-white/55 p-8 text-center">
              <div className="max-w-[330px]">
                <div className="mx-auto grid h-[56px] w-[56px] place-items-center rounded-full bg-[#181716] text-white"><Icon name="plus" className="h-6 w-6" /></div>
                <h3 className="mt-4 font-serif text-[32px] font-semibold leading-none">Creează o nuntă</h3>
                <p className="mt-2 text-[11px] leading-5 text-[#82776d]">Adaugi mirii, data și orașul. VELORA creează un spațiu separat cu plan FREE. Invitația Basic se inițializează în Invitation Builder, separat pentru această nuntă.</p>
                <button type="button" onClick={openCreate} className="mt-4 inline-flex min-h-11 items-center gap-2 rounded-xl bg-[#181716] px-4 text-[11px] font-extrabold text-white"><Icon name="plus" className="h-4 w-4" /> Creează nuntă</button>
              </div>
            </article>
          )}
        </section>
      </main>

      {menuWedding && menuPosition && (
        <div
          data-wedding-action-menu="true"
          role="menu"
          aria-label={`Acțiuni pentru ${menuWedding.coupleName}`}
          className="fixed z-[24000] w-[238px] rounded-[14px] border border-[#ded5cb] bg-white p-1.5 text-[#27231f] shadow-[0_22px_60px_rgba(0,0,0,.22)]"
          style={{ top: menuPosition.top, left: menuPosition.left }}
        >
          {menuWedding.id !== currentWeddingId && (
            <button type="button" role="menuitem" onClick={() => activate(menuWedding)} className="flex min-h-11 w-full items-center gap-2 rounded-[9px] px-2.5 text-left text-[10px] font-bold transition hover:bg-[#f7f3ee] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b99b67]/40">
              <Icon name="check" className="h-4 w-4" /> Setează ca nuntă activă
            </button>
          )}
          {canEdit && (
            <button type="button" role="menuitem" onClick={() => openEdit(menuWedding)} className="flex min-h-11 w-full items-center gap-2 rounded-[9px] px-2.5 text-left text-[10px] font-bold transition hover:bg-[#f7f3ee] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b99b67]/40">
              <Icon name="pen" className="h-4 w-4" /> Editează detaliile
            </button>
          )}
          <button type="button" role="menuitem" onClick={() => copyLink(menuWedding)} className="flex min-h-11 w-full items-center gap-2 rounded-[9px] px-2.5 text-left text-[10px] font-bold transition hover:bg-[#f7f3ee] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b99b67]/40">
            <Icon name="copy" className="h-4 w-4" /> Copiază linkul invitației
          </button>
          {canDelete && (
            <button type="button" role="menuitem" onClick={() => { closeActionMenu(); setDeleteWedding(menuWedding); }} className="flex min-h-11 w-full items-center gap-2 rounded-[9px] px-2.5 text-left text-[10px] font-bold text-[#aa4842] transition hover:bg-[#fff4f2] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d9877f]/40">
              <Icon name="trash" className="h-4 w-4" /> Șterge nunta
            </button>
          )}
        </div>
      )}

      <WeddingModal open={createOpen} onClose={() => !busy && setCreateOpen(false)} eyebrow="NUNTĂ NOUĂ" title="Creează nunta" description="Doar informațiile esențiale. Invitația o personalizezi apoi în Invitation Builder." busy={busy} footer={<><ModalButton onClick={() => setCreateOpen(false)} disabled={busy}>Renunță</ModalButton><ModalButton primary onClick={createWedding} disabled={busy}>{busy ? "Se creează…" : "Creează nunta"}</ModalButton></>}>
        <div className="mb-4 flex items-start gap-3 rounded-[13px] border border-[#e7ddd2] bg-[#faf7f2] p-3"><span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-[#181716] text-white"><Icon name="heart" className="h-4 w-4" /></span><div><b className="block text-[11px]">VELORA creează o nuntă separată</b><p className="mt-1 text-[10px] leading-4 text-[#81766d]">Planul pornește FREE. Upgrade-ul la PREMIUM sau PRO se face separat pentru această nuntă.</p></div></div>
        <WeddingFields form={form} setForm={setForm} />
        <div className="mt-3 rounded-xl border border-[#e7ddd3] bg-white p-3"><span className="block text-[8px] font-black tracking-[.1em] text-[#94877b]">NUMELE NUNȚII</span><b className="mt-1 block font-serif text-[25px] font-semibold">{form.partnerOne.trim() || "Prenume 1"} & {form.partnerTwo.trim() || "Prenume 2"}</b></div>
      </WeddingModal>

      <WeddingModal open={Boolean(editWedding)} onClose={() => !busy && setEditWedding(null)} eyebrow="DETALII NUNTĂ" title={editWedding?.coupleName || "Editează nunta"} description="Modificările se aplică doar nunții selectate. Linkul public existent rămâne stabil." busy={busy} footer={<><ModalButton onClick={() => setEditWedding(null)} disabled={busy}>Renunță</ModalButton><ModalButton primary onClick={saveEdit} disabled={busy}>{busy ? "Se salvează…" : "Salvează"}</ModalButton></>}><WeddingFields form={form} setForm={setForm} /></WeddingModal>

      <WeddingModal open={Boolean(deleteWedding)} onClose={() => !busy && setDeleteWedding(null)} eyebrow="ȘTERGERE NUNTĂ" title={deleteWedding ? `Ștergi „${deleteWedding.coupleName}”?` : "Ștergi această nuntă?"} description="Datele și fișierele asociate acestei nunți vor fi eliminate definitiv." busy={busy} footer={<><ModalButton onClick={() => setDeleteWedding(null)} disabled={busy}>Renunță</ModalButton><ModalButton danger onClick={confirmDelete} disabled={busy || deleteWedding?.id === currentWeddingId}>{busy ? "Se șterge…" : "Șterge nunta"}</ModalButton></>}>
        <div className="rounded-xl border border-[#efc9c5] bg-[#fff1ef] p-3 text-[10px] leading-5 text-[#984540]">{deleteWedding?.id === currentWeddingId ? "Nu poți șterge nunta activă. Setează mai întâi o altă nuntă drept activă, exact ca în V54." : "Această acțiune șterge invitația, RSVP-urile, mesele, Guestbook-ul, Galeria și fișierele nunții. Nu poate fi anulată."}</div>
      </WeddingModal>

      <div className={`pointer-events-none fixed bottom-6 left-1/2 z-[30000] -translate-x-1/2 rounded-xl bg-[#191817] px-4 py-3 text-[11px] font-semibold text-white shadow-xl transition ${toast ? "translate-y-0 opacity-100" : "translate-y-3 opacity-0"}`}>{toast}</div>
    </div>
  );
}

function WeddingFields({ form, setForm }: { form: FormState; setForm: React.Dispatch<React.SetStateAction<FormState>> }) {
  function field(key: keyof FormState, value: string) { setForm((current) => ({ ...current, [key]: value })); }
  const input = "min-h-[44px] w-full rounded-[10px] border border-[#e1d8cf] bg-white px-3 text-[12px] outline-none transition focus:border-[#cbb28b] focus:ring-4 focus:ring-[#b99b67]/10";
  const label = "mb-1.5 block text-[8px] font-black tracking-[.09em] text-[#796f66]";
  return <div className="grid grid-cols-1 gap-3 sm:grid-cols-2"><label><span className={label}>PRENUME 1</span><input autoFocus autoComplete="off" maxLength={80} className={input} value={form.partnerOne} onChange={(e) => field("partnerOne", e.target.value)} placeholder="Ex: Andrei" /></label><label><span className={label}>PRENUME 2</span><input autoComplete="off" maxLength={80} className={input} value={form.partnerTwo} onChange={(e) => field("partnerTwo", e.target.value)} placeholder="Ex: Maria" /></label><label><span className={label}>DATA NUNȚII</span><input className={input} type="date" value={form.eventDate} onChange={(e) => field("eventDate", e.target.value)} /></label><label><span className={label}>ORAȘ</span><input autoComplete="address-level2" maxLength={100} className={input} value={form.city} onChange={(e) => field("city", e.target.value)} placeholder="Ex: Suceava" /></label><label className="sm:col-span-2"><span className={label}>LOCAȚIE / SALĂ <em className="font-medium not-italic text-[#a39a91]">(opțional)</em></span><input autoComplete="organization" maxLength={160} className={input} value={form.venueName} onChange={(e) => field("venueName", e.target.value)} placeholder="Ex: Restaurant Select" /></label></div>;
}

function WeddingModal({ open, onClose, eyebrow, title, description, children, footer, busy }: { open: boolean; onClose: () => void; eyebrow: string; title: string; description: string; children: React.ReactNode; footer: React.ReactNode; busy: boolean }) {
  if (!open) return null;
  const titleId = `wedding-modal-${eyebrow.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;

  return (
    <div
      className="fixed inset-0 z-[25000] flex items-end justify-center bg-black/60 backdrop-blur-[8px] sm:items-center sm:p-[18px]"
      onMouseDown={(e) => { if (e.target === e.currentTarget && !busy) onClose(); }}
      role="presentation"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="flex max-h-[92dvh] w-full flex-col overflow-hidden rounded-t-[22px] bg-[#fffdf9] shadow-[0_30px_90px_rgba(0,0,0,.28)] sm:w-[min(560px,100%)] sm:rounded-[22px]"
      >
        <div className="shrink-0 flex items-start justify-between gap-4 border-b border-[#e8e0d7] bg-[#fffdf9] p-5">
          <div>
            <span className="text-[8px] font-black tracking-[.14em] text-[#96764e]">{eyebrow}</span>
            <h3 id={titleId} className="mt-1 text-balance font-serif text-[34px] font-semibold leading-none [overflow-wrap:anywhere]">{title}</h3>
            <p className="mt-2 text-[10px] leading-5 text-[#81766d]">{description}</p>
          </div>
          <button type="button" onClick={onClose} disabled={busy} aria-label="Închide" className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-[#e3dad1] bg-white transition hover:bg-[#faf7f2] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b99b67] disabled:opacity-50"><Icon name="close" /></button>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-5">{children}</div>
        <div className="shrink-0 flex gap-2 border-t border-[#e8e0d7] bg-[#fffdf9]/95 p-3 backdrop-blur sm:px-5">{footer}</div>
      </div>
    </div>
  );
}

function ModalButton({ children, onClick, primary, danger, disabled }: { children: React.ReactNode; onClick: () => void; primary?: boolean; danger?: boolean; disabled?: boolean }) {
  const kind = danger ? "border-[#edcfcb] bg-[#fff7f6] text-[#a44842]" : primary ? "border-[#181716] bg-[#181716] text-white" : "border-[#e5ddd3] bg-white text-[#28231f]";
  return <button type="button" onClick={onClick} disabled={disabled} className={`min-h-11 flex-1 rounded-xl border px-3 text-[11px] font-extrabold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b99b67] disabled:cursor-not-allowed disabled:opacity-50 ${kind}`}>{children}</button>;
}
