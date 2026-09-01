"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";

type PlanCode = "free" | "premium" | "pro";
type JsonValue = string | number | boolean | null | JsonValue[] | { [key: string]: JsonValue };

type PlanInfo = {
  code: PlanCode;
  name: string;
  priceRon: number;
  sortOrder: number;
  entitlements: Record<string, JsonValue>;
};

type ActiveLicense = {
  planCode: PlanCode;
  source: string;
  purchasedAt: string | null;
  activatedAt: string | null;
  expiresAt: string | null;
  provider: string | null;
  amountPaidRon: number | null;
} | null;

type BillingProfile = {
  billingName: string;
  taxId: string;
  country: string;
  address: string;
  city: string;
  postalCode: string;
  billingEmail: string;
};

type BillingTransaction = {
  id: string;
  purpose: string;
  targetPlan: PlanCode | null;
  amountRon: number;
  currency: string;
  provider: string | null;
  status: string;
  createdAt: string;
  paidAt: string | null;
  invoiceNumber: string | null;
  invoiceUrl: string | null;
};

type PlanBillingShellProps = {
  weddingId: string;
  coupleName: string;
  eventDateLabel: string;
  city: string | null;
  currentPlan: PlanCode;
  plans: PlanInfo[];
  activeLicense: ActiveLicense;
  billingProfile: BillingProfile;
  transactions: BillingTransaction[];
};

type IconName =
  | "sparkles"
  | "check"
  | "minus"
  | "credit"
  | "receipt"
  | "shield"
  | "calendar"
  | "arrow"
  | "close"
  | "save"
  | "clock"
  | "external";

function Icon({ name, className = "h-4 w-4" }: { name: IconName; className?: string }) {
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

  if (name === "check") {
    return <svg {...common}><path d="m5 12 4 4L19 6" /></svg>;
  }
  if (name === "minus") {
    return <svg {...common}><path d="M5 12h14" /></svg>;
  }
  if (name === "credit") {
    return <svg {...common}><rect x="3" y="5" width="18" height="14" rx="3" /><path d="M3 9h18M7 15h4" /></svg>;
  }
  if (name === "receipt") {
    return <svg {...common}><path d="M6 3h12v18l-3-2-3 2-3-2-3 2V3Z" /><path d="M9 8h6M9 12h6M9 16h4" /></svg>;
  }
  if (name === "shield") {
    return <svg {...common}><path d="M12 3 5 6v5c0 4.5 2.8 8 7 10 4.2-2 7-5.5 7-10V6l-7-3Z" /><path d="m9 12 2 2 4-4" /></svg>;
  }
  if (name === "calendar") {
    return <svg {...common}><rect x="3" y="5" width="18" height="16" rx="3" /><path d="M8 3v4M16 3v4M3 10h18" /></svg>;
  }
  if (name === "arrow") {
    return <svg {...common}><path d="M5 12h14M14 7l5 5-5 5" /></svg>;
  }
  if (name === "close") {
    return <svg {...common}><path d="M6 6l12 12M18 6 6 18" /></svg>;
  }
  if (name === "save") {
    return <svg {...common}><path d="M5 4h12l2 2v14H5V4Z" /><path d="M8 4v6h8V4M8 20v-6h8v6" /></svg>;
  }
  if (name === "clock") {
    return <svg {...common}><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></svg>;
  }
  if (name === "external") {
    return <svg {...common}><path d="M14 5h5v5M19 5l-8 8" /><path d="M18 13v5a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" /></svg>;
  }
  return <svg {...common}><path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3Z" /><path d="M18 16l.8 2.2L21 19l-2.2.8L18 22l-.8-2.2L15 19l2.2-.8L18 16Z" /></svg>;
}

const rank: Record<PlanCode, number> = {
  free: 0,
  premium: 1,
  pro: 2,
};

function boolValue(value: JsonValue | undefined) {
  return value === true || (typeof value === "string" && value.toLowerCase() === "true");
}

function numberValue(value: JsonValue | undefined) {
  if (typeof value === "number") return value;
  if (typeof value === "string" && value.trim() && Number.isFinite(Number(value))) {
    return Number(value);
  }
  return null;
}

function formatMoney(value: number, currency = "RON") {
  return new Intl.NumberFormat("ro-RO", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(value);
}

function formatDate(value: string | null) {
  if (!value) return "—";
  return new Intl.DateTimeFormat("ro-RO", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(value));
}

function planLabel(code: PlanCode) {
  if (code === "free") return "FREE";
  if (code === "premium") return "PREMIUM";
  return "PRO";
}

function statusLabel(status: string) {
  const labels: Record<string, string> = {
    created: "Creată",
    pending: "În așteptare",
    paid: "Plătită",
    failed: "Eșuată",
    refunded: "Rambursată",
    cancelled: "Anulată",
  };
  return labels[status] || status;
}

function statusClasses(status: string) {
  if (status === "paid") return "bg-[#edf5ee] text-[#55755d]";
  if (status === "created" || status === "pending") return "bg-[#f7f0df] text-[#8a6d2d]";
  if (status === "failed" || status === "cancelled") return "bg-[#f7e9e7] text-[#9a544c]";
  return "bg-[#f0ece7] text-[#756c64]";
}

function planFeatures(plan: PlanInfo) {
  const e = plan.entitlements;
  const maxGuests = numberValue(e.max_guests);
  const testLimit = numberValue(e.rsvp_test_limit);
  const storage = numberValue(e.gallery_storage_mb);

  return [
    {
      label: boolValue(e.publish_invitation)
        ? "Publicare invitație"
        : "Builder în mod de test",
      enabled: true,
    },
    {
      label: maxGuests
        ? `Până la ${new Intl.NumberFormat("ro-RO").format(maxGuests)} invitați`
        : testLimit
          ? `RSVP test · ${testLimit} răspunsuri`
          : "RSVP",
      enabled: Boolean(maxGuests || testLimit),
    },
    { label: "Planul Meselor", enabled: boolValue(e.seating) },
    { label: "Guestbook", enabled: boolValue(e.guestbook) },
    { label: "QR Find Your Seat", enabled: boolValue(e.qr_seating) },
    { label: "Auto-așezare", enabled: boolValue(e.auto_seating) },
    {
      label: storage
        ? `Galerie · ${storage >= 1024 ? `${Math.round(storage / 1024)} GB` : `${storage} MB`}`
        : "Galerie",
      enabled: Boolean(storage),
    },
  ];
}

export default function PlanBillingShell({
  weddingId,
  coupleName,
  eventDateLabel,
  city,
  currentPlan,
  plans,
  activeLicense,
  billingProfile,
  transactions,
}: PlanBillingShellProps) {
  const router = useRouter();
  const [profile, setProfile] = useState<BillingProfile>(billingProfile);
  const [savedProfile, setSavedProfile] = useState<BillingProfile>(billingProfile);
  const [saving, setSaving] = useState(false);
  const [requestedPlan, setRequestedPlan] = useState<PlanCode | null>(null);
  const [creatingCheckout, setCreatingCheckout] = useState(false);
  const [confirmingPayment, setConfirmingPayment] = useState(false);
  const [toast, setToast] = useState("");

  const dirty = useMemo(
    () => JSON.stringify(profile) !== JSON.stringify(savedProfile),
    [profile, savedProfile]
  );

  const currentPlanInfo =
    plans.find((plan) => plan.code === currentPlan) ||
    ({
      code: currentPlan,
      name: planLabel(currentPlan),
      priceRon: 0,
      sortOrder: rank[currentPlan],
      entitlements: {},
    } satisfies PlanInfo);

  const requestedPlanInfo = requestedPlan
    ? plans.find((plan) => plan.code === requestedPlan) || null
    : null;

  const requestedUpgradeAmount = requestedPlanInfo
    ? Math.max(0, requestedPlanInfo.priceRon - currentPlanInfo.priceRon)
    : 0;

  const hasPendingRequest = (planCode: PlanCode) =>
    transactions.some(
      (transaction) =>
        transaction.targetPlan === planCode &&
        (transaction.status === "created" || transaction.status === "pending")
    );

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(""), 2600);
    return () => window.clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    if (!dirty) return;
    const onBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = "";
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [dirty]);

  function updateProfile(key: keyof BillingProfile, value: string) {
    setProfile((current) => ({ ...current, [key]: value }));
  }

  async function saveBillingProfile() {
    if (saving) return;

    if (!profile.billingName.trim()) {
      setToast("Completează numele sau denumirea de facturare.");
      return;
    }
    if (!profile.country.trim()) {
      setToast("Completează țara.");
      return;
    }
    if (profile.billingEmail.trim() && !/^\S+@\S+\.\S+$/.test(profile.billingEmail.trim())) {
      setToast("Adresa de e-mail pentru facturare nu este validă.");
      return;
    }

    setSaving(true);
    try {
      const response = await fetch(`/api/weddings/${weddingId}/billing/profile`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(profile),
      });
      const result = await response.json();
      if (!response.ok || !result.ok) {
        throw new Error(result.error || "Datele de facturare nu au putut fi salvate.");
      }
      setProfile(result.profile);
      setSavedProfile(result.profile);
      setToast("Datele de facturare au fost salvate.");
      router.refresh();
    } catch (error) {
      setToast(error instanceof Error ? error.message : "Salvarea a eșuat.");
    } finally {
      setSaving(false);
    }
  }

  useEffect(() => {
    const url = new URL(window.location.href);
    const checkoutState = url.searchParams.get("checkout");
    const sessionId = url.searchParams.get("session_id");

    const clearCheckoutParams = () => {
      url.searchParams.delete("checkout");
      url.searchParams.delete("session_id");
      window.history.replaceState({}, "", `${url.pathname}${url.search}${url.hash}`);
    };

    if (checkoutState === "cancelled") {
      setToast("Plata a fost anulată. Poți relua checkout-ul oricând.");
      clearCheckoutParams();
      return;
    }

    if (checkoutState !== "success" || !sessionId) return;

    let cancelled = false;
    let retryTimer: number | null = null;

    async function confirmPayment(attempt = 0) {
      if (!cancelled) setConfirmingPayment(true);

      try {
        const response = await fetch(`/api/weddings/${weddingId}/billing/confirm`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ sessionId }),
          cache: "no-store",
        });
        const result = await response.json();

        if (!response.ok || !result.ok) {
          throw new Error(result.error || "Plata nu a putut fi confirmată.");
        }

        if (cancelled) return;

        if (result.paid) {
          const activePlan =
            result.activePlan === "pro"
              ? "PRO"
              : result.activePlan === "premium"
                ? "PREMIUM"
                : result.targetPlan === "pro"
                  ? "PRO"
                  : result.targetPlan === "premium"
                    ? "PREMIUM"
                    : null;

          setToast(
            activePlan
              ? `Plată confirmată. Planul ${activePlan} este activ.`
              : "Plata a fost confirmată."
          );
          clearCheckoutParams();
          router.refresh();
          setConfirmingPayment(false);
          return;
        }

        if (attempt < 3) {
          retryTimer = window.setTimeout(() => {
            void confirmPayment(attempt + 1);
          }, 1400 + attempt * 600);
          return;
        }

        setToast(
          "Stripe procesează încă plata. Poți reîncărca pagina pentru o nouă verificare."
        );
        // Păstrăm session_id în URL: un refresh poate relua verificarea în siguranță.
        setConfirmingPayment(false);
      } catch (error) {
        if (!cancelled) {
          setToast(
            error instanceof Error
              ? `${error.message} Poți reîncărca pagina pentru a reîncerca verificarea.`
              : "Plata nu a putut fi verificată. Poți reîncărca pagina pentru a reîncerca."
          );
          // Nu ștergem session_id la o eroare temporară; altfel utilizatorul pierde retry-ul.
          setConfirmingPayment(false);
        }
      }
    }

    void confirmPayment();

    return () => {
      cancelled = true;
      if (retryTimer !== null) window.clearTimeout(retryTimer);
    };
  }, [router, weddingId]);

  useEffect(() => {
    const modalOpen = Boolean(requestedPlan) || confirmingPayment;
    if (!modalOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [requestedPlan, confirmingPayment]);

  useEffect(() => {
    if (!requestedPlan || confirmingPayment) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !creatingCheckout) {
        setRequestedPlan(null);
      }
    };

    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [requestedPlan, confirmingPayment, creatingCheckout]);

  function openPlanModal(planCode: PlanCode) {
    if (planCode === currentPlan || rank[planCode] < rank[currentPlan]) return;
    setRequestedPlan(planCode);
  }

  async function createCheckoutRequest() {
    if (creatingCheckout || !requestedPlan || requestedPlan === "free") return;
    setCreatingCheckout(true);
    try {
      const response = await fetch(`/api/weddings/${weddingId}/billing/checkout`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ targetPlan: requestedPlan }),
      });
      const result = await response.json();
      if (!response.ok || !result.ok || !result.url) {
        throw new Error(result.error || "Checkout-ul Stripe nu a putut fi creat.");
      }

      window.location.assign(result.url);
    } catch (error) {
      setToast(
        error instanceof Error
          ? error.message
          : "Checkout-ul Stripe nu a putut fi creat."
      );
      setCreatingCheckout(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#f4f1eb] text-[#1d1a17]">
      <div className="mx-auto w-full max-w-[1540px] px-4 py-6 sm:px-7 lg:px-10 lg:py-9">
        <header className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-3xl">
            <div className="text-[10px] font-black uppercase tracking-[0.24em] text-[#9b7b45]">
              PLAN & FACTURARE
            </div>
            <h1 className="mt-3 font-serif text-[44px] leading-[.98] tracking-[-0.03em] sm:text-[54px]">
              Planul nunții
            </h1>
            <p className="mt-4 max-w-[760px] text-[14px] leading-7 text-[#786f67]">
              Compară planurile, verifică licența și istoricul plăților pentru nunta activă. FREE, PREMIUM și PRO se aplică separat fiecărei nunți.
            </p>
          </div>

          <div className="rounded-full border border-[#dfd5c8] bg-white px-4 py-2 text-[10px] font-black tracking-[0.08em] text-[#71675d] shadow-[0_8px_26px_rgba(48,37,24,.04)]">
            {coupleName}
          </div>
        </header>

        <section className="mt-7 overflow-hidden rounded-[28px] border border-[#23211e] bg-[#181816] text-white shadow-[0_24px_70px_rgba(35,28,19,.15)]">
          <div className="grid gap-8 p-6 sm:p-8 xl:grid-cols-[minmax(0,1fr)_360px] xl:items-end xl:p-9">
            <div>
              <div className="flex flex-wrap items-center gap-3">
                <span className="rounded-full bg-[#c4a56b] px-3 py-1.5 text-[9px] font-black tracking-[0.12em] text-[#191713]">
                  {planLabel(currentPlan)}
                </span>
                <span className="text-[11px] font-bold text-white/48">Plan activ · doar pentru această nuntă</span>
              </div>
              <h2 className="mt-5 font-serif text-[43px] leading-none sm:text-[55px]">
                VELORA {planLabel(currentPlan)}
              </h2>
              <p className="mt-4 max-w-2xl text-[13px] leading-6 text-white/58">
                {currentPlan === "free"
                  ? "Poți construi și testa experiența VELORA. Publicarea și modulele premium rămân blocate până la upgrade."
                  : currentPlan === "premium"
                    ? "Invitația publică, RSVP, Planul Meselor și Guestbook sunt active pentru această nuntă."
                    : "Toate funcțiile VELORA, inclusiv QR Find Your Seat și Auto-așezarea, sunt active pentru această nuntă."}
              </p>
            </div>

            <div className="rounded-[22px] border border-white/10 bg-white/[0.055] p-5">
              <span className="text-[9px] font-black uppercase tracking-[0.18em] text-[#d1b87f]">VALOARE PLAN</span>
              <div className="mt-2 flex items-baseline gap-2">
                <b className="text-[30px]">{formatMoney(currentPlanInfo.priceRon)}</b>
                <span className="text-[10px] font-bold text-white/45">/ nuntă</span>
              </div>
              <div className="mt-5 border-t border-white/10 pt-4 text-[11px] leading-6 text-white/58">
                <div>{eventDateLabel}{city ? ` · ${city}` : ""}</div>
                <div className="mt-1">Licență: {activeLicense ? "activă" : currentPlan === "free" ? "FREE implicit" : "—"}</div>
              </div>
            </div>
          </div>
        </section>

        <section className="mt-7">
          <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <span className="text-[9px] font-black uppercase tracking-[0.2em] text-[#9b7b45]">ALEGE EXPERIENȚA</span>
              <h2 className="mt-2 font-serif text-[36px] leading-none sm:text-[41px]">Trei niveluri. O singură nuntă.</h2>
            </div>
            <p className="max-w-[520px] text-[11px] leading-5 text-[#847a71] sm:text-right">
              Prețul este o singură plată pentru nunta activă. La upgrade plătești doar diferența față de planul deja activ.
            </p>
          </div>

          <div className="grid gap-4 xl:grid-cols-3 xl:items-stretch">
            {plans.map((plan) => {
              const isCurrent = plan.code === currentPlan;
              const isLower = rank[plan.code] < rank[currentPlan];
              const pending = hasPendingRequest(plan.code);
              const features = planFeatures(plan);
              const isPremium = plan.code === "premium";
              const isPro = plan.code === "pro";
              const upgradeAmount = Math.max(0, plan.priceRon - currentPlanInfo.priceRon);

              const cardClass = isPro
                ? "border-[#24211d] bg-[#191816] text-white shadow-[0_26px_75px_rgba(28,22,16,.16)]"
                : isPremium
                  ? "border-[#b79a63] bg-[#fffdf8] text-[#1d1a17] shadow-[0_25px_70px_rgba(91,69,31,.11)] ring-1 ring-[#b79a63]/20"
                  : "border-[#e2d9cf] bg-white text-[#1d1a17] shadow-[0_14px_40px_rgba(49,38,25,.045)]";

              return (
                <article
                  key={plan.code}
                  className={`relative flex min-h-[535px] flex-col overflow-hidden rounded-[28px] border p-6 transition duration-200 sm:p-7 ${cardClass} ${isPremium ? "xl:-translate-y-2" : ""}`}
                >
                  {isPremium && (
                    <div className="absolute inset-x-0 top-0 h-[4px] bg-[#b99b61]" />
                  )}
                  {isPro && (
                    <div className="pointer-events-none absolute -right-20 -top-20 h-56 w-56 rounded-full border border-white/10 bg-white/[0.025]" />
                  )}

                  <div className="relative flex items-start justify-between gap-4">
                    <div className={`grid h-11 w-11 place-items-center rounded-[14px] ${isPro ? "border border-white/10 bg-white/[0.06] text-[#d7be89]" : isPremium ? "bg-[#eee3ce] text-[#765f35]" : "bg-[#f1ede7] text-[#76695b]"}`}>
                      <Icon name={isPro ? "sparkles" : isPremium ? "shield" : "calendar"} className="h-5 w-5" />
                    </div>
                    <div className="flex flex-wrap justify-end gap-2">
                      {isPremium && !isCurrent && (
                        <span className="rounded-full bg-[#1b1916] px-3 py-1.5 text-[8px] font-black uppercase tracking-[0.12em] text-white">RECOMANDAT</span>
                      )}
                      {isCurrent && (
                        <span className={`rounded-full px-3 py-1.5 text-[8px] font-black uppercase tracking-[0.12em] ${isPro ? "bg-[#d1b479] text-[#171511]" : "bg-[#1b1916] text-white"}`}>PLANUL TĂU</span>
                      )}
                    </div>
                  </div>

                  <div className="relative mt-7">
                    <span className={`text-[8px] font-black uppercase tracking-[0.2em] ${isPro ? "text-[#d0b77e]" : "text-[#9a8061]"}`}>VELORA</span>
                    <h3 className="mt-2 font-serif text-[43px] leading-[.9]">{planLabel(plan.code)}</h3>
                    <div className="mt-5 flex items-end gap-2">
                      <b className="text-[31px] leading-none tracking-[-0.03em]">{formatMoney(plan.priceRon)}</b>
                      <span className={`pb-0.5 text-[9px] font-bold ${isPro ? "text-white/45" : "text-[#93897f]"}`}>o singură plată</span>
                    </div>
                    <p className={`mt-5 min-h-[54px] text-[12px] leading-6 ${isPro ? "text-white/58" : "text-[#81776e]"}`}>
                      {plan.code === "free"
                        ? "Pornești organizarea și testezi experiența VELORA înainte de publicare."
                        : plan.code === "premium"
                          ? "Tot ce ai nevoie pentru invitație, RSVP și organizarea completă a majorității nunților."
                          : "Nivelul complet VELORA pentru automatizare, QR Find Your Seat și experiență fără compromisuri."}
                    </p>
                  </div>

                  <div className={`relative my-6 h-px ${isPro ? "bg-white/10" : "bg-[#ebe3da]"}`} />

                  <div className="relative">
                    <span className={`text-[8px] font-black uppercase tracking-[0.16em] ${isPro ? "text-white/42" : "text-[#9a8b7c]"}`}>INCLUDE</span>
                    <ul className="mt-4 grid gap-3">
                      {features.map((feature) => (
                        <li
                          key={feature.label}
                          className={`flex items-center gap-2.5 text-[11px] font-semibold ${
                            feature.enabled
                              ? isPro ? "text-white/82" : "text-[#403a34]"
                              : isPro ? "text-white/28" : "text-[#aaa197]"
                          }`}
                        >
                          <span className={`grid h-6 w-6 shrink-0 place-items-center rounded-full ${
                            feature.enabled
                              ? isPro ? "bg-[#d0b578]/15 text-[#d7be89]" : isPremium ? "bg-[#eee3ce] text-[#765f35]" : "bg-[#f1ece4] text-[#7b6743]"
                              : isPro ? "bg-white/[0.04] text-white/25" : "bg-[#f5f2ee] text-[#b6aea5]"
                          }`}>
                            <Icon name={feature.enabled ? "check" : "minus"} className="h-3.5 w-3.5" />
                          </span>
                          {feature.label}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="relative mt-auto pt-7">
                    {!isCurrent && !isLower && (
                      <div className={`mb-3 flex items-center justify-between rounded-[12px] px-3 py-2.5 text-[9px] ${isPro ? "border border-white/10 bg-white/[0.045] text-white/55" : "border border-[#e7ddd0] bg-[#faf7f1] text-[#80756b]"}`}>
                        <span>{pending ? "Checkout început" : "De plată acum"}</span>
                        <b className={isPro ? "text-[#e3cca0]" : "text-[#5e4b2f]"}>{formatMoney(upgradeAmount)}</b>
                      </div>
                    )}

                    <button
                      type="button"
                      disabled={isCurrent || isLower}
                      onClick={() => openPlanModal(plan.code)}
                      className={`flex min-h-[50px] w-full items-center justify-center gap-2 rounded-[14px] border px-4 text-[11px] font-black transition ${
                        isCurrent
                          ? isPro
                            ? "cursor-default border-[#d1b479]/35 bg-[#d1b479] text-[#171511]"
                            : "cursor-default border-[#1c1a17] bg-[#1c1a17] text-white"
                          : isLower
                            ? isPro
                              ? "cursor-not-allowed border-white/10 bg-white/[0.035] text-white/30"
                              : "cursor-not-allowed border-[#e3ddd5] bg-[#f8f6f3] text-[#aaa198]"
                            : isPro
                              ? "border-[#d1b479] bg-[#d1b479] text-[#171511] hover:bg-[#dec793]"
                              : isPremium
                                ? "border-[#1c1a17] bg-[#1c1a17] text-white hover:bg-[#302c27]"
                                : "border-[#d9d0c6] bg-white text-[#28231f] hover:border-[#bda677] hover:bg-[#fbf8f2]"
                      }`}
                    >
                      {isCurrent
                        ? "Plan activ"
                        : isLower
                          ? "Inclus în planul actual"
                          : pending
                            ? "Continuă plata"
                            : `Alege ${planLabel(plan.code)}`}
                      {!isCurrent && !isLower && <Icon name="arrow" className="h-4 w-4" />}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        <section className="mt-6 grid gap-5 xl:grid-cols-[minmax(0,1fr)_360px]">
          <div className="overflow-hidden rounded-[23px] border border-[#e2d9cf] bg-white shadow-[0_14px_40px_rgba(49,38,25,.04)]">
            <div className="flex flex-col gap-4 border-b border-[#eee7df] p-6 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <h2 className="font-serif text-[35px] leading-none">Date de facturare</h2>
                <p className="mt-3 max-w-2xl text-[12px] leading-6 text-[#837970]">
                  Aceste date sunt păstrate la nivelul contului și pot fi folosite pentru facturile tuturor nunților din același cont.
                </p>
              </div>
              {dirty && (
                <span className="rounded-full bg-[#fff2d9] px-3 py-1.5 text-[8px] font-black tracking-[0.08em] text-[#8b6628]">
                  NESALVAT
                </span>
              )}
            </div>

            <div className="grid gap-4 p-6 sm:grid-cols-2">
              <label className="sm:col-span-2">
                <span className="mb-2 block text-[9px] font-black uppercase tracking-[0.1em] text-[#756b62]">NUME / DENUMIRE</span>
                <input value={profile.billingName} maxLength={180} autoComplete="name" onChange={(event) => updateProfile("billingName", event.target.value)} className="min-h-[48px] w-full rounded-[12px] border border-[#ded5cb] bg-white px-3.5 text-[13px] outline-none transition focus:border-[#b99e70] focus:ring-4 focus:ring-[#b99e70]/10" />
              </label>
              <label>
                <span className="mb-2 block text-[9px] font-black uppercase tracking-[0.1em] text-[#756b62]">CUI / CNP · OPȚIONAL</span>
                <input value={profile.taxId} maxLength={80} onChange={(event) => updateProfile("taxId", event.target.value)} className="min-h-[48px] w-full rounded-[12px] border border-[#ded5cb] bg-white px-3.5 text-[13px] outline-none transition focus:border-[#b99e70] focus:ring-4 focus:ring-[#b99e70]/10" />
              </label>
              <label>
                <span className="mb-2 block text-[9px] font-black uppercase tracking-[0.1em] text-[#756b62]">E-MAIL FACTURARE</span>
                <input type="email" value={profile.billingEmail} maxLength={254} autoComplete="email" onChange={(event) => updateProfile("billingEmail", event.target.value)} className="min-h-[48px] w-full rounded-[12px] border border-[#ded5cb] bg-white px-3.5 text-[13px] outline-none transition focus:border-[#b99e70] focus:ring-4 focus:ring-[#b99e70]/10" />
              </label>
              <label>
                <span className="mb-2 block text-[9px] font-black uppercase tracking-[0.1em] text-[#756b62]">ȚARA</span>
                <input value={profile.country} maxLength={120} autoComplete="country-name" onChange={(event) => updateProfile("country", event.target.value)} className="min-h-[48px] w-full rounded-[12px] border border-[#ded5cb] bg-white px-3.5 text-[13px] outline-none transition focus:border-[#b99e70] focus:ring-4 focus:ring-[#b99e70]/10" />
              </label>
              <label>
                <span className="mb-2 block text-[9px] font-black uppercase tracking-[0.1em] text-[#756b62]">ORAȘ</span>
                <input value={profile.city} maxLength={140} autoComplete="address-level2" onChange={(event) => updateProfile("city", event.target.value)} className="min-h-[48px] w-full rounded-[12px] border border-[#ded5cb] bg-white px-3.5 text-[13px] outline-none transition focus:border-[#b99e70] focus:ring-4 focus:ring-[#b99e70]/10" />
              </label>
              <label className="sm:col-span-2">
                <span className="mb-2 block text-[9px] font-black uppercase tracking-[0.1em] text-[#756b62]">ADRESĂ</span>
                <input value={profile.address} maxLength={260} autoComplete="street-address" onChange={(event) => updateProfile("address", event.target.value)} className="min-h-[48px] w-full rounded-[12px] border border-[#ded5cb] bg-white px-3.5 text-[13px] outline-none transition focus:border-[#b99e70] focus:ring-4 focus:ring-[#b99e70]/10" />
              </label>
              <label>
                <span className="mb-2 block text-[9px] font-black uppercase tracking-[0.1em] text-[#756b62]">COD POȘTAL</span>
                <input value={profile.postalCode} maxLength={40} autoComplete="postal-code" onChange={(event) => updateProfile("postalCode", event.target.value)} className="min-h-[48px] w-full rounded-[12px] border border-[#ded5cb] bg-white px-3.5 text-[13px] outline-none transition focus:border-[#b99e70] focus:ring-4 focus:ring-[#b99e70]/10" />
              </label>
              <div className="flex items-end sm:justify-end">
                <button type="button" disabled={!dirty || saving} onClick={saveBillingProfile} className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-[12px] bg-[#181816] px-5 text-[11px] font-black text-white transition disabled:cursor-not-allowed disabled:opacity-35 sm:w-auto">
                  <Icon name="save" className="h-4 w-4" />
                  {saving ? "Se salvează…" : "Salvează datele"}
                </button>
              </div>
            </div>

            <div className="border-t border-[#eee7df] p-6">
              <div className="flex items-start gap-3 rounded-[15px] border border-[#e6ded4] bg-[#faf7f2] p-4 text-[11px] leading-6 text-[#73695f]">
                <span className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-[10px] bg-white text-[#806b47]"><Icon name="shield" /></span>
                <div><b className="block text-[#3f3933]">Plată securizată</b>Plata este procesată prin Stripe Checkout. VELORA nu primește și nu salvează numărul complet al cardului sau CVC-ul.</div>
              </div>
            </div>
          </div>

          <aside className="grid content-start gap-5">
            <section className="rounded-[23px] border border-[#e2d9cf] bg-white p-6 shadow-[0_14px_40px_rgba(49,38,25,.04)]">
              <div className="flex items-center gap-3">
                <span className="grid h-10 w-10 place-items-center rounded-[12px] bg-[#f3eee6] text-[#806a45]"><Icon name="credit" /></span>
                <div><span className="block text-[8px] font-black uppercase tracking-[0.14em] text-[#9a8b7c]">LICENȚA NUNȚII</span><b className="mt-1 block text-[15px]">{planLabel(currentPlan)} · {activeLicense ? "Activă" : "Implicită"}</b></div>
              </div>
              <div className="mt-5 grid gap-3 border-t border-[#eee7df] pt-4 text-[11px]">
                <div className="flex justify-between gap-4"><span className="text-[#8b8178]">Nuntă</span><b className="text-right">{coupleName}</b></div>
                <div className="flex justify-between gap-4"><span className="text-[#8b8178]">Activată</span><b>{formatDate(activeLicense?.activatedAt || null)}</b></div>
                <div className="flex justify-between gap-4"><span className="text-[#8b8178]">Expiră</span><b>{activeLicense?.expiresAt ? formatDate(activeLicense.expiresAt) : "Fără termen"}</b></div>
                <div className="flex justify-between gap-4"><span className="text-[#8b8178]">Sursă</span><b>{activeLicense?.source || "VELORA FREE"}</b></div>
              </div>
            </section>

            <section className="rounded-[23px] border border-[#e2d9cf] bg-white p-6 shadow-[0_14px_40px_rgba(49,38,25,.04)]">
              <div className="flex items-center gap-3">
                <span className="grid h-10 w-10 place-items-center rounded-[12px] bg-[#f3eee6] text-[#806a45]"><Icon name="calendar" /></span>
                <div><span className="block text-[8px] font-black uppercase tracking-[0.14em] text-[#9a8b7c]">CONTEXT</span><b className="mt-1 block text-[14px]">Plan per nuntă</b></div>
              </div>
              <p className="mt-4 text-[11px] leading-6 text-[#7f756c]">Schimbarea planului aici afectează exclusiv această nuntă. Celelalte nunți din cont își păstrează licențele proprii.</p>
              <div className="mt-4 text-[9px] font-bold text-[#a1968b]">Licențiere separată · aceeași identitate de facturare</div>
            </section>
          </aside>
        </section>

        <section className="mt-6 overflow-hidden rounded-[23px] border border-[#e2d9cf] bg-white shadow-[0_14px_40px_rgba(49,38,25,.04)]">
          <div className="flex items-start gap-3 border-b border-[#eee7df] p-6">
            <span className="grid h-10 w-10 place-items-center rounded-[12px] bg-[#f3eee6] text-[#806a45]"><Icon name="receipt" /></span>
            <div><h2 className="font-serif text-[34px] leading-none">Istoric plăți</h2><p className="mt-2 text-[11px] leading-5 text-[#837970]">Tranzacțiile reale asociate acestei nunți.</p></div>
          </div>

          {transactions.length === 0 ? (
            <div className="p-7 text-[12px] leading-6 text-[#81776e]">Nu există încă tranzacții pentru această nuntă.</div>
          ) : (
            <div>
              {transactions.map((transaction) => (
                <article key={transaction.id} className="grid gap-3 border-t border-[#f0eae3] px-6 py-4 first:border-t-0 md:grid-cols-[minmax(0,1.4fr)_140px_130px_130px_auto] md:items-center">
                  <div className="min-w-0">
                    <b className="block truncate text-[12px]">{transaction.targetPlan ? `VELORA ${planLabel(transaction.targetPlan)}` : "Tranzacție VELORA"}</b>
                    <span className="mt-1 block text-[10px] text-[#8d837a]">{transaction.invoiceNumber ? `Factura ${transaction.invoiceNumber}` : `Tranzacție ${transaction.id.slice(0, 8).toUpperCase()}`} · {formatDate(transaction.createdAt)}</span>
                  </div>
                  <div className="text-[11px] font-bold">{formatMoney(transaction.amountRon, transaction.currency)}</div>
                  <div><span className={`inline-flex rounded-full px-2.5 py-1.5 text-[8px] font-black tracking-[0.06em] ${statusClasses(transaction.status)}`}>{statusLabel(transaction.status)}</span></div>
                  <div className="text-[10px] text-[#857b72]">{transaction.provider || "Provider nealocat"}</div>
                  <div className="flex justify-end">
                    {transaction.invoiceUrl ? (
                      <a href={transaction.invoiceUrl} target="_blank" rel="noreferrer" className="grid h-9 w-9 place-items-center rounded-[10px] border border-[#ddd4ca] bg-white text-[#5f554c]" aria-label="Deschide factura"><Icon name="external" className="h-4 w-4" /></a>
                    ) : (
                      <span className="grid h-9 w-9 place-items-center rounded-[10px] border border-[#eee8e1] bg-[#faf8f5] text-[#c0b8af]" title="Factura nu este disponibilă încă"><Icon name="receipt" className="h-4 w-4" /></span>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>

      {requestedPlanInfo && (
        <div
          className="fixed inset-0 z-[30000] grid place-items-center bg-[rgba(17,15,13,.68)] p-3 backdrop-blur-[8px] sm:p-4"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !creatingCheckout) {
              setRequestedPlan(null);
            }
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="velora-checkout-title"
            className="flex max-h-[calc(100dvh-24px)] w-full max-w-[570px] flex-col overflow-hidden rounded-[28px] border border-white/20 bg-[#fffdf9] shadow-[0_34px_110px_rgba(0,0,0,.34)] sm:max-h-[calc(100dvh-32px)]"
          >
            <div className="relative shrink-0 overflow-hidden bg-[#191816] p-5 text-white sm:p-7">
              <div className="pointer-events-none absolute -right-16 -top-20 h-52 w-52 rounded-full border border-white/10 bg-white/[0.025]" />
              <div className="relative flex items-start justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="grid h-8 w-8 place-items-center rounded-[10px] bg-[#d0b578] text-[#171511]"><Icon name="credit" className="h-4 w-4" /></span>
                    <span className="text-[8px] font-black uppercase tracking-[0.18em] text-[#d6bf8d]">CHECKOUT SECURIZAT</span>
                  </div>
                  <h3 id="velora-checkout-title" className="mt-4 font-serif text-[36px] leading-none sm:mt-5 sm:text-[42px]">VELORA {planLabel(requestedPlanInfo.code)}</h3>
                  <p className="mt-3 max-w-[410px] text-[11px] leading-5 text-white/55">
                    Licență pentru „{coupleName}”. După confirmarea Stripe, planul este activat automat în VELORA.
                  </p>
                </div>
                <button
                  type="button"
                  disabled={creatingCheckout}
                  onClick={() => setRequestedPlan(null)}
                  className="grid h-10 w-10 shrink-0 place-items-center rounded-[12px] border border-white/12 bg-white/[0.06] text-white/70 transition hover:bg-white/10"
                  aria-label="Închide"
                >
                  <Icon name="close" />
                </button>
              </div>
            </div>

            <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-5 sm:p-7">
              <div className="grid gap-3 rounded-[18px] border border-[#e4dbd0] bg-[#faf7f2] p-5">
                <div className="flex items-center justify-between gap-4">
                  <span className="text-[9px] font-bold text-[#85796d]">Plan selectat</span>
                  <b className="text-[11px]">{planLabel(requestedPlanInfo.code)}</b>
                </div>
                <div className="flex items-center justify-between gap-4 border-t border-[#e9e0d6] pt-3">
                  <span className="text-[9px] font-bold text-[#85796d]">Plan actual</span>
                  <b className="text-[11px]">{planLabel(currentPlan)}</b>
                </div>
                <div className="flex items-end justify-between gap-4 border-t border-[#e9e0d6] pt-4">
                  <div>
                    <span className="block text-[8px] font-black uppercase tracking-[0.12em] text-[#9a8061]">TOTAL DE PLATĂ</span>
                    <span className="mt-1 block text-[9px] text-[#8c8176]">o singură plată · diferența de upgrade</span>
                  </div>
                  <b className="text-[25px] tracking-[-0.03em]">{formatMoney(requestedUpgradeAmount)}</b>
                </div>
              </div>

              <div className="mt-4 grid gap-3 sm:grid-cols-3">
                {[
                  ["shield", "Stripe", "Plată securizată"],
                  ["sparkles", "Automat", "Activare după plată"],
                  ["receipt", "Istoric", "Tranzacție salvată"],
                ].map(([icon, title, subtitle]) => (
                  <div key={title} className="rounded-[15px] border border-[#e8e0d7] bg-white p-3.5">
                    <span className="grid h-8 w-8 place-items-center rounded-[10px] bg-[#f2ede5] text-[#796643]"><Icon name={icon as IconName} className="h-4 w-4" /></span>
                    <b className="mt-3 block text-[10px]">{title}</b>
                    <span className="mt-1 block text-[8px] leading-4 text-[#92877d]">{subtitle}</span>
                  </div>
                ))}
              </div>

              <div className="mt-4 flex items-start gap-3 rounded-[15px] border border-[#e4d8c8] bg-[#f8f1e6] p-4 text-[10px] leading-5 text-[#6f6254]">
                <Icon name="shield" className="mt-0.5 h-4 w-4 shrink-0" />
                <span>Browserul nu poate activa planul. VELORA îl deblochează numai după ce serverul verifică plata direct cu Stripe.</span>
              </div>
            </div>

            <div className="grid shrink-0 gap-3 border-t border-[#eee7df] bg-[#fffdf9] p-4 sm:grid-cols-[150px_minmax(0,1fr)] sm:p-5">
              <button
                type="button"
                disabled={creatingCheckout}
                onClick={() => setRequestedPlan(null)}
                className="min-h-[49px] rounded-[13px] border border-[#ded5cb] bg-white text-[10px] font-black text-[#49413a]"
              >
                Renunță
              </button>
              <button
                type="button"
                disabled={creatingCheckout}
                onClick={createCheckoutRequest}
                className="flex min-h-[49px] items-center justify-center gap-2 rounded-[13px] bg-[#191816] px-5 text-[10px] font-black text-white transition hover:bg-[#302c27] disabled:opacity-55"
              >
                {creatingCheckout ? (
                  <>
                    <Icon name="clock" className="h-4 w-4" /> Se deschide Stripe…
                  </>
                ) : (
                  <>
                    <Icon name="credit" className="h-4 w-4" /> Continuă la plata securizată
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {confirmingPayment && (
        <div className="fixed inset-0 z-[30500] grid place-items-center bg-[rgba(18,16,14,.48)] p-4 backdrop-blur-[5px]">
          <div role="dialog" aria-modal="true" aria-labelledby="velora-confirm-payment-title" className="w-full max-w-[420px] rounded-[22px] border border-white/25 bg-white p-6 text-center shadow-[0_28px_90px_rgba(0,0,0,.24)]">
            <span className="mx-auto grid h-12 w-12 place-items-center rounded-[15px] bg-[#f1eadf] text-[#806a45]"><Icon name="clock" className="h-5 w-5" /></span>
            <h3 id="velora-confirm-payment-title" className="mt-4 font-serif text-[31px] leading-none">Confirmăm plata</h3>
            <p className="mt-3 text-[11px] leading-5 text-[#81776e]">VELORA verifică sesiunea direct cu Stripe și activează licența nunții.</p>
          </div>
        </div>
      )}

      <div className={`pointer-events-none fixed bottom-5 left-1/2 z-[31000] max-w-[calc(100vw-28px)] -translate-x-1/2 rounded-[12px] bg-[#181816] px-4 py-3 text-center text-[11px] font-bold text-white shadow-[0_18px_55px_rgba(0,0,0,.24)] transition-all duration-200 ${toast ? "translate-y-0 opacity-100" : "translate-y-3 opacity-0"}`} role="status" aria-live="polite">
        {toast || "Status VELORA"}
      </div>
    </div>
  );
}
