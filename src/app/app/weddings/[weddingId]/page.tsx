import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import PublicInvitationActions from "@/components/weddings/PublicInvitationActions";

type WeddingDashboardProps = {
  params: Promise<{
    weddingId: string;
  }>;
};

type SetupMilestoneKey =
  | "wedding_details"
  | "invitation_created"
  | "invitation_published"
  | "guests_added"
  | "seating_configured"
  | "qr_seating_activated";

type MilestoneRow = {
  milestone_key: SetupMilestoneKey;
  completed_at: string;
};

type SetupStep = {
  key: SetupMilestoneKey;
  title: string;
  short: string;
  description: string;
  cta: string;
  href: string;
  icon:
    | "calendar"
    | "pen"
    | "send"
    | "users"
    | "table"
    | "qr";
  minimumPlanRank?: number;
};

function formatDate(date: string | null) {
  if (!date) return "Data nu este completată";

  return new Intl.DateTimeFormat("ro-RO", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(`${date}T12:00:00`));
}

function formatActivityDate(date: string | null | undefined) {
  if (!date) return "";

  return new Intl.DateTimeFormat("ro-RO", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(date));
}

function formatTemplateName(templateKey: string | null | undefined) {
  if (!templateKey || templateKey === "basic") {
    return "VELORA Basic";
  }

  return templateKey
    .replace(/[-_]/g, " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function Icon({
  name,
  className = "h-5 w-5",
}: {
  name:
    | "calendar"
    | "pen"
    | "send"
    | "users"
    | "table"
    | "qr"
    | "heart"
    | "images"
    | "arrow"
    | "check";
  className?: string;
}) {
  const commonProps = {
    className,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.8,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true,
  };

  if (name === "calendar") {
    return (
      <svg {...commonProps}>
        <rect x="3" y="5" width="18" height="16" rx="2" />
        <path d="M16 3v4M8 3v4M3 10h18" />
        <path d="m9 15 2 2 4-4" />
      </svg>
    );
  }

  if (name === "pen") {
    return (
      <svg {...commonProps}>
        <path d="M12 19 19 12 22 15 15 22 12 23 12 19Z" />
        <path d="m18 13 1-8-4-3-7 7" />
        <path d="m2 2 7 7" />
        <circle cx="11" cy="11" r="2" />
      </svg>
    );
  }

  if (name === "send") {
    return (
      <svg {...commonProps}>
        <path d="m22 2-7 20-4-9-9-4Z" />
        <path d="M22 2 11 13" />
      </svg>
    );
  }

  if (name === "users") {
    return (
      <svg {...commonProps}>
        <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
        <circle cx="9" cy="7" r="4" />
        <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
        <path d="M16 3.13a4 4 0 0 1 0 7.75" />
      </svg>
    );
  }

  if (name === "table") {
    return (
      <svg {...commonProps}>
        <path d="M3 9h18" />
        <path d="M5 9v11M19 9v11" />
        <path d="M4 4h16a1 1 0 0 1 1 1v4H3V5a1 1 0 0 1 1-1Z" />
        <path d="M9 9v11M15 9v11" />
      </svg>
    );
  }

  if (name === "qr") {
    return (
      <svg {...commonProps}>
        <rect x="3" y="3" width="7" height="7" rx="1" />
        <rect x="14" y="3" width="7" height="7" rx="1" />
        <rect x="3" y="14" width="7" height="7" rx="1" />
        <path d="M14 14h3v3h-3zM18 18h3v3h-3zM18 14h3M14 18v3" />
      </svg>
    );
  }

  if (name === "heart") {
    return (
      <svg {...commonProps}>
        <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.6l-1-1a5.5 5.5 0 0 0-7.8 7.8l1 1L12 21l7.8-7.6 1-1a5.5 5.5 0 0 0 0-7.8Z" />
      </svg>
    );
  }

  if (name === "images") {
    return (
      <svg {...commonProps}>
        <rect x="3" y="3" width="18" height="18" rx="2" />
        <circle cx="8.5" cy="8.5" r="1.5" />
        <path d="m21 15-5-5L5 21" />
      </svg>
    );
  }

  if (name === "check") {
    return (
      <svg {...commonProps}>
        <path d="m5 12 4 4L19 6" />
      </svg>
    );
  }

  return (
    <svg {...commonProps}>
      <path d="M5 12h14" />
      <path d="m13 6 6 6-6 6" />
    </svg>
  );
}

function ModuleCard({
  href,
  icon,
  title,
  description,
  footer,
  lockedPlan,
}: {
  href: string;
  icon: "pen" | "users" | "table" | "qr" | "heart" | "images";
  title: string;
  description: string;
  footer: string;
  lockedPlan?: "PREMIUM" | "PRO";
}) {
  return (
    <Link
      href={href}
      className="group relative overflow-hidden rounded-[16px] border border-[#e8e1d7] bg-white p-4 transition duration-200 hover:-translate-y-[1px] hover:shadow-[0_10px_28px_rgba(30,24,18,0.07)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b99b67] focus-visible:ring-offset-2 sm:p-5"
    >
      {lockedPlan && (
        <span className="absolute right-3 top-3 rounded-full bg-[#171717] px-2.5 py-1 text-[10px] font-extrabold text-white">
          {lockedPlan}
        </span>
      )}

      <div className="mb-4 grid h-11 w-11 place-items-center rounded-[13px] bg-[#f4efe7] text-[#6f604b]">
        <Icon name={icon} className="h-[19px] w-[19px]" />
      </div>

      <h3 className="text-[17px] font-bold text-[#26221e]">{title}</h3>

      <p className="mt-2 text-[13px] leading-6 text-[#777068] md:min-h-[66px]">
        {description}
      </p>

      <div className="mt-4 flex items-center justify-between gap-3 border-t border-[#eee8df] pt-4">
        <span className="text-[12px] font-bold text-[#806640]">{footer}</span>

        <span className="inline-flex min-h-10 items-center rounded-[10px] border border-[#e4ddd3] bg-white px-3 text-[13px] font-bold text-[#282522] transition group-hover:bg-[#f8f5f0]">
          {lockedPlan ? "Vezi planul" : "Deschide"}
        </span>
      </div>
    </Link>
  );
}

export default async function WeddingDashboardPage({
  params,
}: WeddingDashboardProps) {
  const { weddingId } = await params;

  const supabase = await createClient();

  /*
   * 1. Utilizator autentificat
   */
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  /*
   * 2. Nunta
   */
  const { data: wedding, error: weddingError } = await supabase
    .from("weddings")
    .select(
      `
        id,
        title,
        partner_one_name,
        partner_two_name,
        event_date,
        event_time,
        city,
        venue_name,
        venue_address,
        status,
        slug
      `
    )
    .eq("id", weddingId)
    .single();

  if (weddingError || !wedding) {
    notFound();
  }

  /*
   * 3. Toate informațiile Overview-ului
   *
   * Sunt citite din Supabase real.
   */
  const [
    statsResult,
    invitationResult,
    planResult,
    qrSettingsResult,
    qrSearchResult,
    qrFoundResult,
    guestbookSettingsResult,
    galleryResult,
    milestonesResult,
    auditResult,
  ] = await Promise.all([
    supabase
      .from("wedding_stats")
      .select(
        `
          party_count,
          invited_capacity,
          confirmed_guests,
          pending_guests,
          declined_guests,
          seated_guests,
          table_count,
          guestbook_approved,
          gallery_published
        `
      )
      .eq("wedding_id", weddingId)
      .maybeSingle(),

    supabase
      .from("invitations")
      .select(
        `
          id,
          status,
          template_key,
          draft_version,
          published_version,
          published_at,
          updated_at
        `
      )
      .eq("wedding_id", weddingId)
      .maybeSingle(),

    supabase.rpc("current_wedding_plan", {
      p_wedding_id: weddingId,
    }),

    supabase
      .from("qr_seating_settings")
      .select("status, activated_at")
      .eq("wedding_id", weddingId)
      .maybeSingle(),

    supabase
      .from("qr_seating_events")
      .select("*", {
        count: "exact",
        head: true,
      })
      .eq("wedding_id", weddingId)
      .eq("event_type", "search"),

    supabase
      .from("qr_seating_events")
      .select("*", {
        count: "exact",
        head: true,
      })
      .eq("wedding_id", weddingId)
      .eq("event_type", "found"),

    supabase
      .from("guestbook_settings")
      .select(
        `
          is_enabled,
          moderation_enabled,
          availability
        `
      )
      .eq("wedding_id", weddingId)
      .maybeSingle(),

    supabase
      .from("galleries")
      .select(
        `
          id,
          is_public,
          allow_guest_uploads
        `
      )
      .eq("wedding_id", weddingId)
      .maybeSingle(),

    supabase
      .from("wedding_milestones")
      .select(
        `
          milestone_key,
          completed_at
        `
      )
      .eq("wedding_id", weddingId)
      .order("completed_at", {
        ascending: false,
      }),

    supabase
      .from("audit_events")
      .select(
        `
          id,
          event_key,
          payload,
          created_at
        `
      )
      .eq("wedding_id", weddingId)
      .order("created_at", {
        ascending: false,
      })
      .limit(5),
  ]);

  const stats = statsResult.data;
  const invitation = invitationResult.data;
  const qrSettings = qrSettingsResult.data;
  const guestbookSettings = guestbookSettingsResult.data;
  const gallery = galleryResult.data;

  /*
   * 4. Date principale
   */
  const generatedCoupleName = [
    wedding.partner_one_name,
    wedding.partner_two_name,
  ]
    .filter(Boolean)
    .join(" & ");

  const coupleName =
    wedding.title?.trim() ||
    generatedCoupleName ||
    "Nunta mea";

  const planLower = String(planResult.data || "free").toLowerCase();
  const plan = planLower.toUpperCase();

  const planRanks: Record<string, number> = {
    free: 0,
    premium: 1,
    pro: 2,
  };

  const planRank = planRanks[planLower] ?? 0;

  const canPublish = planRank >= 1;
  const canUseSeating = planRank >= 1;
  const canUseGuestbook = planRank >= 1;
  const canUseQr = planRank >= 2;

  /*
   * 5. Statistici reale
   */
  const partyCount = stats?.party_count ?? 0;
  const invitedCapacity = stats?.invited_capacity ?? 0;
  const confirmedGuests = stats?.confirmed_guests ?? 0;
  const pendingGuests = stats?.pending_guests ?? 0;
  const declinedGuests = stats?.declined_guests ?? 0;
  const seatedGuests = stats?.seated_guests ?? 0;
  const tableCount = stats?.table_count ?? 0;
  const guestbookApproved = stats?.guestbook_approved ?? 0;
  const galleryPublished = stats?.gallery_published ?? 0;

  const respondedGuests = confirmedGuests + declinedGuests;

  const responseRate =
    invitedCapacity > 0
      ? Math.min(
          100,
          Math.round((respondedGuests / invitedCapacity) * 100)
        )
      : 0;

  const unseatedGuests = Math.max(
    confirmedGuests - seatedGuests,
    0
  );

  const qrSearchCount = qrSearchResult.count ?? 0;
  const qrFoundCount = qrFoundResult.count ?? 0;

  const invitationPublished =
    invitation?.status === "published";

  const qrActive =
    qrSettings?.status === "active";

  /*
   * 6. Milestones V54
   *
   * wedding_milestones este "one way".
   * Odată completat, un pas nu va fi șters.
   *
   * Pentru moment Overview-ul funcționează și ca safety-net:
   * dacă vede că o condiție reală este îndeplinită, salvează
   * milestone-ul dacă nu exista deja.
   *
   * Când construim fiecare modul, îl vom salva și direct
   * în momentul acțiunii respective.
   */
  let milestoneRows = (milestonesResult.data ?? []) as MilestoneRow[];

  const storedMilestones = new Set<SetupMilestoneKey>(
    milestoneRows.map((row) => row.milestone_key)
  );

  const weddingDetailsComplete =
    Boolean(wedding.partner_one_name?.trim()) &&
    Boolean(wedding.partner_two_name?.trim()) &&
    Boolean(wedding.event_date) &&
    Boolean(wedding.city?.trim());

  const liveMilestones: Record<SetupMilestoneKey, boolean> = {
    wedding_details: weddingDetailsComplete,
    invitation_created: Boolean(invitation),
    invitation_published: invitationPublished,
    guests_added: partyCount > 0 || invitedCapacity > 0,
    seating_configured: tableCount > 0,
    qr_seating_activated: qrActive,
  };

  const missingMilestones = (
    Object.entries(liveMilestones) as [
      SetupMilestoneKey,
      boolean,
    ][]
  )
    .filter(
      ([key, completed]) =>
        completed && !storedMilestones.has(key)
    )
    .map(([key]) => ({
      wedding_id: weddingId,
      milestone_key: key,
      completed_by: user.id,
    }));

  if (missingMilestones.length > 0) {
    const {
      data: insertedMilestones,
      error: milestoneInsertError,
    } = await supabase
      .from("wedding_milestones")
      .insert(missingMilestones)
      .select("milestone_key, completed_at");

    if (insertedMilestones) {
      milestoneRows = [
        ...milestoneRows,
        ...(insertedMilestones as MilestoneRow[]),
      ];
    }

    if (
      milestoneInsertError &&
      milestoneInsertError.code !== "23505"
    ) {
      console.error(
        "VELORA milestone sync error:",
        milestoneInsertError
      );
    }
  }

  /*
   * UI-ul consideră pasul complet dacă:
   * - există deja în wedding_milestones
   * SAU
   * - condiția reală tocmai a devenit adevărată.
   */
  const completedMilestones = new Set<SetupMilestoneKey>(
    milestoneRows.map((row) => row.milestone_key)
  );

  (
    Object.entries(liveMilestones) as [
      SetupMilestoneKey,
      boolean,
    ][]
  ).forEach(([key, completed]) => {
    if (completed) {
      completedMilestones.add(key);
    }
  });

  /*
   * 7. Pașii ghidați V54
   */
  const weddingBase = `/app/weddings/${weddingId}`;

  const allSetupSteps: SetupStep[] = [
    {
      key: "wedding_details",
      title: "Detalii nuntă",
      short: "Mirii, data și orașul",
      description:
        "Completează informațiile de bază ale nunții.",
      cta: "Verifică detaliile",
      href: `${weddingBase}/settings`,
      icon: "calendar",
    },
    {
      key: "invitation_created",
      title: "Creează invitația",
      short: "Design și conținut",
      description:
        "Deschide Invitation Builder și pregătește invitația nunții.",
      cta: "Deschide Builder",
      href: `${weddingBase}/invitation`,
      icon: "pen",
    },
    {
      key: "invitation_published",
      title: "Publică invitația",
      short: "Activează linkul live",
      description:
        "Când invitația este gata, public-o pentru invitați.",
      cta: "Publică invitația",
      href: `${weddingBase}/invitation`,
      icon: "send",
    },
    {
      key: "guests_added",
      title: "Adaugă invitații",
      short: "Lista & RSVP",
      description:
        "Adaugă primii destinatari și urmărește răspunsurile RSVP.",
      cta: "Adaugă invitați",
      href: `${weddingBase}/guests`,
      icon: "users",
    },
    {
      key: "seating_configured",
      title: "Configurează mesele",
      short: "Planul sălii",
      description:
        "Creează mesele și așază invitații confirmați.",
      cta: "Planul Meselor",
      href: `${weddingBase}/seating`,
      icon: "table",
      minimumPlanRank: 1,
    },
    {
      key: "qr_seating_activated",
      title: "Activează QR Seating",
      short: "Find Your Seat",
      description:
        "Activează Find Your Seat după ce planul meselor este pregătit.",
      cta: "Configurează QR",
      href: `${weddingBase}/qr`,
      icon: "qr",
      minimumPlanRank: 2,
    },
  ];

  /*
   * Exact ca V54:
   * FREE      -> pașii de bază
   * PREMIUM   -> + seating
   * PRO       -> + QR
   */
  const visibleSetupSteps = allSetupSteps.filter(
    (step) =>
      step.minimumPlanRank === undefined ||
      planRank >= step.minimumPlanRank
  );

  const completedVisibleSteps = visibleSetupSteps.filter(
    (step) => completedMilestones.has(step.key)
  ).length;

  const firstIncompleteIndex =
    visibleSetupSteps.findIndex(
      (step) => !completedMilestones.has(step.key)
    );

  const setupComplete =
    firstIncompleteIndex === -1;

  const currentSetupStep = setupComplete
    ? null
    : visibleSetupSteps[firstIncompleteIndex];

  const setupProgress =
    visibleSetupSteps.length > 0
      ? Math.round(
          (completedVisibleSteps /
            visibleSetupSteps.length) *
            100
        )
      : 0;

  /*
   * Dacă FREE ajunge la "Publică invitația",
   * îl trimitem către Billing deoarece schema reală
   * spune că publicarea începe de la PREMIUM.
   */
  const publicationStepLocked =
    currentSetupStep?.key === "invitation_published" &&
    !canPublish;

  const nextStepHref = publicationStepLocked
    ? `${weddingBase}/billing`
    : currentSetupStep?.href ?? weddingBase;

  const nextStepCta = publicationStepLocked
    ? "Vezi PREMIUM"
    : currentSetupStep?.cta ?? "";

  const nextStepDescription = publicationStepLocked
    ? "Publicarea invitației este disponibilă începând cu planul PREMIUM."
    : currentSetupStep?.description ?? "";

  /*
   * 8. Statusuri module
   */
  const builderStatus = invitationPublished
    ? `LIVE · v${invitation?.published_version ?? invitation?.draft_version ?? 1}`
    : invitation
      ? `Draft v${invitation.draft_version ?? 1}`
      : "Neconfigurat";

  const guestsStatus =
    invitedCapacity > 0
      ? `${invitedCapacity} ${
          invitedCapacity === 1 ? "invitat" : "invitați"
        }`
      : "0 invitați";

  const seatingStatus = !canUseSeating
    ? "Necesită PREMIUM"
    : tableCount > 0
      ? `${tableCount} ${
          tableCount === 1 ? "masă" : "mese"
        } · ${seatedGuests} așezați`
      : "Neconfigurat";

  const guestbookStatus = !canUseGuestbook
    ? "Necesită PREMIUM"
    : guestbookSettings
      ? guestbookSettings.is_enabled
        ? `${guestbookApproved} mesaje aprobate`
        : "Guestbook oprit"
      : "Neconfigurat";

  const qrStatus = !canUseQr
    ? "Necesită PRO"
    : qrActive
      ? "Activ"
      : qrSettings
        ? "Draft"
        : "Neconfigurat";

  const galleryStatus =
    galleryPublished > 0
      ? `${galleryPublished} fotografii publicate`
      : "0 fotografii";

  /*
   * 9. Activitate recentă
   *
   * Folosim atât audit_events cât și milestone-urile reale.
   */
  const milestoneActivityLabels: Record<
    SetupMilestoneKey,
    {
      title: string;
      description: string;
    }
  > = {
    wedding_details: {
      title: "Detaliile nunții sunt completate",
      description:
        "Mirii, data și orașul au fost configurate.",
    },
    invitation_created: {
      title: "Invitation Builder a fost început",
      description:
        "Invitația nunții a fost creată.",
    },
    invitation_published: {
      title: "Invitația a fost publicată",
      description:
        "Linkul public al invitației a fost activat.",
    },
    guests_added: {
      title: "Lista de invitați a fost începută",
      description:
        "Au fost adăugați primii invitați.",
    },
    seating_configured: {
      title: "Planul meselor a fost început",
      description:
        "Au fost create primele mese.",
    },
    qr_seating_activated: {
      title: "QR Seating a fost activat",
      description:
        "Find Your Seat este pregătit pentru invitați.",
    },
  };

  const milestoneActivities = milestoneRows.map((row) => {
    const info =
      milestoneActivityLabels[row.milestone_key];

    return {
      type: "milestone",
      title: info?.title ?? "Pas VELORA finalizat",
      description:
        info?.description ??
        "Configurarea nunții a progresat.",
      date: row.completed_at,
      badge: "Gata",
    };
  });

  const auditActivities = (auditResult.data ?? []).map(
    (event) => ({
      type: "audit",
      title: String(event.event_key || "Actualizare VELORA")
        .replace(/[_-]/g, " ")
        .replace(/\b\w/g, (letter) =>
          letter.toUpperCase()
        ),
      description: "A fost înregistrată o schimbare în nuntă.",
      date: event.created_at,
      badge: "Update",
    })
  );

  const recentActivities = [
    ...milestoneActivities,
    ...auditActivities,
  ]
    .sort(
      (a, b) =>
        new Date(b.date).getTime() -
        new Date(a.date).getTime()
    )
    .slice(0, 4);

  /*
   * Linkul public real folosește ruta implementată în PASUL 8C.5:
   * /invite/[slug]
   *
   * Păstrăm href-ul relativ, iar componenta client construiește automat
   * URL-ul complet (localhost, IP din rețea sau domeniul de producție)
   * atunci când utilizatorul apasă „Copiază linkul”.
   */
  const publicInvitationHref = wedding.slug
    ? `/invite/${wedding.slug}`
    : null;

  const publicLinkLabel = wedding.slug
    ? `/invite/${wedding.slug}`
    : "—";

  const publishedVersion =
    invitation?.published_version ??
    invitation?.draft_version ??
    null;

  const lastPublishedLabel = invitation?.published_at
    ? formatActivityDate(invitation.published_at)
    : "—";

  const eventLocation = wedding.venue_name
    ? wedding.city
      ? `${wedding.venue_name} · ${wedding.city}`
      : wedding.venue_name
    : wedding.city || "—";

  return (
    <section className="px-3.5 py-5 sm:px-5 sm:py-7 md:px-8 lg:px-10 lg:py-8 xl:px-12">
      <div className="mx-auto max-w-[1500px]">
        {/* =====================================================
            HERO V54
        ====================================================== */}
        <header className="mb-5">
          <div className="inline-flex max-w-full flex-wrap items-center rounded-full border border-[#eadcc6] bg-[#fbf7ef] px-3 py-2 text-[11px] font-extrabold leading-4 text-[#806640] sm:text-[12px]">
            {plan} activ · {formatDate(wedding.event_date)}
          </div>

          <p className="mt-4 text-[12px] font-black uppercase tracking-[0.12em] text-[#b99b67]">
            Overview nuntă
          </p>

          <h1 className="mt-2 break-words font-serif text-[40px] font-semibold leading-[0.98] tracking-[-0.03em] text-[#171717] sm:text-[44px] md:text-[52px]">
            {coupleName}
          </h1>

          <p className="mt-4 max-w-[760px] text-[16px] leading-7 text-[#766f67] md:text-[17px]">
            Invitația, RSVP-ul, invitații și organizarea
            nunții într-un singur loc.
          </p>
        </header>

        {/* =====================================================
            PORNIRE GHIDATĂ V54
            9N.2A1: după finalizare devine compactă + expandable
        ====================================================== */}
        {setupComplete ? (
          <section className="mb-5 overflow-hidden rounded-[20px] border border-[#d8e4da] bg-[#f7fbf7] shadow-[0_10px_28px_rgba(38,74,49,0.06)]">
            <details className="group">
              <summary className="grid cursor-pointer list-none grid-cols-[42px_minmax(0,1fr)_auto] items-center gap-3 px-4 py-3.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#7ea187] sm:px-5 sm:py-4 [&::-webkit-details-marker]:hidden">
                <span className="grid h-[42px] w-[42px] place-items-center rounded-[13px] bg-[#315d43] text-white">
                  <Icon name="check" className="h-5 w-5" />
                </span>

                <div className="min-w-0">
                  <span className="block text-[9px] font-black uppercase tracking-[0.14em] text-[#5e8068] sm:text-[10px]">
                    Pornire ghidată · completată
                  </span>

                  <b className="mt-0.5 block font-serif text-[20px] font-semibold leading-tight text-[#213126] sm:text-[23px]">
                    Configurarea de bază este gata
                  </b>

                  <span className="mt-1 block text-[11px] leading-4 text-[#728077] sm:text-[12px]">
                    {completedVisibleSteps}/{visibleSetupSteps.length} pași finalizați · apasă pentru a-i vedea
                  </span>
                </div>

                <span className="flex shrink-0 items-center gap-2 text-[10px] font-extrabold text-[#54715c] sm:text-[11px]">
                  <span className="hidden sm:inline">Vezi pașii</span>
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                    className="h-5 w-5 transition-transform duration-200 group-open:rotate-180"
                  >
                    <path d="m6 9 6 6 6-6" />
                  </svg>
                </span>
              </summary>

              <div className="border-t border-[#dce7de] bg-white/55 px-4 pb-4 pt-4 sm:px-5 sm:pb-5">
                <div className="mb-4 flex items-center justify-between gap-3">
                  <div>
                    <span className="block text-[9px] font-black uppercase tracking-[0.14em] text-[#8b7a61]">
                      Pași finalizați
                    </span>
                    <p className="mt-1 text-[11px] leading-5 text-[#837b72]">
                      Îi poți redeschide oricând pentru a verifica parcursul configurării.
                    </p>
                  </div>

                  <span className="shrink-0 rounded-full bg-[#e6f1e8] px-2.5 py-1.5 text-[9px] font-black text-[#4f785b]">
                    100%
                  </span>
                </div>

                <div className="grid gap-2.5 md:grid-cols-2 xl:grid-cols-3">
                  {visibleSetupSteps.map((step, index) => (
                    <div
                      key={step.key}
                      className="grid min-h-[68px] grid-cols-[34px_minmax(0,1fr)_auto] items-center gap-2.5 rounded-[14px] border border-[#d7e5da] bg-[#f6faf7] px-3 py-2.5"
                    >
                      <span className="grid h-[34px] w-[34px] place-items-center rounded-[10px] bg-[#dfeee3] text-[#4c775a]">
                        <Icon name="check" className="h-4 w-4" />
                      </span>

                      <div className="min-w-0">
                        <b className="block text-[12px] leading-tight text-[#2d3930] sm:text-[13px]">
                          {step.title}
                        </b>
                        <span className="mt-1 block text-[10px] text-[#819087] sm:text-[11px]">
                          {step.short}
                        </span>
                      </div>

                      <span className="text-[9px] font-black uppercase tracking-[0.07em] text-[#5d8969]">
                        Gata
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </details>
          </section>
        ) : (
          <section className="mb-5 rounded-[24px] border border-[#ddd4c8] bg-gradient-to-br from-[#fffdf9] to-[#f7f1e7] p-5 shadow-[0_18px_42px_rgba(38,30,21,0.07)] md:p-[22px]">
            <div className="flex flex-col items-start gap-4 sm:flex-row sm:justify-between sm:gap-5">
              <div>
                <span className="block text-[11px] font-black uppercase tracking-[0.16em] text-[#9b7d4e]">
                  Pornire ghidată
                </span>

                <h2 className="mt-2 font-serif text-[30px] font-semibold leading-none tracking-[-0.025em] text-[#171717] md:text-[34px]">
                  Pregătește nunta pas cu pas
                </h2>

                <p className="mt-3 max-w-[680px] text-[14px] leading-6 text-[#756e66]">
                  VELORA îți arată un singur pas important pe
                  rând. După ce îl termini, următorul devine
                  activ automat.
                </p>
              </div>

              <div className="min-w-[74px] shrink-0 self-start rounded-[16px] bg-[#171717] px-3 py-3 text-center text-white">
                <b className="block text-[19px]">
                  {completedVisibleSteps}/
                  {visibleSetupSteps.length}
                </b>

                <span className="mt-1 block text-[9px] font-extrabold uppercase tracking-[0.09em] text-[#cfc8bd]">
                  pași
                </span>
              </div>
            </div>

            {/* Progress bar */}
            <div className="my-[18px] h-[6px] overflow-hidden rounded-full bg-[#e9e2d8]">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#b99b67] to-[#7ea187] transition-all duration-300"
                style={{
                  width: `${setupProgress}%`,
                }}
              />
            </div>

            {/* Steps */}
            <div className="grid gap-2.5 md:grid-cols-2 xl:grid-cols-3">
              {visibleSetupSteps.map((step, index) => {
                const done = completedMilestones.has(step.key);

                const current =
                  !done && index === firstIncompleteIndex;


                const isLockedPublication =
                  current &&
                  step.key === "invitation_published" &&
                  !canPublish;

                return (
                  <div
                    key={step.key}
                    className={`grid min-h-[74px] grid-cols-[36px_minmax(0,1fr)_auto] items-center gap-2.5 rounded-[15px] border px-3 py-2.5 ${
                      done
                        ? "border-[#d7e5da] bg-[#f5faf6]"
                        : current
                          ? "border-[#cbb382] bg-[#fffaf0] shadow-[0_0_0_3px_rgba(185,155,103,0.09)]"
                          : "border-[#e2dbd1] bg-white/70 opacity-60"
                    }`}
                  >
                    <span
                      className={`grid h-9 w-9 place-items-center rounded-[11px] text-[12px] font-black ${
                        done
                          ? "bg-[#dfeee3] text-[#4c775a]"
                          : current
                            ? "bg-[#171717] text-white"
                            : "bg-[#f0ebe4] text-[#897d6d]"
                      }`}
                    >
                      {done ? (
                        <Icon
                          name="check"
                          className="h-4 w-4"
                        />
                      ) : (
                        index + 1
                      )}
                    </span>

                    <div className="min-w-0">
                      <b className="block text-[13px] leading-tight text-[#282522]">
                        {step.title}
                      </b>

                      <span className="mt-1 block text-[11px] text-[#8c8379]">
                        {step.short}
                      </span>
                    </div>

                    <span
                      className={`text-[9px] font-black uppercase tracking-[0.07em] ${
                        done
                          ? "text-[#5d8969]"
                          : current
                            ? "text-[#9b7440]"
                            : "text-[#9b9288]"
                      }`}
                    >
                      {done
                        ? "Gata"
                        : isLockedPublication
                          ? "Premium"
                          : current
                            ? "Acum"
                            : "Urmează"}
                    </span>
                  </div>
                );
              })}
            </div>

            {/* Următorul pas */}
            <div className="mt-3 grid gap-3 rounded-[17px] bg-[#171717] px-4 py-4 text-white md:grid-cols-[44px_minmax(0,1fr)_auto] md:items-center">
              <div className="grid h-11 w-11 place-items-center rounded-[13px] bg-[#292825] text-[#dec99e]">
                {currentSetupStep ? (
                  <Icon
                    name={currentSetupStep.icon}
                    className="h-[19px] w-[19px]"
                  />
                ) : (
                  <Icon name="arrow" />
                )}
              </div>

              <div>
                <span className="text-[10px] font-black uppercase tracking-[0.13em] text-[#c9ad75]">
                  Următorul pas
                </span>

                <b className="mt-1 block text-[15px]">
                  {currentSetupStep?.title}
                </b>

                <p className="mt-1 text-[12px] leading-5 text-[#c8c2b9]">
                  {nextStepDescription}
                </p>
              </div>

              <Link
                href={nextStepHref}
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-[12px] bg-white px-4 text-[13px] font-extrabold text-[#171717] transition hover:bg-[#f5f2ed] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#dec99e] focus-visible:ring-offset-2 focus-visible:ring-offset-[#171717]"
              >
                {nextStepCta}

                <Icon
                  name="arrow"
                  className="h-4 w-4"
                />
              </Link>
            </div>
          </section>
        )}

        {/* =====================================================
            STATS V54
        ====================================================== */}
        <section className="mb-4 grid grid-cols-2 gap-2.5 sm:gap-3 xl:grid-cols-4">
          <Link
            href={`${weddingBase}/guests`}
            className="relative min-h-[126px] min-w-0 overflow-hidden rounded-[15px] border border-[#e8e1d7] bg-white p-3.5 shadow-[0_4px_14px_rgba(0,0,0,0.025)] transition hover:-translate-y-[1px] hover:shadow-[0_9px_24px_rgba(30,24,18,0.06)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b99b67] focus-visible:ring-offset-2 sm:min-h-[132px] sm:p-5"
          >
            <span className="absolute right-3 top-3 max-w-[58%] truncate rounded-full bg-[#f1ede7] px-2 py-1 text-[9px] font-black text-[#766f66] sm:right-4 sm:top-4 sm:px-2.5 sm:py-1.5 sm:text-[10px]">
              {partyCount > 0
                ? `${partyCount} dest.`
                : "START"}
            </span>

            <b className="block text-[28px] font-bold leading-none text-[#171717] sm:text-[34px]">
              {invitedCapacity}
            </b>

            <span className="mt-4 block text-[13px] font-bold leading-4 text-[#5f5952] sm:text-[15px] sm:leading-normal">
              Invitați în listă
            </span>

            <small className="mt-1 block text-[10px] leading-4 text-[#8a837b] sm:text-[12px]">
              {invitedCapacity > 0
                ? `${pendingGuests} locuri în așteptare`
                : "Adaugă primul invitat"}
            </small>
          </Link>

          <Link
            href={`${weddingBase}/guests`}
            className="relative min-h-[126px] min-w-0 overflow-hidden rounded-[15px] border border-[#e8e1d7] bg-white p-3.5 shadow-[0_4px_14px_rgba(0,0,0,0.025)] transition hover:-translate-y-[1px] hover:shadow-[0_9px_24px_rgba(30,24,18,0.06)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b99b67] focus-visible:ring-offset-2 sm:min-h-[132px] sm:p-5"
          >
            <span className="absolute right-3 top-3 max-w-[58%] truncate rounded-full bg-[#f1ede7] px-2 py-1 text-[9px] font-black text-[#766f66] sm:right-4 sm:top-4 sm:px-2.5 sm:py-1.5 sm:text-[10px]">
              {responseRate}%
            </span>

            <b className="block text-[28px] font-bold leading-none text-[#171717] sm:text-[34px]">
              {confirmedGuests}
            </b>

            <span className="mt-4 block text-[13px] font-bold leading-4 text-[#5f5952] sm:text-[15px] sm:leading-normal">
              RSVP confirmați
            </span>

            <small className="mt-1 block text-[10px] leading-4 text-[#8a837b] sm:text-[12px]">
              {invitedCapacity > 0
                ? `${declinedGuests} nu participă`
                : "Niciun răspuns încă"}
            </small>
          </Link>

          <Link
            href={
              canUseSeating
                ? `${weddingBase}/seating`
                : `${weddingBase}/billing`
            }
            className="relative min-h-[126px] min-w-0 overflow-hidden rounded-[15px] border border-[#e8e1d7] bg-white p-3.5 shadow-[0_4px_14px_rgba(0,0,0,0.025)] transition hover:-translate-y-[1px] hover:shadow-[0_9px_24px_rgba(30,24,18,0.06)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b99b67] focus-visible:ring-offset-2 sm:min-h-[132px] sm:p-5"
          >
            <span className="absolute right-3 top-3 max-w-[58%] truncate rounded-full bg-[#f1ede7] px-2 py-1 text-[9px] font-black text-[#766f66] sm:right-4 sm:top-4 sm:px-2.5 sm:py-1.5 sm:text-[10px]">
              {canUseSeating
                ? tableCount
                : "PREMIUM"}
            </span>

            <b className="block text-[28px] font-bold leading-none text-[#171717] sm:text-[34px]">
              {seatedGuests} / {confirmedGuests}
            </b>

            <span className="mt-4 block text-[13px] font-bold leading-4 text-[#5f5952] sm:text-[15px] sm:leading-normal">
              Așezați la mese
            </span>

            <small className="mt-1 block text-[10px] leading-4 text-[#8a837b] sm:text-[12px]">
              {!canUseSeating
                ? "Disponibil în PREMIUM"
                : tableCount === 0
                  ? "Planul nu este configurat"
                  : unseatedGuests > 0
                    ? `${unseatedGuests} fără masă`
                    : "Toți confirmații sunt așezați"}
            </small>
          </Link>

          <Link
            href={
              canUseQr
                ? `${weddingBase}/qr`
                : `${weddingBase}/billing`
            }
            className="relative min-h-[126px] min-w-0 overflow-hidden rounded-[15px] border border-[#e8e1d7] bg-white p-3.5 shadow-[0_4px_14px_rgba(0,0,0,0.025)] transition hover:-translate-y-[1px] hover:shadow-[0_9px_24px_rgba(30,24,18,0.06)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b99b67] focus-visible:ring-offset-2 sm:min-h-[132px] sm:p-5"
          >
            <span className="absolute right-3 top-3 max-w-[58%] truncate rounded-full bg-[#f1ede7] px-2 py-1 text-[9px] font-black text-[#766f66] sm:right-4 sm:top-4 sm:px-2.5 sm:py-1.5 sm:text-[10px]">
              {!canUseQr
                ? "PRO"
                : qrActive
                  ? "LIVE"
                  : qrSettings
                    ? "DRAFT"
                    : "START"}
            </span>

            <b className="block text-[28px] font-bold leading-none text-[#171717] sm:text-[34px]">
              {qrSearchCount}
            </b>

            <span className="mt-4 block text-[13px] font-bold leading-4 text-[#5f5952] sm:text-[15px] sm:leading-normal">
              Căutări QR Seating
            </span>

            <small className="mt-1 block text-[10px] leading-4 text-[#8a837b] sm:text-[12px]">
              {!canUseQr
                ? "Find Your Seat necesită PRO"
                : qrSettings
                  ? `${qrFoundCount} rezultate găsite`
                  : "QR încă negenerat"}
            </small>
          </Link>
        </section>

        {/* =====================================================
            GRID V54
        ====================================================== */}
        <div className="grid gap-4 min-[1180px]:grid-cols-[minmax(0,1.25fr)_minmax(330px,0.75fr)]">
          {/* STÂNGA */}
          <div>
            <section className="rounded-[18px] border border-[#e8e1d7] bg-white p-5 shadow-[0_16px_42px_rgba(18,18,18,0.07)]">
              <div className="flex flex-col items-start gap-3 sm:flex-row sm:justify-between sm:gap-4">
                <div>
                  <h2 className="font-serif text-[30px] font-semibold leading-none text-[#171717] md:text-[32px]">
                    Modulele nunții
                  </h2>

                  <p className="mt-2 text-[13px] leading-5 text-[#766f67]">
                    Acces rapid la toate funcțiile principale.
                  </p>
                </div>

                <span
                  className={`inline-flex shrink-0 rounded-full px-3 py-2 text-[10px] font-extrabold ${
                    invitationPublished
                      ? "bg-[#eaf5ef] text-[#2d8c62]"
                      : "bg-[#fff3df] text-[#b87922]"
                  }`}
                >
                  {invitationPublished
                    ? "Invitație publicată"
                    : "Invitație nepublicată"}
                </span>
              </div>

              {invitationPublished && publicInvitationHref && (
                <div className="mt-5 rounded-[17px] border border-[#cfe2d4] bg-gradient-to-br from-[#f6fbf7] to-[#edf6f0] p-4 md:p-5">
                  <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="inline-flex items-center gap-2 rounded-full bg-[#dff0e4] px-2.5 py-1.5 text-[10px] font-black uppercase tracking-[0.08em] text-[#477356]">
                          <span className="h-2 w-2 rounded-full bg-[#5f9b70]" />
                          Live
                        </span>

                        {publishedVersion && (
                          <span className="rounded-full bg-white/80 px-2.5 py-1.5 text-[10px] font-extrabold text-[#6d776f]">
                            Versiunea {publishedVersion}
                          </span>
                        )}
                      </div>

                      <h3 className="mt-3 font-serif text-[26px] font-semibold leading-none text-[#1d2c22]">
                        Invitația este publicată
                      </h3>

                      <p className="mt-2 max-w-[620px] text-[12px] leading-5 text-[#67736a]">
                        Linkul public este activ și poate fi trimis invitaților.
                        Modificările noi din Builder rămân în draft până la următoarea publicare.
                      </p>

                      <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-[10px] font-bold text-[#7b847d]">
                        <span>Ultima publicare · {lastPublishedLabel}</span>
                        <span className="max-w-full truncate">{publicLinkLabel}</span>
                      </div>
                    </div>

                    <PublicInvitationActions
                      weddingId={weddingId}
                      href={publicInvitationHref}
                      compact
                    />
                  </div>
                </div>
              )}

              <div className="mt-5 grid gap-3 md:grid-cols-2">
                <ModuleCard
                  href={`${weddingBase}/invitation`}
                  icon="pen"
                  title="Invitation Builder"
                  description="Editează conținutul, imaginea Hero, culorile și secțiunile invitației."
                  footer={builderStatus}
                />

                <ModuleCard
                  href={`${weddingBase}/guests`}
                  icon="users"
                  title="Invitați & RSVP"
                  description={
                    invitedCapacity > 0
                      ? "Administrează invitații, destinatarii și răspunsurile RSVP ale nunții."
                      : "Nu ai adăugat încă invitați. Creează primul destinatar și pregătește distribuirea invitației."
                  }
                  footer={guestsStatus}
                />

                <ModuleCard
                  href={
                    canUseSeating
                      ? `${weddingBase}/seating`
                      : `${weddingBase}/billing`
                  }
                  icon="table"
                  title="Planul Meselor"
                  description={
                    tableCount > 0
                      ? "Organizează mesele și urmărește persoanele confirmate care mai trebuie așezate."
                      : "Nicio masă configurată încă. Creează sala după ce ai invitați confirmați."
                  }
                  footer={seatingStatus}
                  lockedPlan={
                    canUseSeating ? undefined : "PREMIUM"
                  }
                />

                <ModuleCard
                  href={
                    canUseGuestbook
                      ? `${weddingBase}/guestbook`
                      : `${weddingBase}/billing`
                  }
                  icon="heart"
                  title="Guestbook"
                  description="Configurează mesajele pentru miri, disponibilitatea și modul de moderare."
                  footer={guestbookStatus}
                  lockedPlan={
                    canUseGuestbook ? undefined : "PREMIUM"
                  }
                />

                <ModuleCard
                  href={
                    canUseQr
                      ? `${weddingBase}/qr`
                      : `${weddingBase}/billing`
                  }
                  icon="qr"
                  title="QR Seating"
                  description="Invitații își caută numele și văd masa, poziția și informațiile de seating."
                  footer={qrStatus}
                  lockedPlan={
                    canUseQr ? undefined : "PRO"
                  }
                />

                <ModuleCard
                  href={`${weddingBase}/gallery`}
                  icon="images"
                  title="Galerie"
                  description={
                    galleryPublished > 0
                      ? "Administrează fotografiile publicate și conținutul galeriei nunții."
                      : "Albumul este gol. Încarcă primele fotografii când ești pregătit."
                  }
                  footer={galleryStatus}
                />
              </div>
            </section>
          </div>

          {/* DREAPTA */}
          <aside className="grid content-start gap-4">
            {/* ACTIVITATE */}
            <section className="rounded-[18px] border border-[#e8e1d7] bg-white p-5 shadow-[0_16px_42px_rgba(18,18,18,0.07)]">
              <div>
                <h2 className="font-serif text-[30px] font-semibold leading-none text-[#171717]">
                  Activitate recentă
                </h2>

                <p className="mt-2 text-[13px] text-[#766f67]">
                  Ultimele schimbări din nuntă.
                </p>
              </div>

              <div className="mt-5 grid gap-3">
                {recentActivities.length > 0 ? (
                  recentActivities.map(
                    (activity, index) => (
                      <div
                        key={`${activity.type}-${activity.date}-${index}`}
                        className="flex items-start justify-between gap-3 border-b border-[#eee8df] pb-3 last:border-b-0 last:pb-0"
                      >
                        <div className="min-w-0">
                          <b className="block text-[13px] leading-5 text-[#2b2723]">
                            {activity.title}
                          </b>

                          <span className="mt-1 block text-[11px] leading-5 text-[#8a837b]">
                            {activity.description}
                          </span>

                          <span className="mt-1 block text-[10px] text-[#aaa198]">
                            {formatActivityDate(activity.date)}
                          </span>
                        </div>

                        <span className="shrink-0 rounded-full bg-[#f1ede7] px-2.5 py-1.5 text-[9px] font-extrabold text-[#766f66]">
                          {activity.badge}
                        </span>
                      </div>
                    )
                  )
                ) : (
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <b className="block text-[13px] text-[#2b2723]">
                        Nunta este pregătită pentru configurare
                      </b>

                      <span className="mt-1 block text-[11px] leading-5 text-[#8a837b]">
                        Nu există încă activitate. Continuă cu
                        următorul pas din configurare.
                      </span>
                    </div>

                    <span className="rounded-full bg-[#f1ede7] px-2.5 py-1.5 text-[9px] font-extrabold text-[#766f66]">
                      Nou
                    </span>
                  </div>
                )}
              </div>
            </section>

            {/* RSVP PE SCURT */}
            <section className="rounded-[18px] border border-[#e8e1d7] bg-white p-5 shadow-[0_16px_42px_rgba(18,18,18,0.07)]">
              <div className="flex flex-col items-start gap-3 sm:flex-row sm:justify-between sm:gap-4">
                <div>
                  <h2 className="font-serif text-[30px] font-semibold leading-none text-[#171717]">
                    RSVP pe scurt
                  </h2>

                  <p className="mt-2 text-[13px] text-[#766f67]">
                    Situația actuală a invitaților.
                  </p>
                </div>

                <span className="rounded-full bg-[#f1ede7] px-2.5 py-1.5 text-[9px] font-extrabold text-[#766f66]">
                  {responseRate}% răspuns
                </span>
              </div>

              <div className="mt-5 rounded-[14px] border border-[#e8e1d7] p-4">
                <div className="flex items-center justify-between gap-3">
                  <b className="text-[13px] text-[#2b2723]">
                    Răspunsuri primite
                  </b>

                  <span className="text-[11px] text-[#766f67]">
                    {respondedGuests} / {invitedCapacity}
                  </span>
                </div>

                <div className="mt-3 h-[7px] overflow-hidden rounded-full bg-[#eee8df]">
                  <div
                    className="h-full rounded-full bg-[#b99b67]"
                    style={{
                      width: `${responseRate}%`,
                    }}
                  />
                </div>
              </div>

              <div className="mt-4">
                {respondedGuests === 0 ? (
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <b className="block text-[13px] text-[#2b2723]">
                        Nicio confirmare încă
                      </b>

                      <span className="mt-1 block text-[11px] leading-5 text-[#8a837b]">
                        Răspunsurile vor apărea aici după
                        distribuirea invitației.
                      </span>
                    </div>

                    <span className="shrink-0 rounded-full bg-[#f1ede7] px-2.5 py-1.5 text-[9px] font-extrabold text-[#766f66]">
                      0 RSVP
                    </span>
                  </div>
                ) : (
                  <div className="grid gap-2">
                    <div className="flex items-center justify-between text-[12px]">
                      <span className="text-[#766f67]">
                        Participă
                      </span>
                      <b className="text-[#2d8c62]">
                        {confirmedGuests}
                      </b>
                    </div>

                    <div className="flex items-center justify-between text-[12px]">
                      <span className="text-[#766f67]">
                        Nu participă
                      </span>
                      <b className="text-[#a75858]">
                        {declinedGuests}
                      </b>
                    </div>

                    <div className="flex items-center justify-between text-[12px]">
                      <span className="text-[#766f67]">
                        În așteptare
                      </span>
                      <b className="text-[#806640]">
                        {pendingGuests}
                      </b>
                    </div>
                  </div>
                )}

                <Link
                  href={`${weddingBase}/guests`}
                  className="mt-5 inline-flex min-h-11 w-full items-center justify-center rounded-[12px] border border-[#e4ddd3] bg-white px-4 text-[13px] font-bold text-[#282522] transition hover:bg-[#f8f5f0] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b99b67] focus-visible:ring-offset-2"
                >
                  Vezi Invitați & RSVP
                </Link>
              </div>
            </section>

            {/* DATE NUNTĂ */}
            <section className="rounded-[18px] border border-[#e8e1d7] bg-white p-5 shadow-[0_16px_42px_rgba(18,18,18,0.07)]">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="font-serif text-[30px] font-semibold leading-none text-[#171717]">
                    Nuntă
                  </h2>

                  <p className="mt-2 text-[13px] leading-5 text-[#766f67]">
                    Datele principale folosite în toate
                    modulele.
                  </p>
                </div>

                <Link
                  href={`${weddingBase}/settings`}
                  className="rounded-md text-[12px] font-extrabold text-[#806640] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b99b67] focus-visible:ring-offset-2"
                >
                  Editează
                </Link>
              </div>

              <div className="mt-5">
                <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 py-3">
                  <span className="text-[12px] text-[#766f67]">
                    Data
                  </span>

                  <b className="text-right text-[12px] text-[#2b2723]">
                    {formatDate(wedding.event_date)}
                  </b>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-t border-[#eee8df] py-3">
                  <span className="text-[12px] text-[#766f67]">
                    Locație
                  </span>

                  <b className="min-w-0 max-w-[72%] break-words text-right text-[12px] leading-5 text-[#2b2723]">
                    {eventLocation}
                  </b>
                </div>

                <div className="flex items-center justify-between gap-4 border-t border-[#eee8df] py-3">
                  <span className="text-[12px] text-[#766f67]">
                    Template
                  </span>

                  <b className="text-right text-[12px] text-[#2b2723]">
                    {formatTemplateName(
                      invitation?.template_key
                    )}
                  </b>
                </div>

                <div className="border-t border-[#eee8df] py-3">
                  <div className="flex items-center justify-between gap-4">
                    <span className="text-[12px] text-[#766f67]">
                      Link public
                    </span>

                    <b className="min-w-0 max-w-[72%] truncate text-right text-[12px] text-[#2b2723]">
                      {publicLinkLabel}
                    </b>
                  </div>

                  {invitationPublished && publicInvitationHref && (
                    <div className="mt-3">
                      <PublicInvitationActions
                        weddingId={weddingId}
                        href={publicInvitationHref}
                      />
                    </div>
                  )}
                </div>

                {invitationPublished && (
                  <div className="flex items-center justify-between gap-4 border-t border-[#eee8df] py-3">
                    <span className="text-[12px] text-[#766f67]">
                      Ultima publicare
                    </span>

                    <b className="text-right text-[12px] text-[#2b2723]">
                      {lastPublishedLabel}
                    </b>
                  </div>
                )}
              </div>
            </section>
          </aside>
        </div>
      </div>
    </section>
  );
}