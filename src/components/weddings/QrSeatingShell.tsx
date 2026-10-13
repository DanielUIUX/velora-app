"use client";

import { type CSSProperties, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";
import QRCode from "qrcode";

import type {CollectionIdentity} from "@/lib/velora/collection-identity";
import { V54_QR_CSS } from "./QrSeatingV54Styles";

export type OrganizerQrState =
  | "not_generated"
  | "draft"
  | "private"
  | "active";

export type OrganizerQrSettings = {
  fuzzy: boolean;
  tablemates: boolean;
  map: boolean;
  privacy: boolean;
  mask: boolean;
  live: boolean;
  accessMode: "draft" | "private";
};

export type OrganizerQrActivity = {
  id: string;
  type: "open" | "search" | "found" | "not_found" | "route_view";
  createdAt: string;
  metadata: Record<string, unknown>;
};

type PlanCode = "free" | "premium" | "pro";

type QrSnapshot = {
  state: OrganizerQrState;
  token: string | null;
  activatedAt: string | null;
  updatedAt: string | null;
  settings: OrganizerQrSettings;
};

type QrLiveStats = {
  confirmedGuests: number;
  seatedGuests: number;
  unseatedGuests: number;
  tableCount: number;
  scans24h: number;
  searchCount: number;
  foundCount: number;
};

type LiveSnapshotResponse = {
  ok: boolean;
  error?: string;
  qr?: QrSnapshot;
  stats?: QrLiveStats;
  activity?: OrganizerQrActivity[];
};

type QrSeatingShellProps = {
  collectionTheme?:CollectionIdentity|null;
  weddingId: string;
  coupleName: string;
  eventDateLabel: string;
  eventDateRaw: string | null;
  eventTime: string | null;
  city: string | null;
  venueName: string | null;
  currentPlan: PlanCode;
  canUseQr: boolean;
  initialQr: QrSnapshot;
  stats: QrLiveStats;
  initialActivity: OrganizerQrActivity[];
};

type MutationResponse = {
  ok: boolean;
  error?: string;
  qr?: {
    state: OrganizerQrState;
    token: string | null;
    activatedAt: string | null;
    updatedAt: string | null;
    settings: OrganizerQrSettings;
  };
};

type PosterFormat = "a4" | "a3" | "a2";

const POSTER_FORMATS: Record<
  PosterFormat,
  { label: string; width: number; height: number; recommended?: boolean }
> = {
  a4: { label: "A4", width: 210, height: 297 },
  a3: { label: "A3", width: 297, height: 420 },
  a2: { label: "A2", width: 420, height: 594, recommended: true },
};

const STATE_LABELS: Record<OrganizerQrState, string> = {
  not_generated: "Negenerat",
  draft: "Draft",
  private: "Privat",
  active: "Activ",
};

function Icon({ name }: { name: string }) {
  const common = {
    width: 17,
    height: 17,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.9,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true,
  };

  if (name === "copy") {
    return (
      <svg {...common}>
        <rect x="9" y="9" width="11" height="11" rx="2" />
        <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
      </svg>
    );
  }

  if (name === "download") {
    return (
      <svg {...common}>
        <path d="M12 3v12" />
        <path d="m7 10 5 5 5-5" />
        <path d="M5 21h14" />
      </svg>
    );
  }

  if (name === "preview") {
    return (
      <svg {...common}>
        <path d="M2.5 12s3.5-6 9.5-6 9.5 6 9.5 6-3.5 6-9.5 6-9.5-6-9.5-6Z" />
        <circle cx="12" cy="12" r="2.5" />
      </svg>
    );
  }

  if (name === "export") {
    return (
      <svg {...common}>
        <path d="M12 3v11" />
        <path d="m8 7 4-4 4 4" />
        <path d="M5 13v7h14v-7" />
      </svg>
    );
  }

  if (name === "refresh") {
    return (
      <svg {...common}>
        <path d="M20 7v5h-5" />
        <path d="M4 17v-5h5" />
        <path d="M6.1 8A7 7 0 0 1 18.8 6L20 7" />
        <path d="M17.9 16A7 7 0 0 1 5.2 18L4 17" />
      </svg>
    );
  }

  if (name === "whatsapp") {
    return (
      <svg {...common} viewBox="0 0 24 24">
        <path d="M20.52 3.48A11.86 11.86 0 0 0 12.07 0C5.54 0 .23 5.31.23 11.84c0 2.09.55 4.13 1.58 5.92L0 24l6.45-1.69a11.8 11.8 0 0 0 5.62 1.43h.01c6.53 0 11.84-5.31 11.84-11.84 0-3.16-1.23-6.13-3.4-8.42Z" fill="currentColor" stroke="none" />
        <path d="M9.06 6.61c-.22-.49-.45-.5-.66-.51h-.56c-.19 0-.5.07-.76.35-.26.28-1 1-1 2.43s1.03 2.81 1.17 3c.14.19 2.02 3.23 5 4.39 2.48.96 2.99.77 3.53.72.54-.05 1.74-.71 1.98-1.39.24-.68.24-1.26.17-1.39-.07-.12-.26-.19-.54-.33-.28-.14-1.65-.82-1.9-.91-.26-.09-.45-.14-.64.14-.19.28-.73.91-.9 1.1-.17.19-.33.21-.61.07-.28-.14-1.18-.43-2.25-1.37-.83-.74-1.39-1.64-1.55-1.92-.16-.28-.02-.43.12-.57.13-.13.28-.33.42-.49.14-.17.19-.28.28-.47.09-.19.05-.35-.02-.49-.07-.14-.64-1.64-.89-2.18Z" fill="#ffffff" stroke="none" />
      </svg>
    );
  }

  if (name === "search") {
    return (
      <svg {...common}>
        <circle cx="11" cy="11" r="7" />
        <path d="m20 20-4-4" />
      </svg>
    );
  }

  return (
    <svg {...common}>
      <rect x="4" y="4" width="16" height="16" rx="2" />
      <path d="M8 8h2v2H8zM14 8h2v2h-2zM8 14h2v2H8zM14 14h2v2h-2z" />
    </svg>
  );
}

function formatTimestamp(value: string | null) {
  if (!value) return "—";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";

  return new Intl.DateTimeFormat("ro-RO", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

function wait(ms: number) {
  return new Promise<void>((resolve) => window.setTimeout(resolve, ms));
}

function activityCopy(item: OrganizerQrActivity) {
  if (item.type === "open") {
    return {
      icon: "⌗",
      title: "Cod QR scanat",
      description: "Pagina Find Your Seat a fost deschisă.",
    };
  }

  if (item.type === "search") {
    return {
      icon: "⌕",
      title: "Căutare în Find Your Seat",
      description: "Un invitat și-a căutat numele.",
    };
  }

  if (item.type === "found") {
    const seat = Number(item.metadata.seat_number || 0);
    return {
      icon: "✓",
      title: "Masă găsită",
      description: seat > 0 ? `Rezultat confirmat · locul ${seat}.` : "Rezultat de seating confirmat.",
    };
  }

  if (item.type === "route_view") {
    return {
      icon: "↗",
      title: "Harta sălii a fost deschisă",
      description: "Invitatul a verificat poziția mesei.",
    };
  }

  return {
    icon: "?",
    title: "Nume negăsit",
    description: "Căutarea nu a întors un invitat așezat.",
  };
}

export default function QrSeatingShell({
  weddingId,
  coupleName,
  eventDateLabel,
  eventDateRaw,
  eventTime,
  city,
  venueName,
  currentPlan,
  canUseQr,
  initialQr,
  stats,
  initialActivity,collectionTheme=null,
}: QrSeatingShellProps) {
  const router = useRouter();
  const [qr, setQr] = useState<QrSnapshot>(initialQr);
  const [busy, setBusy] = useState(false);
  const [qrGenerating, setQrGenerating] = useState(false);
  const [posterPreparing, setPosterPreparing] = useState(false);
  const [qrDataUrl, setQrDataUrl] = useState("");
  const [toast, setToast] = useState("");
  const toastTimer = useRef<number | null>(null);
  const [posterOpen, setPosterOpen] = useState(false);
  const [posterGeneratedSignature, setPosterGeneratedSignature] = useState("");
  const [posterFormat, setPosterFormat] = useState<PosterFormat>("a2");
  const [posterFormatSheetOpen, setPosterFormatSheetOpen] = useState(false);
  const [posterExporting, setPosterExporting] = useState(false);
  const posterRef = useRef<HTMLDivElement | null>(null);
  const [liveStats, setLiveStats] = useState<QrLiveStats>(stats);
  const [activity, setActivity] = useState<OrganizerQrActivity[]>(initialActivity);
  const [liveRefreshing, setLiveRefreshing] = useState(false);

  const foundRate = liveStats.searchCount
    ? Math.min(100, Math.round((liveStats.foundCount / liveStats.searchCount) * 100))
    : 0;

  const publicPath = qr.token ? `/seat/${qr.token}` : "";
  const publicDisplay = qr.token ? `…/seat/${qr.token.slice(0, 8)}…` : "—";

  /*
   * Un afiș este valid doar pentru versiunea curentă a QR-ului.
   * updatedAt intră intenționat în semnătură: orice schimbare de stare
   * (Activ / Draft / Privat / Negenerat) invalidează afișul anterior,
   * chiar dacă utilizatorul revine ulterior la aceeași stare.
   */
  const posterSignature = useMemo(
    () =>
      qr.token
        ? [weddingId, qr.token, qr.state, qr.updatedAt ?? "",coupleName,eventDateLabel,venueName,JSON.stringify(collectionTheme)].join("|")
        : "",
    [weddingId, qr.token, qr.state, qr.updatedAt,coupleName,eventDateLabel,venueName,collectionTheme]
  );

  const posterIsCurrent = Boolean(
    posterSignature && posterGeneratedSignature === posterSignature
  );

  function showToast(message: string) {
    setToast(message);
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(""), 2400);
  }

  useEffect(() => {
    return () => {
      if (toastTimer.current) window.clearTimeout(toastTimer.current);
    };
  }, []);

  useEffect(() => {
    try {
      const stored = window.localStorage.getItem(
        `velora:qr-poster:${weddingId}`
      );
      setPosterGeneratedSignature(stored ?? "");
    } catch {
      setPosterGeneratedSignature("");
    }
  }, [weddingId]);

  useEffect(() => {
    if (!posterOpen) return;

    const oldOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      if (posterFormatSheetOpen) {
        setPosterFormatSheetOpen(false);
        return;
      }
      setPosterOpen(false);
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = oldOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [posterOpen, posterFormatSheetOpen]);

  useEffect(() => {
    setLiveStats(stats);
  }, [
    stats.confirmedGuests,
    stats.seatedGuests,
    stats.unseatedGuests,
    stats.tableCount,
    stats.scans24h,
    stats.searchCount,
    stats.foundCount,
  ]);

  useEffect(() => {
    setActivity(initialActivity);
  }, [initialActivity]);

  useEffect(() => {
    if (!canUseQr) return;

    let cancelled = false;
    let inFlight = false;

    async function refreshLiveSnapshot() {
      if (cancelled || inFlight || document.visibilityState === "hidden") return;

      inFlight = true;
      setLiveRefreshing(true);

      try {
        const response = await fetch(`/api/weddings/${weddingId}/qr`, {
          method: "GET",
          cache: "no-store",
        });
        const result = (await response.json()) as LiveSnapshotResponse;

        if (!response.ok || !result.ok) return;
        if (cancelled) return;

        if (result.qr) setQr(result.qr);
        if (result.stats) setLiveStats(result.stats);
        if (Array.isArray(result.activity)) setActivity(result.activity);
      } catch {
        // Silent by design: the next poll retries automatically.
      } finally {
        inFlight = false;
        if (!cancelled) setLiveRefreshing(false);
      }
    }

    void refreshLiveSnapshot();
    const timer = window.setInterval(() => void refreshLiveSnapshot(), 4000);
    const onVisibility = () => {
      if (document.visibilityState === "visible") void refreshLiveSnapshot();
    };

    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      cancelled = true;
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [canUseQr, weddingId]);

  useEffect(() => {
    let cancelled = false;

    async function makeQr() {
      if (!qr.token || qr.state === "not_generated") {
        setQrDataUrl("");
        return;
      }

      try {
        const absoluteUrl = `${window.location.origin}/seat/${qr.token}`;
        const dataUrl = await QRCode.toDataURL(absoluteUrl, {
          errorCorrectionLevel: "H",
          margin: 2,
          width: 1200,
          color: {
            dark: "#171717",
            light: "#FFFFFF",
          },
        });

        if (!cancelled) setQrDataUrl(dataUrl);
      } catch {
        if (!cancelled) setQrDataUrl("");
      }
    }

    void makeQr();
    return () => {
      cancelled = true;
    };
  }, [qr.token, qr.state]);

  async function mutate(body: Record<string, unknown>) {
    if (!canUseQr) {
      showToast("QR Seating este disponibil pe planul PRO.");
      return null;
    }

    setBusy(true);

    try {
      const response = await fetch(`/api/weddings/${weddingId}/qr`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(body),
      });

      const result = (await response.json()) as MutationResponse;

      if (!response.ok || !result.ok || !result.qr) {
        throw new Error(result.error || "QR Seating nu a putut fi actualizat.");
      }

      setQr(result.qr);
      router.refresh();
      return result.qr;
    } catch (error) {
      showToast(error instanceof Error ? error.message : "A apărut o eroare.");
      return null;
    } finally {
      setBusy(false);
    }
  }

  async function generateQr() {
    if (qrGenerating || busy) return;

    setQrGenerating(true);
    const minimumAnimation = wait(2400);
    const next = await mutate({ action: "generate" });
    await minimumAnimation;
    setQrGenerating(false);

    if (next) showToast("QR generat. Este în Draft până când îl activezi.");
  }

  async function changeState(state: OrganizerQrState) {
    if (state === qr.state) return;

    const next = await mutate({
      action: "set_state",
      state,
    });

    if (next) {
      showToast(`Stare QR: ${STATE_LABELS[next.state]}.`);
    }
  }

  async function changeSetting(
    key: "fuzzy" | "tablemates" | "map" | "mask" | "live",
    value: boolean
  ) {
    if (!canUseQr) {
      showToast("Setările QR sunt disponibile pe planul PRO.");
      return;
    }

    const previous = qr;
    setQr((current) => ({
      ...current,
      settings: {
        ...current.settings,
        [key]: value,
      },
    }));

    const next = await mutate({
      action: "update_settings",
      settings: {
        [key]: value,
      },
    });

    if (!next) setQr(previous);
  }

  async function copyPublicLink() {
    if (!qr.token) {
      showToast("Generează codul QR mai întâi.");
      return;
    }

    const absolute = `${window.location.origin}/seat/${qr.token}`;

    try {
      await navigator.clipboard.writeText(absolute);
      showToast("Linkul public a fost copiat.");
    } catch {
      const textarea = document.createElement("textarea");
      textarea.value = absolute;
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand("copy");
      textarea.remove();
      showToast("Linkul public a fost copiat.");
    }
  }

  function previewPublic() {
    if (!qr.token) {
      showToast("Generează codul QR mai întâi.");
      return;
    }

    if (qr.state !== "active") {
      showToast("Activează QR-ul pentru a testa pagina publică reală.");
      return;
    }

    /*
     * Mobile browsers frequently block window.open(), even from a tap,
     * especially inside installed/PWA-like shells. On mobile we navigate
     * in the current tab; Back returns to the dashboard. Desktop keeps
     * the convenient new-tab behavior from V54.
     */
    const isMobile = window.matchMedia("(max-width: 900px)").matches;

    if (isMobile) {
      window.location.assign(publicPath);
      return;
    }

    const popup = window.open(publicPath, "_blank", "noopener,noreferrer");
    if (!popup) window.location.assign(publicPath);
  }

  async function openPosterGenerator() {
    if (posterPreparing) return;

    if (!qr.token || !qrDataUrl || !posterSignature) {
      showToast("Generează codul QR înainte de afiș.");
      return;
    }

    // Afișul pentru versiunea curentă există deja: doar îl vizualizăm.
    if (posterIsCurrent) {
      setPosterOpen(true);
      return;
    }

    // Prima generare (sau regenerarea după schimbarea QR-ului) păstrează animația V54.
    const signatureAtGeneration = posterSignature;
    setPosterPreparing(true);
    await wait(2400);

    setPosterGeneratedSignature(signatureAtGeneration);
    try {
      window.localStorage.setItem(
        `velora:qr-poster:${weddingId}`,
        signatureAtGeneration
      );
    } catch {
      // Dacă storage-ul este blocat, experiența rămâne funcțională în sesiunea curentă.
    }

    setPosterOpen(true);
    setPosterPreparing(false);
  }

  async function downloadPosterPdf() {
    const poster = posterRef.current;
    if (!poster || posterExporting) return;

    setPosterExporting(true);

    try {
      showToast(`Pregătim PDF-ul ${POSTER_FORMATS[posterFormat].label}…`);

      if (document.fonts?.ready) {
        await document.fonts.ready;
      }

      await document.fonts.ready;
      if(collectionTheme?.cover){const art=new window.Image();art.src=collectionTheme.cover;await art.decode();}
      const [{ default: html2canvas }, { jsPDF }] = await Promise.all([
        import("html2canvas"),
        import("jspdf"),
      ]);

      const format = POSTER_FORMATS[posterFormat];
      const baseWidth = poster.getBoundingClientRect().width || 540;
      const targetPixels = { a4: 2480, a3: 3508, a2: 4300 }[posterFormat];
      const scale = Math.max(2, Math.min(8, targetPixels / baseWidth));

      poster.classList.add("poster-rendering");

      const canvas = await html2canvas(poster, {
        scale,
        useCORS: true,
        allowTaint: false,
        backgroundColor: "#fffdf9",
        logging: false,
        imageTimeout: 12000,
        scrollX: 0,
        scrollY: 0,
        windowWidth: poster.scrollWidth,
        windowHeight: poster.scrollHeight,
        removeContainer: true,
      });

      poster.classList.remove("poster-rendering");

      const pdf = new jsPDF({
        orientation: "portrait",
        unit: "mm",
        format: [format.width, format.height],
        compress: true,
        hotfixes: ["px_scaling"],
      });

      pdf.addImage(
        canvas.toDataURL("image/jpeg", 0.97),
        "JPEG",
        0,
        0,
        format.width,
        format.height,
        undefined,
        "FAST"
      );

      pdf.setProperties({
        title: `VELORA - ${coupleName} - ${format.label}`,
        subject: "Find Your Seat - Afiș pentru locație",
        author: "VELORA",
        creator: "VELORA",
      });

      const safeCouple = coupleName
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/&/g, "-si-")
        .replace(/[^a-zA-Z0-9]+/g, "-")
        .replace(/^-|-$/g, "")
        .toLowerCase();

      pdf.save(`velora-afis-${safeCouple}-${format.label.toLowerCase()}.pdf`);
      showToast(`PDF ${format.label} descărcat.`);
    } catch (error) {
      posterRef.current?.classList.remove("poster-rendering");
      console.error(error);
      showToast("Nu am putut genera PDF-ul. Încearcă din nou.");
    } finally {
      setPosterExporting(false);
    }
  }

  function downloadQr() {
    if (!qrDataUrl) {
      showToast("Generează codul QR mai întâi.");
      return;
    }

    const link = document.createElement("a");
    link.href = qrDataUrl;
    link.download = `velora-qr-seating-${coupleName
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")}.png`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    showToast("Codul QR a fost descărcat.");
  }

  async function regenerateQr() {
    if (qrGenerating || busy) return;

    setQrGenerating(true);
    const minimumAnimation = wait(2400);
    const next = await mutate({ action: "regenerate" });
    await minimumAnimation;
    setQrGenerating(false);

    if (next) showToast("Codul QR a fost regenerat fără să schimbe linkul public.");
  }

  async function exportList() {
    if (!canUseQr) {
      showToast("Exportul QR Seating este disponibil pe planul PRO.");
      return;
    }

    const response = await fetch(`/api/weddings/${weddingId}/qr/export`, {
      method: "GET",
    });

    if (!response.ok) {
      const result = (await response.json().catch(() => null)) as
        | { error?: string }
        | null;
      showToast(result?.error || "Exportul nu a putut fi generat.");
      return;
    }

    const blob = await response.blob();
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "velora-qr-seating-invitati.csv";
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 500);
    showToast("Lista pentru QR Seating a fost exportată.");
  }

  const stateDotClass = `state-dot ${
    qr.state === "not_generated" ? "" : qr.state
  }`;

  const venueLine = [venueName, city].filter(Boolean).join(" · ") || "Locație necompletată";
  const eventMeta = [eventDateLabel, eventTime].filter(Boolean).join(" · ");
  const posterCoupleName = coupleName
    .replace(/\s*&\s*/g, " & ")
    .replace(/\s+/g, " ")
    .trim();
  const posterNameScale =
    posterCoupleName.length > 30
      ? 0.62
      : posterCoupleName.length > 24
        ? 0.72
        : posterCoupleName.length > 19
          ? 0.82
          : posterCoupleName.length > 15
            ? 0.9
            : 1;
  const qrStatusBadge = qr.state === "active" ? "ACTIV" : qr.state === "not_generated" ? "START" : qr.state.toUpperCase();
  const premiumPosterWhatsAppHref = `https://wa.me/40726815316?text=${encodeURIComponent(
    `Bună! Doresc un afiș personalizat premium pentru nunta ${posterCoupleName}. Aș vrea să discutăm despre design, culori și opțiunile de personalizare.`
  )}`;

  const phoneDate = useMemo(() => {
    if (!eventDateRaw) return eventDateLabel.toUpperCase();
    const date = new Date(`${eventDateRaw}T12:00:00`);
    if (Number.isNaN(date.getTime())) return eventDateLabel.toUpperCase();
    return new Intl.DateTimeFormat("ro-RO", {
      day: "numeric",
      month: "long",
      year: "numeric",
    })
      .format(date)
      .toUpperCase();
  }, [eventDateLabel, eventDateRaw]);

  return (
    <div className="v54-qr-root">
      <style dangerouslySetInnerHTML={{ __html: V54_QR_CSS }} />

      <div className="qr-page">
        <section className="hero">
          <div>
            <div className="eyebrow">Find Your Seat · PRO</div>
            <h1>QR Seating</h1>
            <p className="lead">
              Oaspeții scanează codul QR la intrare, își caută numele și află
              imediat masa și locul. Datele vin live din Planul Meselor și nu
              este nevoie de cont sau aplicație.
            </p>
          </div>

          <div className="hero-actions">
            <button className="btn" type="button" onClick={copyPublicLink}>
              <Icon name="copy" /> Copiază link
            </button>
            <button className="btn" type="button" onClick={() => void exportList()}>
              <Icon name="export" /> Exportă lista
            </button>
            <button className="btn primary" type="button" onClick={previewPublic}>
              <Icon name="preview" /> Preview public
            </button>
          </div>
        </section>

        {!canUseQr && (
          <section className="pro-gate">
            <div className="gate-icon">PRO</div>
            <div>
              <b>QR Seating este inclus în VELORA PRO</b>
              <p>
                Poți verifica structura și datele reale ale modulului, însă
                generarea și accesul public rămân blocate până la activarea PRO.
              </p>
            </div>
            <a className="btn primary" href={`/app/weddings/${weddingId}/billing`}>
              Vezi PRO
            </a>
          </section>
        )}

        <section className="stats">
          <div className="stat">
            <span className={`mini ${qr.state === "active" ? "live" : ""}`}>
              {qrStatusBadge}
            </span>
            <b>{liveStats.seatedGuests}</b>
            <span>Invitați cu masă</span>
            <small>Din {liveStats.confirmedGuests} confirmați</small>
          </div>

          <div className="stat">
            <span className="mini">QR</span>
            <b>{liveStats.scans24h}</b>
            <span>Scanări</span>
            <small>În ultimele 24 de ore</small>
          </div>

          <div className="stat">
            <span className="mini live">GĂSIȚI</span>
            <b>{liveStats.foundCount}</b>
            <span>Mese găsite</span>
            <small>{foundRate}% din căutările înregistrate</small>
          </div>

          <div className="stat critical-stat">
            <span className="mini critical">SEATING</span>
            <b>{liveStats.unseatedGuests}</b>
            <span>Invitați nealocați</span>
            <small>Necesită așezare la masă</small>
          </div>
        </section>

        {liveStats.unseatedGuests > 0 && (
          <section className="critical-alert">
            <div className="critical-main">
              <div className="critical-icon">!</div>
              <div className="critical-copy">
                <span>SEATING CRITIC</span>
                <b>
                  {liveStats.unseatedGuests} {liveStats.unseatedGuests === 1 ? "invitat confirmat nu are" : "invitați confirmați nu au"} încă o masă
                </b>
                <p>
                  Acești invitați nu vor primi un rezultat în Find Your Seat până
                  când nu sunt așezați.
                </p>
              </div>
            </div>

            <div className="critical-side">
              <div className="critical-count">
                <strong>{liveStats.unseatedGuests}</strong>
                <span>invitați</span>
              </div>
              <a className="btn" href={`/app/weddings/${weddingId}/seating`}>
                Rezolvă în Planul Meselor
              </a>
            </div>
          </section>
        )}

        <div className="content-grid">
          <div>
            <section className="panel qr-generation-host">
              {qrGenerating ? (
                <div className="v54-generation-overlay" role="status" aria-live="polite">
                  <div className="v54-generation-card">
                    <div className="v54-generation-visual qr">
                      <span className="cell c1" /><span className="cell c2" /><span className="cell c3" />
                      <span className="cell c4" /><span className="cell c5" /><span className="cell c6" />
                      <span className="cell c7" /><span className="cell c8" /><span className="cell c9" />
                      <i />
                    </div>
                    <span className="v54-generation-eyebrow">FIND YOUR SEAT</span>
                    <b>Se generează codul QR…</b>
                    <p>Creăm linkul unic și pregătim accesul pentru invitați.</p>
                    <div className="v54-generation-progress"><span /></div>
                  </div>
                </div>
              ) : null}

              <div className="panel-head">
                <div>
                  <h2>Codul QR al evenimentului</h2>
                  <div className="sub">
                    Generează codul Find Your Seat și controlează starea lui
                    înainte și în timpul evenimentului.
                  </div>
                </div>

                <label className="qr-state-control">
                  <span>STARE QR</span>
                  <select
                    aria-label="Starea codului QR"
                    value={qr.state}
                    disabled={busy || qrGenerating || !canUseQr}
                    onChange={(event) =>
                      void changeState(event.target.value as OrganizerQrState)
                    }
                  >
                    <option value="active">● Activ</option>
                    <option value="draft">● Draft</option>
                    <option value="private">● Privat</option>
                    <option value="not_generated">○ Negenerat</option>
                  </select>
                </label>
              </div>

              {qr.state === "not_generated" ? (
                <div className="qr-empty">
                  <div className="qr-empty-icon">⌗</div>
                  <div className="qr-empty-copy">
                    <span>QR NEGENERAT</span>
                    <h3>Generează codul Find Your Seat</h3>
                    <p>
                      VELORA creează un token public unic al nunții și un cod QR
                      real. După generare, codul pornește în Draft și nu este
                      accesibil invitaților până când îl activezi.
                    </p>
                  </div>
                  <button
                    className="btn primary"
                    type="button"
                    disabled={busy || qrGenerating || !canUseQr}
                    onClick={() => void generateQr()}
                  >
                    {qrGenerating ? "Se generează…" : "+ Generează QR"}
                  </button>
                </div>
              ) : (
                <div className="qr-layout">
                  <div className="qr-frame">
                    <div className="qr-code">
                      {qrDataUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={qrDataUrl} alt="QR Find Your Seat" />
                      ) : (
                        <span>QR</span>
                      )}
                    </div>
                  </div>

                  <div className="qr-meta">
                    <h3>Găsește-ți masa</h3>
                    <p>
                      Linkul public folosește automat cea mai recentă versiune a
                      Planului Meselor. Mutările din Seating sunt reflectate fără
                      regenerarea codului.
                    </p>

                    <div className="public-url">
                      <div className="url-box" title={publicPath}>
                        {publicDisplay}
                      </div>
                      <button
                        className="icon-button"
                        type="button"
                        aria-label="Copiază linkul"
                        onClick={copyPublicLink}
                      >
                        <Icon name="copy" />
                      </button>
                    </div>

                    <div className="qr-action-row">
                      <button className="btn" type="button" onClick={copyPublicLink}>
                        <Icon name="copy" /> Copiază link
                      </button>
                      <button className="btn primary" type="button" onClick={downloadQr}>
                        <Icon name="download" /> Descarcă QR
                      </button>
                      <button
                        className="btn"
                        type="button"
                        disabled={posterPreparing}
                        onClick={() => void openPosterGenerator()}
                      >
                        {posterPreparing ? "Pregătim afișul…" : posterIsCurrent ? "▤ Vizualizează afiș" : "▤ Generează afiș"}
                      </button>
                      <button
                        className="btn"
                        type="button"
                        disabled={busy || qrGenerating || !canUseQr}
                        onClick={() => void regenerateQr()}
                      >
                        <Icon name="refresh" /> {qrGenerating ? "Se generează…" : "Regenerează"}
                      </button>
                    </div>

                    <div className="qr-foot">
                      <div className="mini-info">
                        <span>Ultima actualizare</span>
                        <b>{formatTimestamp(qr.updatedAt)}</b>
                      </div>
                      <div className="mini-info">
                        <span>Acces public</span>
                        <b>{STATE_LABELS[qr.state]}</b>
                      </div>
                    </div>

                    <div className="sync-strip">
                      <span className="sync-dot" />
                      <div>
                        <b>Sincronizat cu Planul Meselor</b>
                        <span>
                          Find Your Seat citește numai invitații care participă și
                          au un seat_assignment valid.
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </section>

            <section className="panel">
              <div className="panel-head">
                <div>
                  <h2>Configurare Find Your Seat</h2>
                  <div className="sub">
                    Controlează informațiile pe care le vede invitatul după ce își
                    găsește masa.
                  </div>
                </div>
                <span className="plan-pill">PRO</span>
              </div>

              <div className="settings-grid">
                <div className="setting-group">
                  <span>CĂUTARE</span>
                  <h3>Căutare după nume</h3>
                  <p>Invitații introduc numele de pe invitație pentru a găsi masa.</p>

                  <div className="fixed-search">
                    <div className="fixed-icon">
                      <Icon name="search" />
                    </div>
                    <div>
                      <b>Nume invitat / familie</b>
                      <span>Ex. Maria Popescu sau Familia Popescu</span>
                    </div>
                    <span className="fixed-badge">Implicit</span>
                  </div>

                  <Toggle
                    title="Căutare tolerantă"
                    description="Acceptă variante apropiate ale numelui."
                    checked={qr.settings.fuzzy}
                    disabled={!canUseQr || busy}
                    onChange={(value) => void changeSetting("fuzzy", value)}
                  />
                </div>

                <div className="setting-group">
                  <span>REZULTAT</span>
                  <h3>Ce afișează VELORA</h3>
                  <p>Păstrează rezultatul simplu sau adaugă informații de orientare.</p>

                  <Toggle
                    title="Colegii de masă"
                    description="Afișează persoanele așezate la aceeași masă."
                    checked={qr.settings.tablemates}
                    disabled={!canUseQr || busy}
                    onChange={(value) => void changeSetting("tablemates", value)}
                  />
                  <Toggle
                    title="Harta sălii"
                    description="Evidențiază masa în planul real al sălii."
                    checked={qr.settings.map}
                    disabled={!canUseQr || busy}
                    onChange={(value) => void changeSetting("map", value)}
                  />
                </div>

                <div className="setting-group">
                  <span>CONFIDENȚIALITATE</span>
                  <h3>Date vizibile public</h3>
                  <p>Pagina publică primește doar informațiile necesare pentru seating.</p>

                  <Toggle
                    title="Ascunde meniul și alergiile"
                    description="Protecție VELORA permanentă pentru datele RSVP."
                    checked
                    locked
                    disabled
                    onChange={() => undefined}
                  />
                  <Toggle
                    title="Maschează numele colegilor"
                    description="Afișează doar prenumele colegilor de masă."
                    checked={qr.settings.mask}
                    disabled={!canUseQr || busy}
                    onChange={(value) => void changeSetting("mask", value)}
                  />
                </div>

                <div className="setting-group">
                  <span>SINCRONIZARE</span>
                  <h3>Legătura cu Planul Meselor</h3>
                  <p>Starea accesului se gestionează din cardul QR de mai sus.</p>

                  <div className="setting-state-row">
                    <div>
                      <span>Stare acces invitați</span>
                      <b>{STATE_LABELS[qr.state]}</b>
                    </div>
                    <span className={stateDotClass} />
                  </div>

                  <Toggle
                    title="Actualizare live"
                    description="Modificările din Planul Meselor apar automat."
                    checked={qr.settings.live}
                    disabled={!canUseQr || busy}
                    onChange={(value) => void changeSetting("live", value)}
                  />
                </div>
              </div>
            </section>

            <section className="panel">
              <div className="panel-head">
                <div>
                  <h2>Materiale pentru locație</h2>
                  <div className="sub">
                    Generează afișul Find Your Seat pentru intrarea în locație sau descarcă QR-ul simplu.
                  </div>
                </div>
              </div>

              <div className="materials">
                <article className="material">
                  <div>
                    <div className="material-icon">⌗</div>
                    <b>Panou la intrare</b>
                    <p>
                      Afiș cu mirii, data, locația și codul QR Find Your Seat.
                    </p>
                  </div>
                  <button
                    className="btn"
                    type="button"
                    disabled={posterPreparing}
                    onClick={() => void openPosterGenerator()}
                  >
                    {posterPreparing ? "Pregătim afișul…" : posterIsCurrent ? "Vizualizează afiș" : "+ Generează afiș"}
                  </button>
                </article>

                <article className="material">
                  <div>
                    <div className="material-icon">◫</div>
                    <b>Card QR simplu</b>
                    <p>Cod QR curat pentru integrarea în propriile materiale.</p>
                  </div>
                  <button className="btn" type="button" onClick={downloadQr}>
                    <Icon name="download" /> Descarcă QR
                  </button>
                </article>
              </div>
            </section>

            <section className="panel">
              <div className="panel-head">
                <div>
                  <h2>Activitate recentă</h2>
                  <div className="sub">
                    Scanări și căutări reale înregistrate de Find Your Seat.
                  </div>
                </div>
              </div>

              <div className="v54-live-activity-head">
                <span className={`v54-live-chip ${liveRefreshing ? "refreshing" : ""}`}>
                  <i /> LIVE
                </span>
                <small>Scanările și rezultatele se actualizează automat.</small>
              </div>

              {activity.length ? (
                <div className="activity">
                  {activity.map((item) => {
                    const copy = activityCopy(item);
                    return (
                      <div className="activity-row" key={item.id}>
                        <div className="activity-icon">{copy.icon}</div>
                        <div className="activity-copy">
                          <b>{copy.title}</b>
                          <span>{copy.description}</span>
                        </div>
                        <div className="activity-time">{formatTimestamp(item.createdAt)}</div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="empty-activity">
                  Activitatea va apărea aici după primele scanări și căutări.
                </div>
              )}
            </section>
          </div>

          <aside className="panel preview-shell">
            <div className="panel-head">
              <div>
                <h2>Experiența invitatului</h2>
                <div className="sub">
                  Previzualizare a paginii deschise după scanarea codului QR.
                </div>
              </div>
              <button className="btn icon-only" type="button" onClick={previewPublic} aria-label="Deschide preview public">
                ↗
              </button>
            </div>

            <div className="phone">
              <div className="phone-screen">
                <div className="phone-notch" />
                <div className="phone-event" style={collectionTheme?{background:collectionTheme.paper,color:collectionTheme.ink,borderBottom:`2px solid ${collectionTheme.accent}`}:undefined}>
                  <div className="tiny">{phoneDate}</div>
                  <b>{coupleName}</b>
                  <span>{venueLine}</span>
                </div>
                <div className="phone-body">
                  <h3>Găsește-ți masa</h3>
                  <p>Caută numele de pe invitație.</p>
                  <div className="phone-search">
                    <Icon name="search" />
                    <div>Ex. Maria Popescu</div>
                  </div>
                  <div className="phone-result-demo">
                    <b>Rezultat live din Seating</b>
                    <span>
                      {liveStats.seatedGuests} invitați pot primi în acest moment o masă
                      și un loc.
                    </span>
                  </div>
                  <div className="phone-note">
                    Informațiile despre meniu, alergii, email, telefon și notele RSVP
                    nu sunt afișate public.
                  </div>
                </div>
              </div>
            </div>

            <button
              className="btn primary mobile-public-preview"
              type="button"
              onClick={previewPublic}
            >
              <Icon name="preview" /> Deschide experiența publică
            </button>
          </aside>
        </div>
      </div>

      {posterPreparing && typeof document !== "undefined"
        ? createPortal(
            <div className="v54-prep-overlay" role="status" aria-live="polite">
              <div className="v54-prep-card">
                <div className="v54-generation-visual poster">
                  <span className="poster-sheet"><i /><b>V</b><em /></span>
                  <span className="poster-qr-mini" />
                </div>
                <span className="v54-generation-eyebrow">MATERIAL PENTRU LOCAȚIE</span>
                <b>Pregătim afișul…</b>
                <p>Aplicăm datele evenimentului și codul QR în compoziția VELORA.</p>
                <div className="v54-generation-progress"><span /></div>
              </div>
            </div>,
            document.body
          )
        : null}

      {posterOpen && typeof document !== "undefined"
        ? createPortal(
            <div
              className="v54-poster-overlay"
              role="dialog"
              aria-modal="true"
              aria-label="Generator afiș Find Your Seat"
              onMouseDown={(event) => {
                if (event.target === event.currentTarget) {
                  setPosterFormatSheetOpen(false);
                  setPosterOpen(false);
                }
              }}
            >
              <style dangerouslySetInnerHTML={{ __html: V54_QR_CSS }} />
              <div className="v54-poster-shell">
                <div className="v54-poster-topbar">
                  <div>
                    <div className="eyebrow">Material pentru locație</div>
                    <h3>Generează afișul de intrare</h3>
                    <p>{collectionTheme?`Afiș sincronizat cu invitația ${collectionTheme.label} din draft.`:"Datele sunt preluate automat din evenimentul activ."}</p>
                  </div>
                  <button
                    className="v54-poster-close"
                    type="button"
                    aria-label="Închide"
                    onClick={() => {
                      setPosterFormatSheetOpen(false);
                      setPosterOpen(false);
                    }}
                  >
                    ×
                  </button>
                </div>

                <div className="v54-poster-layout">
                  <aside className="v54-poster-controls">
                    <section className="v54-poster-control-card">
                      <span className="v54-poster-control-label">DATE EVENIMENT</span>
                      <div className="v54-poster-data-row"><span>Mirii</span><b>{coupleName}</b></div>
                      <div className="v54-poster-data-row"><span>Data</span><b>{eventDateLabel}</b></div>
                      <div className="v54-poster-data-row"><span>Locația</span><b>{venueLine}</b></div>
                      <div className="v54-poster-data-row"><span>QR</span><b>Find Your Seat</b></div>
                    </section>

                    <section className="v54-poster-control-card">
                      <span className="v54-poster-control-label">FORMAT PRINT</span>
                      <h4>Alege dimensiunea</h4>
                      <p>Afișul păstrează aceeași compoziție și este exportat la dimensiunea exactă selectată.</p>

                      <div className="v54-poster-format-grid">
                        {(Object.keys(POSTER_FORMATS) as PosterFormat[]).map((key) => {
                          const format = POSTER_FORMATS[key];
                          return (
                            <button
                              key={key}
                              type="button"
                              className={`v54-poster-format ${posterFormat === key ? "active" : ""}`}
                              onClick={() => setPosterFormat(key)}
                            >
                              <b>{format.label}</b>
                              <span>{format.width} × {format.height} mm</span>
                              {format.recommended ? <small>Recomandat</small> : null}
                            </button>
                          );
                        })}
                      </div>
                    </section>

                    <section className="v54-poster-control-card v54-poster-custom-card">
                      <span className="v54-poster-custom-kicker">DESIGN LA COMANDĂ</span>
                      <div className="v54-poster-custom-head">
                        <div>
                          <h4>Vrei un afiș creat special pentru nunta voastră?</h4>
                          <p>Realizăm la cerere un design premium după stilul, culorile și preferințele voastre.</p>
                        </div>
                        <span className="v54-poster-custom-price">de la 150 lei</span>
                      </div>
                      <a
                        className="v54-poster-custom-whatsapp"
                        href={premiumPosterWhatsAppHref}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <span className="v54-poster-whatsapp-mark" aria-hidden="true">
                          <Icon name="whatsapp" />
                        </span>
                        <span>Contactează-ne pe WhatsApp</span>
                        <span className="v54-poster-custom-arrow" aria-hidden="true">↗</span>
                      </a>
                      <small className="v54-poster-custom-note">Serviciu opțional · oferta finală depinde de complexitatea designului.</small>
                    </section>

                    <section className="v54-poster-control-card v54-poster-export-card">
                      <div className="v54-poster-export-line">
                        <span>Format selectat</span>
                        <b>{POSTER_FORMATS[posterFormat].label} · {POSTER_FORMATS[posterFormat].width} × {POSTER_FORMATS[posterFormat].height} mm</b>
                      </div>
                      <div className="v54-poster-export-line"><span>Fișier</span><b>PDF · dimensiune exactă</b></div>
                      <div className="v54-poster-export-line"><span>QR</span><b>Rezoluție mare</b></div>

                      <button
                        className="v54-poster-download"
                        type="button"
                        disabled={posterExporting}
                        onClick={() => void downloadPosterPdf()}
                      >
                        {posterExporting ? "Pregătim PDF…" : "↓ Descarcă PDF pentru print"}
                      </button>
                    </section>
                  </aside>

                  <main className="v54-poster-preview-stage">
                    <div className="v54-poster-preview-label">
                      <span>PREVIZUALIZARE</span>
                      <b>{POSTER_FORMATS[posterFormat].label}</b>
                    </div>

                    <div className="v54-entrance-poster" ref={posterRef} data-collection={collectionTheme?.key} style={collectionTheme?{"--poster-paper":collectionTheme.paper,"--poster-ink":collectionTheme.ink,"--poster-accent":collectionTheme.accent,"--poster-font":`"${collectionTheme.displayFont}",Georgia,serif`,background:collectionTheme.cover?`linear-gradient(${collectionTheme.paper}df,${collectionTheme.paper}ee),url("${collectionTheme.cover}") center / cover`:collectionTheme.paper,color:collectionTheme.ink} as CSSProperties:undefined}>
                      <div className="v54-poster-border v54-poster-border-outer" />
                      <div className="v54-poster-border v54-poster-border-inner" />

                      <div className="v54-poster-glow v54-glow-one" />
                      <div className="v54-poster-glow v54-glow-two" />

                      <div className="v54-poster-floral v54-floral-top-right">
                        <span>❦</span><i /><i /><i />
                      </div>
                      <div className="v54-poster-floral v54-floral-bottom-left">
                        <span>❦</span><i /><i /><i />
                      </div>

                      <div className="v54-poster-ornament v54-poster-ornament-top">✦ ─── ◇ ─── ✦</div>

                      <div
                        className="v54-poster-names v54-poster-names-unified"
                        style={
                          { "--poster-name-scale": posterNameScale } as CSSProperties
                        }
                      >
                        <span className="v54-poster-couple-name">
                          {posterCoupleName}
                        </span>
                      </div>

                      <div className="v54-poster-date-location">
                        <span>{phoneDate}</span>
                        <i />
                        <span>{(city || "").toUpperCase()}</span>
                      </div>

                      <div className="v54-poster-qr-frame v54-poster-qr-animated">
                        <div className="v54-poster-qr-inner">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={qrDataUrl} alt="QR Find Your Seat" />
                          <span className="v54-poster-qr-scan" aria-hidden="true" />
                          <span className="v54-poster-qr-corner tl" aria-hidden="true" />
                          <span className="v54-poster-qr-corner tr" aria-hidden="true" />
                          <span className="v54-poster-qr-corner bl" aria-hidden="true" />
                          <span className="v54-poster-qr-corner br" aria-hidden="true" />
                        </div>
                      </div>

                      <div className="v54-poster-instruction">
                        <b>Găsește-ți masa</b>
                        <p>Scanează codul QR și află imediat masa ta.</p>
                      </div>

                      <div className="v54-poster-venue">{venueName || city || "VELORA"}</div>

                      <div className="v54-poster-brand-mark">
                        <span className="v54-poster-v">V</span>
                        <b>VELORA</b>
                      </div>

                      <div className="v54-poster-ornament v54-poster-ornament-bottom">✦ ───── ✦</div>
                    </div>
                  </main>
                </div>

                <div className="v54-poster-mobile-export">
                  <button
                    type="button"
                    className="v54-poster-mobile-format"
                    onClick={() => setPosterFormatSheetOpen(true)}
                    aria-label="Alege formatul"
                  >
                    <span>Format</span>
                    <b>{POSTER_FORMATS[posterFormat].label}</b>
                  </button>

                  <button
                    type="button"
                    className="v54-poster-mobile-download"
                    disabled={posterExporting}
                    onClick={() => void downloadPosterPdf()}
                  >
                    <span>↓</span>
                    <div>
                      <b>{posterExporting ? "Pregătim PDF…" : "Descarcă PDF"}</b>
                      <small>{POSTER_FORMATS[posterFormat].label} · {POSTER_FORMATS[posterFormat].width} × {POSTER_FORMATS[posterFormat].height} mm</small>
                    </div>
                  </button>
                </div>

                {posterFormatSheetOpen ? (
                  <div
                    className="v54-poster-mobile-format-sheet show"
                    onMouseDown={(event) => {
                      if (event.target === event.currentTarget) setPosterFormatSheetOpen(false);
                    }}
                  >
                    <div className="v54-poster-mobile-format-card">
                      <div className="v54-poster-mobile-format-head">
                        <div>
                          <span>FORMAT PRINT</span>
                          <h4>Alege dimensiunea afișului</h4>
                        </div>
                        <button type="button" onClick={() => setPosterFormatSheetOpen(false)} aria-label="Închide">×</button>
                      </div>

                      {(Object.keys(POSTER_FORMATS) as PosterFormat[]).map((key) => {
                        const format = POSTER_FORMATS[key];
                        return (
                          <button
                            key={key}
                            type="button"
                            className={posterFormat === key ? "selected" : ""}
                            onClick={() => {
                              setPosterFormat(key);
                              setPosterFormatSheetOpen(false);
                            }}
                          >
                            <div><b>{format.label}</b><span>{format.width} × {format.height} mm</span></div>
                            {format.recommended ? <em>Recomandat</em> : <i />}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ) : null}
              </div>
            </div>,
            document.body
          )
        : null}

      <div className={`toast ${toast ? "show" : ""}`}>{toast}</div>
    </div>
  );
}

function Toggle({
  title,
  description,
  checked,
  disabled,
  locked = false,
  onChange,
}: {
  title: string;
  description: string;
  checked: boolean;
  disabled?: boolean;
  locked?: boolean;
  onChange: (value: boolean) => void;
}) {
  return (
    <div className="toggle-row">
      <div className="toggle-copy">
        <b>{title}</b>
        <span>{description}</span>
      </div>
      <button
        type="button"
        aria-pressed={checked}
        aria-label={title}
        disabled={disabled}
        className={`switch ${checked ? "on" : ""} ${locked ? "locked" : ""}`}
        onClick={() => onChange(!checked)}
      />
    </div>
  );
}
