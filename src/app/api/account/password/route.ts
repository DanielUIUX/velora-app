import { NextResponse } from "next/server";

import { createClient } from "@/lib/supabase/server";

type PasswordPayload = {
  currentPassword?: unknown;
  newPassword?: unknown;
};

export async function POST(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user?.email) {
    return NextResponse.json(
      { ok: false, error: "Contul curent nu folosește autentificare cu email și parolă." },
      { status: 400 }
    );
  }

  let body: PasswordPayload;
  try {
    body = (await request.json()) as PasswordPayload;
  } catch {
    return NextResponse.json(
      { ok: false, error: "Datele trimise nu sunt valide." },
      { status: 400 }
    );
  }

  const currentPassword =
    typeof body.currentPassword === "string" ? body.currentPassword : "";
  const newPassword =
    typeof body.newPassword === "string" ? body.newPassword : "";

  if (!currentPassword) {
    return NextResponse.json(
      { ok: false, error: "Introdu parola curentă." },
      { status: 400 }
    );
  }

  if (newPassword.length < 8) {
    return NextResponse.json(
      { ok: false, error: "Parola nouă trebuie să aibă minimum 8 caractere." },
      { status: 400 }
    );
  }

  const { error: verifyError } = await supabase.auth.signInWithPassword({
    email: user.email,
    password: currentPassword,
  });

  if (verifyError) {
    return NextResponse.json(
      { ok: false, error: "Parola curentă nu este corectă." },
      { status: 400 }
    );
  }

  const { error: updateError } = await supabase.auth.updateUser({
    password: newPassword,
  });

  if (updateError) {
    return NextResponse.json(
      { ok: false, error: updateError.message },
      { status: 400 }
    );
  }

  return NextResponse.json({ ok: true });
}
