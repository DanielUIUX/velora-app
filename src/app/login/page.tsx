"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

export default function LoginPage() {
  const supabase = createClient();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setError("");
    setLoading(true);

    const { error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });

    setLoading(false);

    if (error) {
      if (error.message.toLowerCase().includes("invalid login")) {
        setError("Emailul sau parola sunt incorecte.");
      } else if (error.message.toLowerCase().includes("email not confirmed")) {
        setError("Confirmă mai întâi adresa de email.");
      } else {
        setError(error.message);
      }

      return;
    }

    const next=new URLSearchParams(window.location.search).get("next");
    window.location.assign(next?.startsWith("/app/")&&!next.includes("\\")?next:"/app");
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
              Bine ai revenit
            </p>

            <h1 className="font-serif text-5xl leading-[1.05] text-[#171714]">
              Intră în cont
            </h1>

            <p className="mt-4 text-lg leading-7 text-[#77736d]">
              Continuă organizarea nunții tale în VELORA.
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-5">
            <div>
              <label
                htmlFor="email"
                className="mb-2 block text-sm font-semibold text-[#34312d]"
              >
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

            <div>
              <div className="mb-2 flex items-center justify-between">
                <label
                  htmlFor="password"
                  className="text-sm font-semibold text-[#34312d]"
                >
                  Parolă
                </label>

                <Link
                  href="/forgot-password"
                  className="text-sm font-semibold text-[#76623b]"
                >
                  Ai uitat parola?
                </Link>
              </div>

              <input
                id="password"
                type="password"
                autoComplete="current-password"
                required
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="Parola ta"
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
              {loading ? "Te autentificăm..." : "Autentifică-te"}
            </button>
          </form>

          <p className="mt-7 text-center text-sm text-[#77736d]">
            Nu ai încă un cont?{" "}
            <Link
              href="/register" onClick={e=>{const next=new URLSearchParams(window.location.search).get("next");if(next?.startsWith("/app/")&&!next.includes("\\")){e.preventDefault();window.location.assign(`/register?next=${encodeURIComponent(next)}`);}}}
              className="font-semibold text-[#171714] underline underline-offset-4"
            >
              Creează cont gratuit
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
            Totul continuă de unde ai rămas.
          </p>

          <h2 className="font-serif text-6xl leading-[1.02]">
            Nunta ta.
            <br />
            Organizată
            <br />
            într-un singur loc.
          </h2>

          <p className="mt-7 max-w-md text-lg leading-8 text-white/60">
            Invitație, RSVP, invitați, mese, QR Seating, Guestbook și Galerie.
          </p>
        </div>

        <p className="text-sm text-white/40">
          VELORA · Wedding Experience Platform
        </p>
      </section>
    </main>
  );
}