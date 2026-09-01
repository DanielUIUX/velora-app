import { NextResponse } from "next/server";

import { createClient } from "@/lib/supabase/server";

type NotificationPrefs = {
  rsvp: boolean;
  wedding: boolean;
  news: boolean;
};

type ProfilePayload = {
  firstName?: unknown;
  lastName?: unknown;
  email?: unknown;
  locale?: unknown;
  timezone?: unknown;
  notifications?: unknown;
};

const allowedLocales = new Set(["ro-RO", "en-US"]);
const allowedTimezones = new Set([
  "Europe/Bucharest",
  "Europe/London",
  "Europe/Paris",
  "Europe/Berlin",
  "Europe/Rome",
]);

function cleanText(value: unknown, maxLength: number) {
  return typeof value === "string" ? value.trim().slice(0, maxLength) : "";
}

function normalizeNotifications(value: unknown): NotificationPrefs {
  const input =
    value && typeof value === "object" && !Array.isArray(value)
      ? (value as Record<string, unknown>)
      : {};

  return {
    rsvp: input.rsvp !== false,
    wedding: input.wedding !== false,
    news: input.news === true,
  };
}

function objectValue(value: unknown): Record<string, unknown> {
  return value && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : {};
}

export async function PATCH(request: Request) {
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

  let body: ProfilePayload;
  try {
    body = (await request.json()) as ProfilePayload;
  } catch {
    return NextResponse.json(
      { ok: false, error: "Datele trimise nu sunt valide." },
      { status: 400 }
    );
  }

  const firstName = cleanText(body.firstName, 80);
  const lastName = cleanText(body.lastName, 80);
  const requestedEmail = cleanText(body.email, 254).toLowerCase();
  const locale = cleanText(body.locale, 20);
  const timezone = cleanText(body.timezone, 64);
  const notifications = normalizeNotifications(body.notifications);

  if (!firstName || !lastName) {
    return NextResponse.json(
      { ok: false, error: "Completează prenumele și numele." },
      { status: 400 }
    );
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(requestedEmail)) {
    return NextResponse.json(
      { ok: false, error: "Introdu un email valid." },
      { status: 400 }
    );
  }

  if (!allowedLocales.has(locale)) {
    return NextResponse.json(
      { ok: false, error: "Limba selectată nu este disponibilă." },
      { status: 400 }
    );
  }

  if (!allowedTimezones.has(timezone)) {
    return NextResponse.json(
      { ok: false, error: "Fusul orar selectat nu este disponibil." },
      { status: 400 }
    );
  }

  const { data: existingProfile, error: profileReadError } = await supabase
    .from("profiles")
    .select("settings")
    .eq("user_id", user.id)
    .maybeSingle();

  if (profileReadError) {
    return NextResponse.json(
      { ok: false, error: profileReadError.message },
      { status: 500 }
    );
  }

  const previousSettings = objectValue(existingProfile?.settings);
  const displayName = `${firstName} ${lastName}`.trim();
  const settings = {
    ...previousSettings,
    first_name: firstName,
    last_name: lastName,
    default_timezone: timezone,
    notifications,
  };

  const { error: profileError } = await supabase.from("profiles").upsert(
    {
      user_id: user.id,
      display_name: displayName,
      locale,
      settings,
    },
    { onConflict: "user_id" }
  );

  if (profileError) {
    return NextResponse.json(
      { ok: false, error: profileError.message },
      { status: 500 }
    );
  }

  // Personal workspaces follow the profile name. Studio workspaces stay untouched.
  // This is secondary metadata: the profile save remains valid even if an
  // account rename is temporarily unavailable.
  const { error: accountError } = await supabase
    .from("accounts")
    .update({ name: displayName })
    .eq("created_by", user.id)
    .eq("type", "personal");

  const currentEmail = (user.email || "").trim().toLowerCase();
  const pendingBefore =
    cleanText(
      (user as typeof user & {
        new_email?: string | null;
      }).new_email,
      254
    ).toLowerCase() || null;

  let authEmail = currentEmail;
  let pendingEmail: string | null = pendingBefore;
  let emailChangeRequested = Boolean(pendingBefore);
  let emailChangeError: string | null = null;

  if (requestedEmail !== currentEmail) {
    if (pendingBefore === requestedEmail) {
      pendingEmail = requestedEmail;
      emailChangeRequested = true;
    } else {
      const { data: emailData, error: emailError } =
        await supabase.auth.updateUser({
          email: requestedEmail,
        });

      if (emailError) {
        emailChangeError = emailError.message;
        pendingEmail = pendingBefore;
        emailChangeRequested = Boolean(pendingBefore);
      } else {
        const returnedUser = emailData.user;
        authEmail = (returnedUser?.email || currentEmail).trim().toLowerCase();

        const returnedPending =
          cleanText(
            (
              returnedUser as typeof returnedUser & {
                new_email?: string | null;
              }
            )?.new_email,
            254
          ).toLowerCase() || null;

        pendingEmail =
          returnedPending ||
          (authEmail !== requestedEmail ? requestedEmail : null);

        emailChangeRequested = Boolean(pendingEmail);
      }
    }
  } else {
    // If Supabase already has a pending email confirmation, a normal profile
    // save must not pretend that pending state disappeared.
    pendingEmail = pendingBefore;
    emailChangeRequested = Boolean(pendingBefore);
  }

  return NextResponse.json({
    ok: true,
    profile: {
      firstName,
      lastName,
      displayName,
      email: pendingEmail || authEmail || requestedEmail,
      locale,
      timezone,
      notifications,
    },
    authEmail: authEmail || currentEmail,
    pendingEmail,
    emailChangeRequested,
    emailChangeError,
    accountNameSyncError: accountError?.message || null,
  });
}
