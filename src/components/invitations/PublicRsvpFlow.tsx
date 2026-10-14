"use client";

import { useEffect, useMemo, useState } from "react";

type RsvpPartyStatus = "pending" | "confirmed" | "declined";
type RsvpGuestType = "adult" | "child" | "infant";

type ExistingGuest = {
  id: string;
  fullName: string;
  guestType: RsvpGuestType;
  menuChoice: string | null;
  allergies: string | null;
  attendanceStatus: "pending" | "attending" | "not_attending";
};

type RsvpContext = {
  mode: "generic" | "personalized";
  maxCapacity: number;
  deadline?: string | null;
  closed?: boolean;
  canEdit?: boolean;
  recipient: null | {
    displayName: string;
    capacity: number;
    status: RsvpPartyStatus;
    lastResponseAt: string | null;
    people: ExistingGuest[];
  };
};

type RsvpPersonDraft = {
  name: string;
  guestType: RsvpGuestType;
  menuChoice: string;
  allergies: string;
};

type PublicRsvpFlowProps = {
  previewMode?: boolean;
  open: boolean;
  onClose: () => void;
  slug: string;
  guestToken?: string | null;
  accent: string;
  accentText: string;
  displayFont: string;
  bodyFont: string;
  cardRadius: string;
  buttonRadius: string;
  paper?: string;
};

function formatDateTime(value: string | null) {
  if (!value) return null;

  try {
    return new Intl.DateTimeFormat("ro-RO", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(value));
  } catch {
    return null;
  }
}

function CloseIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <path d="m6 6 12 12M18 6 6 18" />
    </svg>
  );
}

export default function PublicRsvpFlow({
  previewMode=false,
  open,
  onClose,
  slug,
  guestToken = null,
  accent,
  accentText,
  displayFont,
  bodyFont,
  cardRadius,
  buttonRadius,
  paper = "#fffdf9",
}: PublicRsvpFlowProps) {
  const [context, setContext] = useState<RsvpContext | null>(null);
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState("");
  const [step, setStep] = useState(1);
  const [attending, setAttending] = useState<boolean | null>(null);
  const [genericName, setGenericName] = useState("");
  const [count, setCount] = useState(1);
  const [people, setPeople] = useState<RsvpPersonDraft[]>([]);
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [successText, setSuccessText] = useState("");
  const [showExistingSummary, setShowExistingSummary] = useState(false);
  const [activeGuestToken, setActiveGuestToken] = useState<string | null>(guestToken);

  const personalized = context?.mode === "personalized";
  const maxCapacity = Math.max(1, Math.min(12, context?.maxCapacity ?? 12));

  const progress = useMemo(() => {
    if (step >= 5) return 100;
    return Math.max(20, step * 20);
  }, [step]);

  useEffect(() => {
    setActiveGuestToken(guestToken);
  }, [guestToken]);

  useEffect(() => {
    if (!open) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;

    let cancelled = false;

    async function loadContext() {
      setLoading(true);
      setLoadError("");
      setFormError("");
      setSuccessText("");

      if(previewMode){setContext({mode:"generic",maxCapacity:10,recipient:null});setActiveGuestToken(null);setShowExistingSummary(false);setAttending(null);setCount(1);setPeople([]);setGenericName("");setStep(1);setLoading(false);return;}
      const tokenFromUrl = new URL(window.location.href).searchParams.get("guest")?.trim() || null;
      const requestGuestToken = guestToken || tokenFromUrl;
      const query = new URLSearchParams({ slug });
      if (requestGuestToken) query.set("guest", requestGuestToken);

      try {
        const response = await fetch(`/api/public/rsvp/context?${query.toString()}`, {
          method: "GET",
          cache: "no-store",
        });
        const result = await response.json();

        if (!response.ok || !result.ok) {
          throw new Error(result.error || "RSVP-ul nu este disponibil momentan.");
        }

        if (cancelled) return;

        const nextContext = result.context as RsvpContext;
        setContext(nextContext);
        setActiveGuestToken(requestGuestToken);
        setStep(1);

        const hasExistingResponse =
          nextContext.mode === "personalized" &&
          Boolean(nextContext.recipient) &&
          nextContext.recipient?.status !== "pending";

        if (nextContext.closed && !hasExistingResponse) {
          throw new Error(
            "Termenul RSVP s-a încheiat. Pentru modificări, contactează mirii."
          );
        }

        setShowExistingSummary(hasExistingResponse);

        if (nextContext.mode === "personalized" && nextContext.recipient) {
          const recipient = nextContext.recipient;
          const existingAttending = recipient.people.filter(
            (person) => person.attendanceStatus === "attending"
          );

          setAttending(
            recipient.status === "confirmed"
              ? true
              : recipient.status === "declined"
                ? false
                : null
          );

          const initialCount =
            existingAttending.length > 0
              ? existingAttending.length
              : recipient.capacity;

          setCount(Math.max(1, Math.min(recipient.capacity, initialCount)));
          setPeople(
            existingAttending.map((person) => ({
              name: person.fullName,
              guestType: person.guestType,
              menuChoice: person.menuChoice || "Standard",
              allergies: person.allergies || "",
            }))
          );
          setGenericName("");
        } else {
          setShowExistingSummary(false);
          setAttending(null);
          setCount(1);
          setPeople([]);
          setGenericName("");
        }
      } catch (error) {
        if (!cancelled) {
          setLoadError(
            error instanceof Error
              ? error.message
              : "RSVP-ul nu este disponibil momentan."
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadContext();

    return () => {
      cancelled = true;
    };
  }, [open, slug, guestToken,previewMode]);

  function close() {
    if (submitting) return;
    onClose();
  }

  function ensurePeopleDrafts(targetCount: number) {
    const recipient = context?.recipient;
    const existing = recipient?.people.filter(
      (person) => person.attendanceStatus === "attending"
    ) ?? [];

    setPeople((current) =>
      Array.from({ length: targetCount }, (_, index) => {
        const present = current[index];
        if (present) return present;

        const stored = existing[index];
        if (stored) {
          return {
            name: stored.fullName,
            guestType: stored.guestType,
            menuChoice: stored.menuChoice || "Standard",
            allergies: stored.allergies || "",
          };
        }

        const recipientName = context?.recipient?.displayName ?? "";
        const useRecipientName =
          personalized &&
          targetCount === 1 &&
          Boolean(recipientName) &&
          !recipientName.toLocaleLowerCase("ro").includes("famil");

        return {
          name: useRecipientName ? recipientName : "",
          guestType: "adult",
          menuChoice: "Standard",
          allergies: "",
        };
      })
    );
  }

  function goBack() {
    setFormError("");

    if (step === 1) {
      close();
      return;
    }

    if (step === 4 && attending === false) {
      setStep(2);
      return;
    }

    setStep((current) => Math.max(1, current - 1));
  }

  async function goNext() {
    setFormError("");

    if (step === 1) {
      if (attending === null) {
        setFormError("Alege dacă participi sau nu la eveniment.");
        return;
      }
      setStep(2);
      return;
    }

    if (step === 2) {
      if (!personalized && !genericName.trim()) {
        setFormError("Completează numele pentru ca mirii să știe cine a răspuns.");
        return;
      }

      if (attending === false) {
        setStep(4);
        return;
      }

      ensurePeopleDrafts(count);
      setStep(3);
      return;
    }

    if (step === 3) {
      const trimmed = people.slice(0, count).map((person) => ({
        ...person,
        name: person.name.trim(),
      }));

      if (trimmed.length !== count || trimmed.some((person) => !person.name)) {
        setFormError("Completează numele tuturor persoanelor care participă.");
        return;
      }

      setPeople(trimmed);
      setStep(4);
      return;
    }

    if (step === 4) {
      await submitRsvp();
      return;
    }

    if (step === 5) {
      close();
    }
  }

  async function submitRsvp() {
    if (attending === null || submitting) return;

    if(previewMode){setSuccessText("Previzualizare încheiată. Răspunsul nu a fost trimis și nu se salvează în lista invitaților.");setStep(5);return;}
    setSubmitting(true);
    setFormError("");

    try {
      const response = await fetch("/api/public/rsvp", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          slug,
          guestToken: activeGuestToken,
          attending,
          genericName: personalized ? null : genericName.trim(),
          people: attending ? people.slice(0, count) : [],
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.ok) {
        throw new Error(result.error || "Răspunsul nu a putut fi trimis.");
      }

      const returnedToken =
        typeof result.result?.guestToken === "string"
          ? result.result.guestToken
          : null;

      if (!activeGuestToken && returnedToken) {
        setActiveGuestToken(returnedToken);

        const currentUrl = new URL(window.location.href);
        currentUrl.searchParams.set("guest", returnedToken);
        window.history.replaceState({}, "", currentUrl.toString());
      }

      setSuccessText(
        attending
          ? "Participarea a fost confirmată. Mirii văd deja răspunsul în VELORA."
          : "Răspunsul a fost salvat. Mirii văd deja actualizarea în VELORA."
      );
      setStep(5);
    } catch (error) {
      setFormError(
        error instanceof Error
          ? error.message
          : "Răspunsul nu a putut fi trimis."
      );
    } finally {
      setSubmitting(false);
    }
  }

  if (!open) return null;

  const previousResponse = formatDateTime(context?.recipient?.lastResponseAt ?? null);
  const existingRecipient = context?.recipient ?? null;
  const existingAttendingPeople =
    existingRecipient?.people.filter(
      (person) => person.attendanceStatus === "attending"
    ) ?? [];
  const existingResponseIsConfirmed =
    existingRecipient?.status === "confirmed";
  const responseCanBeEdited =
    context?.canEdit !== false && context?.closed !== true;

  return (
    <div
      className="fixed inset-0 z-[9999] flex items-end justify-center bg-black/55 p-0 backdrop-blur-[5px] sm:items-center sm:p-5"
      style={{ fontFamily: `${bodyFont}, Inter, Arial, sans-serif` }}
      role="dialog"
      aria-modal="true"
      aria-label="Confirmare RSVP"
    >
      <button
        type="button"
        aria-label="Închide RSVP"
        className="absolute inset-0 cursor-default"
        onClick={close}
      />

      <section
        className="relative z-10 flex max-h-[92dvh] w-full max-w-[680px] flex-col overflow-hidden rounded-t-[26px] bg-[#fffdf9] shadow-[0_30px_100px_rgba(0,0,0,.34)] sm:rounded-[26px]"
        style={{ background: paper, borderRadius: cardRadius, border: `1px solid ${accent}` }}
      >
        <header className="shrink-0 border-b border-[#ebe3d9] bg-[#fffdf9] px-5 pb-4 pt-5 sm:px-6" style={{background:paper,borderColor:accent}}>
          <div className="flex items-start justify-between gap-4">
            <div>
              <span className="text-[8px] font-black uppercase tracking-[0.14em] text-[#7b5a33]">
                {showExistingSummary
                  ? "RSVP · RĂSPUNS CURENT"
                  : `RSVP · PASUL ${step} DIN 5`}
              </span>
              <h2
                className="mt-2 text-[34px] font-semibold leading-[.98] text-[#211e1a] sm:text-[42px]"
                style={{ fontFamily: `${displayFont}, Georgia, serif` }}
              >
                {showExistingSummary && "Răspunsul tău"}
                {!showExistingSummary && step === 1 && "Participi la eveniment?"}
                {!showExistingSummary &&
                  step === 2 &&
                  (attending ? "Câte persoane veniți?" : "Confirmă răspunsul")}
                {!showExistingSummary && step === 3 && "Cine participă?"}
                {!showExistingSummary && step === 4 && "Totul este corect?"}
                {!showExistingSummary && step === 5 && "Mulțumim!"}
              </h2>
              <p className="mt-2 max-w-[520px] text-[11px] leading-5 text-[#5f564d]">
                {showExistingSummary &&
                  (responseCanBeEdited
                    ? "Acesta este răspunsul salvat pentru invitația ta. Îl poți modifica de pe același link."
                    : "Acesta este răspunsul salvat pentru invitația ta. Modificarea răspunsului este închisă de miri.")}
                {!showExistingSummary &&
                  step === 1 &&
                  (previewMode?"Previzualizare · poți testa formularul fără să trimiți un răspuns.":"Răspunsul ajunge automat în lista mirilor.")}
                {!showExistingSummary &&
                  step === 2 &&
                  "Completează doar informațiile necesare."}
                {!showExistingSummary &&
                  step === 3 &&
                  "Adaugă persoanele care vor fi prezente."}
                {!showExistingSummary &&
                  step === 4 &&
                  "Verifică informațiile înainte de trimitere."}
                {!showExistingSummary &&
                  step === 5 &&
                  (previewMode?"Ai parcurs formularul în modul de previzualizare.":"Răspunsul a fost salvat în VELORA.")}
              </p>
            </div>

            <button
              type="button"
              onClick={close}
              disabled={submitting}
              className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-[#e2d9cf] bg-white text-[#2a2520] disabled:opacity-50"
            >
              <CloseIcon />
            </button>
          </div>

          <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-[#eee8df]">
            <div
              className="h-full rounded-full transition-[width] duration-300"
              style={{
                width: showExistingSummary ? "100%" : `${progress}%`,
                backgroundColor: accent,
              }}
            />
          </div>
        </header>

        <div className="min-h-0 flex-1 overflow-y-auto px-5 py-5 sm:px-6 sm:py-6">
          {loading ? (
            <div className="grid min-h-[300px] place-items-center text-center">
              <div>
                <div className="mx-auto h-9 w-9 animate-spin rounded-full border-2 border-[#ded7ce] border-t-[#27231f]" />
                <p className="mt-4 text-[11px] font-bold text-[#5d534a]">Se pregătește RSVP-ul...</p>
              </div>
            </div>
          ) : loadError ? (
            <div className="rounded-[18px] border border-[#efd0cc] bg-[#fff5f3] p-5">
              <b className="text-[13px] text-[#8a332d]">Linkul RSVP nu poate fi folosit</b>
              <p className="mt-2 text-[11px] leading-5 text-[#744b46]">{loadError}</p>
            </div>
          ) : context ? (
            <>
              {personalized && context.recipient && (
                <div className="mb-5 rounded-[16px] border border-[#e3d9cc] bg-[#fbf7f0] p-4">
                  <span className="text-[8px] font-black uppercase tracking-[0.1em] text-[#7b5b34]">INVITAȚIA TA</span>
                  <b className="mt-1.5 block text-[14px] text-[#1f1a16]">{context.recipient.displayName}</b>
                  <p className="mt-1 text-[10px] leading-5 text-[#5f564d]">
                    Maximum {context.recipient.capacity} {context.recipient.capacity === 1 ? "persoană" : "persoane"}.
                    {previousResponse ? ` Ultimul răspuns: ${previousResponse}.` : ""}
                  </p>
                </div>
              )}

              {showExistingSummary && existingRecipient && (
                <div className="grid gap-4">
                  <div
                    className={`rounded-[18px] border p-5 ${
                      existingResponseIsConfirmed
                        ? "border-[#cfe0d3] bg-[#f2f8f3]"
                        : "border-[#ead1ce] bg-[#fff5f3]"
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <span
                        className={`grid h-10 w-10 shrink-0 place-items-center rounded-full text-[16px] font-black ${
                          existingResponseIsConfirmed
                            ? "bg-[#dfeee3] text-[#3f6f53]"
                            : "bg-[#f5deda] text-[#8a433d]"
                        }`}
                      >
                        {existingResponseIsConfirmed ? "✓" : "×"}
                      </span>

                      <div className="min-w-0">
                        <span
                          className={`text-[8px] font-black uppercase tracking-[0.1em] ${
                            existingResponseIsConfirmed
                              ? "text-[#50775e]"
                              : "text-[#91504a]"
                          }`}
                        >
                          STATUS RSVP
                        </span>
                        <b className="mt-1.5 block text-[17px] text-[#211d19]">
                          {existingResponseIsConfirmed
                            ? existingAttendingPeople.length === 1
                              ? "1 persoană participă"
                              : `${existingAttendingPeople.length} persoane participă`
                            : "Nu participi la eveniment"}
                        </b>
                        <p className="mt-1 text-[10px] leading-5 text-[#5f564d]">
                          {previousResponse
                            ? `Ultima actualizare: ${previousResponse}.`
                            : "Răspunsul este salvat în lista mirilor."}
                        </p>
                      </div>
                    </div>
                  </div>

                  {existingResponseIsConfirmed &&
                    existingAttendingPeople.length > 0 && (
                      <div>
                        <div className="mb-2 flex items-center justify-between gap-3">
                          <span className="text-[8px] font-black uppercase tracking-[0.1em] text-[#6b5d50]">
                            PERSOANE CONFIRMATE
                          </span>
                          <span className="rounded-full bg-[#f1ece5] px-2 py-1 text-[8px] font-black text-[#655b52]">
                            {existingAttendingPeople.length} / {existingRecipient.capacity}
                          </span>
                        </div>

                        <div className="grid gap-2">
                          {existingAttendingPeople.map((person, index) => (
                            <article
                              key={person.id || index}
                              className="rounded-[15px] border border-[#e3dbd1] bg-white p-4"
                            >
                              <div className="flex items-start justify-between gap-3">
                                <div>
                                  <b className="block text-[13px] text-[#211d19]">
                                    {person.fullName}
                                  </b>
                                  <span className="mt-1 block text-[9px] font-bold text-[#645a51]">
                                    {person.guestType === "child"
                                      ? "Copil"
                                      : person.guestType === "infant"
                                        ? "Bebeluș"
                                        : "Adult"}
                                  </span>
                                </div>

                                <span className="rounded-full bg-[#edf6ef] px-2 py-1 text-[8px] font-black text-[#447057]">
                                  PARTICIPĂ
                                </span>
                              </div>

                              <div className="mt-3 flex flex-wrap gap-2 text-[9px] text-[#5f564d]">
                                <span className="rounded-full bg-[#f3efe9] px-2.5 py-1.5">
                                  Meniu: {person.menuChoice || "Standard"}
                                </span>
                                <span className="rounded-full bg-[#f3efe9] px-2.5 py-1.5">
                                  Alergii: {person.allergies || "—"}
                                </span>
                              </div>
                            </article>
                          ))}
                        </div>
                      </div>
                    )}

                  <div className={`rounded-[15px] border p-4 ${responseCanBeEdited ? "border-[#e4dbd0] bg-[#fbf8f3]" : "border-[#ead7c0] bg-[#fff9ef]"}`}>
                    <b className="text-[11px] text-[#2b2621]">
                      {responseCanBeEdited
                        ? "S-a schimbat ceva?"
                        : context?.closed
                          ? "Termenul RSVP s-a încheiat"
                          : "Modificarea RSVP este închisă"}
                    </b>
                    <p className="mt-1 text-[10px] leading-5 text-[#5f564d]">
                      {responseCanBeEdited
                        ? "Poți modifica participarea, numărul de persoane, meniurile sau alergiile. Noul răspuns îl va înlocui pe cel curent."
                        : context?.closed
                          ? "Răspunsul rămâne vizibil, dar nu mai poate fi schimbat după deadline. Pentru o modificare, contactează mirii."
                          : "Mirii au dezactivat modificarea răspunsurilor. Răspunsul salvat rămâne vizibil pe acest link."}
                    </p>
                  </div>
                </div>
              )}

              {!showExistingSummary && step === 1 && (
                <div className="grid gap-3 sm:grid-cols-2">
                  <button
                    type="button"
                    onClick={() => {
                      setAttending(true);
                      setFormError("");
                    }}
                    className={`min-h-[132px] rounded-[18px] border p-5 text-left transition ${
                      attending === true
                        ? "border-[#2e2a26] bg-[#28241f] text-white shadow-lg"
                        : "border-[#e1d8cd] bg-white text-[#1f1a16]"
                    }`}
                  >
                    <span className="text-[9px] font-black uppercase tracking-[0.1em] opacity-70">DA</span>
                    <b className="mt-3 block text-[18px]">Particip cu drag</b>
                    <p className="mt-2 text-[10px] leading-5 opacity-90">Completezi imediat cine va participa.</p>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setAttending(false);
                      setFormError("");
                    }}
                    className={`min-h-[132px] rounded-[18px] border p-5 text-left transition ${
                      attending === false
                        ? "border-[#8f4843] bg-[#fff2f0] text-[#8f4843] shadow-sm"
                        : "border-[#e1d8cd] bg-white text-[#1f1a16]"
                    }`}
                  >
                    <span className="text-[9px] font-black uppercase tracking-[0.1em] opacity-70">NU</span>
                    <b className="mt-3 block text-[18px]">Nu pot participa</b>
                    <p className="mt-2 text-[10px] leading-5 opacity-90">{previewMode?"Poți testa și această variantă.":"Mirii vor vedea răspunsul imediat."}</p>
                  </button>
                </div>
              )}

              {!showExistingSummary && step === 2 && (
                <div className="grid gap-4">
                  {!personalized && (
                    <label className="block rounded-[16px] border border-[#e3d9cc] bg-white p-4">
                      <span className="text-[8px] font-black uppercase tracking-[0.09em] text-[#64584d]">NUMELE TĂU / FAMILIE</span>
                      <input
                        value={genericName}
                        onChange={(event) => setGenericName(event.target.value)}
                        placeholder="Ex: Familia Popescu"
                        autoFocus
                        className="mt-2 h-12 w-full rounded-[11px] border border-[#d2c4b4] bg-[#fffdf9] px-3 text-[13px] text-[#1f1a16] outline-none placeholder:text-[#93887d] focus:border-[#b89a6a]"
                      />
                      <p className="mt-2 text-[9px] leading-4 text-[#5f564d]">{previewMode?"Datele rămân doar în această previzualizare.":"VELORA te va adăuga automat în lista invitaților."}</p>
                    </label>
                  )}

                  {attending && (
                    <div className="flex items-center justify-between gap-4 rounded-[16px] border border-[#e3d9cc] bg-[#fbf7f0] p-4">
                      <div>
                        <span className="text-[8px] font-black uppercase tracking-[0.09em] text-[#64584d]">CÂTE PERSOANE PARTICIPĂ?</span>
                        <b className="mt-1.5 block text-[13px]">{count} {count === 1 ? "persoană" : "persoane"}</b>
                        <p className="mt-1 text-[9px] leading-4 text-[#5f564d]">Poți confirma maximum {maxCapacity}.</p>
                      </div>

                      <div className="flex shrink-0 items-center overflow-hidden rounded-[11px] border border-[#dcd1c4] bg-white">
                        <button
                          type="button"
                          onClick={() => setCount((current) => Math.max(1, current - 1))}
                          className="h-11 w-11 text-[18px] font-bold text-[#1f1a16] disabled:text-[#b7aca1]"
                        >−</button>
                        <b className="grid h-11 w-12 place-items-center border-x border-[#e0d7cc] bg-[#faf7f2] text-[13px]">{count}</b>
                        <button
                          type="button"
                          onClick={() => setCount((current) => Math.min(maxCapacity, current + 1))}
                          className="h-11 w-11 text-[18px] font-bold text-[#1f1a16] disabled:text-[#b7aca1]"
                        >＋</button>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {!showExistingSummary && step === 3 && (
                <div className="grid gap-3">
                  {people.slice(0, count).map((person, index) => (
                    <article key={index} className="rounded-[17px] border border-[#e3dbd1] bg-white p-4">
                      <span className="text-[8px] font-black uppercase tracking-[0.1em] text-[#7a5a33]">PERSOANA {index + 1}</span>

                      <label className="mt-3 block">
                        <span className="text-[8px] font-black text-[#5e554c]">NUME COMPLET</span>
                        <input
                          value={person.name}
                          onChange={(event) =>
                            setPeople((current) =>
                              current.map((item, itemIndex) =>
                                itemIndex === index ? { ...item, name: event.target.value } : item
                              )
                            )
                          }
                          className="mt-1.5 h-11 w-full rounded-[10px] border border-[#d2c4b4] px-3 text-[12px] text-[#1f1a16] outline-none placeholder:text-[#93887d]"
                        />
                      </label>

                      <div className="mt-3 grid gap-3 sm:grid-cols-2">
                        <label>
                          <span className="text-[8px] font-black text-[#5e554c]">TIP</span>
                          <select
                            value={person.guestType}
                            onChange={(event) =>
                              setPeople((current) =>
                                current.map((item, itemIndex) =>
                                  itemIndex === index
                                    ? { ...item, guestType: event.target.value as RsvpGuestType }
                                    : item
                                )
                              )
                            }
                            className="mt-1.5 h-10 w-full rounded-[10px] border border-[#d2c4b4] bg-white px-3 text-[10px] text-[#1f1a16]"
                          >
                            <option value="adult">Adult</option>
                            <option value="child">Copil</option>
                            <option value="infant">Bebeluș</option>
                          </select>
                        </label>

                        <label>
                          <span className="text-[8px] font-black text-[#5e554c]">MENIU</span>
                          <select
                            value={person.menuChoice}
                            onChange={(event) =>
                              setPeople((current) =>
                                current.map((item, itemIndex) =>
                                  itemIndex === index
                                    ? { ...item, menuChoice: event.target.value }
                                    : item
                                )
                              )
                            }
                            className="mt-1.5 h-10 w-full rounded-[10px] border border-[#d2c4b4] bg-white px-3 text-[10px] text-[#1f1a16]"
                          >
                            <option>Standard</option>
                            <option>Vegetarian</option>
                            <option>Copil</option>
                            <option>Altul</option>
                          </select>
                        </label>
                      </div>

                      <label className="mt-3 block">
                        <span className="text-[8px] font-black text-[#5e554c]">ALERGII / INTOLERANȚE</span>
                        <input
                          value={person.allergies}
                          onChange={(event) =>
                            setPeople((current) =>
                              current.map((item, itemIndex) =>
                                itemIndex === index ? { ...item, allergies: event.target.value } : item
                              )
                            )
                          }
                          placeholder="Lasă gol dacă nu există"
                          className="mt-1.5 h-10 w-full rounded-[10px] border border-[#d2c4b4] px-3 text-[10px] text-[#1f1a16] outline-none placeholder:text-[#93887d]"
                        />
                      </label>
                    </article>
                  ))}
                </div>
              )}

              {!showExistingSummary && step === 4 && (
                <div className="grid gap-3">
                  {!attending ? (
                    <div className="rounded-[17px] border border-[#ead1ce] bg-[#fff5f3] p-4">
                      <span className="text-[8px] font-black uppercase tracking-[0.1em] text-[#99534d]">RĂSPUNS</span>
                      <b className="mt-2 block text-[14px] text-[#753b37]">
                        {personalized ? context.recipient?.displayName : genericName} · Nu participă
                      </b>
                    </div>
                  ) : (
                    people.slice(0, count).map((person, index) => (
                      <div key={index} className="rounded-[17px] border border-[#e3dbd1] bg-white p-4">
                        <span className="text-[8px] font-black uppercase tracking-[0.1em] text-[#7a5a33]">PARTICIPANT</span>
                        <b className="mt-2 block text-[14px]">{person.name}</b>
                        <div className="mt-2 flex flex-wrap gap-2 text-[9px] text-[#5f564d]">
                          <span className="rounded-full bg-[#f3efe9] px-2 py-1">{person.guestType === "child" ? "Copil" : person.guestType === "infant" ? "Bebeluș" : "Adult"}</span>
                          <span className="rounded-full bg-[#f3efe9] px-2 py-1">Meniu: {person.menuChoice || "Standard"}</span>
                          <span className="rounded-full bg-[#f3efe9] px-2 py-1">Alergii: {person.allergies || "—"}</span>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}

              {!showExistingSummary && step === 5 && (
                <div className="grid min-h-[280px] place-items-center text-center">
                  <div className="max-w-[430px]">
                    <span
                      className="mx-auto grid h-14 w-14 place-items-center rounded-full text-[24px] font-black"
                      style={{ backgroundColor: `${accent}20`, color: accent }}
                    >
                      ✓
                    </span>
                    <b className="mt-5 block text-[18px] text-[#29241f]">{previewMode?"Previzualizare încheiată":"Răspuns trimis"}</b>
                    <p className="mt-2 text-[11px] leading-5 text-[#7f766d]">{successText}</p>
                    {personalized && responseCanBeEdited && (
                      <p className="mt-3 text-[9px] leading-4 text-[#6d645c]">Poți reveni pe același link dacă trebuie să modifici răspunsul mai târziu.</p>
                    )}
                  </div>
                </div>
              )}
            </>
          ) : null}

          {formError && !showExistingSummary && !loading && !loadError && (
            <div className="mt-4 rounded-[12px] border border-[#efd0cc] bg-[#fff5f3] px-3 py-2.5 text-[10px] font-bold leading-4 text-[#7f2f2a]">
              {formError}
            </div>
          )}
        </div>

        {!loading && !loadError && context && (
          <footer className={`grid shrink-0 gap-2 border-t border-[#e8e1d7] bg-white px-5 py-4 sm:px-6 ${showExistingSummary && !responseCanBeEdited ? "grid-cols-1" : "grid-cols-2"}`}>
            {showExistingSummary ? (
              <>
                <button
                  type="button"
                  onClick={close}
                  className="min-h-11 rounded-[11px] border border-[#ddd4c9] bg-white px-3 text-[10px] font-black text-[#312c27]"
                  style={{ borderRadius: buttonRadius }}
                >
                  Închide
                </button>

                {responseCanBeEdited && (
                  <button
                    type="button"
                    onClick={() => {
                      setFormError("");
                      setStep(1);
                      setShowExistingSummary(false);
                    }}
                    className="min-h-11 px-3 text-[10px] font-black"
                    style={{
                      backgroundColor: accent,
                      color: accentText,
                      borderRadius: buttonRadius,
                    }}
                  >
                    Modifică răspunsul
                  </button>
                )}
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={goBack}
                  disabled={submitting || step === 5}
                  className="min-h-11 rounded-[11px] border border-[#ddd4c9] bg-white px-3 text-[10px] font-black text-[#312c27] disabled:opacity-40"
                  style={{ borderRadius: buttonRadius }}
                >
                  {step === 1 ? "Închide" : "Înapoi"}
                </button>

                <button
                  type="button"
                  onClick={goNext}
                  disabled={submitting}
                  className="min-h-11 px-3 text-[10px] font-black disabled:opacity-50"
                  style={{
                    backgroundColor: accent,
                    color: accentText,
                    borderRadius: buttonRadius,
                  }}
                >
                  {submitting
                    ? "Se trimite..."
                    : step === 4
                      ? previewMode?"Testează confirmarea":"Trimite RSVP"
                      : step === 5
                        ? "Închide"
                        : "Continuă"}
                </button>
              </>
            )}
          </footer>
        )}

        {(loading || loadError) && (
          <footer className="shrink-0 border-t border-[#e8e1d7] bg-white px-5 py-4 sm:px-6">
            <button
              type="button"
              onClick={close}
              className="min-h-11 w-full rounded-[11px] bg-[#171714] px-3 text-[10px] font-black text-white"
            >
              Închide
            </button>
          </footer>
        )}
      </section>
    </div>
  );
}
