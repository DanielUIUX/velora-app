"use client";

import { FormEvent, useMemo, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

export default function ForgotPasswordPage() {
  const supabase = useMemo(() => createClient(), []);

  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setError("");

    const cleanEmail = email.trim();

    if (!cleanEmail) {
      setError("Introdu adresa de email.");
      return;
    }

    setLoading(true);

    const { error } = await supabase.auth.resetPasswordForEmail(cleanEmail, {
      redirectTo: `${window.location.origin}/reset-password`,
    });

    setLoading(false);

    if (error) {
      setError(error.message);
      return;
    }

    setSuccess(true);
  }

  if (success) {
    return (
      <main className="min-h-screen bg-[#f4f1eb] flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-md rounded-[32px] border border-[#d8d0c3] bg-white p-8 shadow-sm">
          <div className="mb-10 text-center">
            <div className="font-serif text-4xl tracking-tight text-[#171714]">
              VELORA<span className="text-[#b89a5c]">.</span>
            </div>
          </div>

          <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-full bg-[#e8f2eb] text-2xl text-[#5f8068]">
            ✓
          </div>

          <h1 className="font-serif text-4xl leading-tight text-[#171714]">
            Verifică emailul.
          </h1>

          <p className="mt-4 leading-7 text-[#77736d]">
            Dacă există un cont VELORA pentru această adresă, vei primi un link pentru resetarea parolei.
          </p>

          <Link
            href="/login"
            className="mt-8 flex h-14 w-full items-center justify-center rounded-2xl bg-[#171714] font-semibold text-white transition hover:bg-black"
          >
            Înapoi la login
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#f4f1eb] lg:grid lg:grid-cols-2">
      <section className="flex min-h-screen items-center justify-center px-6 py-12">
        <div className="w-full max-w-md">
          <div className="mb-12">
            <div className="font-serif text-4xl tracking-tight text-[#171714]">
              VELORA<span className="text-[#b89a5c]">.</span>
            </div>
          </div>

          <div className="mb-8">
            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.22em] text-[#a78951]">
              Recuperare cont
            </p>

            <h1 className="font-serif text-5xl leading-[1.05] text-[#171714]">
              Ai uitat parola?
            </h1>

            <p className="mt-4 text-lg leading-7 text-[#77736d]">
              Introdu emailul contului tău și îți trimitem un link pentru alegerea unei parole noi.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label htmlFor="email" className="mb-2 block text-sm font-semibold text-[#34312d]">
                Email
              </label>

              <input
                id="email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="nume@email.ro"
                className="h-14 w-full rounded-2xl border border-[#d9d2c8] bg-white px-4 text-[#171714] outline-none transition placeholder:text-[#aaa49b] focus:border-[#a78951] focus:ring-2 focus:ring-[#a78951]/10"
              />
            </div>

            {error && (
              <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="flex h-14 w-full items-center justify-center rounded-2xl bg-[#171714] font-semibold text-white transition hover:bg-black disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "Trimitem linkul..." : "Trimite link de resetare"}
            </button>
          </form>

          <p className="mt-7 text-center text-sm text-[#77736d]">
            Ți-ai amintit parola?{" "}
            <Link href="/login" className="font-semibold text-[#171714] underline underline-offset-4">
              Autentifică-te
            </Link>
          </p>
        </div>
      </section>

      <section className="relative hidden overflow-hidden bg-[#171714] p-12 text-white lg:flex lg:flex-col lg:justify-between">
        <div className="font-serif text-3xl">
          VELORA<span className="text-[#c7a865]">.</span>
        </div>

        <div className="max-w-xl">
          <p className="mb-5 text-xs font-semibold uppercase tracking-[0.25em] text-[#c7a865]">
            Revino la organizarea nunții tale.
          </p>

          <h2 className="font-serif text-6xl leading-[1.02]">
            Un link.
            <br />
            O parolă nouă.
            <br />
            Și continui.
          </h2>

          <p className="mt-7 max-w-md text-lg leading-8 text-white/60">
            Recuperarea contului VELORA se face în siguranță prin adresa ta de email.
          </p>
        </div>

        <p className="text-sm text-white/40">VELORA · Wedding Experience Platform</p>
      </section>
    </main>
  );
}
