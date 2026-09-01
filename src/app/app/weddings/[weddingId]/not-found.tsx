import Link from "next/link";

export default function WeddingNotFound() {
  return (
    <main className="min-h-screen bg-[#f4f1eb] px-4 py-8 text-[#181716] sm:px-7 sm:py-12">
      <div className="mx-auto flex min-h-[78vh] w-full max-w-[1080px] items-center justify-center">
        <section className="w-full rounded-[28px] border border-[#ded5ca] bg-[#fffdf9] p-7 text-center shadow-[0_24px_70px_rgba(45,35,25,.07)] sm:p-10">
          <div className="mx-auto grid h-14 w-14 place-items-center rounded-full border border-[#e3d8c9] bg-[#faf5ec] font-serif text-[25px] text-[#9b7a49]">
            V.
          </div>
          <p className="mt-5 text-[9px] font-black uppercase tracking-[0.18em] text-[#96754a]">VELORA</p>
          <h1 className="mt-3 font-serif text-[42px] font-semibold leading-none sm:text-[56px]">Nunta nu a fost găsită.</h1>
          <p className="mx-auto mt-5 max-w-[620px] text-[13px] leading-6 text-[#7d736a] sm:text-[14px]">
            Linkul poate fi vechi, nunta poate fi ștearsă sau contul tău nu are acces la acest spațiu.
          </p>
          <Link
            href="/app"
            className="mt-7 inline-flex min-h-[48px] items-center justify-center rounded-[14px] bg-[#181716] px-6 text-[12px] font-black text-white transition hover:bg-[#2a2825] focus-visible:outline-none"
          >
            Vezi Nunțile mele
          </Link>
        </section>
      </div>
    </main>
  );
}
