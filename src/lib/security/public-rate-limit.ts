import { createHmac } from "node:crypto";
import { NextResponse } from "next/server";

import { createAdminClient } from "@/lib/supabase/admin";

type RateLimitOptions = {
  scope: string;
  resource: string;
  limit: number;
  windowSeconds: number;
};

type RateLimitResult = {
  allowed: boolean;
  unavailable: boolean;
  retryAfter: number;
  remaining: number;
};

function clientIp(request: Request) {
  // On Vercel, x-vercel-forwarded-for / x-forwarded-for are supplied by the
  // platform. Vercel overwrites x-forwarded-for to prevent client spoofing.
  const raw =
    request.headers.get("x-vercel-forwarded-for") ||
    request.headers.get("x-forwarded-for") ||
    request.headers.get("x-real-ip") ||
    "unknown";

  return raw.split(",")[0]?.trim().slice(0, 128) || "unknown";
}

function limiterSecret() {
  const secret =
    process.env.SUPABASE_SECRET_KEY ||
    process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!secret) {
    throw new Error(
      "VELORA public rate limiter: lipsește cheia server-side Supabase."
    );
  }

  return secret;
}

function keyHash(request: Request, scope: string, resource: string) {
  const material = [
    scope.trim().toLowerCase().slice(0, 80),
    resource.trim().toLowerCase().slice(0, 240),
    clientIp(request),
  ].join("|");

  return createHmac("sha256", limiterSecret())
    .update(material)
    .digest("hex");
}

export async function checkPublicRateLimit(
  request: Request,
  options: RateLimitOptions
): Promise<RateLimitResult> {
  try {
    const supabase = createAdminClient();
    const { data, error } = await supabase.rpc(
      "consume_velora_public_rate_limit",
      {
        p_key_hash: keyHash(request, options.scope, options.resource),
        p_limit: options.limit,
        p_window_seconds: options.windowSeconds,
      }
    );

    if (error) {
      console.error("VELORA public rate limiter RPC error:", error.message);
      return {
        allowed: false,
        unavailable: true,
        retryAfter: 5,
        remaining: 0,
      };
    }

    const result =
      data && typeof data === "object" && !Array.isArray(data)
        ? (data as Record<string, unknown>)
        : {};

    return {
      allowed: result.allowed === true,
      unavailable: false,
      retryAfter:
        typeof result.retryAfter === "number" &&
        Number.isFinite(result.retryAfter)
          ? Math.max(1, Math.ceil(result.retryAfter))
          : 1,
      remaining:
        typeof result.remaining === "number" &&
        Number.isFinite(result.remaining)
          ? Math.max(0, Math.floor(result.remaining))
          : 0,
    };
  } catch (error) {
    console.error("VELORA public rate limiter error:", error);
    return {
      allowed: false,
      unavailable: true,
      retryAfter: 5,
      remaining: 0,
    };
  }
}

export function publicRateLimitResponse(result: RateLimitResult) {
  if (result.unavailable) {
    return NextResponse.json(
      {
        ok: false,
        error:
          "Protecția anti-abuz nu este disponibilă momentan. Încearcă din nou în câteva secunde.",
      },
      {
        status: 503,
        headers: {
          "Cache-Control": "no-store, max-age=0",
          "Retry-After": String(result.retryAfter),
        },
      }
    );
  }

  return NextResponse.json(
    {
      ok: false,
      error:
        "Ai trimis prea multe cereri într-un timp scurt. Încearcă din nou puțin mai târziu.",
    },
    {
      status: 429,
      headers: {
        "Cache-Control": "no-store, max-age=0",
        "Retry-After": String(result.retryAfter),
      },
    }
  );
}
