"use client";

import { useMemo, useRef, useState } from "react";
import type { ChangeEvent } from "react";
import {
  createGuestbookTheme,
  GuestbookCoverContent,
  GuestbookDecor,
  GuestbookThemeSurface,
  guestbookThemeVars,
  type GuestbookHeroStyle,
} from "@/components/weddings/GuestbookThemeV54";

export type PublicGuestbookContext = {
  ok: boolean;
  available?: boolean;
  coupleName?: string;
  eventDate?: string | null;
  city?: string | null;
  venueName?: string | null;
  templateKey?: string | null;
  templateVariant?: string | null;
  templateStyle?: Record<string, unknown> | null;
  templateTheme?: string | null;
  heroImage?: string | null;
  heroStyle?: GuestbookHeroStyle | null;
  state?: "before" | "live" | "after";
  opensAt?: string | null;
  closesAt?: string | null;
  moderationEnabled?: boolean;
};

type Props = {
  slug: string;
  context: PublicGuestbookContext;
};

type PublicGuestbookIconName = "photo" | "close" | "check" | "send" | "restore";

function PublicIcon({ name, size = 18 }: { name: PublicGuestbookIconName; size?: number }) {
  const common = { width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.9, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, "aria-hidden": true };
  if (name === "photo") return <svg {...common}><rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="8.5" cy="9" r="1.5"/><path d="m21 15-5-5L5 20"/></svg>;
  if (name === "close") return <svg {...common}><path d="M6 6l12 12M18 6 6 18"/></svg>;
  if (name === "check") return <svg {...common}><path d="m5 12 4 4L19 6"/></svg>;
  if (name === "send") return <svg {...common}><path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/></svg>;
  return <svg {...common}><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/></svg>;
}

type GuestPhoto = {
  id: string;
  fileName: string;
  preview: string;
  dataBase64: string;
  mimeType: "image/jpeg";
  width: number;
  height: number;
  size: number;
};

function formatPublicDate(value?: string | null) {
  if (!value) return "Ziua noastră";
  return new Intl.DateTimeFormat("ro-RO", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(`${value}T12:00:00`));
}

function readFileAsDataUrl(file: File) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ""));
    reader.onerror = () => reject(new Error("Fotografia nu a putut fi citită."));
    reader.readAsDataURL(file);
  });
}

function loadImage(src: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error("Fotografia nu a putut fi procesată."));
    image.src = src;
  });
}

function canvasToBlob(canvas: HTMLCanvasElement, quality: number) {
  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error("Fotografia nu a putut fi optimizată."))),
      "image/jpeg",
      quality
    );
  });
}

async function optimizePhoto(file: File): Promise<GuestPhoto> {
  if (!file.type.startsWith("image/")) throw new Error("Alege fotografii JPG, PNG sau WEBP.");
  if (file.size > 10 * 1024 * 1024) throw new Error("Fiecare fotografie poate avea maximum 10 MB.");

  const original = await readFileAsDataUrl(file);
  const image = await loadImage(original);

  let maxSide = 1600;
  let quality = 0.82;
  let finalBlob: Blob | null = null;
  let finalWidth = image.naturalWidth;
  let finalHeight = image.naturalHeight;

  for (let attempt = 0; attempt < 6; attempt += 1) {
    const scale = Math.min(1, maxSide / Math.max(image.naturalWidth, image.naturalHeight));
    finalWidth = Math.max(1, Math.round(image.naturalWidth * scale));
    finalHeight = Math.max(1, Math.round(image.naturalHeight * scale));

    const canvas = document.createElement("canvas");
    canvas.width = finalWidth;
    canvas.height = finalHeight;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Fotografia nu a putut fi procesată.");

    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, finalWidth, finalHeight);
    ctx.drawImage(image, 0, 0, finalWidth, finalHeight);
    finalBlob = await canvasToBlob(canvas, quality);

    if (finalBlob.size <= 780000) break;
    maxSide = Math.max(900, Math.round(maxSide * 0.82));
    quality = Math.max(0.58, quality - 0.07);
  }

  if (!finalBlob || finalBlob.size > 900000) {
    throw new Error("Fotografia este prea mare chiar și după optimizare. Alege o altă imagine.");
  }

  const dataUrl = await readFileAsDataUrl(new File([finalBlob], file.name, { type: "image/jpeg" }));
  const dataBase64 = dataUrl.split(",")[1] || "";

  return {
    id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
    fileName: file.name.replace(/\.[^.]+$/, "") + ".jpg",
    preview: dataUrl,
    dataBase64,
    mimeType: "image/jpeg",
    width: finalWidth,
    height: finalHeight,
    size: finalBlob.size,
  };
}

export default function PublicGuestbook({ slug, context }: Props) {
  const [authorName, setAuthorName] = useState("");
  const [message, setMessage] = useState("");
  const [photos, setPhotos] = useState<GuestPhoto[]>([]);
  const [loading, setLoading] = useState(false);
  const [processingPhotos, setProcessingPhotos] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");
  const fileInput = useRef<HTMLInputElement | null>(null);

  const theme = useMemo(
    () => createGuestbookTheme(context.templateKey || context.templateTheme || "basic", context.templateVariant || "", context.templateStyle || {}, context.heroImage || null, context.heroStyle || null),
    [context.templateKey, context.templateTheme, context.templateVariant, context.templateStyle, context.heroImage, context.heroStyle]
  );
  const themeVars = useMemo(() => guestbookThemeVars(theme), [theme]);
  const state = context.state ?? "before";
  const live = Boolean(context.ok && context.available && state === "live");
  const dateCity = `${formatPublicDate(context.eventDate).toUpperCase()}${context.city ? ` · ${context.city.toUpperCase()}` : ""}`;

  const stateCopy = useMemo(() => {
    if (state === "after") {
      return {
        kicker: "MULȚUMIM",
        title: "Mulțumim pentru amintiri",
        intro: "Guestbook-ul s-a încheiat, iar toate mesajele au rămas păstrate pentru noi.",
      };
    }
    if (state === "before") {
      return {
        kicker: "NE VEDEM CURÂND",
        title: "Guestbook-ul se deschide în ziua evenimentului",
        intro: "Revino în ziua noastră specială și lasă-ne un mesaj sau o fotografie.",
      };
    }
    return {
      kicker: "BINE AI VENIT",
      title: "Lasă-ne o amintire",
      intro: `Scrie un mesaj pentru ${context.coupleName || "miri"} și, dacă dorești, adaugă fotografii din această zi specială.`,
    };
  }, [context.coupleName, state]);

  async function onPhotosSelected(event: ChangeEvent<HTMLInputElement>) {
    const selected = Array.from(event.target.files || []);
    event.target.value = "";
    if (!selected.length) return;

    const remaining = Math.max(0, 6 - photos.length);
    if (remaining === 0) {
      setError("Poți adăuga maximum 6 fotografii.");
      return;
    }

    setProcessingPhotos(true);
    setError(selected.length > remaining ? "Poți adăuga maximum 6 fotografii; am păstrat primele imagini." : "");
    try {
      const next: GuestPhoto[] = [];
      for (const file of selected.slice(0, remaining)) {
        next.push(await optimizePhoto(file));
      }
      setPhotos((current) => [...current, ...next].slice(0, 6));
    } catch (photoError) {
      setError(photoError instanceof Error ? photoError.message : "Fotografiile nu au putut fi procesate.");
    } finally {
      setProcessingPhotos(false);
    }
  }

  async function submit() {
    if (authorName.trim().length < 2) {
      setError("Scrie numele tău.");
      return;
    }
    if (message.trim().length < 2) {
      setError("Scrie câteva cuvinte pentru miri.");
      return;
    }

    setLoading(true);
    setError("");
    try {
      const response = await fetch(`/api/public/guestbook/${encodeURIComponent(slug)}/submit`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          authorName,
          message,
          photos: photos.map((photo) => ({
            mimeType: photo.mimeType,
            dataBase64: photo.dataBase64,
            fileName: photo.fileName,
            width: photo.width,
            height: photo.height,
          })),
        }),
      });
      const result = await response.json();
      if (!response.ok || !result.ok) throw new Error(result.error || "Mesajul nu a putut fi trimis.");
      setSent(true);
      setAuthorName("");
      setMessage("");
      setPhotos([]);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Mesajul nu a putut fi trimis.");
    } finally {
      setLoading(false);
    }
  }

  const coverContent = (
    <GuestbookCoverContent
      coupleName={context.coupleName || "Nunta noastră"}
      dateCity={dateCity}
    />
  );

  return (
    <main className={`gbp-root gb-v54-public-root theme-${theme.themeId}`} style={{ ...themeVars, background: theme.paper, color: theme.templateKey === "noir" ? theme.coverText : theme.ink }} data-guestbook-theme={theme.themeId} data-template-key={theme.templateKey} data-template-variant={theme.variant || "default"}>
      <style>{`
        .gbp-root{min-height:100vh;padding:24px 16px 36px;font-family:Inter,ui-sans-serif,system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif}
        .gbp-shell{width:min(1080px,100%);min-height:calc(100vh - 60px);margin:0 auto;display:grid;grid-template-columns:.9fr 1.1fr;overflow:hidden;border:1px solid rgba(60,48,36,.13);border-radius:32px;background:${theme.surface};box-shadow:0 34px 100px rgba(50,38,22,.15)}
        .gbp-cover{position:relative;min-height:720px;display:flex;flex-direction:column;justify-content:space-between;padding:38px;overflow:hidden;background-size:var(--gb-v54-cover-size,cover)!important;background-position:var(--gb-v54-cover-position,center center)!important;color:${theme.coverText}}
        .gbp-cover:after{content:"";position:absolute;inset:18px;border:1px solid rgba(255,255,255,.28);border-radius:18px;pointer-events:none}
        .gbp-cover>*{position:relative;z-index:2}.gbp-brand{font:500 35px/1 Georgia,serif;letter-spacing:-.03em}.gbp-brand span{color:${theme.accent}}
        .gbp-cover-main{margin-top:auto;margin-bottom:auto}.gbp-cover-kicker{font-size:10px;font-weight:900;letter-spacing:.23em;color:${theme.accent}}
        .gbp-cover h1{max-width:460px;margin:14px 0 0;font:500 clamp(48px,5vw,72px)/.94 Georgia,serif;letter-spacing:-.04em;text-wrap:balance}.gbp-cover p{margin:18px 0 0;font-size:13px;color:rgba(255,255,255,.72)}.gbp-cover small{font-size:11px;color:rgba(255,255,255,.55)}
        .gbp-form-side{display:flex;align-items:center;padding:44px;background:${theme.surface}}.gbp-form{width:min(560px,100%);margin:auto}
        .gbp-kicker{font-size:10px;font-weight:900;letter-spacing:.2em;color:${theme.accent}}.gbp-title{margin:12px 0 0;font:500 clamp(46px,5vw,66px)/.92 Georgia,serif;letter-spacing:-.035em}.gbp-intro{max-width:520px;margin:18px 0 0;font-size:15px;line-height:1.8;opacity:.64}
        .gbp-fields{display:grid;gap:20px;margin-top:30px}.gbp-label{display:block;margin-bottom:8px;font-size:10px;font-weight:900;letter-spacing:.12em;text-transform:uppercase;opacity:.58}.gbp-label-row{display:flex;justify-content:space-between;gap:12px}
        .gbp-input,.gbp-textarea{width:100%;border:1px solid rgba(62,51,40,.14);border-radius:15px;background:#fff;padding:0 16px;color:#292521;font:inherit;outline:none;transition:.18s}.gbp-input{min-height:54px}.gbp-textarea{min-height:170px;padding-top:15px;resize:vertical}.gbp-input:focus,.gbp-textarea:focus{border-color:${theme.accent};box-shadow:0 0 0 3px color-mix(in srgb,${theme.accent} 18%, transparent)}
        .gbp-upload{border:1px dashed rgba(74,61,47,.24);border-radius:17px;background:rgba(255,255,255,.56);padding:14px}.gbp-upload-btn{width:100%;min-height:54px;display:flex;align-items:center;justify-content:center;gap:9px;border:0;border-radius:12px;background:rgba(185,155,103,.12);color:#6c5635;font-size:13px;font-weight:850;cursor:pointer}.gbp-upload-btn:disabled{opacity:.55;cursor:not-allowed}.gbp-upload-meta{display:flex;justify-content:space-between;gap:12px;margin-top:8px;font-size:10px;opacity:.55}
        .gbp-photo-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin-top:10px}.gbp-photo{position:relative;aspect-ratio:1;border-radius:12px;overflow:hidden;background:#eee}.gbp-photo img{width:100%;height:100%;display:block;object-fit:cover}.gbp-photo button{position:absolute;right:6px;top:6px;width:28px;height:28px;display:grid;place-items:center;border:1px solid rgba(255,255,255,.6);border-radius:50%;background:rgba(20,18,16,.78);color:#fff;font-size:0;line-height:1;cursor:pointer}
        .gbp-error{border:1px solid #efc9c9;border-radius:12px;background:#fff1f1;padding:11px 13px;color:#9a4242;font-size:12px}.gbp-submit{min-height:58px;display:flex;align-items:center;justify-content:center;gap:8px;border:0;border-radius:15px;background:${theme.ink};color:${theme.templateKey === "noir" ? "#1e1914" : "#fff"};font-size:13px;font-weight:900;cursor:pointer;box-shadow:0 12px 28px rgba(0,0,0,.12)}.theme-noir .gbp-submit{background:#f5ead8}.gbp-submit:disabled{opacity:.56;cursor:not-allowed}.gbp-note{text-align:center;font-size:10px;line-height:1.6;opacity:.48}
        .gbp-state{margin-top:30px;border:1px solid rgba(56,47,37,.12);border-radius:20px;background:rgba(255,255,255,.55);padding:20px;font-size:13px;line-height:1.7;opacity:.7}
        .gbp-thanks{border:1px solid rgba(56,47,37,.12);border-radius:24px;background:rgba(255,255,255,.66);padding:34px;text-align:center}.gbp-thanks-icon{width:58px;height:58px;margin:auto;display:grid;place-items:center;border-radius:50%;background:${theme.accent};color:#fff;font-size:24px}.gbp-thanks h2{margin:18px 0 0;font:500 42px/1 Georgia,serif}.gbp-thanks p{max-width:390px;margin:12px auto 0;font-size:13px;line-height:1.7;opacity:.65}.gbp-thanks button{margin-top:20px;min-height:44px;display:inline-flex;align-items:center;justify-content:center;gap:8px;border:1px solid rgba(50,40,30,.14);border-radius:12px;background:#fff;padding:0 17px;font-weight:800;cursor:pointer}
        .gbp-mobile-cover{display:none}
        @media(max-width:760px){
          .gbp-root{padding:18px 12px 28px}.gbp-shell{display:block;min-height:0;border-radius:28px}.gbp-cover.desktop{display:none}.gbp-form-side{display:block;padding:0;background:${theme.surface}}.gbp-mobile-cover{display:flex;position:relative;min-height:310px;flex-direction:column;justify-content:space-between;padding:26px 24px;overflow:hidden;background-size:var(--gb-v54-cover-size,cover)!important;background-position:var(--gb-v54-cover-position,center center)!important;color:${theme.coverText}}
          .gbp-mobile-cover:after{content:"";position:absolute;inset:13px;border:1px solid rgba(255,255,255,.3);border-radius:18px}.gbp-mobile-cover>*{position:relative;z-index:2}.gbp-mobile-cover .gbp-brand{font-size:30px}.gbp-mobile-cover .gbp-cover-main{margin:70px 0 32px}.gbp-mobile-cover h1{margin:12px 0 0;font:500 clamp(42px,12vw,58px)/.94 Georgia,serif;letter-spacing:-.035em}.gbp-mobile-cover p{margin:13px 0 0;font-size:12px;color:rgba(255,255,255,.78)}.gbp-mobile-cover small{font-size:10px;color:rgba(255,255,255,.6)}
          .gbp-form{padding:34px 22px 30px}.gbp-title{font-size:clamp(48px,14vw,64px)}.gbp-intro{font-size:14px;line-height:1.75}.gbp-fields{margin-top:28px}.gbp-input{min-height:58px;font-size:16px}.gbp-textarea{min-height:190px;font-size:16px}.gbp-upload{padding:12px}.gbp-upload-btn{min-height:58px;font-size:14px}.gbp-photo-grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:9px}.gbp-submit{min-height:60px;font-size:14px}
        }

        .gb-v54-public-root{font-family:var(--gb-v54-body,Inter,sans-serif)!important}.gb-v54-public-root .gbp-title,.gb-v54-public-root .gbp-cover h1{font-family:var(--gb-v54-display,Georgia,serif)!important}.gb-v54-public-cover{padding:0!important;color:var(--gb-v54-cover-text)!important;background:var(--gb-v54-cover-bg)!important;background-size:var(--gb-v54-cover-size,cover)!important;background-position:var(--gb-v54-cover-position,center center)!important;isolation:isolate;min-height:100%!important}.gb-v54-public-cover:before{content:"";position:absolute;z-index:3;inset:18px;border:1px solid color-mix(in srgb,var(--gb-v54-accent) 75%,transparent);pointer-events:none}.gb-v54-public-cover:after{content:"";position:absolute;z-index:3;inset:26px;border:1px solid color-mix(in srgb,var(--gb-v54-accent) 38%,transparent);pointer-events:none}.gb-v54-public-cover .gb-v54-decor{position:absolute;z-index:2;pointer-events:none;background-repeat:no-repeat;background-size:contain;background-position:center}.gb-v54-public-cover .gb-v54-decor.tl{left:-4%;top:-4%;width:39%;aspect-ratio:1;background-image:var(--gb-v54-decor-tl)}.gb-v54-public-cover .gb-v54-decor.br{right:-5%;bottom:-5%;width:41%;aspect-ratio:1;background-image:var(--gb-v54-decor-br);transform:rotate(180deg)}.gb-v54-public-cover.theme-basic-photo .gb-v54-decor{display:none}.gb-v54-public-cover.theme-garden .gb-v54-decor{opacity:.82;mix-blend-mode:multiply}.gb-v54-public-cover.theme-sage .gb-v54-decor{opacity:.9}.gb-v54-public-cover.theme-pearl .gb-v54-decor.tl{width:32%;left:-2%;top:-2%}.gb-v54-public-cover.theme-pearl .gb-v54-decor.br{width:34%;right:-3%;bottom:-3%;transform:none}.gb-v54-public-cover.theme-noir .gb-v54-decor{opacity:.42}.gb-v54-public-cover.theme-noir .gb-v54-decor.tl{left:auto;right:-7%;top:-7%;width:38%}.gb-v54-public-cover.theme-noir .gb-v54-decor.br{right:auto;left:-7%;bottom:-7%;width:40%}.gb-v54-public-cover .gb-v54-cover-inner{position:absolute;inset:0;z-index:4;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:44px 38px 28px}.gb-v54-public-cover .gb-v54-cover-inner:before{content:"";position:absolute;inset:13% 14%;z-index:-1;border-radius:28px;background:linear-gradient(180deg,rgba(255,250,244,.18),rgba(255,250,244,.10));opacity:.18}.gb-v54-public-cover.theme-basic-photo .gb-v54-cover-inner:before{opacity:1;background:linear-gradient(180deg,rgba(18,13,10,.20),rgba(18,13,10,.34))}.gb-v54-public-cover.theme-noir .gb-v54-cover-inner:before{opacity:.2;background:linear-gradient(180deg,rgba(14,12,10,.16),rgba(14,12,10,.24))}.gb-v54-cover-ornament{margin:0 0 12px;font:500 12px/1 Georgia,serif;letter-spacing:.08em;color:var(--gb-v54-accent)}.gb-v54-cover-date{font-size:10px;font-weight:850;letter-spacing:.18em;text-transform:uppercase;opacity:.86}.gb-v54-cover-names{margin:16px 0 0;max-width:9ch;font:600 clamp(48px,5.4vw,74px)/.92 var(--gb-v54-display);text-wrap:balance}.gb-v54-cover-names>span{display:block}.gb-v54-cover-names i{display:block;margin:8px 0;font:500 .56em/1 var(--gb-v54-display);color:var(--gb-v54-accent)}.gb-v54-cover-kicker{margin-top:18px;font-size:9px;font-weight:900;letter-spacing:.24em;color:var(--gb-v54-accent)}.gb-v54-cover-inner p{max-width:17ch;margin:14px 0 0;font-size:15px;line-height:1.5;opacity:.8}.gb-v54-cover-mark{margin-top:auto;padding-top:18px;font:500 40px/1 var(--gb-v54-display);color:var(--gb-v54-accent)}
      `}</style>

      <div className="gbp-shell">
        <GuestbookThemeSurface theme={theme} className="gbp-cover desktop gb-v54-public-cover"><GuestbookDecor />{coverContent}</GuestbookThemeSurface>
        <section className="gbp-form-side">
          <GuestbookThemeSurface theme={theme} className="gbp-mobile-cover gb-v54-public-cover"><GuestbookDecor />{coverContent}</GuestbookThemeSurface>
          <div className="gbp-form">
            {sent ? (
              <div className="gbp-thanks">
                <div className="gbp-thanks-icon"><PublicIcon name="check" size={25} /></div>
                <h2>Mulțumim.</h2>
                <p>Mesajul și fotografiile tale au ajuns la noi și vor rămâne parte din amintirile acestei zile.</p>
                <button type="button" onClick={() => setSent(false)}><PublicIcon name="restore" /> Mai scrie un mesaj</button>
              </div>
            ) : (
              <>
                <div className="gbp-kicker">{stateCopy.kicker}</div>
                <h2 className="gbp-title">{stateCopy.title}</h2>
                <p className="gbp-intro">{stateCopy.intro}</p>

                {live ? (
                  <div className="gbp-fields">
                    <label>
                      <span className="gbp-label">Numele tău</span>
                      <input className="gbp-input" value={authorName} onChange={(e) => setAuthorName(e.target.value)} maxLength={80} placeholder="Ex. Maria Popescu" />
                    </label>

                    <label>
                      <span className="gbp-label gbp-label-row"><span>Mesaj</span><span>{message.length} / 700</span></span>
                      <textarea className="gbp-textarea" value={message} onChange={(e) => setMessage(e.target.value.slice(0, 700))} placeholder="Scrie câteva cuvinte pentru miri..." />
                    </label>

                    <div className="gbp-upload">
                      <input ref={fileInput} type="file" accept="image/jpeg,image/png,image/webp" multiple hidden onChange={onPhotosSelected} />
                      <button className="gbp-upload-btn" type="button" onClick={() => fileInput.current?.click()} disabled={processingPhotos || photos.length >= 6}>
                        <PublicIcon name="photo" size={21} />
                        {processingPhotos ? "Pregătim fotografiile…" : photos.length ? "Adaugă alte fotografii" : "Adaugă fotografii"}
                      </button>
                      <div className="gbp-upload-meta"><span>JPG · PNG · WEBP</span><span>{photos.length} / 6 fotografii</span></div>
                      {photos.length > 0 && (
                        <div className="gbp-photo-grid">
                          {photos.map((photo) => (
                            <div className="gbp-photo" key={photo.id}>
                              <img src={photo.preview} alt={photo.fileName} />
                              <button type="button" aria-label="Elimină fotografia" onClick={() => setPhotos((current) => current.filter((item) => item.id !== photo.id))}><PublicIcon name="close" size={17} /></button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    {error && <div className="gbp-error">{error}</div>}

                    <button className="gbp-submit" type="button" disabled={loading || processingPhotos} onClick={submit}>
                      {loading ? "Trimitem amintirea…" : <><PublicIcon name="send" /> Trimite mesajul</>}
                    </button>

                    <p className="gbp-note">
                      {context.moderationEnabled
                        ? "Mesajele și fotografiile pot fi verificate de miri înainte să apară în colecție."
                        : "Mesajele și fotografiile sunt publicate direct în Guestbook."}
                    </p>
                  </div>
                ) : (
                  <div className="gbp-state">Formularul nu este deschis în acest moment.</div>
                )}
              </>
            )}
          </div>
        </section>
      </div>
    </main>
  );
}
