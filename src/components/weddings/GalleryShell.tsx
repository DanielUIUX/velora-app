"use client";

import QRCode from "qrcode";
import { useEffect, useMemo, useRef, useState, type PointerEvent as ReactPointerEvent, type TouchEvent as ReactTouchEvent } from "react";
import { galleryV54Styles } from "./GalleryV54Styles";
import { createGalleryTheme } from "./GalleryThemeV54";

export type GalleryItem = {
  id: string;
  assetId: string;
  status: "pending" | "published" | "rejected";
  source: "owner" | "guest" | "studio";
  favorite: boolean;
  caption: string | null;
  createdAt: string;
  sortOrder: number;
};

export type GalleryState = {
  exists: boolean;
  isPublic: boolean;
  allowGuestUploads: boolean;
  moderationEnabled: boolean;
  showInInvitation: boolean;
  allowDownloads: boolean;
  updatedAt: string | null;
  coverAssetId: string | null;
  coverMode: "manual" | "auto";
  highlightAssetIds: string[];
};

type Props = {
  weddingId: string;
  slug: string;
  coupleName: string;
  eventDateLabel: string;
  city: string | null;
  currentPlan: "free" | "premium" | "pro";
  templateKey: string;
  templateVariant: string;
  templateStyle: Record<string, unknown>;
  invitationPublished: boolean;
  themeSource: "published" | "draft" | "fallback";
  initialGallery: GalleryState;
  initialItems: GalleryItem[];
  usedBytes: number;
  initialViews7d: number;
};

type Filter = "all" | "owner" | "guest" | "favorites" | "pending";
type IconName = "upload" | "external" | "copy" | "heart" | "eye" | "eyeOff" | "check" | "x" | "download" | "image" | "trash" | "refresh" | "move" | "grid" | "mail" | "arrowLeft" | "arrowRight" | "share" | "cover";

function Icon({ name }: { name: IconName }) {
  const common = { fill: "none", stroke: "currentColor", strokeWidth: 1.9, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  return <svg className="vg-icon" viewBox="0 0 24 24" aria-hidden="true" {...common}>
    {name === "upload" && <><path d="M12 16V4"/><path d="m7 9 5-5 5 5"/><path d="M5 20h14"/></>}
    {name === "external" && <><path d="M14 5h5v5"/><path d="m10 14 9-9"/><path d="M19 13v6H5V5h6"/></>}
    {name === "copy" && <><rect x="9" y="9" width="10" height="10" rx="2"/><rect x="5" y="5" width="10" height="10" rx="2"/></>}
    {name === "heart" && <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.6l-1-1a5.5 5.5 0 0 0-7.8 7.8l1 1L12 21l7.8-7.6 1-1a5.5 5.5 0 0 0 0-7.8Z"/>}
    {name === "eye" && <><path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12Z"/><circle cx="12" cy="12" r="2.5"/></>}
    {name === "eyeOff" && <><path d="m3 3 18 18"/><path d="M10.6 10.7a2 2 0 0 0 2.8 2.8"/><path d="M9.9 4.2A11.7 11.7 0 0 1 12 4c6.5 0 10 8 10 8a17 17 0 0 1-2 3.2"/><path d="M6.2 6.2C3.5 8 2 12 2 12s3.5 8 10 8a10 10 0 0 0 4-.8"/></>}
    {name === "check" && <path d="m5 12 4 4L19 6"/>}
    {name === "x" && <><path d="m6 6 12 12"/><path d="m18 6-12 12"/></>}
    {name === "download" && <><path d="M12 4v11"/><path d="m7 10 5 5 5-5"/><path d="M5 20h14"/></>}
    {name === "image" && <><rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="8.5" cy="9" r="1.5"/><path d="m21 15-5-5L5 20"/></>}
    {name === "trash" && <><path d="M4 7h16"/><path d="M9 7V4h6v3"/><path d="m7 7 1 13h8l1-13"/></>}
    {name === "refresh" && <><path d="M20 11a8 8 0 1 0 1 5"/><path d="M20 4v7h-7"/></>}
    {name === "move" && <><path d="M12 2v20M2 12h20"/><path d="m9 5 3-3 3 3M9 19l3 3 3-3M5 9l-3 3 3 3M19 9l3 3-3 3"/></>}
    {name === "grid" && <><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></>}
    {name === "mail" && <><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></>}
    {name === "arrowLeft" && <><path d="m15 18-6-6 6-6"/><path d="M9 12h10"/></>}
    {name === "arrowRight" && <><path d="m9 18 6-6-6-6"/><path d="M5 12h10"/></>}
    {name === "share" && <><circle cx="18" cy="5" r="2"/><circle cx="6" cy="12" r="2"/><circle cx="18" cy="19" r="2"/><path d="m8 11 8-5M8 13l8 5"/></>}
    {name === "cover" && <><rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 3v18"/><path d="m11 14 2-2 4 4"/><circle cx="15" cy="8" r="1"/></>}
  </svg>;
}

async function readJson(response: Response) {
  const text = await response.text();
  if (!text.trim()) return { ok: response.ok } as any;
  try { return JSON.parse(text); }
  catch {
    throw new Error(text.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim().slice(0, 220) || `Eroare server (${response.status}).`);
  }
}

function payloadToState(payload: any): { gallery: GalleryState; items: GalleryItem[]; usedBytes: number; views7d: number } | null {
  if (!payload?.ok) return null;
  const g = payload.gallery || {};
  const settings = g.settings && typeof g.settings === "object" ? g.settings : {};
  return {
    gallery: {
      exists: Boolean(g.exists),
      isPublic: Boolean(g.is_public),
      allowGuestUploads: g.allow_guest_uploads !== false,
      moderationEnabled: g.moderation_enabled !== false,
      showInInvitation: g.show_in_invitation !== false,
      allowDownloads: g.allow_downloads !== false,
      updatedAt: g.updated_at ?? null,
      coverAssetId: typeof settings.cover_asset_id === "string" ? settings.cover_asset_id : null,
      coverMode: settings.cover_mode === "manual" ? "manual" : "auto",
      highlightAssetIds: Array.isArray(settings.highlight_asset_ids) ? settings.highlight_asset_ids.map(String).slice(0, 6) : [],
    },
    items: (payload.items || []).map((x: any, index: number) => ({
      id: String(x.id), assetId: String(x.asset_id), status: x.status, source: x.source,
      favorite: Boolean(x.favorite), caption: x.caption ?? null, createdAt: String(x.created_at), sortOrder: Number(x.sort_order ?? index),
    })),
    usedBytes: Number(payload.meta?.usedBytes ?? 0),
    views7d: Number(payload.meta?.views7d ?? 0),
  };
}

function formatBytes(bytes: number) {
  if (bytes < 1024 * 1024) return `${Math.max(0, bytes / 1024).toFixed(0)} KB`;
  if (bytes < 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  return `${(bytes / (1024 * 1024 * 1024)).toFixed(2)} GB`;
}

export default function GalleryShell(props: Props) {
  const theme = useMemo(() => createGalleryTheme(props.templateKey, props.templateVariant, props.templateStyle), [props.templateKey, props.templateVariant, props.templateStyle]);
  const [gallery, setGallery] = useState(props.initialGallery);
  const [items, setItems] = useState(props.initialItems);
  const [filter, setFilter] = useState<Filter>("all");
  const [organizer, setOrganizer] = useState(false);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState(0);
  const [toast, setToast] = useState("");
  const [coverOpen, setCoverOpen] = useState(false);
  const [highlightOpen, setHighlightOpen] = useState(false);
  const [viewerIndex, setViewerIndex] = useState<number | null>(null);
  const [qrData, setQrData] = useState("");
  const [origin, setOrigin] = useState("");
  const [usedBytes, setUsedBytes] = useState(props.usedBytes);
  const [views7d, setViews7d] = useState(props.initialViews7d);
  const inputRef = useRef<HTMLInputElement>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const dragId = useRef<string | null>(null);
  const refreshPromiseRef = useRef<Promise<void> | null>(null);
  const mutationRef = useRef(false);
  const pollingPausedRef = useRef(false);
  const touchStartX = useRef<number | null>(null);
  const pointerDragId = useRef<string | null>(null);

  const notify = (message: string) => {
    setToast(message);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(""), 2600);
  };

  const publishedItems = useMemo(() => items.filter((x) => x.status === "published"), [items]);
  const pendingCount = items.filter((x) => x.status === "pending").length;
  const guestCount = items.filter((x) => x.source === "guest").length;
  const favoriteCount = items.filter((x) => x.favorite).length;
  const visible = useMemo(() => items.filter((item) => {
    if (filter === "all") return true;
    if (filter === "owner") return item.source === "owner" || item.source === "studio";
    if (filter === "guest") return item.source === "guest";
    if (filter === "favorites") return item.favorite;
    return item.status === "pending";
  }), [items, filter]);

  const cover = publishedItems.find((x) => x.assetId === gallery.coverAssetId) || publishedItems[0] || null;
  const highlightItems = gallery.highlightAssetIds.map((id) => publishedItems.find((x) => x.assetId === id)).filter(Boolean) as GalleryItem[];
  const publicUrl = `${origin}/e/${props.slug}/gallery`;
  const planBytes = props.currentPlan === "pro" ? 10 * 1024 ** 3 : props.currentPlan === "premium" ? 2 * 1024 ** 3 : 100 * 1024 ** 2;
  const storagePercent = Math.min(100, Math.round((usedBytes / planBytes) * 100));
  pollingPausedRef.current = busy || organizer || coverOpen || highlightOpen || viewerIndex !== null || selected.size > 0 || progress > 0;

  useEffect(() => { setOrigin(window.location.origin); }, []);

  useEffect(() => {
    let cancelled = false;
    if (!gallery.isPublic) { setQrData(""); return; }
    QRCode.toDataURL(publicUrl, { errorCorrectionLevel: "H", margin: 2, width: 600, color: { dark: "#171717", light: "#FFFFFF" } })
      .then((url) => { if (!cancelled) setQrData(url); })
      .catch(() => { if (!cancelled) setQrData(""); });
    return () => { cancelled = true; };
  }, [gallery.isPublic, publicUrl]);

  useEffect(() => {
    let active = true;
    const tick = () => {
      if (!active || document.visibilityState !== "visible" || pollingPausedRef.current) return;
      refresh().catch(() => undefined);
    };
    const timer = window.setInterval(tick, 10000);
    const onFocus = () => tick();
    const onVisibility = () => { if (document.visibilityState === "visible") tick(); };
    window.addEventListener("focus", onFocus);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      active = false;
      window.clearInterval(timer);
      window.removeEventListener("focus", onFocus);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [props.weddingId]);

  useEffect(() => {
    const modalOpen = viewerIndex !== null || coverOpen || highlightOpen;
    if (!modalOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = previous; };
  }, [viewerIndex, coverOpen, highlightOpen]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        if (viewerIndex !== null) { setViewerIndex(null); return; }
        if (coverOpen) { setCoverOpen(false); return; }
        if (highlightOpen) { setHighlightOpen(false); return; }
      }
      if (viewerIndex === null || !items.length || coverOpen || highlightOpen) return;
      if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
        event.preventDefault();
        const delta = event.key === "ArrowLeft" ? -1 : 1;
        setViewerIndex((current) => current === null ? current : (current + delta + items.length) % items.length);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [viewerIndex, items.length, coverOpen, highlightOpen]);

  function refresh() {
    if (mutationRef.current) return Promise.resolve();
    if (refreshPromiseRef.current) return refreshPromiseRef.current;
    const task = (async () => {
      const response = await fetch(`/api/weddings/${props.weddingId}/gallery`, { cache: "no-store" });
      const data = await readJson(response);
      if (!response.ok || !data.ok) throw new Error(data.error || "Galeria nu a putut fi actualizată.");
      if (mutationRef.current) return;
      const normalized = payloadToState(data);
      if (normalized) {
        setGallery(normalized.gallery);
        setItems(normalized.items);
        setUsedBytes(normalized.usedBytes);
        setViews7d(normalized.views7d);
      }
    })();
    refreshPromiseRef.current = task;
    task.finally(() => { if (refreshPromiseRef.current === task) refreshPromiseRef.current = null; });
    return task;
  }

  async function action(body: any, quiet = false) {
    if (mutationRef.current) return false;
    mutationRef.current = true;
    setBusy(true);
    try {
      const response = await fetch(`/api/weddings/${props.weddingId}/gallery`, {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body),
      });
      const data = await readJson(response);
      if (!response.ok || !data.ok) throw new Error(data.error || "Acțiunea nu a reușit.");
      const normalized = payloadToState(data);
      if (normalized) { setGallery(normalized.gallery); setItems(normalized.items); setUsedBytes(normalized.usedBytes); setViews7d(normalized.views7d); }
      if (!quiet) notify("Modificarea a fost salvată.");
      return true;
    } catch (error) {
      notify(error instanceof Error ? error.message : "Acțiunea nu a reușit.");
      return false;
    } finally {
      mutationRef.current = false;
      setBusy(false);
    }
  }

  async function upload(files: FileList | null) {
    if (!files?.length || mutationRef.current) return;
    const all = Array.from(files).slice(0, 12);
    const valid = all.filter((file) => ["image/jpeg", "image/png", "image/webp"].includes(file.type) && file.size <= 8 * 1024 * 1024);
    const invalid = all.filter((file) => !["image/jpeg", "image/png", "image/webp"].includes(file.type) || file.size > 8 * 1024 * 1024);
    if (!valid.length) {
      notify(invalid.length ? "Fișierele selectate nu sunt valide. Folosește JPG, PNG sau WEBP de maximum 8 MB." : "Nu ai selectat fotografii valide.");
      if (inputRef.current) inputRef.current.value = "";
      return;
    }
    mutationRef.current = true;
    setBusy(true);
    setProgress(2);
    let uploaded = 0;
    const failed: string[] = invalid.map((file) => file.name);
    try {
      for (let index = 0; index < valid.length; index += 1) {
        const file = valid[index];
        try {
          const response = await fetch(`/api/weddings/${props.weddingId}/gallery/upload?name=${encodeURIComponent(file.name)}`, {
            method: "POST", headers: { "Content-Type": file.type, "X-Velora-Upload": "gallery-owner" }, body: file,
          });
          const data = await readJson(response);
          if (!response.ok || !data.ok) throw new Error(data.error || `Nu am putut încărca ${file.name}.`);
          uploaded += 1;
        } catch {
          failed.push(file.name);
        }
        setProgress(Math.round(((index + 1) / valid.length) * 92));
      }
      mutationRef.current = false;
      await refresh().catch(() => undefined);
      mutationRef.current = true;
      setProgress(100);
      if (failed.length) notify(`${uploaded} încărcate · ${failed.length} nereușite: ${failed.slice(0, 2).join(", ")}${failed.length > 2 ? "…" : ""}`);
      else notify(`${uploaded} ${uploaded === 1 ? "fotografie adăugată" : "fotografii adăugate"}.`);
    } finally {
      mutationRef.current = false;
      setTimeout(() => setProgress(0), 450);
      setBusy(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  function toggleSelect(id: string) {
    setSelected((old) => { const next = new Set(old); next.has(id) ? next.delete(id) : next.add(id); return next; });
  }

  async function bulk(kind: "publish" | "hide" | "favorite" | "delete") {
    const ids = [...selected];
    if (!ids.length) return notify("Selectează cel puțin o fotografie.");
    let body: any;
    if (kind === "publish") body = { action: "status", itemIds: ids, status: "published" };
    else if (kind === "hide") body = { action: "status", itemIds: ids, status: "rejected" };
    else if (kind === "favorite") body = { action: "favorite", itemIds: ids, favorite: true };
    else {
      const confirmed = window.confirm(`Ștergi definitiv ${ids.length} ${ids.length === 1 ? "fotografie" : "fotografii"}? Această acțiune nu poate fi anulată.`);
      if (!confirmed) return;
      body = { action: "delete", itemIds: ids };
    }
    if (await action(body, true)) { setSelected(new Set()); notify(kind === "delete" ? "Fotografiile au fost șterse." : "Selecția a fost actualizată."); }
  }

  async function setCover(assetId: string | null) {
    if (await action({ action: "cover", assetId }, true)) { setCoverOpen(false); notify(assetId ? "Coperta galeriei a fost actualizată." : "Coperta a fost resetată."); }
  }

  async function saveHighlights(assetIds: string[]) {
    if (await action({ action: "highlights", assetIds: assetIds.slice(0, 6) }, true)) { setHighlightOpen(false); notify("Selecția de început a fost salvată."); }
  }

  async function moveItem(sourceId: string, targetId: string) {
    if (sourceId === targetId || mutationRef.current) return;
    const previous = [...items];
    const order = [...items];
    const from = order.findIndex((x) => x.id === sourceId);
    const to = order.findIndex((x) => x.id === targetId);
    if (from < 0 || to < 0) return;
    const [moved] = order.splice(from, 1);
    order.splice(to, 0, moved);
    setItems(order.map((x, index) => ({ ...x, sortOrder: index })));
    const ok = await action({ action: "reorder", itemIds: order.map((x) => x.id) }, true);
    if (!ok) setItems(previous);
  }

  function onReorderPointerDown(event: ReactPointerEvent<HTMLButtonElement>, id: string) {
    if (!organizer || busy) return;
    pointerDragId.current = id;
    event.currentTarget.setPointerCapture?.(event.pointerId);
    event.preventDefault();
    event.stopPropagation();
  }

  function onReorderPointerUp(event: ReactPointerEvent<HTMLButtonElement>) {
    const sourceId = pointerDragId.current;
    pointerDragId.current = null;
    if (!sourceId) return;
    const target = document.elementFromPoint(event.clientX, event.clientY)?.closest<HTMLElement>("[data-gallery-item-id]");
    const targetId = target?.dataset.galleryItemId;
    if (targetId && targetId !== sourceId) moveItem(sourceId, targetId);
    event.preventDefault();
    event.stopPropagation();
  }

  function onViewerTouchStart(event: ReactTouchEvent<HTMLDivElement>) {
    touchStartX.current = event.changedTouches[0]?.clientX ?? null;
  }

  function onViewerTouchEnd(event: ReactTouchEvent<HTMLDivElement>) {
    const start = touchStartX.current;
    touchStartX.current = null;
    const end = event.changedTouches[0]?.clientX;
    if (start === null || typeof end !== "number" || viewerIndex === null || !items.length) return;
    const distance = end - start;
    if (Math.abs(distance) < 46) return;
    const delta = distance > 0 ? -1 : 1;
    setViewerIndex((current) => current === null ? current : (current + delta + items.length) % items.length);
  }

  async function copyLink() {
    try { await navigator.clipboard.writeText(publicUrl); notify("Linkul galeriei a fost copiat."); }
    catch { notify(publicUrl); }
  }

  function openPublic() {
    if (!gallery.isPublic) return notify("Publică Galeria înainte să deschizi experiența publică.");
    window.open(`/e/${props.slug}/gallery`, "_blank", "noopener,noreferrer");
  }

  function downloadQr() {
    if (!qrData) return notify("Publică Galeria înainte să descarci QR-ul.");
    const a = document.createElement("a"); a.href = qrData; a.download = `velora-galerie-${props.slug}-qr.png`; a.click();
  }

  async function copyNotification() {
    const text = `Fotografiile de la nunta noastră sunt gata. Am pregătit Galeria VELORA cu cele mai frumoase momente din ziua noastră.\n\n${publicUrl}`;
    try { await navigator.clipboard.writeText(text); notify("Mesajul a fost copiat."); } catch { notify("Mesajul este pregătit pentru copiere."); }
  }

  function emailNotification() {
    if (!gallery.isPublic) return notify("Publică Galeria înainte să anunți invitații.");
    const subject = encodeURIComponent(`Galeria noastră — ${props.coupleName}`);
    const body = encodeURIComponent(`Fotografiile de la nunta noastră sunt gata.\n\n${publicUrl}`);
    window.location.href = `mailto:?subject=${subject}&body=${body}`;
  }

  return <>
    <style>{galleryV54Styles}</style>
    <main className="vg-gallery">
      <section className="page-head">
        <div><div className="eyebrow">GALERIE EVENIMENT</div><h1>Galerie</h1><p>Fotografiile evenimentului într-un singur album. Încarcă imagini, primește fotografii de la invitați și publică doar ce vrei să apară în galeria evenimentului.</p><div className="theme-row"><span className="theme-chip"><i/>{theme.label}{theme.variantLabel !== "Original" ? ` · ${theme.variantLabel}` : ""} · sincronizat</span></div></div>
        <div className="actions"><button className="btn" onClick={openPublic}><Icon name="external"/>Preview public</button><button className="btn primary" disabled={busy} onClick={() => inputRef.current?.click()}><Icon name="upload"/>Încarcă fotografii</button></div>
      </section>

      <section className="stats">
        <div className="stat"><span>PUBLICATE</span><b>{publishedItems.length}</b><small>În albumul public</small></div>
        <div className="stat"><span>DE LA INVITAȚI</span><b>{guestCount}</b><small>Fotografii primite</small></div>
        <div className="stat"><span>SPAȚIU</span><b>{storagePercent}%</b><small>{formatBytes(usedBytes)} din {props.currentPlan === "pro" ? "10 GB" : props.currentPlan === "premium" ? "2 GB" : "100 MB"}</small></div>
        <div className="stat"><span>VIZUALIZĂRI</span><b>{views7d}</b><small>În ultimele 7 zile</small></div>
      </section>

      <div className="gallery-layout">
        <section className="panel album-panel">
          <div className="panel-head"><div><h2>Albumul evenimentului</h2><p>Fotografiile publicate apar automat în experiența invitaților.</p></div><button className={`btn ${organizer ? "active-soft" : ""}`} disabled={busy} onClick={() => { setOrganizer(!organizer); setSelected(new Set()); }}><Icon name="move"/>{organizer ? "Închide organizarea" : "Organizează"}</button></div>

          <label className="upload-zone">
            <div className="upload-copy"><div className="upload-icon"><Icon name="upload"/></div><div><b>Adaugă fotografii</b><span>JPG, PNG sau WEBP · poți selecta mai multe imagini · maximum 8 MB / imagine</span></div></div>
            <button type="button" className="btn" disabled={busy} onClick={(e) => { e.preventDefault(); inputRef.current?.click(); }}><Icon name="image"/>Alege fișiere</button>
            <input ref={inputRef} type="file" accept="image/jpeg,image/png,image/webp" multiple onChange={(e) => upload(e.target.files)}/>
          </label>
          {progress > 0 && <div className="upload-progress"><i style={{ width: `${progress}%` }}/></div>}

          {organizer && <div className="organizer-help"><span><Icon name="move"/></span><div><b>Mod organizare</b><p>Trage fotografiile pentru a schimba ordinea sau selectează mai multe pentru acțiuni rapide.</p></div></div>}
          {pendingCount > 0 && <div className="moderation-banner show"><div className="moderation-banner-copy"><div className="moderation-banner-icon">!</div><div><b>{pendingCount} fotografii așteaptă aprobarea</b><p>Fotografiile invitaților nu apar public până când nu le aprobi.</p></div></div><button onClick={() => setFilter("pending")}>Vezi fotografiile</button></div>}

          <div className="gallery-toolbar">
            {([['all','Toate'],['owner','Încărcate de noi'],['guest','De la invitați'],['favorites','Favorite']] as const).map(([key, label]) => <button key={key} className={`filter ${filter === key ? "active" : ""}`} onClick={() => setFilter(key)}>{key === "favorites" && <Icon name="heart"/>}{label}</button>)}
          </div>

          {organizer && <div className={`organizer-dock ${selected.size ? "show" : ""}`}><div className="organizer-dock-left"><span>{selected.size} selectate</span><button onClick={() => setSelected(new Set(visible.map((x) => x.id)))}>Selectează tot</button><button onClick={() => setSelected(new Set())}>Anulează</button></div><div className="organizer-dock-actions"><button disabled={busy} onClick={() => bulk("favorite")}><Icon name="heart"/>Favorite</button><button disabled={busy} onClick={() => bulk("hide")}><Icon name="eyeOff"/>Ascunde</button><button disabled={busy} onClick={() => bulk("publish")}><Icon name="check"/>Publică</button><button className="danger" disabled={busy} onClick={() => bulk("delete")}><Icon name="trash"/>Șterge</button></div></div>}

          <div className="photo-grid">
            {visible.length === 0 ? <div className="gallery-empty">Nu există fotografii în această categorie.</div> : visible.map((item) => {
              const media = `/api/weddings/${props.weddingId}/gallery/media/${item.assetId}`;
              const isCover = item.assetId === gallery.coverAssetId;
              const classes = ["photo-card", organizer ? "organize-mode" : "", selected.has(item.id) ? "selected" : "", item.status === "pending" ? "pending" : "", item.status === "rejected" ? "hidden-photo" : "", isCover ? "cover-photo" : ""].filter(Boolean).join(" ");
              return <div key={item.id} data-gallery-item-id={item.id} className={classes} draggable={organizer && !busy} onDragStart={() => { dragId.current = item.id; }} onDragOver={(e) => organizer && e.preventDefault()} onDrop={(e) => { e.preventDefault(); if (organizer && dragId.current) moveItem(dragId.current, item.id); dragId.current = null; }}>
                {organizer && <button className="photo-select" disabled={busy} onClick={() => toggleSelect(item.id)} aria-label="Selectează">{selected.has(item.id) ? <Icon name="check"/> : null}</button>}
                {organizer && <button type="button" className="photo-drag-handle" disabled={busy} aria-label="Mută fotografia" onPointerDown={(event) => onReorderPointerDown(event, item.id)} onPointerUp={onReorderPointerUp} onPointerCancel={() => { pointerDragId.current = null; }}><Icon name="move"/>Mută</button>}
                <button className="photo-open" onClick={() => organizer ? toggleSelect(item.id) : setViewerIndex(items.findIndex((x) => x.id === item.id))} aria-label="Deschide fotografia"/>
                <img src={media} alt={item.caption || "Fotografie galerie"} loading="lazy" decoding="async"/>
                <div className="photo-admin-actions">
                  {item.status === "pending" && <button disabled={busy} title="Aprobă" onClick={() => action({ action: "status", itemId: item.id, status: "published" }, true)}><Icon name="check"/></button>}
                  <button disabled={busy} className={item.favorite ? "active" : ""} title="Favorite" onClick={() => action({ action: "favorite", itemId: item.id, favorite: !item.favorite }, true)}><Icon name="heart"/></button>
                  {item.status === "published" && <button disabled={busy} title="Folosește drept copertă" onClick={() => setCover(item.assetId)}><Icon name="cover"/></button>}
                  <button disabled={busy} title={item.status === "rejected" ? "Publică" : "Ascunde"} onClick={() => action({ action: "status", itemId: item.id, status: item.status === "rejected" ? "published" : "rejected" }, true)}><Icon name={item.status === "rejected" ? "eye" : "eyeOff"}/></button>
                </div>
                <div className="photo-meta"><span className="photo-source-badge">{item.source === "guest" ? "Invitat" : item.source === "studio" ? "Studio" : "Fotograf oficial"}</span><b>{item.favorite ? "♥" : "♡"}</b></div>
              </div>;
            })}
          </div>
        </section>

        <aside className="side-stack">
          <section className="panel"><div className="panel-head"><div><h2>Galerie publică</h2><p>Controlezi ce pot vedea și face invitații.</p></div></div><div className="settings">
            <Setting label="Galerie vizibilă" text="Albumul apare pe pagina evenimentului." on={gallery.isPublic} disabled/>
            <Setting label="Upload de la invitați" text="Invitații pot adăuga fotografii fără cont." on={gallery.allowGuestUploads} disabled={busy} onClick={() => action({ action: "setting", key: "allow_guest_uploads", value: !gallery.allowGuestUploads }, true)}/>
            <Setting label="Aprobare înainte de publicare" text="Dacă este oprit, fotografiile apar direct." on={gallery.moderationEnabled} disabled={busy} onClick={() => action({ action: "setting", key: "moderation_enabled", value: !gallery.moderationEnabled }, true)}/>
            <Setting label="Descărcare fotografii" text="Permite invitaților să salveze imaginile publicate." on={gallery.allowDownloads} disabled={busy} onClick={() => action({ action: "setting", key: "allow_downloads", value: !gallery.allowDownloads }, true)}/>
          </div></section>

          <section className="panel"><div className="panel-head"><div><h2>Experiența invitatului</h2><p>Preview al galeriei publice.</p></div><button className="btn icon" onClick={openPublic}><Icon name="external"/></button></div><div className="public-preview"><div className="gallery-public-card">
            <div className="gallery-public-cover" style={cover ? { backgroundImage: `linear-gradient(rgba(18,16,14,.12),rgba(18,16,14,.56)),url('/api/weddings/${props.weddingId}/gallery/media/${cover.assetId}')` } : undefined}><span>{props.eventDateLabel.toUpperCase()}{props.city ? ` · ${props.city.toUpperCase()}` : ""}</span><h3>{props.coupleName}</h3><p>Momente surprinse de noi și de cei dragi.</p><div className="public-gallery-entry"><Icon name="grid"/>Vezi galeria</div></div>
            <div className="gallery-public-body"><div className="gallery-public-top"><div><b>Galeria noastră</b><small>{publishedItems.length} fotografii publicate</small></div><button className="btn icon" onClick={openPublic}><Icon name="external"/></button></div><div className="public-mosaic">{publishedItems.slice(0, 3).map((x) => <button key={x.id} onClick={() => setViewerIndex(items.findIndex((y) => y.id === x.id))}><img src={`/api/weddings/${props.weddingId}/gallery/media/${x.assetId}`} alt="" loading="lazy" decoding="async"/></button>)}</div><div className="public-gallery-actions"><button onClick={openPublic}>Vezi galeria</button><button className="primary" onClick={openPublic}><Icon name="upload"/>Adaugă fotografie</button></div></div>
          </div></div></section>

          <section className="panel gallery-lifecycle-panel"><div className="panel-head"><div><h2>Publicarea galeriei</h2><p>Galeria rămâne privată până când fotografiile sunt gata.</p></div><span className={`gallery-state-chip ${gallery.isPublic ? "live" : ""}`}>{gallery.isPublic ? "● Publicată" : "● Pregătire"}</span></div><div className="gallery-lifecycle"><Life n="1" title="Eveniment încheiat" text={props.eventDateLabel} done/><div className="lifecycle-line"/><Life n="2" title="Încarcă fotografiile" text="Adaugă selecția primită de la fotograf." active={!gallery.isPublic}/><div className="lifecycle-line"/><Life n="3" title="Publică Galeria" text="Devine vizibilă invitaților doar când alegi tu." active={gallery.isPublic}/></div><div className={`publish-gallery-box ${gallery.isPublic ? "published" : ""}`}><div><span>{gallery.isPublic ? "GALERIA ESTE PUBLICĂ" : "GALERIA ESTE PRIVATĂ"}</span><b>{gallery.isPublic ? "Invitații pot vedea albumul" : "Invitații nu o pot vedea încă"}</b><p>{gallery.isPublic ? "Orice modificare a fotografiilor publicate este reflectată automat." : "Poți încărca și organiza fotografiile în liniște. Când albumul este gata, publică-l cu un singur click."}</p></div><button className={`btn ${gallery.isPublic ? "" : "primary"}`} disabled={busy} onClick={() => action({ action: "publish", value: !gallery.isPublic }, true).then((ok) => ok && notify(gallery.isPublic ? "Galeria a revenit pe privat." : "Galeria a fost publicată."))}>{gallery.isPublic ? "Treci pe privat" : "Publică Galeria"}</button></div></section>

          <section className={`panel guest-access-panel ${gallery.isPublic ? "" : "private-mode"}`}><div className="panel-head"><div><h2>Acces invitați</h2><p>Galeria publică poate fi deschisă direct din invitație, prin link sau cod QR.</p></div><span className={`status-chip-public ${gallery.isPublic ? "" : "private"}`}><i/>{gallery.isPublic ? "Publică" : "Privată"}</span></div>{gallery.isPublic && <><div className="guest-access-main"><div className="guest-access-copy"><span>LINK PUBLIC</span><div className="public-link-row"><code>{publicUrl}</code><button className="btn icon" onClick={copyLink}><Icon name="copy"/></button></div><div className="guest-access-actions"><button className="btn primary" onClick={openPublic}><Icon name="external"/>Deschide galeria publică</button><button className="btn" onClick={downloadQr}><Icon name="download"/>Cod QR</button></div></div><div className="guest-access-qr">{qrData ? <img src={qrData} alt="Cod QR Galerie"/> : <div className="qr-loading">QR</div>}</div></div><div className="guest-access-settings"><Setting label="Arată Galeria în invitație" text="Invitații vor vedea butonul Galerie în pagina evenimentului." on={gallery.showInInvitation} disabled={busy} onClick={() => action({ action: "setting", key: "show_in_invitation", value: !gallery.showInInvitation }, true)}/><Setting label="Acces prin link direct" text="Oricine are linkul poate deschide Galeria fără cont." on={true} disabled/></div></>}</section>

          <section className="panel highlights-panel"><div className="panel-head"><div><h2>Selecția de început</h2><p>Alege până la 6 fotografii care vor deschide galeria publică.</p></div><span className="highlight-count-chip">{gallery.highlightAssetIds.length} / 6</span></div><div className="highlight-strip">{highlightItems.length ? highlightItems.map((x) => <button key={x.id} onClick={() => setHighlightOpen(true)}><img src={`/api/weddings/${props.weddingId}/gallery/media/${x.assetId}`} alt="Highlight" loading="lazy" decoding="async"/></button>) : <button className="highlight-empty" onClick={() => setHighlightOpen(true)}><Icon name="image"/>Alege fotografii</button>}</div><div className="highlight-actions"><button className="btn" onClick={() => setHighlightOpen(true)}>Gestionează selecția</button><button className="btn icon" onClick={() => saveHighlights([])}><Icon name="refresh"/></button></div></section>

          <section className="panel gallery-notify-panel"><div className="panel-head"><div><h2>Anunță invitații</h2><p>După publicare, poți anunța invitații că fotografiile sunt disponibile.</p></div><span className={`notify-ready-chip ${gallery.isPublic ? "ready" : ""}`}>{gallery.isPublic ? "Gata de trimis" : "Disponibil după publicare"}</span></div><div className={`notify-content ${gallery.isPublic ? "" : "locked"}`}><div className="notify-message-preview"><span>MESAJ</span><p>Fotografiile de la nunta noastră sunt gata. Am pregătit Galeria VELORA cu cele mai frumoase momente din ziua noastră.</p><div className="notify-link-preview">{publicUrl}</div></div><div className="notify-actions"><button className="notify-action" onClick={emailNotification}><Icon name="mail"/><div><b>Email</b><small>Deschide un mesaj pregătit.</small></div></button><button className="notify-action" onClick={copyNotification}><Icon name="copy"/><div><b>Copiază mesajul</b><small>Pentru WhatsApp, Messenger sau SMS.</small></div></button></div></div></section>

          <section className="panel gallery-theme-sync-panel"><div className="gallery-theme-sync-inner"><span>TEMA GALERIEI LIVE</span><h3>{theme.label}</h3><p>{theme.variantLabel !== "Original" ? `${theme.variantLabel} · ` : ""}{props.themeSource === "published" ? "sincronizată din invitația publicată" : props.themeSource === "draft" ? "draft detectat — galeria live folosește doar tema publicată" : "stil implicit VELORA"}. Tema se aplică exclusiv paginii publice văzute de invitați; Dashboard-ul rămâne neutru.</p><div className="gallery-theme-sync-list"><div>Public: tipografie</div><div>Public: paletă</div><div>Public: decor</div><div>Public: viewer</div></div></div></section>

          <section className="panel gallery-cover-panel"><div className="panel-head"><div><h2>Coperta galeriei</h2><p>Imaginea principală a galeriei publice.</p></div><span className="theme-chip"><i/>{theme.label}</span></div><div className="cover-preview" style={cover ? { backgroundImage: `linear-gradient(rgba(18,16,14,.08),rgba(18,16,14,.58)),url('/api/weddings/${props.weddingId}/gallery/media/${cover.assetId}')` } : undefined}><div className="cover-preview-overlay"><span>{gallery.coverMode === "manual" ? "COPERTĂ MANUALĂ" : "COPERTĂ ACTIVĂ"}</span><b>{props.coupleName}</b><small>{props.eventDateLabel}{props.city ? ` · ${props.city}` : ""}</small></div></div><div className="cover-actions"><button className="btn" disabled={!publishedItems.length} onClick={() => setCoverOpen(true)}>Schimbă fotografia</button><button className="btn icon" onClick={() => setCover(null)}><Icon name="refresh"/></button></div><div className="theme-inherited"><span>✦</span><div><b>Copertă galerie independentă</b><p>Fotografia rămâne alegerea ta manuală. Tema {theme.label} se aplică doar galeriei publice, nu interfeței de administrare.</p></div></div></section>
        </aside>
      </div>
    </main>

    {coverOpen && <Picker title="Alege fotografia de copertă" text="Poți schimba oricând fotografia principală fără să modifici ordinea albumului." items={publishedItems} weddingId={props.weddingId} selected={gallery.coverAssetId ? [gallery.coverAssetId] : []} max={1} onClose={() => setCoverOpen(false)} onSave={(ids) => setCover(ids[0] || null)}/>} 
    {highlightOpen && <Picker title="Alege fotografiile principale" text="Primele imagini văzute de invitați. Poți selecta maximum 6." items={publishedItems} weddingId={props.weddingId} selected={gallery.highlightAssetIds} max={6} onClose={() => setHighlightOpen(false)} onSave={saveHighlights}/>} 

    {viewerIndex !== null && items[viewerIndex] && <div className="photo-viewer-modal show" role="dialog" aria-modal="true" aria-label={`Galerie · fotografia ${viewerIndex + 1} din ${items.length}`} onClick={() => setViewerIndex(null)}><div className="photo-viewer-shell" onClick={(e) => e.stopPropagation()}><div className="photo-viewer-top"><div className="photo-viewer-meta"><span>GALERIE</span><b>{items[viewerIndex].source === "guest" ? "Invitat" : "Fotograf oficial"}</b></div><div className="photo-viewer-actions"><button disabled={busy} aria-label="Favorite" onClick={() => action({ action: "favorite", itemId: items[viewerIndex].id, favorite: !items[viewerIndex].favorite }, true)}><Icon name="heart"/></button><a aria-label="Descarcă fotografia" href={`/api/weddings/${props.weddingId}/gallery/media/${items[viewerIndex].assetId}?download=1`} target="_blank" rel="noreferrer"><Icon name="download"/></a><button aria-label="Închide vizualizarea" onClick={() => setViewerIndex(null)}><Icon name="x"/></button></div></div><div className="photo-viewer-stage" onTouchStart={onViewerTouchStart} onTouchEnd={onViewerTouchEnd}><button className="viewer-nav" aria-label="Fotografia anterioară" onClick={() => setViewerIndex((viewerIndex - 1 + items.length) % items.length)}><Icon name="arrowLeft"/></button><div className="photo-viewer-media"><img src={`/api/weddings/${props.weddingId}/gallery/media/${items[viewerIndex].assetId}`} alt="Fotografie galerie" decoding="async"/></div><button className="viewer-nav" aria-label="Fotografia următoare" onClick={() => setViewerIndex((viewerIndex + 1) % items.length)}><Icon name="arrowRight"/></button></div><div className="photo-viewer-bottom viewer-bottom-rich"><div className="viewer-bottom-main"><div className="pill">{props.coupleName}</div><div className="photo-viewer-counter">{viewerIndex + 1} / {items.length}</div><div className="pill"><Icon name="heart"/>Favorite</div></div><div className="viewer-thumbs">{items.map((x, i) => <button key={x.id} className={i === viewerIndex ? "active" : ""} onClick={() => setViewerIndex(i)}><img src={`/api/weddings/${props.weddingId}/gallery/media/${x.assetId}`} alt="" loading="lazy" decoding="async"/></button>)}</div></div></div></div>}

    <div className={`vg-toast ${toast ? "show" : ""}`}>{toast}</div>
  </>;
}

function Setting({ label, text, on, onClick, disabled }: { label: string; text: string; on: boolean; onClick?: () => void; disabled?: boolean }) {
  return <div className="setting-row"><div><b>{label}</b><span>{text}</span></div><button className={`switch ${on ? "on" : ""}`} disabled={disabled} onClick={onClick} aria-label={label}/></div>;
}

function Life({ n, title, text, done, active }: { n: string; title: string; text: string; done?: boolean; active?: boolean }) {
  return <div className={`lifecycle-step ${done ? "done" : ""} ${active ? "active" : ""}`}><span>{n}</span><div><b>{title}</b><small>{text}</small></div></div>;
}

function Picker({ title, text, items, weddingId, selected, max, onClose, onSave }: { title: string; text: string; items: GalleryItem[]; weddingId: string; selected: string[]; max: number; onClose: () => void; onSave: (ids: string[]) => void | Promise<void> }) {
  const [choice, setChoice] = useState<string[]>(selected);
  function toggle(id: string) {
    if (choice.includes(id)) setChoice(choice.filter((x) => x !== id));
    else if (max === 1) setChoice([id]);
    else if (choice.length < max) setChoice([...choice, id]);
  }
  return <div className="cover-picker-modal show" onClick={onClose}><div className="cover-picker-shell" onClick={(e) => e.stopPropagation()}><div className="cover-picker-head"><div><span>{max === 1 ? "COPERTĂ GALERIE" : "SELECȚIE DE ÎNCEPUT"}</span><h3>{title}</h3><p>{text}</p></div><button onClick={onClose}><Icon name="x"/></button></div><div className={`cover-picker-grid ${max > 1 ? "highlight-picker-grid" : ""}`}>{items.map((x) => <button key={x.id} className={choice.includes(x.assetId) ? "selected active" : ""} onClick={() => toggle(x.assetId)}><img src={`/api/weddings/${weddingId}/gallery/media/${x.assetId}`} alt="Fotografie" loading="lazy" decoding="async"/></button>)}</div><div className="highlight-picker-footer"><span>{choice.length} selectate</span><button className="btn primary" onClick={() => onSave(choice)}>Gata</button></div></div></div>;
}
