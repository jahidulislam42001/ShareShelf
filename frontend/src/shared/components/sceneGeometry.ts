/* Shapes shared by the still and the moving parts of the campus drawing. */
export const GROUND = 790;
export const fill = (name: string) => `var(--scene-${name})`;
/** One face of a building, seen from below: its sides lean together towards the top, and the roof can slope. */
export interface Face { top: [left: number, right: number]; base: [left: number, right: number]; y: number; slope?: number }
export type Point = (u: number, t: number) => string;
/** Turns a place on the face into the drawing: u runs left to right, t from the roof (0) to the ground (1). */
export const place = ({ top, base, y, slope = 0 }: Face): Point => (u, t) => {
  const left = top[0] + (base[0] - top[0]) * t, right = top[1] + (base[1] - top[1]) * t, roof = y + slope * u;
  return `${(left + (right - left) * u).toFixed(1)} ${(roof + (GROUND - roof) * t).toFixed(1)}`;
};
export const quad = (at: Point, u1: number, u2: number, t1: number, t2: number) => `M${at(u1, t1)}L${at(u2, t1)}L${at(u2, t2)}L${at(u1, t2)}z`;

export interface FloorsProps { face: Face; floors: number; from?: number; seed: number }
/** What each open floor looks like: where its glass, panes, plain panel, balcony and light are. The seed varies them. */
export function floorPlan({ face, floors, from = 0, seed }: FloorsProps) {
  const step = (1 - from) / floors, slab = 7 / (GROUND - face.y), width = face.top[1] - face.top[0];
  return Array.from({ length: floors }, (_, r) => {
    const t = from + r * step, key = seed + r * 7, start = [0.06, 0.3, 0.16, 0.42, 0.1][key % 5] ?? 0, span = [0.5, 0.62, 0.42, 0.54][key % 4] ?? 0.5;
    const end = Math.min(start + span, 0.95), panes = Math.max(3, Math.round((width * (end - start)) / 13)), rail = [0.36, 0.06, 0.46, 0.2, 0.52, 0.12][key % 6] ?? 0;
    return { key, t, step, slab, start, end, panes, rail, top: t + slab, bottom: t + step, hasRail: key % 3 !== 1 };
  });
}
type Floor = ReturnType<typeof floorPlan>[number];
export const railPath = (at: Point, f: Floor) => quad(at, f.rail, f.rail + 0.42, f.bottom - f.step * 0.36, f.bottom);
/** The bars between the panes, from one pane to another. */
export const barsPath = (at: Point, f: Floor, first = 0, last = f.panes) => {
  const u = (c: number) => f.start + ((f.end - f.start) * c) / f.panes, middle = f.t + f.step * 0.45;
  return `${Array.from({ length: last - first - 1 }, (_, i) => `M${at(u(first + i + 1), f.top)}L${at(u(first + i + 1), f.bottom)}`).join('')}M${at(u(first), middle)}L${at(u(last), middle)}`;
};
