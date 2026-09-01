"use client";

import Link from "next/link";
import { useEffect } from "react";

export default function WeddingModuleError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("VELORA wedding module error", error);
  }, [error]);

  return (
    <main className="min-h-[calc(100dvh-60px)] bg-[#f4f1eb] px-4 py-8 text-[#181716] min-[961px]:min-h-screen min-[961px]:px-9 min-[961px]:py-12">
      <div className="mx-auto flex w-full max-w-[1180px] items-center justify-center min-[961px]:min-h-[72vh]">
        <section className="relative w-full overflow-hidden rounded-[28px] border border-[#dfd6cb] bg-[#fffdf9] p-6 shadow-[0_24px_70px_rgba(45,35,25,.08)] sm:p-9">
          <div className="pointer-events-none absolute -right-20 -top-24 h-64 w-64 rounded-full bg-[#c7a865]/10 blur-3xl" />

          <div className="relative max-w-[720px]">
            <div className="inline-flex min-h-9 items-center rounded-full border border-[#e1d6c7] bg-[#fbf6ed] px-3 text-[9px] font-black uppercase tracking-[0.16em] text-[#927449]">
              VELORA · Eroare temporară
            </div>

            <h1 className="mt-5 font-serif text-[42px] font-semibold leading-[.96] sm:text-[56px]">
              Modulul nu s-a putut încărca.
            </h1>

            <p className="mt-5 max-w-[650px] text-[13px] leading-6 text-[#796f66] sm:text-[14px] sm:leading-7">
              Datele tale nu au fost șterse. Încearcă din nou, iar dacă problema persistă poți reveni la lista nunților sau deschide Ajutor & suport.
            </p>

            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <button
                type="button"
                onClick={reset}
                className="inline-flex min-h-[48px] items-center justify-center rounded-[14px] bg-[#181716] px-5 text-[12px] font-black text-white transition hover:bg-[#2a2825] focus-visible:outline-none"
              >
                Încearcă din nou
              </button>

              <Link
                href="/app"
                className="inline-flex min-h-[48px] items-center justify-center rounded-[14px] border border-[#dfd6cb] bg-white px-5 text-[12px] font-black text-[#4e463f] transition hover:bg-[#faf7f2] focus-visible:outline-none"
              >
                Înapoi la Nunțile mele
              </Link>
            </div>

            {error.digest && (
              <p className="mt-6 text-[9px] font-semibold uppercase tracking-[0.08em] text-[#a49a90]">
                Referință eroare: {error.digest}
              </p>
            )}
          </div>
        </section>
      </div>
    </main>
  );
}
