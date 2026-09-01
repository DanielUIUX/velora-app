import { NextResponse } from "next/server";

import {
  finalizePaidStripeSession,
  markStripeCheckoutStatus,
  type StripeCheckoutSession,
  verifyStripeWebhookSignature,
} from "@/lib/velora-billing/stripe-server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type StripeWebhookEvent = {
  id: string;
  type: string;
  data?: {
    object?: StripeCheckoutSession;
  };
};

export async function POST(request: Request) {
  const endpointSecret = process.env.STRIPE_WEBHOOK_SECRET;

  if (!endpointSecret) {
    return NextResponse.json(
      { ok: false, error: "STRIPE_WEBHOOK_SECRET nu este configurat." },
      { status: 500 }
    );
  }

  const signature = request.headers.get("stripe-signature");
  if (!signature) {
    return NextResponse.json(
      { ok: false, error: "Lipsește Stripe-Signature." },
      { status: 400 }
    );
  }

  const rawBody = await request.text();

  try {
    verifyStripeWebhookSignature(rawBody, signature, endpointSecret);
  } catch (error) {
    console.warn("VELORA Stripe signature rejected:", error);
    return NextResponse.json(
      { ok: false, error: "Semnătura Stripe nu este validă." },
      { status: 400 }
    );
  }

  let event: StripeWebhookEvent;

  try {
    event = JSON.parse(rawBody) as StripeWebhookEvent;
  } catch {
    return NextResponse.json(
      { ok: false, error: "Payload Stripe invalid." },
      { status: 400 }
    );
  }

  const session = event.data?.object;

  try {
    if (
      session?.object === "checkout.session" &&
      (event.type === "checkout.session.completed" ||
        event.type === "checkout.session.async_payment_succeeded")
    ) {
      await finalizePaidStripeSession(session, event.id);
    }

    if (
      session?.object === "checkout.session" &&
      event.type === "checkout.session.async_payment_failed"
    ) {
      await markStripeCheckoutStatus(session.id, "failed");
    }

    if (
      session?.object === "checkout.session" &&
      event.type === "checkout.session.expired"
    ) {
      await markStripeCheckoutStatus(session.id, "cancelled");
    }
  } catch (error) {
    // Stripe retries non-2xx webhook deliveries. Returning 500 is intentional.
    console.error("VELORA Stripe webhook processing error:", error);
    return NextResponse.json(
      { ok: false, error: "Evenimentul Stripe nu a putut fi procesat." },
      { status: 500 }
    );
  }

  return NextResponse.json({ received: true });
}
