// AN OFFER, DEV ALONE: THE FIVE STATUS MARKS BY CODE WITH A SECOND TONE, A SHADE AND A LIGHT ON EACH (the
// lead's order of Dec 7, 2026, 6:16 PM MT, way (C) of the like-for-like sheet: "ONE offer of your own of the
// marks by code with a second tone, a shade and a light on each"). NOT the marks as built (status.ts stands
// untouched), in no round, registered nowhere: the dev page lays it by hand where it is asked by name
// (dev/status-hand.ts, the way `shaded`).
//
// HOW: a function of the parts as built (status.ts, statusMarkParts), no shape of its own. The outline and
// every touch (the lit touch, Rot's crack) stay as built. Each part of the mark's own tone is laid three
// times: whole in the SHADE (its tone darkened); then drawn in by `in` of the mark's size on every side and
// moved up and to the left by as much, in the tone as built: it touches its own upper left side and leaves
// a crescent of shade at the lower right; then drawn in by `lit` and moved likewise, in the LIT tone (the
// tone as built mixed with the mark's own light), on the mark's greatest parts alone (`litOf`). A part too
// thin for that is drawn in by a share of its own inner radius alone (`most`, `litMost`). The light comes from the upper left, as on the effects'
// painter's reference (assets-src/fx-status/original/st1_marks_bare.png).
// Every number here is a share of the mark's size or of a colour: no length, speed or time of the game.
import type { WorldSink } from '../../../contracts/world';
import { STATUS_MARK, type StatusMarkLook, type StatusPart, statusMarkParts, statusRowOf } from '../status';

/** PICKS of the offer (this file's own): see the head. */
export const SHADED = { in: 0.04, most: 0.45, lit: 0.13, litMost: 0.62, litOf: 0.9, shade: 0.58, mix: 0.55 } as const;

/** The half breadth of the scene's unit lozenge (src/scenes/level/shapes.ts, `diamond`), as status.ts reads it. */
const LOZENGE = 0.36;
const UP_LEFT = { x: -Math.SQRT1_2, y: -Math.SQRT1_2 };

const channels = (c: number): [number, number, number] => [(c >> 16) & 255, (c >> 8) & 255, c & 255];
const colour = (r: number, g: number, b: number): number => (Math.round(r) << 16) | (Math.round(g) << 8) | Math.round(b);
const darker = (c: number, k: number): number => { const [r, g, b] = channels(c); return colour(r * k, g * k, b * k); };
const mixed = (a: number, b: number, t: number): number => { const p = channels(a); const q = channels(b); return colour(p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t); };

/** The radius of the greatest circle that lies in a part, in the mark's box. */
function innerOf(p: StatusPart): number {
  if (p.shape === 'disc') return p.sx;
  if (p.shape === 'box') return Math.min(p.sx, p.sy) / 2;
  if (p.shape === 'tri') return (p.sx * p.sy) / (p.sy + 2 * Math.hypot(p.sx, p.sy / 2));
  // A lozenge: half its breadth and half its length.
  const a = p.sx * LOZENGE;
  const b = p.sy / 2;
  return (a * b) / Math.hypot(a, b);
}

/** A part drawn in by `d` on every side and moved by `d` to the upper left, in another colour: it lies wholly in the part. */
function drawnIn(p: StatusPart, d: number, tone: number): StatusPart | null {
  const inner = innerOf(p);
  if (!(inner > d) || !(d > 0)) return null;
  const k = (inner - d) / inner;
  const mx = UP_LEFT.x * d;
  const my = UP_LEFT.y * d;
  if (p.shape === 'disc') return { ...p, x: p.x + mx, y: p.y + my, sx: p.sx - d, sy: p.sy - d, colour: tone };
  if (p.shape === 'box') return { ...p, x: p.x + mx, y: p.y + my, sx: p.sx - d * 2, sy: p.sy - d * 2, colour: tone };
  if (p.shape === 'tri') {
    // A tongue: its point lies half its length ahead of its middle, its foot as far behind, and the foot
    // lies in another part of the mark (status.ts, tongue). Drawn in about the FOOT's middle, so that it
    // stays joined to that part and no line of shade parts the two; its two free sides come in by more than
    // `d` (the foot's middle lies farther from them than the middle of the inner circle does).
    const ux = Math.cos(p.rot);
    const uy = Math.sin(p.rot);
    const back = (p.sx / 2) * (1 - k);
    return { ...p, x: p.x - ux * back + mx, y: p.y - uy * back + my, sx: p.sx * k, sy: p.sy * k, colour: tone };
  }
  return { ...p, x: p.x + mx, y: p.y + my, sx: p.sx * k, sy: p.sy * k, colour: tone };
}

const built = new Map<StatusMarkLook, readonly StatusPart[]>();

/** The parts of the offer for a mark, in the order laid. */
export function shadedParts(look: StatusMarkLook): readonly StatusPart[] {
  const known = built.get(look);
  if (known) return known;
  const parts = statusMarkParts(look);
  const tones = STATUS_MARK[look];
  const own = parts.filter((p) => p.colour === tones.mid);
  const out: StatusPart[] = parts.filter((p) => p.colour === STATUS_MARK.outline);
  for (const p of own) out.push({ ...p, colour: darker(tones.mid, SHADED.shade) });
  for (const p of own) { const q = drawnIn(p, Math.min(SHADED.in, innerOf(p) * SHADED.most), tones.mid); if (q) out.push(q); }
  // The lit tone on the mark's greatest parts alone (those within `litOf` of the greatest inner radius): one light a mark, no patchwork.
  const greatest = own.reduce((m, p) => Math.max(m, innerOf(p)), 0);
  for (const p of own) {
    if (innerOf(p) < greatest * SHADED.litOf) continue;
    const q = drawnIn(p, Math.min(SHADED.lit, innerOf(p) * SHADED.litMost), mixed(tones.mid, tones.light, SHADED.mix));
    if (q) out.push(q);
  }
  for (const p of parts) if (p.colour !== tones.mid && p.colour !== STATUS_MARK.outline) out.push(p);
  built.set(look, out);
  return out;
}

/** The short row of a body's marks in the offer's way: the places and sizes of status.ts, layStatusRow. Gives the marks laid. */
export function layShadedRow(sink: Pick<WorldSink, 'add'>, shown: readonly string[], x: number, foot: number, size: number): number {
  const row = statusRowOf(shown);
  if (row.length === 0 || !(size > 0)) return 0;
  const pitch = size * (1 + STATUS_MARK.gap);
  const first = x - (pitch * (row.length - 1)) / 2;
  row.forEach((look, i) => {
    for (const p of shadedParts(look)) sink.add(p.shape, first + pitch * i + p.x * size, foot - size / 2 + p.y * size, p.sx * size, p.sy * size, p.rot, p.colour, 1);
  });
  return row.length;
}
