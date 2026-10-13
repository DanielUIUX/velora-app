"use client";

import { FormEvent, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {isStoryCollection} from "@/lib/velora/story-collections";
import { createClient } from "@/lib/supabase/client";

type NewWeddingFormProps = {
  accountId: string | null;
  isFirstWedding: boolean | null;
  accountResolutionError: string | null;
};

function makeSlug(one: string, two: string) {
  const normalizedBase = `${one}-${two}`
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

  const base = normalizedBase || "nunta";
  const timestamp = Date.now().toString(36);
  const randomPart = Math.random().toString(36).slice(2, 7);

  return `${base}-${timestamp}-${randomPart}`;
}

export default function NewWeddingForm({
  accountId,
  isFirstWedding,
  accountResolutionError,
}: NewWeddingFormProps) {
  const router = useRouter();
  const submitLock = useRef(false);

  const [partnerOne, setPartnerOne] = useState("");
  const [partnerTwo, setPartnerTwo] = useState("");
  const [date, setDate] = useState("");
  const [city, setCity] = useState("");
  const [venue, setVenue] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");

  const eyebrow = isFirstWedding ? "Prima ta nuntă" : "Nuntă nouă";

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (submitLock.current || loading) {
      return;
    }

    setError("");
    setStatus("");

    const cleanPartnerOne = partnerOne.trim();
    const cleanPartnerTwo = partnerTwo.trim();
    const cleanCity = city.trim();
    const cleanVenue = venue.trim();

    if (!cleanPartnerOne || !cleanPartnerTwo) {
      setError("Completează numele ambilor parteneri.");
      return;
    }

    if (!date) {
      setError("Alege data nunții.");
      return;
    }

    if (!cleanCity) {
      setError("Completează orașul.");
      return;
    }

    if (!accountId) {
      setError(
        accountResolutionError ??
          "Nu am putut identifica spațiul VELORA în care să fie creată nunta."
      );
      return;
    }

    submitLock.current = true;
    setLoading(true);

    try {
      const supabase = createClient();

      // PAS 1
      setStatus("Verificăm contul tău...");

      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();

      if (userError) {
        throw new Error(`Autentificare: ${userError.message}`);
      }

      if (!user) {
        router.push("/login");
        return;
      }

      // PAS 2
      setStatus("Creăm nunta...");

      const title = `${cleanPartnerOne} & ${cleanPartnerTwo}`;

      const { data: wedding, error: insertError } = await supabase
        .from("weddings")
        .insert({
          account_id: accountId,
          created_by: user.id,
          title,
          partner_one_name: cleanPartnerOne,
          partner_two_name: cleanPartnerTwo,
          event_date: date,
          city: cleanCity,
          venue_name: cleanVenue || null,
          slug: makeSlug(cleanPartnerOne, cleanPartnerTwo),
          status: "draft",
        })
        .select("id")
        .single();

      if (insertError) {
        throw new Error(`Salvare nuntă: ${insertError.message}`);
      }

      if (!wedding) {
        throw new Error("Nunta nu a putut fi creată.");
      }

      /*
       * Detaliile obligatorii sunt deja complete în acest formular,
       * deci salvăm direct milestone-ul permanent V54.
       * Overview rămâne și el safety-net, exact ca până acum.
       */
      setStatus("Finalizăm spațiul nunții...");

      const { error: milestoneError } = await supabase
        .from("wedding_milestones")
        .insert({
          wedding_id: wedding.id,
          milestone_key: "wedding_details",
          completed_by: user.id,
        });

      if (milestoneError && milestoneError.code !== "23505") {
        console.error(
          "VELORA create wedding milestone error:",
          milestoneError
        );
      }

      setStatus("Nunta a fost creată ✓");

      // Mergem direct în dashboard-ul nunții nou create.
      const model=new URLSearchParams(window.location.search).get("model");
      window.location.assign(model&&isStoryCollection(model)?`/app/weddings/${wedding.id}/invitation?model=${model}`:`/app/weddings/${wedding.id}`);
    } catch (err) {
      console.error("VELORA create wedding error:", err);

      setError(
        err instanceof Error ? err.message : "A apărut o eroare necunoscută."
      );
    } finally {
      submitLock.current = false;
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#f4f1eb] px-4 py-8 sm:px-6 sm:py-10 md:py-16">
      <div className="mx-auto max-w-3xl">
        <div className="mb-10 flex items-center justify-between gap-6 sm:mb-12">
          <div className="font-serif text-3xl text-[#171714] sm:text-4xl">
            VELORA<span className="text-[#b89a5c]">.</span>
          </div>

          <a
            href="/app"
            className="shrink-0 text-sm font-semibold text-[#6f6a62] transition hover:text-[#171714]"
          >
            Înapoi
          </a>
        </div>

        <div className="rounded-[28px] border border-[#d9d2c8] bg-white p-6 sm:rounded-[32px] sm:p-7 md:p-12">
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.22em] text-[#a78951]">
            {eyebrow}
          </p>

          <h1 className="font-serif text-4xl leading-tight text-[#171714] sm:text-5xl">
            Spune-ne câteva detalii.
          </h1>

          <p className="mt-4 max-w-xl text-base leading-7 text-[#77736d] sm:text-lg">
            Aceste informații vor deveni baza invitației și a dashboard-ului
            VELORA.
          </p>

          <form onSubmit={handleSubmit} className="mt-8 space-y-6 sm:mt-10">
            <div className="grid gap-5 md:grid-cols-2">
              <div>
                <label
                  htmlFor="partner-one"
                  className="mb-2 block text-sm font-semibold text-[#34312d]"
                >
                  Primul partener
                </label>

                <input
                  id="partner-one"
                  value={partnerOne}
                  onChange={(e) => setPartnerOne(e.target.value)}
                  placeholder="Ex. Daniel"
                  autoComplete="given-name"
                  maxLength={80}
                  required
                  disabled={loading}
                  className="h-14 w-full rounded-2xl border border-[#d9d2c8] px-4 text-[#171714] outline-none transition focus:border-[#a78951] focus:ring-2 focus:ring-[#a78951]/10 disabled:cursor-not-allowed disabled:bg-[#f8f6f1] disabled:opacity-70"
                />
              </div>

              <div>
                <label
                  htmlFor="partner-two"
                  className="mb-2 block text-sm font-semibold text-[#34312d]"
                >
                  Al doilea partener
                </label>

                <input
                  id="partner-two"
                  value={partnerTwo}
                  onChange={(e) => setPartnerTwo(e.target.value)}
                  placeholder="Ex. Maria"
                  autoComplete="off"
                  maxLength={80}
                  required
                  disabled={loading}
                  className="h-14 w-full rounded-2xl border border-[#d9d2c8] px-4 text-[#171714] outline-none transition focus:border-[#a78951] focus:ring-2 focus:ring-[#a78951]/10 disabled:cursor-not-allowed disabled:bg-[#f8f6f1] disabled:opacity-70"
                />
              </div>
            </div>

            <div className="grid gap-5 md:grid-cols-2">
              <div>
                <label
                  htmlFor="wedding-date"
                  className="mb-2 block text-sm font-semibold text-[#34312d]"
                >
                  Data nunții
                </label>

                <input
                  id="wedding-date"
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  required
                  disabled={loading}
                  className="h-14 w-full rounded-2xl border border-[#d9d2c8] px-4 text-[#171714] outline-none transition focus:border-[#a78951] focus:ring-2 focus:ring-[#a78951]/10 disabled:cursor-not-allowed disabled:bg-[#f8f6f1] disabled:opacity-70"
                />
              </div>

              <div>
                <label
                  htmlFor="wedding-city"
                  className="mb-2 block text-sm font-semibold text-[#34312d]"
                >
                  Oraș
                </label>

                <input
                  id="wedding-city"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="Ex. Suceava"
                  autoComplete="address-level2"
                  maxLength={120}
                  required
                  disabled={loading}
                  className="h-14 w-full rounded-2xl border border-[#d9d2c8] px-4 text-[#171714] outline-none transition focus:border-[#a78951] focus:ring-2 focus:ring-[#a78951]/10 disabled:cursor-not-allowed disabled:bg-[#f8f6f1] disabled:opacity-70"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="wedding-venue"
                className="mb-2 block text-sm font-semibold text-[#34312d]"
              >
                Locație
                <span className="ml-2 font-normal text-[#99938a]">
                  opțional
                </span>
              </label>

              <input
                id="wedding-venue"
                value={venue}
                onChange={(e) => setVenue(e.target.value)}
                placeholder="Ex. Restaurant Bucovina"
                autoComplete="organization"
                maxLength={180}
                disabled={loading}
                className="h-14 w-full rounded-2xl border border-[#d9d2c8] px-4 text-[#171714] outline-none transition focus:border-[#a78951] focus:ring-2 focus:ring-[#a78951]/10 disabled:cursor-not-allowed disabled:bg-[#f8f6f1] disabled:opacity-70"
              />
            </div>

            {accountResolutionError && (
              <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm leading-6 text-red-700">
                {accountResolutionError}
              </div>
            )}

            {status && !error && !accountResolutionError && (
              <div className="rounded-2xl border border-[#d8d0c3] bg-[#f8f6f1] px-4 py-3 text-sm text-[#6f6a62]">
                {status}
              </div>
            )}

            {error && (
              <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm leading-6 text-red-700">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading || !accountId}
              className="flex h-14 w-full items-center justify-center rounded-2xl bg-[#171714] px-4 text-center font-semibold text-white transition hover:bg-black disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "Creăm nunta..." : "Creează nunta"}
            </button>
          </form>
        </div>
      </div>
    </main>
  );
}
