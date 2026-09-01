import { NextResponse } from "next/server";

import {
  finalizePaidStripeSession,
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

  const { data: wedding } = await supabase
    .from("weddings")
    .select("id")
    .eq("id", weddingId)
    .maybeSingle();

  if (!wedding) {
    return NextResponse.json(
      { ok: false, error: "Nunta nu a fost găsită sau nu ai acces la ea." },
      { status: 404 }
    );
  }

  let sessionId = "";

  try {
    const body = (await request.json()) as { sessionId?: unknown };
    sessionId = typeof body.sessionId === "string" ? body.sessionId.trim() : "";
  } catch {
    // handled below
  }

  if (!sessionId) {
    return NextResponse.json(
      { ok: false, error: "Lipsește sesiunea Stripe." },
      { status: 400 }
    );
  }

  try {
    const session = await retrieveStripeCheckoutSession(sessionId);

    if (session.metadata?.wedding_id !== weddingId) {
      return NextResponse.json(
        { ok: false, error: "Sesiunea Stripe nu aparține acestei nunți." },
        { status: 403 }
      );
    }

    if (session.payment_status !== "paid") {
      return NextResponse.json(
        {
          ok: true,
          paid: false,
          activated: false,
          status: session.payment_status,
        },
        {
          headers: {
            "Cache-Control": "no-store, max-age=0",
          },
        }
      );
    }

    const result = await finalizePaidStripeSession(
      session,
      `success_return:${session.id}`
    );

    return NextResponse.json(
      {
        ok: true,
        paid: true,
        activated: result.activated,
        licenseChanged: result.licenseChanged ?? false,
        alreadyPaid: result.alreadyPaid ?? false,
        activePlan: result.activePlan || null,
        targetPlan: result.targetPlan || session.metadata?.target_plan || null,
      },
      {
        headers: {
          "Cache-Control": "no-store, max-age=0",
        },
      }
    );
  } catch (error) {
    console.error("VELORA Stripe confirmation error:", error);
    return NextResponse.json(
      {
        ok: false,
        error:
          error instanceof Error
            ? error.message
            : "Plata Stripe nu a putut fi verificată.",
      },
      { status: 500 }
    );
  }
}
