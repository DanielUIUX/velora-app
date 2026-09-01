"use client";

import Link from "next/link";

import GuestsImportModal from "@/components/weddings/GuestsImportModal";
import {
  useEffect,
  useMemo,
  useState,
} from "react";

export type GuestsGuestModel = {
  id: string;
  fullName: string;
  attendanceStatus:
    | "pending"
    | "attending"
    | "not_attending";
  guestType: "adult" | "child" | "infant";
  menuChoice: string | null;
  allergies: string | null;
  plusOne: boolean;
  tableName: string | null;
  updatedAt: string;
};

export type GuestsPartyModel = {
  id: string;
  displayName: string;
  email: string | null;
  phone: string | null;
  capacity: number;
  rsvpStatus: "pending" | "confirmed" | "declined";
  notes: string | null;
  inviteToken: string;
  lastResponseAt: string | null;
  createdAt: string;
  updatedAt: string;
  guests: GuestsGuestModel[];
};

type GuestsRsvpShellProps = {
  weddingId: string;
  coupleName: string;
  eventDate: string | null;
  city: string | null;
  slug: string | null;
  invitationPublished: boolean;
  templateKey: string;
  rsvpDeadlineDate: string | null;
  rsvpDeadlineText: string | null;
  initialParties: GuestsPartyModel[];
};

type FilterKey =
  | "all"
  | "confirmed"
  | "pending"
  | "declined"
  | "unseated";

type SortKey =
  | "recent"
  | "name"
  | "status"
  | "unseated";

type PartyForm = {
  id: string | null;
  displayName: string;
  email: string;
  phone: string;
  capacity: number;
  rsvpStatus: GuestsPartyModel["rsvpStatus"];
  notes: string;
};

type GuestForm = {
  partyId: string;
  guestId: string;
  fullName: string;
  attendanceStatus: GuestsGuestModel["attendanceStatus"];
  guestType: GuestsGuestModel["guestType"];
  menuChoice: string;
  allergies: string;
};

const EMPTY_PARTY_FORM: PartyForm = {
  id: null,
  displayName: "",
  email: "",
  phone: "",
  capacity: 1,
  rsvpStatus: "pending",
  notes: "",
};

function formatEventDate(value: string | null) {
  if (!value) {
    return "Data nesetată";
  }

  return new Intl.DateTimeFormat("ro-RO", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(`${value}T12:00:00`));
}

function formatShortDate(value: string | null) {
  if (!value) {
    return "—";
  }

  return new Intl.DateTimeFormat("ro-RO", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Europe/Bucharest",
  }).format(new Date(value));
}

function formatDeadline(
  date: string | null,
  text: string | null
) {
  if (date) {
    return new Intl.DateTimeFormat("ro-RO", {
      day: "numeric",
      month: "long",
      year: "numeric",
    }).format(new Date(`${date}T12:00:00`));
  }

  return text?.trim() || "Setează deadline-ul în Builder";
}

function templateName(key: string) {
  const labels: Record<string, string> = {
    basic: "VELORA Basic",
    sage: "Sage Atelier",
    flora: "Rose Garden",
    epoque: "Pearl Editorial",
    noir: "Noir Héritage",
  };

  return labels[key] ?? key;
}

function initials(value: string) {
  const chunks = value
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  return (
    chunks
      .slice(0, 2)
      .map((chunk) => chunk[0]?.toUpperCase())
      .join("") || "IN"
  );
}

function statusLabel(
  status: GuestsPartyModel["rsvpStatus"]
) {
  if (status === "confirmed") {
    return "Confirmat";
  }

  if (status === "declined") {
    return "Nu participă";
  }

  return "În așteptare";
}

function guestStatusLabel(
  status: GuestsGuestModel["attendanceStatus"]
) {
  if (status === "attending") {
    return "Participă";
  }

  if (status === "not_attending") {
    return "Nu participă";
  }

  return "În așteptare";
}

function guestTypeLabel(
  type: GuestsGuestModel["guestType"]
) {
  if (type === "child") {
    return "Copil";
  }

  if (type === "infant") {
    return "Bebeluș";
  }

  return "Adult";
}

function csvCell(value: string | number | null) {
  const text = String(value ?? "");

  if (/[",\n]/.test(text)) {
    return `"${text.replaceAll('"', '""')}"`;
  }

  return text;
}

function CopyIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-4 w-4"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      aria-hidden="true"
    >
      <rect x="8" y="8" width="11" height="11" rx="2" />
      <path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2" />
    </svg>
  );
}

function ExternalIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-4 w-4"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      aria-hidden="true"
    >
      <path d="M14 5h5v5" />
      <path d="m19 5-9 9" />
      <path d="M19 13v5a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1h5" />
    </svg>
  );
}

function SearchIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-4 w-4"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      aria-hidden="true"
    >
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.5-3.5" />
    </svg>
  );
}

export default function GuestsRsvpShell({
  weddingId,
  coupleName,
  eventDate,
  city,
  slug,
  invitationPublished,
  templateKey,
  rsvpDeadlineDate,
  rsvpDeadlineText,
  initialParties,
}: GuestsRsvpShellProps) {
  const [parties, setParties] =
    useState<GuestsPartyModel[]>(initialParties);
  const [query, setQuery] = useState("");
  const [filter, setFilter] =
    useState<FilterKey>("all");
  const [sort, setSort] =
    useState<SortKey>("recent");
  const [expandedPartyId, setExpandedPartyId] =
    useState<string | null>(null);

  const [partyDrawerOpen, setPartyDrawerOpen] =
    useState(false);
  const [partyForm, setPartyForm] =
    useState<PartyForm>(EMPTY_PARTY_FORM);

  const [guestDrawerOpen, setGuestDrawerOpen] =
    useState(false);
  const [guestForm, setGuestForm] =
    useState<GuestForm | null>(null);

  const [submitting, setSubmitting] =
    useState(false);
  const [importOpen, setImportOpen] =
    useState(false);
  const [selectedPartyIds, setSelectedPartyIds] =
    useState<string[]>([]);
  const [bulkStatus, setBulkStatus] =
    useState<GuestsPartyModel["rsvpStatus"]>("pending");
  const [bulkBusy, setBulkBusy] = useState(false);
  const [toast, setToast] = useState("");

  useEffect(() => {
    if (!partyDrawerOpen && !guestDrawerOpen) {
      return;
    }

    const previousOverflow = document.body.style.overflow;
    const previousOverscroll = document.body.style.overscrollBehavior;

    document.body.style.overflow = "hidden";
    document.body.style.overscrollBehavior = "none";

    return () => {
      document.body.style.overflow = previousOverflow;
      document.body.style.overscrollBehavior = previousOverscroll;
    };
  }, [partyDrawerOpen, guestDrawerOpen]);

  const invitationPath =
    invitationPublished && slug
      ? `/invite/${encodeURIComponent(slug)}`
      : null;

  const stats = useMemo(() => {
    const invitedCapacity = parties.reduce(
      (sum, party) => sum + party.capacity,
      0
    );

    const confirmed = parties.reduce(
      (sum, party) =>
        sum +
        party.guests.filter(
          (guest) =>
            guest.attendanceStatus === "attending"
        ).length,
      0
    );

    const pending = parties
      .filter(
        (party) => party.rsvpStatus === "pending"
      )
      .reduce(
        (sum, party) => sum + party.capacity,
        0
      );

    const declined = Math.max(
      0,
      invitedCapacity - confirmed - pending
    );

    const unseated = parties.reduce(
      (sum, party) =>
        sum +
        party.guests.filter(
          (guest) =>
            guest.attendanceStatus === "attending" &&
            !guest.tableName
        ).length,
      0
    );

    const responded = confirmed + declined;
    const responseRate =
      invitedCapacity > 0
        ? Math.round(
            (responded / invitedCapacity) * 100
          )
        : 0;

    return {
      invitedCapacity,
      confirmed,
      pending,
      declined,
      unseated,
      responseRate,
    };
  }, [parties]);

  const visibleParties = useMemo(() => {
    const normalizedQuery = query
      .trim()
      .toLocaleLowerCase("ro");

    const rank: Record<
      GuestsPartyModel["rsvpStatus"],
      number
    > = {
      confirmed: 0,
      pending: 1,
      declined: 2,
    };

    const result = parties.filter((party) => {
      const haystack = [
        party.displayName,
        party.email ?? "",
        party.phone ?? "",
        ...party.guests.map(
          (guest) => guest.fullName
        ),
      ]
        .join(" ")
        .toLocaleLowerCase("ro");

      const textMatches =
        !normalizedQuery ||
        haystack.includes(normalizedQuery);

      const unseated = party.guests.some(
        (guest) =>
          guest.attendanceStatus === "attending" &&
          !guest.tableName
      );

      const filterMatches =
        filter === "all" ||
        filter === party.rsvpStatus ||
        (filter === "unseated" && unseated);

      return textMatches && filterMatches;
    });

    return [...result].sort((a, b) => {
      if (sort === "name") {
        return a.displayName.localeCompare(
          b.displayName,
          "ro"
        );
      }

      if (sort === "status") {
        return (
          rank[a.rsvpStatus] -
            rank[b.rsvpStatus] ||
          a.displayName.localeCompare(
            b.displayName,
            "ro"
          )
        );
      }

      if (sort === "unseated") {
        const aCount = a.guests.filter(
          (guest) =>
            guest.attendanceStatus === "attending" &&
            !guest.tableName
        ).length;
        const bCount = b.guests.filter(
          (guest) =>
            guest.attendanceStatus === "attending" &&
            !guest.tableName
        ).length;

        return (
          bCount - aCount ||
          a.displayName.localeCompare(
            b.displayName,
            "ro"
          )
        );
      }

      return (
        new Date(b.updatedAt).getTime() -
        new Date(a.updatedAt).getTime()
      );
    });
  }, [filter, parties, query, sort]);

  const selectedPartyIdSet = useMemo(
    () => new Set(selectedPartyIds),
    [selectedPartyIds]
  );

  const selectedParties = useMemo(
    () =>
      parties.filter((party) =>
        selectedPartyIdSet.has(party.id)
      ),
    [parties, selectedPartyIdSet]
  );

  const allVisibleSelected =
    visibleParties.length > 0 &&
    visibleParties.every((party) =>
      selectedPartyIdSet.has(party.id)
    );

  function showToast(message: string) {
    setToast(message);
    window.setTimeout(() => setToast(""), 2200);
  }

  function togglePartySelection(partyId: string) {
    setSelectedPartyIds((current) =>
      current.includes(partyId)
        ? current.filter((id) => id !== partyId)
        : [...current, partyId]
    );
  }

  function toggleVisibleSelection() {
    const visibleIds = visibleParties.map(
      (party) => party.id
    );

    setSelectedPartyIds((current) => {
      if (allVisibleSelected) {
        return current.filter(
          (id) => !visibleIds.includes(id)
        );
      }

      return Array.from(
        new Set([...current, ...visibleIds])
      );
    });
  }

  function clearSelection() {
    setSelectedPartyIds([]);
  }

  async function runBulkStatus() {
    if (selectedPartyIds.length === 0) {
      return;
    }

    const label = statusLabel(bulkStatus);
    const confirmed = window.confirm(
      `Schimbi statusul RSVP pentru ${selectedPartyIds.length} ${
        selectedPartyIds.length === 1
          ? "invitație"
          : "invitații"
      } în „${label}”?`
    );

    if (!confirmed) {
      return;
    }

    setBulkBusy(true);

    try {
      const response = await fetch(
        `/api/weddings/${weddingId}/guests/bulk`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            action: "status",
            partyIds: selectedPartyIds,
            status: bulkStatus,
          }),
        }
      );

      const result = await response.json();

      if (!response.ok || !result.ok) {
        throw new Error(
          result.error ??
            "Statusul nu a putut fi actualizat."
        );
      }

      showToast(
        `${selectedPartyIds.length} ${
          selectedPartyIds.length === 1
            ? "invitație actualizată"
            : "invitații actualizate"
        }.`
      );
      clearSelection();
      window.setTimeout(() =>
        window.location.reload(), 450
      );
    } catch (error) {
      showToast(
        error instanceof Error
          ? error.message
          : "A apărut o eroare."
      );
    } finally {
      setBulkBusy(false);
    }
  }

  async function deleteSelectedParties() {
    if (selectedPartyIds.length === 0) {
      return;
    }

    const confirmed = window.confirm(
      `Ștergi definitiv ${selectedPartyIds.length} ${
        selectedPartyIds.length === 1
          ? "invitație selectată"
          : "invitații selectate"
      }? Persoanele și istoricul RSVP aferent vor fi șterse.`
    );

    if (!confirmed) {
      return;
    }

    setBulkBusy(true);

    try {
      const response = await fetch(
        `/api/weddings/${weddingId}/guests/bulk`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            action: "delete",
            partyIds: selectedPartyIds,
          }),
        }
      );

      const result = await response.json();

      if (!response.ok || !result.ok) {
        throw new Error(
          result.error ??
            "Selecția nu a putut fi ștearsă."
        );
      }

      setParties((current) =>
        current.filter(
          (party) =>
            !selectedPartyIdSet.has(party.id)
        )
      );
      clearSelection();
      showToast(
        `${result.deletedCount ?? selectedPartyIds.length} ${
          (result.deletedCount ?? selectedPartyIds.length) === 1
            ? "invitație ștearsă"
            : "invitații șterse"
        }.`
      );
    } catch (error) {
      showToast(
        error instanceof Error
          ? error.message
          : "A apărut o eroare."
      );
    } finally {
      setBulkBusy(false);
    }
  }

  function openNewParty() {
    setPartyForm(EMPTY_PARTY_FORM);
    setPartyDrawerOpen(true);
    setGuestDrawerOpen(false);
  }

  function openEditParty(party: GuestsPartyModel) {
    setPartyForm({
      id: party.id,
      displayName: party.displayName,
      email: party.email ?? "",
      phone: party.phone ?? "",
      capacity: party.capacity,
      rsvpStatus: party.rsvpStatus,
      notes: party.notes ?? "",
    });
    setPartyDrawerOpen(true);
    setGuestDrawerOpen(false);
  }

  function openGuest(
    party: GuestsPartyModel,
    guest: GuestsGuestModel
  ) {
    setGuestForm({
      partyId: party.id,
      guestId: guest.id,
      fullName: guest.fullName,
      attendanceStatus: guest.attendanceStatus,
      guestType: guest.guestType,
      menuChoice: guest.menuChoice ?? "",
      allergies: guest.allergies ?? "",
    });
    setGuestDrawerOpen(true);
    setPartyDrawerOpen(false);
  }

  function normalizePartyResponse(
    result: {
      party?: Record<string, unknown>;
      guests?: Record<string, unknown>[];
    },
    fallback?: GuestsPartyModel
  ): GuestsPartyModel | null {
    const party = result.party;
    if (!party) {
      return null;
    }

    const guests =
      result.guests?.map((guest) => {
        const previous = fallback?.guests.find(
          (item) => item.id === guest.id
        );

        return {
          id: String(guest.id),
          fullName: String(guest.full_name ?? ""),
          attendanceStatus: String(
            guest.attendance_status ?? "pending"
          ) as GuestsGuestModel["attendanceStatus"],
          guestType: String(
            guest.guest_type ?? "adult"
          ) as GuestsGuestModel["guestType"],
          menuChoice:
            typeof guest.menu_choice === "string"
              ? guest.menu_choice
              : null,
          allergies:
            typeof guest.allergies === "string"
              ? guest.allergies
              : null,
          plusOne: Boolean(guest.plus_one),
          tableName:
            String(guest.attendance_status ?? "pending") === "attending"
              ? previous?.tableName ?? null
              : null,
          updatedAt: String(
            guest.updated_at ??
              new Date().toISOString()
          ),
        };
      }) ?? [];

    return {
      id: String(party.id),
      displayName: String(party.display_name ?? ""),
      email:
        typeof party.email === "string"
          ? party.email
          : null,
      phone:
        typeof party.phone === "string"
          ? party.phone
          : null,
      capacity: Number(party.capacity ?? 1),
      rsvpStatus: String(
        party.rsvp_status ?? "pending"
      ) as GuestsPartyModel["rsvpStatus"],
      notes:
        typeof party.notes === "string"
          ? party.notes
          : null,
      inviteToken: String(party.invite_token ?? ""),
      lastResponseAt:
        typeof party.last_response_at === "string"
          ? party.last_response_at
          : null,
      createdAt: String(
        party.created_at ??
          fallback?.createdAt ??
          new Date().toISOString()
      ),
      updatedAt: String(
        party.updated_at ?? new Date().toISOString()
      ),
      guests,
    };
  }

  async function saveParty() {
    if (!partyForm.displayName.trim()) {
      showToast("Completează numele invitatului.");
      return;
    }

    setSubmitting(true);

    try {
      const editing = Boolean(partyForm.id);
      const response = await fetch(
        `/api/weddings/${weddingId}/guests`,
        {
          method: editing ? "PATCH" : "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            partyId: partyForm.id,
            displayName: partyForm.displayName,
            email: partyForm.email,
            phone: partyForm.phone,
            capacity: partyForm.capacity,
            rsvpStatus: partyForm.rsvpStatus,
            notes: partyForm.notes,
          }),
        }
      );

      const result = await response.json();

      if (!response.ok || !result.ok) {
        throw new Error(
          result.error ??
            "Invitatul nu a putut fi salvat."
        );
      }

      const fallback = partyForm.id
        ? parties.find(
            (party) => party.id === partyForm.id
          )
        : undefined;

      const normalized = normalizePartyResponse(
        result,
        fallback
      );

      if (!normalized) {
        throw new Error(
          "Răspunsul serverului este incomplet."
        );
      }

      setParties((current) =>
        editing
          ? current.map((party) =>
              party.id === normalized.id
                ? normalized
                : party
            )
          : [normalized, ...current]
      );

      setExpandedPartyId(normalized.id);
      setPartyDrawerOpen(false);
      showToast(
        editing
          ? "Invitatul a fost actualizat."
          : "Invitatul a fost adăugat."
      );
    } catch (error) {
      showToast(
        error instanceof Error
          ? error.message
          : "A apărut o eroare."
      );
    } finally {
      setSubmitting(false);
    }
  }

  async function deleteParty() {
    if (!partyForm.id) {
      return;
    }

    const party = parties.find(
      (item) => item.id === partyForm.id
    );

    if (
      !window.confirm(
        `Ștergi „${party?.displayName ?? "acest invitat"}”? Persoanele și răspunsurile lui RSVP vor fi șterse.`
      )
    ) {
      return;
    }

    setSubmitting(true);

    try {
      const response = await fetch(
        `/api/weddings/${weddingId}/guests`,
        {
          method: "DELETE",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            partyId: partyForm.id,
          }),
        }
      );

      const result = await response.json();

      if (!response.ok || !result.ok) {
        throw new Error(
          result.error ??
            "Invitatul nu a putut fi șters."
        );
      }

      setParties((current) =>
        current.filter(
          (item) => item.id !== partyForm.id
        )
      );
      setPartyDrawerOpen(false);
      showToast("Invitatul a fost șters.");
    } catch (error) {
      showToast(
        error instanceof Error
          ? error.message
          : "A apărut o eroare."
      );
    } finally {
      setSubmitting(false);
    }
  }

  async function saveGuest() {
    if (!guestForm?.fullName.trim()) {
      showToast("Completează numele persoanei.");
      return;
    }

    setSubmitting(true);

    try {
      const party = parties.find(
        (item) => item.id === guestForm.partyId
      );

      const response = await fetch(
        `/api/weddings/${weddingId}/guests`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            entity: "guest",
            partyId: guestForm.partyId,
            guestId: guestForm.guestId,
            fullName: guestForm.fullName,
            attendanceStatus:
              guestForm.attendanceStatus,
            guestType: guestForm.guestType,
            menuChoice: guestForm.menuChoice,
            allergies: guestForm.allergies,
          }),
        }
      );

      const result = await response.json();

      if (!response.ok || !result.ok) {
        throw new Error(
          result.error ??
            "Persoana nu a putut fi salvată."
        );
      }

      const normalized = normalizePartyResponse(
        result,
        party
      );

      if (!normalized) {
        throw new Error(
          "Răspunsul serverului este incomplet."
        );
      }

      setParties((current) =>
        current.map((item) =>
          item.id === normalized.id
            ? normalized
            : item
        )
      );

      setGuestDrawerOpen(false);
      showToast("Persoana a fost actualizată.");
    } catch (error) {
      showToast(
        error instanceof Error
          ? error.message
          : "A apărut o eroare."
      );
    } finally {
      setSubmitting(false);
    }
  }

  async function copyPath(path: string, message: string) {
    const url = new URL(
      path,
      window.location.origin
    ).toString();

    try {
      await navigator.clipboard.writeText(url);
    } catch {
      const textarea =
        document.createElement("textarea");
      textarea.value = url;
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand("copy");
      textarea.remove();
    }

    showToast(message);
  }

  function personalPath(party: GuestsPartyModel) {
    if (!invitationPath) {
      return null;
    }

    return `${invitationPath}?guest=${encodeURIComponent(
      party.inviteToken
    )}`;
  }

  function exportPartiesCsv(
    source: GuestsPartyModel[],
    filename: string,
    successMessage: string
  ) {
    const rows: (string | number | null)[][] = [
      [
        "Invitație / grup",
        "Email",
        "Telefon",
        "Locuri",
        "RSVP",
        "Persoană",
        "Tip",
        "Participare",
        "Meniu",
        "Alergii",
        "Masă",
      ],
    ];

    source.forEach((party) => {
      if (party.guests.length === 0) {
        rows.push([
          party.displayName,
          party.email,
          party.phone,
          party.capacity,
          statusLabel(party.rsvpStatus),
          "",
          "",
          "",
          "",
          "",
          "",
        ]);
        return;
      }

      party.guests.forEach((guest) => {
        rows.push([
          party.displayName,
          party.email,
          party.phone,
          party.capacity,
          statusLabel(party.rsvpStatus),
          guest.fullName,
          guestTypeLabel(guest.guestType),
          guestStatusLabel(
            guest.attendanceStatus
          ),
          guest.menuChoice,
          guest.allergies,
          guest.tableName,
        ]);
      });
    });

    const csv =
      "\ufeff" +
      rows
        .map((row) =>
          row.map((cell) => csvCell(cell)).join(",")
        )
        .join("\n");

    const blob = new Blob([csv], {
      type: "text/csv;charset=utf-8",
    });

    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    const objectUrl = link.href;
    link.remove();
    URL.revokeObjectURL(objectUrl);

    showToast(successMessage);
  }

  function exportCsv() {
    exportPartiesCsv(
      parties,
      "velora-invitati-rsvp.csv",
      "Lista a fost exportată."
    );
  }

  function exportSelectedCsv() {
    if (selectedParties.length === 0) {
      return;
    }

    exportPartiesCsv(
      selectedParties,
      "velora-invitati-selectati.csv",
      "Selecția a fost exportată."
    );
  }

  function reminderFor(party: GuestsPartyModel) {
    const path = personalPath(party);

    if (!path) {
      showToast(
        "Publică invitația înainte să trimiți reminder-ul."
      );
      return;
    }

    const url = new URL(
      path,
      window.location.origin
    ).toString();

    const text = `Bună! 🤍 Vă lăsăm din nou invitația noastră. Când aveți un moment, ne puteți confirma participarea direct din invitație:\n\n${url}`;

    navigator.clipboard
      .writeText(text)
      .then(() =>
        showToast(
          "Mesajul reminder a fost copiat."
        )
      )
      .catch(() => showToast("Nu am putut copia mesajul."));
  }

  const filterButtons: {
    key: FilterKey;
    label: string;
  }[] = [
    { key: "all", label: "Toți" },
    { key: "confirmed", label: "Confirmați" },
    { key: "pending", label: "În așteptare" },
    { key: "declined", label: "Nu participă" },
    { key: "unseated", label: "Fără masă" },
  ];

  return (
    <section className="min-h-screen overflow-x-hidden bg-[#f7f4ee] px-3 py-5 text-[#171714] sm:px-5 lg:px-7 lg:py-7">
      <div className="mx-auto max-w-[1540px]">
        <header className="mb-5 flex flex-col justify-between gap-5 xl:flex-row xl:items-end">
          <div className="max-w-[780px]">
            <p className="text-[9px] font-black uppercase tracking-[0.2em] text-[#9a784f]">
              Invitați & RSVP
            </p>

            <h1 className="mt-2 font-serif text-[46px] leading-[0.96] sm:text-[58px]">
              Invitați & RSVP
            </h1>

            <p className="mt-4 max-w-[720px] text-[14px] leading-6 text-[#746d65]">
              Trimite aceeași invitație creată în Invitation Builder.
              Pentru un invitat alegi numele și câte locuri are; persoanele,
              meniurile și alergiile se completează pe măsură ce vine RSVP-ul.
            </p>

            <div className="mt-4 inline-flex max-w-full flex-wrap items-center gap-2 rounded-full border border-[#e2d7c8] bg-[#fffaf2] px-3 py-2 text-[10px] font-bold text-[#7a6750]">
              <span className="rounded-full bg-[#e8ddcc] px-2 py-1 text-[8px] font-black tracking-[0.08em]">
                ACELAȘI TEMPLATE
              </span>
              Linkul general și linkurile personalizate deschid invitația
              publicată din Builder.
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setImportOpen(true)}
              className="min-h-11 rounded-[12px] border border-[#ded6cc] bg-white px-4 text-[12px] font-extrabold"
            >
              ↑ Importă
            </button>

            <button
              type="button"
              onClick={exportCsv}
              className="min-h-11 rounded-[12px] border border-[#ded6cc] bg-white px-4 text-[12px] font-extrabold"
            >
              ↓ Exportă
            </button>

            <button
              type="button"
              onClick={openNewParty}
              className="min-h-11 rounded-[12px] bg-[#171714] px-4 text-[12px] font-extrabold text-white"
            >
              ＋ Adaugă invitat
            </button>
          </div>
        </header>

        <div className="mb-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {[
            {
              label: "LOCURI INVITATE",
              value: stats.invitedCapacity,
              note: `${parties.length} ${
                parties.length === 1
                  ? "invitație creată"
                  : "invitații create"
              }`,
            },
            {
              label: "CONFIRMAȚI",
              value: stats.confirmed,
              note: "Pot fi așezați la mese",
            },
            {
              label: "ÎN AȘTEPTARE",
              value: stats.pending,
              note: "Fără răspuns final",
            },
            {
              label: "NU PARTICIPĂ",
              value: stats.declined,
              note: "Locuri refuzate / nefolosite",
            },
          ].map((stat) => (
            <article
              key={stat.label}
              className="rounded-[16px] border border-[#e5ddd2] bg-white p-4 shadow-[0_8px_24px_rgba(50,40,30,.025)]"
            >
              <span className="text-[9px] font-black tracking-[0.1em] text-[#8a7a66]">
                {stat.label}
              </span>
              <b className="mt-2 block text-[31px] leading-none">
                {stat.value}
              </b>
              <small className="mt-2 block text-[11px] text-[#918980]">
                {stat.note}
              </small>
            </article>
          ))}
        </div>

        {stats.unseated > 0 && (
          <div className="mb-4 flex flex-col gap-3 rounded-[16px] border border-[#efc9c5] bg-[#fff5f3] p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex gap-3">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[#f5d8d4] font-black text-[#a74d47]">
                !
              </span>
              <div>
                <b className="text-[12px] text-[#8d3935]">
                  {stats.unseated === 1
                    ? "1 invitat confirmat nu are încă masă"
                    : `${stats.unseated} invitați confirmați nu au încă masă`}
                </b>
                <p className="mt-1 text-[11px] leading-5 text-[#9b625d]">
                  Vor fi folosiți automat de Planul Meselor.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setFilter("unseated")}
              className="min-h-9 rounded-[10px] border border-[#e7b8b3] bg-white px-3 text-[10px] font-black text-[#963f3a]"
            >
              Vezi invitații
            </button>
          </div>
        )}

        <div className="grid gap-4 xl:grid-cols-[minmax(0,1.5fr)_minmax(330px,.65fr)]">
          <section className="overflow-hidden rounded-[18px] border border-[#e5ddd2] bg-white shadow-[0_10px_30px_rgba(62,47,30,.035)]">
            <div className="flex flex-col justify-between gap-3 border-b border-[#eee8df] p-4 sm:flex-row sm:items-start sm:p-5">
              <div>
                <h2 className="font-serif text-[30px] leading-none">
                  Invitațiile trimise
                </h2>
                <p className="mt-2 max-w-[700px] text-[11px] leading-5 text-[#857c73]">
                  Fiecare grup are un token unic. Linkul personalizat folosește
                  aceeași invitație, dar identifică destinatarul pentru RSVP.
                </p>
              </div>

              <select
                value={sort}
                onChange={(event) =>
                  setSort(event.target.value as SortKey)
                }
                className="h-10 rounded-[11px] border border-[#e0d8ce] bg-white px-3 text-[11px] font-bold outline-none"
              >
                <option value="recent">Actualizate recent</option>
                <option value="name">Nume A–Z</option>
                <option value="status">Status RSVP</option>
                <option value="unseated">Fără masă primele</option>
              </select>
            </div>

            <div className="border-b border-[#eee8df] p-4 sm:p-5">
              <div className="relative">
                <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#978c81]">
                  <SearchIcon />
                </span>
                <input
                  value={query}
                  onChange={(event) =>
                    setQuery(event.target.value)
                  }
                  placeholder="Caută familie, nume, email, telefon..."
                  className="h-11 w-full rounded-[12px] border border-[#dfd7cd] bg-white pl-10 pr-3 text-[12px] outline-none focus:border-[#c8ad83]"
                />
              </div>

              <div className="mt-3 flex flex-wrap gap-2 sm:flex-nowrap sm:overflow-x-auto sm:pb-1 sm:[scrollbar-width:none] sm:[&::-webkit-scrollbar]:hidden">
                {filterButtons.map((item) => (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => setFilter(item.key)}
                    className={`min-h-9 shrink-0 rounded-full border px-3 text-[10px] font-black transition ${
                      filter === item.key
                        ? "border-[#171714] bg-[#171714] text-white"
                        : "border-[#dfd7cd] bg-white text-[#6e665f]"
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>

              {visibleParties.length > 0 && (
                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[#eee8df] pt-3">
                  <button
                    type="button"
                    onClick={toggleVisibleSelection}
                    className="inline-flex min-h-9 items-center gap-2 rounded-[10px] border border-[#dfd7cd] bg-[#fbf9f6] px-3 text-[9px] font-black text-[#665f57]"
                  >
                    <span
                      className={`grid h-4 w-4 place-items-center rounded-[4px] border text-[9px] ${
                        allVisibleSelected
                          ? "border-[#171714] bg-[#171714] text-white"
                          : "border-[#cfc5ba] bg-white"
                      }`}
                    >
                      {allVisibleSelected ? "✓" : ""}
                    </span>
                    {allVisibleSelected
                      ? "Deselectează vizibile"
                      : `Selectează toate (${visibleParties.length})`}
                  </button>

                  {selectedPartyIds.length > 0 && (
                    <span className="text-[9px] font-black text-[#7c7166]">
                      {selectedPartyIds.length} {
                        selectedPartyIds.length === 1
                          ? "invitație selectată"
                          : "invitații selectate"
                      }
                    </span>
                  )}
                </div>
              )}
            </div>

            <div className="grid gap-2 p-4 sm:p-5">
              {visibleParties.length === 0 ? (
                <div className="rounded-[16px] border border-dashed border-[#ddd2c5] bg-[#fcfaf7] px-5 py-12 text-center">
                  <b className="font-serif text-[25px]">
                    {parties.length === 0
                      ? "Adaugă primul invitat"
                      : "Niciun rezultat"}
                  </b>
                  <p className="mx-auto mt-2 max-w-md text-[11px] leading-5 text-[#8a8178]">
                    {parties.length === 0
                      ? "Creează o persoană, un cuplu sau o familie. Linkul personalizat va fi generat automat."
                      : "Schimbă filtrul sau caută după alt nume."}
                  </p>

                  {parties.length === 0 && (
                    <button
                      type="button"
                      onClick={openNewParty}
                      className="mt-4 min-h-10 rounded-[11px] bg-[#171714] px-4 text-[11px] font-black text-white"
                    >
                      ＋ Adaugă invitat
                    </button>
                  )}
                </div>
              ) : (
                visibleParties.map((party) => {
                  const expanded =
                    expandedPartyId === party.id;
                  const attending =
                    party.guests.filter(
                      (guest) =>
                        guest.attendanceStatus ===
                        "attending"
                    );
                  const unseated =
                    attending.filter(
                      (guest) => !guest.tableName
                    ).length;

                  return (
                    <article
                      key={party.id}
                      className={`overflow-hidden rounded-[15px] border bg-white transition ${
                        selectedPartyIdSet.has(party.id)
                          ? "border-[#b99b67] ring-2 ring-[#b99b67]/10"
                          : "border-[#e7e0d7]"
                      }`}
                    >
                      <div className="flex items-stretch">
                        <button
                          type="button"
                          aria-label={
                            selectedPartyIdSet.has(party.id)
                              ? `Deselectează ${party.displayName}`
                              : `Selectează ${party.displayName}`
                          }
                          onClick={() =>
                            togglePartySelection(party.id)
                          }
                          className={`grid w-11 shrink-0 place-items-center border-r transition ${
                            selectedPartyIdSet.has(party.id)
                              ? "border-[#d8c6a8] bg-[#fbf5e9]"
                              : "border-[#eee8df] bg-[#fcfbf9] hover:bg-[#f7f2eb]"
                          }`}
                        >
                          <span
                            className={`grid h-5 w-5 place-items-center rounded-[5px] border text-[10px] font-black ${
                              selectedPartyIdSet.has(party.id)
                                ? "border-[#171714] bg-[#171714] text-white"
                                : "border-[#cfc5ba] bg-white text-transparent"
                            }`}
                          >
                            ✓
                          </span>
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            setExpandedPartyId(
                              expanded ? null : party.id
                            )
                          }
                          className="grid flex-1 grid-cols-[minmax(0,1fr)_auto] items-center gap-3 p-3 text-left lg:grid-cols-[minmax(0,1.3fr)_.7fr_.55fr_.65fr_34px]"
                        >
                        <div className="flex min-w-0 items-center gap-3">
                          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-[13px] bg-[#f1e9de] text-[11px] font-black text-[#725b3f]">
                            {initials(party.displayName)}
                          </span>
                          <div className="min-w-0">
                            <b className="block truncate text-[13px]">
                              {party.displayName}
                            </b>
                            <small className="mt-1 block truncate text-[10px] text-[#91877d]">
                              {party.email ||
                                party.phone ||
                                "Fără date de contact"}
                            </small>
                          </div>
                        </div>

                        <div className="hidden lg:block">
                          <span className="text-[8px] font-black tracking-[0.08em] text-[#978b7f]">
                            RSVP
                          </span>
                          <div className="mt-1">
                            <span
                              className={`inline-flex min-h-7 items-center rounded-full px-2.5 text-[9px] font-black ${
                                party.rsvpStatus ===
                                "confirmed"
                                  ? "bg-[#edf7f0] text-[#44735a]"
                                  : party.rsvpStatus ===
                                      "declined"
                                    ? "bg-[#fff0ef] text-[#a24f49]"
                                    : "bg-[#f3efe8] text-[#776d62]"
                              }`}
                            >
                              {statusLabel(
                                party.rsvpStatus
                              )}
                            </span>
                          </div>
                        </div>

                        <div className="hidden lg:block">
                          <span className="text-[8px] font-black tracking-[0.08em] text-[#978b7f]">
                            INVITAȚIE
                          </span>
                          <b className="mt-1 block text-[11px]">
                            {attending.length} /{" "}
                            {party.capacity}
                          </b>
                        </div>

                        <div className="hidden lg:block">
                          <span className="text-[8px] font-black tracking-[0.08em] text-[#978b7f]">
                            AȘEZARE
                          </span>
                          <b
                            className={`mt-1 block text-[11px] ${
                              unseated
                                ? "text-[#a65049]"
                                : ""
                            }`}
                          >
                            {party.rsvpStatus !==
                            "confirmed"
                              ? "—"
                              : unseated
                                ? `${unseated} fără masă`
                                : "Complet"}
                          </b>
                        </div>

                        <span className="grid h-8 w-8 place-items-center rounded-full border border-[#e3dbd1] text-[12px]">
                          {expanded ? "⌃" : "⌄"}
                        </span>
                        </button>
                      </div>

                      <div className="border-t border-[#eee8df] px-3 py-2 lg:hidden">
                        <div className="flex flex-wrap gap-2 text-[9px] font-bold">
                          <span className="rounded-full bg-[#f3efe8] px-2 py-1">
                            {statusLabel(
                              party.rsvpStatus
                            )}
                          </span>
                          <span className="rounded-full bg-[#f3efe8] px-2 py-1">
                            {attending.length}/
                            {party.capacity} confirmați
                          </span>
                          {unseated > 0 && (
                            <span className="rounded-full bg-[#fff0ef] px-2 py-1 text-[#9a4a45]">
                              {unseated} fără masă
                            </span>
                          )}
                        </div>
                      </div>

                      {expanded && (
                        <div className="border-t border-[#eee8df] bg-[#fcfbf9]">
                          {party.guests.length ===
                          0 ? (
                            <div className="px-4 py-5 text-[11px] leading-5 text-[#847b72]">
                              {party.rsvpStatus ===
                              "pending"
                                ? "Persoanele vor apărea aici după ce destinatarul completează RSVP-ul. Nu trebuie să adaugi membrii familiei în avans."
                                : "Nu există încă persoane individuale în această invitație."}
                            </div>
                          ) : (
                            <div>
                              <div className="hidden grid-cols-[1.3fr_.55fr_.7fr_.8fr_.6fr_40px] gap-3 border-b border-[#eee8df] px-4 py-2 text-[8px] font-black uppercase tracking-[0.08em] text-[#988d82] lg:grid">
                                <span>Persoană</span>
                                <span>Tip</span>
                                <span>Meniu</span>
                                <span>Alergii</span>
                                <span>Masă</span>
                                <span />
                              </div>

                              {party.guests.map(
                                (guest) => (
                                  <div
                                    key={guest.id}
                                    className="grid gap-2 border-b border-[#eee8df] px-4 py-3 last:border-b-0 lg:grid-cols-[1.3fr_.55fr_.7fr_.8fr_.6fr_40px] lg:items-center"
                                  >
                                    <div>
                                      <b className="text-[11px]">
                                        {guest.fullName}
                                      </b>
                                      <small className="mt-1 block text-[9px] text-[#8d8379]">
                                        {guestStatusLabel(
                                          guest.attendanceStatus
                                        )}
                                      </small>
                                    </div>
                                    <div className="text-[10px]">
                                      <span className="mr-1 text-[#988d82] lg:hidden">
                                        Tip:
                                      </span>
                                      {guestTypeLabel(
                                        guest.guestType
                                      )}
                                    </div>
                                    <div className="text-[10px]">
                                      <span className="mr-1 text-[#988d82] lg:hidden">
                                        Meniu:
                                      </span>
                                      {guest.menuChoice ||
                                        "—"}
                                    </div>
                                    <div className="text-[10px]">
                                      <span className="mr-1 text-[#988d82] lg:hidden">
                                        Alergii:
                                      </span>
                                      {guest.allergies ||
                                        "—"}
                                    </div>
                                    <div
                                      className={`text-[10px] ${
                                        guest.attendanceStatus ===
                                          "attending" &&
                                        !guest.tableName
                                          ? "font-bold text-[#a65049]"
                                          : ""
                                      }`}
                                    >
                                      <span className="mr-1 text-[#988d82] lg:hidden">
                                        Masă:
                                      </span>
                                      {guest.attendanceStatus !==
                                      "attending"
                                        ? "—"
                                        : guest.tableName ||
                                          "Fără masă"}
                                    </div>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        openGuest(
                                          party,
                                          guest
                                        )
                                      }
                                      className="h-8 rounded-[9px] border border-[#e2d9cf] bg-white text-[10px] font-black"
                                    >
                                      •••
                                    </button>
                                  </div>
                                )
                              )}
                            </div>
                          )}

                          <div className="flex flex-col gap-2 border-t border-[#eee8df] px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
                            <small className="text-[9px] text-[#8b8279]">
                              {party.rsvpStatus ===
                              "pending"
                                ? "În așteptarea răspunsului"
                                : `Actualizat · ${formatShortDate(
                                    party.lastResponseAt ??
                                      party.updatedAt
                                  )}`}
                            </small>

                            <div className="flex flex-wrap gap-2">
                              <button
                                type="button"
                                onClick={() =>
                                  openEditParty(party)
                                }
                                className="min-h-9 rounded-[10px] border border-[#dfd7cd] bg-white px-3 text-[9px] font-black"
                              >
                                Editează invitatul
                              </button>

                              {party.rsvpStatus ===
                                "pending" && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    reminderFor(party)
                                  }
                                  className="min-h-9 rounded-[10px] bg-[#171714] px-3 text-[9px] font-black text-white"
                                >
                                  Copiază reminder
                                </button>
                              )}

                              {party.rsvpStatus ===
                                "confirmed" &&
                                stats.unseated > 0 && (
                                  <Link
                                    href={`/app/weddings/${weddingId}/seating`}
                                    className="inline-flex min-h-9 items-center rounded-[10px] bg-[#171714] px-3 text-[9px] font-black text-white"
                                  >
                                    Planul Meselor →
                                  </Link>
                                )}
                            </div>
                          </div>
                        </div>
                      )}
                    </article>
                  );
                })
              )}
            </div>
          </section>

          <aside className="grid content-start gap-4">
            <section className="rounded-[18px] border border-[#e5ddd2] bg-white p-5 shadow-[0_10px_30px_rgba(62,47,30,.035)]">
              <h2 className="font-serif text-[30px] leading-none">
                Starea RSVP
              </h2>
              <p className="mt-2 text-[11px] leading-5 text-[#857c73]">
                Rezumatul răspunsurilor pentru eveniment.
              </p>

              <div className="mt-5 flex items-center gap-5">
                <div
                  className="grid h-[132px] w-[132px] shrink-0 place-items-center rounded-full"
                  style={{
                    background: `conic-gradient(#3f7b60 0 ${
                      stats.invitedCapacity
                        ? (stats.confirmed /
                            stats.invitedCapacity) *
                          100
                        : 0
                    }%, #bd5b54 0 ${
                      stats.invitedCapacity
                        ? ((stats.confirmed +
                            stats.declined) /
                            stats.invitedCapacity) *
                          100
                        : 0
                    }%, #eadfcd 0 100%)`,
                  }}
                >
                  <div className="grid h-[92px] w-[92px] place-items-center rounded-full bg-white text-center">
                    <div>
                      <b className="block text-[24px]">
                        {stats.responseRate}%
                      </b>
                      <span className="text-[7px] font-black tracking-[0.08em] text-[#8c8278]">
                        AU RĂSPUNS
                      </span>
                    </div>
                  </div>
                </div>

                <div className="min-w-0 flex-1 space-y-3 text-[10px]">
                  <div className="flex justify-between gap-3">
                    <span>● Confirmați</span>
                    <b>{stats.confirmed}</b>
                  </div>
                  <div className="flex justify-between gap-3">
                    <span>● Nu participă</span>
                    <b>{stats.declined}</b>
                  </div>
                  <div className="flex justify-between gap-3">
                    <span>● În așteptare</span>
                    <b>{stats.pending}</b>
                  </div>
                </div>
              </div>

              <div className="mt-5 rounded-[14px] border border-[#e7ded2] bg-[#fbf8f3] p-4">
                <span className="text-[8px] font-black tracking-[0.1em] text-[#92754f]">
                  DEADLINE RSVP
                </span>
                <b className="mt-2 block text-[13px]">
                  {formatDeadline(
                    rsvpDeadlineDate,
                    rsvpDeadlineText
                  )}
                </b>
                <p className="mt-2 text-[10px] leading-5 text-[#847b72]">
                  {stats.pending === 1
                    ? "1 loc este încă în așteptarea unui răspuns."
                    : `${stats.pending} locuri sunt încă în așteptarea unui răspuns.`}
                </p>
              </div>
            </section>

            <section className="rounded-[18px] border border-[#e5ddd2] bg-white p-5 shadow-[0_10px_30px_rgba(62,47,30,.035)]">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="font-serif text-[28px] leading-none">
                    Invitația principală
                  </h2>
                  <p className="mt-2 text-[11px] leading-5 text-[#857c73]">
                    Exact invitația publicată din Builder.
                  </p>
                </div>

                <span
                  className={`rounded-full px-2.5 py-1.5 text-[8px] font-black ${
                    invitationPublished
                      ? "bg-[#edf7f0] text-[#44735a]"
                      : "bg-[#f3efe8] text-[#776d62]"
                  }`}
                >
                  {invitationPublished
                    ? "● PUBLICATĂ"
                    : "DRAFT"}
                </span>
              </div>

              <div className="mt-4 rounded-[15px] bg-[#201e1b] p-5 text-white">
                <span className="text-[8px] font-black tracking-[0.13em] text-[#c7a865]">
                  {templateName(
                    templateKey
                  ).toUpperCase()}
                </span>
                <b className="mt-3 block font-serif text-[28px]">
                  {coupleName}
                </b>
                <small className="mt-2 block text-[10px] text-white/55">
                  {formatEventDate(eventDate)}
                  {city ? ` · ${city}` : ""}
                </small>
              </div>

              {invitationPath ? (
                <>
                  <div className="mt-4 rounded-[13px] border border-[#e5ddd2] bg-[#fbf9f6] p-3">
                    <span className="text-[8px] font-black tracking-[0.08em] text-[#94887b]">
                      LINK GENERAL
                    </span>
                    <code className="mt-2 block break-all text-[10px] font-bold">
                      {invitationPath}
                    </code>
                  </div>

                  <div className="mt-3 grid gap-2 sm:grid-cols-2 xl:grid-cols-1 2xl:grid-cols-2">
                    <a
                      href={invitationPath}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex min-h-10 items-center justify-center gap-2 rounded-[11px] border border-[#ded6cc] bg-white px-3 text-[10px] font-black"
                    >
                      <ExternalIcon />
                      Vezi invitația
                    </a>

                    <button
                      type="button"
                      onClick={() =>
                        copyPath(
                          invitationPath,
                          "Linkul general a fost copiat."
                        )
                      }
                      className="inline-flex min-h-10 items-center justify-center gap-2 rounded-[11px] bg-[#171714] px-3 text-[10px] font-black text-white"
                    >
                      <CopyIcon />
                      Copiază linkul
                    </button>
                  </div>
                </>
              ) : (
                <div className="mt-4 rounded-[14px] border border-[#e4d8c8] bg-[#fffaf2] p-4">
                  <b className="text-[11px]">
                    Invitația nu este publicată.
                  </b>
                  <p className="mt-1 text-[10px] leading-5 text-[#85796b]">
                    Poți adăuga invitați acum, dar linkurile lor vor deveni
                    utilizabile după publicare.
                  </p>
                  <Link
                    href={`/app/weddings/${weddingId}/invitation`}
                    className="mt-3 inline-flex min-h-9 items-center rounded-[10px] bg-[#171714] px-3 text-[9px] font-black text-white"
                  >
                    Deschide Builder
                  </Link>
                </div>
              )}
            </section>

            <section className="rounded-[18px] border border-[#e5ddd2] bg-white p-5 shadow-[0_10px_30px_rgba(62,47,30,.035)]">
              <h2 className="font-serif text-[28px] leading-none">
                Acțiuni rapide
              </h2>
              <p className="mt-2 text-[11px] leading-5 text-[#857c73]">
                Continuă organizarea folosind datele reale din lista de invitați.
              </p>

              <div className="mt-4 space-y-2">
                <Link
                  href={`/app/weddings/${weddingId}/seating`}
                  className="flex min-h-[62px] items-center justify-between gap-3 rounded-[13px] border border-[#e7dfd5] px-3 py-2 transition hover:bg-[#fbf8f3]"
                >
                  <div>
                    <b className="text-[11px]">Planul Meselor</b>
                    <p className="mt-1 text-[9px] leading-4 text-[#887f76]">
                      {stats.confirmed === 1
                        ? "1 invitat confirmat este disponibil pentru așezare."
                        : `${stats.confirmed} invitați confirmați sunt disponibili pentru așezare.`}
                    </p>
                  </div>
                  <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full border border-[#e2d9cf] text-[13px]">
                    →
                  </span>
                </Link>

                <Link
                  href={`/app/weddings/${weddingId}/qr`}
                  className="flex min-h-[62px] items-center justify-between gap-3 rounded-[13px] border border-[#e7dfd5] px-3 py-2 transition hover:bg-[#fbf8f3]"
                >
                  <div>
                    <b className="text-[11px]">QR Seating</b>
                    <p className="mt-1 text-[9px] leading-4 text-[#887f76]">
                      {stats.unseated > 0
                        ? `${stats.unseated} invitați trebuie așezați înainte de activare.`
                        : "Lista este pregătită pentru următorii pași de seating."}
                    </p>
                  </div>
                  <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full border border-[#e2d9cf] text-[13px]">
                    →
                  </span>
                </Link>

                <button
                  type="button"
                  onClick={exportCsv}
                  className="flex min-h-[62px] w-full items-center justify-between gap-3 rounded-[13px] border border-[#e7dfd5] px-3 py-2 text-left transition hover:bg-[#fbf8f3]"
                >
                  <div>
                    <b className="text-[11px]">Export listă</b>
                    <p className="mt-1 text-[9px] leading-4 text-[#887f76]">
                      Exportă invitații, statusurile, meniurile și alergiile în CSV.
                    </p>
                  </div>
                  <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full border border-[#e2d9cf] text-[13px]">
                    ↓
                  </span>
                </button>
              </div>
            </section>
          </aside>
        </div>
      </div>

      {(partyDrawerOpen || guestDrawerOpen) && (
        <button
          type="button"
          aria-label="Închide"
          onClick={() => {
            setPartyDrawerOpen(false);
            setGuestDrawerOpen(false);
          }}
          className="fixed inset-0 z-[140] bg-black/45 backdrop-blur-[3px]"
        />
      )}

      {partyDrawerOpen && (
        <aside
          className="fixed inset-y-0 right-0 z-[150] flex w-full max-w-[520px] flex-col overflow-x-hidden border-l border-[#e5ddd2] bg-[#fffdf9] shadow-[-30px_0_80px_rgba(0,0,0,.18)]"
        >
        <div className="flex items-start justify-between gap-4 border-b border-[#e8e1d7] p-5">
          <div>
            <span className="text-[8px] font-black tracking-[0.12em] text-[#96764f]">
              INVITAT
            </span>
            <h3 className="mt-1 font-serif text-[33px] leading-none">
              {partyForm.id
                ? partyForm.displayName ||
                  "Editează invitat"
                : "Adaugă invitat"}
            </h3>
            <p className="mt-2 text-[10px] leading-5 text-[#837970]">
              Pentru o persoană este suficient numele și 1 loc.
              Pentru un cuplu sau familie mărești capacitatea.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setPartyDrawerOpen(false)}
            className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-[#e2dad1] bg-white text-[18px]"
          >
            ×
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5">
          <div className="rounded-[16px] border border-[#e4dacd] bg-[#fbf7f0] p-4">
            <span className="grid h-8 w-8 place-items-center rounded-full bg-[#171714] text-[11px] font-black text-white">
              1
            </span>
            <b className="mt-3 block text-[12px]">
              Cui trimiți invitația?
            </b>
            <p className="mt-1 text-[9px] leading-4 text-[#857a6f]">
              Poate fi o persoană, un cuplu sau un nume de familie.
            </p>

            <label className="mt-4 block">
              <span className="text-[8px] font-black tracking-[0.08em] text-[#8c8176]">
                NUME INVITAT / ETICHETĂ
              </span>
              <input
                value={partyForm.displayName}
                onChange={(event) =>
                  setPartyForm((current) => ({
                    ...current,
                    displayName: event.target.value,
                  }))
                }
                placeholder="Ex: Daniel Bran"
                className="mt-2 h-11 w-full rounded-[11px] border border-[#ddd3c6] bg-white px-3 text-[12px] outline-none"
              />
            </label>

            <div className="mt-4 flex items-center justify-between gap-4 rounded-[13px] border border-[#e3d8ca] bg-white p-3">
              <div>
                <span className="text-[8px] font-black tracking-[0.08em] text-[#8c8176]">
                  LOCURI DISPONIBILE
                </span>
                <b className="mt-1 block text-[12px]">
                  {partyForm.capacity === 1
                    ? "1 persoană"
                    : `${partyForm.capacity} persoane`}
                </b>
              </div>

              <div className="flex items-center overflow-hidden rounded-[10px] border border-[#ddd3c6]">
                <button
                  type="button"
                  onClick={() =>
                    setPartyForm((current) => ({
                      ...current,
                      capacity: Math.max(
                        1,
                        current.capacity - 1
                      ),
                    }))
                  }
                  className="h-10 w-10 bg-white font-black"
                >
                  −
                </button>
                <b className="grid h-10 w-11 place-items-center border-x border-[#ddd3c6] bg-[#faf7f2] text-[12px]">
                  {partyForm.capacity}
                </b>
                <button
                  type="button"
                  onClick={() =>
                    setPartyForm((current) => ({
                      ...current,
                      capacity: Math.min(
                        12,
                        current.capacity + 1
                      ),
                    }))
                  }
                  className="h-10 w-10 bg-white font-black"
                >
                  ＋
                </button>
              </div>
            </div>
          </div>

          <div className="mt-5">
            <h4 className="text-[12px] font-black">
              Date de contact{" "}
              <span className="font-medium text-[#9a9188]">
                · opțional
              </span>
            </h4>
            <p className="mt-1 text-[9px] leading-4 text-[#857a70]">
              Nu sunt necesare dacă trimiți linkul manual prin WhatsApp,
              Messenger sau SMS.
            </p>

            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              <label>
                <span className="text-[8px] font-black text-[#8c8176]">
                  TELEFON
                </span>
                <input
                  value={partyForm.phone}
                  onChange={(event) =>
                    setPartyForm((current) => ({
                      ...current,
                      phone: event.target.value,
                    }))
                  }
                  placeholder="+40..."
                  className="mt-1.5 h-10 w-full rounded-[10px] border border-[#ddd3c6] px-3 text-[11px]"
                />
              </label>

              <label>
                <span className="text-[8px] font-black text-[#8c8176]">
                  EMAIL
                </span>
                <input
                  value={partyForm.email}
                  onChange={(event) =>
                    setPartyForm((current) => ({
                      ...current,
                      email: event.target.value,
                    }))
                  }
                  placeholder="email@exemplu.ro"
                  className="mt-1.5 h-10 w-full rounded-[10px] border border-[#ddd3c6] px-3 text-[11px]"
                />
              </label>
            </div>
          </div>

          {partyForm.id && (
            <div className="mt-5 rounded-[15px] border border-[#e2d8ca] bg-[#fbf8f3] p-4">
              <h4 className="text-[12px] font-black">
                Link personalizat
              </h4>
              <p className="mt-1 text-[9px] leading-4 text-[#857a70]">
                Folosește aceeași invitație publicată și identifică acest grup
                prin token-ul său unic.
              </p>

              {(() => {
                const party = parties.find(
                  (item) => item.id === partyForm.id
                );
                const path = party
                  ? personalPath(party)
                  : null;

                return path ? (
                  <>
                    <code className="mt-3 block break-all rounded-[10px] border border-[#e3dbd1] bg-white p-3 text-[9px] font-bold">
                      {path}
                    </code>
                    <div className="mt-2 grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          copyPath(
                            path,
                            "Linkul personalizat a fost copiat."
                          )
                        }
                        className="min-h-10 rounded-[10px] bg-[#171714] px-3 text-[9px] font-black text-white"
                      >
                        Copiază linkul
                      </button>
                      <a
                        href={path}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex min-h-10 items-center justify-center rounded-[10px] border border-[#ddd4c8] bg-white px-3 text-[9px] font-black"
                      >
                        Vezi invitația
                      </a>
                    </div>
                  </>
                ) : (
                  <div className="mt-3 rounded-[10px] border border-[#e5d8c6] bg-[#fffaf2] p-3 text-[9px] leading-4 text-[#806d55]">
                    Publică invitația pentru a activa linkul personalizat.
                  </div>
                );
              })()}
            </div>
          )}

          <div className="mt-5">
            <h4 className="text-[12px] font-black">
              Status RSVP
            </h4>
            <p className="mt-1 text-[9px] leading-4 text-[#857a70]">
              De regulă rămâne „În așteptare” până când invitatul răspunde.
            </p>

            <select
              value={partyForm.rsvpStatus}
              onChange={(event) =>
                setPartyForm((current) => ({
                  ...current,
                  rsvpStatus: event.target
                    .value as GuestsPartyModel["rsvpStatus"],
                }))
              }
              className="mt-3 h-11 w-full rounded-[11px] border border-[#ddd3c6] bg-white px-3 text-[11px]"
            >
              <option value="pending">
                În așteptare
              </option>
              <option value="confirmed">
                Confirmat manual
              </option>
              <option value="declined">
                Nu participă
              </option>
            </select>

            <div
              className={`mt-3 rounded-[13px] border p-3 ${
                partyForm.rsvpStatus === "confirmed"
                  ? "border-[#cfe3d4] bg-[#f2f8f3]"
                  : partyForm.rsvpStatus === "declined"
                    ? "border-[#edd2cf] bg-[#fff4f3]"
                    : "border-[#e3dbd1] bg-[#fbf8f3]"
              }`}
            >
              <span className="text-[8px] font-black tracking-[0.08em]">
                {partyForm.rsvpStatus === "confirmed"
                  ? "CONFIRMAT MANUAL"
                  : partyForm.rsvpStatus === "declined"
                    ? "RSVP FINALIZAT"
                    : "RSVP ÎN AȘTEPTARE"}
              </span>
              <b className="mt-1 block text-[11px]">
                {partyForm.rsvpStatus === "confirmed"
                  ? "VELORA creează prima persoană confirmată"
                  : partyForm.rsvpStatus === "declined"
                    ? "Grupul nu participă"
                    : "Invitatul completează persoanele la RSVP"}
              </b>
              <p className="mt-1 text-[9px] leading-4 text-[#7f776f]">
                {partyForm.rsvpStatus === "confirmed"
                  ? "După salvare poți edita persoana individuală din listă."
                  : partyForm.rsvpStatus === "declined"
                    ? "Locurile nu vor fi trimise către Planul Meselor."
                    : "Nu trebuie să adaugi membrii familiei înainte."}
              </p>
            </div>
          </div>

          <label className="mt-5 block">
            <span className="text-[12px] font-black">
              Notițe interne
            </span>
            <textarea
              value={partyForm.notes}
              onChange={(event) =>
                setPartyForm((current) => ({
                  ...current,
                  notes: event.target.value,
                }))
              }
              placeholder="Ex: coleg de serviciu, verișor..."
              className="mt-2 min-h-[100px] w-full resize-y rounded-[11px] border border-[#ddd3c6] p-3 text-[11px] outline-none"
            />
          </label>

          {partyForm.id && (
            <button
              type="button"
              onClick={deleteParty}
              disabled={submitting}
              className="mt-6 min-h-10 rounded-[10px] border border-[#ecd0cd] bg-[#fff6f5] px-3 text-[9px] font-black text-[#a34d47] disabled:opacity-50"
            >
              Șterge invitatul
            </button>
          )}
        </div>

        <div className="grid grid-cols-2 gap-2 border-t border-[#e8e1d7] bg-white p-4">
          <button
            type="button"
            onClick={() => setPartyDrawerOpen(false)}
            className="min-h-11 rounded-[11px] border border-[#ddd4c9] bg-white text-[10px] font-black"
          >
            Renunță
          </button>
          <button
            type="button"
            onClick={saveParty}
            disabled={submitting}
            className="min-h-11 rounded-[11px] bg-[#171714] text-[10px] font-black text-white disabled:opacity-50"
          >
            {submitting
              ? "Se salvează..."
              : "Salvează invitatul"}
          </button>
        </div>
        </aside>
      )}

      {guestDrawerOpen && guestForm && (
        <aside
          className="fixed inset-y-0 right-0 z-[150] flex w-full max-w-[500px] flex-col overflow-x-hidden border-l border-[#e5ddd2] bg-[#fffdf9] shadow-[-30px_0_80px_rgba(0,0,0,.18)]"
        >
        <div className="flex items-start justify-between gap-4 border-b border-[#e8e1d7] p-5">
          <div>
            <span className="text-[8px] font-black tracking-[0.12em] text-[#96764f]">
              PERSOANĂ
            </span>
            <h3 className="mt-1 font-serif text-[33px] leading-none">
              {guestForm?.fullName ||
                "Detalii persoană"}
            </h3>
            <p className="mt-2 text-[10px] leading-5 text-[#837970]">
              Date folosite în RSVP, meniuri și Planul Meselor.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setGuestDrawerOpen(false)}
            className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-[#e2dad1] bg-white text-[18px]"
          >
            ×
          </button>
        </div>

        {guestForm && (
          <>
            <div className="flex-1 overflow-y-auto p-5">
              <label className="block">
                <span className="text-[8px] font-black text-[#8c8176]">
                  NUME COMPLET
                </span>
                <input
                  value={guestForm.fullName}
                  onChange={(event) =>
                    setGuestForm((current) =>
                      current
                        ? {
                            ...current,
                            fullName:
                              event.target.value,
                          }
                        : current
                    )
                  }
                  className="mt-1.5 h-11 w-full rounded-[10px] border border-[#ddd3c6] px-3 text-[11px]"
                />
              </label>

              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <label>
                  <span className="text-[8px] font-black text-[#8c8176]">
                    TIP PERSOANĂ
                  </span>
                  <select
                    value={guestForm.guestType}
                    onChange={(event) =>
                      setGuestForm((current) =>
                        current
                          ? {
                              ...current,
                              guestType:
                                event.target
                                  .value as GuestsGuestModel["guestType"],
                            }
                          : current
                      )
                    }
                    className="mt-1.5 h-10 w-full rounded-[10px] border border-[#ddd3c6] bg-white px-3 text-[10px]"
                  >
                    <option value="adult">
                      Adult
                    </option>
                    <option value="child">
                      Copil
                    </option>
                    <option value="infant">
                      Bebeluș
                    </option>
                  </select>
                </label>

                <label>
                  <span className="text-[8px] font-black text-[#8c8176]">
                    PARTICIPARE
                  </span>
                  <select
                    value={
                      guestForm.attendanceStatus
                    }
                    onChange={(event) =>
                      setGuestForm((current) =>
                        current
                          ? {
                              ...current,
                              attendanceStatus:
                                event.target
                                  .value as GuestsGuestModel["attendanceStatus"],
                            }
                          : current
                      )
                    }
                    className="mt-1.5 h-10 w-full rounded-[10px] border border-[#ddd3c6] bg-white px-3 text-[10px]"
                  >
                    <option value="attending">
                      Participă
                    </option>
                    <option value="not_attending">
                      Nu participă
                    </option>
                    <option value="pending">
                      În așteptare
                    </option>
                  </select>
                </label>
              </div>

              <label className="mt-4 block">
                <span className="text-[8px] font-black text-[#8c8176]">
                  MENIU
                </span>
                <input
                  value={guestForm.menuChoice}
                  onChange={(event) =>
                    setGuestForm((current) =>
                      current
                        ? {
                            ...current,
                            menuChoice:
                              event.target.value,
                          }
                        : current
                    )
                  }
                  placeholder="Standard / Vegetarian / Copil..."
                  className="mt-1.5 h-10 w-full rounded-[10px] border border-[#ddd3c6] px-3 text-[10px]"
                />
              </label>

              <label className="mt-4 block">
                <span className="text-[8px] font-black text-[#8c8176]">
                  ALERGII / INTOLERANȚE
                </span>
                <input
                  value={guestForm.allergies}
                  onChange={(event) =>
                    setGuestForm((current) =>
                      current
                        ? {
                            ...current,
                            allergies:
                              event.target.value,
                          }
                        : current
                    )
                  }
                  placeholder="Ex: nuci, lactoză..."
                  className="mt-1.5 h-10 w-full rounded-[10px] border border-[#ddd3c6] px-3 text-[10px]"
                />
              </label>

              <div className="mt-5 rounded-[13px] border border-[#e4dbd0] bg-[#fbf8f3] p-3">
                <span className="text-[8px] font-black tracking-[0.08em] text-[#8c8176]">
                  MASĂ
                </span>
                <b className="mt-1 block text-[11px]">
                  {parties
                    .flatMap(
                      (party) => party.guests
                    )
                    .find(
                      (guest) =>
                        guest.id ===
                        guestForm.guestId
                    )?.tableName || "Fără masă"}
                </b>
                <p className="mt-1 text-[9px] leading-4 text-[#81786f]">
                  Așezarea se modifică din modulul Planul Meselor.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 border-t border-[#e8e1d7] bg-white p-4">
              <button
                type="button"
                onClick={() =>
                  setGuestDrawerOpen(false)
                }
                className="min-h-11 rounded-[11px] border border-[#ddd4c9] bg-white text-[10px] font-black"
              >
                Renunță
              </button>
              <button
                type="button"
                onClick={saveGuest}
                disabled={submitting}
                className="min-h-11 rounded-[11px] bg-[#171714] text-[10px] font-black text-white disabled:opacity-50"
              >
                {submitting
                  ? "Se salvează..."
                  : "Salvează persoana"}
              </button>
            </div>
          </>
        )}
        </aside>
      )}

      {selectedPartyIds.length > 0 && (
        <div className="fixed bottom-3 left-1/2 z-[190] w-[calc(100%-20px)] max-w-[920px] -translate-x-1/2 rounded-[18px] border border-[#3b3834] bg-[#1b1a18] p-3 text-white shadow-[0_24px_70px_rgba(0,0,0,.32)] sm:bottom-5 sm:p-4">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex items-center justify-between gap-3 lg:justify-start">
              <div>
                <span className="text-[8px] font-black uppercase tracking-[0.12em] text-[#c7a865]">
                  Selecție
                </span>
                <b className="mt-1 block text-[13px]">
                  {selectedPartyIds.length} {
                    selectedPartyIds.length === 1
                      ? "invitație selectată"
                      : "invitații selectate"
                  }
                </b>
              </div>

              <button
                type="button"
                onClick={clearSelection}
                disabled={bulkBusy}
                className="grid h-9 w-9 place-items-center rounded-full border border-white/15 bg-white/5 text-[16px] text-white/80 disabled:opacity-40"
                title="Golește selecția"
              >
                ×
              </button>
            </div>

            <div className="grid gap-2 sm:grid-cols-[minmax(150px,1fr)_auto_auto_auto] lg:flex lg:items-center">
              <select
                value={bulkStatus}
                onChange={(event) =>
                  setBulkStatus(
                    event.target.value as GuestsPartyModel["rsvpStatus"]
                  )
                }
                disabled={bulkBusy}
                className="h-10 rounded-[10px] border border-white/15 bg-[#262421] px-3 text-[10px] font-bold text-white outline-none disabled:opacity-40"
              >
                <option value="pending">În așteptare</option>
                <option value="confirmed">Confirmat manual</option>
                <option value="declined">Nu participă</option>
              </select>

              <button
                type="button"
                onClick={runBulkStatus}
                disabled={bulkBusy}
                className="min-h-10 rounded-[10px] bg-white px-3 text-[9px] font-black text-[#171714] disabled:opacity-40"
              >
                {bulkBusy ? "Se aplică..." : "Aplică status"}
              </button>

              <button
                type="button"
                onClick={exportSelectedCsv}
                disabled={bulkBusy}
                className="min-h-10 rounded-[10px] border border-white/15 bg-white/5 px-3 text-[9px] font-black text-white disabled:opacity-40"
              >
                ↓ Exportă selecția
              </button>

              <button
                type="button"
                onClick={deleteSelectedParties}
                disabled={bulkBusy}
                className="min-h-10 rounded-[10px] border border-[#7d413d] bg-[#4c2926] px-3 text-[9px] font-black text-[#ffd9d5] disabled:opacity-40"
              >
                Șterge
              </button>
            </div>
          </div>
        </div>
      )}

      <GuestsImportModal
        weddingId={weddingId}
        open={importOpen}
        onClose={() => setImportOpen(false)}
      />

      {toast && (
        <div className="fixed bottom-5 left-1/2 z-[220] -translate-x-1/2 rounded-[11px] bg-[#191817] px-4 py-3 text-[11px] font-bold text-white shadow-xl">
          {toast}
        </div>
      )}
    </section>
  );
}
