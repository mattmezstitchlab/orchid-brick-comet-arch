/** One allocation rule for the operator, paper, impact review and permissioned guest view. */
export type SeatGuest = { id: string; title: string; confirmed: number; table: number };
export type SeatTable = { number: number; seats: string[]; guestIds: string[] };

export function seatMap(guests: SeatGuest[], size: number): SeatTable[] {
  const confirmed = guests.reduce((s, g) => s + g.confirmed, 0);
  const list: SeatTable[] = Array.from({ length: Math.max(1, Math.ceil(confirmed / size)) }, (_, i) => ({
    number: i + 1,
    seats: [],
    guestIds: [],
  }));
  for (const g of guests) {
    for (let i = 0; i < g.confirmed; i++) {
      const preferred = list[(Math.max(1, g.table) - 1) % list.length]!;
      const t = preferred.seats.length < size ? preferred : list.find((row) => row.seats.length < size);
      if (t) {
        t.seats.push(g.title + (g.confirmed > 1 ? " · " + (i + 1) : ""));
        t.guestIds.push(g.id);
      }
    }
  }
  return list;
}

export const guestPlacement = (tables: SeatTable[], id: string) =>
  tables.map((t) => ({ number: t.number, places: t.guestIds.filter((g) => g === id).length })).filter((t) => t.places > 0);
