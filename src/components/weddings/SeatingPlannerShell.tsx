"use client";

import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type DragEvent as ReactDragEvent,
  type PointerEvent as ReactPointerEvent,
} from "react";

import { V54_SEATING_CSS } from "./SeatingPlannerV54Styles";

export type SeatingTableModel = {
  id: string;
  name: string;
  shape: string;
  capacity: number;
  x: number;
  y: number;
  rotation: number;
  width: number | null;
  height: number | null;
  sortOrder: number;
};

export type SeatingGuestModel = {
  id: string;
  partyId: string;
  partyName: string;
  fullName: string;
  guestType: "adult" | "child" | "infant";
  menuChoice: string | null;
  allergies: string | null;
  tableId: string | null;
  seatIndex: number | null;
};

export type SeatingRoomObjectModel = {
  objectType: string;
  label: string;
  x: number;
  y: number;
  width: number;
  height: number;
  rotation: number;
  visible: boolean;
};

type SeatingState = {
  tables: SeatingTableModel[];
  people: SeatingGuestModel[];
  roomObjects?: SeatingRoomObjectModel[];
};

type PlanCode = "free" | "premium" | "pro";
type GroupFilter = "all" | "family" | "single";

type SeatingPlannerShellProps = {
  weddingId: string;
  coupleName: string;
  eventDate: string | null;
  city: string | null;
  venueName: string | null;
  invitationPublished: boolean;
  currentPlan: PlanCode;
  profileLabel: string;
  initialTables: SeatingTableModel[];
  initialPeople: SeatingGuestModel[];
  initialRoomObjects: SeatingRoomObjectModel[];
};

type UnassignedGroup = {
  partyId: string;
  partyName: string;
  members: SeatingGuestModel[];
  count: number;
  totalPartyCount: number;
  type: "family" | "single";
  existingTableId: string | null;
};

type TableEditorState = {
  open: boolean;
  tableId: string | null;
  name: string;
  capacity: number;
  shape: string;
  position: "auto" | "left" | "right" | "bottom" | "center";
  rotation: number;
};

type AssignmentState = {
  open: boolean;
  title: string;
  guestIds: string[];
  existingTableId: string | null;
};

type MovingGuestState = {
  open: boolean;
  guestId: string | null;
};

type SeatPositionState = {
  open: boolean;
  guestId: string | null;
};

type RsvpDetailsState = {
  open: boolean;
  partyId: string | null;
};

type TableDragState = {
  tableId: string;
  offsetX: number;
  offsetY: number;
  startX: number;
  startY: number;
  x: number;
  y: number;
};

type RoomObjectDragState = {
  objectType: string;
  offsetX: number;
  offsetY: number;
  startX: number;
  startY: number;
  x: number;
  y: number;
};

type UndoMove =
  | { kind: "table-move"; id: string; x: number; y: number }
  | { kind: "table-rotation"; id: string; rotation: number }
  | { kind: "room-move"; id: string; x: number; y: number }
  | { kind: "room-rotation"; id: string; rotation: number }
  | null;

type Rect = { x: number; y: number; w: number; h: number };

const ROOM_WIDTH = 1180;
const ROOM_HEIGHT = 840;

const SEATING_CANVAS_POLISH_CSS = `
/* 9N.2D1 · Seating Canvas Premium Polish */
.v54-seat-root .room-panel{
  overflow:hidden;
}
.v54-seat-root .room-scroll{
  position:relative;
  border:1px solid #ded6cb;
  border-radius:22px;
  background:#efece6;
  box-shadow:inset 0 1px 0 rgba(255,255,255,.75);
}
.v54-seat-root .room-canvas{
  overflow:hidden;
  border:1px solid rgba(112,98,79,.20);
  border-radius:24px;
  background:
    linear-gradient(rgba(111,96,76,.045) 1px, transparent 1px),
    linear-gradient(90deg, rgba(111,96,76,.045) 1px, transparent 1px),
    linear-gradient(rgba(111,96,76,.025) 1px, transparent 1px),
    linear-gradient(90deg, rgba(111,96,76,.025) 1px, transparent 1px),
    radial-gradient(circle at 50% 42%, rgba(255,255,255,.96), rgba(249,246,240,.98) 52%, rgba(238,233,225,.98) 100%);
  background-size:100px 100px,100px 100px,20px 20px,20px 20px,auto;
  box-shadow:
    inset 0 0 0 10px rgba(255,255,255,.34),
    inset 0 0 70px rgba(86,69,49,.07),
    0 18px 55px rgba(54,43,30,.08);
}
.v54-seat-root .window-band,
.v54-seat-root .window-label,
.v54-seat-root .room-chandelier{
  display:none!important;
}
.v54-seat-root .room-object{
  border:1px solid rgba(115,96,71,.34)!important;
  border-radius:18px!important;
  background:rgba(255,253,248,.92)!important;
  box-shadow:0 8px 22px rgba(59,45,30,.09)!important;
  color:#2a241f!important;
  transition:box-shadow .18s ease,border-color .18s ease,background .18s ease;
}
.v54-seat-root .room-object:hover,
.v54-seat-root .v34-selected-room{
  border-color:#b59056!important;
  background:#fffdf8!important;
  box-shadow:0 12px 28px rgba(85,62,31,.16),0 0 0 3px rgba(190,154,94,.10)!important;
}
.v54-seat-root .room-object.stage{
  border-radius:16px!important;
  background:linear-gradient(180deg,#fbf4e8,#f5ead9)!important;
  border-color:#ccb081!important;
  font-weight:800;
}
.v54-seat-root .room-object.dance{
  border:1.5px dashed rgba(170,132,75,.72)!important;
  border-radius:32px!important;
  background:
    radial-gradient(circle at 50% 50%,rgba(255,255,255,.72),rgba(241,230,212,.56)),
    repeating-linear-gradient(45deg,rgba(183,145,88,.035) 0 8px,transparent 8px 16px)!important;
  box-shadow:inset 0 0 0 8px rgba(255,255,255,.26),0 8px 24px rgba(66,49,29,.07)!important;
}
.v54-seat-root .room-object.entrance{
  border-radius:999px!important;
  background:#f1eadf!important;
  border-style:dashed!important;
  font-weight:800;
  letter-spacing:.05em;
}
.v54-seat-root .room-object.arch h4{
  font-size:15px!important;
  margin-bottom:4px!important;
}
.v54-seat-root .room-object.arch b,
.v54-seat-root .room-object small{
  color:#7a6d5f!important;
  font-size:10px!important;
  font-weight:650!important;
}
.v54-seat-root .room-object-remove{
  z-index:9!important;
  display:grid!important;
  place-items:center!important;
  width:28px!important;
  height:28px!important;
  border-radius:999px!important;
  border:1px solid rgba(150,92,80,.26)!important;
  background:rgba(255,250,248,.97)!important;
  color:#9f5c52!important;
  box-shadow:0 5px 16px rgba(66,43,35,.11)!important;
  opacity:.78!important;
}
.v54-seat-root .room-object:hover .room-object-remove,
.v54-seat-root .v34-selected-room .room-object-remove{
  opacity:1!important;
}
.v54-seat-root .v33-room-toolbar{
  border:1px solid rgba(111,95,73,.18)!important;
  border-radius:999px!important;
  background:rgba(255,253,249,.96)!important;
  box-shadow:0 8px 24px rgba(51,40,27,.10)!important;
  backdrop-filter:blur(10px);
}
.v54-seat-root .v33-room-toolbar button{
  border-radius:999px!important;
}
.v54-seat-root .v33-angle{
  min-width:32px;
  color:#786b5e!important;
}
.v54-seat-root .table-node{
  filter:none!important;
}
.v54-seat-root .table-visual{
  filter:drop-shadow(0 10px 16px rgba(54,41,27,.10));
}
.v54-seat-root .table-node .rim{
  border-color:#c7b79f!important;
  background:linear-gradient(145deg,#fffefb,#f3ede4)!important;
  box-shadow:
    inset 0 0 0 5px rgba(255,255,255,.65),
    inset 0 -10px 20px rgba(112,89,60,.055)!important;
}
.v54-seat-root .table-node .table-core{
  border:1px solid rgba(124,103,76,.15)!important;
  background:rgba(255,253,249,.94)!important;
  box-shadow:0 8px 20px rgba(58,44,29,.08)!important;
}
.v54-seat-root .table-node.v34-selected-table .rim,
.v54-seat-root .table-node:hover .rim{
  border-color:#b58d52!important;
  box-shadow:
    inset 0 0 0 5px rgba(255,255,255,.70),
    0 0 0 4px rgba(181,141,82,.11),
    0 12px 26px rgba(71,51,25,.12)!important;
}
.v54-seat-root .seat-marker{
  border:1px solid #cfc2b0!important;
  background:#fffdf9!important;
  color:#675d52!important;
  box-shadow:0 3px 10px rgba(54,43,30,.07)!important;
}
.v54-seat-root .seat-marker.occupied{
  border-color:#6f8f74!important;
  background:#edf5ee!important;
  color:#365f3d!important;
}
.v54-seat-root .seat-marker.occupied.child{
  border-color:#b49b63!important;
  background:#f9f2df!important;
  color:#7d6429!important;
}
.v54-seat-root .move-handle,
.v54-seat-root .table-rotate-btn,
.v54-seat-root .table-quick-remove{
  box-shadow:0 6px 16px rgba(55,42,28,.10)!important;
}
.v54-seat-root .move-handle{
  border-color:#d7c9b7!important;
  background:rgba(255,253,249,.96)!important;
}
.v54-seat-root .table-rotate-btn{
  border-color:#d7c9b7!important;
  background:#fffdf9!important;
}
.v54-seat-root .table-quick-remove{
  border-color:#ead1cb!important;
  background:#fff9f7!important;
  color:#9b564d!important;
}
.v54-seat-root .table-status{
  border:1px solid rgba(104,90,72,.12)!important;
  box-shadow:0 5px 14px rgba(57,43,28,.07)!important;
}
.v54-seat-root .layout-conflict,
.v54-seat-root .room-layout-conflict{
  outline:2px solid rgba(182,92,73,.62)!important;
  outline-offset:4px!important;
}
.v54-seat-root .room-zoom-controls,
.v54-seat-root .room-quick-dock{
  border:1px solid rgba(111,95,73,.18)!important;
  background:rgba(255,253,249,.94)!important;
  box-shadow:0 12px 32px rgba(52,39,25,.13)!important;
  backdrop-filter:blur(12px);
}
@media (max-width:720px){
  .v54-seat-root .room-scroll{
    border-radius:18px;
  }
  .v54-seat-root .room-canvas{
    border-radius:20px;
  }
  .v54-seat-root .room-object-remove{
    width:32px!important;
    height:32px!important;
    opacity:1!important;
  }
}

/* 9N.2D2 · Edge-to-edge positioning + unified controls */
.v54-seat-root .room-canvas{
  overflow:visible!important;
}
.v54-seat-root .room-object-mobile-drag,
.v54-seat-root .v33-room-toolbar{
  display:none!important;
}
.v54-seat-root .table-move-grip{
  display:inline-flex!important;
  align-items:center!important;
  justify-content:center!important;
  gap:6px!important;
  min-width:86px!important;
  min-height:34px!important;
  padding:0 12px!important;
  white-space:nowrap!important;
}
.v54-seat-root .table-move-grip .lucide{
  width:15px!important;
  height:15px!important;
  flex:0 0 auto!important;
}
.v54-seat-root .table-move-grip span{
  line-height:1!important;
}
.v54-seat-root .room-object .room-move-grip{
  position:absolute!important;
  z-index:14!important;
  top:-18px!important;
  left:50%!important;
  right:auto!important;
  bottom:auto!important;
  transform:translateX(-50%) rotate(var(--room-counter))!important;
  transform-origin:center!important;
  border:1px solid #d4c3aa!important;
  border-radius:999px!important;
  background:#fffdf9!important;
  color:#3b3025!important;
  box-shadow:0 8px 22px rgba(51,39,25,.14)!important;
  font-size:11px!important;
  font-weight:850!important;
  letter-spacing:.04em!important;
  cursor:grab!important;
  touch-action:none!important;
}
.v54-seat-root .room-object .room-move-grip:active{
  cursor:grabbing!important;
}
.v54-seat-root .room-object.v34-selected-room .room-move-grip{
  background:#191816!important;
  border-color:#191816!important;
  color:#fff!important;
}
.v54-seat-root .table-node.v34-selected-table .table-move-grip{
  background:#191816!important;
  border-color:#191816!important;
  color:#fff!important;
}
.v54-seat-root .room-object .room-rotate-btn,
.v54-seat-root .room-object .room-quick-remove{
  position:absolute!important;
  z-index:15!important;
  top:-16px!important;
  width:32px!important;
  height:32px!important;
  display:grid!important;
  place-items:center!important;
  border-radius:999px!important;
  background:#fffdf9!important;
  box-shadow:0 7px 18px rgba(52,40,27,.13)!important;
  transform:rotate(var(--room-counter))!important;
  transform-origin:center!important;
}
.v54-seat-root .room-object .room-rotate-btn{
  left:-14px!important;
  right:auto!important;
  border:1px solid #d4c3aa!important;
  color:#4b4035!important;
}
.v54-seat-root .room-object .room-quick-remove{
  right:-14px!important;
  left:auto!important;
  border:1px solid #ebcec7!important;
  color:#a45f55!important;
}
.v54-seat-root .room-object .room-rotate-btn .lucide,
.v54-seat-root .room-object .room-quick-remove .lucide{
  width:16px!important;
  height:16px!important;
}
.v54-seat-root .room-object{
  touch-action:none!important;
}
.v54-seat-root .room-object.entrance{
  min-width:0!important;
}
@media (max-width:720px){
  .v54-seat-root .table-move-grip{
    min-width:82px!important;
    min-height:36px!important;
    font-size:10px!important;
  }
  .v54-seat-root .room-object .room-move-grip{
    top:-19px!important;
  }
  .v54-seat-root .room-object .room-rotate-btn,
  .v54-seat-root .room-object .room-quick-remove{
    width:34px!important;
    height:34px!important;
    top:-18px!important;
  }
}
`;

const DEFAULT_ROOM_OBJECTS: SeatingRoomObjectModel[] = [
  { objectType: "bar", label: "Bar", x: 44, y: 180, width: 176, height: 108, rotation: 0, visible: true },
  { objectType: "photo", label: "Photo wall", x: 960, y: 180, width: 176, height: 108, rotation: 0, visible: true },
  { objectType: "stage", label: "Masa mirilor", x: 435, y: 154, width: 310, height: 96, rotation: 0, visible: true },
  { objectType: "dance", label: "Ring de dans", x: 435, y: 332, width: 310, height: 188, rotation: 0, visible: true },
  { objectType: "lounge", label: "Lounge", x: 56, y: 660, width: 210, height: 118, rotation: 0, visible: true },
  { objectType: "candy", label: "Candy bar", x: 914, y: 660, width: 210, height: 118, rotation: 0, visible: true },
  { objectType: "entrance", label: "Intrare sală", x: 470, y: 764, width: 240, height: 54, rotation: 0, visible: true },
];

function mergeRoomObjects(stored?: SeatingRoomObjectModel[] | null) {
  // 9N.2D1: room objects lipsă / parțiale folosesc mereu fallback-ul sigur.
  const safeStored = Array.isArray(stored) ? stored : [];
  const byType = new Map(
    safeStored
      .filter((item) => item && typeof item.objectType === "string")
      .map((item) => [item.objectType, item])
  );

  return DEFAULT_ROOM_OBJECTS.map((fallback) => {
    const storedItem = byType.get(fallback.objectType);
    if (!storedItem) return { ...fallback };

    return {
      ...fallback,
      ...storedItem,
      x: Number.isFinite(Number(storedItem.x)) ? Number(storedItem.x) : fallback.x,
      y: Number.isFinite(Number(storedItem.y)) ? Number(storedItem.y) : fallback.y,
      width: Number(storedItem.width) > 0 ? Number(storedItem.width) : fallback.width,
      height: Number(storedItem.height) > 0 ? Number(storedItem.height) : fallback.height,
      rotation: Number.isFinite(Number(storedItem.rotation)) ? Number(storedItem.rotation) : fallback.rotation,
      visible: storedItem.visible !== false,
    };
  });
}

function initials(value: string) {
  return (
    value
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? "")
      .join("") || "?"
  );
}

function plural(value: number, one: string, many: string) {
  return value === 1 ? one : many;
}

function guestTypeLabel(value: SeatingGuestModel["guestType"]) {
  if (value === "child") return "Copil";
  if (value === "infant") return "Bebeluș";
  return "Adult";
}

function clamp(value: number, min: number, max: number) {
  return Math.max(min, Math.min(max, value));
}

function normAngle(value: number) {
  const safe = ((Number(value) || 0) % 360 + 360) % 360;
  return (Math.round(safe / 15) * 15) % 360;
}

function v54TableType(shape: string) {
  if (shape === "rectangle") return "rect";
  if (shape === "oval" || shape === "square") return "special";
  return "round";
}

function tableDims(table: SeatingTableModel) {
  const type = v54TableType(table.shape);
  if (type === "rect") return { w: 220, h: 150 };
  if (type === "special") return { w: 250, h: 142 };
  return { w: 176, h: 176 };
}

function rotatedRect(x: number, y: number, w: number, h: number, degrees: number): Rect {
  const radians = (degrees * Math.PI) / 180;
  const cos = Math.abs(Math.cos(radians));
  const sin = Math.abs(Math.sin(radians));
  const rw = w * cos + h * sin;
  const rh = w * sin + h * cos;
  const cx = x + w / 2;
  const cy = y + h / 2;
  return { x: cx - rw / 2, y: cy - rh / 2, w: rw, h: rh };
}

function clampRotatedPosition(
  rawX: number,
  rawY: number,
  w: number,
  h: number,
  rotation: number,
  margin = 0,
) {
  // Limitele sunt calculate după forma ROTITĂ, nu după dreptunghiul original.
  // Astfel un element rotit la 90°/270° poate ajunge vizual până în colțul
  // canvasului fără o zonă invizibilă egală cu lățimea lui nerotită.
  const boundsAtOrigin = rotatedRect(0, 0, w, h, normAngle(rotation));

  const minX = margin - boundsAtOrigin.x;
  const maxX = ROOM_WIDTH - margin - boundsAtOrigin.x - boundsAtOrigin.w;
  const minY = margin - boundsAtOrigin.y;
  const maxY = ROOM_HEIGHT - margin - boundsAtOrigin.y - boundsAtOrigin.h;

  return {
    x: clamp(rawX, Math.min(minX, maxX), Math.max(minX, maxX)),
    y: clamp(rawY, Math.min(minY, maxY), Math.max(minY, maxY)),
  };
}

function intersects(a: Rect | null, b: Rect | null, pad = 7) {
  if (!a || !b) return false;
  return !(
    a.x + a.w - pad <= b.x + pad ||
    b.x + b.w - pad <= a.x + pad ||
    a.y + a.h - pad <= b.y + pad ||
    b.y + b.h - pad <= a.y + pad
  );
}

function roomObjectClass(objectType: string) {
  if (objectType === "bar") return "arch bar room-object";
  if (objectType === "photo") return "arch photo-zone room-object";
  if (objectType === "stage") return "stage room-object";
  if (objectType === "dance") return "dance room-object";
  if (objectType === "lounge") return "arch lounge room-object";
  if (objectType === "candy") return "arch candy room-object";
  return "entrance room-object";
}

function roomObjectSubtitle(objectType: string) {
  if (objectType === "bar") return "Cocktail & drinks";
  if (objectType === "photo") return "Poze invitați";
  if (objectType === "dance") return "spațiu central";
  if (objectType === "lounge") return "Relaxare & social";
  if (objectType === "candy") return "Dulciuri & prosecco";
  return "";
}

function Icon({ name }: { name: string }) {
  const props = {
    className: "lucide",
    viewBox: "0 0 24 24",
    width: 24,
    height: 24,
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.8,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true,
  };
  if (name === "plus") return <svg {...props}><path d="M12 5v14M5 12h14" /></svg>;
  if (name === "undo") return <svg {...props}><path d="M9 14 4 9l5-5" /><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11" /></svg>;
  if (name === "download") return <svg {...props}><path d="M12 3v12" /><path d="m7 10 5 5 5-5" /><path d="M5 21h14" /></svg>;
  if (name === "grid") return <svg {...props}><rect x="3" y="3" width="7" height="7" rx="1" /><rect x="14" y="3" width="7" height="7" rx="1" /><rect x="3" y="14" width="7" height="7" rx="1" /><rect x="14" y="14" width="7" height="7" rx="1" /></svg>;
  if (name === "maximize") return <svg {...props}><path d="M8 3H3v5M16 3h5v5M8 21H3v-5M16 21h5v-5" /></svg>;
  if (name === "users") return <svg {...props}><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" /></svg>;
  if (name === "sparkles") return <svg {...props}><path d="m12 3-1.4 3.6L7 8l3.6 1.4L12 13l1.4-3.6L17 8l-3.6-1.4L12 3Z" /><path d="m5 14-.8 2.2L2 17l2.2.8L5 20l.8-2.2L8 17l-2.2-.8L5 14ZM19 13l-.8 2.2L16 16l2.2.8L19 19l.8-2.2L22 16l-2.2-.8L19 13Z" /></svg>;
  if (name === "search") return <svg {...props}><circle cx="11" cy="11" r="7" /><path d="m20 20-3.6-3.6" /></svg>;
  if (name === "x") return <svg {...props}><path d="m6 6 12 12M18 6 6 18" /></svg>;
  if (name === "more") return <svg {...props}><circle cx="5" cy="12" r="1" fill="currentColor" stroke="none" /><circle cx="12" cy="12" r="1" fill="currentColor" stroke="none" /><circle cx="19" cy="12" r="1" fill="currentColor" stroke="none" /></svg>;
  if (name === "rotate") return <svg {...props}><path d="M20 11a8.1 8.1 0 1 0 2 5.3" /><path d="M20 4v7h-7" /></svg>;
  if (name === "rotate-ccw") return <svg {...props}><path d="M4 11a8.1 8.1 0 1 1-2 5.3" /><path d="M4 4v7h7" /></svg>;
  if (name === "move") return <svg {...props}><path d="M5 9 2 12l3 3M9 5l3-3 3 3M15 19l-3 3-3-3M19 9l3 3-3 3M2 12h20M12 2v20" /></svg>;
  if (name === "trash") return <svg {...props}><path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6M10 11v5M14 11v5" /></svg>;
  return <svg {...props}><circle cx="12" cy="12" r="9" /></svg>;
}

export default function SeatingPlannerShell({
  weddingId,
  venueName,
  currentPlan,
  initialTables,
  initialPeople,
  initialRoomObjects,
}: SeatingPlannerShellProps) {
  const [tables, setTables] = useState(initialTables);
  const [people, setPeople] = useState(initialPeople);
  const [roomObjects, setRoomObjects] = useState(() => mergeRoomObjects(initialRoomObjects));
  const [search, setSearch] = useState("");
  const [fullscreenSearch, setFullscreenSearch] = useState("");
  const [filter, setFilter] = useState<GroupFilter>("all");
  const [selectedTableId, setSelectedTableId] = useState<string | null>(null);
  const [canvasSelectedTableId, setCanvasSelectedTableId] = useState<string | null>(null);
  const [canvasSelectedRoomId, setCanvasSelectedRoomId] = useState<string | null>(null);
  const [working, setWorking] = useState("");
  const [layoutSaving, setLayoutSaving] = useState(false);
  const [toast, setToast] = useState("");
  const [roomFullscreen, setRoomFullscreen] = useState(false);
  const [roomZoom, setRoomZoom] = useState(1);
  const [roomSnapEnabled, setRoomSnapEnabled] = useState(true);
  const [spacesOpen, setSpacesOpen] = useState(false);
  const [fullscreenGuestsOpen, setFullscreenGuestsOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const [undoMove, setUndoMove] = useState<UndoMove>(null);
  const [tableEditor, setTableEditor] = useState<TableEditorState>({
    open: false,
    tableId: null,
    name: "",
    capacity: 8,
    shape: "round",
    position: "auto",
    rotation: 0,
  });
  const [assignment, setAssignment] = useState<AssignmentState>({
    open: false,
    title: "",
    guestIds: [],
    existingTableId: null,
  });
  const [movingGuest, setMovingGuest] = useState<MovingGuestState>({ open: false, guestId: null });
  const [seatPosition, setSeatPosition] = useState<SeatPositionState>({ open: false, guestId: null });
  const [rsvpDetails, setRsvpDetails] = useState<RsvpDetailsState>({ open: false, partyId: null });

  const roomCanvasRef = useRef<HTMLDivElement | null>(null);
  const roomViewportRef = useRef<HTMLDivElement | null>(null);
  const tableDragRef = useRef<TableDragState | null>(null);
  const objectDragRef = useRef<RoomObjectDragState | null>(null);
  const draggedGroupRef = useRef<UnassignedGroup | null>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const dragFrameRef = useRef<number | null>(null);
  const dragPointerRef = useRef<{ x: number; y: number } | null>(null);
  const latestTablesRef = useRef<SeatingTableModel[]>(initialTables);
  const latestRoomObjectsRef = useRef<SeatingRoomObjectModel[]>(mergeRoomObjects(initialRoomObjects));
  const tableRotationShadowRef = useRef<Map<string, number>>(new Map());
  const roomRotationShadowRef = useRef<Map<string, number>>(new Map());
  const tableRotationTimersRef = useRef<Map<string, ReturnType<typeof setTimeout>>>(new Map());
  const roomRotationTimersRef = useRef<Map<string, ReturnType<typeof setTimeout>>>(new Map());
  const layoutSaveTimersRef = useRef<Map<string, ReturnType<typeof setTimeout>>>(new Map());
  const layoutSaveGenerationRef = useRef(0);
  const tableDragNodeRef = useRef<HTMLElement | null>(null);
  const roomObjectDragNodeRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    setTables(initialTables);
    setPeople(initialPeople);
    setRoomObjects(mergeRoomObjects(initialRoomObjects));
    latestTablesRef.current = initialTables;
    latestRoomObjectsRef.current = mergeRoomObjects(initialRoomObjects);
    tableRotationShadowRef.current = new Map(initialTables.map((table) => [table.id, normAngle(table.rotation)]));
    roomRotationShadowRef.current = new Map(mergeRoomObjects(initialRoomObjects).map((object) => [object.objectType, normAngle(object.rotation)]));
  }, [initialTables, initialPeople, initialRoomObjects]);

  useEffect(() => { latestTablesRef.current = tables; }, [tables]);
  useEffect(() => { latestRoomObjectsRef.current = roomObjects; }, [roomObjects]);

  useEffect(() => () => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    if (dragFrameRef.current != null) cancelAnimationFrame(dragFrameRef.current);
    tableRotationTimersRef.current.forEach((timer) => clearTimeout(timer));
    roomRotationTimersRef.current.forEach((timer) => clearTimeout(timer));
    layoutSaveTimersRef.current.forEach((timer) => clearTimeout(timer));
  }, []);

  useEffect(() => {
    document.body.style.overflow = roomFullscreen || assignment.open || movingGuest.open || seatPosition.open || rsvpDetails.open || tableEditor.open || spacesOpen || fullscreenGuestsOpen || moreOpen ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [roomFullscreen, assignment.open, movingGuest.open, seatPosition.open, rsvpDetails.open, tableEditor.open, spacesOpen, fullscreenGuestsOpen, moreOpen]);

  useEffect(() => {
    if (!roomFullscreen) return;
    const timer = window.setTimeout(() => fitRoom(false), 80);
    return () => window.clearTimeout(timer);
  }, [roomFullscreen]);

  function showToast(message: string) {
    setToast(message);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToast(""), 2600);
  }

  function applyState(state: SeatingState) {
    setTables(state.tables);
    setPeople(state.people);
    if (state.roomObjects) setRoomObjects(mergeRoomObjects(state.roomObjects));
    if (selectedTableId && !state.tables.some((table) => table.id === selectedTableId)) setSelectedTableId(null);
  }

  async function mutate(method: "POST" | "PATCH" | "DELETE", body: Record<string, unknown>, busyKey: string) {
    setWorking(busyKey);
    try {
      const response = await fetch(`/api/weddings/${weddingId}/seating`, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const result = await response.json();
      if (!response.ok || !result.ok) throw new Error(result.error || "Modificarea nu a putut fi salvată.");
      if (result.state) applyState(result.state as SeatingState);
      return result;
    } catch (error) {
      showToast(error instanceof Error ? error.message : "Modificarea nu a putut fi salvată.");
      return null;
    } finally {
      setWorking("");
    }
  }

  async function persistLayoutPatch(body: Record<string, unknown>) {
    try {
      const response = await fetch(`/api/weddings/${weddingId}/seating`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const result = await response.json();
      if (!response.ok || !result.ok) throw new Error(result.error || "Poziția nu a putut fi salvată.");
      return true;
    } catch (error) {
      showToast(error instanceof Error ? error.message : "Poziția nu a putut fi salvată.");
      return false;
    }
  }

  function scheduleLayoutSave(key: string, body: Record<string, unknown>) {
    const existing = layoutSaveTimersRef.current.get(key);
    if (existing) clearTimeout(existing);

    const generation = ++layoutSaveGenerationRef.current;
    setLayoutSaving(true);

    const timer = setTimeout(async () => {
      layoutSaveTimersRef.current.delete(key);
      await persistLayoutPatch(body);
      if (generation === layoutSaveGenerationRef.current) setLayoutSaving(false);
    }, 220);

    layoutSaveTimersRef.current.set(key, timer);
  }

  function scheduleTableRotationPersist(tableId: string, rotation: number) {
    const existing = tableRotationTimersRef.current.get(tableId);
    if (existing) clearTimeout(existing);
    const timer = setTimeout(() => {
      tableRotationTimersRef.current.delete(tableId);
      void persistLayoutPatch({ action: "rotate_table", tableId, rotation });
    }, 140);
    tableRotationTimersRef.current.set(tableId, timer);
  }

  function scheduleRoomRotationPersist(object: SeatingRoomObjectModel, rotation: number) {
    const existing = roomRotationTimersRef.current.get(object.objectType);
    if (existing) clearTimeout(existing);
    const timer = setTimeout(() => {
      roomRotationTimersRef.current.delete(object.objectType);
      void persistLayoutPatch({ action: "upsert_room_object", ...object, rotation });
    }, 140);
    roomRotationTimersRef.current.set(object.objectType, timer);
  }

  const tableById = useMemo(() => new Map(tables.map((table) => [table.id, table])), [tables]);

  const usedByTable = useMemo(() => {
    const map = new Map<string, number>();
    for (const person of people) {
      if (!person.tableId) continue;
      map.set(person.tableId, (map.get(person.tableId) ?? 0) + 1);
    }
    return map;
  }, [people]);

  const totalCapacity = useMemo(() => tables.reduce((sum, table) => sum + table.capacity, 0), [tables]);
  const seatedCount = useMemo(() => people.filter((person) => person.tableId).length, [people]);
  const unassignedCount = people.length - seatedCount;

  const groups = useMemo<UnassignedGroup[]>(() => {
    const partyIds = [...new Set(people.filter((person) => !person.tableId).map((person) => person.partyId))];
    return partyIds.map((partyId) => {
      const allPartyPeople = people.filter((person) => person.partyId === partyId);
      const members = allPartyPeople.filter((person) => !person.tableId);
      const tableFrequency = new Map<string, number>();
      for (const person of allPartyPeople.filter((person) => person.tableId)) {
        if (!person.tableId) continue;
        tableFrequency.set(person.tableId, (tableFrequency.get(person.tableId) ?? 0) + 1);
      }
      const existingTableId = [...tableFrequency.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? null;
      return {
        partyId,
        partyName: allPartyPeople[0]?.partyName ?? "Invitație",
        members,
        count: members.length,
        totalPartyCount: allPartyPeople.length,
        type: allPartyPeople.length > 1 ? "family" : "single",
        existingTableId,
      };
    });
  }, [people]);

  const filteredGroups = useMemo(() => {
    const query = search.trim().toLocaleLowerCase("ro");
    return groups.filter((group) => {
      if (filter !== "all" && group.type !== filter) return false;
      if (!query) return true;
      return [group.partyName, ...group.members.map((member) => member.fullName)]
        .join(" ")
        .toLocaleLowerCase("ro")
        .includes(query);
    });
  }, [filter, groups, search]);

  const fullscreenGroups = useMemo(() => {
    const query = fullscreenSearch.trim().toLocaleLowerCase("ro");
    if (!query) return groups;
    return groups.filter((group) => [group.partyName, ...group.members.map((member) => member.fullName)].join(" ").toLocaleLowerCase("ro").includes(query));
  }, [fullscreenSearch, groups]);

  const selectedTable = selectedTableId ? tableById.get(selectedTableId) ?? null : null;
  const selectedTablePeople = selectedTable
    ? people.filter((person) => person.tableId === selectedTable.id).slice().sort((a, b) => (a.seatIndex ?? 999) - (b.seatIndex ?? 999))
    : [];
  const movingPerson = movingGuest.guestId ? people.find((person) => person.id === movingGuest.guestId) ?? null : null;
  const seatPerson = seatPosition.guestId ? people.find((person) => person.id === seatPosition.guestId) ?? null : null;

  function usedSeats(tableId: string) {
    return usedByTable.get(tableId) ?? 0;
  }

  function freeSeats(table: SeatingTableModel) {
    return Math.max(0, table.capacity - usedSeats(table.id));
  }

  function recommendedTable(guestCount: number, existingTableId: string | null) {
    if (existingTableId) {
      const existing = tableById.get(existingTableId);
      if (existing && freeSeats(existing) >= guestCount) return existing.id;
    }
    return tables.filter((table) => freeSeats(table) >= guestCount).sort((a, b) => freeSeats(a) - freeSeats(b))[0]?.id ?? null;
  }

  const tableRecommendations = useMemo(() => {
    if (!selectedTable) return [] as Array<UnassignedGroup & { score: number; why: string }>;
    const free = freeSeats(selectedTable);
    return groups
      .filter((group) => group.count <= free)
      .map((group) => {
        let score = 0;
        if (group.existingTableId === selectedTable.id) score += 100;
        const freeAfter = free - group.count;
        score += Math.max(0, 20 - freeAfter);
        if (group.members.some((member) => member.guestType === "child") && v54TableType(selectedTable.shape) === "round") score += 4;
        const why = group.existingTableId === selectedTable.id
          ? "Alți membri ai familiei sunt deja la această masă"
          : group.count === free
            ? "Umple exact locurile disponibile"
            : "Încape fără să depășească capacitatea";
        return { ...group, score, why };
      })
      .sort((a, b) => b.score - a.score)
      .slice(0, 5);
  }, [groups, selectedTable, people]);

  const tableRects = useMemo(() => {
    const map = new Map<string, Rect>();
    for (const table of tables) {
      const dims = tableDims(table);
      map.set(table.id, rotatedRect(table.x, table.y, dims.w, dims.h, normAngle(table.rotation)));
    }
    return map;
  }, [tables]);

  const roomRects = useMemo(() => {
    const map = new Map<string, Rect>();
    for (const object of roomObjects) {
      if (!object.visible) continue;
      map.set(object.objectType, rotatedRect(object.x, object.y, object.width, object.height, normAngle(object.rotation)));
    }
    return map;
  }, [roomObjects]);

  function tableHasConflict(table: SeatingTableModel) {
    const current = tableRects.get(table.id) ?? null;
    if (tables.some((other) => other.id !== table.id && intersects(current, tableRects.get(other.id) ?? null, 10))) return true;
    return roomObjects.some((object) => object.visible && intersects(current, roomRects.get(object.objectType) ?? null, 9));
  }

  function roomObjectHasConflict(object: SeatingRoomObjectModel) {
    if (!object.visible) return false;
    const current = roomRects.get(object.objectType) ?? null;
    if (tables.some((table) => intersects(current, tableRects.get(table.id) ?? null, 9))) return true;
    return roomObjects.some((other) => other.visible && other.objectType !== object.objectType && intersects(current, roomRects.get(other.objectType) ?? null, 7));
  }

  const conflictCount = useMemo(() => {
    let count = 0;
    for (const table of tables) if (tableHasConflict(table)) count += 1;
    for (const object of roomObjects) if (roomObjectHasConflict(object)) count += 1;
    return count;
  }, [tables, roomObjects, tableRects, roomRects]);

  function openNewTable() {
    setTableEditor({
      open: true,
      tableId: null,
      name: `Masa ${tables.length + 1}`,
      capacity: 8,
      shape: "round",
      position: "auto",
      rotation: 0,
    });
  }

  function openEditTable(table: SeatingTableModel) {
    setTableEditor({
      open: true,
      tableId: table.id,
      name: table.name,
      capacity: table.capacity,
      shape: table.shape,
      position: "auto",
      rotation: normAngle(table.rotation),
    });
  }

  async function saveTable() {
    const result = await mutate(tableEditor.tableId ? "PATCH" : "POST", {
      action: tableEditor.tableId ? "update_table" : "create_table",
      tableId: tableEditor.tableId,
      name: tableEditor.name,
      capacity: tableEditor.capacity,
      shape: tableEditor.shape,
      position: tableEditor.position,
      rotation: normAngle(tableEditor.rotation),
    }, "table-save");
    if (result) {
      setTableEditor((current) => ({ ...current, open: false }));
      showToast(tableEditor.tableId ? "Configurația mesei a fost salvată." : "Masa a fost adăugată în plan.");
    }
  }

  async function deleteTable(tableId: string) {
    const table = tableById.get(tableId);
    if (!table) return;
    if (usedSeats(tableId) > 0) {
      showToast("Scoate sau mută persoanele înainte să ștergi masa.");
      return;
    }
    if (!window.confirm(`Ștergi ${table.name}?`)) return;
    const result = await mutate("DELETE", { tableId }, `delete-${tableId}`);
    if (result) {
      setSelectedTableId(null);
      showToast("Masa a fost ștearsă.");
    }
  }

  function openGroupAssignment(group: UnassignedGroup) {
    if (currentPlan === "free") {
      showToast("Planul Meselor este disponibil din PREMIUM.");
      return;
    }
    setAssignment({ open: true, title: group.partyName, guestIds: group.members.map((member) => member.id), existingTableId: group.existingTableId });
  }

  function openRsvpDetails(partyId: string) {
    setRsvpDetails({ open: true, partyId });
  }

  function startGroupDrag(group: UnassignedGroup) {
    draggedGroupRef.current = group;
  }

  function endGroupDrag() {
    draggedGroupRef.current = null;
  }

  async function dropGroupOnTable(table: SeatingTableModel) {
    const group = draggedGroupRef.current;
    draggedGroupRef.current = null;
    if (!group) return;
    if (freeSeats(table) < group.count) {
      showToast(`${table.name} nu are suficiente locuri pentru ${group.partyName}.`);
      return;
    }
    await assignGuestIds(group.members.map((member) => member.id), table.id, `${group.partyName} a fost așezat la ${table.name}.`);
  }

  async function assignGuestIds(guestIds: string[], tableId: string, message: string) {
    const result = await mutate("POST", { action: "assign_guests", guestIds, tableId }, "assign");
    if (result) {
      setAssignment((current) => ({ ...current, open: false }));
      setMovingGuest({ open: false, guestId: null });
      setFullscreenGuestsOpen(false);
      showToast(message);
    }
  }

  async function assignGuestToSeat(person: SeatingGuestModel, seatIndex: number) {
    if (!person.tableId) return;
    const result = await mutate("POST", {
      action: "assign_guest_to_seat",
      guestId: person.id,
      tableId: person.tableId,
      seatIndex,
    }, `seat-${person.id}`);
    if (result) {
      setSeatPosition({ open: false, guestId: null });
      showToast(`${person.fullName} a fost mutat pe locul ${seatIndex + 1}.`);
    }
  }

  async function unassignGuest(person: SeatingGuestModel) {
    const result = await mutate("POST", { action: "unassign_guests", guestIds: [person.id] }, `unassign-${person.id}`);
    if (result) {
      setMovingGuest({ open: false, guestId: null });
      setSeatPosition({ open: false, guestId: null });
      showToast(`${person.fullName} a revenit în lista de nealocați.`);
    }
  }

  async function autoSeat() {
    if (currentPlan !== "pro") {
      showToast("Auto-așezarea inteligentă este disponibilă în PRO.");
      return;
    }
    showToast("VELORA pregătește auto-așezarea…");
    const result = await mutate("POST", { action: "auto_seat" }, "auto");
    if (result) {
      const count = Number(result.autoSeatedGroups) || 0;
      showToast(count > 0 ? `Auto-așezare finalizată pentru ${count} ${plural(count, "grup", "grupuri")}.` : "Nu există grupuri care pot fi așezate automat.");
    }
  }

  function exportCsv() {
    const rows: (string | number)[][] = [["Masă", "Capacitate", "Loc", "Persoană", "Familie/Grup", "Tip", "Meniu", "Alergii"]];
    for (const table of tables) {
      const tablePeople = people.filter((person) => person.tableId === table.id).slice().sort((a, b) => (a.seatIndex ?? 999) - (b.seatIndex ?? 999));
      if (!tablePeople.length) rows.push([table.name, table.capacity, "", "", "", "", "", ""]);
      else for (const person of tablePeople) rows.push([table.name, table.capacity, person.seatIndex == null ? "" : person.seatIndex + 1, person.fullName, person.partyName, guestTypeLabel(person.guestType), person.menuChoice ?? "", person.allergies ?? ""]);
    }
    for (const person of people.filter((item) => !item.tableId)) {
      rows.push(["NEALOCAT", "", "", person.fullName, person.partyName, guestTypeLabel(person.guestType), person.menuChoice ?? "", person.allergies ?? ""]);
    }
    const csv = rows.map((row) => row.map((cell) => `"${String(cell ?? "").replaceAll('"', '""')}"`).join(",")).join("\r\n");
    const blob = new Blob(["\ufeff" + csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "velora-planul-meselor.csv";
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    setTimeout(() => URL.revokeObjectURL(url), 500);
    showToast("Planul Meselor a fost exportat.");
  }

  function canvasPoint(clientX: number, clientY: number) {
    const canvas = roomCanvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    return { x: (clientX - rect.left) / roomZoom, y: (clientY - rect.top) / roomZoom };
  }

  function snap(value: number) {
    return roomSnapEnabled ? Math.round(value / 10) * 10 : Math.round(value);
  }

  function startTableDrag(event: ReactPointerEvent<HTMLButtonElement>, table: SeatingTableModel) {
    const point = canvasPoint(event.clientX, event.clientY);
    if (!point) return;
    event.preventDefault();
    event.stopPropagation();
    tableDragNodeRef.current = roomCanvasRef.current?.querySelector<HTMLElement>(`[data-table="${table.id}"]`) ?? null;
    tableDragRef.current = { tableId: table.id, offsetX: point.x - table.x, offsetY: point.y - table.y, startX: table.x, startY: table.y, x: table.x, y: table.y };
  }

  function startRoomObjectDrag(event: ReactPointerEvent<HTMLButtonElement>, object: SeatingRoomObjectModel) {
    const point = canvasPoint(event.clientX, event.clientY);
    if (!point) return;
    event.preventDefault();
    event.stopPropagation();
    roomObjectDragNodeRef.current = roomCanvasRef.current?.querySelector<HTMLElement>(`[data-room-object="${object.objectType}"]`) ?? null;
    objectDragRef.current = { objectType: object.objectType, offsetX: point.x - object.x, offsetY: point.y - object.y, startX: object.x, startY: object.y, x: object.x, y: object.y };
  }

  useEffect(() => {
    function applyDragFrame() {
      dragFrameRef.current = null;
      const pointer = dragPointerRef.current;
      if (!pointer) return;
      const point = canvasPoint(pointer.x, pointer.y);
      if (!point) return;

      const tableDrag = tableDragRef.current;
      if (tableDrag) {
        const table = latestTablesRef.current.find((item) => item.id === tableDrag.tableId);
        const dims = table ? tableDims(table) : { w: 176, h: 176 };
        const rawX = snap(point.x - tableDrag.offsetX);
        const rawY = snap(point.y - tableDrag.offsetY);
        const bounded = clampRotatedPosition(rawX, rawY, dims.w, dims.h, table?.rotation ?? 0, 0);
        const x = bounded.x;
        const y = bounded.y;
        tableDrag.x = x;
        tableDrag.y = y;
        const node = tableDragNodeRef.current;
        if (node) {
          node.style.left = `${x}px`;
          node.style.top = `${y}px`;
        }
      }

      const objectDrag = objectDragRef.current;
      if (objectDrag) {
        const object = latestRoomObjectsRef.current.find((item) => item.objectType === objectDrag.objectType);
        const width = object?.width ?? 180;
        const height = object?.height ?? 100;
        const rawX = snap(point.x - objectDrag.offsetX);
        const rawY = snap(point.y - objectDrag.offsetY);
        const bounded = clampRotatedPosition(rawX, rawY, width, height, object?.rotation ?? 0, 0);
        const x = bounded.x;
        const y = bounded.y;
        objectDrag.x = x;
        objectDrag.y = y;
        const node = roomObjectDragNodeRef.current;
        if (node) {
          node.style.left = `${x}px`;
          node.style.top = `${y}px`;
        }
      }
    }

    function move(event: PointerEvent) {
      dragPointerRef.current = { x: event.clientX, y: event.clientY };
      if (dragFrameRef.current == null) dragFrameRef.current = requestAnimationFrame(applyDragFrame);
    }

    async function finish() {
      if (dragFrameRef.current != null) {
        cancelAnimationFrame(dragFrameRef.current);
        dragFrameRef.current = null;
        applyDragFrame();
      }
      dragPointerRef.current = null;

      const tableDrag = tableDragRef.current;
      if (tableDrag) {
        tableDragRef.current = null;
        tableDragNodeRef.current = null;
        if (Math.abs(tableDrag.x - tableDrag.startX) > 2 || Math.abs(tableDrag.y - tableDrag.startY) > 2) {
          setTables((current) => {
            const next = current.map((item) => item.id === tableDrag.tableId ? { ...item, x: tableDrag.x, y: tableDrag.y } : item);
            latestTablesRef.current = next;
            return next;
          });
          setUndoMove({ kind: "table-move", id: tableDrag.tableId, x: tableDrag.startX, y: tableDrag.startY });
          scheduleLayoutSave(`table:${tableDrag.tableId}`, { action: "move_table", tableId: tableDrag.tableId, x: tableDrag.x, y: tableDrag.y });
        }
      }

      const objectDrag = objectDragRef.current;
      if (objectDrag) {
        objectDragRef.current = null;
        roomObjectDragNodeRef.current = null;
        if (Math.abs(objectDrag.x - objectDrag.startX) > 2 || Math.abs(objectDrag.y - objectDrag.startY) > 2) {
          const object = latestRoomObjectsRef.current.find((item) => item.objectType === objectDrag.objectType);
          if (object) {
            const nextObject = { ...object, x: objectDrag.x, y: objectDrag.y };
            setRoomObjects((current) => {
              const next = current.map((item) => item.objectType === objectDrag.objectType ? nextObject : item);
              latestRoomObjectsRef.current = next;
              return next;
            });
            setUndoMove({ kind: "room-move", id: object.objectType, x: objectDrag.startX, y: objectDrag.startY });
            scheduleLayoutSave(`room:${object.objectType}`, { action: "upsert_room_object", ...nextObject });
          }
        }
      }
    }

    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", finish);
    window.addEventListener("pointercancel", finish);
    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", finish);
      window.removeEventListener("pointercancel", finish);
      if (dragFrameRef.current != null) {
        cancelAnimationFrame(dragFrameRef.current);
        dragFrameRef.current = null;
      }
    };
  }, [roomZoom, roomSnapEnabled]);

  function rotateTable(table: SeatingTableModel, delta = 15) {
    const step = delta < 0 ? -15 : 15;
    const previous = tableRotationShadowRef.current.get(table.id) ?? normAngle(table.rotation);
    const rotation = normAngle(previous + step);
    tableRotationShadowRef.current.set(table.id, rotation);
    setTables((current) => {
      const next = current.map((item) => item.id === table.id ? { ...item, rotation } : item);
      latestTablesRef.current = next;
      return next;
    });
    setUndoMove({ kind: "table-rotation", id: table.id, rotation: previous });
    scheduleTableRotationPersist(table.id, rotation);
  }

  function rotateRoomObject(object: SeatingRoomObjectModel, delta: number) {
    const step = delta < 0 ? -15 : 15;
    const previous = roomRotationShadowRef.current.get(object.objectType) ?? normAngle(object.rotation);
    const rotation = normAngle(previous + step);
    roomRotationShadowRef.current.set(object.objectType, rotation);
    setRoomObjects((current) => {
      const next = current.map((item) => item.objectType === object.objectType ? { ...item, rotation } : item);
      latestRoomObjectsRef.current = next;
      return next;
    });
    setUndoMove({ kind: "room-rotation", id: object.objectType, rotation: previous });
    scheduleRoomRotationPersist({ ...object, rotation }, rotation);
  }

  async function undoLastMove() {
    if (!undoMove) {
      showToast("Nu există încă o modificare de anulat.");
      return;
    }
    if (undoMove.kind === "table-move") {
      const result = await mutate("PATCH", { action: "move_table", tableId: undoMove.id, x: undoMove.x, y: undoMove.y }, `move-${undoMove.id}`);
      if (result) setUndoMove(null);
      return;
    }
    if (undoMove.kind === "table-rotation") {
      const result = await mutate("PATCH", { action: "rotate_table", tableId: undoMove.id, rotation: undoMove.rotation }, `rotate-${undoMove.id}`);
      if (result) setUndoMove(null);
      return;
    }
    const object = roomObjects.find((item) => item.objectType === undoMove.id);
    if (!object) return;
    if (undoMove.kind === "room-move") {
      const result = await mutate("PATCH", { action: "upsert_room_object", ...object, x: undoMove.x, y: undoMove.y }, `room-${object.objectType}`);
      if (result) setUndoMove(null);
      return;
    }
    const result = await mutate("PATCH", { action: "upsert_room_object", ...object, rotation: undoMove.rotation }, `room-${object.objectType}`);
    if (result) setUndoMove(null);
  }

  async function setRoomObjectVisible(object: SeatingRoomObjectModel, visible: boolean) {
    const result = await mutate("PATCH", { action: "upsert_room_object", ...object, visible }, `room-${object.objectType}`);
    if (result) showToast(visible ? `${object.label} este din nou vizibil.` : `${object.label} a fost scos din sală.`);
  }

  async function resetRoomSpaces() {
    for (const object of roomObjects) {
      if (!object.visible) {
        await mutate("PATCH", { action: "upsert_room_object", ...object, visible: true }, `room-${object.objectType}`);
      }
    }
    showToast("Toate spațiile au fost reactivate în sală.");
  }

  async function resetRoomObjectPositions() {
    for (const fallback of DEFAULT_ROOM_OBJECTS) {
      const current = roomObjects.find((item) => item.objectType === fallback.objectType);
      await mutate("PATCH", { action: "upsert_room_object", ...fallback, visible: current?.visible ?? true }, `room-${fallback.objectType}`);
    }
    showToast("Pozițiile spațiilor au fost resetate.");
  }

  async function resetRoomObjectPosition(object: SeatingRoomObjectModel) {
    const fallback = DEFAULT_ROOM_OBJECTS.find((item) => item.objectType === object.objectType);
    if (!fallback) return;
    const result = await mutate("PATCH", { action: "upsert_room_object", ...fallback, visible: object.visible }, `room-${object.objectType}`);
    if (result) showToast(`${object.label} a revenit la poziția inițială.`);
  }

  async function setRoomObjectPosition(object: SeatingRoomObjectModel, axis: "x" | "y", rawValue: number) {
    const proposedX = axis === "x" ? snap(rawValue) : object.x;
    const proposedY = axis === "y" ? snap(rawValue) : object.y;
    const bounded = clampRotatedPosition(proposedX, proposedY, object.width, object.height, object.rotation, 0);
    await mutate("PATCH", { action: "upsert_room_object", ...object, x: bounded.x, y: bounded.y }, `room-${object.objectType}`);
  }

  async function nudgeRoomObject(object: SeatingRoomObjectModel, dx: number, dy: number) {
    const bounded = clampRotatedPosition(
      snap(object.x + dx),
      snap(object.y + dy),
      object.width,
      object.height,
      object.rotation,
      0,
    );
    await mutate("PATCH", { action: "upsert_room_object", ...object, x: bounded.x, y: bounded.y }, `room-${object.objectType}`);
  }

  async function autoArrangeTables() {
    if (currentPlan === "free") {
      showToast("Aranjarea sălii este disponibilă din PREMIUM.");
      return;
    }
    const candidatePoints: { x: number; y: number }[] = [];
    for (let y = 270; y <= 650; y += 38) {
      for (let x = 72; x <= 1030; x += 46) candidatePoints.push({ x, y });
    }
    const placed: Rect[] = [];
    const targets: { table: SeatingTableModel; x: number; y: number }[] = [];
    let unresolved = 0;

    tables.forEach((table, index) => {
      const dims = tableDims(table);
      const preferred = candidatePoints.slice().sort((a, b) => {
        const da = Math.abs(a.x + dims.w / 2 - ROOM_WIDTH / 2) + Math.abs(a.y + dims.h / 2 - ROOM_HEIGHT / 2);
        const db = Math.abs(b.x + dims.w / 2 - ROOM_WIDTH / 2) + Math.abs(b.y + dims.h / 2 - ROOM_HEIGHT / 2);
        return index % 2 === 0 ? db - da : da - db;
      });
      let found: { x: number; y: number; rect: Rect } | null = null;
      for (const point of preferred) {
        const x = snap(point.x);
        const y = snap(point.y);
        if (x < 28 || y < 110 || x + dims.w > ROOM_WIDTH - 28 || y + dims.h > ROOM_HEIGHT - 28) continue;
        const rect = rotatedRect(x, y, dims.w, dims.h, table.rotation);
        const hitsRoom = roomObjects.some((object) => object.visible && intersects(rect, roomRects.get(object.objectType) ?? null, 12));
        const hitsTable = placed.some((other) => intersects(rect, other, 14));
        if (!hitsRoom && !hitsTable) { found = { x, y, rect }; break; }
      }
      if (found) {
        placed.push(found.rect);
        targets.push({ table, x: found.x, y: found.y });
      } else {
        unresolved += 1;
      }
    });

    for (const target of targets) {
      await mutate("PATCH", { action: "move_table", tableId: target.table.id, x: target.x, y: target.y }, `arrange-${target.table.id}`);
    }
    showToast(unresolved ? `Aranjare terminată · ${unresolved} mese necesită ajustare manuală.` : "Mesele au fost aranjate fără suprapuneri.");
  }

  function fitRoom(showMessage = true) {
    const viewport = roomViewportRef.current;
    if (!viewport) return;
    const width = Math.max(280, viewport.clientWidth - 24);
    const height = Math.max(300, viewport.clientHeight - 24);
    const zoom = clamp(Math.min(width / ROOM_WIDTH, height / ROOM_HEIGHT), 0.42, 1.45);
    setRoomZoom(Number(zoom.toFixed(3)));
    if (showMessage) showToast("Sala a fost încadrată în ecran.");
  }

  const assignmentRecommendation = assignment.open ? recommendedTable(assignment.guestIds.length, assignment.existingTableId) : null;
  const rsvpDetailsPeople = rsvpDetails.partyId ? people.filter((person) => person.partyId === rsvpDetails.partyId) : [];
  const rsvpDetailsPartyName = rsvpDetailsPeople[0]?.partyName ?? "Detalii RSVP";
  const rsvpDetailsSeated = rsvpDetailsPeople.filter((person) => person.tableId).length;

  function seatPoint(table: SeatingTableModel, index: number) {
    const dims = tableDims(table);
    const count = Math.max(1, table.capacity);
    const type = v54TableType(table.shape);
    if (type === "rect") {
      const inset = 9;
      const w = dims.w - inset * 2;
      const h = dims.h - inset * 2;
      const perimeter = 2 * (w + h);
      const distance = (index / count) * perimeter;
      let x = inset;
      let y = inset;
      if (distance < w) { x = inset + distance; y = inset; }
      else if (distance < w + h) { x = inset + w; y = inset + (distance - w); }
      else if (distance < 2 * w + h) { x = inset + w - (distance - w - h); y = inset + h; }
      else { x = inset; y = inset + h - (distance - 2 * w - h); }
      return { x, y };
    }
    const angle = (-90 + (360 / count) * index) * Math.PI / 180;
    const rx = dims.w / 2 - 6;
    const ry = type === "special" ? dims.h / 2 - 5 : dims.h / 2 - 6;
    return { x: dims.w / 2 + Math.cos(angle) * rx, y: dims.h / 2 + Math.sin(angle) * ry };
  }

  function renderGroupCard(group: UnassignedGroup, compact = false) {
    return (
      <article
        key={group.partyId}
        className={compact ? "fullscreen-guest-card" : "family-card"}
        draggable
        onDragStart={(event: ReactDragEvent<HTMLElement>) => {
          event.dataTransfer.effectAllowed = "move";
          event.dataTransfer.setData("text/plain", group.partyId);
          startGroupDrag(group);
        }}
        onDragEnd={endGroupDrag}
      >
        {compact ? (
          <>
            <div className="fullscreen-guest-card-top">
              <div><b>{group.partyName}</b><span>{group.count} {plural(group.count, "persoană", "persoane")} nealocate</span></div>
              <span className="group-status">{group.type === "family" ? "FAMILIE" : "INDIVIDUAL"}</span>
            </div>
            <div className="fullscreen-guest-members">
              {group.members.map((member) => <span key={member.id}>{member.fullName}<small>{guestTypeLabel(member.guestType)}{member.menuChoice ? ` · ${member.menuChoice}` : ""}</small></span>)}
            </div>
            {recommendedTable(group.count, group.existingTableId) && (
              <div className="fullscreen-guest-reco"><b>{tableById.get(recommendedTable(group.count, group.existingTableId)!)?.name} recomandată</b><span>{group.existingTableId ? "Alți membri ai familiei sunt deja aici." : "VELORA a ales masa cu potrivirea cea mai bună."}</span></div>
            )}
            <div className="fullscreen-guest-actions">
              <button className="btn" onClick={() => openRsvpDetails(group.partyId)}>Detalii RSVP</button>
              <button className="btn primary fullscreen-seat-btn" onClick={() => { setFullscreenGuestsOpen(false); openGroupAssignment(group); }}>Așază la masă</button>
            </div>
          </>
        ) : (
          <>
            <div className="family-top">
              <div className="family-name">
                <b>{group.partyName}</b>
                <span>{group.count} {plural(group.count, "persoană fără masă", "persoane fără masă")}</span>
              </div>
              <span className="group-status">{group.type === "family" ? "GRUP" : "INDIVIDUAL"}</span>
            </div>
            <div className="members">
              {group.members.map((member) => (
                <div className="member" key={member.id}>
                  <span>{member.fullName}</span>
                  <small>{guestTypeLabel(member.guestType)}</small>
                </div>
              ))}
            </div>
            {group.existingTableId && tableById.get(group.existingTableId) && (
              <div className="family-existing-table"><b>Familie deja începută</b><span>{tableById.get(group.existingTableId)?.name} are deja membri din acest grup.</span></div>
            )}
            <div className="card-actions">
              <button className="mini-btn" onClick={() => openRsvpDetails(group.partyId)}>Detalii RSVP</button>
              <button className="mini-btn primary" onClick={() => openGroupAssignment(group)}>Așază la masă</button>
            </div>
          </>
        )}
      </article>
    );
  }

  const overlayVisible = Boolean(selectedTable || movingGuest.open || seatPosition.open);

  return (
    <div className={`v54-seat-root ${roomFullscreen ? "room-fullscreen-open" : ""}`}>
      <style dangerouslySetInnerHTML={{ __html: `${V54_SEATING_CSS}\n${SEATING_CANVAS_POLISH_CSS}` }} />
      <div className="app">
        <main className="main">
          <section className="hero">
            <div>
              <div className="eyebrow">RSVP → Seating</div>
              <h1>Planul Meselor</h1>
              <p className="lead">Organizează invitații la mese și adaptează planul sălii după configurația locației. Poți muta mesele și spațiile direct în plan, verifica locurile disponibile și completa rapid mesele cu invitații confirmați.</p>
            </div>
            <div className="hero-actions">
              <button className="btn" onClick={openNewTable}>+ Adaugă masă</button>
              <button className="btn" onClick={undoLastMove}><Icon name="undo" /><span>Anulează ultima mutare</span></button>
              <button className="btn" onClick={exportCsv}>Exportă plan</button>
              <button className="btn primary" onClick={autoSeat} disabled={working === "auto"}>Auto-așezare · PRO</button>
            </div>
          </section>

          <section className="stats">
            <div className="stat"><span className="mini live">SALA</span><b>{tables.length}</b><span>Mese configurate</span><small>{totalCapacity} {plural(totalCapacity, "loc total", "locuri totale")}</small></div>
            <div className="stat"><span className="mini live">OCUPARE</span><b>{seatedCount} / {totalCapacity}</b><span>Locuri ocupate</span><small>{Math.max(0, totalCapacity - seatedCount)} {plural(Math.max(0, totalCapacity - seatedCount), "loc liber", "locuri libere")}</small></div>
            <div className="stat"><span className="mini">RSVP</span><b>{people.length}</b><span>Persoane confirmate</span><small>Date primite din RSVP</small></div>
            <div className="stat"><span className="mini warn">ATENȚIE</span><b>{unassignedCount}</b><span>Nealocați</span><small>{unassignedCount ? "Necesită o masă" : "Toți sunt așezați"}</small></div>
          </section>

          <div className="workspace">
            <aside className="panel guest-panel">
              <div className="panel-head">
                <div><h2>Nealocați</h2><div className="sub">Invitați confirmați prin RSVP care încă au nevoie de un loc la masă.</div></div>
                <span className="badge">{currentPlan.toUpperCase()}</span>
              </div>
              <div className="search-wrap"><span><Icon name="search" /></span><input className="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Caută invitat sau grup…" /></div>
              <div className="filters">
                <button className={`filter ${filter === "all" ? "active" : ""}`} onClick={() => setFilter("all")}>Toți</button>
                <button className={`filter ${filter === "family" ? "active" : ""}`} onClick={() => setFilter("family")}>Grupuri</button>
                <button className={`filter ${filter === "single" ? "active" : ""}`} onClick={() => setFilter("single")}>Individuali</button>
              </div>
              <div className="hint">Alege „Așază” pentru selectarea rapidă a mesei sau trage invitația direct pe masă.</div>
              <div className="group-list">
                {filteredGroups.length ? filteredGroups.map((group) => renderGroupCard(group)) : (
                  <div className="hint"><b>{unassignedCount ? "Nu există rezultate" : "Toți invitații sunt așezați"}</b><br />{unassignedCount ? "Schimbă filtrul sau caută alt nume." : "Planul Meselor nu mai are persoane nealocate."}</div>
                )}
              </div>
            </aside>

            <section className={`panel room-panel ${roomFullscreen ? "fullscreen" : ""}`}>
              <div className="room-fullscreen-head">
                <div className="fullscreen-title-row">
                  <div><span>PLANUL MESELOR</span><b>Sala principală</b></div>
                  <div className="fullscreen-head-tools">
                    <button className="fullscreen-more" onClick={() => setMoreOpen(true)} aria-label="Mai multe acțiuni"><Icon name="more" /></button>
                    <button className="fullscreen-close" onClick={() => setRoomFullscreen(false)} aria-label="Închide ecranul complet"><Icon name="x" /></button>
                  </div>
                </div>
              </div>

              <div className="room-toolbar">
                <div>
                  <h2>Sala principală</h2>
                  <div className="sub">{venueName || "Locație nesetată"} · {totalCapacity} locuri configurate</div>
                  <div className="room-product-hint">
                    <span>Trage mesele și spațiile · rotește cu ↻ · locurile sunt individuale.</span>
                    <span className={`v30-room-health ${conflictCount ? "warn" : "ok"}`}>{conflictCount ? `${conflictCount} suprapuneri` : "Plan fără suprapuneri"}</span>
                    <span className={`v30-save-state ${working || layoutSaving ? "saving" : ""}`}>{working || layoutSaving ? "Se salvează…" : "Salvat automat"}</span>
                  </div>
                </div>
                <div className="room-actions compact-actions">
                  <button className="btn icon-btn" onClick={openNewTable}><span className="icon"><Icon name="plus" /></span><span>Masă</span></button>
                  <button className="btn icon-btn" onClick={undoLastMove}><span className="icon"><Icon name="undo" /></span><span>Undo</span></button>
                  <button className="btn icon-btn" onClick={exportCsv}><span className="icon"><Icon name="download" /></span><span>Export</span></button>
                  <button className="btn icon-btn" onClick={() => setSpacesOpen(true)}><span className="icon"><Icon name="grid" /></span><span>Spații</span></button>
                  <button className="btn primary icon-btn" onClick={() => setRoomFullscreen(true)}><span className="icon"><Icon name="maximize" /></span><span className="action-label">Ecran complet</span></button>
                </div>
              </div>

              <div className="room-scroll" ref={roomViewportRef}>
                <div className="room-fit-wrap" style={{ width: ROOM_WIDTH * roomZoom, height: ROOM_HEIGHT * roomZoom }}>
                  <div
                    ref={roomCanvasRef}
                    className={`room-canvas ${roomSnapEnabled ? "snap-grid" : ""}`}
                    style={{ transform: `scale(${roomZoom})`, transformOrigin: "top left" }}
                    onPointerDown={(event) => {
                      if (event.target === event.currentTarget) {
                        setCanvasSelectedTableId(null);
                        setCanvasSelectedRoomId(null);
                      }
                    }}
                  >
                    {roomObjects.filter((object) => object.visible).map((object) => {
                      const conflict = roomObjectHasConflict(object);
                      const style = {
                        left: object.x,
                        top: object.y,
                        width: object.width,
                        height: object.height,
                        "--room-rotation": `${normAngle(object.rotation)}deg`,
                        "--room-counter": `${-normAngle(object.rotation)}deg`,
                      } as CSSProperties;
                      return (
                        <div
                          key={object.objectType}
                          data-room-object={object.objectType}
                          className={`${roomObjectClass(object.objectType)} ${conflict ? "room-layout-conflict" : ""} ${canvasSelectedRoomId === object.objectType ? "v34-selected-room" : ""}`}
                          style={style}
                          onPointerDownCapture={() => { setCanvasSelectedRoomId(object.objectType); setCanvasSelectedTableId(null); }}
                        >
                          <button
                            type="button"
                            className="move-handle table-move-grip room-move-grip"
                            onPointerDown={(event) => startRoomObjectDrag(event, object)}
                            aria-label={`Mută ${object.label}`}
                            title={`Mută ${object.label}`}
                          ><Icon name="move" /><span>Mută</span></button>
                          <button
                            type="button"
                            className="table-rotate-btn room-rotate-btn"
                            onPointerDown={(event) => { event.preventDefault(); event.stopPropagation(); }}
                            onClick={(event) => { event.preventDefault(); event.stopPropagation(); void rotateRoomObject(object, 15); }}
                            aria-label={`Rotește ${object.label}`}
                            title={`Rotește ${object.label} cu 15°`}
                          ><Icon name="rotate" /></button>
                          <button
                            type="button"
                            className="table-quick-remove room-quick-remove"
                            onPointerDown={(event) => { event.preventDefault(); event.stopPropagation(); }}
                            onClick={(event) => { event.preventDefault(); event.stopPropagation(); void setRoomObjectVisible(object, false); }}
                            aria-label={`Scoate ${object.label} din sală`}
                            title={`Scoate ${object.label} din sală`}
                          ><Icon name="x" /></button>
                          {object.objectType === "stage" || object.objectType === "dance" || object.objectType === "entrance" ? (
                            <>{object.label}{object.objectType === "dance" && <small>spațiu central</small>}</>
                          ) : (
                            <><h4>{object.label}</h4><b>{roomObjectSubtitle(object.objectType)}</b></>
                          )}
                        </div>
                      );
                    })}

                    {tables.map((table) => {
                      const used = usedSeats(table.id);
                      const full = used >= table.capacity;
                      const tablePeople = people.filter((person) => person.tableId === table.id);
                      const bySeat = new Map<number, SeatingGuestModel>(tablePeople.map((person) => [person.seatIndex ?? -1, person]));
                      const dims = tableDims(table);
                      const rotation = normAngle(table.rotation);
                      const type = v54TableType(table.shape);
                      const style = {
                        left: table.x,
                        top: table.y,
                        width: dims.w,
                        height: dims.h,
                        "--table-rotation": `${rotation}deg`,
                        "--seat-counter": `${-rotation}deg`,
                      } as CSSProperties;
                      return (
                        <div
                          key={table.id}
                          data-table={table.id}
                          className={`table-node type-${type} ${tableHasConflict(table) ? "layout-conflict" : ""} ${canvasSelectedTableId === table.id ? "v34-selected-table" : ""}`}
                          style={style}
                          onPointerDownCapture={() => { setCanvasSelectedTableId(table.id); setCanvasSelectedRoomId(null); }}
                          onDragOver={(event) => { event.preventDefault(); event.dataTransfer.dropEffect = "move"; }}
                          onDrop={(event) => { event.preventDefault(); void dropGroupOnTable(table); }}
                        >
                          <div className="table-visual">
                            {Array.from({ length: table.capacity }, (_, seatIndex) => {
                              const point = seatPoint(table, seatIndex);
                              const person = bySeat.get(seatIndex);
                              return (
                                <button
                                  key={seatIndex}
                                  className={`seat-marker ${person ? `occupied ${person.guestType === "child" ? "child" : ""}` : ""}`}
                                  style={{ left: point.x, top: point.y }}
                                  data-seat-label={person ? `${person.fullName} · Loc ${seatIndex + 1}` : `Loc ${seatIndex + 1} liber`}
                                  onClick={(event) => {
                                    event.stopPropagation();
                                    if (person) setSeatPosition({ open: true, guestId: person.id });
                                    else setSelectedTableId(table.id);
                                  }}
                                >{person ? initials(person.fullName) : seatIndex + 1}</button>
                              );
                            })}
                            <div className="rim" />
                            <div className="table-core">
                              <b>{table.name}</b>
                              <div className="capacity">{used} / {table.capacity} locuri</div>
                              <button className="open-table" onClick={(event) => { event.stopPropagation(); setSelectedTableId(table.id); }}>Vezi masa</button>
                            </div>
                          </div>
                          <button className="move-handle table-move-grip" onPointerDown={(event) => startTableDrag(event, table)} aria-label={`Mută ${table.name}`}><Icon name="move" /><span>Mută</span></button>
                          <button className="table-rotate-btn" onClick={(event) => { event.stopPropagation(); void rotateTable(table, 15); }} aria-label={`Rotește ${table.name}`}><Icon name="rotate" /></button>
                          <button className="table-quick-remove" onClick={(event) => { event.stopPropagation(); void deleteTable(table.id); }} aria-label={`Scoate ${table.name} din sală`}><Icon name="trash" /></button>
                          <div className={`table-status ${full ? "is-full" : used ? "is-used" : "is-free"}`}>{full ? "Completă" : used ? `${used} ocup.` : "Liberă"}</div>
                        </div>
                      );
                    })}

                    {!tables.length && (
                      <div style={{ position: "absolute", left: "50%", top: "50%", transform: "translate(-50%,-50%)", zIndex: 8, width: 340, textAlign: "center", padding: 22, borderRadius: 20, border: "1px solid #d8cdbc", background: "rgba(255,253,249,.95)", boxShadow: "0 18px 50px rgba(40,30,20,.12)" }}>
                        <b style={{ display: "block", fontFamily: "Cormorant Garamond,serif", fontSize: 26 }}>Creează prima masă</b>
                        <span style={{ display: "block", marginTop: 8, color: "#786f65", fontSize: 13 }}>După ce adaugi mesele, invitații confirmați pot fi așezați din panoul „Nealocați”.</span>
                        <button className="btn primary" style={{ marginTop: 14 }} onClick={openNewTable}>+ Adaugă masă</button>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <div className="room-zoom-controls">
                <button onClick={() => setRoomZoom((value) => Number(clamp(value - 0.1, 0.42, 1.45).toFixed(2)))} aria-label="Micșorează">−</button>
                <button className="fit" onClick={() => fitRoom(true)} aria-label="Potrivește sala în ecran">Fit</button>
                <button onClick={() => setRoomZoom((value) => Number(clamp(value + 0.1, 0.42, 1.45).toFixed(2)))} aria-label="Mărește">+</button>
              </div>

              <div className="room-quick-dock">
                <button className="room-tool-btn accent" onClick={openNewTable}><span className="tool-icon"><Icon name="plus" /></span><span className="tool-label">Masă</span></button>
                <button className="room-tool-btn" onClick={undoLastMove}><span className="tool-icon"><Icon name="undo" /></span><span className="tool-label">Undo</span></button>
                <button className="room-tool-btn" onClick={autoSeat}><span className="tool-icon"><Icon name="sparkles" /></span><span className="tool-label">Auto</span></button>
                <button className="room-tool-btn" onClick={() => setSpacesOpen(true)}><span className="tool-icon"><Icon name="grid" /></span><span className="tool-label">Spații</span></button>
                <button className="room-tool-btn primary" onClick={() => setFullscreenGuestsOpen(true)}><span className="tool-icon"><Icon name="users" /></span><span className="tool-label">Invitați</span></button>
              </div>
            </section>
          </div>
        </main>
      </div>

      <div className={`overlay ${overlayVisible ? "show" : ""}`} onClick={() => { setSelectedTableId(null); setAssignment((state) => ({ ...state, open: false })); setMovingGuest({ open: false, guestId: null }); setSeatPosition({ open: false, guestId: null }); }} />

      <aside className={`drawer ${selectedTable ? "open" : ""}`} aria-hidden={!selectedTable}>
        {selectedTable && (
          <>
            <div className="drawer-head"><div><div className="eyebrow">MASĂ</div><h3>{selectedTable.name}</h3></div><button className="close" onClick={() => setSelectedTableId(null)}><Icon name="x" /></button></div>
            <div className="drawer-summary"><div><span>Ocupate</span><b>{selectedTablePeople.length} / {selectedTable.capacity}</b></div><div><span>Libere</span><b>{freeSeats(selectedTable)}</b></div></div>
            <div className="assigned-list">
              {!selectedTablePeople.length ? <div className="hint"><b>Masa este liberă.</b><br />Așază o familie sau o persoană din lista de nealocați.</div> : selectedTablePeople.map((person) => (
                <div className="assigned-person" key={person.id}>
                  <div className="person-avatar">{initials(person.fullName)}</div>
                  <div><b>{person.fullName}</b><span>{person.partyName} · {guestTypeLabel(person.guestType)} · {person.menuChoice || "Meniu nesetat"}{person.allergies ? ` · ${person.allergies}` : ""}</span></div>
                  <div className="v30-assigned-actions">
                    <button onClick={() => setSeatPosition({ open: true, guestId: person.id })}>Loc {(person.seatIndex ?? 0) + 1}</button>
                    <button onClick={() => setMovingGuest({ open: true, guestId: person.id })}>Altă masă</button>
                    <button onClick={() => unassignGuest(person)}>Scoate</button>
                  </div>
                </div>
              ))}
            </div>

            <div className="table-recommendations">
              <div className="recommendation-head"><div><span>RECOMANDĂRI</span><b>Potriviți pentru această masă</b></div><small>{freeSeats(selectedTable)} {plural(freeSeats(selectedTable), "loc liber", "locuri libere")}</small></div>
              <div className="recommendation-list">
                {freeSeats(selectedTable) <= 0 ? <div className="recommendation-empty">Masa este completă. Pentru alte modificări poți muta sau scoate persoanele deja așezate.</div> : !tableRecommendations.length ? <div className="recommendation-empty">Nu există momentan familii sau persoane nealocate care să încapă în locurile disponibile.</div> : tableRecommendations.map((group, index) => (
                  <div className={`recommendation-card ${index === 0 ? "recommended" : ""}`} key={group.partyId}>
                    <div><b>{group.partyName}</b><span>{group.count} {plural(group.count, "persoană", "persoane")} · {group.members.map((person) => person.fullName).join(", ")}</span><small>{index === 0 ? "Recomandarea VELORA · " : ""}{group.why}</small></div>
                    <button className={`btn ${index === 0 ? "primary" : ""}`} onClick={() => assignGuestIds(group.members.map((member) => member.id), selectedTable.id, `${group.partyName} a fost așezat la ${selectedTable.name}.`)}>Adaugă aici</button>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}
      </aside>
      <div className="drawer-actions" style={{ display: selectedTable ? "grid" : "none" }}>
        <button className="btn" onClick={() => selectedTable && openEditTable(selectedTable)}>Editează masa</button>
        <button className="btn primary" onClick={() => setSelectedTableId(null)}>Închide</button>
      </div>

      <div className={`assignment-backdrop ${assignment.open ? "show" : ""}`} onClick={() => setAssignment((state) => ({ ...state, open: false }))}>
        <section className="assignment-popup" role="dialog" aria-modal="true" aria-label={`Așază ${assignment.title} la masă`} onClick={(event) => event.stopPropagation()}>
          <div className="assignment-handle" />
          <div className="assignment-head">
            <div>
              <span>AȘEZARE LA MASĂ</span>
              <h3>Așază: {assignment.title}</h3>
              <p>{assignment.guestIds.length} {plural(assignment.guestIds.length, "persoană nealocată", "persoane nealocate")}. VELORA păstrează grupul împreună.</p>
            </div>
            <button className="room-spaces-close" onClick={() => setAssignment((state) => ({ ...state, open: false }))} aria-label="Închide"><Icon name="x" /></button>
          </div>
          <div className="table-options assignment-table-options">
            {tables.map((table) => {
              const free = freeSeats(table);
              const enough = free >= assignment.guestIds.length;
              const recommended = assignmentRecommendation === table.id;
              return <button key={table.id} className={`table-option ${enough ? "" : "full"} ${recommended ? "recommended" : ""}`} disabled={!enough} onClick={() => assignGuestIds(assignment.guestIds, table.id, `${assignment.title} a fost așezat la ${table.name}.`)}><b>{table.name}</b><span>{free} {plural(free, "loc liber", "locuri libere")} din {table.capacity}</span>{recommended && <small>Recomandată de VELORA</small>}</button>;
            })}
          </div>
          {!tables.length && <div className="assignment-empty"><b>Nu există mese configurate.</b><span>Închide fereastra și adaugă prima masă în Sala principală.</span></div>}
          <div className="assignment-footer"><button className="btn" onClick={() => setAssignment((state) => ({ ...state, open: false }))}>Anulează</button></div>
        </section>
      </div>

      <div className={`rsvp-details-backdrop ${rsvpDetails.open ? "show" : ""}`} onClick={() => setRsvpDetails({ open: false, partyId: null })}>
        <section className="rsvp-details-popup" role="dialog" aria-modal="true" aria-label={`Detalii RSVP ${rsvpDetailsPartyName}`} onClick={(event) => event.stopPropagation()}>
          <div className="rsvp-details-head">
            <div><span>DETALII RSVP</span><h3>{rsvpDetailsPartyName}</h3><p>Persoanele confirmate disponibile în Planul Meselor și informațiile primite prin RSVP.</p></div>
            <button className="room-spaces-close" onClick={() => setRsvpDetails({ open: false, partyId: null })} aria-label="Închide"><Icon name="x" /></button>
          </div>
          <div className="rsvp-details-summary">
            <div><span>Confirmați</span><b>{rsvpDetailsPeople.length}</b></div>
            <div><span>Așezați</span><b>{rsvpDetailsSeated}</b></div>
            <div><span>Fără masă</span><b>{Math.max(0, rsvpDetailsPeople.length - rsvpDetailsSeated)}</b></div>
          </div>
          <div className="rsvp-details-list">
            {rsvpDetailsPeople.map((person) => {
              const table = person.tableId ? tableById.get(person.tableId) : null;
              return (
                <article key={person.id}>
                  <div className="rsvp-person-top"><div><b>{person.fullName}</b><span>{guestTypeLabel(person.guestType)}</span></div><em className={table ? "seated" : "unseated"}>{table ? `${table.name}${person.seatIndex == null ? "" : ` · Loc ${person.seatIndex + 1}`}` : "Fără masă"}</em></div>
                  <div className="rsvp-person-meta">
                    <span><small>Meniu</small><b>{person.menuChoice || "Nespecificat"}</b></span>
                    <span><small>Alergii</small><b>{person.allergies || "—"}</b></span>
                  </div>
                </article>
              );
            })}
            {!rsvpDetailsPeople.length && <div className="assignment-empty"><b>Nu există persoane confirmate în acest grup.</b><span>Detaliile disponibile în Seating apar după confirmarea RSVP.</span></div>}
          </div>
          <div className="assignment-footer"><button className="btn primary" onClick={() => setRsvpDetails({ open: false, partyId: null })}>Închide</button></div>
        </section>
      </div>

      <div className={`sheet ${movingGuest.open ? "open" : ""}`}>
        <div className="sheet-handle" /><h3>{movingPerson ? `Mută: ${movingPerson.fullName}` : "Mută persoana"}</h3><p>Alege o altă masă sau scoate persoana din plan pentru a o rearanja.</p>
        <div className="table-options">
          {movingPerson && tables.filter((table) => table.id !== movingPerson.tableId).map((table) => {
            const free = freeSeats(table);
            return <button key={table.id} className={`table-option ${free < 1 ? "full" : ""}`} disabled={free < 1} onClick={() => assignGuestIds([movingPerson.id], table.id, `${movingPerson.fullName} a fost mutat la ${table.name}.`)}><b>{table.name}</b><span>{free} {plural(free, "loc liber", "locuri libere")} din {table.capacity}</span></button>;
          })}
          {movingPerson && <button className="table-option" onClick={() => unassignGuest(movingPerson)}><b>Scoate din plan</b><span>Persoana revine la Nealocați</span></button>}
        </div>
        <button className="btn" style={{ width: "100%", minHeight: 49, marginTop: 10 }} onClick={() => setMovingGuest({ open: false, guestId: null })}>Anulează</button>
      </div>

      <div className={`sheet v30-seat-sheet ${seatPosition.open ? "open" : ""}`}>
        <div className="sheet-handle" /><h3>{seatPerson && seatPerson.tableId ? `${seatPerson.fullName} · ${tableById.get(seatPerson.tableId)?.name ?? "Masă"}` : "Poziție la masă"}</h3><p>Alege poziția exactă a persoanei în jurul mesei. Locurile ocupate de alte persoane sunt blocate.</p>
        <div className="v30-seat-grid">
          {seatPerson?.tableId && tableById.get(seatPerson.tableId) && Array.from({ length: tableById.get(seatPerson.tableId)!.capacity }, (_, index) => {
            const other = people.find((person) => person.tableId === seatPerson.tableId && person.id !== seatPerson.id && person.seatIndex === index);
            const current = seatPerson.seatIndex === index;
            return <button key={index} className={`v30-seat-choice ${current ? "current" : ""} ${other ? "blocked" : ""}`} disabled={Boolean(other) || working === `seat-${seatPerson.id}`} onClick={() => assignGuestToSeat(seatPerson, index)}><b>Loc {index + 1}</b><span>{current ? "Poziția actuală" : other ? other.fullName : "Liber"}</span></button>;
          })}
        </div>
        <button className="btn" style={{ width: "100%", minHeight: 49, marginTop: 10 }} onClick={() => setSeatPosition({ open: false, guestId: null })}>Închide</button>
      </div>

      <div className={`modal ${tableEditor.open ? "show" : ""}`}>
        <div className="modal-backdrop" onClick={() => setTableEditor((state) => ({ ...state, open: false }))} />
        <div className="modal-box">
          <button className="modal-close" onClick={() => setTableEditor((state) => ({ ...state, open: false }))}><Icon name="x" /></button>
          <div className="eyebrow">CONFIGURARE SALĂ</div><h3>{tableEditor.tableId ? "Editează masa" : "Adaugă masă"}</h3><p>Poți modifica numele și capacitatea. VELORA nu permite reducerea capacității sub numărul de persoane deja așezate.</p>
          <label className="field"><span>Numele mesei</span><input value={tableEditor.name} onChange={(event) => setTableEditor((state) => ({ ...state, name: event.target.value }))} placeholder="Ex. Masa 5" /></label>
          <div className="inline">
            <label className="field"><span>Capacitate</span><input type="number" min={2} max={20} value={tableEditor.capacity} onChange={(event) => setTableEditor((state) => ({ ...state, capacity: Number(event.target.value) || 2 }))} /></label>
            <label className="field"><span>Tip masă</span><select value={tableEditor.shape} onChange={(event) => setTableEditor((state) => ({ ...state, shape: event.target.value }))}><option value="round">Rotundă</option><option value="rectangle">Dreptunghiulară</option><option value="oval">Masă specială</option></select></label>
          </div>
          <label className="field"><span>Rotire masă</span><div className="v30-rotation-row"><input type="range" min={0} max={345} step={15} value={tableEditor.rotation} onChange={(event) => setTableEditor((state) => ({ ...state, rotation: Number(event.target.value) }))} /><span className="v30-rotation-value">{tableEditor.rotation}°</span></div></label>
          {!tableEditor.tableId && <label className="field"><span>Poziție inițială</span><select value={tableEditor.position} onChange={(event) => setTableEditor((state) => ({ ...state, position: event.target.value as TableEditorState["position"] }))}><option value="auto">Automată</option><option value="left">Stânga</option><option value="right">Dreapta</option><option value="bottom">În spate</option><option value="center">În centru</option></select></label>}
          <div className="modal-actions">
            {tableEditor.tableId ? <button className="btn danger" onClick={() => deleteTable(tableEditor.tableId!)}>Șterge masa</button> : <button className="btn" onClick={() => setTableEditor((state) => ({ ...state, open: false }))}>Anulează</button>}
            <button className="btn primary" disabled={working === "table-save"} onClick={saveTable}>Salvează masa</button>
          </div>
        </div>
      </div>

      <div className={`fullscreen-guests-backdrop ${fullscreenGuestsOpen ? "show" : ""}`} onClick={() => setFullscreenGuestsOpen(false)}>
        <aside className="fullscreen-guests-panel" onClick={(event) => event.stopPropagation()}>
          <div className="fullscreen-guests-handle" />
          <div className="fullscreen-guests-head"><div><span>INVITAȚI NEALOCAȚI</span><h3>Invitați nealocați</h3><p>{unassignedCount ? `${unassignedCount} ${plural(unassignedCount, "persoană nealocată", "persoane nealocate")} · alege grupul și apoi masa` : "Toți invitații confirmați sunt deja așezați."}</p></div><button className="room-spaces-close" onClick={() => setFullscreenGuestsOpen(false)}><Icon name="x" /></button></div>
          <div className="fullscreen-guests-search"><span><Icon name="search" /></span><input value={fullscreenSearch} onChange={(event) => setFullscreenSearch(event.target.value)} placeholder="Caută invitat sau grup…" /></div>
          <div className="fullscreen-guests-list">{fullscreenGroups.length ? fullscreenGroups.map((group) => renderGroupCard(group, true)) : <div className="recommendation-empty">Toți invitații sunt așezați.</div>}</div>
        </aside>
      </div>

      <div className={`room-more-backdrop ${moreOpen ? "show" : ""}`} onClick={() => setMoreOpen(false)}>
        <div className="room-more-sheet" onClick={(event) => event.stopPropagation()}>
          <div className="room-spaces-handle" />
          <div className="room-more-head"><div><span>MAI MULTE</span><h3>Acțiuni pentru sală</h3></div><button className="room-spaces-close" onClick={() => setMoreOpen(false)}><Icon name="x" /></button></div>
          <div className="room-more-list">
            <button onClick={() => { exportCsv(); setMoreOpen(false); }}><span className="more-icon"><Icon name="download" /></span><span><b>Exportă planul</b><small>Descarcă așezarea și invitații în CSV.</small></span></button>
            <button onClick={() => { setMoreOpen(false); setSpacesOpen(true); }}><span className="more-icon">▦</span><span><b>Spații ascunse / vizibile</b><small>Alege ce zone ale locației apar în plan.</small></span></button>
            <button onClick={() => { fitRoom(true); setMoreOpen(false); }}><span className="more-icon">⌾</span><span><b>Centrează sala</b><small>Revino rapid la încadrarea recomandată.</small></span></button>
            <button onClick={() => { void resetRoomSpaces(); setMoreOpen(false); }}><span className="more-icon">↺</span><span><b>Reafișează toate spațiile</b><small>Reactivează toate elementele ascunse ale locației.</small></span></button>
            <button onClick={() => setRoomSnapEnabled((value) => !value)}><span className="more-icon"><Icon name="grid" /></span><span><b>Aliniere la grilă</b><small>{roomSnapEnabled ? "Activă · pași de 10 px" : "Dezactivată · poziționare liberă"}</small></span></button>
            <button onClick={() => { void autoArrangeTables(); setMoreOpen(false); }}><span className="more-icon"><Icon name="sparkles" /></span><span><b>Aranjează mesele automat</b><small>VELORA caută poziții fără suprapuneri în jurul spațiilor sălii.</small></span></button>
            <button onClick={() => { void resetRoomObjectPositions(); setMoreOpen(false); }}><span className="more-icon">↺</span><span><b>Resetează pozițiile spațiilor</b><small>Readuce Bar, Intrare, Scenă și restul la poziția inițială.</small></span></button>
          </div>
        </div>
      </div>

      <div className={`room-spaces-backdrop ${spacesOpen ? "show" : ""}`} onClick={() => setSpacesOpen(false)}>
        <div className="room-spaces-sheet" onClick={(event) => event.stopPropagation()}>
          <div className="room-spaces-handle" />
          <div className="room-spaces-head"><div><span>ELEMENTE SALĂ</span><h3>Arată sau scoate spațiile din sală</h3><p>Alege elementele locației care apar în planul sălii.</p></div><button className="room-spaces-close" onClick={() => setSpacesOpen(false)}><Icon name="x" /></button></div>
          <div className="room-spaces-grid">
            {roomObjects.map((object) => (
              <article className="v30-space-card" key={object.objectType}>
                <div className="v30-space-top">
                  <div className="v30-space-copy"><b>{object.label}</b><span>{object.visible ? "Vizibil" : "Ascuns"} · X {Math.round(object.x)} · Y {Math.round(object.y)} · {normAngle(object.rotation)}°</span></div>
                  <span className="v30-seat-pill">{normAngle(object.rotation)}°</span>
                </div>
                <div className="v30-space-actions">
                  <button className={object.visible ? "active" : ""} onClick={() => setRoomObjectVisible(object, !object.visible)}>{object.visible ? "Ascunde" : "Arată"}</button>
                  <button onClick={() => rotateRoomObject(object, -15)}>↶ <span>15°</span></button>
                  <button onClick={() => rotateRoomObject(object, 15)}>↷ <span>15°</span></button>
                  <button onClick={() => resetRoomObjectPosition(object)}>Reset</button>
                </div>
                <div className="v32-position-editor">
                  <div className="v32-position-grid">
                    <label><span>POZIȚIE X</span><input type="number" value={Math.round(object.x)} onChange={(event) => void setRoomObjectPosition(object, "x", Number(event.target.value))} /></label>
                    <label><span>POZIȚIE Y</span><input type="number" value={Math.round(object.y)} onChange={(event) => void setRoomObjectPosition(object, "y", Number(event.target.value))} /></label>
                  </div>
                  <div className="v32-nudge-pad">
                    <button className="up" onClick={() => nudgeRoomObject(object, 0, -20)}>↑</button>
                    <button className="left" onClick={() => nudgeRoomObject(object, -20, 0)}>←</button>
                    <button className="down" onClick={() => nudgeRoomObject(object, 0, 20)}>↓</button>
                    <button className="right" onClick={() => nudgeRoomObject(object, 20, 0)}>→</button>
                  </div>
                  <div className="v32-room-help">Poți muta elementul pe toată suprafața sălii din mânerul „Mută”. Limita ține cont și de rotație, iar poziția se salvează imediat.</div>
                </div>
              </article>
            ))}
          </div>
          <div className="room-spaces-foot"><button className="btn" onClick={resetRoomSpaces}>Resetează spațiile</button><button className="btn primary" onClick={() => setSpacesOpen(false)}>Gata</button></div>
        </div>
      </div>

      <div className={`toast ${toast ? "show" : ""}`}>{toast}</div>
    </div>
  );
}

