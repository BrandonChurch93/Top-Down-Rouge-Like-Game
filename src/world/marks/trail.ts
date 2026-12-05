// THE FOX'S DUST TRAIL (Q6; game-plan/boss-cards/LA1-borderland-keep.md l.175 to l.178, Head Off; numbers.ts,
// TRAIL, PICK 47 and 48): the path the Runner will ride, shown as dust on the ground. All of it is code.
//
// It reaches the painter as an item of the row `warning` with the look `trail`: `x`, `y` the Runner's shown
// place, `size` its body's radius, and `path`, the places it will stand on, nearest first, as the rules hold
// them (src/sim/boss/runner-la1.ts: fight.own['runner.la1'].trail). No builder of the scene lists one yet.
//
// THE DUST LIES STILL. The rules' trail is a promise (l.178, "the trail is never a lie"): a place once on it
// stays, the Runner rides the places off its near end, and it grows at its far end alone. So the painter
// reads what a place wears from that place alone and from the few places beside it: a number made of the
// place's own two lengths (`grain`), the same at every tick. A place wears a puff where its number is the
// least among its neighbours to both sides, as far as half a puff's spacing; a small puff where a second
// number of its own is; a loose fleck where a third number says so. Nothing of it knows the Runner but the flecks at its feet (every place under its body wears one:
// the trail begins at the body that makes it, LR290 (2)). So a puff comes into being at the path's far end,
// once the places beyond it are laid, lies where it is and as it is, and is gone as the Runner comes on it:
// no line, band or edge travels over the floor (LR328 (7)). It reads no clock and no chance, and keeps no
// memory. It never throws: a path that is no list of places lays nothing.
import type { WorldItem, WorldSink } from '../../contracts/world';
import { TRAIL } from './numbers';

const TURN = Math.PI * 2;
/** No measure of the game: a place's two lengths are told apart to this share of one L when its number is made. */
const GRAIN = 4096;

interface Place { readonly x: number; readonly y: number }

/** A number from 0 up to 1 of a place's own, the same wherever and whenever it is asked; `salt` makes another of the same place. */
export function grain(p: Place, salt: number): number {
  let a = Math.imul(Math.round(p.x * GRAIN) | 0, 0x9e3779b1) ^ Math.imul(Math.round(p.y * GRAIN) | 0, 0x85ebca6b) ^ Math.imul(salt + 1, 0xc2b2ae35);
  a ^= a >>> 15;
  a = Math.imul(a, 0x2c1b3c6d);
  a ^= a >>> 12;
  a = Math.imul(a, 0x297a2d39);
  a ^= a >>> 15;
  return (a >>> 0) / 4294967296;
}

/** The places of a path that are places: two finite lengths each. Anything else is left out. */
function placesOf(path: unknown): Place[] {
  const out: Place[] = [];
  if (!Array.isArray(path)) return out;
  for (const p of path as unknown[]) {
    if (p === null || typeof p !== 'object') continue;
    const { x, y } = p as { x?: unknown; y?: unknown };
    if (typeof x === 'number' && typeof y === 'number' && Number.isFinite(x) && Number.isFinite(y)) out.push({ x, y });
  }
  return out;
}

/** Whether a place's number is the least among its neighbours as far as `m` places to both sides (those that are there). */
function least(of: readonly number[], i: number, m: number): boolean {
  const h = of[i]!;
  for (let j = Math.max(0, i - m); j <= Math.min(of.length - 1, i + m); j++) if (j !== i && of[j]! <= h) return false;
  return true;
}

/** A puff: its place, how large it is beside a whole one, and the disc of each of its lobes. */
interface Lobe { readonly x: number; readonly y: number; readonly r: number }

function lobesOf(p: Place, scale: number, lobes: number): Lobe[] {
  // The dust keeps `shadeDropL` of the puff's reach free below it for its shade.
  const reach = (TRAIL.puffL / 2) * scale - TRAIL.shadeDropL;
  const turn = grain(p, 3) * TURN;
  const aside = TRAIL.asideL * grain(p, 4);
  const mx = p.x + Math.cos(turn) * aside;
  const my = p.y + Math.sin(turn) * aside;
  const first = grain(p, 5) * TURN;
  const out: Lobe[] = [];
  for (let k = 0; k < lobes; k++) {
    const r = reach * (TRAIL.lobeOfPuff[0] + (TRAIL.lobeOfPuff[1] - TRAIL.lobeOfPuff[0]) * grain(p, 10 + k));
    const a = first + (TURN * k) / lobes;
    out.push({ x: mx + Math.cos(a) * (reach - r), y: my + Math.sin(a) * (reach - r) * TRAIL.flat, r });
  }
  return out;
}

/** The row `warning`, the look `trail`. */
export function trail(it: WorldItem, sink: WorldSink): void {
  const path = placesOf((it as { path?: unknown }).path);
  const n = path.length;
  if (n < 2) return;
  // How far apart the places lie: the whole way over its steps. A path that stands still shows nothing.
  let way = 0;
  for (let i = 1; i < n; i++) way += Math.hypot(path[i]!.x - path[i - 1]!.x, path[i]!.y - path[i - 1]!.y);
  const gap = way / (n - 1);
  if (!(gap > 0)) return;
  const m = Math.max(1, Math.round(TRAIL.everyL / gap / 2));
  const first = path.map((p) => grain(p, 0));
  const second = path.map((p) => grain(p, 1));

  // The puffs: a whole puff where a place's first number is the least of `m` neighbours to each side, a
  // small one where its second number is; one does not ask after the other (a small puff may lie on a whole
  // one: a thicker puff). A place is weighed only where all those neighbours are laid: so a puff comes `m`
  // places from the far end and goes `m` places before the Runner's own, and between it lies as it lay
  // (a test rides it stride by stride: none goes ahead of the Runner's body, none comes late).
  const whole: number[] = [];
  const small: number[] = [];
  for (let i = m; i + m < n; i++) {
    if (least(first, i, m)) whole.push(i);
    if (least(second, i, m)) small.push(i);
  }
  const puffs: Lobe[] = [];
  for (const i of whole) puffs.push(...lobesOf(path[i]!, 1, TRAIL.lobes));
  for (const i of small) puffs.push(...lobesOf(path[i]!, TRAIL.smallOfPuff, TRAIL.lobes - 1));

  // The loose flecks: where a place's third number says so, and at every place under the Runner's body.
  const flecks: Lobe[] = [];
  const body = it.size > 0 && Number.isFinite(it.x) && Number.isFinite(it.y) ? it.size : 0;
  for (const p of path) {
    const kicked = body > 0 && Math.hypot(p.x - it.x, p.y - it.y) < body;
    if (!kicked && grain(p, 2) >= TRAIL.fleckShare) continue;
    const turn = grain(p, 6) * TURN;
    const aside = TRAIL.fleckAsideL * grain(p, 7);
    flecks.push({ x: p.x + Math.cos(turn) * aside, y: p.y + Math.sin(turn) * aside, r: (TRAIL.fleckL / 2) * (0.6 + 0.4 * grain(p, 8)) });
  }

  // Every shade first, then the dust, then its light: no shade lies on the dust of the puff beside it.
  for (const l of puffs) sink.add('disc', l.x, l.y + TRAIL.shadeDropL, l.r, l.r, 0, TRAIL.shade, TRAIL.shadeAlpha);
  for (const f of flecks) sink.add('disc', f.x, f.y + TRAIL.shadeDropL / 2, f.r, f.r, 0, TRAIL.shade, TRAIL.shadeAlpha);
  for (const l of puffs) {
    for (let s = 0; s < TRAIL.steps; s++) {
      const r = l.r * (1 - (s * TRAIL.stepIn) / TRAIL.steps);
      sink.add('disc', l.x, l.y, r, r, 0, TRAIL.dust, TRAIL.stepAlpha);
    }
  }
  for (const l of puffs) {
    const r = l.r * TRAIL.lightOfLobe;
    sink.add('disc', l.x, l.y - (l.r - r) * TRAIL.lightUp, r, r, 0, TRAIL.light, TRAIL.lightAlpha);
  }
  for (const f of flecks) sink.add('disc', f.x, f.y, f.r, f.r, 0, TRAIL.light, TRAIL.fleckAlpha);
}
