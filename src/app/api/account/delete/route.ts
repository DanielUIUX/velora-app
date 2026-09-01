import { NextResponse } from "next/server";

import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";

type DeletePayload = {
  email?: unknown;
};

export async function POST(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user?.email) {
    return NextResponse.json(
      { ok: false, error: "Trebuie să fii autentificat." },
      { status: 401 }
    );
  }

  let body: DeletePayload;
  try {
    body = (await request.json()) as DeletePayload;
  } catch {
    return NextResponse.json(
      { ok: false, error: "Datele trimise nu sunt valide." },
      { status: 400 }
    );
  }

  const confirmation =
    typeof body.email === "string" ? body.email.trim().toLowerCase() : "";

  if (!confirmation || confirmation !== user.email.toLowerCase()) {
    return NextResponse.json(
      { ok: false, error: "Emailul de confirmare nu corespunde contului." },
      { status: 400 }
    );
  }

  let admin;
  try {
    admin = createAdminClient();
  } catch (error) {
    return NextResponse.json(
      {
        ok: false,
        error:
          error instanceof Error
            ? `${error.message} Închiderea definitivă a contului se activează la configurarea serverului de producție.`
            : "Cheia server-side Supabase nu este configurată.",
      },
      { status: 503 }
    );
  }

  // IMPORTANT: created_by este istoric, nu autoritate. Un utilizator poate
  // crea un workspace și ulterior îi poate transfera ownership-ul. Deoarece
  // clientul admin ocolește RLS, ștergerea trebuie să pornească exclusiv de la
  // membership-ul curent cu rol owner.
  const { data: ownerMemberships, error: ownerMembershipsError } = await admin
    .from("account_members")
    .select("account_id")
    .eq("user_id", user.id)
    .eq("role", "owner");

  if (ownerMembershipsError) {
    return NextResponse.json(
      { ok: false, error: ownerMembershipsError.message },
      { status: 500 }
    );
  }

  const ownedIds = [
    ...new Set((ownerMemberships || []).map((membership) => membership.account_id)),
  ];

  const ownedAccountsResult = ownedIds.length
    ? await admin
        .from("accounts")
        .select("id, type, name")
        .in("id", ownedIds)
    : { data: [], error: null };

  if (ownedAccountsResult.error) {
    return NextResponse.json(
      { ok: false, error: ownedAccountsResult.error.message },
      { status: 500 }
    );
  }

  const ownedAccounts = ownedAccountsResult.data || [];

  // Shared/Studio workspaces must be transferred first. We never delete them silently.
  for (const account of ownedAccounts || []) {
    const { count, error: memberCountError } = await admin
      .from("account_members")
      .select("*", { count: "exact", head: true })
      .eq("account_id", account.id);

    if (memberCountError) {
      return NextResponse.json(
        { ok: false, error: memberCountError.message },
        { status: 500 }
      );
    }

    if (account.type === "studio" || (count || 0) > 1) {
      return NextResponse.json(
        {
          ok: false,
          error:
            "Contul deține un workspace Studio sau partajat. Transferă proprietatea acelui workspace înainte de închiderea contului.",
        },
        { status: 409 }
      );
    }
  }

  // auth.users cannot be deleted while a wedding in a surviving shared account
  // still references this user in weddings.created_by.
  const { data: createdWeddings, error: createdWeddingsError } = await admin
    .from("weddings")
    .select("id, account_id")
    .eq("created_by", user.id);

  if (createdWeddingsError) {
    return NextResponse.json(
      { ok: false, error: createdWeddingsError.message },
      { status: 500 }
    );
  }

  const hasExternalCreatedWedding = (createdWeddings || []).some(
    (wedding) => !ownedIds.includes(wedding.account_id)
  );

  if (hasExternalCreatedWedding) {
    return NextResponse.json(
      {
        ok: false,
        error:
          "Ai creat o nuntă într-un workspace partajat. Transferă sau șterge acea nuntă înainte de închiderea contului.",
      },
      { status: 409 }
    );
  }

  for (const accountId of ownedIds) {
    const { error: deleteAccountError } = await admin
      .from("accounts")
      .delete()
      .eq("id", accountId);

    if (deleteAccountError) {
      return NextResponse.json(
        { ok: false, error: deleteAccountError.message },
        { status: 500 }
      );
    }
  }

  const { error: deleteUserError } = await admin.auth.admin.deleteUser(user.id);

  if (deleteUserError) {
    return NextResponse.json(
      { ok: false, error: deleteUserError.message },
      { status: 500 }
    );
  }

  return NextResponse.json({ ok: true });
}
