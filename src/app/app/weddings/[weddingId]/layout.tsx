import type { ReactNode } from "react";
import { notFound, redirect } from "next/navigation";

import { createClient } from "@/lib/supabase/server";
import WeddingDashboardSidebar from "@/components/weddings/WeddingDashboardSidebar";

type WeddingLayoutProps = {
  children: ReactNode;
  params: Promise<{
    weddingId: string;
  }>;
};

type EntitlementRow = {
  feature_key: string;
  value: unknown;
};

function entitlementEnabled(value: unknown) {
  return value === true ||
    (typeof value === "string" && value.toLowerCase() === "true");
}

function formatDate(date: string | null) {
  if (!date) {
    return "Data nu este completată";
  }

  return new Intl.DateTimeFormat("ro-RO", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(`${date}T12:00:00`));
}

/*
 * 9C.3 — micro-fidelity global pentru dashboard.
 *
 * Regula este intenționat limitată la butoanele icon-only / aria-label
 * și nu modifică butoanele normale cu text.
 */
const iconPolishCss = `
.velora-wedding-dashboard-root button[aria-label]:has(> svg),
.velora-wedding-dashboard-root button[class*="icon-only"]:has(> svg),
.velora-wedding-dashboard-root button[class*="close"]:has(> svg),
.velora-wedding-dashboard-root button[class*="more"]:has(> svg){
  align-items:center!important;
  justify-content:center!important;
  place-items:center!important;
  line-height:0!important;
}
.velora-wedding-dashboard-root button[aria-label] > svg,
.velora-wedding-dashboard-root button[class*="icon-only"] > svg,
.velora-wedding-dashboard-root button[class*="close"] > svg,
.velora-wedding-dashboard-root button[class*="more"] > svg{
  display:block!important;
  flex:none!important;
  margin:0!important;
  vertical-align:middle!important;
}
.velora-wedding-dashboard-root button[aria-label] > svg.lucide,
.velora-wedding-dashboard-root button[class*="close"] > svg.lucide,
.velora-wedding-dashboard-root button[class*="more"] > svg.lucide{
  top:auto!important;
  right:auto!important;
  bottom:auto!important;
  left:auto!important;
}
.velora-wedding-dashboard-root :is(a,button,input,select,textarea):focus-visible{
  outline:2px solid #c7a865!important;
  outline-offset:2px!important;
}
@media (prefers-reduced-motion: reduce){
  .velora-wedding-dashboard-root{scroll-behavior:auto!important}
}
`;

export default async function WeddingLayout({
  children,
  params,
}: WeddingLayoutProps) {
  const { weddingId } = await params;
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data: wedding, error: weddingError } = await supabase
    .from("weddings")
    .select(
      `
        id,
        title,
        partner_one_name,
        partner_two_name,
        event_date,
        city
      `
    )
    .eq("id", weddingId)
    .single();

  if (weddingError || !wedding) {
    notFound();
  }

  /*
   * 9I.1 — Navigation Performance.
   *
   * În 9H sidebar-ul făcea trei RPC-uri separate pentru entitlements.
   * Acum citim planul o singură dată, apoi toate entitlement-urile necesare
   * într-un singur query. Layout-ul rămâne persistent între modulele nunții.
   */
  const [invitationResult, currentPlanResult] = await Promise.all([
    supabase
      .from("invitations")
      .select("status")
      .eq("wedding_id", weddingId)
      .maybeSingle(),
    supabase.rpc("current_wedding_plan", {
      p_wedding_id: weddingId,
    }),
  ]);

  const currentPlan = String(currentPlanResult.data || "free").toLowerCase();

  const { data: entitlementRows } = await supabase
    .from("plan_entitlements")
    .select("feature_key, value")
    .eq("plan_code", currentPlan)
    .in("feature_key", ["seating", "guestbook", "qr_seating"]);

  const entitlementMap = new Map(
    ((entitlementRows || []) as EntitlementRow[]).map((row) => [
      row.feature_key,
      row.value,
    ])
  );

  const featureAccess = {
    seating: entitlementEnabled(entitlementMap.get("seating")),
    guestbook: entitlementEnabled(entitlementMap.get("guestbook")),
    qrSeating: entitlementEnabled(entitlementMap.get("qr_seating")),
  };

  const generatedCoupleName = [
    wedding.partner_one_name,
    wedding.partner_two_name,
  ]
    .filter(Boolean)
    .join(" & ");

  const coupleName = wedding.title?.trim() || generatedCoupleName || "Nunta mea";
  const plan = currentPlan.toUpperCase();
  const invitationPublished = invitationResult.data?.status === "published";

  return (
    <main className="velora-wedding-dashboard-root min-h-screen overflow-x-hidden bg-[#f4f1eb]">
      <style>{iconPolishCss}</style>

      {/* VELORA BUILDER 2.0 — STEP 5A2B.2 FULL WORKSPACE V2 */}
      <style>{`
        @media (min-width: 961px) {
          .velora-wedding-dashboard-root:has(#velora-builder-dashboard-focus-menu)
            .velora-wedding-dashboard-content {
            margin-left: 0 !important;
            width: 100% !important;
            min-width: 0 !important;
          }
        }
      `}</style>

      <div className="min-h-screen">
        <WeddingDashboardSidebar
          weddingId={wedding.id}
          coupleName={coupleName}
          weddingDate={formatDate(wedding.event_date)}
          city={wedding.city}
          plan={plan}
          invitationPublished={invitationPublished}
          featureAccess={featureAccess}
        />

        <div className="velora-wedding-dashboard-content min-w-0 min-[961px]:ml-[318px]">
          {children}
        </div>
      </div>
    </main>
  );
}
