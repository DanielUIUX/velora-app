"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { BLOOM_OPENING_CSS } from "@/lib/velora/bloom-theme";

type BloomOpeningExperienceProps = {
  names: string;
  dateText: string;
};

type OpeningPhase = "closed" | "opening" | "done";

const BLOOM_MOTION_SELECTOR = [
  ".section h2",
  ".section > p",
  "#story .story-content > p",
  "#story .story-photo",
  "#schedule .schedule-item",
  "#gallery .gallery-item",
  "#location .location-card",
  "#location .location-map-preview",
  "#rsvp .rsvp-box",
  "#guestbook .guestbook-card",
  ".new-section > *",
].join(",");

function getMotionKind(element: HTMLElement) {
  if (element.matches(".section h2")) return "heading";
  if (element.matches(".story-photo")) return "image";
  if (element.matches(".gallery-item")) return "gallery";
  if (element.matches("#schedule .schedule-item")) return "timeline";
  if (element.matches(".location-card")) return "left";
  if (element.matches(".location-map-preview")) return "right";
  if (element.matches(".rsvp-box, .guestbook-card")) return "feature";
  return "copy";
}

export default function BloomOpeningExperience({
  names,
  dateText,
}: BloomOpeningExperienceProps) {
  const [phase, setPhase] = useState<OpeningPhase>("closed");

  const heroTimerRef = useRef<number | null>(null);
  const finishTimerRef = useRef<number | null>(null);
  const observerRef = useRef<IntersectionObserver | null>(null);
  const scrollRafRef = useRef<number | null>(null);

  const monogram = useMemo(() => {
    const parts = names
      .split(/\s*(?:&|și|\+)\s*/i)
      .map((part) => part.trim())
      .filter(Boolean);

    if (parts.length >= 2) {
      return `${parts[0]?.[0] || ""}${parts[1]?.[0] || ""}`.toUpperCase();
    }

    const words = names.split(/\s+/).filter(Boolean);
    return `${words[0]?.[0] || "V"}${words[1]?.[0] || ""}`.toUpperCase();
  }, [names]);

  useEffect(() => {
    const root = document.documentElement;
    const previousOverflow = document.body.style.overflow;

    root.classList.add("velora-bloom-locked");
    root.classList.remove(
      "velora-bloom-entering",
      "velora-bloom-opened",
      "velora-bloom-motion-ready"
    );

    document.body.style.overflow = "hidden";

    return () => {
      root.classList.remove(
        "velora-bloom-locked",
        "velora-bloom-entering",
        "velora-bloom-opened",
        "velora-bloom-motion-ready"
      );

      document.body.style.overflow = previousOverflow;

      if (heroTimerRef.current !== null) window.clearTimeout(heroTimerRef.current);
      if (finishTimerRef.current !== null) window.clearTimeout(finishTimerRef.current);
      if (scrollRafRef.current !== null) window.cancelAnimationFrame(scrollRafRef.current);

      observerRef.current?.disconnect();
    };
  }, []);

  useEffect(() => {
    if (phase !== "done") return;

    const root = document.documentElement;
    const canvas = document.querySelector<HTMLElement>(
      "#velora-invitation-canvas.template-bloom"
    );

    if (!canvas) return;

    const items = Array.from(
      canvas.querySelectorAll<HTMLElement>(BLOOM_MOTION_SELECTOR)
    );

    items.forEach((item) => {
      item.classList.add("bloom-motion-item");
      item.dataset.bloomMotion = getMotionKind(item);

      const section = item.closest(".section");
      const localItems = section
        ? Array.from(section.querySelectorAll<HTMLElement>(BLOOM_MOTION_SELECTOR))
        : [];
      const localIndex = Math.max(0, localItems.indexOf(item));

      item.style.setProperty(
        "--bloom-motion-delay",
        `${Math.min(localIndex * 65, 195)}ms`
      );

      if (item.dataset.bloomMotion === "timeline") {
        const siblings = Array.from(item.parentElement?.children || []);
        const timelineIndex = siblings.indexOf(item);

        item.style.setProperty(
          "--bloom-motion-x",
          timelineIndex % 2 === 0 ? "-38px" : "38px"
        );
      }
    });

    root.classList.add("velora-bloom-motion-ready");

    // Forțăm browserul să înregistreze starea inițială înainte de reveal.
    void canvas.offsetWidth;

    const reveal = (item: HTMLElement) => {
      if (item.classList.contains("is-bloom-visible")) return;
      item.classList.add("is-bloom-visible");
      observerRef.current?.unobserve(item);
    };

    const revealVisibleItems = () => {
      items.forEach((item) => {
        if (item.classList.contains("is-bloom-visible")) return;

        const rect = item.getBoundingClientRect();

        // Reveal-ul pornește când elementul ESTE aproape vizibil,
        // nu cu mult înainte — astfel animația chiar se vede.
        if (
          rect.top <= window.innerHeight * 0.92 &&
          rect.bottom >= window.innerHeight * 0.02
        ) {
          reveal(item);
        }
      });
    };

    const scheduleViewportCheck = () => {
      if (scrollRafRef.current !== null) return;

      scrollRafRef.current = window.requestAnimationFrame(() => {
        scrollRafRef.current = null;
        revealVisibleItems();
      });
    };

    if ("IntersectionObserver" in window) {
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            reveal(entry.target as HTMLElement);
          });
        },
        {
          threshold: 0.03,
          // Așteptăm până intră puțin în viewport.
          rootMargin: "0px 0px -8% 0px",
        }
      );

      observerRef.current = observer;
      items.forEach((item) => observer.observe(item));
    } else {
      items.forEach(reveal);
    }

    window.requestAnimationFrame(revealVisibleItems);

    window.addEventListener("scroll", scheduleViewportCheck, { passive: true });
    window.addEventListener("resize", scheduleViewportCheck);

    return () => {
      window.removeEventListener("scroll", scheduleViewportCheck);
      window.removeEventListener("resize", scheduleViewportCheck);

      observerRef.current?.disconnect();
      observerRef.current = null;

      if (scrollRafRef.current !== null) {
        window.cancelAnimationFrame(scrollRafRef.current);
        scrollRafRef.current = null;
      }
    };
  }, [phase]);

  function openInvitation() {
    if (phase !== "closed") return;

    const root = document.documentElement;

    setPhase("opening");

    // Hero începe în timp ce plicul se transformă în invitație.
    heroTimerRef.current = window.setTimeout(() => {
      root.classList.remove("velora-bloom-locked");
      root.classList.add("velora-bloom-entering");
    }, 560);

    // Post-click total ~1.4 secunde: calm, dar fără pauză artificială.
    finishTimerRef.current = window.setTimeout(() => {
      root.classList.remove("velora-bloom-entering");
      root.classList.add("velora-bloom-opened");
      document.body.style.overflow = "";
      setPhase("done");
    }, 1420);
  }

  if (phase === "done") return null;

  return (
    <>
      <style>{BLOOM_OPENING_CSS}</style>

      <div
        className={`bloom-opening-screen ${
          phase === "opening" ? "is-opening" : ""
        }`}
        role="dialog"
        aria-modal="true"
        aria-label="Deschide invitația de nuntă"
      >
        <div className="bloom-opening-grain" aria-hidden="true" />

        <div className="bloom-opening-inner">
          <p className="bloom-opening-eyebrow">
            VELORA · SIGNATURE INVITATION
          </p>

          <h1 className="bloom-opening-title">{names}</h1>
          <p className="bloom-opening-date">{dateText}</p>

          <button
            type="button"
            className="bloom-envelope-button"
            onClick={openInvitation}
            aria-label="Deschide invitația"
          >
            <span className="bloom-envelope" aria-hidden="true">
              <span className="bloom-envelope-card">
                <span className="bloom-envelope-monogram">{monogram}</span>
                <span className="bloom-envelope-names">{names}</span>
              </span>

              <span className="bloom-envelope-flap" />
              <span className="bloom-wax-seal">{monogram}</span>
            </span>
          </button>

          <span className="bloom-opening-hint">Deschide invitația</span>
        </div>
      </div>
    </>
  );
}
