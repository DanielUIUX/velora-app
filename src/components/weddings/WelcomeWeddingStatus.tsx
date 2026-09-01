"use client";

import { useEffect, useRef, useState } from "react";

type StatusItem = {
  id: string;
  invitationStatus?: string | null;
  label?: string;
};

type WelcomeStatusesResponse = {
  ok?: boolean;
  weddings?: StatusItem[];
};

function weddingIdFromHref(href: string | null) {
  if (!href) return null;

  const match = href.match(/\/app\/weddings\/([^/?#]+)/i);
  return match?.[1] ? decodeURIComponent(match[1]) : null;
}

function findWeddingId(marker: HTMLElement | null) {
  let node: HTMLElement | null = marker;

  // Componenta este montată chiar în badge-ul cardului.
  // Urcăm până la card și folosim linkul lui "Deschide Dashboard".
  for (let depth = 0; node && depth < 16; depth += 1) {
    const links = Array.from(
      node.querySelectorAll<HTMLAnchorElement>('a[href*="/app/weddings/"]')
    );

    for (const link of links) {
      const id = weddingIdFromHref(link.getAttribute("href"));
      if (id) return id;
    }

    node = node.parentElement;
  }

  // Fallback pentru pagina actuală cu o singură nuntă.
  for (const link of Array.from(
    document.querySelectorAll<HTMLAnchorElement>('a[href*="/app/weddings/"]')
  )) {
    const id = weddingIdFromHref(link.getAttribute("href"));
    if (id) return id;
  }

  return null;
}

export default function WelcomeWeddingStatus() {
  const markerRef = useRef<HTMLSpanElement | null>(null);
  const [label, setLabel] = useState("DRAFT");

  useEffect(() => {
    let cancelled = false;

    async function loadStatus() {
      try {
        const response = await fetch("/api/weddings/welcome-statuses", {
          method: "GET",
          cache: "no-store",
        });

        const result = (await response.json()) as WelcomeStatusesResponse;

        if (!response.ok || !result.ok || !Array.isArray(result.weddings)) {
          return;
        }

        const weddingId = findWeddingId(markerRef.current);

        let item: StatusItem | undefined;

        if (weddingId) {
          item = result.weddings.find((wedding) => wedding.id === weddingId);
        }

        // Dacă există o singură nuntă, nu depindem deloc de DOM/link.
        if (!item && result.weddings.length === 1) {
          item = result.weddings[0];
        }

        if (!cancelled && item) {
          setLabel(
            item.invitationStatus === "published" || item.label === "LIVE"
              ? "LIVE"
              : "DRAFT"
          );
        }
      } catch {
        // Fallback vizual: păstrăm DRAFT doar dacă request-ul nu poate fi citit.
      }
    }

    void loadStatus();

    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <span ref={markerRef} style={{ display: "contents" }}>
      {label}
    </span>
  );
}
