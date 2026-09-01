import { notFound, redirect } from "next/navigation";

import AccountSettingsShell from "@/components/account/AccountSettingsShell";
import { createClient } from "@/lib/supabase/server";

type AccountPageProps = {
  params: Promise<{
    weddingId: string;
  }>;
};

type JsonObject = Record<string, unknown>;
type PlanCode = "free" | "premium" | "pro";

function asObject(value: unknown): JsonObject {
  return value && typeof value === "object" && !Array.isArray(value)
    ? (value as JsonObject)
    : {};
}

function textValue(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}

function booleanValue(value: unknown, fallback: boolean) {
  return typeof value === "boolean" ? value : fallback;
}

function splitDisplayName(displayName: string) {
  const clean = displayName.trim();
  if (!clean) return { firstName: "", lastName: "" };

  const parts = clean.split(/\s+/);
  return {
    firstName: parts[0] || "",
    lastName: parts.slice(1).join(" "),
  };
}

export default async function AccountPage({ params }: AccountPageProps) {
  const { weddingId } = await params;
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data: wedding, error: weddingError } = await supabase
    .from("weddings")
    .select("id, account_id")
    .eq("id", weddingId)
    .maybeSingle();

  if (weddingError || !wedding) {
    notFound();
  }

  const [profileResult, accountResult, membershipResult, weddingsResult, mfaResult] =
    await Promise.all([
      supabase
        .from("profiles")
        .select("display_name, locale, phone, avatar_path, settings, created_at, updated_at")
        .eq("user_id", user.id)
        .maybeSingle(),
      supabase
        .from("accounts")
        .select("id, type, name, created_at")
        .eq("id", wedding.account_id)
        .maybeSingle(),
      supabase
        .from("account_members")
        .select("role, created_at")
        .eq("account_id", wedding.account_id)
        .eq("user_id", user.id)
        .maybeSingle(),
      supabase
        .from("weddings")
        .select("id")
        .eq("account_id", wedding.account_id)
        .order("created_at", { ascending: true }),
      supabase.auth.mfa.listFactors(),
    ]);

  if (profileResult.error) {
    throw new Error(profileResult.error.message);
  }

  if (accountResult.error || !accountResult.data) {
    throw new Error(accountResult.error?.message || "Contul VELORA nu a fost găsit.");
  }

  if (membershipResult.error || !membershipResult.data) {
    throw new Error(
      membershipResult.error?.message || "Nu ai acces la acest cont VELORA."
    );
  }

  if (weddingsResult.error) {
    throw new Error(weddingsResult.error.message);
  }

  const weddingIds = (weddingsResult.data || []).map((row) => row.id);
  let activeLicenses: Array<{
    wedding_id: string;
    plan_code: PlanCode;
    expires_at: string | null;
    activated_at: string | null;
    created_at: string;
  }> = [];

  if (weddingIds.length > 0) {
    const { data, error } = await supabase
      .from("wedding_licenses")
      .select("wedding_id, plan_code, expires_at, activated_at, created_at")
      .in("wedding_id", weddingIds)
      .eq("status", "active");

    if (error) {
      throw new Error(error.message);
    }

    activeLicenses = (data || []) as Array<{
      wedding_id: string;
      plan_code: PlanCode;
      expires_at: string | null;
      activated_at: string | null;
      created_at: string;
    }>;
  }

  const now = Date.now();
  const activePlanByWedding = new Map<string, PlanCode>();

  activeLicenses
    .filter((license) => {
      if (!license.expires_at) return true;
      const expiresAt = new Date(license.expires_at).getTime();
      return Number.isFinite(expiresAt) && expiresAt > now;
    })
    .sort((a, b) => {
      const aTime = new Date(a.activated_at || a.created_at).getTime();
      const bTime = new Date(b.activated_at || b.created_at).getTime();
      return bTime - aTime;
    })
    .forEach((license) => {
      if (!activePlanByWedding.has(license.wedding_id)) {
        activePlanByWedding.set(license.wedding_id, license.plan_code);
      }
    });

  const planCounts = weddingIds.reduce(
    (counts, id) => {
      const plan = activePlanByWedding.get(id) || "free";
      counts[plan] += 1;
      return counts;
    },
    { free: 0, premium: 0, pro: 0 } as Record<PlanCode, number>
  );

  const profile = profileResult.data;
  const settings = asObject(profile?.settings);
  const notifications = asObject(settings.notifications);
  const displayName =
    profile?.display_name?.trim() ||
    textValue(user.user_metadata?.full_name) ||
    textValue(user.user_metadata?.name) ||
    "";
  const split = splitDisplayName(displayName);

  const firstName = textValue(settings.first_name) || split.firstName;
  const lastName = textValue(settings.last_name) || split.lastName;
  const locale = profile?.locale || "ro-RO";
  const timezone = textValue(settings.default_timezone) || "Europe/Bucharest";

  const verifiedTotpFactors = (mfaResult.data?.totp || []).filter(
    (factor) => factor.status === "verified"
  );

  const pendingEmail =
    textValue(
      (user as typeof user & {
        new_email?: string | null;
      }).new_email
    ).toLowerCase() || null;

  return (
    <AccountSettingsShell
      weddingId={weddingId}
      initialProfile={{
        firstName,
        lastName,
        email: pendingEmail || user.email || "",
        locale,
        timezone,
        notifications: {
          rsvp: booleanValue(notifications.rsvp, true),
          wedding: booleanValue(notifications.wedding, true),
          news: booleanValue(notifications.news, false),
        },
      }}
      account={{
        name: accountResult.data.name?.trim() || displayName || "Cont VELORA",
        type: accountResult.data.type,
        role: membershipResult.data.role,
        createdAt: accountResult.data.created_at,
        weddingCount: weddingIds.length,
        planCounts,
      }}
      security={{
        mfaEnabled: verifiedTotpFactors.length > 0,
        mfaFactorId: verifiedTotpFactors[0]?.id || null,
        lastSignInAt: user.last_sign_in_at || null,
        authenticatedEmail: user.email || "",
        pendingEmail,
      }}
    />
  );
}
