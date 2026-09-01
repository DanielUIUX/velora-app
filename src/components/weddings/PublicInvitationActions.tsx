"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type PublicInvitationActionsProps = {
  href: string;
  weddingId: string;
  compact?: boolean;
};

function ExternalIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M14 3h7v7" />
      <path d="M10 14 21 3" />
      <path d="M21 14v5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5" />
    </svg>
  );
}

function CopyIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="9" y="9" width="13" height="13" rx="2" />
      <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
    </svg>
  );
}


function RetractIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M9 7 4.5 11.5 9 16" />
      <path d="M5 11.5h8.25a6.25 6.25 0 0 1 6.25 6.25" />
    </svg>
  );
}

export default function PublicInvitationActions({
  href,
  weddingId,
  compact = false,
}: PublicInvitationActionsProps) {
  const router = useRouter();
  const [copied, setCopied] = useState(false);
  const [unpublishing, setUnpublishing] = useState(false);
  const [unpublishError, setUnpublishError] = useState("");

  async function copyPublicLink() {
    const fullUrl = new URL(href, window.location.origin).toString();

    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(fullUrl);
      } else {
        throw new Error("Clipboard API indisponibil");
      }
    } catch {
      const textarea = document.createElement("textarea");
      textarea.value = fullUrl;
      textarea.setAttribute("readonly", "");
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand("copy");
      document.body.removeChild(textarea);
    }

    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  }

  async function unpublishInvitation() {
    if (unpublishing) return;

    const confirmed = window.confirm(
      "Scoți invitația din public? Linkul LIVE nu va mai fi accesibil invitaților, dar draftul și istoricul publicărilor rămân salvate."
    );

    if (!confirmed) return;

    setUnpublishing(true);
    setUnpublishError("");

    try {
      const response = await fetch(
        `/api/weddings/${weddingId}/invitation/unpublish`,
        { method: "POST" }
      );
      const result = await response.json();

      if (!response.ok || !result.ok) {
        throw new Error(
          result.error || "Invitația nu a putut fi scoasă din public."
        );
      }

      router.refresh();
    } catch (error) {
      setUnpublishError(
        error instanceof Error
          ? error.message
          : "Invitația nu a putut fi scoasă din public."
      );
    } finally {
      setUnpublishing(false);
    }
  }

  if (compact) {
    return (
      <div className="flex flex-wrap gap-2">
        <a
          href={href}
          target="_blank"
          rel="noreferrer"
          className="inline-flex min-h-10 items-center justify-center gap-2 rounded-[11px] bg-[#171717] px-3 text-[12px] font-extrabold text-white transition hover:bg-[#2c2a27]"
        >
          <ExternalIcon />
          Deschide
        </a>

        <button
          type="button"
          onClick={copyPublicLink}
          className="inline-flex min-h-10 items-center justify-center gap-2 rounded-[11px] border border-[#ddd4c8] bg-white px-3 text-[12px] font-extrabold text-[#2d2925] transition hover:bg-[#f8f5f0]"
        >
          <CopyIcon />
          {copied ? "Copiat ✓" : "Copiază"}
        </button>

        <button
          type="button"
          onClick={unpublishInvitation}
          disabled={unpublishing}
          className="inline-flex min-h-10 items-center justify-center gap-2 rounded-[11px] border border-[#e3c7c7] bg-white px-3 text-[12px] font-extrabold text-[#9a5454] transition hover:bg-[#fff7f7] disabled:cursor-not-allowed disabled:opacity-50"
        >
          <RetractIcon />
          {unpublishing ? "Se retrage..." : "Scoate din public"}
        </button>

        {unpublishError && (
          <p className="w-full text-[11px] font-semibold text-[#9a5454]">
            {unpublishError}
          </p>
        )}
      </div>
    );
  }

  return (
    <div className="grid gap-2 sm:grid-cols-3">
      <a
        href={href}
        target="_blank"
        rel="noreferrer"
        className="inline-flex min-h-11 items-center justify-center gap-2 rounded-[12px] bg-[#171717] px-4 text-[13px] font-extrabold text-white transition hover:bg-[#2c2a27]"
      >
        <ExternalIcon />
        Deschide invitația
      </a>

      <button
        type="button"
        onClick={copyPublicLink}
        className="inline-flex min-h-11 items-center justify-center gap-2 rounded-[12px] border border-[#d9d1c6] bg-white px-4 text-[13px] font-extrabold text-[#2d2925] transition hover:bg-[#f8f5f0]"
      >
        <CopyIcon />
        {copied ? "Link copiat ✓" : "Copiază linkul"}
      </button>

      <button
        type="button"
        onClick={unpublishInvitation}
        disabled={unpublishing}
        className="inline-flex min-h-11 items-center justify-center gap-2 rounded-[12px] border border-[#e3c7c7] bg-white px-4 text-[13px] font-extrabold text-[#9a5454] transition hover:bg-[#fff7f7] disabled:cursor-not-allowed disabled:opacity-50"
      >
        <RetractIcon />
        {unpublishing ? "Se retrage..." : "Scoate din public"}
      </button>

      {unpublishError && (
        <p className="text-[11px] font-semibold text-[#9a5454] sm:col-span-3">
          {unpublishError}
        </p>
      )}
    </div>
  );
}
