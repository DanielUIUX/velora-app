"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

export default function ResetPasswordPage() {
  const supabase = useMemo(() => createClient(), []);

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [checkingSession, setCheckingSession] = useState(true);
  const [ready, setReady] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    let active = true;

    async function prepareRecoverySession() {
      setError("");

      try {
        const url = new URL(window.location.href);
        const code = url.searchParams.get("code");

        if (code) {
          const { error: exchangeError } = await supabase.auth.exchangeCodeForSession(code);

          if (exchangeError) {
            throw exchangeError;
          }

          url.searchParams.delete("code");
          window.history.replaceState({}, "", `${url.pathname}${url.search}${url.hash}`);
        } else if (window.location.hash) {
          const hash = new URLSearchParams(window.location.hash.slice(1));
          const accessToken = hash.get("access_token");
          const refreshToken = hash.get("refresh_token");

          if (accessToken && refreshToken) {
            const { error: sessionError } = await supabase.auth.setSession({
              access_token: accessToken,
              refresh_token: refreshToken,
            });

            if (sessionError) {
              throw sessionError;
            }

            window.history.replaceState({}, "", window.location.pathname + window.location.search);
          }
        }

        const { data, error: sessionReadError } = await supabase.auth.getSession();

        if (sessionReadError) {
          throw sessionReadError;
        }

        if (!active) return;

        if (!data.session) {
          setError("Linkul de resetare este invalid sau a expirat. Solicită un link nou.");
          setReady(false);
        } else {
          setReady(true);
        }
      } catch {
        if (!active) return;
        setError("Linkul de resetare este invalid sau a expirat. Solicită un link nou.");
        setReady(false);
      } finally {
        if (active) {
          setCheckingSession(false);
        }
      }
    }

    void prepareRecoverySession();

    return () => {
      active = false;
    };
  }, [supabase]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setError("");

    if (password.length < 8) {
      setError("Parola trebuie să aibă minimum 8 caractere.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Parolele introduse nu coincid.");
      return;
    }

    setLoading(true);

    const { error } = await supabase.auth.updateUser({ password });

    setLoading(false);

    if (error) {
      setError(error.message);
      return;
    }

    await supabase.auth.signOut();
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
            Parola a fost schimbată.
          </h1>

          <p className="mt-4 leading-7 text-[#77736d]">
            Te poți autentifica acum în VELORA folosind noua parolă.
          </p>

          <Link
            href="/login"
            className="mt-8 flex h-14 w-full items-center justify-center rounded-2xl bg-[#171714] font-semibold text-white transition hover:bg-black"
          >
            Autentifică-te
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
              Securitate cont
            </p>

            <h1 className="font-serif text-5xl leading-[1.05] text-[#171714]">
              Alege o parolă nouă
            </h1>

            <p className="mt-4 text-lg leading-7 text-[#77736d]">
              Folosește minimum 8 caractere și păstrează parola într-un loc sigur.
            </p>
          </div>

          {checkingSession ? (
            <div className="rounded-2xl border border-[#d9d2c8] bg-white px-4 py-4 text-sm text-[#77736d]">
              Verificăm linkul de resetare...
            </div>
          ) : ready ? (
            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label htmlFor="password" className="mb-2 block text-sm font-semibold text-[#34312d]">
                  Parolă nouă
                </label>
                <input
                  id="password"
                  type="password"
                  autoComplete="new-password"
                  required
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="Minimum 8 caractere"
                  className="h-14 w-full rounded-2xl border border-[#d9d2c8] bg-white px-4 text-[#171714] outline-none transition placeholder:text-[#aaa49b] focus:border-[#a78951] focus:ring-2 focus:ring-[#a78951]/10"
                />
              </div>

              <div>
                <label htmlFor="confirmPassword" className="mb-2 block text-sm font-semibold text-[#34312d]">
                  Confirmă parola nouă
                </label>
                <input
                  id="confirmPassword"
                  type="password"
                  autoComplete="new-password"
                  required
                  value={confirmPassword}
                  onChange={(event) => setConfirmPassword(event.target.value)}
                  placeholder="Repetă parola"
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
                {loading ? "Salvăm parola..." : "Salvează parola nouă"}
              </button>
            </form>
          ) : (
            <div className="space-y-5">
              <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                {error || "Linkul de resetare este invalid sau a expirat."}
              </div>

              <Link
                href="/forgot-password"
                className="flex h-14 w-full items-center justify-center rounded-2xl bg-[#171714] font-semibold text-white transition hover:bg-black"
              >
                Solicită un link nou
              </Link>
            </div>
          )}

          <p className="mt-7 text-center text-sm text-[#77736d]">
            <Link href="/login" className="font-semibold text-[#171714] underline underline-offset-4">
              Înapoi la login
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
            Contul tău. Protejat.
          </p>

          <h2 className="font-serif text-6xl leading-[1.02]">
            O parolă nouă.
            <br />
            Aceeași experiență
            <br />
            VELORA.
          </h2>

          <p className="mt-7 max-w-md text-lg leading-8 text-white/60">
            După schimbarea parolei vei reveni la login și te vei autentifica din nou.
          </p>
        </div>

        <p className="text-sm text-white/40">VELORA · Wedding Experience Platform</p>
      </section>
    </main>
  );
}
