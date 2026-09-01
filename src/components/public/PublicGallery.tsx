"use client";

import { useEffect, useMemo, useRef, useState, type TouchEvent } from "react";
import { createGalleryTheme, galleryThemeVars } from "@/components/weddings/GalleryThemeV54";

type Item = { assetId: string; favorite: boolean; caption: string | null; source: string; sortOrder?: number };
type Props = {
  slug: string;
  coupleName: string;
  eventDateLabel: string;
  city: string | null;
  allowGuestUploads: boolean;
  allowDownloads: boolean;
  coverAssetId: string | null;
  highlightAssetIds: string[];
  items: Item[];
  templateKey: string;
  templateVariant: string;
  templateStyle: Record<string, unknown>;
};
type LiveConfig = {
  published: boolean;
  allowGuestUploads: boolean;
  allowDownloads: boolean;
  coverAssetId: string | null;
  highlightAssetIds: string[];
  templateKey: string;
  templateVariant: string;
  templateStyle: Record<string, unknown>;
};
type IconName = "upload" | "x" | "heart" | "download" | "left" | "right" | "share" | "image";

function Icon({ name }: { name: IconName }) {
  const common = { fill: "none", stroke: "currentColor", strokeWidth: 1.9, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  return <svg className="pg-icon" viewBox="0 0 24 24" aria-hidden="true" {...common}>
    {name === "upload" && <><path d="M12 16V4"/><path d="m7 9 5-5 5 5"/><path d="M5 20h14"/></>}
    {name === "x" && <><path d="m6 6 12 12"/><path d="m18 6-12 12"/></>}
    {name === "heart" && <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.6l-1-1a5.5 5.5 0 0 0-7.8 7.8l1 1L12 21l7.8-7.6 1-1a5.5 5.5 0 0 0 0-7.8Z"/>}
    {name === "download" && <><path d="M12 4v11"/><path d="m7 10 5 5 5-5"/><path d="M5 20h14"/></>}
    {name === "left" && <><path d="m15 18-6-6 6-6"/><path d="M9 12h10"/></>}
    {name === "right" && <><path d="m9 18 6-6-6-6"/><path d="M5 12h10"/></>}
    {name === "share" && <><circle cx="18" cy="5" r="2"/><circle cx="6" cy="12" r="2"/><circle cx="18" cy="19" r="2"/><path d="m8 11 8-5M8 13l8 5"/></>}
    {name === "image" && <><rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="8.5" cy="9" r="1.5"/><path d="m21 15-5-5L5 20"/></>}
  </svg>;
}

async function readJson(response: Response) {
  const text = await response.text();
  try { return text ? JSON.parse(text) : { ok: response.ok }; }
  catch { throw new Error(text.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim().slice(0, 220) || `Eroare server (${response.status}).`); }
}

function fallbackUuid() {
  const bytes = new Uint8Array(16);
  if (globalThis.crypto?.getRandomValues) globalThis.crypto.getRandomValues(bytes);
  else for (let i = 0; i < bytes.length; i += 1) bytes[i] = Math.floor(Math.random() * 256);
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
  return `${hex.slice(0,8)}-${hex.slice(8,12)}-${hex.slice(12,16)}-${hex.slice(16,20)}-${hex.slice(20)}`;
}

function gallerySessionId() {
  try {
    const key = "velora_gallery_session";
    const existing = sessionStorage.getItem(key);
    if (existing) return existing;
    const created = fallbackUuid();
    sessionStorage.setItem(key, created);
    return created;
  } catch {
    return fallbackUuid();
  }
}

export default function PublicGallery(props: Props) {
  const [live, setLive] = useState<LiveConfig>({
    published: true,
    allowGuestUploads: props.allowGuestUploads,
    allowDownloads: props.allowDownloads,
    coverAssetId: props.coverAssetId,
    highlightAssetIds: props.highlightAssetIds,
    templateKey: props.templateKey,
    templateVariant: props.templateVariant,
    templateStyle: props.templateStyle,
  });
  const theme = useMemo(() => createGalleryTheme(live.templateKey, live.templateVariant, live.templateStyle), [live.templateKey, live.templateVariant, live.templateStyle]);
  const [items, setItems] = useState(props.items);
  const [viewer, setViewer] = useState<number | null>(null);
  const [favoriteIds, setFavoriteIds] = useState<Set<string>>(new Set());
  const [sheet, setSheet] = useState(false);
  const [draft, setDraft] = useState<File[]>([]);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState("");
  const input = useRef<HTMLInputElement>(null);
  const sessionId = useRef("");
  const lastViewedAsset = useRef<string | null>(null);
  const refreshPromiseRef = useRef<Promise<void> | null>(null);
  const pollingPausedRef = useRef(false);
  const touchStartX = useRef<number | null>(null);

  pollingPausedRef.current = viewer !== null || sheet || uploading;

  const cover = items.find((x) => x.assetId === live.coverAssetId) || items[0] || null;
  const highlights = useMemo(() => {
    const exact = live.highlightAssetIds.map((id) => items.find((x) => x.assetId === id)).filter(Boolean) as Item[];
    return exact.length ? exact.slice(0, 6) : items.filter((x) => x.favorite).slice(0, 6);
  }, [items, live.highlightAssetIds]);

  const media = (id: string, download = false) => `/api/public/gallery/${props.slug}/media/${id}${download ? "?download=1" : ""}`;

  async function track(eventType: "open" | "photo_view" | "download", assetId?: string) {
    try {
      await fetch(`/api/public/gallery/${props.slug}/event`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ eventType, assetId: assetId || null, sessionId: sessionId.current || null }),
        keepalive: true,
      });
    } catch {}
  }

  useEffect(() => {
    sessionId.current = gallerySessionId();
    track("open");
  }, [props.slug]);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(`velora:gallery:favorites:${props.slug}`);
      const stored = raw ? JSON.parse(raw) : [];
      if (Array.isArray(stored)) setFavoriteIds(new Set(stored.filter((value) => typeof value === "string")));
    } catch {}
  }, [props.slug]);

  useEffect(() => {
    const allowed = new Set(items.map((item) => item.assetId));
    setFavoriteIds((current) => {
      const next = new Set(Array.from(current).filter((id) => allowed.has(id)));
      if (next.size === current.size) return current;
      try { window.localStorage.setItem(`velora:gallery:favorites:${props.slug}`, JSON.stringify(Array.from(next))); } catch {}
      return next;
    });
  }, [items, props.slug]);

  useEffect(() => {
    const previous = document.body.style.overflow;
    if (viewer !== null || sheet) document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = previous; };
  }, [viewer, sheet]);

  useEffect(() => {
    function move(delta: number) {
      setViewer((current) => {
        if (current === null || !items.length) return current;
        return (current + delta + items.length) % items.length;
      });
    }
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        if (sheet && !uploading) setSheet(false);
        else if (viewer !== null) setViewer(null);
        return;
      }
      if (viewer === null) return;
      if (event.key === "ArrowLeft") move(-1);
      if (event.key === "ArrowRight") move(1);
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [items.length, sheet, uploading, viewer]);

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
  }, [props.slug]);

  useEffect(() => {
    if (viewer === null || !items[viewer]) return;
    const assetId = items[viewer].assetId;
    if (lastViewedAsset.current === assetId) return;
    lastViewedAsset.current = assetId;
    track("photo_view", assetId);
  }, [viewer, items]);

  function choose(files: FileList | null) {
    if (!files?.length) return;
    const all = Array.from(files);
    const valid = all.filter((file) => ["image/jpeg", "image/png", "image/webp"].includes(file.type) && file.size <= 8 * 1024 * 1024);
    const selected = valid.slice(0, 8);
    const ignored = all.length - selected.length;
    setDraft(selected);
    setMessage(
      selected.length === 0
        ? "Nu am găsit fotografii valide. Folosește JPG, PNG sau WEBP de maximum 8 MB fiecare."
        : ignored > 0
          ? `${ignored} ${ignored === 1 ? "fișier nu a fost adăugat" : "fișiere nu au fost adăugate"}. Sunt acceptate maximum 8 fotografii JPG, PNG sau WEBP de până la 8 MB.`
          : ""
    );
    setSheet(true);
    if (input.current) input.current.value = "";
  }

  function refresh() {
    if (refreshPromiseRef.current) return refreshPromiseRef.current;
    const task = (async () => {
      const response = await fetch(`/api/public/gallery/${props.slug}`, { cache: "no-store" });
      const data = await readJson(response);
      if (!response.ok) throw new Error(data.error || "Galeria nu a putut fi actualizată.");
      if (!data?.ok || data.published === false) {
        setLive((current) => ({ ...current, published: false, allowGuestUploads: false, allowDownloads: false }));
        setItems([]);
        setViewer(null);
        setSheet(false);
        return;
      }
      setLive((current) => ({
        published: true,
        allowGuestUploads: data.allowGuestUploads !== false,
        allowDownloads: data.allowDownloads !== false,
        coverAssetId: typeof data.coverAssetId === "string" ? data.coverAssetId : null,
        highlightAssetIds: Array.isArray(data.highlightAssetIds) ? data.highlightAssetIds.map(String).slice(0, 6) : [],
        templateKey: typeof data.templateKey === "string" ? data.templateKey : current.templateKey,
        templateVariant: typeof data.templateVariant === "string" ? data.templateVariant : current.templateVariant,
        templateStyle: data.templateStyle && typeof data.templateStyle === "object" ? data.templateStyle : current.templateStyle,
      }));
      setItems(Array.isArray(data.items) ? data.items : []);
    })();
    refreshPromiseRef.current = task;
    task.finally(() => {
      if (refreshPromiseRef.current === task) refreshPromiseRef.current = null;
    });
    return task;
  }

  function moveViewer(delta: number) {
    setViewer((current) => {
      if (current === null || !items.length) return current;
      return (current + delta + items.length) % items.length;
    });
  }

  function onViewerTouchStart(event: TouchEvent<HTMLDivElement>) {
    touchStartX.current = event.changedTouches[0]?.clientX ?? null;
  }

  function onViewerTouchEnd(event: TouchEvent<HTMLDivElement>) {
    const start = touchStartX.current;
    touchStartX.current = null;
    const end = event.changedTouches[0]?.clientX;
    if (start === null || typeof end !== "number") return;
    const distance = end - start;
    if (Math.abs(distance) < 46) return;
    moveViewer(distance > 0 ? -1 : 1);
  }

  function toggleFavorite(assetId: string) {
    setFavoriteIds((old) => {
      const next = new Set(old);
      next.has(assetId) ? next.delete(assetId) : next.add(assetId);
      try { window.localStorage.setItem(`velora:gallery:favorites:${props.slug}`, JSON.stringify(Array.from(next))); } catch {}
      return next;
    });
  }

  async function upload() {
    if (!draft.length || uploading) return;
    const queue = [...draft];
    setUploading(true);
    setMessage("");
    let pending = false;
    let uploaded = 0;
    try {
      for (const file of queue) {
        const response = await fetch(`/api/public/gallery/${props.slug}/upload?name=${encodeURIComponent(file.name)}`, {
          method: "POST", headers: { "Content-Type": file.type, "X-Velora-Upload": "gallery-guest" }, body: file,
        });
        const data = await readJson(response);
        if (!response.ok || !data.ok) throw new Error(data.error || `Nu am putut încărca ${file.name}.`);
        pending = pending || Boolean(data.pending);
        uploaded += 1;
        setDraft((current) => current.filter((candidate) => candidate !== file));
      }
      setMessage(pending ? "Fotografiile au fost trimise și așteaptă aprobarea mirilor." : "Fotografiile au fost adăugate în galerie.");
      if (!pending) await refresh();
      setTimeout(() => { setSheet(false); setMessage(""); }, 1600);
    } catch (error) {
      const detail = error instanceof Error ? error.message : "Upload nereușit.";
      setMessage(uploaded ? `${uploaded} ${uploaded === 1 ? "fotografie a fost încărcată" : "fotografii au fost încărcate"}. ${detail} Poți retrimite doar fișierele rămase.` : detail);
      if (uploaded && !pending) await refresh().catch(() => undefined);
    } finally {
      setUploading(false);
    }
  }

  function recordDownload(assetId: string) {
    track("download", assetId);
  }

  function shareCurrent() {
    if (viewer === null || !items[viewer]) return;
    const url = `${window.location.origin}${media(items[viewer].assetId)}`;
    if (navigator.share) navigator.share({ title: `${props.coupleName} · Galerie`, url }).catch(() => undefined);
    else navigator.clipboard?.writeText(url).catch(() => undefined);
  }

  if (!live.published) {
    return <main className={`pg-root pg-theme theme-${theme.themeId} template-${theme.templateKey} variant-${theme.variant || "default"}`} style={galleryThemeVars(theme)} data-gallery-theme={theme.themeId}>
      <style>{css}</style>
      <div className="pg-unavailable"><div className="pg-brand">VELORA<span>.</span></div><Icon name="image"/><h1>Galeria este momentan privată</h1><p>Gazdele au oprit temporar accesul public. Poți reveni în invitația evenimentului.</p><a href={`/e/${props.slug}`}>Înapoi la invitație</a></div>
    </main>;
  }

  return <main className={`pg-root pg-theme theme-${theme.themeId} template-${theme.templateKey} variant-${theme.variant || "default"}`} style={galleryThemeVars(theme)} data-gallery-theme={theme.themeId}>
    <style>{css}</style>
    <header className="pg-top"><div className="pg-brand">VELORA<span>.</span></div><small>GALERIE · {props.coupleName.toUpperCase()}</small><div>{live.allowGuestUploads && <button onClick={() => setSheet(true)} aria-label="Adaugă fotografie"><Icon name="upload"/></button>}</div></header>
    <div className="pg-scroll">
      <section className="pg-hero" style={cover ? { backgroundImage: `linear-gradient(var(--vg-theme-overlay-top),var(--vg-theme-overlay-bottom)),url('${media(cover.assetId)}')` } : undefined}>
        <div><span>{props.eventDateLabel.toUpperCase()}{props.city ? ` · ${props.city.toUpperCase()}` : ""}</span><h1>Galeria noastră</h1><p>Momente surprinse de noi și de cei dragi. O colecție vie a zilei noastre, adunată într-un singur loc.</p><div className="pg-hero-actions"><button onClick={() => document.getElementById("album")?.scrollIntoView({ behavior: "smooth" })}>Vezi fotografiile</button>{live.allowGuestUploads && <button onClick={() => setSheet(true)}><Icon name="upload"/>Adaugă o fotografie</button>}</div></div>
      </section>

      <main className="pg-content" id="album">
        {highlights.length > 0 && <section className="pg-highlights-section"><div className="pg-section-head"><span>SELECȚIA NOASTRĂ</span><h2>Momente preferate</h2></div><div className="pg-highlights">{highlights.slice(0,5).map((item) => <button key={item.assetId} onClick={() => setViewer(items.findIndex((x) => x.assetId === item.assetId))}><img src={media(item.assetId)} alt={item.caption || "Moment preferat"} loading="lazy" decoding="async"/></button>)}</div></section>}
        <div className="pg-toolbar"><div><h2>Amintiri din eveniment</h2><p>{items.length} fotografii · actualizată recent</p></div><div className="pg-toolbar-actions">{live.allowGuestUploads && <button className="primary" onClick={() => setSheet(true)}><Icon name="upload"/>Adaugă fotografie</button>}</div></div>
        {items.length > 0 ? <div className="pg-grid">{items.map((item, index) => <button className="pg-item" key={item.assetId} onClick={() => setViewer(index)}><img src={media(item.assetId)} alt={item.caption || "Fotografie eveniment"} loading="lazy" decoding="async"/><div><span>{item.source === "guest" ? "Invitat" : "Fotograf oficial"}</span><b>{favoriteIds.has(item.assetId) ? "♥" : "♡"}</b></div></button>)}</div> : <div className="pg-empty"><Icon name="image"/><h3>Galeria este pregătită</h3><p>Fotografiile publicate vor apărea aici automat.</p>{live.allowGuestUploads && <button onClick={() => setSheet(true)}><Icon name="upload"/>Adaugă prima fotografie</button>}</div>}
      </main>
    </div>

    {viewer !== null && items[viewer] && <div className="pg-viewer" role="dialog" aria-modal="true" aria-label={`Galerie · fotografia ${viewer + 1} din ${items.length}`}><div className="pg-viewer-top"><div><span>GALERIE</span><b>{items[viewer].source === "guest" ? "Invitat" : "Fotograf oficial"}</b></div><div><button aria-label="Adaugă la favorite" onClick={() => toggleFavorite(items[viewer].assetId)}><Icon name="heart"/></button>{live.allowDownloads && <a aria-label="Descarcă fotografia" href={media(items[viewer].assetId, true)} onClick={() => recordDownload(items[viewer].assetId)}><Icon name="download"/></a>}<button aria-label="Distribuie fotografia" onClick={shareCurrent}><Icon name="share"/></button><button aria-label="Închide vizualizarea" onClick={() => setViewer(null)}><Icon name="x"/></button></div></div><div className="pg-viewer-stage" onTouchStart={onViewerTouchStart} onTouchEnd={onViewerTouchEnd}><button className="pg-nav" aria-label="Fotografia anterioară" onClick={() => moveViewer(-1)}><Icon name="left"/></button><img src={media(items[viewer].assetId)} alt="Fotografie galerie" decoding="async"/><button className="pg-nav" aria-label="Fotografia următoare" onClick={() => moveViewer(1)}><Icon name="right"/></button></div><div className="pg-viewer-bottom"><div className="pg-viewer-main"><span className="pg-pill">{props.coupleName}</span><b>{viewer + 1} / {items.length}</b><span className="pg-pill"><Icon name="heart"/>{favoriteIds.has(items[viewer].assetId) ? "Favorită" : "Favorite"}</span></div><div className="pg-thumbs">{items.map((item, i) => <button key={item.assetId} aria-label={`Deschide fotografia ${i + 1}`} className={i === viewer ? "active" : ""} onClick={() => setViewer(i)}><img src={media(item.assetId)} alt="" loading="lazy" decoding="async"/></button>)}</div></div></div>}

    {sheet && <div className="pg-sheet" onClick={() => !uploading && setSheet(false)}><div className="pg-sheet-card" role="dialog" aria-modal="true" aria-label="Adaugă fotografii în galerie" onClick={(e) => e.stopPropagation()}><span>GALERIA EVENIMENTULUI</span><h3>Adaugă o fotografie</h3><p>Poți contribui la album direct de pe telefon. Fotografiile sunt publicate automat dacă gazdele nu au activat moderarea.</p><button className="pg-drop" onClick={() => input.current?.click()}><Icon name="image"/><div><b>Alege fotografii</b><small>JPG, PNG sau WEBP · maximum 8</small></div></button><input ref={input} type="file" multiple accept="image/jpeg,image/png,image/webp" onChange={(e) => choose(e.target.files)}/>{draft.length > 0 && <div className="pg-selected">{draft.map((file, index) => <div key={`${file.name}-${file.lastModified}`}><span>{file.name}</span><small>{(file.size / 1024 / 1024).toFixed(1)} MB</small><button type="button" aria-label={`Elimină ${file.name}`} disabled={uploading} onClick={() => setDraft((current) => current.filter((_, i) => i !== index))}><Icon name="x"/></button></div>)}</div>}{message && <div className="pg-message">{message}</div>}<div className="pg-sheet-actions"><button disabled={uploading} onClick={() => setSheet(false)}>Renunță</button><button className="primary" disabled={!draft.length || uploading} onClick={upload}>{uploading ? "Se încarcă…" : `Trimite ${draft.length || ""} fotografii`}</button></div></div></div>}
  </main>;
}

const css = String.raw`
.pg-root{--display:"Cormorant Garamond",Georgia,serif;min-height:100vh;background:#fbf8f3;color:#1c1a18;font-family:Inter,system-ui,sans-serif}.pg-root *{box-sizing:border-box}.pg-root button{font:inherit;cursor:pointer}.pg-icon{width:17px;height:17px;display:block}.pg-top{height:68px;position:sticky;top:0;z-index:50;display:grid;grid-template-columns:1fr auto 1fr;align-items:center;padding:0 max(18px,calc((100vw - 1240px)/2));border-bottom:1px solid #e7dfd5;background:rgba(255,253,249,.94);backdrop-filter:blur(14px)}.pg-brand{font:600 28px var(--display)}.pg-brand span{color:#b99b67}.pg-top small{font-size:9px;font-weight:900;letter-spacing:.13em;color:#8a7a68}.pg-top>div:last-child{display:flex;justify-content:flex-end}.pg-top button{width:42px;height:42px;display:grid;place-items:center;border:1px solid #dfd6cb;border-radius:50%;background:#fff;color:#2b2723}.pg-scroll{min-height:calc(100vh - 68px)}.pg-hero{min-height:520px;padding:48px max(28px,calc((100vw - 1180px)/2));display:flex;align-items:flex-end;color:#fff;background:linear-gradient(145deg,#72555e,#d6acb8);background-size:cover;background-position:center;position:relative;overflow:hidden}.pg-hero:after{content:"";position:absolute;inset:0;background:linear-gradient(to top,rgba(25,16,18,.55),rgba(25,16,18,.04) 65%)}.pg-hero>div{position:relative;z-index:2;max-width:720px}.pg-hero span{font-size:9px;font-weight:900;letter-spacing:.15em}.pg-hero h1{margin:10px 0 0;font:600 clamp(58px,8vw,96px)/.9 var(--display)}.pg-hero p{max-width:58ch;margin:16px 0 0;color:rgba(255,255,255,.84);font-size:14px;line-height:1.6}.pg-hero-actions{display:flex;gap:8px;margin-top:20px;flex-wrap:wrap}.pg-hero-actions button{min-height:44px;padding:0 15px;border:1px solid rgba(255,255,255,.62);border-radius:11px;background:rgba(255,255,255,.93);color:#2a2422;font-size:11px;font-weight:850;display:inline-flex;align-items:center;gap:7px}.pg-hero-actions button+button{background:rgba(20,18,17,.72);color:#fff;border-color:rgba(255,255,255,.16);backdrop-filter:blur(8px)}.pg-content{max-width:1180px;margin:0 auto;padding:38px 24px 80px}.pg-highlights-section{margin-bottom:32px}.pg-section-head>span{color:#a17280;font-size:9px;font-weight:900;letter-spacing:.14em}.pg-section-head h2,.pg-toolbar h2{margin:5px 0 0;font:600 36px/1 var(--display)}.pg-highlights{display:grid;grid-template-columns:1.35fr .65fr .65fr;grid-template-rows:180px 180px;gap:8px;margin-top:14px}.pg-highlights button{border:0;padding:0;border-radius:14px;overflow:hidden;background:#eee;position:relative}.pg-highlights button:first-child{grid-row:1/3}.pg-highlights img{width:100%;height:100%;object-fit:cover;display:block;transition:.3s}.pg-highlights button:hover img{transform:scale(1.018)}.pg-toolbar{display:flex;align-items:end;justify-content:space-between;gap:14px;margin-bottom:14px}.pg-toolbar p{margin:6px 0 0;color:#867c73;font-size:11px}.pg-toolbar-actions{display:flex;gap:7px}.pg-toolbar-actions button{min-height:42px;border:1px solid #ddd4c8;border-radius:11px;background:#fff;padding:0 12px;font-size:10px;font-weight:850;display:inline-flex;align-items:center;gap:6px}.pg-toolbar-actions button.primary{background:#181716;color:#fff;border-color:#181716}.pg-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:9px}.pg-item{position:relative;aspect-ratio:4/5;border:0;padding:0;border-radius:14px;overflow:hidden;background:#eee}.pg-item img{width:100%;height:100%;object-fit:cover;display:block;transition:.3s}.pg-item:hover img{transform:scale(1.018)}.pg-item:after{content:"";position:absolute;left:0;right:0;bottom:0;height:30%;background:linear-gradient(transparent,rgba(0,0,0,.45))}.pg-item>div{position:absolute;z-index:2;left:11px;right:11px;bottom:10px;color:#fff;display:flex;align-items:center;justify-content:space-between}.pg-item span{font-size:9px;font-weight:750}.pg-item b{width:28px;height:28px;display:grid;place-items:center;border-radius:50%;background:rgba(255,255,255,.92);color:#28231f}.pg-viewer{position:fixed;inset:0;z-index:200;background:rgba(12,11,10,.97);color:#fff;display:grid;grid-template-rows:auto minmax(0,1fr) auto}.pg-viewer-top{min-height:66px;padding:10px 16px;display:flex;align-items:center;justify-content:space-between;border-bottom:1px solid rgba(255,255,255,.08)}.pg-viewer-top>div:first-child span{display:block;color:#bda98b;font-size:8px;font-weight:900;letter-spacing:.14em}.pg-viewer-top>div:first-child b{display:block;margin-top:3px;font-size:11px}.pg-viewer-top>div:last-child{display:flex;gap:6px}.pg-viewer-top button,.pg-viewer-top a{width:42px;height:42px;display:grid;place-items:center;border:1px solid rgba(255,255,255,.12);border-radius:50%;background:#242220;color:#fff;text-decoration:none}.pg-viewer-stage{min-height:0;display:grid;grid-template-columns:58px minmax(0,1fr) 58px;align-items:center}.pg-viewer-stage>img{display:block;max-width:100%;max-height:calc(100dvh - 190px);margin:auto;object-fit:contain;box-shadow:0 24px 70px rgba(0,0,0,.35)}.pg-nav{width:46px;height:46px;margin:auto;border:1px solid rgba(255,255,255,.1);border-radius:50%;background:#242220;color:#fff;display:grid;place-items:center}.pg-viewer-bottom{min-height:78px;padding:7px 14px 10px;border-top:1px solid rgba(255,255,255,.08)}.pg-viewer-main{display:flex;align-items:center;justify-content:center;gap:7px}.pg-viewer-main>b{font-size:10px}.pg-pill{min-height:30px;padding:0 10px;border:1px solid rgba(255,255,255,.1);border-radius:999px;display:inline-flex;align-items:center;gap:5px;color:#ddd5cc;font-size:9px}.pg-thumbs{max-width:680px;margin:7px auto 0;display:flex;justify-content:center;gap:5px;overflow:auto;scrollbar-width:none}.pg-thumbs::-webkit-scrollbar{display:none}.pg-thumbs button{flex:0 0 42px;width:42px;height:42px;border:1px solid rgba(255,255,255,.12);border-radius:8px;overflow:hidden;padding:0;background:#272522;opacity:.55}.pg-thumbs button.active{opacity:1;border-color:rgba(255,255,255,.78)}.pg-thumbs img{width:100%;height:100%;object-fit:cover}.pg-sheet{position:fixed;inset:0;z-index:240;background:rgba(19,17,16,.58);backdrop-filter:blur(8px);display:flex;align-items:flex-end;justify-content:center;padding:18px}.pg-sheet-card{width:min(560px,100%);padding:22px;border-radius:22px;background:#fffdf9;box-shadow:0 30px 90px rgba(0,0,0,.3)}.pg-sheet-card>span{color:#a17280;font-size:9px;font-weight:900;letter-spacing:.14em}.pg-sheet-card h3{margin:6px 0 0;font:600 36px/1 var(--display)}.pg-sheet-card>p{margin:9px 0 0;color:#7d746b;font-size:11px;line-height:1.55}.pg-drop{width:100%;min-height:86px;margin-top:15px;padding:13px;border:1px dashed #d5c4ad;border-radius:14px;background:#fffaf3;display:flex;align-items:center;justify-content:center;gap:10px;color:#755b39}.pg-drop .pg-icon{width:23px;height:23px}.pg-drop b,.pg-drop small{display:block;text-align:left}.pg-drop b{font-size:12px}.pg-drop small{margin-top:3px;color:#92826f;font-size:9px}.pg-sheet input{display:none}.pg-selected{max-height:150px;overflow:auto;display:grid;gap:5px;margin-top:10px}.pg-selected>div{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:9px 10px;border:1px solid #e6ddd2;border-radius:9px;background:#fff;font-size:9px}.pg-selected span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.pg-selected small{color:#8a8178}.pg-message{margin-top:10px;padding:10px;border-radius:10px;background:#f4efe8;color:#6d6258;font-size:10px;line-height:1.45}.pg-sheet-actions{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:14px}.pg-sheet-actions button{min-height:44px;border:1px solid #dfd5ca;border-radius:11px;background:#fff;color:#62584f;font-size:10px;font-weight:850}.pg-sheet-actions button.primary{background:#181716;color:#fff;border-color:#181716}.pg-sheet-actions button:disabled{opacity:.45;cursor:not-allowed}
.pg-empty{min-height:280px;border:1px dashed var(--vg-theme-border,#ddd4c8);border-radius:18px;background:var(--vg-theme-surface,#fff);display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:28px}.pg-empty>.pg-icon{width:30px;height:30px;color:var(--vg-theme-accent,#9b7180)}.pg-empty h3{margin:12px 0 0;font:600 28px/1 var(--display)}.pg-empty p{margin:8px 0 0;color:var(--vg-theme-muted,#867c73);font-size:11px}.pg-empty button{min-height:42px;margin-top:16px;padding:0 14px;border:1px solid var(--vg-theme-border,#ddd4c8);border-radius:11px;background:var(--vg-theme-ink,#181716);color:var(--vg-theme-surface,#fff);font-size:10px;font-weight:850;display:inline-flex;align-items:center;gap:7px}.pg-selected>div{grid-template-columns:minmax(0,1fr) auto 28px;display:grid;align-items:center}.pg-selected>div>button{width:28px;height:28px;border:0;border-radius:8px;background:#f6f1ea;color:#675e55;display:grid;place-items:center}.pg-selected>div>button .pg-icon{width:14px;height:14px}
.pg-unavailable{min-height:100dvh;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:32px 20px;background:var(--vg-theme-paper,#fbf8f3);color:var(--vg-theme-ink,#1c1a18)}.pg-unavailable>.pg-brand{margin-bottom:24px}.pg-unavailable>.pg-icon{width:34px;height:34px;color:var(--vg-theme-accent,#a17280)}.pg-unavailable h1{margin:14px 0 0;font:600 clamp(36px,8vw,58px)/.95 var(--display)}.pg-unavailable p{max-width:460px;margin:12px 0 0;color:var(--vg-theme-muted,#867c73);font-size:12px;line-height:1.6}.pg-unavailable a{min-height:44px;margin-top:18px;padding:0 16px;border:1px solid var(--vg-theme-border,#ddd4c8);border-radius:11px;background:var(--vg-theme-ink,#181716);color:var(--vg-theme-surface,#fff);display:inline-flex;align-items:center;text-decoration:none;font-size:10px;font-weight:850}
@media(max-width:760px){.pg-top{grid-template-columns:1fr auto;padding:0 14px}.pg-top small{display:none}.pg-hero{min-height:440px;padding:30px 18px}.pg-hero h1{font-size:58px}.pg-content{padding:25px 14px 60px}.pg-highlights{grid-template-columns:1.2fr .8fr;grid-template-rows:145px 145px}.pg-highlights button:nth-child(n+4){display:none}.pg-toolbar{display:block}.pg-toolbar-actions{margin-top:12px}.pg-toolbar-actions button{width:100%;justify-content:center}.pg-grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:6px}.pg-viewer-stage{grid-template-columns:42px minmax(0,1fr) 42px}.pg-viewer-stage>img{max-height:calc(100dvh - 190px)}.pg-nav{width:36px;height:36px}.pg-viewer-main{justify-content:flex-start;overflow:auto}.pg-thumbs{justify-content:flex-start}.pg-sheet{padding:0}.pg-sheet-card{border-radius:24px 24px 0 0;padding:20px 16px max(20px,env(safe-area-inset-bottom))}}


/* VELORA 9F.2 — public Gallery follows the PUBLISHED Invitation Builder template. */
.pg-root.pg-theme{--display:var(--vg-theme-display,"Cormorant Garamond",Georgia,serif);background:var(--vg-theme-paper);color:var(--vg-theme-ink);font-family:var(--vg-theme-body,Inter,sans-serif)}
.pg-theme .pg-top{border-color:var(--vg-theme-border);background:var(--vg-theme-surface);color:var(--vg-theme-ink)}
.pg-theme .pg-brand{font-family:var(--display)}.pg-theme .pg-brand span{color:var(--vg-theme-accent)}.pg-theme .pg-top small{color:var(--vg-theme-muted)}
.pg-theme .pg-top button{border-color:var(--vg-theme-border);background:var(--vg-theme-surface);color:var(--vg-theme-ink)}
.pg-theme .pg-hero{background-color:var(--vg-theme-paper-alt);font-family:var(--vg-theme-body,Inter,sans-serif)}.pg-theme .pg-hero:before{display:none!important}.pg-theme .pg-hero:after{display:none}.pg-theme .pg-hero h1{font-family:var(--display);color:#fff}.pg-theme .pg-hero span,.pg-theme .pg-hero p{color:rgba(255,255,255,.88)}
.pg-theme .pg-content{color:var(--vg-theme-ink)}
.pg-theme .pg-section-head>span{color:var(--vg-theme-accent)}.pg-theme .pg-toolbar p{color:var(--vg-theme-muted)}
.pg-theme .pg-toolbar-actions button{border-color:var(--vg-theme-border);background:var(--vg-theme-surface);color:var(--vg-theme-ink)}
.pg-theme .pg-toolbar-actions button.primary{background:var(--vg-theme-ink);border-color:var(--vg-theme-ink);color:var(--vg-theme-surface)}
.pg-theme .pg-highlights button,.pg-theme .pg-item{background:var(--vg-theme-paper-alt)}
.pg-theme .pg-item b{background:var(--vg-theme-surface);color:var(--vg-theme-ink)}
.pg-theme .pg-sheet-card{background:var(--vg-theme-surface);color:var(--vg-theme-ink);border:1px solid var(--vg-theme-border)}
.pg-theme .pg-sheet-card>span{color:var(--vg-theme-accent)}.pg-theme .pg-sheet-card>p{color:var(--vg-theme-muted)}
.pg-theme .pg-drop{border-color:var(--vg-theme-border);background:var(--vg-theme-paper-alt);color:var(--vg-theme-accent)}
.pg-theme .pg-drop small,.pg-theme .pg-selected small{color:var(--vg-theme-muted)}
.pg-theme .pg-selected>div{border-color:var(--vg-theme-border);background:var(--vg-theme-paper-alt);color:var(--vg-theme-ink)}
.pg-theme .pg-message{background:var(--vg-theme-paper-alt);color:var(--vg-theme-muted)}
.pg-theme .pg-sheet-actions button{border-color:var(--vg-theme-border);background:var(--vg-theme-surface);color:var(--vg-theme-ink)}
.pg-theme .pg-sheet-actions button.primary{background:var(--vg-theme-ink);border-color:var(--vg-theme-ink);color:var(--vg-theme-surface)}
.pg-theme.template-noir .pg-hero-actions button:first-child{background:rgba(242,235,221,.94);color:#151715}.pg-theme.template-noir .pg-hero-actions button+button{background:rgba(17,18,16,.82);color:#f2ebdd;border-color:rgba(185,165,111,.28)}
.pg-theme.template-noir .pg-grid img,.pg-theme.template-noir .pg-highlights img{box-shadow:inset 0 0 0 1px rgba(185,165,111,.18)}

`;
