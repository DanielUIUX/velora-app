import { notFound, redirect } from "next/navigation";

import PlanBillingShell from "@/components/weddings/PlanBillingShell";
import { createClient } from "@/lib/supabase/server";

type BillingPageProps = {
  params: Promise<{
    weddingId: string;
  }>;
};

type PlanCode = "free" | "premium" | "pro";

type JsonValue = string | number | boolean | null | JsonValue[] | { [key: string]: JsonValue };

type PlanRow = {
  code: PlanCode;
  name: string;
  price_ron: number;
  sort_order: number;
};

type EntitlementRow = {
  plan_code: PlanCode;
  feature_key: string;
  value: JsonValue;
};

function formatEventDate(date: string | null) {
  if (!date) return "Data nu este completată";

  return new Intl.DateTimeFormat("ro-RO", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(`${date}T12:00:00`));
}

function normalizeMetadata(value: unknown): Record<string, unknown> {
  return value && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : {};
}

export default async function BillingPage({ params }: BillingPageProps) {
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
        account_id,
        title,
        partner_one_name,
        partner_two_name,
        event_date,
        city
      `
    )
    .eq("id", weddingId)
    .maybeSingle();

  if (weddingError || !wedding) {
    notFound();
  }

  const [
    currentPlanResult,
    planResult,
    entitlementResult,
    licenseResult,
    billingProfileResult,
    transactionsResult,
    accountResult,
    profileResult,
  ] = await Promise.all([
    supabase.rpc("current_wedding_plan", {
      p_wedding_id: weddingId,
    }),
    supabase
      .from("plans")
      .select("code, name, price_ron, sort_order")
      .order("sort_order", { ascending: true }),
    supabase
      .from("plan_entitlements")
      .select("plan_code, feature_key, value")
      .in("plan_code", ["free", "premium", "pro"]),
    supabase
      .from("wedding_licenses")
      .select(
        "id, plan_code, status, source, purchased_at, activated_at, expires_at, provider, amount_paid_ron, metadata, created_at"
      )
      .eq("wedding_id", weddingId)
      .eq("status", "active")
      .order("activated_at", { ascending: false, nullsFirst: false })
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle(),
    supabase
      .from("account_billing_profiles")
      .select(
        "billing_name, tax_id, country, address, city, postal_code, billing_email"
      )
      .eq("account_id", wedding.account_id)
      .maybeSingle(),
    supabase
      .from("billing_transactions")
      .select(
        "id, purpose, target_plan, amount_ron, currency, provider, status, metadata, created_at, paid_at"
      )
      .eq("wedding_id", weddingId)
      .order("created_at", { ascending: false })
      .limit(20),
    supabase
      .from("accounts")
      .select("name")
      .eq("id", wedding.account_id)
      .maybeSingle(),
    supabase
      .from("profiles")
      .select("display_name")
      .eq("user_id", user.id)
      .maybeSingle(),
  ]);

  const currentPlan = String(currentPlanResult.data || "free").toLowerCase() as PlanCode;
  const plans = ((planResult.data || []) as PlanRow[]).map((plan) => ({
    code: plan.code,
    name: plan.name,
    priceRon: Number(plan.price_ron || 0),
    sortOrder: Number(plan.sort_order || 0),
    entitlements: Object.fromEntries(
      ((entitlementResult.data || []) as EntitlementRow[])
        .filter((row) => row.plan_code === plan.code)
        .map((row) => [row.feature_key, row.value])
    ),
  }));

  const generatedCoupleName = [
    wedding.partner_one_name,
    wedding.partner_two_name,
  ]
    .filter(Boolean)
    .join(" & ");

  const coupleName =
    wedding.title?.trim() || generatedCoupleName || "Nunta mea";

  const billingProfile = billingProfileResult.data
    ? {
        billingName: billingProfileResult.data.billing_name || "",
        taxId: billingProfileResult.data.tax_id || "",
        country: billingProfileResult.data.country || "România",
        address: billingProfileResult.data.address || "",
        city: billingProfileResult.data.city || "",
        postalCode: billingProfileResult.data.postal_code || "",
        billingEmail: billingProfileResult.data.billing_email || "",
      }
    : {
        billingName:
          accountResult.data?.name?.trim() ||
          profileResult.data?.display_name?.trim() ||
          "",
        taxId: "",
        country: "România",
        address: "",
        city: wedding.city || "",
        postalCode: "",
        billingEmail: user.email || "",
      };

  const transactions = (transactionsResult.data || []).map((transaction) => {
    const metadata = normalizeMetadata(transaction.metadata);

    return {
      id: transaction.id,
      purpose: transaction.purpose,
      targetPlan: transaction.target_plan as PlanCode | null,
      amountRon: Number(transaction.amount_ron || 0),
      currency: transaction.currency || "RON",
      provider: transaction.provider || null,
      status: transaction.status,
      createdAt: transaction.created_at,
      paidAt: transaction.paid_at,
      invoiceNumber:
        typeof metadata.invoice_number === "string"
          ? metadata.invoice_number
          : null,
      invoiceUrl:
        typeof metadata.invoice_url === "string" ? metadata.invoice_url : null,
    };
  });

  const activeLicense = licenseResult.data
    ? {
        planCode: licenseResult.data.plan_code as PlanCode,
        source: licenseResult.data.source,
        purchasedAt: licenseResult.data.purchased_at,
        activatedAt: licenseResult.data.activated_at,
        expiresAt: licenseResult.data.expires_at,
        provider: licenseResult.data.provider,
        amountPaidRon: licenseResult.data.amount_paid_ron,
      }
    : null;

  return (
    <PlanBillingShell
      weddingId={wedding.id}
      coupleName={coupleName}
      eventDateLabel={formatEventDate(wedding.event_date)}
      city={wedding.city}
      currentPlan={currentPlan}
      plans={plans}
      activeLicense={activeLicense}
      billingProfile={billingProfile}
      transactions={transactions}
    />
  );
}
