import { NextResponse } from "next/server";
import * as XLSX from "xlsx";

import { createClient } from "@/lib/supabase/server";

type RouteContext = {
  params: Promise<{
    weddingId: string;
  }>;
};

type RawRow = Record<string, unknown>;

type NormalizedPerson = {
  name: string;
  guestType: "adult" | "child" | "infant";
  attendanceStatus:
    | "pending"
    | "attending"
    | "not_attending";
  menuChoice: string | null;
  allergies: string | null;
  importedTable: string | null;
};

type NormalizedGroup = {
  displayName: string;
  email: string | null;
  phone: string | null;
  capacity: number;
  rsvpStatus: "pending" | "confirmed" | "declined";
  people: NormalizedPerson[];
};

const MAX_FILE_BYTES = 5 * 1024 * 1024;
const MAX_GROUPS = 200;
const MAX_PEOPLE = 1500;

function clean(value: unknown) {
  return typeof value === "string"
    ? value.trim()
    : value == null
      ? ""
      : String(value).trim();
}

function normalizeKey(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "")
    .trim();
}

function readValue(row: RawRow, aliases: string[]) {
  const entries = Object.entries(row);
  const wanted = new Set(aliases.map(normalizeKey));

  for (const [key, value] of entries) {
    if (!wanted.has(normalizeKey(key))) {
      continue;
    }

    const text = clean(value);
    if (text) {
      return text;
    }
  }

  return "";
}

function parsePartyStatus(value: string) {
  const text = normalizeKey(value);

  if (
    text.includes("confirm") ||
    text === "da" ||
    text === "yes" ||
    text === "attending"
  ) {
    return "confirmed" as const;
  }

  if (
    text.includes("nuparticip") ||
    text.includes("refuz") ||
    text.includes("declin") ||
    text === "nu" ||
    text === "no"
  ) {
    return "declined" as const;
  }

  return "pending" as const;
}

function parseAttendance(
  value: string,
  partyStatus: "pending" | "confirmed" | "declined"
) {
  const text = normalizeKey(value);

  if (
    text.includes("participa") ||
    text.includes("confirm") ||
    text === "da" ||
    text === "yes" ||
    text === "attending"
  ) {
    return "attending" as const;
  }

  if (
    text.includes("nuparticip") ||
    text.includes("refuz") ||
    text.includes("declin") ||
    text === "nu" ||
    text === "no" ||
    text === "notattending"
  ) {
    return "not_attending" as const;
  }

  if (partyStatus === "confirmed") {
    return "attending" as const;
  }

  if (partyStatus === "declined") {
    return "not_attending" as const;
  }

  return "pending" as const;
}

function parseGuestType(value: string) {
  const text = normalizeKey(value);

  if (
    text.includes("bebel") ||
    text.includes("infant") ||
    text.includes("baby")
  ) {
    return "infant" as const;
  }

  if (
    text.includes("copil") ||
    text.includes("child") ||
    text.includes("kid")
  ) {
    return "child" as const;
  }

  return "adult" as const;
}

function normalizeRows(rows: RawRow[]) {
  const grouped = new Map<string, NormalizedGroup>();
  let ignoredRows = 0;
  let capacityClamped = 0;
  let tableValues = 0;

  rows.forEach((row) => {
    const displayName = readValue(row, [
      "Grup",
      "Familie",
      "Nume grup",
      "Invitație",
      "Invitatie",
      "Invitație / grup",
      "Invitatie / grup",
      "Grup / invitație",
      "Grup / invitatie",
      "Invitație grup",
      "Invitatie grup",
    ]);

    if (!displayName) {
      ignoredRows += 1;
      return;
    }

    const email = readValue(row, ["Email", "E-mail"]);
    const phone = readValue(row, ["Telefon", "Phone"]);
    const capacityText = readValue(row, [
      "Capacitate",
      "Locuri",
      "Număr locuri",
      "Numar locuri",
    ]);
    const rsvpText = readValue(row, [
      "RSVP",
      "Status",
      "Status RSVP",
    ]);
    const personName = readValue(row, [
      "Nume",
      "Persoană",
      "Persoana",
      "Nume persoană",
      "Nume persoana",
    ]);
    const typeText = readValue(row, [
      "Tip",
      "Tip persoană",
      "Tip persoana",
    ]);
    const attendanceText = readValue(row, [
      "Participare",
      "Prezență",
      "Prezenta",
      "Attendance",
    ]);
    const menu = readValue(row, ["Meniu", "Menu"]);
    const allergies = readValue(row, [
      "Alergii",
      "Intoleranțe",
      "Intolerante",
      "Allergies",
    ]);
    const table = readValue(row, [
      "Masă",
      "Masa",
      "Table",
    ]);

    if (table) {
      tableValues += 1;
    }

    const rawCapacity = Number(capacityText) || 1;
    const capacity = Math.min(12, Math.max(1, Math.round(rawCapacity)));
    if (rawCapacity > 12) {
      capacityClamped += 1;
    }

    const rsvpStatus = parsePartyStatus(rsvpText);
    const mapKey = normalizeKey(displayName);
    const current = grouped.get(mapKey);

    const group: NormalizedGroup = current ?? {
      displayName: displayName.slice(0, 160),
      email: email ? email.slice(0, 254) : null,
      phone: phone ? phone.slice(0, 60) : null,
      capacity,
      rsvpStatus,
      people: [],
    };

    group.capacity = Math.min(
      12,
      Math.max(group.capacity, capacity)
    );

    if (!group.email && email) {
      group.email = email.slice(0, 254);
    }

    if (!group.phone && phone) {
      group.phone = phone.slice(0, 60);
    }

    if (group.rsvpStatus === "pending" && rsvpStatus !== "pending") {
      group.rsvpStatus = rsvpStatus;
    }

    if (personName) {
      group.people.push({
        name: personName.slice(0, 160),
        guestType: parseGuestType(typeText),
        attendanceStatus: parseAttendance(
          attendanceText,
          rsvpStatus
        ),
        menuChoice: menu ? menu.slice(0, 120) : null,
        allergies: allergies ? allergies.slice(0, 500) : null,
        importedTable: table ? table.slice(0, 120) : null,
      });
    }

    grouped.set(mapKey, group);
  });

  const groups = Array.from(grouped.values()).map((group) => ({
    ...group,
    capacity: Math.min(
      12,
      Math.max(group.capacity, group.people.length || 1)
    ),
  }));

  return {
    groups,
    ignoredRows,
    capacityClamped,
    tableValues,
  };
}

async function readWorkbook(file: File) {
  if (file.size > MAX_FILE_BYTES) {
    throw new Error("Fișierul depășește limita de 5 MB.");
  }

  const extension = file.name.split(".").pop()?.toLowerCase();

  if (!extension || !["csv", "xlsx", "xls"].includes(extension)) {
    throw new Error("Folosește un fișier CSV, XLS sau XLSX.");
  }

  const buffer = await file.arrayBuffer();
  const workbook = XLSX.read(buffer, {
    type: "array",
    cellDates: false,
  });

  const firstSheet = workbook.SheetNames[0];
  if (!firstSheet) {
    throw new Error("Fișierul nu conține nicio foaie de lucru.");
  }

  return XLSX.utils.sheet_to_json<RawRow>(
    workbook.Sheets[firstSheet],
    {
      defval: "",
      raw: false,
    }
  );
}

export async function POST(
  request: Request,
  { params }: RouteContext
) {
  const { weddingId } = await params;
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

  const { data: wedding, error: weddingError } = await supabase
    .from("weddings")
    .select("id")
    .eq("id", weddingId)
    .maybeSingle();

  if (weddingError) {
    return NextResponse.json(
      { ok: false, error: weddingError.message },
      { status: 500 }
    );
  }

  if (!wedding) {
    return NextResponse.json(
      {
        ok: false,
        error: "Nunta nu a fost găsită sau nu ai acces la ea.",
      },
      { status: 404 }
    );
  }

  const formData = await request.formData();
  const file = formData.get("file");
  const mode = String(formData.get("mode") || "preview");

  if (!(file instanceof File)) {
    return NextResponse.json(
      { ok: false, error: "Alege un fișier pentru import." },
      { status: 422 }
    );
  }

  let normalized: ReturnType<typeof normalizeRows>;

  try {
    const rows = await readWorkbook(file);
    normalized = normalizeRows(rows);
  } catch (caught) {
    return NextResponse.json(
      {
        ok: false,
        error:
          caught instanceof Error
            ? caught.message
            : "Fișierul nu a putut fi citit.",
      },
      { status: 422 }
    );
  }

  if (normalized.groups.length === 0) {
    return NextResponse.json(
      {
        ok: false,
        error:
          "Nu am găsit rânduri valide. Coloana «Grup» este obligatorie. Descarcă modelul CSV VELORA și încearcă din nou.",
      },
      { status: 422 }
    );
  }

  const peopleCount = normalized.groups.reduce(
    (sum, group) => sum + group.people.length,
    0
  );

  if (normalized.groups.length > MAX_GROUPS) {
    return NextResponse.json(
      {
        ok: false,
        error: `Poți importa maximum ${MAX_GROUPS} invitații / grupuri într-un singur fișier.`,
      },
      { status: 422 }
    );
  }

  if (peopleCount > MAX_PEOPLE) {
    return NextResponse.json(
      {
        ok: false,
        error: `Poți importa maximum ${MAX_PEOPLE} persoane într-un singur fișier.`,
      },
      { status: 422 }
    );
  }

  const { data: existingParties, error: existingError } = await supabase
    .from("guest_parties")
    .select("display_name")
    .eq("wedding_id", weddingId);

  if (existingError) {
    return NextResponse.json(
      { ok: false, error: existingError.message },
      { status: 500 }
    );
  }

  const existingNames = new Set(
    (existingParties ?? []).map((party) =>
      normalizeKey(party.display_name)
    )
  );

  const duplicateCount = normalized.groups.filter((group) =>
    existingNames.has(normalizeKey(group.displayName))
  ).length;

  const warnings: string[] = [];

  if (duplicateCount > 0) {
    warnings.push(
      `${duplicateCount} ${
        duplicateCount === 1 ? "invitație există" : "invitații există"
      } deja în listă și vor fi omise la import.`
    );
  }

  if (normalized.ignoredRows > 0) {
    warnings.push(
      `${normalized.ignoredRows} ${
        normalized.ignoredRows === 1 ? "rând fără «Grup» a fost ignorat" : "rânduri fără «Grup» au fost ignorate"
      }.`
    );
  }

  if (normalized.capacityClamped > 0) {
    warnings.push(
      "VELORA permite maximum 12 locuri într-o invitație; valorile mai mari au fost limitate la 12."
    );
  }

  if (normalized.tableValues > 0) {
    warnings.push(
      "Coloana «Masă» a fost detectată, dar așezarea nu este importată în acest pas. Mesele rămân controlate de modulul Planul Meselor."
    );
  }

  const preview = {
    groupsCount: normalized.groups.length,
    peopleCount,
    duplicateCount,
    rows: normalized.groups.slice(0, 5).map((group) => ({
      group: group.displayName,
      person: group.people[0]?.name ?? "",
      status:
        group.rsvpStatus === "confirmed"
          ? "Confirmat"
          : group.rsvpStatus === "declined"
            ? "Nu participă"
            : "În așteptare",
      capacity: group.capacity,
    })),
    warnings,
  };

  if (mode !== "commit") {
    return NextResponse.json({
      ok: true,
      preview,
    });
  }

  const groupsToImport = normalized.groups.filter(
    (group) => !existingNames.has(normalizeKey(group.displayName))
  );

  let importedGroups = 0;
  let importedPeople = 0;

  for (const group of groupsToImport) {
    const { data: party, error: partyError } = await supabase
      .from("guest_parties")
      .insert({
        wedding_id: weddingId,
        display_name: group.displayName,
        email: group.email,
        phone: group.phone,
        capacity: group.capacity,
        rsvp_status: group.rsvpStatus,
        last_response_at:
          group.rsvpStatus === "pending"
            ? null
            : new Date().toISOString(),
      })
      .select("id")
      .single();

    if (partyError || !party) {
      return NextResponse.json(
        {
          ok: false,
          error:
            partyError?.message ||
            `Importul s-a oprit la «${group.displayName}».`,
        },
        { status: 400 }
      );
    }

    if (group.people.length > 0) {
      const { error: guestsError } = await supabase.from("guests").insert(
        group.people.map((person) => ({
          wedding_id: weddingId,
          party_id: party.id,
          full_name: person.name,
          attendance_status: person.attendanceStatus,
          guest_type: person.guestType,
          menu_choice: person.menuChoice,
          allergies: person.allergies,
        }))
      );

      if (guestsError) {
        await supabase
          .from("guest_parties")
          .delete()
          .eq("wedding_id", weddingId)
          .eq("id", party.id);

        return NextResponse.json(
          {
            ok: false,
            error:
              guestsError.message ||
              `Persoanele din «${group.displayName}» nu au putut fi importate.`,
          },
          { status: 400 }
        );
      }
    }

    await supabase.from("rsvp_responses").insert({
      wedding_id: weddingId,
      party_id: party.id,
      source: "import",
      payload: {
        action: "party_imported",
        rsvpStatus: group.rsvpStatus,
        capacity: group.capacity,
        peopleCount: group.people.length,
      },
    });

    importedGroups += 1;
    importedPeople += group.people.length;
  }

  if (importedGroups > 0) {
    await supabase.from("wedding_milestones").upsert(
      {
        wedding_id: weddingId,
        milestone_key: "guests_added",
        completed_by: user.id,
      },
      {
        onConflict: "wedding_id,milestone_key",
        ignoreDuplicates: true,
      }
    );
  }

  return NextResponse.json({
    ok: true,
    importedGroups,
    importedPeople,
    skippedDuplicates: duplicateCount,
  });
}
