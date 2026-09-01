import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import NewWeddingForm from "./NewWeddingForm";

type MembershipRow = {
  account_id: string;
  role: "owner" | "admin" | "editor" | "viewer";
};

type AccountRow = {
  id: string;
  type: "personal" | "studio";
};

export default async function NewWeddingPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  /*
   * Folosim toate membership-urile pentru a decide dacă este într-adevăr
   * PRIMA nuntă a utilizatorului.
   */
  const { data: membershipsData, error: membershipsError } = await supabase
    .from("account_members")
    .select("account_id,role")
    .eq("user_id", user.id);

  if (membershipsError) {
    console.error(
      "VELORA new wedding memberships error:",
      membershipsError
    );
  }

  const memberships = (membershipsData ?? []) as MembershipRow[];
  const accountIds = memberships.map((membership) => membership.account_id);

  let isFirstWedding: boolean | null = null;

  if (!membershipsError && accountIds.length > 0) {
    const { count, error: countError } = await supabase
      .from("weddings")
      .select("id", { count: "exact", head: true })
      .in("account_id", accountIds);

    if (countError) {
      console.error("VELORA new wedding count error:", countError);
    } else {
      isFirstWedding = (count ?? 0) === 0;
    }
  } else if (!membershipsError && accountIds.length === 0) {
    isFirstWedding = true;
  }

  /*
   * Alegem un cont în care utilizatorul chiar poate crea nunți.
   * Preferăm contul PERSONAL, pentru ca VELORA Studio să rămână separat.
   */
  const editableMemberships = memberships.filter((membership) =>
    ["owner", "admin", "editor"].includes(membership.role)
  );

  const editableAccountIds = editableMemberships.map(
    (membership) => membership.account_id
  );

  let createAccountId: string | null = editableAccountIds[0] ?? null;

  if (editableAccountIds.length > 0) {
    const { data: accountsData, error: accountsError } = await supabase
      .from("accounts")
      .select("id,type")
      .in("id", editableAccountIds);

    if (accountsError) {
      console.error("VELORA new wedding accounts error:", accountsError);
    } else {
      const accounts = (accountsData ?? []) as AccountRow[];
      const personalAccount = accounts.find(
        (account) => account.type === "personal"
      );

      createAccountId = personalAccount?.id ?? createAccountId;
    }
  }

  const accountResolutionError = membershipsError
    ? "Nu am putut verifica spațiul VELORA. Reîncarcă pagina și încearcă din nou."
    : !createAccountId
      ? "Contul tău nu are permisiunea necesară pentru a crea o nuntă."
      : null;

  return (
    <NewWeddingForm
      accountId={createAccountId}
      isFirstWedding={isFirstWedding}
      accountResolutionError={accountResolutionError}
    />
  );
}
