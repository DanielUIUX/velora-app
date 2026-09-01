import { createHmac, timingSafeEqual } from "node:crypto";

import { createAdminClient } from "@/lib/velora-billing/supabase-admin";

export type VeloraPlanCode = "free" | "premium" | "pro";

export type StripeCheckoutSession = {
  id: string;
  object: "checkout.session";
  url: string | null;
  status: string | null;
  payment_status: string | null;
  amount_total: number | null;
  currency: string | null;
  client_reference_id: string | null;
  payment_intent: string | { id?: string } | null;
  invoice: string | { id?: string } | null;
  metadata: Record<string, string> | null;
};

type StripeInvoice = {
  id: string;
  number: string | null;
  hosted_invoice_url: string | null;
  invoice_pdf: string | null;
};

type StripeErrorPayload = {
  error?: {
    message?: string;
    type?: string;
    code?: string;
  };
};

function stripeSecretKey() {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) {
    throw new Error("Stripe nu este configurat: lipsește STRIPE_SECRET_KEY.");
  }
  return key;
}

async function stripeRequest<T>(
  path: string,
  init: {
    method?: "GET" | "POST";
    body?: URLSearchParams;
    idempotencyKey?: string;
  } = {}
): Promise<T> {
  const response = await fetch(`https://api.stripe.com/v1${path}`, {
    method: init.method || "GET",
    headers: {
      Authorization: `Bearer ${stripeSecretKey()}`,
      ...(init.body
        ? { "Content-Type": "application/x-www-form-urlencoded" }
        : {}),
      ...(init.idempotencyKey
        ? { "Idempotency-Key": init.idempotencyKey }
        : {}),
    },
    body: init.body?.toString(),
    cache: "no-store",
  });

  const payload = (await response.json()) as T & StripeErrorPayload;

  if (!response.ok) {
    throw new Error(
      payload.error?.message || "Stripe nu a putut procesa cererea."
    );
  }

  return payload;
}

function stringId(value: string | { id?: string } | null | undefined) {
  if (typeof value === "string") return value;
  return value?.id || null;
}

export async function createVeloraCheckoutSession(input: {
  transactionId: string;
  weddingId: string;
  targetPlan: Exclude<VeloraPlanCode, "free">;
  amountRon: number;
  coupleName: string;
  customerEmail?: string | null;
  successUrl: string;
  cancelUrl: string;
}) {
  const amountMinor = Math.round(input.amountRon * 100);

  if (!Number.isFinite(amountMinor) || amountMinor <= 0) {
    throw new Error("Suma de plată nu este validă.");
  }

  const body = new URLSearchParams();
  body.set("mode", "payment");
  body.set("success_url", input.successUrl);
  body.set("cancel_url", input.cancelUrl);
  body.set("client_reference_id", input.transactionId);
  body.set("locale", "ro");
  body.set("billing_address_collection", "required");
  body.set("payment_method_types[0]", "card");
  body.set("submit_type", "pay");
  body.set("invoice_creation[enabled]", "true");

  if (input.customerEmail?.trim()) {
    body.set("customer_email", input.customerEmail.trim());
  }

  body.set("line_items[0][quantity]", "1");
  body.set("line_items[0][price_data][currency]", "ron");
  body.set(
    "line_items[0][price_data][unit_amount]",
    String(amountMinor)
  );
  body.set(
    "line_items[0][price_data][product_data][name]",
    `VELORA ${input.targetPlan.toUpperCase()}`
  );
  body.set(
    "line_items[0][price_data][product_data][description]",
    `Licență pentru nunta ${input.coupleName}`
  );

  const metadata = {
    transaction_id: input.transactionId,
    wedding_id: input.weddingId,
    target_plan: input.targetPlan,
    product: "velora_wedding_license",
  };

  for (const [key, value] of Object.entries(metadata)) {
    body.set(`metadata[${key}]`, value);
    body.set(`payment_intent_data[metadata][${key}]`, value);
    body.set(`invoice_creation[invoice_data][metadata][${key}]`, value);
  }

  return stripeRequest<StripeCheckoutSession>("/checkout/sessions", {
    method: "POST",
    body,
    idempotencyKey: `velora-checkout-${input.transactionId}`,
  });
}

export async function retrieveStripeCheckoutSession(sessionId: string) {
  if (!/^cs_(test|live)_/.test(sessionId)) {
    throw new Error("ID-ul sesiunii Stripe nu este valid.");
  }

  return stripeRequest<StripeCheckoutSession>(
    `/checkout/sessions/${encodeURIComponent(sessionId)}`
  );
}

async function retrieveStripeInvoice(invoiceId: string) {
  return stripeRequest<StripeInvoice>(
    `/invoices/${encodeURIComponent(invoiceId)}`
  );
}

export function verifyStripeWebhookSignature(
  rawBody: string,
  signatureHeader: string,
  endpointSecret: string,
  toleranceSeconds = 300
) {
  const parts = signatureHeader.split(",").map((part) => part.trim());
  const timestampPart = parts.find((part) => part.startsWith("t="));
  const signatures = parts
    .filter((part) => part.startsWith("v1="))
    .map((part) => part.slice(3));

  if (!timestampPart || signatures.length === 0) {
    throw new Error("Semnătura Stripe nu are formatul așteptat.");
  }

  const timestamp = Number(timestampPart.slice(2));
  if (!Number.isFinite(timestamp)) {
    throw new Error("Timestamp Stripe invalid.");
  }

  const age = Math.abs(Math.floor(Date.now() / 1000) - timestamp);
  if (age > toleranceSeconds) {
    throw new Error("Evenimentul Stripe este prea vechi pentru a fi acceptat.");
  }

  const signedPayload = `${timestamp}.${rawBody}`;
  const expected = createHmac("sha256", endpointSecret)
    .update(signedPayload, "utf8")
    .digest("hex");
  const expectedBuffer = Buffer.from(expected, "hex");

  const valid = signatures.some((signature) => {
    try {
      const received = Buffer.from(signature, "hex");
      return (
        received.length === expectedBuffer.length &&
        timingSafeEqual(received, expectedBuffer)
      );
    } catch {
      return false;
    }
  });

  if (!valid) {
    throw new Error("Semnătura webhook-ului Stripe nu este validă.");
  }
}

export async function finalizePaidStripeSession(
  session: StripeCheckoutSession,
  eventId: string
) {
  if (session.payment_status !== "paid") {
    return {
      ok: true,
      activated: false,
      reason: "payment_not_paid",
    };
  }

  const metadata = session.metadata || {};
  const transactionId = metadata.transaction_id;
  const weddingId = metadata.wedding_id;
  const targetPlan = metadata.target_plan as VeloraPlanCode | undefined;

  if (
    !transactionId ||
    !weddingId ||
    (targetPlan !== "premium" && targetPlan !== "pro")
  ) {
    throw new Error("Sesiunea Stripe nu conține metadata VELORA validă.");
  }

  if (session.amount_total === null || !session.currency) {
    throw new Error("Stripe nu a returnat suma sau moneda plății.");
  }

  const paymentIntentId = stringId(session.payment_intent);
  const admin = createAdminClient();

  const { data, error } = await admin.rpc(
    "finalize_stripe_wedding_payment",
    {
      p_transaction_id: transactionId,
      p_wedding_id: weddingId,
      p_target_plan: targetPlan,
      p_checkout_session_id: session.id,
      p_payment_intent_id: paymentIntentId,
      p_amount_minor: session.amount_total,
      p_currency: session.currency,
      p_event_id: eventId,
    }
  );

  if (error) {
    throw new Error(error.message || "Licența VELORA nu a putut fi activată.");
  }

  const invoiceId = stringId(session.invoice);

  if (invoiceId) {
    try {
      const invoice = await retrieveStripeInvoice(invoiceId);
      const { data: transaction } = await admin
        .from("billing_transactions")
        .select("metadata")
        .eq("id", transactionId)
        .maybeSingle();

      const currentMetadata =
        transaction?.metadata &&
        typeof transaction.metadata === "object" &&
        !Array.isArray(transaction.metadata)
          ? (transaction.metadata as Record<string, unknown>)
          : {};

      await admin
        .from("billing_transactions")
        .update({
          metadata: {
            ...currentMetadata,
            stripe_invoice_id: invoice.id,
            invoice_number: invoice.number,
            invoice_url: invoice.invoice_pdf || invoice.hosted_invoice_url,
            hosted_invoice_url: invoice.hosted_invoice_url,
          },
        })
        .eq("id", transactionId);
    } catch (invoiceError) {
      console.error("VELORA Stripe invoice metadata warning:", invoiceError);
    }
  }

  const finalizeResult =
    data && typeof data === "object" && !Array.isArray(data)
      ? (data as Record<string, unknown>)
      : {};

  const resultPlan = finalizeResult.plan;
  const activePlan: VeloraPlanCode =
    resultPlan === "pro" || resultPlan === "premium" || resultPlan === "free"
      ? resultPlan
      : targetPlan;

  const licenseChanged = finalizeResult.license_changed === true;
  const alreadyPaid = finalizeResult.already_paid === true;

  return {
    ok: true,
    activated: activePlan === targetPlan,
    licenseChanged,
    alreadyPaid,
    activePlan,
    result: data,
    transactionId,
    weddingId,
    targetPlan,
  };
}

export async function markStripeCheckoutStatus(
  sessionId: string,
  status: "failed" | "cancelled"
) {
  const admin = createAdminClient();

  const { error } = await admin
    .from("billing_transactions")
    .update({ status })
    .eq("provider", "stripe")
    .eq("provider_checkout_id", sessionId)
    .in("status", ["created", "pending"]);

  if (error) {
    throw new Error(error.message);
  }
}
