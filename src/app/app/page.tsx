import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

type WeddingRow = {
  id: string;
  title: string | null;
  partner_one_name: string | null;
  partner_two_name: string | null;
  event_date: string | null;
  city: string | null;
  venue_name: string | null;
  status: string;
};

function getWeddingName(wedding: WeddingRow) {
  const explicitTitle = wedding.title?.trim();

  if (explicitTitle) {
    return explicitTitle;
  }

  const generatedTitle = [
    wedding.partner_one_name?.trim(),
    wedding.partner_two_name?.trim(),
  ]
    .filter(Boolean)
    .join(" & ");

  return generatedTitle || "Nunta mea";
}

function DataErrorCard() {
  return (
    <div className="rounded-[32px] border border-[#d9d2c8] bg-white p-6 sm:p-8 md:p-12">
      <p className="mb-3 text-xs font-semibold uppercase tracking-[0.22em] text-[#a78951]">
        Nunțile mele
      </p>

      <h1 className="font-serif text-4xl leading-tight text-[#171714] sm:text-5xl">
        Nu am putut încărca nunțile.
      </h1>

      <p className="mt-5 max-w-xl text-base leading-7 text-[#77736d] sm:text-lg">
        A apărut o problemă temporară la încărcarea datelor. Reîncearcă pagina.
      </p>

      <Link
        href="/app"
        className="mt-8 inline-flex h-12 items-center justify-center rounded-xl bg-[#171714] px-6 font-semibold text-white transition hover:bg-black"
      >
        Reîncearcă
      </Link>
    </div>
  );
}

export default async function AppPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  /*
   * 1. Găsim conturile la care are acces utilizatorul.
   */
  const { data: memberships, error: membershipsError } = await supabase
    .from("account_members")
    .select("account_id")
    .eq("user_id", user.id);

  if (membershipsError) {
    console.error("VELORA /app memberships error:", membershipsError);
  }

  const accountIds = memberships?.map((item) => item.account_id) ?? [];

  /*
   * 2. Încărcăm nunțile reale.
   */
  let weddingRows: WeddingRow[] = [];
  let weddingsLoadFailed = Boolean(membershipsError);

  if (!weddingsLoadFailed && accountIds.length > 0) {
    const { data: weddings, error: weddingsError } = await supabase
      .from("weddings")
      .select(
        "id,title,partner_one_name,partner_two_name,event_date,city,venue_name,status"
      )
      .in("account_id", accountIds)
      .order("created_at", { ascending: false });

    if (weddingsError) {
      console.error("VELORA /app weddings error:", weddingsError);
      weddingsLoadFailed = true;
    } else {
      weddingRows = (weddings ?? []) as WeddingRow[];
    }
  }

  /*
   * 3. Încărcăm statusul REAL al invitațiilor.
   *
   * published = LIVE
   * draft / fără invitație = DRAFT
   */
  const weddingIds = weddingRows.map((wedding) => wedding.id);

  const invitationStatusByWedding = new Map<
    string,
    "draft" | "published"
  >();

  if (!weddingsLoadFailed && weddingIds.length > 0) {
    const { data: invitations, error: invitationsError } = await supabase
      .from("invitations")
      .select("wedding_id,status")
      .in("wedding_id", weddingIds);

    if (invitationsError) {
      console.error("VELORA /app invitations error:", invitationsError);
      weddingsLoadFailed = true;
    } else {
      (invitations ?? []).forEach((invitation) => {
        invitationStatusByWedding.set(
          invitation.wedding_id,
          invitation.status === "published" ? "published" : "draft"
        );
      });
    }
  }

  return (
    <main className="min-h-screen bg-[#f4f1eb] px-4 py-8 sm:px-6 sm:py-12">
      <div className="mx-auto max-w-5xl">
        {/* HEADER */}
        <div className="mb-10 flex items-start justify-between gap-6 sm:mb-16 sm:items-center">
          <div className="shrink-0 font-serif text-3xl text-[#171714] sm:text-4xl">
            VELORA
            <span className="text-[#b89a5c]">.</span>
          </div>

          <div className="min-w-0 max-w-[55%] break-all text-right text-xs text-[#77736d] sm:max-w-none sm:text-sm">
            {user.email}
          </div>
        </div>

        {weddingsLoadFailed ? (
          <DataErrorCard />
        ) : (
          /* CARD PRINCIPAL */
          <div className="rounded-[28px] border border-[#d9d2c8] bg-white p-6 sm:rounded-[32px] sm:p-8 md:p-12">
            {weddingRows.length > 0 ? (
              <>
                {/* HEADER NUNȚILE MELE */}
                <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
                  <div className="min-w-0">
                    <p className="mb-3 text-xs font-semibold uppercase tracking-[0.22em] text-[#a78951]">
                      Nunțile mele
                    </p>

                    <h1 className="font-serif text-4xl leading-tight text-[#171714] sm:text-5xl">
                      Bine ai revenit.
                    </h1>
                  </div>

                  <Link
                    href="/app/weddings/new"
                    className="flex h-12 shrink-0 items-center justify-center rounded-xl bg-[#171714] px-6 font-semibold text-white transition hover:bg-black"
                  >
                    + Creează nuntă
                  </Link>
                </div>

                {/* LISTĂ NUNȚI */}
                <div className="mt-10 space-y-4">
                  {weddingRows.map((wedding) => {
                    const invitationStatus =
                      invitationStatusByWedding.get(wedding.id) ?? "draft";

                    const isLive = invitationStatus === "published";

                    return (
                      <Link
                        key={wedding.id}
                        href={`/app/weddings/${wedding.id}`}
                        className="block rounded-2xl border border-[#ded7cc] bg-[#f8f6f1] p-5 transition hover:border-[#bca77d] hover:bg-[#f5f1e9] sm:p-6"
                      >
                        {/* STATUS REAL INVITAȚIE */}
                        <div className="flex items-center gap-2">
                          {isLive && (
                            <span className="h-2 w-2 rounded-full bg-[#69b98a]" />
                          )}

                          <p
                            className={`text-xs font-semibold uppercase tracking-[0.18em] ${
                              isLive ? "text-[#4e8c68]" : "text-[#a78951]"
                            }`}
                          >
                            {isLive ? "LIVE" : "DRAFT"}
                          </p>
                        </div>

                        {/* NUME */}
                        <h2 className="mt-2 break-words font-serif text-2xl leading-tight text-[#171714] sm:text-3xl">
                          {getWeddingName(wedding)}
                        </h2>

                        {/* DATA + ORAȘ */}
                        <p className="mt-2 break-words text-[#77736d]">
                          {wedding.event_date ?? "Dată necompletată"}
                          {wedding.city ? ` · ${wedding.city}` : ""}
                        </p>

                        {/* LOCAȚIE */}
                        {wedding.venue_name && (
                          <p className="mt-1 break-words text-sm text-[#99938a]">
                            {wedding.venue_name}
                          </p>
                        )}

                        <p className="mt-5 text-sm font-semibold text-[#171714]">
                          Deschide Dashboard →
                        </p>
                      </Link>
                    );
                  })}
                </div>
              </>
            ) : (
              <>
                {/* EMPTY STATE */}
                <p className="mb-3 text-xs font-semibold uppercase tracking-[0.22em] text-[#a78951]">
                  Începe cu primul pas
                </p>

                <h1 className="font-serif text-4xl leading-tight text-[#171714] sm:text-5xl">
                  Creează prima ta nuntă.
                </h1>

                <p className="mt-5 max-w-xl text-base leading-7 text-[#77736d] sm:text-lg">
                  De aici începe experiența VELORA. Detaliile vor fi salvate în
                  contul tău și vor fi folosite în toate modulele.
                </p>

                <Link
                  href="/app/weddings/new"
                  className="mt-9 inline-flex h-14 w-full items-center justify-center rounded-2xl bg-[#171714] px-8 font-semibold text-white transition hover:bg-black sm:w-auto"
                >
                  + Creează prima nuntă
                </Link>
              </>
            )}
          </div>
        )}
      </div>
    </main>
  );
}
