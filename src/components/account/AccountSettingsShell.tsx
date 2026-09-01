"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";

import { createClient } from "@/lib/supabase/client";

type PlanCode = "free" | "premium" | "pro";

type NotificationPrefs = {
  rsvp: boolean;
  wedding: boolean;
  news: boolean;
};

type ProfileState = {
  firstName: string;
  lastName: string;
  email: string;
  locale: string;
  timezone: string;
  notifications: NotificationPrefs;
};

type AccountSettingsShellProps = {
  weddingId: string;
  initialProfile: ProfileState;
  account: {
    name: string;
    type: string;
    role: string;
    createdAt: string | null;
    weddingCount: number;
    planCounts: Record<PlanCode, number>;
  };
  security: {
    mfaEnabled: boolean;
    mfaFactorId: string | null;
    lastSignInAt: string | null;
    authenticatedEmail: string;
    pendingEmail: string | null;
  };
};

type ModalName = "password" | "sessions" | "mfa" | "delete" | null;

type IconName =
  | "user"
  | "shield"
  | "key"
  | "devices"
  | "bell"
  | "warning"
  | "check"
  | "x"
  | "lock"
  | "arrow"
  | "save";

function Icon({ name, className = "h-5 w-5" }: { name: IconName; className?: string }) {
  const common = {
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.8,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    className,
    "aria-hidden": true,
  };

  if (name === "user") {
    return <svg {...common}><circle cx="12" cy="8" r="4" /><path d="M4.5 21a7.5 7.5 0 0 1 15 0" /></svg>;
  }
  if (name === "shield") {
    return <svg {...common}><path d="M12 3l7 3v5c0 4.8-2.8 8.2-7 10-4.2-1.8-7-5.2-7-10V6l7-3z" /><path d="M9.2 12.2l1.8 1.8 3.9-4" /></svg>;
  }
  if (name === "key") {
    return <svg {...common}><circle cx="8" cy="15" r="4" /><path d="M11 12l8-8M15 8l2 2M17 6l2 2" /></svg>;
  }
  if (name === "devices") {
    return <svg {...common}><rect x="3" y="4" width="14" height="11" rx="2" /><path d="M8 20h4M10 15v5" /><rect x="17" y="9" width="4" height="9" rx="1" /></svg>;
  }
  if (name === "bell") {
    return <svg {...common}><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 7h18s-3 0-3-7" /><path d="M10 19h4" /></svg>;
  }
  if (name === "warning") {
    return <svg {...common}><path d="M12 4l9 16H3L12 4z" /><path d="M12 9v4M12 17h.01" /></svg>;
  }
  if (name === "check") {
    return <svg {...common}><path d="M5 12.5l4.2 4.2L19 7" /></svg>;
  }
  if (name === "x") {
    return <svg {...common}><path d="M6 6l12 12M18 6L6 18" /></svg>;
  }
  if (name === "lock") {
    return <svg {...common}><rect x="5" y="10" width="14" height="10" rx="2.5" /><path d="M8 10V7a4 4 0 0 1 8 0v3" /></svg>;
  }
  if (name === "arrow") {
    return <svg {...common}><path d="M5 12h14M14 7l5 5-5 5" /></svg>;
  }
  return <svg {...common}><path d="M5 4h12l2 2v14H5V4z" /><path d="M8 4v6h8V4M8 20v-6h8v6" /></svg>;
}

function formatDateTime(value: string | null) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("ro-RO", {
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

function roleLabel(role: string) {
  if (role === "owner") return "Proprietar";
  if (role === "admin") return "Administrator";
  if (role === "editor") return "Editor";
  return "Viewer";
}

function accountTypeLabel(type: string) {
  return type === "studio" ? "VELORA Studio" : "Cont personal";
}

function browserLabel() {
  if (typeof navigator === "undefined") return "Dispozitiv curent";
  const ua = navigator.userAgent;
  const browser = ua.includes("Edg/")
    ? "Edge"
    : ua.includes("Chrome/")
      ? "Chrome"
      : ua.includes("Firefox/")
        ? "Firefox"
        : ua.includes("Safari/")
          ? "Safari"
          : "Browser";
  const device = /Android/i.test(ua)
    ? "Android"
    : /iPhone|iPad/i.test(ua)
      ? "iOS"
      : /Windows/i.test(ua)
        ? "Windows"
        : /Mac OS/i.test(ua)
          ? "macOS"
          : "Dispozitiv";
  return `${device} · ${browser}`;
}

function Toggle({ on, onClick, disabled = false, label }: { on: boolean; onClick: () => void; disabled?: boolean; label: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className={`relative h-[30px] w-[50px] shrink-0 rounded-full p-[3px] transition ${
        on ? "bg-[#181716]" : "bg-[#d9d3cc]"
      } disabled:cursor-not-allowed disabled:opacity-50`}
    >
      <span className={`block h-6 w-6 rounded-full bg-white shadow-sm transition-transform ${on ? "translate-x-5" : "translate-x-0"}`} />
    </button>
  );
}

export default function AccountSettingsShell({
  weddingId,
  initialProfile,
  account,
  security,
}: AccountSettingsShellProps) {
  const router = useRouter();
  const [profile, setProfile] = useState<ProfileState>(initialProfile);
  const [savedProfile, setSavedProfile] = useState<ProfileState>(initialProfile);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState("");
  const [modal, setModal] = useState<ModalName>(null);
  const [passwordForm, setPasswordForm] = useState({ current: "", next: "", confirm: "" });
  const [passwordBusy, setPasswordBusy] = useState(false);
  const [sessionBusy, setSessionBusy] = useState(false);
  const [deleteEmail, setDeleteEmail] = useState("");
  const [deleteBusy, setDeleteBusy] = useState(false);
  const [mfaEnabled, setMfaEnabled] = useState(security.mfaEnabled);
  const [mfaFactorId, setMfaFactorId] = useState<string | null>(security.mfaFactorId);
  const [mfaQr, setMfaQr] = useState("");
  const [mfaSecret, setMfaSecret] = useState("");
  const [mfaCode, setMfaCode] = useState("");
  const [mfaBusy, setMfaBusy] = useState(false);
  const [mfaMode, setMfaMode] = useState<"enable" | "disable">("enable");
  const [authenticatedEmail, setAuthenticatedEmail] = useState(
    security.authenticatedEmail
  );
  const [pendingEmail, setPendingEmail] = useState<string | null>(
    security.pendingEmail
  );
  const allowNavigationRef = useRef(false);

  const dirty = useMemo(
    () => JSON.stringify(profile) !== JSON.stringify(savedProfile),
    [profile, savedProfile]
  );

  const fullName = `${profile.firstName} ${profile.lastName}`.trim() || "Cont VELORA";
  const initials = [profile.firstName, profile.lastName]
    .filter(Boolean)
    .map((value) => value.trim().charAt(0).toUpperCase())
    .join("")
    .slice(0, 2) || "V";

  const planSummary = [
    account.planCounts.free ? `${account.planCounts.free} FREE` : "",
    account.planCounts.premium ? `${account.planCounts.premium} PREMIUM` : "",
    account.planCounts.pro ? `${account.planCounts.pro} PRO` : "",
  ].filter(Boolean).join(" · ") || "Nicio nuntă";

  function showToast(message: string) {
    setToast(message);
  }

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(""), 2800);
    return () => window.clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    if (!dirty) return;

    const beforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = "";
    };

    const interceptLinks = (event: MouseEvent) => {
      if (allowNavigationRef.current) return;
      const target = event.target as HTMLElement | null;
      const anchor = target?.closest("a[href]") as HTMLAnchorElement | null;
      if (!anchor || anchor.target === "_blank" || anchor.hasAttribute("download")) return;
      const href = anchor.getAttribute("href") || "";
      if (!href || href.startsWith("#")) return;

      if (!window.confirm("Ai modificări nesalvate. Vrei să părăsești pagina?")) {
        event.preventDefault();
        event.stopPropagation();
        return;
      }

      event.preventDefault();
      event.stopPropagation();
      allowNavigationRef.current = true;
      const url = new URL(anchor.href, window.location.href);
      router.push(`${url.pathname}${url.search}${url.hash}`);
    };

    window.addEventListener("beforeunload", beforeUnload);
    document.addEventListener("click", interceptLinks, true);
    return () => {
      window.removeEventListener("beforeunload", beforeUnload);
      document.removeEventListener("click", interceptLinks, true);
    };
  }, [dirty, router]);

  function updateField<K extends keyof Omit<ProfileState, "notifications">>(key: K, value: ProfileState[K]) {
    setProfile((current) => ({ ...current, [key]: value }));
  }

  function updateNotification(key: keyof NotificationPrefs) {
    setProfile((current) => ({
      ...current,
      notifications: {
        ...current.notifications,
        [key]: !current.notifications[key],
      },
    }));
  }

  async function saveProfile() {
    if (saving) return;

    const firstName = profile.firstName.trim();
    const lastName = profile.lastName.trim();
    const email = profile.email.trim().toLowerCase();

    if (!firstName || !lastName) {
      showToast("Completează prenumele și numele.");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      showToast("Introdu un email valid.");
      return;
    }

    setSaving(true);

    try {
      const response = await fetch("/api/account/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          firstName: profile.firstName,
          lastName: profile.lastName,
          email: profile.email,
          locale: profile.locale,
          timezone: profile.timezone,
          notifications: profile.notifications,
        }),
      });
      const result = await response.json();
      if (!response.ok || !result.ok) throw new Error(result.error || "Profilul nu a putut fi salvat.");

      const nextProfile: ProfileState = {
        firstName: result.profile.firstName,
        lastName: result.profile.lastName,
        email: result.profile.email,
        locale: result.profile.locale,
        timezone: result.profile.timezone,
        notifications: result.profile.notifications,
      };
      setProfile(nextProfile);
      setSavedProfile(nextProfile);
      setAuthenticatedEmail(result.authEmail || nextProfile.email);
      setPendingEmail(result.pendingEmail || null);

      if (result.emailChangeError) {
        showToast(
          `Profil salvat, dar emailul nu a putut fi schimbat: ${result.emailChangeError}`
        );
      } else if (result.emailChangeRequested) {
        showToast(
          "Profil salvat. Confirmă noul email din mesajul trimis de Supabase."
        );
      } else if (result.accountNameSyncError) {
        showToast(
          "Profilul a fost salvat. Numele workspace-ului se va sincroniza ulterior."
        );
      } else {
        showToast("Profilul a fost salvat.");
      }
    } catch (error) {
      showToast(error instanceof Error ? error.message : "Profilul nu a putut fi salvat.");
    } finally {
      setSaving(false);
    }
  }

  function resetProfile() {
    setProfile(savedProfile);
    showToast("Modificările au fost anulate.");
  }

  async function changePassword() {
    if (passwordBusy) return;
    if (!passwordForm.current) return showToast("Introdu parola curentă.");
    if (passwordForm.next.length < 8) return showToast("Parola nouă trebuie să aibă minimum 8 caractere.");
    if (passwordForm.next !== passwordForm.confirm) return showToast("Parolele noi nu coincid.");

    setPasswordBusy(true);
    try {
      const response = await fetch("/api/account/password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword: passwordForm.current, newPassword: passwordForm.next }),
      });
      const result = await response.json();
      if (!response.ok || !result.ok) throw new Error(result.error || "Parola nu a putut fi schimbată.");
      setModal(null);
      setPasswordForm({ current: "", next: "", confirm: "" });
      showToast("Parola a fost schimbată.");
    } catch (error) {
      showToast(error instanceof Error ? error.message : "Parola nu a putut fi schimbată.");
    } finally {
      setPasswordBusy(false);
    }
  }

  async function disconnectOtherSessions() {
    if (sessionBusy) return;
    setSessionBusy(true);
    try {
      const response = await fetch("/api/account/sessions", { method: "DELETE" });
      const result = await response.json();
      if (!response.ok || !result.ok) throw new Error(result.error || "Sesiunile nu au putut fi închise.");
      setModal(null);
      showToast("Celelalte sesiuni au fost deconectate.");
    } catch (error) {
      showToast(error instanceof Error ? error.message : "Sesiunile nu au putut fi închise.");
    } finally {
      setSessionBusy(false);
    }
  }

  async function startMfaEnable() {
    if (mfaBusy) return;
    setMfaBusy(true);
    setMfaMode("enable");
    setMfaCode("");
    setMfaQr("");
    setMfaSecret("");

    try {
      const supabase = createClient();
      const { data, error } = await supabase.auth.mfa.enroll({
        factorType: "totp",
        friendlyName: "VELORA Authenticator",
      });
      if (error) throw error;
      setMfaFactorId(data.id);
      setMfaQr(data.totp.qr_code);
      setMfaSecret(data.totp.secret);
      setModal("mfa");
    } catch (error) {
      showToast(error instanceof Error ? error.message : "2FA nu a putut fi inițializată.");
    } finally {
      setMfaBusy(false);
    }
  }

  function startMfaDisable() {
    setMfaMode("disable");
    setMfaCode("");
    setMfaQr("");
    setMfaSecret("");
    setModal("mfa");
  }

  async function closeMfaModal() {
    if (mfaBusy) return;
    if (mfaMode === "enable" && mfaFactorId && !mfaEnabled) {
      const supabase = createClient();
      await supabase.auth.mfa.unenroll({ factorId: mfaFactorId }).catch(() => undefined);
      setMfaFactorId(security.mfaFactorId);
    }
    setModal(null);
    setMfaCode("");
    setMfaQr("");
    setMfaSecret("");
  }

  async function confirmMfa() {
    if (mfaBusy || !mfaFactorId) return;
    if (!/^\d{6}$/.test(mfaCode.trim())) return showToast("Introdu codul de 6 cifre din aplicația de autentificare.");

    setMfaBusy(true);
    try {
      const supabase = createClient();
      const { error: verifyError } = await supabase.auth.mfa.challengeAndVerify({
        factorId: mfaFactorId,
        code: mfaCode.trim(),
      });
      if (verifyError) throw verifyError;

      if (mfaMode === "disable") {
        const { error: unenrollError } = await supabase.auth.mfa.unenroll({ factorId: mfaFactorId });
        if (unenrollError) throw unenrollError;
        setMfaEnabled(false);
        setMfaFactorId(null);
        showToast("Autentificarea în doi pași a fost dezactivată.");
      } else {
        setMfaEnabled(true);
        showToast("Autentificarea în doi pași este activă.");
      }

      setModal(null);
      setMfaCode("");
      setMfaQr("");
      setMfaSecret("");
    } catch (error) {
      showToast(error instanceof Error ? error.message : "Codul nu a putut fi verificat.");
    } finally {
      setMfaBusy(false);
    }
  }

  async function deleteAccount() {
    if (
      deleteBusy ||
      deleteEmail.trim().toLowerCase() !== authenticatedEmail.trim().toLowerCase()
    ) {
      return;
    }
    setDeleteBusy(true);
    try {
      const response = await fetch("/api/account/delete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: deleteEmail.trim() }),
      });
      const result = await response.json();
      if (!response.ok || !result.ok) throw new Error(result.error || "Contul nu a putut fi închis.");
      allowNavigationRef.current = true;
      window.location.href = "/";
    } catch (error) {
      showToast(error instanceof Error ? error.message : "Contul nu a putut fi închis.");
      setDeleteBusy(false);
    }
  }

  const inputClass = "min-h-[48px] w-full rounded-[12px] border border-[#e1d8cf] bg-white px-3.5 text-[14px] text-[#211e1a] outline-none transition focus:border-[#cbb28b] focus:ring-4 focus:ring-[#b99b67]/10 disabled:cursor-wait disabled:bg-[#faf8f4] disabled:opacity-70";
  const labelClass = "mb-2 block text-[10px] font-black tracking-[0.09em] text-[#796f66]";

  return (
    <>
      <div className="mx-auto max-w-[1320px] px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        <section className="mb-6 flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <p className="text-[10px] font-black uppercase tracking-[0.18em] text-[#94784f]">CONT</p>
            <h1 className="mt-2 font-serif text-[43px] font-semibold leading-[0.95] text-[#181716] sm:text-[54px]">Contul meu</h1>
            <p className="mt-4 max-w-[760px] text-[14px] leading-7 text-[#786e65] sm:text-[15px]">
              Administrează profilul VELORA, securitatea autentificării și preferințele generale ale contului.
            </p>
          </div>

          <button
            type="button"
            disabled={!dirty || saving}
            onClick={saveProfile}
            className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-[13px] border border-[#181716] bg-[#181716] px-5 text-[13px] font-extrabold text-white transition hover:bg-[#2a2825] disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Icon name="save" className="h-4 w-4" />
            {saving ? "Se salvează..." : "Salvează modificările"}
          </button>
        </section>

        {dirty && (
          <div className="mb-4 flex flex-col gap-3 rounded-[15px] border border-[#eadcc8] bg-[#fff9ef] px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <b className="block text-[13px] text-[#332b23]">Ai modificări nesalvate</b>
              <span className="mt-1 block text-[11px] text-[#857665]">Salvează profilul înainte să părăsești pagina.</span>
            </div>
            <div className="flex gap-2">
              <button type="button" onClick={resetProfile} className="min-h-[38px] flex-1 rounded-[10px] border border-[#e1d4c4] bg-white px-3 text-[11px] font-extrabold sm:flex-none">Renunță</button>
              <button type="button" onClick={saveProfile} disabled={saving} className="min-h-[38px] flex-1 rounded-[10px] bg-[#181716] px-4 text-[11px] font-extrabold text-white sm:flex-none">Salvează</button>
            </div>
          </div>
        )}

        <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_350px]">
          <div className="grid content-start gap-4">
            <section className="overflow-hidden rounded-[20px] border border-[#e5ddd3] bg-white shadow-[0_14px_38px_rgba(55,42,27,.045)]">
              <div className="px-5 pb-4 pt-5 sm:px-[22px] sm:pt-[22px]">
                <h2 className="font-serif text-[31px] font-semibold leading-none text-[#181716] sm:text-[34px]">Profil</h2>
                <p className="mt-2 text-[13px] leading-6 text-[#786e65]">Datele tale personale folosite în contul VELORA.</p>
              </div>
              <div className="px-5 pb-5 sm:px-[22px] sm:pb-[22px]">
                <div className="mb-[18px] grid grid-cols-[auto_minmax(0,1fr)] items-center gap-3.5 rounded-[15px] border border-[#e8e0d6] bg-[#faf7f2] p-3.5">
                  <div className="grid h-[72px] w-[72px] place-items-center rounded-full bg-[#181716] font-serif text-[28px] font-semibold text-white">{initials}</div>
                  <div className="min-w-0">
                    <b className="block truncate text-[15px] text-[#24201c]">{fullName}</b>
                    <span className="mt-1 block truncate text-[12px] text-[#8a8077]">{profile.email || "—"}</span>
                    <span className="mt-2 inline-flex min-h-7 items-center rounded-full bg-white px-2.5 text-[9px] font-bold text-[#74685d] shadow-sm">Avatar din inițiale</span>
                  </div>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <label><span className={labelClass}>PRENUME</span><input value={profile.firstName} onChange={(e) => updateField("firstName", e.target.value)} className={inputClass} autoComplete="given-name" maxLength={80} disabled={saving} /></label>
                  <label><span className={labelClass}>NUME</span><input value={profile.lastName} onChange={(e) => updateField("lastName", e.target.value)} className={inputClass} autoComplete="family-name" maxLength={80} disabled={saving} /></label>
                  <label className="sm:col-span-2"><span className={labelClass}>EMAIL</span><input type="email" value={profile.email} onChange={(e) => updateField("email", e.target.value)} className={inputClass} autoComplete="email" maxLength={254} disabled={saving} /><small className="mt-2 block text-[11px] leading-5 text-[#958a80]">{pendingEmail ? <>Schimbarea către <b>{pendingEmail}</b> așteaptă confirmarea. Emailul actual de autentificare rămâne <b>{authenticatedEmail}</b> până confirmi.</> : "Dacă schimbi emailul, Supabase poate cere confirmarea noii adrese înainte ca autentificarea să fie mutată."}</small></label>
                  <label><span className={labelClass}>LIMBĂ</span><select value={profile.locale} onChange={(e) => updateField("locale", e.target.value)} className={inputClass} disabled={saving}><option value="ro-RO">Română</option><option value="en-US">English</option></select></label>
                  <label><span className={labelClass}>FUS ORAR IMPLICIT</span><select value={profile.timezone} onChange={(e) => updateField("timezone", e.target.value)} className={inputClass} disabled={saving}><option value="Europe/Bucharest">Europe/Bucharest</option><option value="Europe/London">Europe/London</option><option value="Europe/Paris">Europe/Paris</option><option value="Europe/Berlin">Europe/Berlin</option><option value="Europe/Rome">Europe/Rome</option></select></label>
                </div>
              </div>
            </section>

            <section className="overflow-hidden rounded-[20px] border border-[#e5ddd3] bg-white shadow-[0_14px_38px_rgba(55,42,27,.045)]">
              <div className="px-5 pb-4 pt-5 sm:px-[22px] sm:pt-[22px]">
                <h2 className="font-serif text-[31px] font-semibold leading-none sm:text-[34px]">Securitate</h2>
                <p className="mt-2 text-[13px] leading-6 text-[#786e65]">Protejează accesul la contul și nunțile tale.</p>
              </div>
              <div className="px-5 pb-5 sm:px-[22px] sm:pb-[22px]">
                <SecurityRow icon="key" title="Parolă" description="Schimbă parola numai după verificarea parolei curente."><button type="button" onClick={() => { setPasswordForm({ current: "", next: "", confirm: "" }); setModal("password"); }} className="min-h-[38px] rounded-[10px] border border-[#e2dad1] bg-white px-3 text-[11px] font-extrabold">Schimbă</button></SecurityRow>
                <SecurityRow icon="shield" title="Autentificare în doi pași" description={mfaEnabled ? "TOTP este activ pe contul tău." : "Protejează contul cu o aplicație Authenticator."}><Toggle on={mfaEnabled} disabled={mfaBusy} label="Autentificare în doi pași" onClick={() => mfaEnabled ? startMfaDisable() : startMfaEnable()} /></SecurityRow>
                <SecurityRow icon="devices" title="Sesiuni active" description={`Ultima autentificare: ${formatDateTime(security.lastSignInAt)}`}><button type="button" onClick={() => setModal("sessions")} className="min-h-[38px] rounded-[10px] border border-[#e2dad1] bg-white px-3 text-[11px] font-extrabold">Vezi sesiuni</button></SecurityRow>
              </div>
            </section>

            <section className="overflow-hidden rounded-[20px] border border-[#e5ddd3] bg-white shadow-[0_14px_38px_rgba(55,42,27,.045)]">
              <div className="px-5 pb-4 pt-5 sm:px-[22px] sm:pt-[22px]">
                <h2 className="font-serif text-[31px] font-semibold leading-none sm:text-[34px]">Preferințe</h2>
                <p className="mt-2 text-[13px] leading-6 text-[#786e65]">Alege notificările generale pe care vrei să le primești de la VELORA.</p>
              </div>
              <div className="px-5 pb-5 sm:px-[22px] sm:pb-[22px]">
                <PreferenceRow disabled={saving} title="Notificări importante despre RSVP" description="Actualizări importante legate de răspunsurile invitaților." on={profile.notifications.rsvp} onClick={() => updateNotification("rsvp")} />
                <PreferenceRow disabled={saving} title="Actualizări despre nuntă" description="Deadline-uri și acțiuni importante pentru nunțile tale." on={profile.notifications.wedding} onClick={() => updateNotification("wedding")} />
                <PreferenceRow disabled={saving} title="Noutăți VELORA" description="Informații ocazionale despre funcții noi și îmbunătățiri." on={profile.notifications.news} onClick={() => updateNotification("news")} />
              </div>
            </section>

            <section className="overflow-hidden rounded-[20px] border border-[#e5ddd3] bg-white shadow-[0_14px_38px_rgba(55,42,27,.045)]">
              <div className="px-5 pb-4 pt-5 sm:px-[22px] sm:pt-[22px]">
                <h2 className="font-serif text-[31px] font-semibold leading-none sm:text-[34px]">Zonă sensibilă</h2>
                <p className="mt-2 text-[13px] leading-6 text-[#786e65]">Acțiuni care afectează întregul cont VELORA.</p>
              </div>
              <div className="px-5 pb-5 sm:px-[22px] sm:pb-[22px]">
                <div className="flex gap-3 rounded-[14px] border border-[#efc9c5] bg-[#fff1ef] p-4">
                  <div className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[#f6d7d3] text-[#a64842]"><Icon name="warning" className="h-4 w-4" /></div>
                  <div><b className="block text-[13px] text-[#943e39]">Închiderea contului este definitivă</b><p className="mt-1 text-[11px] leading-5 text-[#9a5a55]">Vor fi eliminate contul personal și datele lui. Workspaces Studio sau partajate nu sunt șterse automat și trebuie transferate înainte.</p></div>
                </div>
                <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"><p className="text-[11px] leading-5 text-[#877b71]">Descarcă ce ai nevoie înainte de închiderea contului.</p><button type="button" onClick={() => { setDeleteEmail(""); setModal("delete"); }} className="min-h-[42px] rounded-[11px] border border-[#edcfcb] bg-[#fff7f6] px-4 text-[11px] font-extrabold text-[#a44842]">Închide contul</button></div>
              </div>
            </section>
          </div>

          <aside className="grid content-start gap-4">
            <section className="rounded-[20px] border border-[#e5ddd3] bg-white p-5 shadow-[0_14px_38px_rgba(55,42,27,.045)]">
              <p className="text-[9px] font-black tracking-[0.12em] text-[#94764f]">CONT VELORA</p>
              <h3 className="mt-2 font-serif text-[31px] font-semibold leading-none">{fullName}</h3>
              <p className="mt-2 break-all text-[12px] text-[#81766d]">{profile.email}</p>
              <div className="mt-4 flex flex-wrap gap-2">
                <Badge>{accountTypeLabel(account.type)}</Badge>
                <Badge>{account.weddingCount} {account.weddingCount === 1 ? "nuntă" : "nunți"}</Badge>
                <Badge dark>Cont activ</Badge>
              </div>
              <div className="mt-4 rounded-[14px] border border-[#e7ded4] bg-[#faf7f2] p-3.5"><p className="text-[9px] font-black uppercase tracking-[0.12em] text-[#8b765a]">PLANURI PER NUNTĂ</p><p className="mt-2 text-[12px] font-bold leading-5 text-[#3e3730]">{planSummary}</p><p className="mt-1 text-[10px] leading-4 text-[#8b8178]">VELORA nu folosește un plan global al contului.</p></div>
            </section>

            <section className="overflow-hidden rounded-[20px] border border-[#e5ddd3] bg-white shadow-[0_14px_38px_rgba(55,42,27,.045)]">
              <div className="px-5 pb-3 pt-5"><h2 className="font-serif text-[29px] font-semibold leading-none">Cont</h2><p className="mt-2 text-[12px] text-[#786e65]">Rezumatul profilului.</p></div>
              <div className="px-5 pb-5">
                <InfoRow label="Tip" value={accountTypeLabel(account.type)} />
                <InfoRow label="Rol" value={roleLabel(account.role)} />
                <InfoRow label="Nunți" value={String(account.weddingCount)} />
                <InfoRow label="Limbă" value={profile.locale === "en-US" ? "English" : "Română"} />
                <InfoRow label="Fus orar" value={profile.timezone} />
              </div>
            </section>

            <section className="overflow-hidden rounded-[20px] border border-[#e5ddd3] bg-white shadow-[0_14px_38px_rgba(55,42,27,.045)]">
              <div className="px-5 pb-3 pt-5"><h2 className="font-serif text-[29px] font-semibold leading-none">Scurtături</h2><p className="mt-2 text-[12px] text-[#786e65]">Administrare rapidă.</p></div>
              <div className="px-5 pb-5">
                <Shortcut label="Nunțile mele" href="/app" />
                <Shortcut label="Plan & Billing" href={`/app/weddings/${weddingId}/billing`} />
                <Shortcut label="Setări nuntă" href={`/app/weddings/${weddingId}/settings`} />
              </div>
            </section>
          </aside>
        </div>
      </div>

      {dirty && <div className="fixed inset-x-3 bottom-3 z-[120] flex items-center gap-2 rounded-[15px] border border-[#dfd3c4] bg-white/95 p-2.5 shadow-[0_20px_55px_rgba(31,25,19,.18)] backdrop-blur min-[961px]:hidden"><button type="button" onClick={resetProfile} className="min-h-[42px] flex-1 rounded-[11px] border border-[#e3dbd1] text-[11px] font-extrabold">Renunță</button><button type="button" onClick={saveProfile} disabled={saving} className="min-h-[42px] flex-[1.4] rounded-[11px] bg-[#181716] text-[11px] font-extrabold text-white">{saving ? "Se salvează..." : "Salvează"}</button></div>}

      {modal === "password" && <Modal title="Schimbă parola" eyebrow="SECURITATE" description="Verificăm parola curentă înainte de actualizare." onClose={() => { if (!passwordBusy) setModal(null); }}><div className="grid gap-3"><Field label="PAROLA CURENTĂ"><input type="password" autoComplete="current-password" value={passwordForm.current} onChange={(e) => setPasswordForm((v) => ({ ...v, current: e.target.value }))} className={inputClass} maxLength={128} /></Field><Field label="PAROLA NOUĂ"><input type="password" autoComplete="new-password" value={passwordForm.next} onChange={(e) => setPasswordForm((v) => ({ ...v, next: e.target.value }))} className={inputClass} maxLength={128} /><small className="mt-2 block text-[11px] text-[#958a80]">Minimum 8 caractere.</small></Field><Field label="CONFIRMĂ PAROLA"><input type="password" autoComplete="new-password" value={passwordForm.confirm} onChange={(e) => setPasswordForm((v) => ({ ...v, confirm: e.target.value }))} className={inputClass} maxLength={128} /></Field></div><ModalActions><button type="button" onClick={() => setModal(null)} disabled={passwordBusy} className="modal-secondary">Renunță</button><button type="button" onClick={changePassword} disabled={passwordBusy} className="modal-primary">{passwordBusy ? "Se verifică..." : "Schimbă parola"}</button></ModalActions></Modal>}

      {modal === "sessions" && <Modal title="Dispozitive conectate" eyebrow="SESIUNI ACTIVE" description="Supabase protejează sesiunile contului tău." onClose={() => { if (!sessionBusy) setModal(null); }}><div className="rounded-[15px] border border-[#e6ddd3] bg-[#faf7f2] p-4"><div className="flex items-start gap-3"><div className="grid h-10 w-10 shrink-0 place-items-center rounded-[12px] bg-white text-[#6f604f]"><Icon name="devices" className="h-5 w-5" /></div><div className="min-w-0"><b className="block text-[13px]">{browserLabel()}</b><p className="mt-1 text-[11px] leading-5 text-[#81766d]">Acest dispozitiv · ultima autentificare {formatDateTime(security.lastSignInAt)}</p></div><Badge>Curent</Badge></div></div><div className="mt-3 rounded-[12px] border border-[#e8dfd4] bg-[#fcf8f2] p-3 text-[11px] leading-5 text-[#7e7267]">VELORA nu inventează o listă de dispozitive: Supabase permite deconectarea reală a tuturor celorlalte sesiuni, dar nu expune în client o listă completă a lor.</div><ModalActions><button type="button" onClick={() => setModal(null)} disabled={sessionBusy} className="modal-secondary">Închide</button><button type="button" onClick={disconnectOtherSessions} disabled={sessionBusy} className="modal-danger">{sessionBusy ? "Se deconectează..." : "Deconectează celelalte sesiuni"}</button></ModalActions></Modal>}

      {modal === "mfa" && <Modal title={mfaMode === "enable" ? "Activează 2FA" : "Dezactivează 2FA"} eyebrow="AUTENTIFICARE ÎN DOI PAȘI" description={mfaMode === "enable" ? "Scanează codul cu Google Authenticator, Microsoft Authenticator, 1Password sau altă aplicație TOTP." : "Confirmă un cod din Authenticator înainte de dezactivare."} onClose={closeMfaModal}>{mfaMode === "enable" && mfaQr && <div className="grid gap-4 sm:grid-cols-[190px_minmax(0,1fr)] sm:items-center"><div className="mx-auto rounded-[16px] border border-[#e2dad1] bg-white p-3"><img src={mfaQr} alt="QR pentru configurarea autentificării în doi pași" className="h-[164px] w-[164px]" /></div><div><b className="text-[12px]">Nu poți scana QR-ul?</b><p className="mt-1 text-[11px] leading-5 text-[#81766d]">Introdu manual cheia în aplicația de autentificare.</p><code className="mt-3 block break-all rounded-[10px] bg-[#f3efe9] p-3 text-[11px] text-[#4c433b]">{mfaSecret}</code></div></div>}<div className="mt-4"><Field label="COD DE 6 CIFRE"><input inputMode="numeric" autoComplete="one-time-code" maxLength={6} value={mfaCode} onChange={(e) => setMfaCode(e.target.value.replace(/\D/g, "").slice(0, 6))} className={`${inputClass} text-center text-[20px] font-black tracking-[0.35em]`} placeholder="000000" /></Field></div><ModalActions><button type="button" onClick={closeMfaModal} disabled={mfaBusy} className="modal-secondary">Renunță</button><button type="button" onClick={confirmMfa} disabled={mfaBusy || mfaCode.length !== 6} className={mfaMode === "disable" ? "modal-danger" : "modal-primary"}>{mfaBusy ? "Se verifică..." : mfaMode === "enable" ? "Activează 2FA" : "Dezactivează 2FA"}</button></ModalActions></Modal>}

      {modal === "delete" && <Modal title="Închizi contul VELORA?" eyebrow="ÎNCHIDERE CONT" description="Pentru siguranță, scrie emailul actual de autentificare pentru confirmare." onClose={() => { if (!deleteBusy) setModal(null); }}><div className="flex gap-3 rounded-[14px] border border-[#efc9c5] bg-[#fff1ef] p-4"><div className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[#f6d7d3] text-[#a64842]"><Icon name="warning" className="h-4 w-4" /></div><div><b className="block text-[13px] text-[#943e39]">Acțiune definitivă</b><p className="mt-1 text-[11px] leading-5 text-[#9a5a55]">Contul personal și nunțile lui vor fi șterse. Workspaces partajate sunt protejate și blochează ștergerea până la transfer.</p></div></div>{pendingEmail && <div className="mt-3 rounded-[12px] border border-[#e8dfd4] bg-[#fcf8f2] p-3 text-[11px] leading-5 text-[#7e7267]">Ai o schimbare de email în așteptare. Pentru această confirmare folosește încă <b>{authenticatedEmail}</b>.</div>}<div className="mt-4"><Field label="CONFIRMĂ EMAILUL"><input type="email" value={deleteEmail} onChange={(e) => setDeleteEmail(e.target.value)} className={inputClass} placeholder={authenticatedEmail} autoComplete="email" maxLength={254} /></Field></div><ModalActions><button type="button" onClick={() => setModal(null)} disabled={deleteBusy} className="modal-secondary">Renunță</button><button type="button" onClick={deleteAccount} disabled={deleteBusy || deleteEmail.trim().toLowerCase() !== authenticatedEmail.trim().toLowerCase()} className="modal-danger">{deleteBusy ? "Se închide..." : "Închide definitiv contul"}</button></ModalActions></Modal>}

      <style jsx global>{`
        .modal-primary,.modal-secondary,.modal-danger{min-height:44px;flex:1;border-radius:11px;padding:0 14px;font-size:12px;font-weight:800;transition:.18s}
        .modal-primary{background:#181716;color:white;border:1px solid #181716}.modal-secondary{background:white;color:#2b2723;border:1px solid #e2dad1}.modal-danger{background:#fff7f6;color:#a44842;border:1px solid #edcfcb}.modal-primary:disabled,.modal-secondary:disabled,.modal-danger:disabled{opacity:.45;cursor:not-allowed}
      `}</style>

      <div className={`pointer-events-none fixed bottom-5 left-1/2 z-[30000] max-w-[calc(100vw-28px)] -translate-x-1/2 rounded-[12px] bg-[#191817] px-4 py-3 text-center text-[11px] font-bold text-white shadow-[0_18px_55px_rgba(0,0,0,.24)] transition-all ${toast ? "translate-y-0 opacity-100" : "translate-y-3 opacity-0"}`} role="status" aria-live="polite">{toast || "VELORA"}</div>
    </>
  );
}

function SecurityRow({ icon, title, description, children }: { icon: IconName; title: string; description: string; children: ReactNode }) {
  return <div className="flex min-h-[76px] items-center justify-between gap-4 border-t border-[#eee7df] py-3 first:border-t-0"><div className="flex min-w-0 items-start gap-3"><div className="grid h-9 w-9 shrink-0 place-items-center rounded-[11px] bg-[#f4efe8] text-[#6f604f]"><Icon name={icon} className="h-[17px] w-[17px]" /></div><div><b className="block text-[13px] text-[#2c2722]">{title}</b><p className="mt-1 text-[11px] leading-5 text-[#877c73]">{description}</p></div></div>{children}</div>;
}

function PreferenceRow({ title, description, on, onClick, disabled = false }: { title: string; description: string; on: boolean; onClick: () => void; disabled?: boolean }) {
  return <div className="flex min-h-[76px] items-center justify-between gap-4 border-t border-[#eee8e0] py-3 first:border-t-0"><div className="min-w-0 pr-2"><b className="block text-[13px] text-[#2c2722]">{title}</b><p className="mt-1 text-[11px] leading-5 text-[#887e75]">{description}</p></div><Toggle on={on} onClick={onClick} disabled={disabled} label={title} /></div>;
}

function Badge({ children, dark = false }: { children: ReactNode; dark?: boolean }) {
  return <span className={`inline-flex min-h-[29px] items-center rounded-full px-2.5 text-[9px] font-extrabold ${dark ? "bg-[#181716] text-white" : "bg-[#f4efe8] text-[#695c4f]"}`}>{children}</span>;
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return <div className="flex min-h-[56px] items-center justify-between gap-3 border-t border-[#eee7df] first:border-t-0"><span className="text-[11px] text-[#8b8178]">{label}</span><b className="max-w-[65%] text-right text-[11px] text-[#2d2823]">{value}</b></div>;
}

function Shortcut({ label, href }: { label: string; href: string }) {
  return <div className="flex min-h-[58px] items-center justify-between gap-3 border-t border-[#eee7df] first:border-t-0"><span className="text-[11px] text-[#746b63]">{label}</span><Link href={href} className="inline-flex min-h-[36px] items-center gap-1.5 rounded-[9px] border border-[#e2dad1] bg-white px-3 text-[10px] font-extrabold text-[#2f2a25]">Deschide <Icon name="arrow" className="h-3.5 w-3.5" /></Link></div>;
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return <label><span className="mb-2 block text-[10px] font-black tracking-[0.09em] text-[#796f66]">{label}</span>{children}</label>;
}

function Modal({ title, eyebrow, description, onClose, children }: { title: string; eyebrow: string; description: string; onClose: () => void | Promise<void>; children: ReactNode }) {
  useEffect(() => {
    const oldOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") void onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = oldOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-[25000] flex items-end justify-center bg-[rgba(16,15,14,.62)] p-0 backdrop-blur-[8px] sm:items-center sm:p-5"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) void onClose();
      }}
      role="presentation"
    >
      <div
        className="flex max-h-[94dvh] w-full flex-col overflow-hidden rounded-t-[24px] bg-[#fffdf9] shadow-[0_30px_90px_rgba(0,0,0,.28)] sm:w-[min(590px,100%)] sm:rounded-[23px]"
        role="dialog"
        aria-modal="true"
        aria-label={title}
      >
        <div className="shrink-0 flex items-start justify-between gap-4 border-b border-[#e8e0d7] px-5 py-5 sm:px-[22px]">
          <div className="min-w-0">
            <span className="text-[9px] font-black tracking-[0.14em] text-[#96764e]">{eyebrow}</span>
            <h3 className="mt-2 font-serif text-[32px] font-semibold leading-none sm:text-[35px]">{title}</h3>
            <p className="mt-2 text-[12px] leading-5 text-[#81766d]">{description}</p>
          </div>
          <button type="button" onClick={() => void onClose()} className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-[#e3dad1] bg-white text-[#3d3731]" aria-label="Închide">
            <Icon name="x" className="h-4 w-4" />
          </button>
        </div>
        <div className="min-h-0 overflow-y-auto overscroll-contain px-5 py-5 sm:px-[22px]">
          {children}
        </div>
      </div>
    </div>
  );
}

function ModalActions({ children }: { children: ReactNode }) {
  return <div className="sticky bottom-0 z-10 -mx-5 -mb-5 mt-5 flex flex-col gap-2 border-t border-[#e8e0d7] bg-[#fffdf9] px-5 py-4 sm:-mx-[22px] sm:flex-row sm:px-[22px]">{children}</div>;
}
