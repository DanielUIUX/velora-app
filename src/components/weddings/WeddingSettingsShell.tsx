"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import type { ReactNode } from "react";
import { useEffect, useMemo, useState } from "react";

type SettingsState = {
  partnerOne: string;
  partnerTwo: string;
  eventDate: string;
  city: string;
  venueName: string;
  timezone: string;
  slug: string;
  rsvpDeadline: string;
  allowGenericRsvp: boolean;
  closeRsvpAfterDeadline: boolean;
  allowRsvpEdit: boolean;
  published: boolean;
  guestbookWeddingDayAvailable: boolean;
  galleryPostEventOnly: boolean;
};

type WeddingSettingsShellProps = {
  weddingId: string;
  coupleName: string;
  plan: string;
  templateName: string;
  canEdit: boolean;
  canPublish: boolean;
  guestbookAllowed: boolean;
  seatingAllowed: boolean;
  invitationExists: boolean;
  publishedSnapshotExists: boolean;
  initial: SettingsState;
};

type IconName =
  | "pen"
  | "save"
  | "calendar"
  | "map"
  | "clock"
  | "link"
  | "copy"
  | "external"
  | "users"
  | "eye"
  | "book"
  | "image"
  | "alert"
  | "trash"
  | "check"
  | "lock"
  | "arrow";

function Icon({ name, className = "h-[18px] w-[18px]" }: { name: IconName; className?: string }) {
  const common = {
    viewBox: "0 0 24 24",
    className,
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.8,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true,
  };

  if (name === "pen") return <svg {...common}><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4Z"/></svg>;
  if (name === "save") return <svg {...common}><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2Z"/><path d="M17 21v-8H7v8M7 3v5h8"/></svg>;
  if (name === "calendar") return <svg {...common}><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/></svg>;
  if (name === "map") return <svg {...common}><path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/></svg>;
  if (name === "clock") return <svg {...common}><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>;
  if (name === "link") return <svg {...common}><path d="M10 13a5 5 0 0 0 7.1.1l2-2a5 5 0 0 0-7.1-7.1l-1.1 1.1"/><path d="M14 11a5 5 0 0 0-7.1-.1l-2 2A5 5 0 0 0 12 20l1.1-1.1"/></svg>;
  if (name === "copy") return <svg {...common}><rect x="9" y="9" width="11" height="11" rx="2"/><path d="M15 9V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h3"/></svg>;
  if (name === "external") return <svg {...common}><path d="M14 4h6v6M20 4l-9 9"/><path d="M18 13v6a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h6"/></svg>;
  if (name === "users") return <svg {...common}><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/></svg>;
  if (name === "eye") return <svg {...common}><path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12Z"/><circle cx="12" cy="12" r="2.5"/></svg>;
  if (name === "book") return <svg {...common}><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V4H6.5A2.5 2.5 0 0 0 4 6.5Z"/><path d="M4 6.5v13"/></svg>;
  if (name === "image") return <svg {...common}><rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="8.5" cy="9" r="1.5"/><path d="m21 15-5-5L5 20"/></svg>;
  if (name === "alert") return <svg {...common}><path d="M10.3 3.6 2.6 17a2 2 0 0 0 1.7 3h15.4a2 2 0 0 0 1.7-3L13.7 3.6a2 2 0 0 0-3.4 0Z"/><path d="M12 9v4M12 17h.01"/></svg>;
  if (name === "trash") return <svg {...common}><path d="M3 6h18M8 6V4h8v2M19 6l-1 15H6L5 6M10 11v6M14 11v6"/></svg>;
  if (name === "check") return <svg {...common}><path d="m5 12 4 4L19 6"/></svg>;
  if (name === "lock") return <svg {...common}><rect x="5" y="10" width="14" height="10" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/></svg>;
  return <svg {...common}><path d="M5 12h14M13 6l6 6-6 6"/></svg>;
}

function formatDate(value: string) {
  if (!value) return "—";
  try {
    return new Intl.DateTimeFormat("ro-RO", {
      day: "numeric",
      month: "long",
      year: "numeric",
    }).format(new Date(`${value}T12:00:00`));
  } catch {
    return "—";
  }
}

function normalizeSnapshot(value: SettingsState) {
  return JSON.stringify(value);
}

function slugValid(slug: string) {
  return slug.length >= 3 && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug);
}

function Panel({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <section className="overflow-hidden rounded-[20px] border border-[#e1d9cf] bg-white shadow-[0_14px_38px_rgba(55,42,27,.045)]">
      <div className="px-5 pb-4 pt-5 sm:px-[22px] sm:pb-[17px] sm:pt-[22px]">
        <h2 className="font-serif text-[31px] font-semibold leading-[.98] text-[#211e1b] sm:text-[34px]">
          {title}
        </h2>
        <p className="mt-2 max-w-[680px] text-[13px] leading-6 text-[#7d756d] sm:text-[14px]">
          {description}
        </p>
      </div>
      <div className="px-5 pb-5 sm:px-[22px] sm:pb-[22px]">{children}</div>
    </section>
  );
}

function Toggle({
  value,
  onChange,
  disabled = false,
  requiredPlan,
  title,
  description,
}: {
  value: boolean;
  onChange: () => void;
  disabled?: boolean;
  requiredPlan?: "PREMIUM" | "PRO";
  title: string;
  description: string;
}) {
  return (
    <div className="flex min-h-[72px] items-center justify-between gap-5 border-t border-[#eee8df] py-[14px] first:border-t-0 first:pt-0 last:pb-0">
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <b className="text-[14px] leading-5 text-[#292521]">{title}</b>
          {requiredPlan && (
            <span className="inline-flex items-center gap-1 rounded-full bg-[#f3eee6] px-2 py-1 text-[8px] font-black tracking-[.08em] text-[#765f3c]">
              <Icon name="lock" className="h-3 w-3" />
              {requiredPlan}
            </span>
          )}
        </div>
        <p className="mt-1 max-w-[680px] text-[12px] leading-[1.55] text-[#817970]">
          {description}
        </p>
      </div>

      <button
        type="button"
        onClick={onChange}
        disabled={disabled}
        aria-pressed={value}
        className={`relative h-[30px] w-[50px] shrink-0 rounded-full border transition ${
          value
            ? "border-[#171714] bg-[#171714]"
            : "border-[#d9d0c6] bg-[#eee8e0]"
        } ${disabled ? "cursor-not-allowed opacity-45" : "cursor-pointer"}`}
      >
        <span
          className={`absolute top-[2px] h-6 w-6 rounded-full bg-white shadow-[0_2px_7px_rgba(0,0,0,.16)] transition-transform ${
            value ? "translate-x-[22px]" : "translate-x-[2px]"
          }`}
        />
      </button>
    </div>
  );
}

export default function WeddingSettingsShell({
  weddingId,
  coupleName,
  plan,
  templateName,
  canEdit,
  canPublish,
  guestbookAllowed,
  seatingAllowed,
  invitationExists,
  publishedSnapshotExists,
  initial,
}: WeddingSettingsShellProps) {
  const router = useRouter();
  const weddingBase = `/app/weddings/${weddingId}`;
  const [saved, setSaved] = useState<SettingsState>(initial);
  const [draft, setDraft] = useState<SettingsState>(initial);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState("");
  const [origin, setOrigin] = useState("");
  const [dangerOpen, setDangerOpen] = useState(false);

  const dirty = useMemo(
    () => normalizeSnapshot(draft) !== normalizeSnapshot(saved),
    [draft, saved]
  );

  const savedPublicPath = `/invite/${saved.slug || "link-nunta"}`;
  const publicUrl = `${origin || ""}${savedPublicPath}`;
  const slugChanged = draft.slug.trim().toLowerCase() !== saved.slug.trim().toLowerCase();
  const publicationChanged = draft.published !== saved.published;
  const datesValid =
    !draft.rsvpDeadline ||
    !draft.eventDate ||
    draft.rsvpDeadline <= draft.eventDate;
  const currentSlugValid = slugValid(draft.slug);

  useEffect(() => {
    setOrigin(window.location.origin);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(""), 2400);
    return () => window.clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    if (!dangerOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setDangerOpen(false);
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [dangerOpen]);

  useEffect(() => {
    if (!dirty) return;

    const beforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = "";
    };

    const clickCapture = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0) return;
      const target = event.target as HTMLElement | null;
      const anchor = target?.closest("a[href]") as HTMLAnchorElement | null;
      if (!anchor || anchor.target === "_blank" || anchor.hasAttribute("download")) return;
      const href = anchor.getAttribute("href") || "";
      if (!href || href.startsWith("#")) return;
      if (!window.confirm("Ai modificări nesalvate. Vrei să părăsești pagina?")) {
        event.preventDefault();
        event.stopPropagation();
      }
    };

    window.addEventListener("beforeunload", beforeUnload);
    document.addEventListener("click", clickCapture, true);
    return () => {
      window.removeEventListener("beforeunload", beforeUnload);
      document.removeEventListener("click", clickCapture, true);
    };
  }, [dirty]);

  function patch<K extends keyof SettingsState>(key: K, value: SettingsState[K]) {
    setDraft((current) => ({ ...current, [key]: value }));
  }

  function resetChanges() {
    setDraft(saved);
    setToast("Modificările nesalvate au fost eliminate.");
  }

  function togglePublished() {
    if (!canEdit) return;

    if (!draft.published) {
      if (!canPublish) {
        setToast("Publicarea invitației necesită planul PREMIUM sau PRO.");
        return;
      }
      if (!invitationExists || !publishedSnapshotExists) {
        setToast("Publică mai întâi invitația din Invitation Builder.");
        return;
      }
    }

    patch("published", !draft.published);
  }

  function toggleGuestbook() {
    if (!canEdit) return;
    if (!guestbookAllowed) {
      setToast("Guestbook necesită planul PREMIUM sau PRO.");
      return;
    }
    patch(
      "guestbookWeddingDayAvailable",
      !draft.guestbookWeddingDayAvailable
    );
  }

  async function copyPublicLink() {
    if (slugChanged) {
      setToast("Salvează noul link public înainte să îl copiezi.");
      return;
    }
    if (!slugValid(saved.slug)) {
      setToast("Corectează și salvează linkul public înainte de copiere.");
      return;
    }

    const value = `${window.location.origin}${savedPublicPath}`;
    try {
      await navigator.clipboard.writeText(value);
      setToast("Linkul invitației a fost copiat.");
    } catch {
      const area = document.createElement("textarea");
      area.value = value;
      document.body.appendChild(area);
      area.select();
      document.execCommand("copy");
      area.remove();
      setToast("Linkul invitației a fost copiat.");
    }
  }

  function previewInvitation() {
    if (publicationChanged || slugChanged) {
      setToast("Salvează modificările linkului/publicării înainte de previzualizare.");
      return;
    }
    if (!saved.published) {
      setToast("Invitația este offline. Activează publicarea și salvează.");
      return;
    }
    if (!slugValid(saved.slug)) {
      setToast("Corectează și salvează linkul public înainte de previzualizare.");
      return;
    }
    window.open(savedPublicPath, "_blank", "noopener,noreferrer");
  }

  async function saveChanges() {
    if (!canEdit || !dirty || saving) return;

    if (!draft.partnerOne.trim() || !draft.partnerTwo.trim()) {
      setToast("Completează prenumele ambilor miri.");
      return;
    }
    if (!draft.eventDate) {
      setToast("Completează data nunții.");
      return;
    }
    if (!draft.city.trim()) {
      setToast("Completează orașul.");
      return;
    }
    if (!datesValid) {
      setToast("Deadline-ul RSVP trebuie să fie înainte de data nunții.");
      return;
    }
    if (!currentSlugValid) {
      setToast("Linkul public conține caractere nepermise.");
      return;
    }

    setSaving(true);

    try {
      const response = await fetch(`/api/weddings/${weddingId}/settings`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          partnerOne: draft.partnerOne.trim(),
          partnerTwo: draft.partnerTwo.trim(),
          eventDate: draft.eventDate,
          city: draft.city.trim(),
          venueName: draft.venueName.trim(),
          timezone: draft.timezone,
          slug: draft.slug.trim().toLowerCase(),
          rsvpDeadline: draft.rsvpDeadline || null,
          allowGenericRsvp: draft.allowGenericRsvp,
          closeRsvpAfterDeadline: draft.closeRsvpAfterDeadline,
          allowRsvpEdit: draft.allowRsvpEdit,
          published: draft.published,
          publishedChanged: publicationChanged,
          guestbookWeddingDayAvailable: draft.guestbookWeddingDayAvailable,
          galleryPostEventOnly: draft.galleryPostEventOnly,
        }),
      });

      const result = await response.json();
      if (!response.ok || !result.ok) {
        throw new Error(result.error || "Setările nu au putut fi salvate.");
      }

      const serverState = result.state as SettingsState | undefined;
      const normalized: SettingsState =
        serverState &&
        typeof serverState.partnerOne === "string" &&
        typeof serverState.partnerTwo === "string" &&
        typeof serverState.slug === "string"
          ? serverState
          : {
              ...draft,
              partnerOne: draft.partnerOne.trim(),
              partnerTwo: draft.partnerTwo.trim(),
              city: draft.city.trim(),
              venueName: draft.venueName.trim(),
              slug: draft.slug.trim().toLowerCase(),
            };

      setDraft(normalized);
      setSaved(normalized);
      setToast("Setările nunții au fost salvate ✓");
      router.refresh();
    } catch (error) {
      setToast(
        error instanceof Error
          ? error.message
          : "Setările nu au putut fi salvate."
      );
    } finally {
      setSaving(false);
    }
  }

  const fieldClass =
    "min-h-12 w-full rounded-[12px] border border-[#dcd3c9] bg-white px-[13px] text-[14px] text-[#292521] outline-none transition placeholder:text-[#aaa198] focus:border-[#b89a67] focus:ring-2 focus:ring-[#b89a67]/10 disabled:cursor-not-allowed disabled:bg-[#f7f4ef] disabled:text-[#9a9188]";
  const labelClass =
    "mb-2 block text-[11px] font-black uppercase tracking-[.07em] text-[#70675f] sm:text-[12px]";
  const buttonBase =
    "inline-flex min-h-[46px] items-center justify-center gap-2 rounded-[13px] border px-4 text-[13px] font-extrabold transition disabled:cursor-not-allowed disabled:opacity-45 sm:text-[14px]";

  const statusTitle = saved.published
    ? "Invitația este online"
    : invitationExists
      ? "Invitația este offline"
      : "Invitația nu este creată";
  const statusCopy = saved.published
    ? "Invitații pot deschide linkul public și confirma participarea."
    : publishedSnapshotExists
      ? "Snapshot-ul publicat este păstrat și poate fi reactivat fără să publici draftul curent."
      : "Creează și publică invitația din Invitation Builder înainte de activarea linkului public.";

  return (
    <main className="min-h-screen bg-[#f4f1eb] px-3 pb-10 pt-4 sm:px-5 sm:pb-12 sm:pt-6 lg:px-8 lg:py-8">
      <div className="mx-auto max-w-[1430px]">
        <section className="mb-5 flex flex-col justify-between gap-5 sm:mb-6 xl:flex-row xl:items-end">
          <div>
            <div className="text-[11px] font-black uppercase tracking-[.14em] text-[#a17f49] sm:text-[12px]">
              SETĂRI NUNTĂ
            </div>
            <h1 className="mt-2 max-w-[900px] font-serif text-[44px] font-semibold leading-[.94] text-[#201d1a] sm:text-[54px] lg:text-[58px]">
              {draft.partnerOne.trim() && draft.partnerTwo.trim()
                ? `${draft.partnerOne.trim()} & ${draft.partnerTwo.trim()}`
                : coupleName}
            </h1>
            <p className="mt-3 max-w-[780px] text-[13px] leading-6 text-[#746c64] sm:mt-4 sm:text-[15px] sm:leading-7">
              Administrează datele generale ale nunții și regulile RSVP. Designul invitației este gestionat exclusiv din Invitation Builder.
            </p>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row">
            <Link
              href={`${weddingBase}/invitation`}
              className={`${buttonBase} border-[#d7cec3] bg-white text-[#2b2723] hover:bg-[#faf7f2]`}
            >
              <Icon name="pen" />
              Invitation Builder
            </Link>
            <button
              type="button"
              onClick={saveChanges}
              disabled={!canEdit || !dirty || saving}
              className={`${buttonBase} border-[#171714] bg-[#171714] text-white hover:bg-[#2a2926]`}
            >
              <Icon name="save" />
              {saving ? "Se salvează..." : "Salvează modificările"}
            </button>
          </div>
        </section>

        {!canEdit && (
          <div className="mb-4 rounded-[15px] border border-[#ead9bc] bg-[#fff9ee] px-4 py-3 text-[12px] leading-5 text-[#765d38]">
            Poți vedea aceste setări, dar rolul tău nu permite modificarea nunții.
          </div>
        )}

        {dirty && (
          <div className="mb-4 flex flex-col gap-3 rounded-[15px] border border-[#dfccb0] bg-[#fffaf2] px-4 py-3 shadow-[0_10px_30px_rgba(77,56,28,.05)] sm:flex-row sm:items-center sm:justify-between">
            <div>
              <b className="block text-[13px] text-[#4f3d26]">Ai modificări nesalvate</b>
              <span className="mt-0.5 block text-[12px] text-[#88745b]">Salvează înainte să părăsești pagina.</span>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={resetChanges}
                className="min-h-[38px] rounded-[10px] border border-[#dfd3c3] bg-white px-3 text-[12px] font-bold text-[#5e5346]"
              >
                Renunță
              </button>
              <button
                type="button"
                onClick={saveChanges}
                disabled={saving}
                className="min-h-[38px] rounded-[10px] bg-[#171714] px-3 text-[12px] font-bold text-white disabled:opacity-50"
              >
                {saving ? "Se salvează..." : "Salvează"}
              </button>
            </div>
          </div>
        )}

        <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_350px]">
          <div className="grid min-w-0 gap-4">
            <Panel
              title="Detalii nuntă"
              description="Informațiile principale folosite în Dashboard și în modulele nunții."
            >
              <div className="grid gap-3 sm:grid-cols-2">
                <label>
                  <span className={labelClass}>PRENUME 1</span>
                  <input
                    value={draft.partnerOne}
                    onChange={(event) => patch("partnerOne", event.target.value)}
                    disabled={!canEdit}
                    maxLength={80}
                    className={fieldClass}
                    autoComplete="off"
                  />
                </label>
                <label>
                  <span className={labelClass}>PRENUME 2</span>
                  <input
                    value={draft.partnerTwo}
                    onChange={(event) => patch("partnerTwo", event.target.value)}
                    disabled={!canEdit}
                    maxLength={80}
                    className={fieldClass}
                    autoComplete="off"
                  />
                </label>
                <label>
                  <span className={labelClass}>DATA NUNȚII</span>
                  <input
                    type="date"
                    value={draft.eventDate}
                    onChange={(event) => patch("eventDate", event.target.value)}
                    disabled={!canEdit}
                    className={fieldClass}
                  />
                </label>
                <label>
                  <span className={labelClass}>ORAȘ</span>
                  <input
                    value={draft.city}
                    onChange={(event) => patch("city", event.target.value)}
                    disabled={!canEdit}
                    maxLength={100}
                    className={fieldClass}
                    autoComplete="off"
                  />
                </label>
                <label className="sm:col-span-2">
                  <span className={labelClass}>LOCAȚIE / SALĂ</span>
                  <input
                    value={draft.venueName}
                    onChange={(event) => patch("venueName", event.target.value)}
                    disabled={!canEdit}
                    maxLength={160}
                    className={fieldClass}
                    autoComplete="off"
                  />
                  <span className="mt-2 block text-[12px] leading-5 text-[#8b8279]">
                    Poate fi folosită în invitație, hartă și materialele QR.
                  </span>
                </label>
              </div>
            </Panel>

            <Panel
              title="RSVP"
              description="Controlează cum și până când pot răspunde invitații."
            >
              <div className="grid gap-3 sm:grid-cols-2">
                <label>
                  <span className={labelClass}>DEADLINE RSVP</span>
                  <input
                    type="date"
                    value={draft.rsvpDeadline}
                    max={draft.eventDate || undefined}
                    onChange={(event) => patch("rsvpDeadline", event.target.value)}
                    disabled={!canEdit}
                    className={`${fieldClass} ${!datesValid ? "border-[#c86d63] focus:border-[#c86d63]" : ""}`}
                  />
                </label>
                <label>
                  <span className={labelClass}>FUS ORAR</span>
                  <select
                    value={draft.timezone}
                    onChange={(event) => patch("timezone", event.target.value)}
                    disabled={!canEdit}
                    className={fieldClass}
                  >
                    {![
                      "Europe/Bucharest",
                      "Europe/London",
                      "Europe/Paris",
                    ].includes(draft.timezone) && (
                      <option value={draft.timezone}>{draft.timezone}</option>
                    )}
                    <option value="Europe/Bucharest">Europe/Bucharest</option>
                    <option value="Europe/London">Europe/London</option>
                    <option value="Europe/Paris">Europe/Paris</option>
                  </select>
                </label>
              </div>

              <div className="mt-[15px] rounded-[13px] border border-[#e4d7c6] bg-[#fbf7f0] p-[14px]">
                <div className="flex items-start gap-3">
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-[11px] bg-white text-[#8a6e43] shadow-sm">
                    <Icon name="clock" className="h-[17px] w-[17px]" />
                  </span>
                  <div>
                    <span className="text-[10px] font-black uppercase tracking-[.08em] text-[#8d724c] sm:text-[11px]">
                      DEADLINE CURENT
                    </span>
                    <b className="mt-1 block text-[14px] text-[#352d25]">
                      {draft.rsvpDeadline ? formatDate(draft.rsvpDeadline) : "Fără deadline"}
                    </b>
                    <p className="mt-1 text-[12px] leading-5 text-[#82776b]">
                      După această dată poți păstra RSVP-ul deschis sau îl poți închide automat.
                    </p>
                  </div>
                </div>
              </div>

              {!datesValid && (
                <div className="mt-3 rounded-[11px] border border-[#efc5bf] bg-[#fff4f2] px-3 py-2 text-[11px] font-bold text-[#96473f]">
                  Deadline-ul RSVP trebuie să fie înainte de data nunții.
                </div>
              )}

              <div className="my-5 h-px bg-[#eee8df]" />

              <Toggle
                value={draft.allowGenericRsvp}
                onChange={() => patch("allowGenericRsvp", !draft.allowGenericRsvp)}
                disabled={!canEdit}
                title="Permite RSVP din linkul general"
                description="Persoanele neintroduse în listă își pot scrie singure numele și vor apărea automat în Invitați & RSVP."
              />
              <Toggle
                value={draft.closeRsvpAfterDeadline}
                onChange={() =>
                  patch(
                    "closeRsvpAfterDeadline",
                    !draft.closeRsvpAfterDeadline
                  )
                }
                disabled={!canEdit}
                title="Închide RSVP automat după deadline"
                description="După termen, invitații nu mai pot trimite sau modifica răspunsul."
              />
              <Toggle
                value={draft.allowRsvpEdit}
                onChange={() => patch("allowRsvpEdit", !draft.allowRsvpEdit)}
                disabled={!canEdit}
                title="Permite modificarea răspunsului"
                description="Invitații pot reveni din același link și își pot actualiza RSVP-ul."
              />
            </Panel>

            <Panel
              title="Link public"
              description="Este același link care deschide invitația publicată din Invitation Builder."
            >
              <div className="rounded-[15px] border border-[#e2d9ce] bg-[#faf8f4] p-4">
                <span className="text-[10px] font-black uppercase tracking-[.1em] text-[#846b46] sm:text-[11px]">
                  INVITAȚIE PUBLICĂ
                </span>

                <div className="mt-2 grid grid-cols-[minmax(0,1fr)_46px] gap-2">
                  <code className="flex min-h-[46px] min-w-0 items-center overflow-hidden text-ellipsis whitespace-nowrap rounded-[11px] border border-[#ddd4c9] bg-white px-3 text-[11px] text-[#413930] sm:text-[12px]">
                    {publicUrl || savedPublicPath}
                  </code>
                  <button
                    type="button"
                    onClick={copyPublicLink}
                    className="grid min-h-[46px] place-items-center rounded-[11px] border border-[#ddd4c9] bg-white text-[#473e34] transition hover:bg-[#f6f1ea]"
                    aria-label="Copiază linkul public"
                  >
                    <Icon name="copy" />
                  </button>
                </div>

                <div className="mt-3 flex min-w-0 items-center gap-2">
                  <span className="shrink-0 text-[11px] font-bold text-[#81766b] sm:text-[12px]">
                    /invite/
                  </span>
                  <input
                    value={draft.slug}
                    onChange={(event) => patch("slug", event.target.value.toLowerCase())}
                    disabled={!canEdit}
                    className={`min-h-[43px] min-w-0 flex-1 rounded-[10px] border bg-white px-3 text-[12px] outline-none transition disabled:bg-[#f4f0ea] ${
                      currentSlugValid
                        ? "border-[#ddd4c9] focus:border-[#b99b67]"
                        : "border-[#c97066] focus:border-[#c97066]"
                    }`}
                    maxLength={100}
                    autoCapitalize="none"
                    autoCorrect="off"
                    spellCheck={false}
                  />
                </div>
                <span className={`mt-2 block text-[12px] leading-5 ${currentSlugValid ? "text-[#8d8278]" : "font-bold text-[#a14f46]"}`}>
                  {currentSlugValid
                    ? slugChanged
                      ? "Ai schimbat linkul. Salvează modificările înainte să îl copiezi sau să îl deschizi."
                      : "Folosește litere mici, cifre și cratimă."
                    : "Minimum 3 caractere · doar litere mici, cifre și cratimă."}
                </span>

                <div className="mt-4 grid gap-2 sm:grid-cols-2">
                  <button
                    type="button"
                    onClick={previewInvitation}
                    disabled={!saved.published || publicationChanged || slugChanged}
                    className={`${buttonBase} border-[#d8cfc4] bg-white text-[#302b26] hover:bg-[#f8f4ee]`}
                  >
                    <Icon name="external" />
                    Vezi invitația
                  </button>
                  <button
                    type="button"
                    onClick={copyPublicLink}
                    className={`${buttonBase} border-[#171714] bg-[#171714] text-white hover:bg-[#2a2926]`}
                  >
                    <Icon name="copy" />
                    Copiază linkul
                  </button>
                </div>
              </div>
            </Panel>

            <Panel
              title="Acces & vizibilitate"
              description="Controlează disponibilitatea experiențelor publice ale nunții."
            >
              <Toggle
                value={draft.published}
                onChange={togglePublished}
                disabled={!canEdit}
                requiredPlan={!canPublish ? "PREMIUM" : undefined}
                title="Invitația este publicată"
                description={
                  !canPublish
                    ? "FREE păstrează Builder-ul, dar publicarea linkului live necesită PREMIUM sau PRO."
                    : publishedSnapshotExists
                      ? "Comutatorul pune online/offline ultimul snapshot publicat; draftul curent rămâne separat."
                      : "Publică mai întâi invitația din Invitation Builder pentru a crea snapshot-ul public."
                }
              />
              <Toggle
                value={draft.guestbookWeddingDayAvailable}
                onChange={toggleGuestbook}
                disabled={!canEdit || !guestbookAllowed}
                requiredPlan={!guestbookAllowed ? "PREMIUM" : undefined}
                title="Guestbook disponibil în ziua nunții"
                description="Invitații pot folosi Guestbook conform setărilor modulului. Regula este memorată per nuntă."
              />
              <Toggle
                value={draft.galleryPostEventOnly}
                onChange={() =>
                  patch("galleryPostEventOnly", !draft.galleryPostEventOnly)
                }
                disabled={!canEdit}
                title="Galeria apare doar după publicare"
                description="Regula păstrează galeria în fluxul post-eveniment; publicarea efectivă rămâne controlată din modulul Galerie."
              />
            </Panel>

            <Panel
              title="Zonă sensibilă"
              description="Acțiuni care afectează întreaga nuntă."
            >
              <div className="flex items-start gap-3 rounded-[15px] border border-[#efc7c2] bg-[#fff5f3] p-4">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#9b4740] text-white">
                  <Icon name="alert" className="h-[18px] w-[18px]" />
                </span>
                <div>
                  <b className="text-[13px] text-[#7f332d]">Ștergerea este definitivă</b>
                  <p className="mt-1 text-[12px] leading-5 text-[#8c5a55]">
                    Sunt eliminate datele acestei nunți și modulele legate de ea. Pentru siguranță, ștergerea rămâne centralizată în „Nunțile mele”.
                  </p>
                </div>
              </div>

              <div className="mt-4 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                <p className="text-[12px] leading-5 text-[#857c73]">
                  Aceasta este nunta activă. Activează mai întâi alta dacă vrei să o ștergi.
                </p>
                <button
                  type="button"
                  onClick={() => setDangerOpen(true)}
                  className={`${buttonBase} shrink-0 border-[#d6a7a2] bg-white text-[#963f38] hover:bg-[#fff5f3]`}
                >
                  <Icon name="trash" />
                  Șterge nunta
                </button>
              </div>
            </Panel>
          </div>

          <aside className="grid content-start gap-4 xl:sticky xl:top-6 xl:self-start">
            <section className="rounded-[20px] border border-[#ded5ca] bg-[#171714] p-5 text-white shadow-[0_18px_45px_rgba(30,25,20,.12)]">
              <div className="flex items-center justify-between gap-3">
                <span className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-[9px] font-black tracking-[.08em] ${
                  saved.published
                    ? "bg-[#e9f4ea] text-[#35654a]"
                    : "bg-white/10 text-white/70"
                }`}>
                  <span className={`h-2 w-2 rounded-full ${saved.published ? "bg-[#55a06b]" : "bg-white/35"}`} />
                  {saved.published ? "PUBLICATĂ" : "OFFLINE"}
                </span>
                <span className="rounded-full border border-white/10 bg-white/[.05] px-3 py-1.5 text-[9px] font-black tracking-[.08em] text-[#dcc69d]">
                  {plan}
                </span>
              </div>
              <h3 className="mt-5 font-serif text-[31px] font-semibold leading-none">{statusTitle}</h3>
              <p className="mt-3 text-[12px] leading-6 text-white/60">{statusCopy}</p>
              {publicationChanged && (
                <div className="mt-3 rounded-[10px] border border-[#d8bd8d]/25 bg-[#d8bd8d]/10 px-3 py-2 text-[10px] font-bold leading-5 text-[#ead8b7]">
                  Comutatorul are o modificare nesalvată. Cardul arată starea publică reală.
                </div>
              )}
              <div className="mt-5 grid gap-2">
                <button
                  type="button"
                  onClick={previewInvitation}
                  disabled={!saved.published || publicationChanged || slugChanged}
                  className="inline-flex min-h-11 items-center justify-center gap-2 rounded-[12px] bg-white px-4 text-[12px] font-black text-[#171714] transition disabled:cursor-not-allowed disabled:opacity-35"
                >
                  <Icon name="external" />
                  Vezi invitația
                </button>
                <Link
                  href={`${weddingBase}/guests`}
                  className="inline-flex min-h-11 items-center justify-center gap-2 rounded-[12px] border border-white/15 bg-white/[.04] px-4 text-[12px] font-black text-white/80 transition hover:bg-white/[.08]"
                >
                  <Icon name="users" />
                  Invitați & RSVP
                </Link>
              </div>
            </section>

            <Panel title="Rezumat" description="Datele active ale nunții.">
              <div className="-mx-1">
                {[
                  ["Nuntă", `${draft.partnerOne || "—"} & ${draft.partnerTwo || "—"}`],
                  ["Data", formatDate(draft.eventDate)],
                  ["Oraș", draft.city || "—"],
                  ["Locație", draft.venueName || "—"],
                  ["Template", templateName],
                  ["Plan", plan],
                ].map(([label, value]) => (
                  <div key={label} className="flex items-start justify-between gap-4 border-t border-[#eee8df] px-1 py-3 first:border-t-0 first:pt-0 last:pb-0">
                    <span className="text-[12px] text-[#8a8178]">{label}</span>
                    <b className="max-w-[62%] text-right text-[12px] text-[#312c27]">{value}</b>
                  </div>
                ))}
              </div>
            </Panel>

            <Panel title="Scurtături" description="Continuă configurarea nunții.">
              <div className="grid gap-2">
                <Link href={`${weddingBase}/invitation`} className="flex min-h-[45px] items-center justify-between gap-3 rounded-[11px] border border-[#e2dad0] bg-white px-3 text-[12px] font-bold text-[#39332d] transition hover:bg-[#faf7f2]">
                  <span className="inline-flex items-center gap-2"><Icon name="pen" className="h-4 w-4" />Invitație</span>
                  <Icon name="arrow" className="h-4 w-4" />
                </Link>
                <Link href={`${weddingBase}/guests`} className="flex min-h-[45px] items-center justify-between gap-3 rounded-[11px] border border-[#e2dad0] bg-white px-3 text-[12px] font-bold text-[#39332d] transition hover:bg-[#faf7f2]">
                  <span className="inline-flex items-center gap-2"><Icon name="users" className="h-4 w-4" />Invitați & RSVP</span>
                  <Icon name="arrow" className="h-4 w-4" />
                </Link>
                {seatingAllowed ? (
                  <Link href={`${weddingBase}/seating`} className="flex min-h-[45px] items-center justify-between gap-3 rounded-[11px] border border-[#e2dad0] bg-white px-3 text-[12px] font-bold text-[#39332d] transition hover:bg-[#faf7f2]">
                    <span className="inline-flex items-center gap-2"><Icon name="calendar" className="h-4 w-4" />Planul Meselor</span>
                    <Icon name="arrow" className="h-4 w-4" />
                  </Link>
                ) : (
                  <button type="button" onClick={() => setToast("Planul Meselor necesită PREMIUM sau PRO.")} className="flex min-h-[45px] items-center justify-between gap-3 rounded-[11px] border border-[#e8e1d8] bg-[#f8f5f0] px-3 text-left text-[12px] font-bold text-[#9a9188]">
                    <span className="inline-flex items-center gap-2"><Icon name="lock" className="h-4 w-4" />Planul Meselor</span>
                    <span className="text-[8px] font-black tracking-[.07em] text-[#8a714d]">PREMIUM</span>
                  </button>
                )}
              </div>
            </Panel>
          </aside>
        </div>
      </div>

      {dangerOpen && (
        <div className="fixed inset-0 z-[22000] flex items-end justify-center bg-black/55 p-0 backdrop-blur-[4px] sm:items-center sm:p-5">
          <button
            type="button"
            className="absolute inset-0"
            aria-label="Închide"
            onClick={() => setDangerOpen(false)}
          />
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="danger-title"
            className="relative z-10 w-full max-w-[520px] rounded-t-[24px] bg-white p-5 shadow-[0_30px_90px_rgba(0,0,0,.28)] sm:rounded-[24px] sm:p-6"
          >
            <span className="text-[10px] font-black uppercase tracking-[.12em] text-[#9d4941]">ZONĂ SENSIBILĂ</span>
            <h3 id="danger-title" className="mt-2 font-serif text-[36px] font-semibold leading-none text-[#241f1c]">Ștergerea se face din Nunțile mele</h3>
            <p className="mt-3 text-[13px] leading-6 text-[#746a62]">
              Pentru că această pagină aparține nunții active, VELORA nu o șterge direct de aici. Activează o altă nuntă, apoi folosește acțiunea de ștergere din „Nunțile mele”.
            </p>
            <div className="mt-5 grid gap-2 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => setDangerOpen(false)}
                className={`${buttonBase} border-[#ded5ca] bg-white text-[#302a25]`}
              >
                Renunță
              </button>
              <Link
                href="/app"
                className={`${buttonBase} border-[#943f38] bg-[#943f38] text-white`}
              >
                Nunțile mele
                <Icon name="arrow" />
              </Link>
            </div>
          </section>
        </div>
      )}

      <div
        className={`pointer-events-none fixed bottom-5 left-1/2 z-[23000] max-w-[calc(100vw-28px)] -translate-x-1/2 rounded-[12px] bg-[#171714] px-4 py-3 text-center text-[11px] font-bold text-white shadow-[0_18px_55px_rgba(0,0,0,.24)] transition-all duration-200 ${
          toast ? "translate-y-0 opacity-100" : "translate-y-3 opacity-0"
        }`}
        role="status"
        aria-live="polite"
      >
        {toast || "Setări actualizate"}
      </div>
    </main>
  );
}
