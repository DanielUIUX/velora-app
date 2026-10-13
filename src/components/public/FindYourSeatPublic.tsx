"use client";

import { useEffect, useMemo, useRef, useState } from "react";

import type {CollectionIdentity} from "@/lib/velora/collection-identity";
import type {CSSProperties} from "react";
import { FIND_YOUR_SEAT_CSS } from "./FindYourSeatPublicStyles";

type PublicContext = {
  collectionTheme?:CollectionIdentity|null;
  coupleName: string;
  eventDate: string | null;
  eventTime: string | null;
  city: string | null;
  venueName: string | null;
  settings: {
    fuzzy: boolean;
    tablemates: boolean;
    map: boolean;
    mask: boolean;
    live: boolean;
  };
};

type SearchMatch = {
  guestId: string;
  fullName: string;
  partyName: string;
  tableName: string;
  seatNumber: number;
  tableCapacity: number;
};

type Tablemate = {
  name: string;
  isSelected: boolean;
  seatNumber: number;
};

type RoomTable = {
  id: string;
  name: string;
  shape: string;
  capacity: number;
  x: number;
  y: number;
  rotation: number;
  width: number | null;
  height: number | null;
  isTarget: boolean;
};

type RoomObject = {
  id: string;
  type: string;
  label: string | null;
  x: number;
  y: number;
  rotation: number;
  width: number | null;
  height: number | null;
};

type SeatResult = {
  guest: {
    id: string;
    fullName: string;
    partyName: string;
  };
  seat: {
    tableId: string;
    tableName: string;
    seatNumber: number;
    capacity: number;
    shape: string;
    x: number;
    y: number;
    rotation: number;
    width: number | null;
    height: number | null;
  };
  tablemates: Tablemate[];
  room: {
    tables: RoomTable[];
    objects: RoomObject[];
  };
};

type ApiResponse<T> = {
  ok: boolean;
  error?: string;
  data?: T;
};

type LiveSyncPayload = {
  status: "ok" | "inactive" | "unassigned";
  data?: SeatResult;
};

type LiveSyncState = "synced" | "updated" | "reconnecting";

function SearchIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-4-4" />
    </svg>
  );
}

function createSessionUuid() {
  const cryptoApi =
    typeof globalThis !== "undefined" ? globalThis.crypto : undefined;

  if (cryptoApi && typeof cryptoApi.randomUUID === "function") {
    return cryptoApi.randomUUID();
  }

  const bytes = new Uint8Array(16);

  if (cryptoApi && typeof cryptoApi.getRandomValues === "function") {
    cryptoApi.getRandomValues(bytes);
  } else {
    for (let index = 0; index < bytes.length; index += 1) {
      bytes[index] = Math.floor(Math.random() * 256);
    }
  }

  // RFC 4122 UUID v4 bits. The API expects a valid UUID for session_id.
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;

  const hex = Array.from(bytes, (value) =>
    value.toString(16).padStart(2, "0")
  ).join("");

  return [
    hex.slice(0, 8),
    hex.slice(8, 12),
    hex.slice(12, 16),
    hex.slice(16, 20),
    hex.slice(20),
  ].join("-");
}

function safeSessionId() {
  try {
    const stored = window.sessionStorage.getItem("velora-qr-session");
    if (stored) return stored;
  } catch {
    // Unele browsere pot bloca sessionStorage; Find Your Seat trebuie să meargă oricum.
  }

  const created = createSessionUuid();

  try {
    window.sessionStorage.setItem("velora-qr-session", created);
  } catch {
    // Session ID-ul rămâne valid pentru sesiunea curentă chiar fără storage.
  }

  return created;
}

function formatPublicDate(value: string | null) {
  if (!value) return "DATA EVENIMENTULUI";
  const date = new Date(`${value}T12:00:00`);
  if (Number.isNaN(date.getTime())) return value.toUpperCase();
  return new Intl.DateTimeFormat("ro-RO", {
    day: "numeric",
    month: "long",
    year: "numeric",
  })
    .format(date)
    .toUpperCase();
}

function numberValue(value: unknown, fallback: number) {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

export default function FindYourSeatPublic({ token }: { token: string }) {
  const [context, setContext] = useState<PublicContext | null>(null);
  const [contextState, setContextState] = useState<"loading" | "ready" | "unavailable">(
    "loading"
  );
  const [query, setQuery] = useState("");
  const [matches, setMatches] = useState<SearchMatch[]>([]);
  const [searching, setSearching] = useState(false);
  const [searched, setSearched] = useState(false);
  const [result, setResult] = useState<SeatResult | null>(null);
  const [mapOpen, setMapOpen] = useState(false);
  const [liveSyncState, setLiveSyncState] = useState<LiveSyncState>("synced");
  const [liveNotice, setLiveNotice] = useState("");
  const sessionIdRef = useRef<string | null>(null);
  const searchTimerRef = useRef<number | null>(null);
  const mapScrollRef = useRef<HTMLDivElement | null>(null);
  const resultRef = useRef<SeatResult | null>(null);
  const liveMissesRef = useRef(0);
  const liveRequestRef = useRef<AbortController | null>(null);
  const liveUpdatedTimerRef = useRef<number | null>(null);

  useEffect(() => {
    sessionIdRef.current = safeSessionId();

    let cancelled = false;

    async function loadContext() {
      try {
        const sessionId = sessionIdRef.current;
        const response = await fetch(
          `/api/seat/${encodeURIComponent(token)}/context${
            sessionId ? `?session=${encodeURIComponent(sessionId)}` : ""
          }`,
          { cache: "no-store" }
        );

        const payload = (await response.json()) as ApiResponse<PublicContext>;

        if (!response.ok || !payload.ok || !payload.data) {
          throw new Error(payload.error || "Find Your Seat nu este disponibil.");
        }

        if (!cancelled) {
          setContext(payload.data);
          setContextState("ready");
        }
      } catch {
        if (!cancelled) setContextState("unavailable");
      }
    }

    void loadContext();
    return () => {
      cancelled = true;
    };
  }, [token]);

  async function search(targetQuery = query) {
    const trimmed = targetQuery.trim();
    setResult(null);

    if (trimmed.length < 2) {
      setMatches([]);
      setSearched(false);
      return;
    }

    setSearching(true);

    try {
      const response = await fetch(`/api/seat/${encodeURIComponent(token)}/search`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          query: trimmed,
          sessionId: sessionIdRef.current,
        }),
      });

      const payload = (await response.json()) as ApiResponse<SearchMatch[]>;
      setMatches(payload.data ?? []);
      setSearched(true);
    } finally {
      setSearching(false);
    }
  }

  function updateQuery(value: string) {
    setQuery(value);
    setResult(null);

    if (searchTimerRef.current) window.clearTimeout(searchTimerRef.current);

    if (value.trim().length < 2) {
      setMatches([]);
      setSearched(false);
      return;
    }

    searchTimerRef.current = window.setTimeout(() => {
      void search(value);
    }, 260);
  }

  useEffect(() => {
    return () => {
      if (searchTimerRef.current) window.clearTimeout(searchTimerRef.current);
    };
  }, []);

  useEffect(() => {
    resultRef.current = result;
  }, [result]);

  useEffect(() => {
    const guestId = result?.guest.id;
    if (!guestId || !context?.settings.live) return;
    const liveGuestId: string = guestId;

    let disposed = false;
    let timer: number | null = null;

    async function syncNow() {
      if (disposed || document.visibilityState === "hidden") return;

      liveRequestRef.current?.abort();
      const controller = new AbortController();
      liveRequestRef.current = controller;

      try {
        const response = await fetch(
          `/api/seat/${encodeURIComponent(token)}/live?guestId=${encodeURIComponent(liveGuestId)}`,
          { cache: "no-store", signal: controller.signal }
        );

        const payload = (await response.json()) as ApiResponse<LiveSyncPayload>;
        if (!response.ok || !payload.ok || !payload.data) {
          throw new Error(payload.error || "Live sync indisponibil.");
        }

        const live = payload.data;

        if (live.status === "inactive") {
          setContextState("unavailable");
          setMapOpen(false);
          setResult(null);
          return;
        }

        if (live.status === "unassigned" || !live.data) {
          liveMissesRef.current += 1;

          // O mutare între mese poate avea pentru o fracțiune de secundă assignment-ul gol.
          // Așteptăm trei verificări înainte de a scoate rezultatul de pe ecran.
          if (liveMissesRef.current >= 3) {
            setMapOpen(false);
            setResult(null);
            setMatches([]);
            setSearched(false);
            setLiveNotice(
              "Așezarea ta tocmai a fost modificată. Caută din nou numele după ce organizatorul finalizează poziționarea."
            );
          }
          return;
        }

        liveMissesRef.current = 0;
        const current = resultRef.current;
        const changed = !current || JSON.stringify(current) !== JSON.stringify(live.data);

        if (changed) {
          setResult(live.data);
          setLiveNotice("");
          setLiveSyncState("updated");

          if (liveUpdatedTimerRef.current) {
            window.clearTimeout(liveUpdatedTimerRef.current);
          }
          liveUpdatedTimerRef.current = window.setTimeout(() => {
            setLiveSyncState("synced");
          }, 1800);
        } else {
          setLiveSyncState("synced");
        }
      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError") return;
        setLiveSyncState("reconnecting");
      }
    }

    const schedule = () => {
      if (timer) window.clearInterval(timer);
      timer = window.setInterval(() => {
        void syncNow();
      }, 1000);
    };

    const onFocus = () => void syncNow();
    const onVisibilityChange = () => {
      if (document.visibilityState === "visible") void syncNow();
    };

    void syncNow();
    schedule();
    window.addEventListener("focus", onFocus);
    document.addEventListener("visibilitychange", onVisibilityChange);

    return () => {
      disposed = true;
      if (timer) window.clearInterval(timer);
      liveRequestRef.current?.abort();
      window.removeEventListener("focus", onFocus);
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, [context?.settings.live, result?.guest.id, token]);

  useEffect(() => {
    return () => {
      if (liveUpdatedTimerRef.current) {
        window.clearTimeout(liveUpdatedTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!mapOpen || !result) return;

    const frame = window.requestAnimationFrame(() => {
      const scroller = mapScrollRef.current;
      const target = scroller?.querySelector<HTMLElement>(".map-table.target");
      if (!scroller || !target) return;

      const left = Math.max(
        0,
        target.offsetLeft - (scroller.clientWidth - target.offsetWidth) / 2
      );
      const top = Math.max(
        0,
        target.offsetTop - (scroller.clientHeight - target.offsetHeight) / 2
      );

      scroller.scrollTo({ left, top, behavior: "smooth" });
    });

    return () => window.cancelAnimationFrame(frame);
  }, [mapOpen, result]);

  useEffect(() => {
    if (!mapOpen) return;

    const oldOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMapOpen(false);
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = oldOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [mapOpen]);

  async function resolveGuest(guestId: string) {
    setSearching(true);

    try {
      const response = await fetch(`/api/seat/${encodeURIComponent(token)}/resolve`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          guestId,
          sessionId: sessionIdRef.current,
        }),
      });

      const payload = (await response.json()) as ApiResponse<SeatResult>;
      if (response.ok && payload.ok && payload.data) {
        liveMissesRef.current = 0;
        setLiveNotice("");
        setLiveSyncState("synced");
        setResult(payload.data);
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    } finally {
      setSearching(false);
    }
  }

  function backToSearch() {
    setResult(null);
    setMatches([]);
    setQuery("");
    setSearched(false);
    setMapOpen(false);
    setLiveNotice("");
    setLiveSyncState("synced");
  }

  async function openLargeMap() {
    if (!result) return;
    setMapOpen(true);

    await fetch(`/api/seat/${encodeURIComponent(token)}/route-view`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        guestId: result.guest.id,
        sessionId: sessionIdRef.current,
      }),
    }).catch(() => undefined);
  }

  const venueLine = useMemo(() => {
    if (!context) return "";
    return [context.venueName, context.city].filter(Boolean).join(" · ");
  }, [context]);

  if (contextState !== "ready" || !context) {
    return (
      <div className="velora-seat-public">
        <style dangerouslySetInnerHTML={{ __html: FIND_YOUR_SEAT_CSS }} />
        <div className="loading">
          <div className="loading-card">
            <b>{contextState === "unavailable" ? "Find Your Seat indisponibil" : "VELORA."}</b>
            <span>
              {contextState === "unavailable"
                ? "Codul QR nu este activ sau accesul public nu este disponibil momentan."
                : "Pregătim planul meselor…"}
            </span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="velora-seat-public" data-collection={context.collectionTheme?.key} style={context.collectionTheme?{"--seat-paper":context.collectionTheme.paper,"--seat-ink":context.collectionTheme.ink,"--seat-accent":context.collectionTheme.accent,"--seat-art":context.collectionTheme.cover?`url("${context.collectionTheme.cover}")`:"none","--seat-font":`"${context.collectionTheme.displayFont}",Georgia,serif`} as CSSProperties:undefined}>
      <style dangerouslySetInnerHTML={{ __html: FIND_YOUR_SEAT_CSS }} />

      <div className="public-shell">
        <section className="event-side">
          <div className="brand">
            VELORA<span>.</span>
          </div>

          <div className="event-copy">
            <div className="tiny">
              {formatPublicDate(context.eventDate)}
              {context.city ? ` · ${context.city.toUpperCase()}` : ""}
            </div>
            <h1>{context.coupleName}</h1>
            <p>
              Bine ai venit. Găsește masa și locul la care ești așezat în această
              zi specială a noastră.
            </p>
          </div>

          <div className="event-meta">
            {context.venueName && <span>{context.venueName}</span>}
            {context.eventTime && <span>{String(context.eventTime).slice(0, 5)}</span>}
          </div>
        </section>

        <main className="main-side">
          <div className="main-card">
            <div className="main-inner">
              {!result ? (
                <>
                  <div className="eyebrow">Find Your Seat</div>
                  <h2>Găsește-ți masa</h2>
                  <p className="intro">
                    Introdu numele de pe invitație sau numele familiei pentru a
                    vedea masa și locul la care ești așezat.
                  </p>

                  <div className="search-row">
                    <label className="search-box">
                      <SearchIcon />
                      <input
                        value={query}
                        autoComplete="off"
                        placeholder="Ex. Maria Popescu"
                        onChange={(event) => updateQuery(event.target.value)}
                        onKeyDown={(event) => {
                          if (event.key === "Enter") {
                            event.preventDefault();
                            void search();
                          }
                        }}
                      />
                    </label>
                    <button
                      type="button"
                      className="search-button"
                      disabled={searching || query.trim().length < 2}
                      onClick={() => void search()}
                    >
                      {searching ? "Căutăm…" : "Caută"}
                    </button>
                  </div>

                  <div className="hint">
                    Sunt afișați numai invitații confirmați care au deja o masă.
                  </div>

                  {liveNotice && (
                    <div className="live-seat-notice" role="status">
                      <b>Planul Meselor a fost actualizat</b>
                      <span>{liveNotice}</span>
                    </div>
                  )}

                  <div className="results">
                    {matches.map((match) => (
                      <div className="result" key={match.guestId}>
                        <div>
                          <b>{match.fullName}</b>
                          <span>{match.partyName}</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => void resolveGuest(match.guestId)}
                        >
                          Vezi masa
                        </button>
                      </div>
                    ))}

                    {searched && !searching && matches.length === 0 && (
                      <div className="empty-result">
                        <b>Numele nu a fost găsit</b>
                        <span>
                          Verifică scrierea, caută numele de familie sau cere ajutor
                          organizatorilor.
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="privacy-note">
                    VELORA nu afișează public meniul, alergiile, emailul, telefonul
                    sau notele RSVP.
                  </div>
                </>
              ) : (
                <SeatResultView
                  result={result}
                  showTablemates={context.settings.tablemates}
                  showMap={context.settings.map}
                  liveSyncEnabled={context.settings.live}
                  liveSyncState={liveSyncState}
                  onBack={backToSearch}
                  onOpenMap={() => void openLargeMap()}
                />
              )}
            </div>
          </div>
        </main>
      </div>

      {mapOpen && result && (
        <div
          className="map-overlay"
          role="dialog"
          aria-modal="true"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setMapOpen(false);
          }}
        >
          <div className="map-dialog" onMouseDown={(event) => event.stopPropagation()}>
            <div className="map-top">
              <div>
                <div className="eyebrow">Hartă masă</div>
                <h3>{result.seat.tableName} · poziția în sală</h3>
                <p>Poziția este sincronizată cu Planul Meselor VELORA.</p>
              </div>
              <button
                className="map-close"
                type="button"
                aria-label="Închide harta"
                onClick={() => setMapOpen(false)}
              >
                ×
              </button>
            </div>
            <div className="map-large-wrap" ref={mapScrollRef}>
              <RoomMap room={result.room} large />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function SeatResultView({
  result,
  showTablemates,
  showMap,
  liveSyncEnabled,
  liveSyncState,
  onBack,
  onOpenMap,
}: {
  result: SeatResult;
  showTablemates: boolean;
  showMap: boolean;
  liveSyncEnabled: boolean;
  liveSyncState: LiveSyncState;
  onBack: () => void;
  onOpenMap: () => void;
}) {
  return (
    <>
      <div className="seat-toolbar">
        <button type="button" onClick={onBack}>
          ← Caută alt nume
        </button>
        <div className="seat-toolbar-status">
          {liveSyncEnabled && (
            <span className={`live-sync-pill ${liveSyncState}`} role="status">
              <i />
              {liveSyncState === "updated"
                ? "Actualizat acum"
                : liveSyncState === "reconnecting"
                  ? "Reconectare…"
                  : "Sincronizat live"}
            </span>
          )}
          <span className="seat-toolbar-table">{result.seat.tableName}</span>
        </div>
      </div>

      <div className="eyebrow">Locul tău</div>
      <h2>{result.guest.fullName}</h2>

      <div className="seat-banner">
        <div>
          <h3>{result.guest.partyName}</h3>
          <p>
            Masa este pregătită pentru tine · locul {result.seat.seatNumber}.
          </p>
        </div>
        <div className="big-table">
          <div>
            <b>{result.seat.tableName}</b>
            <span>
              Loc {result.seat.seatNumber} · {result.seat.capacity} locuri
            </span>
          </div>
        </div>
      </div>

      {showTablemates && result.tablemates.length > 0 && (
        <div className="tablemates">
          <h3>Cine mai este la masă</h3>
          <p>Persoanele așezate împreună la această masă.</p>
          <div className="tablemate-list">
            {result.tablemates.map((person, index) => (
              <div className="tablemate" key={`${person.name}-${index}`}>
                <div>
                  <b>{person.name}</b>
                  <span>Locul {person.seatNumber}</span>
                </div>
                {person.isSelected && <span className="you">TU</span>}
              </div>
            ))}
          </div>
        </div>
      )}

      {showMap && result.room.tables.length > 0 && (
        <div className="map-card">
          <div className="map-head">
            <div>
              <b>Unde este masa</b>
              <span>Planul actual al sălii</span>
            </div>
            <div className="map-actions">
              <div className="map-legend"><i /><span>Masa ta</span></div>
              <button type="button" onClick={onOpenMap}>
                ⤢ Vezi mare
              </button>
            </div>
          </div>
          <RoomMap room={result.room} />
        </div>
      )}

      <div className="privacy-note">
        Dacă ai nevoie de ajutor la locație, arată acest ecran unui membru al
        echipei de organizare.
      </div>
    </>
  );
}

function RoomMap({
  room,
  large = false,
}: {
  room: SeatResult["room"];
  large?: boolean;
}) {
  const entrance = room.objects.find((object) => object.type === "entrance");
  const target = room.tables.find((table) => table.isTarget);

  const entranceCenter = entrance
    ? {
        x:
          numberValue(entrance.x, 470) +
          numberValue(entrance.width, 240) / 2,
        y:
          numberValue(entrance.y, 764) +
          numberValue(entrance.height, 54) / 2,
      }
    : { x: 590, y: 808 };

  const targetCenter = target
    ? {
        x:
          numberValue(target.x, 0) +
          Math.max(64, numberValue(target.width, target.shape === "rectangle" ? 150 : 96)) / 2,
        y:
          numberValue(target.y, 0) +
          Math.max(50, numberValue(target.height, target.shape === "rectangle" ? 82 : 96)) / 2,
      }
    : null;

  const routePath = targetCenter
    ? `M ${entranceCenter.x} ${entranceCenter.y} C ${entranceCenter.x} ${Math.max(entranceCenter.y - 150, targetCenter.y + 80)}, ${targetCenter.x} ${Math.min(targetCenter.y + 150, entranceCenter.y - 60)}, ${targetCenter.x} ${targetCenter.y}`
    : null;

  return (
    <div className={`room-map ${large ? "room-map-large" : ""}`}>
      <div className="map-wall-label">PERETE PRINCIPAL · FERESTRE</div>

      {routePath && (
        <svg
          className="map-route-svg"
          viewBox="0 0 1180 840"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path d={routePath} />
          <circle cx={targetCenter?.x} cy={targetCenter?.y} r="8" />
        </svg>
      )}

      {room.objects.map((object) => {
        const width = Math.max(50, numberValue(object.width, 150));
        const height = Math.max(34, numberValue(object.height, 80));
        const typeClass = `map-object-${object.type.replace(/[^a-z0-9_-]/gi, "")}`;

        if (object.type === "entrance") {
          return (
            <div
              className="map-here"
              key={object.id}
              style={{
                left: `${(entranceCenter.x / 1180) * 100}%`,
                top: `${(entranceCenter.y / 840) * 100}%`,
              }}
            >
              EȘTI AICI · INTRARE
            </div>
          );
        }

        return (
          <div
            className={`map-object ${typeClass}`}
            key={object.id}
            style={{
              left: `${(numberValue(object.x, 0) / 1180) * 100}%`,
              top: `${(numberValue(object.y, 0) / 840) * 100}%`,
              width: `${(width / 1180) * 100}%`,
              height: `${(height / 840) * 100}%`,
              transform: `rotate(${numberValue(object.rotation, 0)}deg)`,
            }}
          >
            <b>{object.label || object.type}</b>
            {object.type === "dance" && <span>SPAȚIU CENTRAL</span>}
          </div>
        );
      })}

      {room.tables.map((table) => {
        const width = Math.max(
          64,
          numberValue(table.width, table.shape === "rectangle" ? 150 : 96)
        );
        const height = Math.max(
          50,
          numberValue(table.height, table.shape === "rectangle" ? 82 : 96)
        );

        return (
          <div
            className={`map-table ${table.shape} ${table.isTarget ? "target" : ""}`}
            key={table.id}
            style={{
              left: `${(numberValue(table.x, 0) / 1180) * 100}%`,
              top: `${(numberValue(table.y, 0) / 840) * 100}%`,
              width: `${(width / 1180) * 100}%`,
              height: `${(height / 840) * 100}%`,
              transform: `rotate(${numberValue(table.rotation, 0)}deg)`,
            }}
          >
            <b>{table.name}</b>
            {table.isTarget && <span>MASA TA</span>}
          </div>
        );
      })}
    </div>
  );
}
