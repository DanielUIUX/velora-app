import { NextResponse } from "next/server";

import { createAdminClient } from "@/lib/supabase/admin";
import {
  detectPublicImageMime,
  SAFE_PUBLIC_IMAGE_MIME_TYPES,
} from "@/lib/security/public-media";
import {
  checkPublicRateLimit,
  publicRateLimitResponse,
} from "@/lib/security/public-rate-limit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type RouteContext = { params: Promise<{ slug: string }> };

type PhotoPayload = {
  mimeType?: unknown;
  dataBase64?: unknown;
  fileName?: unknown;
  width?: unknown;
  height?: unknown;
};

const MAX_AUTHOR_LENGTH = 80;
const MAX_MESSAGE_LENGTH = 700;
const MAX_PHOTOS = 6;
const MAX_BASE64_LENGTH = 1_250_000;
const MAX_DECODED_PHOTO_BYTES = 950_000;
const MAX_JSON_BYTES = 9 * 1024 * 1024;

function safeDimension(value: unknown) {
  if (typeof value !== "number" || !Number.isFinite(value)) return null;
  const rounded = Math.round(value);
  return rounded >= 1 && rounded <= 12_000 ? rounded : null;
}

function validBase64(value: string) {
  const compact = value.replace(/\s+/g, "");
  return (
    compact.length > 0 &&
    compact.length <= MAX_BASE64_LENGTH &&
    compact.length % 4 !== 1 &&
    /^[A-Za-z0-9+/]*={0,2}$/.test(compact)
  );
}

export async function POST(request: Request, { params }: RouteContext) {
  const { slug: rawSlug } = await params;
  const slug = rawSlug.trim();

  if (!slug || slug.length > 200) {
    return NextResponse.json(
      { ok: false, error: "Guestbook-ul nu a fost identificat." },
      { status: 404 }
    );
  }

  const rateLimit = await checkPublicRateLimit(request, {
    scope: "guestbook-submit",
    resource: slug,
    limit: 8,
    windowSeconds: 600,
  });
  if (!rateLimit.allowed) {
    return publicRateLimitResponse(rateLimit);
  }

  const contentLength = Number(request.headers.get("content-length") || 0);
  if (Number.isFinite(contentLength) && contentLength > MAX_JSON_BYTES) {
    return NextResponse.json(
      { ok: false, error: "Mesajul conține prea multe date." },
      { status: 413 }
    );
  }

  let body: {
    authorName?: unknown;
    message?: unknown;
    photos?: unknown;
  } = {};

  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { ok: false, error: "Cererea nu este validă." },
      { status: 400 }
    );
  }

  const authorName =
    typeof body.authorName === "string" ? body.authorName.trim() : "";
  const message = typeof body.message === "string" ? body.message.trim() : "";

  if (authorName.length < 2 || authorName.length > MAX_AUTHOR_LENGTH) {
    return NextResponse.json(
      { ok: false, error: "Numele trebuie să aibă între 2 și 80 de caractere." },
      { status: 422 }
    );
  }

  if (message.length < 2 || message.length > MAX_MESSAGE_LENGTH) {
    return NextResponse.json(
      { ok: false, error: "Mesajul trebuie să aibă între 2 și 700 de caractere." },
      { status: 422 }
    );
  }

  const rawPhotos = Array.isArray(body.photos) ? body.photos : [];
  if (rawPhotos.length > MAX_PHOTOS) {
    return NextResponse.json(
      { ok: false, error: "Poți adăuga maximum 6 fotografii." },
      { status: 400 }
    );
  }

  const photos: Array<{
    mimeType: string;
    dataBase64: string;
    fileName: string;
    width: number | null;
    height: number | null;
  }> = [];

  for (const raw of rawPhotos) {
    if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
      return NextResponse.json(
        { ok: false, error: "Una dintre fotografii nu este validă." },
        { status: 400 }
      );
    }

    const photo = raw as PhotoPayload;
    const declaredMime =
      typeof photo.mimeType === "string"
        ? photo.mimeType.trim().toLowerCase()
        : "";
    const dataBase64 =
      typeof photo.dataBase64 === "string" ? photo.dataBase64.trim() : "";

    if (
      !SAFE_PUBLIC_IMAGE_MIME_TYPES.has(
        declaredMime as "image/jpeg" | "image/png" | "image/webp"
      ) ||
      !validBase64(dataBase64)
    ) {
      return NextResponse.json(
        { ok: false, error: "Fotografiile trebuie să fie JPG, PNG sau WEBP valide." },
        { status: 415 }
      );
    }

    const bytes = Buffer.from(dataBase64, "base64");
    if (!bytes.byteLength || bytes.byteLength > MAX_DECODED_PHOTO_BYTES) {
      return NextResponse.json(
        { ok: false, error: "Una dintre fotografii este prea mare." },
        { status: 413 }
      );
    }

    const detectedMime = detectPublicImageMime(bytes);
    if (!detectedMime || detectedMime !== declaredMime) {
      return NextResponse.json(
        { ok: false, error: "Conținutul uneia dintre fotografii nu este valid." },
        { status: 415 }
      );
    }

    photos.push({
      mimeType: detectedMime,
      dataBase64,
      fileName:
        typeof photo.fileName === "string"
          ? photo.fileName.slice(0, 160)
          : "guestbook-photo.jpg",
      width: safeDimension(photo.width),
      height: safeDimension(photo.height),
    });
  }

  // The public browser can reach only this Next route.
  // The mutation RPC itself is service_role-only after the paired SQL hardening.
  const supabase = createAdminClient();
  const { data, error } = await supabase.rpc("guestbook_public_submit_v2", {
    p_slug: slug,
    p_author_name: authorName,
    p_message: message,
    p_photos: photos,
  });

  if (error) {
    console.error("VELORA public guestbook submit RPC error:", error.message);
    return NextResponse.json(
      {
        ok: false,
        error:
          "Mesajul nu a putut fi trimis. Verifică dacă Guestbook-ul este încă deschis și încearcă din nou.",
      },
      { status: 400 }
    );
  }

  const result =
    data && typeof data === "object"
      ? data
      : { ok: false, error: "Mesajul nu a putut fi trimis." };

  if ((result as { ok?: boolean }).ok !== true) {
    return NextResponse.json(
      { ok: false, error: "Mesajul nu a putut fi trimis. Încearcă din nou." },
      { status: 400 }
    );
  }

  return NextResponse.json(result, {
    status: 200,
    headers: { "Cache-Control": "no-store, max-age=0" },
  });
}
