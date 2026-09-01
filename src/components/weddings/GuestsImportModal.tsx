"use client";

import { useState } from "react";

type ImportPreviewRow = {
  group: string;
  person: string;
  status: string;
  capacity: number;
};

type ImportPreview = {
  groupsCount: number;
  peopleCount: number;
  duplicateCount: number;
  rows: ImportPreviewRow[];
  warnings: string[];
};

type GuestsImportModalProps = {
  weddingId: string;
  open: boolean;
  onClose: () => void;
};

function csvCell(value: string | number) {
  const text = String(value);
  return /[",\n]/.test(text)
    ? `"${text.replaceAll('"', '""')}"`
    : text;
}

export default function GuestsImportModal({
  weddingId,
  open,
  onClose,
}: GuestsImportModalProps) {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<ImportPreview | null>(null);
  const [loadingPreview, setLoadingPreview] = useState(false);
  const [importing, setImporting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  if (!open) {
    return null;
  }

  function reset() {
    setFile(null);
    setPreview(null);
    setLoadingPreview(false);
    setImporting(false);
    setError("");
    setSuccess("");
  }

  function close() {
    if (loadingPreview || importing) {
      return;
    }

    reset();
    onClose();
  }

  async function requestPreview(nextFile: File) {
    setFile(nextFile);
    setPreview(null);
    setError("");
    setSuccess("");
    setLoadingPreview(true);

    try {
      const data = new FormData();
      data.append("file", nextFile);
      data.append("mode", "preview");

      const response = await fetch(
        `/api/weddings/${weddingId}/guests/import`,
        {
          method: "POST",
          body: data,
        }
      );

      const result = await response.json();

      if (!response.ok || !result.ok) {
        throw new Error(
          result.error || "Fișierul nu a putut fi citit."
        );
      }

      setPreview(result.preview as ImportPreview);
    } catch (caught) {
      setError(
        caught instanceof Error
          ? caught.message
          : "Fișierul nu a putut fi citit."
      );
    } finally {
      setLoadingPreview(false);
    }
  }

  async function importFile() {
    if (!file || !preview || importing) {
      return;
    }

    setImporting(true);
    setError("");
    setSuccess("");

    try {
      const data = new FormData();
      data.append("file", file);
      data.append("mode", "commit");

      const response = await fetch(
        `/api/weddings/${weddingId}/guests/import`,
        {
          method: "POST",
          body: data,
        }
      );

      const result = await response.json();

      if (!response.ok || !result.ok) {
        throw new Error(
          result.error || "Lista nu a putut fi importată."
        );
      }

      const skipped = Number(result.skippedDuplicates || 0);
      const groups = Number(result.importedGroups || 0);
      const people = Number(result.importedPeople || 0);

      setSuccess(
        `${groups} ${groups === 1 ? "invitație importată" : "invitații importate"} · ${people} ${people === 1 ? "persoană" : "persoane"}${
          skipped > 0 ? ` · ${skipped} duplicate omise` : ""
        }.`
      );

      window.setTimeout(() => {
        window.location.reload();
      }, 900);
    } catch (caught) {
      setError(
        caught instanceof Error
          ? caught.message
          : "Lista nu a putut fi importată."
      );
      setImporting(false);
    }
  }

  function downloadTemplate() {
    const rows = [
      [
        "Grup",
        "Email",
        "Telefon",
        "Capacitate",
        "RSVP",
        "Nume persoană",
        "Tip",
        "Participare",
        "Meniu",
        "Alergii",
        "Masă",
      ],
      [
        "Familia Popescu",
        "familia.popescu@example.ro",
        "+40 700 000 001",
        3,
        "Confirmat",
        "Ana Popescu",
        "Adult",
        "Participă",
        "Standard",
        "",
        "",
      ],
      [
        "Familia Popescu",
        "familia.popescu@example.ro",
        "+40 700 000 001",
        3,
        "Confirmat",
        "Mihai Popescu",
        "Adult",
        "Participă",
        "Vegetarian",
        "Nuci",
        "",
      ],
      [
        "Familia Popescu",
        "familia.popescu@example.ro",
        "+40 700 000 001",
        3,
        "Confirmat",
        "Daria Popescu",
        "Copil",
        "Participă",
        "Copil",
        "",
        "",
      ],
      [
        "Andrei Ionescu",
        "",
        "+40 700 000 002",
        1,
        "În așteptare",
        "",
        "Adult",
        "În așteptare",
        "",
        "",
        "",
      ],
    ];

    const csv =
      "\ufeff" +
      rows
        .map((row) => row.map((cell) => csvCell(cell)).join(","))
        .join("\n");

    const blob = new Blob([csv], {
      type: "text/csv;charset=utf-8",
    });

    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "velora-model-import-invitati.csv";
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(link.href);
  }

  return (
    <div className="fixed inset-0 z-[210] flex items-center justify-center bg-black/55 p-3 backdrop-blur-[5px] sm:p-5">
      <div className="flex max-h-[92vh] w-full max-w-[720px] flex-col overflow-hidden rounded-[22px] border border-white/10 bg-[#fffdf9] shadow-[0_35px_100px_rgba(0,0,0,.34)]">
        <header className="flex items-start justify-between gap-4 border-b border-[#e7dfd5] p-5 sm:p-6">
          <div>
            <span className="text-[8px] font-black tracking-[0.13em] text-[#95764f]">
              IMPORT INVITAȚI
            </span>
            <h3 className="mt-1 font-serif text-[34px] leading-none sm:text-[38px]">
              Adaugă mai multe familii
            </h3>
            <p className="mt-2 max-w-[560px] text-[10px] leading-5 text-[#837970]">
              Încarcă un CSV, XLS sau XLSX. VELORA verifică fișierul înainte de import și grupează automat persoanele care au același nume în coloana „Grup”.
            </p>
          </div>

          <button
            type="button"
            onClick={close}
            className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-[#e1d8ce] bg-white text-[18px]"
            aria-label="Închide"
          >
            ×
          </button>
        </header>

        <div className="flex-1 overflow-y-auto p-5 sm:p-6">
          <label className="grid min-h-[155px] cursor-pointer place-items-center rounded-[16px] border border-dashed border-[#d4c4b0] bg-[#fbf7f0] p-5 text-center transition hover:bg-[#f8f1e7]">
            <input
              type="file"
              accept=".csv,.xlsx,.xls"
              className="hidden"
              disabled={loadingPreview || importing}
              onChange={(event) => {
                const nextFile = event.target.files?.[0];
                if (nextFile) {
                  void requestPreview(nextFile);
                }
              }}
            />

            <div>
              <span className="mx-auto grid h-10 w-10 place-items-center rounded-full bg-[#171714] text-[18px] text-white">
                ↑
              </span>
              <b className="mt-3 block text-[12px]">
                {loadingPreview
                  ? "Verificăm fișierul..."
                  : file
                    ? file.name
                    : "Alege fișierul"}
              </b>
              <span className="mt-1 block text-[9px] text-[#8d8175]">
                CSV, XLS sau XLSX · maxim 5 MB
              </span>
            </div>
          </label>

          <div className="mt-3 flex flex-col gap-2 rounded-[13px] border border-[#e5ddd2] bg-white p-3 text-[9px] leading-4 text-[#776f67] sm:flex-row sm:items-center sm:justify-between">
            <p>
              Pentru o familie cu mai multe persoane, repetă același nume în coloana <b>Grup</b> pe fiecare rând.
            </p>
            <button
              type="button"
              onClick={downloadTemplate}
              className="min-h-9 shrink-0 rounded-[10px] border border-[#ddd4ca] bg-[#fbf8f3] px-3 text-[9px] font-black text-[#655d55]"
            >
              ↓ Descarcă model CSV
            </button>
          </div>

          {error && (
            <div className="mt-4 rounded-[13px] border border-[#efceca] bg-[#fff5f3] p-3 text-[10px] font-bold leading-5 text-[#a34d47]">
              {error}
            </div>
          )}

          {success && (
            <div className="mt-4 rounded-[13px] border border-[#cfe3d4] bg-[#f2f8f3] p-3 text-[10px] font-bold leading-5 text-[#44735a]">
              {success}
            </div>
          )}

          {preview && (
            <section className="mt-4 overflow-hidden rounded-[15px] border border-[#e5ddd2] bg-white">
              <div className="grid grid-cols-2 gap-2 border-b border-[#eee8df] p-4 sm:grid-cols-4">
                <div>
                  <span className="text-[7px] font-black tracking-[0.08em] text-[#94887b]">
                    INVITAȚII
                  </span>
                  <b className="mt-1 block text-[21px]">
                    {preview.groupsCount}
                  </b>
                </div>
                <div>
                  <span className="text-[7px] font-black tracking-[0.08em] text-[#94887b]">
                    PERSOANE
                  </span>
                  <b className="mt-1 block text-[21px]">
                    {preview.peopleCount}
                  </b>
                </div>
                <div>
                  <span className="text-[7px] font-black tracking-[0.08em] text-[#94887b]">
                    DUPLICATE
                  </span>
                  <b className="mt-1 block text-[21px]">
                    {preview.duplicateCount}
                  </b>
                </div>
                <div>
                  <span className="text-[7px] font-black tracking-[0.08em] text-[#94887b]">
                    DE IMPORTAT
                  </span>
                  <b className="mt-1 block text-[21px]">
                    {Math.max(0, preview.groupsCount - preview.duplicateCount)}
                  </b>
                </div>
              </div>

              <div className="p-4">
                <span className="text-[8px] font-black tracking-[0.08em] text-[#94887b]">
                  PREVIZUALIZARE
                </span>

                <div className="mt-2 divide-y divide-[#eee8df] rounded-[11px] border border-[#eee8df]">
                  {preview.rows.map((row, index) => (
                    <div
                      key={`${row.group}-${row.person}-${index}`}
                      className="grid gap-1 p-3 sm:grid-cols-[1.2fr_1fr_.7fr] sm:items-center"
                    >
                      <b className="text-[10px]">{row.group}</b>
                      <span className="text-[9px] text-[#7d746b]">
                        {row.person || "Persoane completate la RSVP"}
                      </span>
                      <span className="text-[9px] font-bold text-[#6f665d] sm:text-right">
                        {row.status} · {row.capacity} {row.capacity === 1 ? "loc" : "locuri"}
                      </span>
                    </div>
                  ))}
                </div>

                {preview.warnings.length > 0 && (
                  <div className="mt-3 rounded-[11px] border border-[#eadfcf] bg-[#fffaf2] p-3">
                    <b className="text-[9px]">Observații</b>
                    <ul className="mt-1 list-disc space-y-1 pl-4 text-[9px] leading-4 text-[#806f59]">
                      {preview.warnings.map((warning) => (
                        <li key={warning}>{warning}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </section>
          )}
        </div>

        <footer className="grid grid-cols-2 gap-2 border-t border-[#e7dfd5] bg-white p-4 sm:flex sm:justify-end">
          <button
            type="button"
            onClick={close}
            disabled={loadingPreview || importing}
            className="min-h-11 rounded-[11px] border border-[#ddd4ca] bg-white px-4 text-[10px] font-black disabled:opacity-50"
          >
            Renunță
          </button>

          <button
            type="button"
            onClick={() => void importFile()}
            disabled={
              !file ||
              !preview ||
              importing ||
              loadingPreview ||
              preview.groupsCount - preview.duplicateCount <= 0
            }
            className="min-h-11 rounded-[11px] bg-[#171714] px-5 text-[10px] font-black text-white disabled:cursor-not-allowed disabled:opacity-45"
          >
            {importing
              ? "Se importă..."
              : preview
                ? `Importă ${Math.max(0, preview.groupsCount - preview.duplicateCount)} invitații`
                : "Importă lista"}
          </button>
        </footer>
      </div>
    </div>
  );
}
