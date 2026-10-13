"use client";

import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import QRCode from "qrcode";

import { GUESTBOOK_V54_STYLES } from "@/components/weddings/GuestbookV54Styles";
import {
  createGuestbookTheme,
  GuestbookCoverContent,
  GuestbookDecor,
  GuestbookThemeSurface,
  guestbookThemeVars,
  type GuestbookHeroStyle,
} from "@/components/weddings/GuestbookThemeV54";

export type GuestbookEntryStatus = "pending" | "approved" | "rejected";
export type GuestbookLifecycle = "before" | "live" | "after" | "scheduled";

export type GuestbookEntry = {
  id: string;
  authorName: string;
  message: string;
  status: GuestbookEntryStatus;
  favorite: boolean;
  mediaAssetId: string | null;
  mediaIds: string[];
  createdAt: string;
  moderatedAt: string | null;
};

export type GuestbookOrganizerSettings = {
  exists: boolean;
  enabled: boolean;
  moderationEnabled: boolean;
  lifecycle: GuestbookLifecycle;
  opensAt: string | null;
  closesAt: string | null;
  updatedAt: string | null;
};

type Props = {
  weddingId: string;
  slug: string;
  coupleName: string;
  eventDateLabel: string;
  eventDateRaw: string | null;
  eventTime: string | null;
  city: string | null;
  venueName: string | null;
  currentPlan: "free" | "premium" | "pro";
  canUseGuestbook: boolean;
  templateKey: string;
  templateVariant: string;
  templateStyle: Record<string, unknown>;
  invitationPublished: boolean;
  themeSource: "published" | "draft" | "fallback";
  heroImage: string | null;
  heroStyle: GuestbookHeroStyle;
  initialSettings: GuestbookOrganizerSettings;
  initialEntries: GuestbookEntry[];
};

type Filter = "all" | "pending" | "approved" | "favorite";
type QrFormat = "a5" | "a4";


const QR_FORMATS: Record<QrFormat, { label: string; width: number; height: number; recommended?: boolean }> = {
  a5: { label: "A5", width: 148, height: 210, recommended: true },
  a4: { label: "A4", width: 210, height: 297 },
};

type GuestbookIconName =
  | "copy" | "download" | "preview" | "export" | "qr" | "book"
  | "check" | "review" | "favorite" | "hide" | "restore" | "close"
  | "arrow-left" | "arrow-right" | "photo" | "calendar" | "power" | "lock" | "whatsapp";

function Icon({ name, size = 17 }: { name: GuestbookIconName; size?: number }) {
  const common = {
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.9,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true,
  };

  if (name === "copy") return <svg {...common}><rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>;
  if (name === "download") return <svg {...common}><path d="M12 3v12"/><path d="m7 10 5 5 5-5"/><path d="M5 21h14"/></svg>;
  if (name === "preview") return <svg {...common}><path d="M2.5 12s3.5-6 9.5-6 9.5 6 9.5 6-3.5 6-9.5 6-9.5-6-9.5-6Z"/><circle cx="12" cy="12" r="2.5"/></svg>;
  if (name === "export") return <svg {...common}><path d="M12 3v11"/><path d="m8 7 4-4 4 4"/><path d="M5 13v7h14v-7"/></svg>;
  if (name === "qr") return <svg {...common}><rect x="3" y="3" width="6" height="6" rx="1"/><rect x="15" y="3" width="6" height="6" rx="1"/><rect x="3" y="15" width="6" height="6" rx="1"/><path d="M15 15h2v2h-2zM19 15h2v2h-2zM15 19h2v2h-2zM19 19h2v2h-2z"/></svg>;
  if (name === "book") return <svg {...common}><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V4H6.5A2.5 2.5 0 0 0 4 6.5v13Z"/><path d="M4 19.5A2.5 2.5 0 0 0 6.5 22H20"/></svg>;
  if (name === "check") return <svg {...common}><path d="m5 12 4 4L19 6"/></svg>;
  if (name === "review") return <svg {...common}><circle cx="12" cy="12" r="8"/><path d="M12 8v4l2.5 2.5"/></svg>;
  if (name === "favorite") return <svg {...common}><path d="m12 3 2.7 5.47 6.03.88-4.36 4.25 1.03 6-5.4-2.84L6.6 19.6l1.03-6-4.36-4.25 6.03-.88L12 3Z"/></svg>;
  if (name === "hide") return <svg {...common}><path d="M3 3l18 18"/><path d="M10.6 10.6a2 2 0 0 0 2.8 2.8"/><path d="M9.9 4.2A10.6 10.6 0 0 1 12 4c6 0 9.5 6 9.5 6a16 16 0 0 1-2.1 2.9"/><path d="M6.6 6.6C4.1 8.2 2.5 12 2.5 12S6 18 12 18a10 10 0 0 0 4.1-.9"/></svg>;
  if (name === "restore") return <svg {...common}><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/></svg>;
  if (name === "close") return <svg {...common}><path d="M6 6l12 12M18 6 6 18"/></svg>;
  if (name === "arrow-left") return <svg {...common}><path d="m15 18-6-6 6-6"/><path d="M9 12h10"/></svg>;
  if (name === "arrow-right") return <svg {...common}><path d="m9 18 6-6-6-6"/><path d="M5 12h10"/></svg>;
  if (name === "photo") return <svg {...common}><rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="8.5" cy="9" r="1.5"/><path d="m21 15-5-5L5 20"/></svg>;
  if (name === "calendar") return <svg {...common}><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/></svg>;
  if (name === "power") return <svg {...common}><path d="M12 2v10"/><path d="M18.4 6.6a8 8 0 1 1-12.8 0"/></svg>;
  if (name === "whatsapp") return (
    <svg {...common} viewBox="0 0 24 24">
      <path d="M20.52 3.48A11.86 11.86 0 0 0 12.07 0C5.54 0 .23 5.31.23 11.84c0 2.09.55 4.13 1.58 5.92L0 24l6.45-1.69a11.8 11.8 0 0 0 5.62 1.43h.01c6.53 0 11.84-5.31 11.84-11.84 0-3.16-1.23-6.13-3.4-8.42Z" fill="currentColor" stroke="none" />
      <path d="M9.06 6.61c-.22-.49-.45-.5-.66-.51h-.56c-.19 0-.5.07-.76.35-.26.28-1 1-1 2.43s1.03 2.81 1.17 3c.14.19 2.02 3.23 5 4.39 2.48.96 2.99.77 3.53.72.54-.05 1.74-.71 1.98-1.39.24-.68.24-1.26.17-1.39-.07-.12-.26-.19-.54-.33-.28-.14-1.65-.82-1.9-.91-.26-.09-.45-.14-.64.14-.19.28-.73.91-.9 1.1-.17.19-.33.21-.61.07-.28-.14-1.18-.43-2.25-1.37-.83-.74-1.39-1.64-1.55-1.92-.16-.28-.02-.43.12-.57.13-.13.28-.33.42-.49.14-.17.19-.28.28-.47.09-.19.05-.35-.02-.49-.07-.14-.64-1.64-.89-2.18Z" fill="#ffffff" stroke="none" />
    </svg>
  );
  return <svg {...common}><rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/></svg>;
}

function toLocalInput(value: string | null) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  const local = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 16);
}

function initials(name: string) {
  return name.split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part.charAt(0).toUpperCase()).join("") || "V";
}

function formatTime(value: string) {
  return new Intl.DateTimeFormat("ro-RO", { hour: "2-digit", minute: "2-digit" }).format(new Date(value));
}

function computeLifecycle(settings: GuestbookOrganizerSettings): "before" | "live" | "after" {
  if (settings.lifecycle !== "scheduled") return settings.lifecycle;
  const now = Date.now();
  const opens = settings.opensAt ? new Date(settings.opensAt).getTime() : NaN;
  const closes = settings.closesAt ? new Date(settings.closesAt).getTime() : NaN;
  if (Number.isFinite(opens) && now < opens) return "before";
  if (Number.isFinite(closes) && now >= closes) return "after";
  return "live";
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

function normalizeSettings(value: unknown): GuestbookOrganizerSettings {
  const row = isRecord(value) ? value : {};
  const rawSettings = isRecord(row.settings) ? row.settings : {};
  const rawLifecycle = String(rawSettings.lifecycle_state || "before");
  const lifecycle: GuestbookLifecycle = ["live", "after", "scheduled"].includes(rawLifecycle) ? (rawLifecycle as GuestbookLifecycle) : "before";
  return {
    exists: Boolean(Object.keys(row).length),
    enabled: Boolean(row.is_enabled),
    moderationEnabled: row.moderation_enabled !== false,
    lifecycle,
    opensAt: typeof rawSettings.opens_at === "string" ? rawSettings.opens_at : null,
    closesAt: typeof rawSettings.closes_at === "string" ? rawSettings.closes_at : null,
    updatedAt: typeof row.updated_at === "string" ? row.updated_at : null,
  };
}

function normalizeEntries(value: unknown): GuestbookEntry[] {
  if (!Array.isArray(value)) return [];
  return value.filter(isRecord).map((row) => ({
    id: String(row.id || ""),
    authorName: String(row.author_name || "Invitat"),
    message: String(row.message || ""),
    status: (["pending", "approved", "rejected"].includes(String(row.status)) ? String(row.status) : "pending") as GuestbookEntryStatus,
    favorite: Boolean(row.favorite),
    mediaAssetId: typeof row.media_asset_id === "string" ? row.media_asset_id : null,
    mediaIds: Array.isArray(row.media_ids) ? row.media_ids.map(String) : [],
    createdAt: String(row.created_at || new Date().toISOString()),
    moderatedAt: typeof row.moderated_at === "string" ? row.moderated_at : null,
  }));
}

function safeFilePart(value: string) {
  return value.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/&/g, "-si-").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

function mmToPx(mm: number, dpi = 96) {
  return Math.round((mm / 25.4) * dpi);
}

export default function GuestbookShell(props: Props) {
  const [settings, setSettings] = useState(props.initialSettings);
  const [entries, setEntries] = useState(props.initialEntries);
  const [filter, setFilter] = useState<Filter>("all");
  const [busy, setBusy] = useState("");
  const [toast, setToast] = useState("");
  const [opensInput, setOpensInput] = useState(toLocalInput(props.initialSettings.opensAt));
  const [closesInput, setClosesInput] = useState(toLocalInput(props.initialSettings.closesAt));
  const [qrDataUrl, setQrDataUrl] = useState("");
  const [viewerOpen, setViewerOpen] = useState(false);
  const [bookIndex, setBookIndex] = useState(0);
  const [bookMobile, setBookMobile] = useState(false);
  const [bookDirection, setBookDirection] = useState<"forward" | "back" | "">("");
  const [lightbox, setLightbox] = useState<string | null>(null);
  const [qrGeneratorOpen, setQrGeneratorOpen] = useState(false);
  const [qrFormat, setQrFormat] = useState<QrFormat>("a5");
  const [generating, setGenerating] = useState(false);
  const [generatedPdfSignature, setGeneratedPdfSignature] = useState("");
  const [pdfExporting, setPdfExporting] = useState(false);
  const printCardRef = useRef<HTMLDivElement | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const refreshingRef = useRef(false);

  const theme = useMemo(
    () => createGuestbookTheme(props.templateKey, props.templateVariant, props.templateStyle, props.heroImage, props.heroStyle),
    [props.templateKey, props.templateVariant, props.templateStyle, props.heroImage, props.heroStyle]
  );
  const themeVars = useMemo(() => guestbookThemeVars(theme), [theme]);
  const publicPath = `/e/${encodeURIComponent(props.slug)}/guestbook`;
  const effectiveLifecycle = computeLifecycle(settings);
  const dateCity = `${props.eventDateLabel.toUpperCase()}${props.city ? ` · ${props.city.toUpperCase()}` : ""}`;
  const premiumGuestbookWhatsAppHref = `https://wa.me/40726815316?text=${encodeURIComponent(
    `Bună! Doresc un material Guestbook personalizat premium pentru nunta ${props.coupleName}. Aș vrea să discutăm despre design, culori și opțiunile de personalizare.`
  )}`;

  const guestbookPosterCoupleName = props.coupleName.trim() || "Mirii";
  const guestbookPosterNameScale = guestbookPosterCoupleName.length > 34
    ? 0.66
    : guestbookPosterCoupleName.length > 28
      ? 0.74
      : guestbookPosterCoupleName.length > 22
        ? 0.84
        : guestbookPosterCoupleName.length > 17
          ? 0.92
          : 1;

  const guestbookPdfSignature = useMemo(
    () => [
      props.weddingId,
      publicPath,
      props.coupleName,
      props.eventDateLabel,
      props.city ?? "",
      props.venueName ?? "",
      theme.themeId,
      theme.variant ?? "default",
      theme.templateKey,
      props.heroImage ?? "",
    ].join("|"),
    [
      props.weddingId,
      publicPath,
      props.coupleName,
      props.eventDateLabel,
      props.city,
      props.venueName,
      theme.themeId,
      theme.variant,
      theme.templateKey,
      props.heroImage,
    ]
  );

  const guestbookPdfIsCurrent = Boolean(
    guestbookPdfSignature && generatedPdfSignature === guestbookPdfSignature
  );
  const activePdfFormat = QR_FORMATS[qrFormat];
  const previewPageSize = useMemo(() => {
    const previewDpi = 52;
    return {
      width: mmToPx(activePdfFormat.width, previewDpi),
      height: mmToPx(activePdfFormat.height, previewDpi),
    };
  }, [activePdfFormat.height, activePdfFormat.width]);


  const counts = useMemo(() => {
    const all = entries.length;
    const approved = entries.filter((entry) => entry.status === "approved").length;
    const pending = entries.filter((entry) => entry.status === "pending").length;
    const media = entries.reduce((sum, entry) => sum + entry.mediaIds.length + (entry.mediaAssetId ? 1 : 0), 0);
    const favorite = entries.filter((entry) => entry.favorite).length;
    return { all, approved, pending, media, favorite };
  }, [entries]);

  const visibleEntries = useMemo(() => {
    if (filter === "favorite") return entries.filter((entry) => entry.favorite);
    if (filter === "all") return entries;
    return entries.filter((entry) => entry.status === filter);
  }, [entries, filter]);

  const approvedEntries = useMemo(() => entries.filter((entry) => entry.status === "approved"), [entries]);
  const bookItems = useMemo(() => [{ type: "cover" as const }, ...approvedEntries.map((entry) => ({ type: "message" as const, entry }))], [approvedEntries]);

  const lifecycleChip = effectiveLifecycle === "live"
    ? { cls: "ok", text: "● Activ" }
    : effectiveLifecycle === "after"
      ? { cls: "off", text: "● Închis" }
      : settings.lifecycle === "scheduled"
        ? { cls: "wait", text: "● Programat" }
        : { cls: "wait", text: "● Pregătit" };

  function notify(message: string) {
    setToast(message);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(""), 2400);
  }

  useEffect(() => {
    try {
      const stored = window.localStorage.getItem(`velora:guestbook-pdf:${props.weddingId}`);
      setGeneratedPdfSignature(stored ?? "");
    } catch {
      setGeneratedPdfSignature("");
    }
  }, [props.weddingId]);

  async function request(action: Record<string, unknown>, successMessage: string, silent = false) {
    if (!silent) setBusy(String(action.action || "working"));
    try {
      const response = await fetch(`/api/weddings/${props.weddingId}/guestbook`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(action),
      });
      const result = await response.json();
      if (!response.ok || !result.ok) throw new Error(result.error || "Guestbook-ul nu a putut fi actualizat.");
      setSettings(normalizeSettings(result.settings));
      setEntries(normalizeEntries(result.entries));
      if (!silent) notify(successMessage);
      return true;
    } catch (error) {
      if (!silent) notify(error instanceof Error ? error.message : "A apărut o eroare.");
      return false;
    } finally {
      if (!silent) setBusy("");
    }
  }

  async function refreshState() {
    if (refreshingRef.current) return;
    refreshingRef.current = true;
    try {
      const response = await fetch(`/api/weddings/${props.weddingId}/guestbook`, { cache: "no-store" });
      const result = await response.json();
      if (!response.ok || !result.ok) return;
      setSettings(normalizeSettings(result.settings));
      setEntries(normalizeEntries(result.entries));
    } catch {
      // Sync-ul automat este best-effort; acțiunile manuale afișează erorile.
    } finally {
      refreshingRef.current = false;
    }
  }

  useEffect(() => {
    if (!props.canUseGuestbook || settings.exists) return;
    request({ action: "initialize" }, "Guestbook-ul a fost pregătit.");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [props.canUseGuestbook]);

  useEffect(() => {
    const modalOpen = viewerOpen || qrGeneratorOpen || Boolean(lightbox);

    const syncIfUseful = () => {
      if (!busy && !modalOpen && !document.hidden) refreshState();
    };

    const timer = window.setInterval(syncIfUseful, 5000);
    const onVisibility = () => {
      if (!document.hidden) syncIfUseful();
    };
    window.addEventListener("focus", syncIfUseful);
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      window.clearInterval(timer);
      window.removeEventListener("focus", syncIfUseful);
      document.removeEventListener("visibilitychange", onVisibility);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [busy, props.weddingId, viewerOpen, qrGeneratorOpen, lightbox]);

  useEffect(() => {
    return () => {
      if (toastTimer.current) clearTimeout(toastTimer.current);
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    async function buildQr() {
      if (typeof window === "undefined") return;
      try {
        const url = `${window.location.origin}${publicPath}`;
        const dataUrl = await QRCode.toDataURL(url, { errorCorrectionLevel: "H", margin: 2, width: 1100, color: { dark: "#171717", light: "#FFFFFF" } });
        if (!cancelled) setQrDataUrl(dataUrl);
      } catch {
        if (!cancelled) setQrDataUrl("");
      }
    }
    buildQr();
    return () => { cancelled = true; };
  }, [publicPath]);

  useEffect(() => {
    function syncMobile() { setBookMobile(window.matchMedia("(max-width:760px)").matches); }
    syncMobile();
    window.addEventListener("resize", syncMobile);
    return () => window.removeEventListener("resize", syncMobile);
  }, []);

  useEffect(() => {
    const anyModal = viewerOpen || qrGeneratorOpen || Boolean(lightbox);
    if (!anyModal) return;

    const oldOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      event.preventDefault();
      if (lightbox) {
        setLightbox(null);
        return;
      }
      if (qrGeneratorOpen) {
        setQrGeneratorOpen(false);
        return;
      }
      if (viewerOpen) setViewerOpen(false);
    };

    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = oldOverflow;
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [viewerOpen, qrGeneratorOpen, lightbox]);

  async function copyPublicLink() {
    if (typeof window === "undefined") return;
    const url = `${window.location.origin}${publicPath}`;
    try { await navigator.clipboard.writeText(url); notify("Linkul Guestbook a fost copiat."); }
    catch { notify(url); }
  }

  function openPublic() {
    if (typeof window === "undefined") return;
    window.location.href = publicPath;
  }

  async function setLifecycle(state: "before" | "live" | "after") {
    if (!props.canUseGuestbook) return;
    await request({ action: "lifecycle", state }, state === "live" ? "Guestbook-ul este activ." : state === "after" ? "Guestbook-ul este închis." : "Guestbook-ul este pregătit.");
  }

  async function saveSchedule() {
    if (!opensInput || !closesInput) {
      notify("Completează data de deschidere și închidere.");
      return;
    }

    const opensDate = new Date(opensInput);
    const closesDate = new Date(closesInput);
    if (Number.isNaN(opensDate.getTime()) || Number.isNaN(closesDate.getTime())) {
      notify("Verifică datele programării.");
      return;
    }
    if (closesDate.getTime() <= opensDate.getTime()) {
      notify("Guestbook-ul trebuie să se închidă după momentul deschiderii.");
      return;
    }

    const opensAt = opensDate.toISOString();
    const closesAt = closesDate.toISOString();
    const ok = await request({ action: "schedule", opensAt, closesAt }, "Programarea Guestbook-ului a fost salvată.");
    if (ok) {
      setOpensInput(toLocalInput(opensAt));
      setClosesInput(toLocalInput(closesAt));
    }
  }

  async function setModeration(mode: "direct" | "review") {
    await request({ action: "moderation", mode }, mode === "direct" ? "Mesajele noi se publică direct." : "Moderarea înainte de publicare este activă.");
  }

  async function moderate(entryId: string, status: "approved" | "rejected") {
    await request({ action: "moderate", entryId, status }, status === "approved" ? "Mesaj aprobat." : "Mesaj ascuns.");
  }

  async function favorite(entry: GuestbookEntry) {
    await request({ action: "favorite", entryId: entry.id, favorite: !entry.favorite }, !entry.favorite ? "Mesaj adăugat la favorite." : "Mesaj scos din favorite.");
  }

  function exportCsv() {
    const rows = [["Nume", "Mesaj", "Status", "Favorit", "Fotografii", "Data"], ...entries.map((entry) => [entry.authorName, entry.message, entry.status, entry.favorite ? "Da" : "Nu", String(entry.mediaIds.length), entry.createdAt])];
    const csv = rows.map((row) => row.map((cell) => `"${String(cell).replaceAll('"', '""')}"`).join(",")).join("\n");
    const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `velora-guestbook-${props.slug}.csv`;
    document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(url);
    notify("Exportul Guestbook a fost pregătit.");
  }

  function mediaUrl(id: string) {
    return `/api/weddings/${props.weddingId}/guestbook/media/${id}`;
  }

  function openViewer() {
    setBookIndex(0);
    setBookDirection("");
    setViewerOpen(true);
  }

  function turnBook(direction: "forward" | "back") {
    const step = bookMobile ? 1 : 2;
    const last = Math.max(0, bookItems.length - 1);
    const next = direction === "forward" ? Math.min(last, bookIndex + step) : Math.max(0, bookIndex - step);
    if (next === bookIndex) return;
    setBookDirection(direction);
    setBookIndex(next);
    window.setTimeout(() => setBookDirection(""), 700);
  }

  function renderBookItem(index: number) {
    const item = bookItems[index];
    if (!item) return <div className="gb-book-empty"><div><span><Icon name="book" size={24} /></span><b>Pagina următoare</b><p>Alte amintiri vor apărea aici pe măsură ce invitații scriu.</p></div></div>;
    if (item.type === "cover") {
      return (
        <GuestbookThemeSurface theme={theme} className="gb-book-cover book-cover-full">
          <GuestbookDecor />
          <GuestbookCoverContent coupleName={props.coupleName} dateCity={dateCity} />
        </GuestbookThemeSurface>
      );
    }
    const entry = item.entry;
    return <div className="gb-book-message"><div className="kicker">AMINTIRE</div><h4>{entry.authorName}</h4><div className="gb-book-meta">Guestbook · {formatTime(entry.createdAt)}</div><div className="gb-book-quote">{entry.message}</div>{entry.mediaIds.length > 0 && <div className={`gb-book-photos ${entry.mediaIds.length === 1 ? "one" : ""}`}>{entry.mediaIds.slice(0,4).map((id) => <img key={id} src={mediaUrl(id)} alt="Amintire Guestbook" onClick={() => setLightbox(mediaUrl(id))}/>)}</div>}<div className="gb-book-page-no">{index}</div></div>;
  }

  async function openQrGenerator() {
    if (generating) return;

    if (guestbookPdfIsCurrent) {
      setQrGeneratorOpen(true);
      setGenerating(false);
      return;
    }

    const signatureAtGeneration = guestbookPdfSignature;
    setGenerating(true);
    setQrGeneratorOpen(true);
    await new Promise((resolve) => window.setTimeout(resolve, 2300));

    setGeneratedPdfSignature(signatureAtGeneration);
    try {
      window.localStorage.setItem(`velora:guestbook-pdf:${props.weddingId}`, signatureAtGeneration);
    } catch {
      // Browser storage can be unavailable; the current session still works.
    }

    setGenerating(false);
  }

  async function downloadQrPdf() {
    const capture = printCardRef.current;
    if (!capture || !qrDataUrl || pdfExporting) return;

    const sourceCard = capture.closest(".gb-print-card") as HTMLElement | null;
    if (!sourceCard) {
      notify("Nu am putut identifica previzualizarea pentru PDF.");
      return;
    }

    const format = QR_FORMATS[qrFormat];
    const sourceRect = sourceCard.getBoundingClientRect();
    const sourceWidth = Math.max(1, Math.round(sourceRect.width || sourceCard.offsetWidth));
    const sourceHeight = Math.max(1, Math.round(sourceRect.height || sourceCard.offsetHeight));
    const pageWidthPx = mmToPx(format.width, 96);
    const pageHeightPx = mmToPx(format.height, 96);
    const scale = Math.min(pageWidthPx / sourceWidth, pageHeightPx / sourceHeight);
    const scaledWidth = sourceWidth * scale;
    const scaledHeight = sourceHeight * scale;
    const offsetX = Math.max(0, (pageWidthPx - scaledWidth) / 2);
    const offsetY = Math.max(0, (pageHeightPx - scaledHeight) / 2);

    const printWindow = window.open("", "_blank", "width=900,height=1000");
    if (!printWindow) {
      notify("Browserul a blocat fereastra de print. Permite pop-up pentru VELORA și încearcă din nou.");
      return;
    }

    setPdfExporting(true);
    try {
      notify(`Pregătim ${format.label} pentru salvare PDF…`);
      if (document.fonts?.ready) await document.fonts.ready;

      // IMPORTANT: păstrăm DOM-ul și clasele EXACT ca în preview. Nu copiem
      // computed styles — acestea au produs reflow și diferențe de font/layout.
      const clonedCard = sourceCard.cloneNode(true) as HTMLElement;
      clonedCard.setAttribute("data-velora-print-card", "true");
      clonedCard.style.width = `${sourceWidth}px`;
      clonedCard.style.height = `${sourceHeight}px`;
      clonedCard.style.minWidth = `${sourceWidth}px`;
      clonedCard.style.minHeight = `${sourceHeight}px`;
      clonedCard.style.maxWidth = "none";
      clonedCard.style.margin = "0";
      clonedCard.style.transform = "none";
      clonedCard.style.boxShadow = "none";

      // QR-ul și orice imagine reală trebuie să folosească URL-ul deja rezolvat
      // de browser, nu un src relativ care poate fi interpretat diferit în popup.
      const sourceImages = Array.from(sourceCard.querySelectorAll("img"));
      const cloneImages = Array.from(clonedCard.querySelectorAll("img"));
      sourceImages.forEach((sourceImage, index) => {
        const cloneImage = cloneImages[index];
        if (!cloneImage) return;
        cloneImage.src = sourceImage.currentSrc || sourceImage.src;
        cloneImage.removeAttribute("loading");
      });

      const guestbookRoot = sourceCard.closest(".velora-guestbook") as HTMLElement | null;
      const rootClassName = guestbookRoot?.className || `velora-guestbook gb-v54-root theme-${theme.themeId}`;
      const rootStyle = guestbookRoot?.getAttribute("style") || "";
      const rootDataTheme = guestbookRoot?.getAttribute("data-guestbook-theme") || theme.themeId;
      const rootDataTemplate = guestbookRoot?.getAttribute("data-template-key") || theme.templateKey;
      const rootDataVariant = guestbookRoot?.getAttribute("data-template-variant") || theme.variant || "default";

      // Stilurile globale rămân utile pentru font-face/reset. CSS-ul Guestbook V54
      // este injectat separat mai jos deoarece în aplicație trăiește în BODY,
      // nu în HEAD — exact aceasta era cauza diferenței dintre preview și PDF.
      const globalStylesheetHtml = Array.from(
        document.head.querySelectorAll('link[rel="stylesheet"], style')
      )
        .map((node) => node.outerHTML)
        .join("\n");

      const printableHtml = `<!doctype html>
<html lang="ro">
<head>
  <meta charset="utf-8" />
  <base href="${window.location.href}" />
  <title>VELORA Guestbook · ${format.label}</title>
  ${globalStylesheetHtml}
  <style id="velora-guestbook-v54-print-styles">
    ${GUESTBOOK_V54_STYLES}
  </style>
  <style>
    @page { size: ${format.width}mm ${format.height}mm; margin: 0; }
    *, *::before, *::after { box-sizing: border-box; }
    html, body {
      margin: 0 !important;
      padding: 0 !important;
      width: ${format.width}mm !important;
      height: ${format.height}mm !important;
      overflow: hidden !important;
      background: #fff !important;
      -webkit-print-color-adjust: exact !important;
      print-color-adjust: exact !important;
    }
    .velora-print-page {
      position: relative !important;
      width: ${pageWidthPx}px !important;
      height: ${pageHeightPx}px !important;
      overflow: hidden !important;
      background: #fff !important;
      -webkit-print-color-adjust: exact !important;
      print-color-adjust: exact !important;
    }
    .velora-print-root {
      position: absolute !important;
      left: ${offsetX}px !important;
      top: ${offsetY}px !important;
      width: ${sourceWidth}px !important;
      height: ${sourceHeight}px !important;
      margin: 0 !important;
      padding: 0 !important;
      overflow: visible !important;
      transform-origin: 0 0 !important;
      transform: scale(${scale}) !important;
      -webkit-print-color-adjust: exact !important;
      print-color-adjust: exact !important;
    }
    [data-velora-print-card="true"] {
      position: relative !important;
      inset: auto !important;
      left: 0 !important;
      top: 0 !important;
      width: ${sourceWidth}px !important;
      height: ${sourceHeight}px !important;
      min-width: ${sourceWidth}px !important;
      min-height: ${sourceHeight}px !important;
      max-width: none !important;
      margin: 0 !important;
      transform: none !important;
      box-shadow: none !important;
      overflow: hidden !important;
      -webkit-print-color-adjust: exact !important;
      print-color-adjust: exact !important;
    }
    [data-velora-print-card="true"] .gb-print-capture {
      position: absolute !important;
      inset: 0 !important;
      width: 100% !important;
      height: 100% !important;
      -webkit-print-color-adjust: exact !important;
      print-color-adjust: exact !important;
    }
    @media print {
      html, body { width: ${format.width}mm !important; height: ${format.height}mm !important; }
    }
  </style>
</head>
<body>
  <div class="velora-print-page">
    <div
      class="velora-print-root ${rootClassName}"
      style="${rootStyle}"
      data-guestbook-theme="${rootDataTheme}"
      data-template-key="${rootDataTemplate}"
      data-template-variant="${rootDataVariant}"
    >
      ${clonedCard.outerHTML}
    </div>
  </div>
  <script>
    (async function () {
      try { if (document.fonts && document.fonts.ready) await document.fonts.ready; } catch (_) {}
      try {
        await Promise.all(Array.from(document.images).map(function(img){
          if (img.complete && img.naturalWidth > 0) return Promise.resolve();
          return new Promise(function(resolve){ img.onload = resolve; img.onerror = resolve; });
        }));
      } catch (_) {}
      await new Promise(function(resolve){ setTimeout(resolve, 500); });
      window.focus();
      window.print();
      window.addEventListener('afterprint', function(){ setTimeout(function(){ window.close(); }, 150); });
    })();
  <\/script>
</body>
</html>`;

      printWindow.document.open();
      printWindow.document.write(printableHtml);
      printWindow.document.close();
      notify(`${format.label} este pregătit. Alege „Save as PDF / Salvează ca PDF”.`);
    } catch (error) {
      console.warn("Guestbook V54 print failed:", error);
      try { printWindow.close(); } catch {}
      notify("Nu am putut pregăti materialul pentru PDF.");
    } finally {
      setPdfExporting(false);
    }
  }

  const bookLastIndex = Math.max(0, bookItems.length - 1);
  const bookStep = bookMobile ? 1 : 2;
  const bookMeta = bookIndex === 0 ? "Copertă" : bookMobile ? `Pagina ${bookIndex} din ${bookLastIndex}` : `Paginile ${bookIndex}–${Math.min(bookIndex + 1, bookLastIndex)} din ${bookLastIndex}`;

  return (
    <div className={`velora-guestbook gb-v54-root theme-${theme.themeId}`} style={themeVars} data-guestbook-theme={theme.themeId} data-template-key={theme.templateKey} data-template-variant={theme.variant || "default"}>
      <style>{GUESTBOOK_V54_STYLES}</style>
      <main className="gb-main">
        <section className="gb-hero">
          <div><div className="gb-eyebrow">GUESTBOOK · {props.currentPlan.toUpperCase()}</div><h1>Guestbook</h1><p className="gb-lead">Invitații lasă mesaje și fotografii direct de la eveniment. Controlezi perioada de acces, moderezi conținutul, răsfoiești cartea de amintiri și distribui pagina prin QR.</p></div>
          <div className="gb-actions"><button className="gb-btn" onClick={openQrGenerator} disabled={!props.canUseGuestbook}><Icon name={guestbookPdfIsCurrent ? "preview" : "qr"} /> {guestbookPdfIsCurrent ? "Vizualizează PDF QR" : "Generează PDF QR"}</button><button className="gb-btn primary" onClick={openPublic} disabled={!props.canUseGuestbook}><Icon name="preview" /> Vezi experiența</button></div>
        </section>

        {!props.canUseGuestbook && <div className="gb-plan-lock"><div><b>Guestbook este inclus în PREMIUM și PRO.</b><div style={{fontSize:11,marginTop:3}}>Planul acestei nunți este FREE.</div></div></div>}

        <section className="gb-theme-card">
          <div className="gb-panel-head"><div><div className="gb-eyebrow">TEMA EVENIMENTULUI</div><h2 style={{fontFamily:"Georgia,serif",fontSize:30,margin:"4px 0 0"}}>Tema invitației</h2><div className="gb-sub">Guestbook-ul, fotografia de cover, QR-ul și coperta cărții preiau automat tema invitației active.</div></div><span className="gb-chip ok">● Sincronizat</span></div>
          <div className="gb-theme-layout">
            <GuestbookThemeSurface theme={theme} className="gb-theme-preview gb-v54-preview-surface">
              <GuestbookDecor />
              <div className="gb-v54-preview-copy"><span>INVITAȚIE {props.themeSource === "published" ? "PUBLICATĂ" : props.themeSource === "draft" ? "DRAFT" : "FĂRĂ SNAPSHOT"}</span><b>{theme.label}</b><small>{theme.variantLabel}</small></div>
            </GuestbookThemeSurface>
            <div className="gb-theme-copy"><div className="gb-eyebrow">SURSĂ DE ADEVĂR</div><h2>{theme.label}</h2><p>{theme.variantLabel} · {theme.subtitle}. {theme.collectionKey ? "Coperta, culorile și fonturile preiau modelul invitației." : theme.templateKey === "basic" ? (props.heroImage ? "Fotografia Hero reală este preluată din invitație." : "Basic nu are încă o fotografie Hero disponibilă.") : "Sunt folosite asset-urile raster reale ale variantei alese în Invitation Builder."}</p><div className="gb-sync-items"><span>Preview public</span><span>Template + variantă</span><span>QR Guestbook / PDF</span><span>Copertă + Viewer</span></div></div>
          </div>
        </section>

        <section className="gb-stats"><div className="gb-stat"><span className="mini wait">{settings.lifecycle === "scheduled" ? "PROGRAMAT" : effectiveLifecycle === "live" ? "ACTIV" : "GUESTBOOK"}</span><b>{counts.all}</b><span className="label">Mesaje primite</span><small>{effectiveLifecycle === "live" ? "Guestbook deschis" : "Salvate în colecție"}</small></div><div className="gb-stat"><span className="mini live">APROBATE</span><b>{counts.approved}</b><span className="label">Publicate</span><small>Vizibile în carte</small></div><div className="gb-stat"><span className="mini wait">REVIEW</span><b>{counts.pending}</b><span className="label">În așteptare</span><small>{settings.moderationEnabled ? "Necesită verificare" : "Publicare directă"}</small></div><div className="gb-stat"><span className="mini">MEDIA</span><b>{counts.media}</b><span className="label">Amintiri foto</span><small>Fotografii trimise de invitați</small></div></section>

        <div className="gb-grid"><div className="gb-stack">
          <section className="gb-panel"><div className="gb-panel-head"><div><h2>Disponibilitatea Guestbook-ului</h2><div className="gb-sub">Guestbook-ul poate fi pregătit din timp și activat automat în jurul evenimentului.</div></div><span className={`gb-chip ${lifecycleChip.cls}`}>{lifecycleChip.text}</span></div><div className="gb-lifecycle"><button className={`gb-life ${effectiveLifecycle === "before" && settings.lifecycle !== "scheduled" ? "active" : ""}`} onClick={() => setLifecycle("before")} disabled={Boolean(busy)}><span>ÎNAINTE</span><b>Pregătit</b><small>Invitații văd data la care se deschide.</small></button><button className={`gb-life ${effectiveLifecycle === "live" ? "active" : ""}`} onClick={() => setLifecycle("live")} disabled={Boolean(busy)}><span>EVENIMENT</span><b>{settings.lifecycle === "scheduled" ? "Programat" : "Activ"}</b><small>{settings.lifecycle === "scheduled" && settings.opensAt && settings.closesAt ? `${new Date(settings.opensAt).toLocaleString("ro-RO", {day:"numeric",month:"short",hour:"2-digit",minute:"2-digit"})} → ${new Date(settings.closesAt).toLocaleString("ro-RO", {day:"numeric",month:"short",hour:"2-digit",minute:"2-digit"})}` : "Formularul este disponibil invitaților."}</small></button><button className={`gb-life ${effectiveLifecycle === "after" && settings.lifecycle !== "scheduled" ? "active" : ""}`} onClick={() => setLifecycle("after")} disabled={Boolean(busy)}><span>DUPĂ</span><b>Mulțumire</b><small>Formularul se închide, mesajele rămân salvate.</small></button></div><div className="gb-schedule"><div className="gb-field"><label>DESCHIDE AUTOMAT</label><input type="datetime-local" value={opensInput} max={closesInput || undefined} aria-label="Deschide automat Guestbook-ul" onChange={(e) => setOpensInput(e.target.value)}/></div><div className="gb-field"><label>ÎNCHIDE AUTOMAT</label><input type="datetime-local" value={closesInput} min={opensInput || undefined} aria-label="Închide automat Guestbook-ul" onChange={(e) => setClosesInput(e.target.value)}/></div></div><div className="gb-schedule-actions"><button className="gb-btn primary" onClick={() => setLifecycle("live")} disabled={Boolean(busy)}><Icon name="power" /> Activează acum</button><button className="gb-btn" onClick={saveSchedule} disabled={Boolean(busy)}><Icon name="calendar" /> Salvează programarea</button><button className="gb-btn" onClick={() => setLifecycle("after")} disabled={Boolean(busy)}> <Icon name="lock" /> Închide</button></div></section>

          <section className="gb-panel"><div className="gb-panel-head"><div><h2>Mesaje primite</h2><div className="gb-sub">Toate amintirile într-un singur loc. Fotografiile se pot deschide mare, iar mesajele aprobate intră automat în Viewer.</div></div></div><div className="gb-book-launch"><div className="gb-mini-book"><GuestbookThemeSurface theme={theme} className="gb-mini-cover"><GuestbookDecor /><span className="gb-mini-v">V</span></GuestbookThemeSurface><span className="gb-mini-page page-1"/><span className="gb-mini-page page-2"/></div><div className="gb-book-copy"><span>GUESTBOOK VIEWER</span><h3>Vezi Guestbook-ul</h3><p>Deschide cartea de amintiri într-un viewer premium, cu răsfoire, fotografii și mesaje așezate ca într-un album real.</p></div><button className="gb-btn" onClick={openViewer}> <Icon name="book" /> Vezi Guestbook-ul</button></div><div className="gb-moderation"><div className="gb-moderation-copy"><span>PUBLICARE MESAJE</span><b>{settings.moderationEnabled ? "Cu aprobare înainte de publicare" : "Direct, fără aprobare"}</b><p>{settings.moderationEnabled ? "Mesajele noi rămân în așteptare până când le aprobi." : "Mesajele noi apar imediat în Guestbook și în cartea de amintiri."}</p></div><div className="gb-moderation-switch"><button className={!settings.moderationEnabled ? "active" : ""} onClick={() => setModeration("direct")} disabled={Boolean(busy)}><span className="gb-moderation-icon"><Icon name="check" /></span><span><b>Direct</b><small>Publicare imediată</small></span></button><button className={settings.moderationEnabled ? "active" : ""} onClick={() => setModeration("review")} disabled={Boolean(busy)}><span className="gb-moderation-icon"><Icon name="review" /></span><span><b>Cu aprobare</b><small>Verifici înainte</small></span></button></div></div><div className="gb-toolbar"><div className="gb-filters"><button className={`gb-filter ${filter === "all" ? "active" : ""}`} aria-pressed={filter === "all"} onClick={() => setFilter("all")}>Toate · {counts.all}</button><button className={`gb-filter ${filter === "pending" ? "active" : ""}`} aria-pressed={filter === "pending"} onClick={() => setFilter("pending")}>În așteptare · {counts.pending}</button><button className={`gb-filter ${filter === "approved" ? "active" : ""}`} aria-pressed={filter === "approved"} onClick={() => setFilter("approved")}>Aprobate · {counts.approved}</button><button className={`gb-filter ${filter === "favorite" ? "active" : ""}`} aria-pressed={filter === "favorite"} onClick={() => setFilter("favorite")}>Favorite · {counts.favorite}</button></div><button className="gb-btn" onClick={exportCsv}> <Icon name="export" /> Exportă</button></div>
            <div className="gb-message-list">{visibleEntries.length === 0 ? <div className="gb-empty">Nu există mesaje în acest filtru încă.</div> : visibleEntries.map((entry) => <article className="gb-message" key={entry.id}><div className="gb-message-head"><div className="gb-person"><div className="gb-avatar">{initials(entry.authorName)}</div><div><b>{entry.authorName}</b><span>Guestbook · {formatTime(entry.createdAt)}{entry.mediaIds.length ? ` · ${entry.mediaIds.length} foto` : ""}</span></div></div><span className={`gb-message-status ${entry.status}`}>{entry.status === "approved" ? "Aprobat" : entry.status === "pending" ? "În așteptare" : "Ascuns"}</span></div><p className="gb-message-text">{entry.message}</p>{entry.mediaIds.length > 0 && <div className={`gb-message-photos ${entry.mediaIds.length === 1 ? "one" : entry.mediaIds.length === 2 ? "two" : ""}`}>{entry.mediaIds.map((id) => <button type="button" key={id} onClick={() => setLightbox(mediaUrl(id))}><img src={mediaUrl(id)} alt="Fotografie Guestbook" loading="lazy"/></button>)}</div>}<div className="gb-message-actions">{entry.status === "pending" && <button className="gb-action-chip" onClick={() => moderate(entry.id,"approved")} disabled={Boolean(busy)}><Icon name="check" /> Aprobă</button>}<button className={`gb-action-chip ${entry.favorite ? "favorite" : ""}`} onClick={() => favorite(entry)} disabled={Boolean(busy)}><Icon name="favorite" /> Favorit</button>{entry.status !== "rejected" ? <button className="gb-action-chip" onClick={() => moderate(entry.id,"rejected")} disabled={Boolean(busy)}><Icon name="hide" /> Ascunde</button> : <button className="gb-action-chip" onClick={() => moderate(entry.id,"approved")} disabled={Boolean(busy)}><Icon name="restore" /> Republică</button>}</div></article>)}</div>
          </section>

          <section className="gb-panel"><div className="gb-panel-head"><div><h2>QR Guestbook</h2><div className="gb-sub">Același link poate fi pus pe mese, la intrare sau în zona foto.</div></div><span className="gb-chip ok">● Gata</span></div><div className="gb-qr-layout"><div className="gb-qr-box">{qrDataUrl ? <img src={qrDataUrl} alt="QR Guestbook"/> : null}</div><div><h3 style={{fontFamily:"Georgia,serif",fontSize:24,margin:0}}>Lasă o amintire</h3><p className="gb-sub">Invitații nu au nevoie de cont. Scanează codul și trimit mesajul sau fotografiile direct din telefon.</p><div className="gb-public-url">{publicPath}</div><div className="gb-actions"><button className="gb-btn" onClick={copyPublicLink}> <Icon name="copy" /> Copiază link</button><button className="gb-btn primary" onClick={openQrGenerator}> <Icon name={guestbookPdfIsCurrent ? "preview" : "qr"} /> {guestbookPdfIsCurrent ? "Vizualizează PDF" : "Generează PDF"}</button></div></div></div></section>
        </div>

        <aside className="gb-panel gb-preview"><div className="gb-panel-head"><div><h2>Experiența invitatului</h2><div className="gb-sub">Pagina publică deschisă după scanarea codului QR.</div></div><button className="gb-btn icon-only" onClick={openPublic} aria-label="Deschide experiența publică"><Icon name="preview" /></button></div><div className="gb-phone"><GuestbookThemeSurface theme={theme} className="gb-phone-cover gb-v54-phone-cover"><GuestbookDecor /><GuestbookCoverContent compact coupleName={props.coupleName} dateCity={dateCity} /></GuestbookThemeSurface><div className="gb-phone-body"><h3>{effectiveLifecycle === "live" ? "Lasă-ne o amintire" : effectiveLifecycle === "after" ? "Mulțumim pentru amintiri" : "Ne vedem curând"}</h3><p>{effectiveLifecycle === "live" ? "Un mesaj, un gând sau fotografii din această zi." : effectiveLifecycle === "after" ? "Mesajele au rămas păstrate pentru miri." : "Guestbook-ul va fi disponibil în jurul evenimentului."}</p>{effectiveLifecycle === "live" && <><div className="gb-phone-field"/><div className="gb-phone-field message"/><div className="gb-phone-upload"> <Icon name="photo" /> Adaugă fotografii</div><div className="gb-phone-submit">Trimite mesajul</div></>}</div></div><div className="gb-sub" style={{marginTop:12,textAlign:"center"}}>{props.themeSource === "draft" ? "Previzualizare din draft. Pagina publică păstrează tema publicată până la următoarea publicare." : props.invitationPublished ? "Invitația este LIVE · tema publicată este sursa Guestbook-ului." : "Invitația este Draft · în dashboard vezi tema de lucru; public nu expunem snapshot-ul draft."}</div></aside>
        </div>
      </main>

      {viewerOpen && <div className="gb-modal" onClick={() => setViewerOpen(false)}><div className="gb-modal-shell gb-book-shell" role="dialog" aria-modal="true" aria-label={`Guestbook · ${props.coupleName}`} onClick={(e) => e.stopPropagation()}><div className="gb-modal-top"><div><div className="gb-eyebrow">CARTEA DE AMINTIRI</div><h3>Guestbook · {props.coupleName}</h3><p>Mesajele aprobate, într-o prezentare de album.</p></div><button className="gb-close" aria-label="Închide Guestbook Viewer" onClick={() => setViewerOpen(false)}> <Icon name="close" size={20} /> </button></div><div className="gb-book-stage"><div className={`gb-book ${bookDirection === "forward" ? "anim-forward" : bookDirection === "back" ? "anim-backward" : ""}`}><div className={`gb-book-page ${bookIndex === 0 ? "page-has-cover" : ""} ${bookDirection ? "turning" : ""}`}>{renderBookItem(bookIndex)}</div><div className={`gb-book-page ${bookMobile ? "mobile-hidden" : ""} ${bookIndex + 1 === 0 ? "page-has-cover" : ""} ${bookDirection ? "turning" : ""}`}>{renderBookItem(bookIndex + 1)}</div><div className="gb-book-flip-sheet forward" /><div className="gb-book-flip-sheet backward" /></div></div><div className="gb-book-controls"><button className="gb-btn" onClick={() => turnBook("back")} disabled={bookIndex <= 0}> <Icon name="arrow-left" /> Înapoi</button><div className="gb-book-meta-bar">{bookMeta}</div><button className="gb-btn primary" onClick={() => turnBook("forward")} disabled={bookIndex + bookStep > bookLastIndex}>Înainte <Icon name="arrow-right" /></button></div></div></div>}

      {qrGeneratorOpen && <div className="gb-modal" onClick={() => setQrGeneratorOpen(false)}><div className="gb-modal-shell gb-qr-generator" role="dialog" aria-modal="true" aria-label="Generator material QR Guestbook" onClick={(e) => e.stopPropagation()}><div className="gb-modal-top"><div><div className="gb-eyebrow">QR GUESTBOOK</div><h3>Material Guestbook pentru print</h3><p>Codul QR, numele mirilor și tema evenimentului sunt completate automat.</p></div><button className="gb-close" aria-label="Închide generatorul QR Guestbook" onClick={() => setQrGeneratorOpen(false)}> <Icon name="close" size={20} /> </button></div><div className="gb-qr-gen-body">{generating ? <div className="gb-generator-loading-stage"><div className="gb-generating-card"><div className="gb-generating-qr"/><b>Pregătim materialul…</b><span>Sincronizăm tema și codul QR.</span></div></div> : <><aside className="gb-qr-controls"><section className="gb-control-card"><span>EVENIMENT</span><div className="gb-data-row"><span>Mirii</span><b>{props.coupleName}</b></div><div className="gb-data-row"><span>Data</span><b>{props.eventDateLabel}</b></div><div className="gb-data-row"><span>Link</span><b>Guestbook public</b></div></section><section className="gb-control-card"><span>FORMAT PRINT</span><h4>Alege dimensiunea</h4><p>A5 pentru mese sau zona foto. A4 pentru intrare.</p><div className="gb-format-grid"><button className={`gb-format ${qrFormat === "a5" ? "active" : ""}`} onClick={() => setQrFormat("a5")}><b>A5</b><span>148 × 210 mm</span><small>Recomandat</small></button><button className={`gb-format ${qrFormat === "a4" ? "active" : ""}`} onClick={() => setQrFormat("a4")}><b>A4</b><span>210 × 297 mm</span></button></div></section><section className="gb-control-card gb-custom-design-card"><span>DESIGN LA COMANDĂ</span><div className="gb-custom-design-head"><div><h4>Vrei un material Guestbook creat special pentru nunta voastră?</h4><p>Realizăm la cerere un design premium după stilul, culorile și preferințele voastre.</p></div><strong>de la 150 lei</strong></div><a className="gb-whatsapp-cta" href={premiumGuestbookWhatsAppHref} target="_blank" rel="noopener noreferrer"><span className="gb-whatsapp-icon"><Icon name="whatsapp" size={17} /></span><span>Contactează-ne pe WhatsApp</span><span className="gb-whatsapp-arrow">↗</span></a><small className="gb-custom-design-note">Serviciu opțional · oferta finală depinde de complexitatea designului.</small></section><section className="gb-control-card"><span>EXPORT</span><div className="gb-data-row"><span>Format</span><b>{QR_FORMATS[qrFormat].label} · {QR_FORMATS[qrFormat].width} × {QR_FORMATS[qrFormat].height} mm</b></div><button className="gb-btn primary" style={{width:"100%",marginTop:10}} onClick={downloadQrPdf} disabled={pdfExporting || !qrDataUrl}> <Icon name="download" /> {pdfExporting ? "Pregătim PDF…" : "Print / Salvează PDF"}</button></section></aside><main className="gb-qr-preview-stage"><div className="gb-preview-label"><span>PREVIZUALIZARE</span><b>{activePdfFormat.label} · {activePdfFormat.width} × {activePdfFormat.height} mm</b></div><div className="gb-print-preview-shell"><GuestbookThemeSurface theme={theme} className="gb-print-card guestbook-print-card theme-synced-print" style={{ width: `${previewPageSize.width}px`, height: `${previewPageSize.height}px`, aspectRatio: `${activePdfFormat.width} / ${activePdfFormat.height}` }}>
                  <div ref={printCardRef} className="gb-print-capture">
                    <GuestbookDecor />
                    <div className="gb-print-border outer" /><div className="gb-print-border inner" />
                    <div className="gb-print-glow glow-one" /><div className="gb-print-glow glow-two" />
                    <div className="gb-print-inner guestbook-print-inner">
                      <div className="gb-print-orn">✦ ─── ◇ ─── ✦</div>
                      <div className="gb-print-event">
                        <span>{dateCity}</span>
                        <h2
                          className="gb-print-couple-name"
                          style={{ "--gb-poster-name-scale": guestbookPosterNameScale } as CSSProperties}
                        >
                          {guestbookPosterCoupleName}
                        </h2>
                      </div>
                      <div className="gb-print-title"><span>GUESTBOOK</span><h3>Lasă-ne o amintire</h3><p>Scanează codul QR și trimite-ne un mesaj sau o fotografie din această zi.</p></div>
                      <div className="gb-print-qr-frame">{qrDataUrl ? <img src={qrDataUrl} alt="QR Guestbook pentru print"/> : null}</div>
                      <div className="gb-print-brand"><span>V</span><b>VELORA</b></div>
                    </div>
                  </div>
                </GuestbookThemeSurface></div></main></>}</div></div></div>}

      {lightbox && <div className="gb-lightbox" role="dialog" aria-modal="true" aria-label="Fotografie Guestbook" onClick={() => setLightbox(null)}><button className="gb-close" aria-label="Închide fotografia" onClick={() => setLightbox(null)}> <Icon name="close" size={20} /> </button><img src={lightbox} alt="Fotografie Guestbook mare" onClick={(e) => e.stopPropagation()}/></div>}
      <div className={`gb-toast ${toast ? "show" : ""}`} role="status" aria-live="polite">{toast}</div>
    </div>
  );
}
