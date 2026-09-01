import { NextResponse } from "next/server";

import {
  createVeloraCheckoutSession,
  retrieveStripeCheckoutSession,
} from "@/lib/velora-billing/stripe-server";
import { createClient } from "@/lib/supabase/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type RouteContext = {
  params: Promise<{
    weddingId: string;
  }>;
};

type PlanCode = "free" | "premium" | "pro";

type CheckoutRpcResult = {
  status?: string;
  transaction_id?: string;
  target_plan?: PlanCode;
  amount_ron?: number;
  currency?: string;
  provider_checkout_id?: string | null;
};

function isPaidPlan(value: unknown): value is Exclude<PlanCode, "free"> {
  return value === "premium" || value === "pro";
}

function appOrigin(request: Request) {
  const configured = process.env.NEXT_PUBLIC_APP_URL?.trim().replace(/\/$/, "");
  return configured || new URL(request.url).origin;
}

export async function POST(request: Request, { params }: RouteContext) {
  const { weddingId } = await params;
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json(
      { ok: false, error: "Trebuie să fii autentificat." },
      { status: 401 }
    );
  }

  let body: { targetPlan?: unknown };

  try {
    body = (await request.json()) as { targetPlan?: unknown };
  } catch {
    return NextResponse.json(
      { ok: false, error: "Datele trimise nu sunt valide." },
      { status: 400 }
    );
  }

  if (!isPaidPlan(body.targetPlan)) {
    return NextResponse.json(
      { ok: false, error: "Selectează PREMIUM sau PRO." },
      { status: 400 }
    );
  }

  const { data: wedding, error: weddingError } = await supabase
    .from("weddings")
    .select(
      "id, account_id, title, partner_one_name, partner_two_name, city"
    )
    .eq("id", weddingId)
    .maybeSingle();

  if (weddingError || !wedding) {
    return NextResponse.json(
      { ok: false, error: "Nunta nu a fost găsită sau nu ai acces la ea." },
      { status: 404 }
    );
  }

  const { data: checkoutData, error: checkoutError } = await supabase.rpc(
    "create_wedding_checkout_request",
    {
      p_wedding_id: weddingId,
      p_target_plan: body.targetPlan,
    }
  );

  if (checkoutError) {
    const message =
      checkoutError.message || "Cererea de plată nu a putut fi creată.";
    const permissionError = /permission|acces|permisi/i.test(message);
    const invalidRequest = /inferior|actual|invalid|upgrade/i.test(message);

    return NextResponse.json(
      { ok: false, error: message },
      { status: permissionError ? 403 : invalidRequest ? 409 : 500 }
    );
  }

  const checkout = (checkoutData || {}) as CheckoutRpcResult;
  const transactionId = checkout.transaction_id;
  const amountRon = Number(checkout.amount_ron || 0);

  if (!transactionId || !Number.isFinite(amountRon) || amountRon <= 0) {
    return NextResponse.json(
      { ok: false, error: "Tranzacția VELORA nu conține o sumă validă." },
      { status: 500 }
    );
  }

  // Dacă există deja o sesiune Stripe deschisă pentru această cerere,
  // o reutilizăm. Astfel utilizatorul poate continua o plată începută.
  if (checkout.provider_checkout_id) {
    try {
      const existingSession = await retrieveStripeCheckoutSession(
        checkout.provider_checkout_id
      );

      if (existingSession.status === "open" && existingSession.url) {
        return NextResponse.json({
          ok: true,
          reused: true,
          transactionId,
          url: existingSession.url,
        });
      }
    } catch (error) {
      console.warn("VELORA Stripe session reuse warning:", error);
    }
  }

  const coupleName =
    wedding.title?.trim() ||
    [wedding.partner_one_name, wedding.partner_two_name]
      .filter(Boolean)
      .join(" & ") ||
    "Nunta mea";

  const { data: billingProfile } = await supabase
    .from("account_billing_profiles")
    .select("billing_email")
    .eq("account_id", wedding.account_id)
    .maybeSingle();

  const origin = appOrigin(request);

  try {
    const session = await createVeloraCheckoutSession({
      transactionId,
      weddingId,
      targetPlan: body.targetPlan,
      amountRon,
      coupleName,
      customerEmail: billingProfile?.billing_email || user.email || null,
      successUrl: `${origin}/app/weddings/${weddingId}/billing?checkout=success&session_id={CHECKOUT_SESSION_ID}`,
      cancelUrl: `${origin}/app/weddings/${weddingId}/billing?checkout=cancelled`,
    });

    if (!session.url) {
      throw new Error("Stripe nu a returnat linkul de checkout.");
    }

    const { error: attachError } = await supabase.rpc(
      "attach_stripe_checkout_session",
      {
        p_transaction_id: transactionId,
        p_wedding_id: weddingId,
        p_session_id: session.id,
      }
    );

    if (attachError) {
      throw new Error(
        attachError.message || "Sesiunea Stripe nu a putut fi atașată tranzacției."
      );
    }

    return NextResponse.json({
      ok: true,
      transactionId,
      sessionId: session.id,
      url: session.url,
    });
  } catch (error) {
    console.error("VELORA Stripe checkout error:", error);
    return NextResponse.json(
      {
        ok: false,
        error:
          error instanceof Error
            ? error.message
            : "Checkout-ul Stripe nu a putut fi creat.",
      },
      { status: 500 }
    );
  }
}
