"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

export default function RegisterPage() {
  const supabase = createClient();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  async function handleRegister(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setError("");

    if (!name.trim()) {
      setError("Introdu numele tău.");
      return;
    }

    if (!email.trim()) {
      setError("Introdu adresa de email.");
      return;
    }

    if (password.length < 8) {
      setError("Parola trebuie să aibă minimum 8 caractere.");
      return;
    }

    setLoading(true);

    const origin = window.location.origin;
    const candidate=new URLSearchParams(window.location.search).get("next");
    const next=candidate?.startsWith("/app/")&&!candidate.includes("\\")?candidate:null;

    const { error } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: {
        data: {
          full_name: name.trim(),
        },
        emailRedirectTo: `${origin}/login?confirmed=1${next?`&next=${encodeURIComponent(next)}`:""}`,
      },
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
      <main className="min-h-screen bg-[#f4f1eb] flex items-center justify-center px-6">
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
            Contul tău a fost creat.
          </h1>

          <p className="mt-4 leading-7 text-[#77736d]">
            Verifică adresa de email pentru mesajul de confirmare VELORA.
          </p>

          <Link
            href="/login" onClick={e=>{const next=new URLSearchParams(window.location.search).get("next");if(next?.startsWith("/app/")&&!next.includes("\\")){e.preventDefault();window.location.assign(`/login?next=${encodeURIComponent(next)}`);}}}
            className="mt-8 flex h-14 w-full items-center justify-center rounded-2xl bg-[#171714] font-semibold text-white transition hover:bg-black"
          >
            Continuă către login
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
              Bine ai venit
            </p>

            <h1 className="font-serif text-5xl leading-[1.05] text-[#171714]">
              Creează contul tău
            </h1>

            <p className="mt-4 text-lg leading-7 text-[#77736d]">
              Începe gratuit și pregătește prima ta experiență VELORA.
            </p>
          </div>

          <form onSubmit={handleRegister} className="space-y-5">
            <div>
              <label
                htmlFor="name"
                className="mb-2 block text-sm font-semibold text-[#34312d]"
              >
                Numele tău
              </label>

              <input
                id="name"
                type="text"
                autoComplete="name"
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="Ex. Daniel Bran"
                className="h-14 w-full rounded-2xl border border-[#d9d2c8] bg-white px-4 text-[#171714] outline-none transition placeholder:text-[#aaa49b] focus:border-[#a78951] focus:ring-2 focus:ring-[#a78951]/10"
              />
            </div>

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
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="nume@email.ro"
                className="h-14 w-full rounded-2xl border border-[#d9d2c8] bg-white px-4 text-[#171714] outline-none transition placeholder:text-[#aaa49b] focus:border-[#a78951] focus:ring-2 focus:ring-[#a78951]/10"
              />
            </div>

            <div>
              <label
                htmlFor="password"
                className="mb-2 block text-sm font-semibold text-[#34312d]"
              >
                Parolă
              </label>

              <input
                id="password"
                type="password"
                autoComplete="new-password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="Minimum 8 caractere"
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
              {loading ? "Creăm contul..." : "Creează cont gratuit"}
            </button>
          </form>

          <p className="mt-7 text-center text-sm text-[#77736d]">
            Ai deja cont?{" "}
            <Link
              href="/login" onClick={e=>{const next=new URLSearchParams(window.location.search).get("next");if(next?.startsWith("/app/")&&!next.includes("\\")){e.preventDefault();window.location.assign(`/login?next=${encodeURIComponent(next)}`);}}}
              className="font-semibold text-[#171714] underline underline-offset-4"
            >
              Autentifică-te
            </Link>
          </p>

          <p className="mt-8 text-center text-xs leading-5 text-[#99938a]">
            Prin crearea contului accepți Termenii și Politica de
            confidențialitate VELORA.
          </p>
        </div>
      </section>

      <section className="relative hidden overflow-hidden bg-[#171714] p-12 text-white lg:flex lg:flex-col lg:justify-between">
        <div className="font-serif text-3xl">
          VELORA<span className="text-[#c7a865]">.</span>
        </div>

        <div className="max-w-xl">
          <p className="mb-5 text-xs font-semibold uppercase tracking-[0.25em] text-[#c7a865]">
            Nunta ta. Un singur loc.
          </p>

          <h2 className="font-serif text-6xl leading-[1.02]">
            De la invitație
            <br />
            până la ultimul
            <br />
            loc la masă.
          </h2>

          <p className="mt-7 max-w-md text-lg leading-8 text-white/60">
            Invitație, RSVP, invitați, planul meselor, QR Seating,
            Guestbook și Galerie într-o singură experiență.
          </p>
        </div>

        <p className="text-sm text-white/40">
          VELORA · Wedding Experience Platform
        </p>
      </section>
    </main>
  );
}