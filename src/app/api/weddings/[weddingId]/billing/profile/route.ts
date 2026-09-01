import { NextResponse } from "next/server";

import { createClient } from "@/lib/supabase/server";

type RouteContext = {
  params: Promise<{
    weddingId: string;
  }>;
};

type BillingProfilePayload = {
  billingName?: unknown;
  taxId?: unknown;
  country?: unknown;
  address?: unknown;
  city?: unknown;
  postalCode?: unknown;
  billingEmail?: unknown;
};

function cleanText(value: unknown, maxLength: number) {
  return typeof value === "string" ? value.trim().slice(0, maxLength) : "";
}

export async function PATCH(request: Request, { params }: RouteContext) {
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

  const { data: wedding, error: weddingError } = await supabase
    .from("weddings")
    .select("id, account_id")
    .eq("id", weddingId)
    .maybeSingle();

  if (weddingError) {
    return NextResponse.json(
      { ok: false, error: weddingError.message },
      { status: 500 }
    );
  }

  if (!wedding) {
    return NextResponse.json(
      { ok: false, error: "Nunta nu a fost găsită sau nu ai acces la ea." },
      { status: 404 }
    );
  }

  let payload: BillingProfilePayload;

  try {
    payload = (await request.json()) as BillingProfilePayload;
  } catch {
    return NextResponse.json(
      { ok: false, error: "Datele trimise nu sunt valide." },
      { status: 400 }
    );
  }

  const billingName = cleanText(payload.billingName, 180);
  const country = cleanText(payload.country, 120);
  const billingEmail = cleanText(payload.billingEmail, 254);

  if (!billingName) {
    return NextResponse.json(
      { ok: false, error: "Completează numele sau denumirea de facturare." },
      { status: 400 }
    );
  }

  if (!country) {
    return NextResponse.json(
      { ok: false, error: "Completează țara." },
      { status: 400 }
    );
  }

  if (billingEmail && !/^\S+@\S+\.\S+$/.test(billingEmail)) {
    return NextResponse.json(
      { ok: false, error: "Adresa de e-mail pentru facturare nu este validă." },
      { status: 400 }
    );
  }

  const row = {
    account_id: wedding.account_id,
    billing_name: billingName,
    tax_id: cleanText(payload.taxId, 80) || null,
    country,
    address: cleanText(payload.address, 260) || null,
    city: cleanText(payload.city, 140) || null,
    postal_code: cleanText(payload.postalCode, 40) || null,
    billing_email: billingEmail || null,
  };

  const { data, error } = await supabase
    .from("account_billing_profiles")
    .upsert(row, {
      onConflict: "account_id",
    })
    .select(
      "billing_name, tax_id, country, address, city, postal_code, billing_email"
    )
    .single();

  if (error) {
    const forbidden = error.code === "42501";

    return NextResponse.json(
      {
        ok: false,
        error: forbidden
          ? "Nu ai permisiunea necesară pentru a modifica datele de facturare."
          : error.message,
      },
      { status: forbidden ? 403 : 500 }
    );
  }

  return NextResponse.json({
    ok: true,
    profile: {
      billingName: data.billing_name || "",
      taxId: data.tax_id || "",
      country: data.country || "",
      address: data.address || "",
      city: data.city || "",
      postalCode: data.postal_code || "",
      billingEmail: data.billing_email || "",
    },
  });
}
