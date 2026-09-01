import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json(
    {
      ok: true,
      vercelEnv: process.env.VERCEL_ENV ?? null,
      stripeSecretKeyPresent: Boolean(process.env.STRIPE_SECRET_KEY?.trim()),
      stripeWebhookSecretPresent: Boolean(process.env.STRIPE_WEBHOOK_SECRET?.trim()),
      appUrlPresent: Boolean(process.env.NEXT_PUBLIC_APP_URL?.trim()),
      supabaseSecretKeyPresent: Boolean(process.env.SUPABASE_SECRET_KEY?.trim()),
      supabaseServiceRoleKeyPresent: Boolean(
        process.env.SUPABASE_SERVICE_ROLE_KEY?.trim()
      ),
    },
    {
      headers: {
        "Cache-Control": "no-store, max-age=0",
      },
    }
  );
}
