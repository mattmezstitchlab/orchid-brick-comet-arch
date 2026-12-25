import { guestPlacement } from "./seat-map.ts";
import { couple, ordered, tables, type Memory, type Row } from "./model.ts";

export type Role = "maries" | "invite" | "temoin" | "organisateur" | "prestataire";

export type AccessLink = {
  token: string;
  role: Exclude<Role, "maries">;
  subjectId: string;
  label: string;
  expires: string;
  revoked?: boolean;
};

const pub = (e: Row) => ({ id: e.id, title: e.title, time: String(e.time), place: String(e.place), duration: Number(e.duration) || 0, lane: String(e.lane) });

/** Projection explicite. Ce n’est pas un contrôle serveur : l’interface ne doit rendre que ceci. */
export function projectView(m: Memory, role: Role, subjectId = "") {
  const publicMoments = ordered(m).filter((e) => e.lane !== "Coulisses").map(pub);
  const names = { couple: couple(m), date: m.profile.date, place: m.profile.place, dedication: m.identity.dedication };
  if (role === "maries") return { role, restricted: false as const, names, memory: m };
  if (role === "invite") {
    const guest = m.guests.find((g) => g.id === subjectId) ?? null;
    return {
      role,
      restricted: true as const,
      names,
      moments: publicMoments,
      guest: guest
        ? { id: guest.id, title: guest.title, count: Number(guest.count) || 0, confirmed: Number(guest.confirmed) || 0, declined: Number(guest.declined) || 0 }
        : null,
      seating: guest ? guestPlacement(tables(m), guest.id) : [],
    };
  }
  if (role === "temoin") {
    return {
      role,
      restricted: true as const,
      names,
      moments: publicMoments,
      tasks: m.tasks.filter((t) => t.role === "Témoin").map((t) => ({ id: t.id, title: t.title, due: String(t.due), done: !!t.done, role: "Témoin" })),
    };
  }
  if (role === "prestataire") {
    const vendor = m.vendors.find((v) => v.id === subjectId) ?? null;
    return {
      role,
      restricted: true as const,
      names,
      vendor: vendor ? { id: vendor.id, title: vendor.title, category: String(vendor.category || ""), status: String(vendor.status || "") } : null,
      moments: ordered(m).filter((e) => e.vendor_id === subjectId).map(pub),
    };
  }
  return {
    role: "organisateur" as const,
    restricted: true as const,
    names,
    moments: ordered(m).map(pub),
    tasks: m.tasks.map((t) => ({ id: t.id, title: t.title, due: String(t.due), done: !!t.done, role: String(t.role) })),
    vendors: m.vendors.map((v) => ({ id: v.id, title: v.title, category: String(v.category || ""), status: String(v.status || "") })),
    guests: m.guests.map((g) => ({ id: g.id, title: g.title, count: Number(g.count) || 0, confirmed: Number(g.confirmed) || 0, declined: Number(g.declined) || 0 })),
  };
}

export function applyReply(m: Memory, guestId: string, confirmed: number, declined: number): Memory {
  return {
    ...m,
    guests: m.guests.map((g) => (g.id === guestId ? { ...g, confirmed, declined } : g)),
  };
}

export function applyTask(m: Memory, taskId: string, done: boolean, onlyRole?: string): Memory {
  return {
    ...m,
    tasks: m.tasks.map((t) => (t.id === taskId && (!onlyRole || t.role === onlyRole) ? { ...t, done } : t)),
  };
}
