import { seatMap, type SeatTable } from "./seat-map.ts";

export type Row = { id: string; title: string; [k: string]: any };
export type Profile = {
  first: string;
  second: string;
  date: string;
  place: string;
  budget: number;
  table_size: number;
  fund_goal: number;
  menu: string;
};
export type Identity = {
  palette: string;
  dedication: string;
  swatch?: string;
  swatch_id?: string;
  editorial?: { kind: string; columns: number; gap: number; scale: number };
};
export type Memory = {
  profile: Profile;
  identity: Identity;
  moments: Row[];
  guests: Row[];
  vendors: Row[];
  tasks: Row[];
  tracks: Row[];
  pledges: Row[];
  documents: Row[];
  souvenirs: Row[];
};
export type Collection = "moments" | "guests" | "vendors" | "tasks" | "tracks" | "pledges" | "documents" | "souvenirs";

export const euro = (n: number) =>
  new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR", minimumFractionDigits: 0, maximumFractionDigits: 2 }).format(n);

export const dateFr = (s: string, short = false) =>
  new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: short ? "short" : "long", year: "numeric" }).format(new Date(s + "T12:00:00"));

export const couple = (m: Memory) => m.profile.first + " & " + m.profile.second;
export const sum = (r: Row[], k: string) => r.reduce((s, x) => s + (Number(x[k]) || 0), 0);

export const calendarDays = (target: string, now = new Date()) =>
  Math.round((Date.parse(target + "T00:00:00Z") - Date.UTC(now.getFullYear(), now.getMonth(), now.getDate())) / 86400000);

export const counts = (m: Memory) => ({
  guests: sum(m.guests, "count"),
  confirmed: sum(m.guests, "confirmed"),
  declined: sum(m.guests, "declined"),
  pending: sum(m.guests, "count") - sum(m.guests, "confirmed") - sum(m.guests, "declined"),
  cost: sum(m.vendors, "amount"),
  pledged: sum(m.pledges, "amount"),
  done: m.tasks.filter((x) => x.done).length,
  days: calendarDays(m.profile.date),
});

export const minute = (time: string) => {
  const [a, b] = time.split(":").map(Number);
  return (a || 0) * 60 + (b || 0);
};
export const hour = (n: number) =>
  String(Math.floor((((n + 1440) % 1440) / 60))).padStart(2, "0") + ":" + String((n + 1440) % 60).padStart(2, "0");

export const ordered = (m: Memory) => [...m.moments].sort((a, b) => String(a.time).localeCompare(String(b.time)));
export function tables(m: Memory): SeatTable[] {
  return seatMap(
    m.guests.map((g) => ({
      id: g.id,
      title: g.title,
      confirmed: Number(g.confirmed) || 0,
      table: Number(g.table) || 1,
    })),
    m.profile.table_size,
  );
}

export const uid = () => crypto.randomUUID();
export const normalize = (s: string) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");

export const themeColors: Record<string, { ink: string; paper: string; accent: string; label: string }> = {
  olive: { ink: "#434b39", paper: "#f7f5e9", accent: "#8a9474", label: "Olivier" },
  rose: { ink: "#704b51", paper: "#fcf3ee", accent: "#c69d9b", label: "Rose poudrée" },
  ink: { ink: "#292f37", paper: "#f4f3ef", accent: "#9e9caa", label: "Encre" },
};

export const categories: Collection[] = ["moments", "guests", "vendors", "tasks", "tracks", "pledges", "documents", "souvenirs"];

export function importCheck(v: unknown): v is Memory {
  if (!v || typeof v !== "object") return false;
  const m = v as Memory;
  return (
    !!m.profile &&
    typeof m.profile.first === "string" &&
    typeof m.profile.second === "string" &&
    /^\d{4}-\d{2}-\d{2}$/.test(m.profile.date) &&
    Number.isFinite(Date.parse(m.profile.date)) &&
    Number.isFinite(m.profile.budget) &&
    m.profile.budget > 0 &&
    !!themeColors[m.identity?.palette] &&
    categories.every(
      (k) =>
        Array.isArray(m[k]) &&
        m[k].length <= 500 &&
        m[k].every((r) => typeof r?.id === "string" && typeof r?.title === "string"),
    )
  );
}

export function download(data: string, name: string, type = "application/json") {
  const url = URL.createObjectURL(new Blob([data], { type }));
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
