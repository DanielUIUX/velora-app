export default function WeddingModuleLoading() {
  return (
    <div
      className="min-h-[calc(100dvh-60px)] bg-[#f4f1eb] px-4 py-6 sm:px-7 min-[961px]:min-h-screen min-[961px]:px-9 min-[961px]:py-9"
      role="status"
      aria-live="polite"
      aria-label="Se încarcă modulul VELORA"
    >
      <style>{`
        @keyframes veloraRouteShimmer {
          0% { background-position: 180% 0; }
          100% { background-position: -80% 0; }
        }
        .velora-route-skeleton {
          background: linear-gradient(100deg,#ebe5dc 22%,#f7f3ed 38%,#ebe5dc 54%);
          background-size: 220% 100%;
          animation: veloraRouteShimmer 1.15s ease-in-out infinite;
        }
        @media (prefers-reduced-motion: reduce) {
          .velora-route-skeleton {
            animation: none;
            background: #ebe5dc;
          }
        }
      `}</style>

      <span className="sr-only">Se încarcă modulul VELORA…</span>

      <div className="mx-auto w-full max-w-[1540px]">
        <div className="velora-route-skeleton h-3 w-28 rounded-full" />
        <div className="velora-route-skeleton mt-4 h-12 w-[min(78vw,440px)] rounded-[16px]" />
        <div className="velora-route-skeleton mt-4 h-4 w-[min(88vw,680px)] rounded-full" />

        <div className="velora-route-skeleton mt-8 h-[165px] rounded-[24px] sm:h-[185px] sm:rounded-[26px]" />

        <div className="mt-5 grid gap-4 min-[700px]:grid-cols-2 min-[1250px]:grid-cols-3">
          <div className="velora-route-skeleton h-[245px] rounded-[22px] sm:h-[310px]" />
          <div className="velora-route-skeleton h-[245px] rounded-[22px] sm:h-[310px]" />
          <div className="velora-route-skeleton hidden h-[310px] rounded-[22px] min-[1250px]:block" />
        </div>

        <div className="mt-5 grid gap-4 min-[1180px]:grid-cols-[minmax(0,1fr)_350px]">
          <div className="velora-route-skeleton h-[280px] rounded-[22px] sm:h-[330px]" />
          <div className="velora-route-skeleton h-[210px] rounded-[22px] sm:h-[250px]" />
        </div>
      </div>
    </div>
  );
}
