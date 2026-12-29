// THE FOX'S DUST TRAIL (Q6; game-plan/boss-cards/LA1-borderland-keep.md l.175 to l.178, Head Off; numbers.ts,
// TRAIL, PICK 47; the land's one dust, LAND_DUST): the path the Runner will ride, shown as dust on the
// ground. The Keep's loose road grit fills each puff where the sheet is held.
//
// It reaches the painter as an item of the row `warning` with the look `trail`: `x`, `y` the Runner's shown
// place, `size` its body's radius, and `path`, the places it will stand on, nearest first, as the rules hold
// them (src/sim/boss/runner-la1.ts: fight.own['runner.la1'].trail; scene: foxTrailOf).
//
// THE DUST LIES STILL. The rules' trail is a promise (l.178, "the trail is never a lie"): a place once on it
// stays, the Runner rides the places off its near end, and it grows at its far end alone. So the painter
// reads what a place wears from that place alone and from the few places beside it: a number made of the
// place's own two lengths (`grain`), the same at every tick. A place wears a puff where its number is the
// least among its neighbours to both sides, as far as half a puff's spacing; a small puff where a second
// number of its own is; a loose fleck where a third number says so.
// A PUFF IS DRAWN OUT ALONG THE PATH'S WAY (the lead's ruling of Dec 5, 2026, 8:54 AM MT, (B)(2)): low, broad
// dust lying on the ground: two or three soft lobes strung along the path, each longer than broad with its
// long way the path's at its own place, of unlike sizes, lapping unevenly, and a weak paler heart. No lobe
// lies in another about one middle (no stepped rim), no edge, no cast shade. Where the path bends a lobe is
// laid smaller, so that no end of it leaves the path.
// Nothing of it knows the Runner but its strength at the two ends and the flecks at its feet (every place
// under its body wears one: the trail begins at the body that makes it, LR290 (2)). THE ENDS THIN (the cure
// of D3): a puff comes faint at the far end, where it first can lie, and thickens as the trail grows beyond
// it; it thins again only under the Runner's own body, which rides it off. Between, it lies where it is
// and as it is: no line, band or edge travels over the floor (LR328 (7)). It reads no clock and no chance,
// and keeps no memory. It never throws: a path that is no list of places lays nothing.
import type { WorldItem, WorldSink } from '../../contracts/world';
import { frameInfo } from '../sheets/pack';
import { TRAIL, landDust, type LandDust } from './numbers';

const TURN = Math.PI * 2;
const RAD = Math.PI / 180;
/** The land's one dust (numbers.ts, LAND_DUST): no item names the land to this painter today, so land 1's. */
const DUST = landDust();
const grit = 'floor-la1/wear_e';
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

/** A filled round of the dust as it is laid: its middle, half its length and half its breadth, its turn, its tone and its strength. */
interface Lobe { readonly x: number; readonly y: number; readonly long: number; readonly broad: number; readonly rot: number; readonly light: boolean; readonly alpha: number }

const between = (of: readonly [number, number], share: number): number => of[0] + (of[1] - of[0]) * share;
const clamp01 = (v: number): number => (v > 0 ? (v < 1 ? v : 1) : 0);

/**
 * The lobes of the puff at the place `i` of the path, each at the strength `w` of its own. Every place it
 * reads lies no farther than `m` places from `i` (those are laid wherever a puff is weighed), so a puff is
 * the same at every tick. `gap`: how far apart two places lie.
 */
function lobesOf(path: readonly Place[], i: number, m: number, gap: number, scale: number, lobes: number, w: number, out: Lobe[]): void {
  const p = path[i]!;
  const at = (j: number): Place => path[Math.max(i - m, Math.min(i + m, j))]!;
  /** The path's way at a place: from the place before it to the place after. */
  const wayAt = (j: number): number => Math.atan2(at(j + 1).y - at(j - 1).y, at(j + 1).x - at(j - 1).x);
  const long = between(TRAIL.longL, grain(p, 3)) * scale;
  const broad = long * between(TRAIL.broadOf, grain(p, 4));
  const aside = TRAIL.asideL * (grain(p, 5) * 2 - 1);
  for (let k = 0; k < lobes; k++) {
    const a0 = (long / 2) * between(TRAIL.lobeLongOf, grain(p, 10 + k));
    const b0 = (broad / 2) * between(TRAIL.lobeBroadOf, grain(p, 20 + k));
    // Strung along the way: the first at the puff's back, the last at its front, one between where its number says.
    const room = long / 2 - a0;
    const along = lobes < 2 ? 0 : k === 0 ? -room : k === lobes - 1 ? room : room * (grain(p, 30 + k) * 2 - 1) * 0.5;
    const j = i + Math.round(along / gap);
    const c = at(j);
    const way = wayAt(j);
    const rot = way + (grain(p, 40 + k) * 2 - 1) * TRAIL.tiltDeg * RAD;
    const ux = Math.cos(way), uy = Math.sin(way);
    // Where the path bends, smaller: both its ends stay by the path.
    for (const share of TRAIL.bendSteps) {
      const a = a0 * share, b = b0 * share;
      const reach = Math.round(a / gap);
      let off = 0;
      for (const e of [at(j - reach), at(j + reach)]) off = Math.max(off, Math.abs((e.x - c.x) * -uy + (e.y - c.y) * ux));
      if (off > TRAIL.bendL) continue;
      const across = aside + (broad / 2 - b0) * (grain(p, 50 + k) * 2 - 1);
      out.push({ x: c.x - uy * across, y: c.y + ux * across, long: a, broad: b, rot, light: false, alpha: TRAIL.lobeAlpha * w });
      break;
    }
  }
  // The weak paler heart, about the puff's own place.
  const way = wayAt(i);
  out.push({ x: p.x - Math.sin(way) * aside, y: p.y + Math.cos(way) * aside, long: (long / 2) * TRAIL.heartOf[0], broad: (broad / 2) * TRAIL.heartOf[1], rot: way, light: true, alpha: TRAIL.heartAlpha * w });
}

/** The row `warning`, the look `trail`. */
export function trail(it: WorldItem, sink: WorldSink): void {
  dustAlong(it, sink, DUST);
}

/**
 * The dust of an item's list of places, in a land's dust: the Fox's trail (above), and the trail of any
 * other painter that hands its own places in the item's list, nearest the far end last (fork-trail.ts).
 */
export function dustAlong(it: WorldItem, sink: WorldSink, dust: LandDust): void {
  const path = placesOf(it.path);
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
  const body = it.size > 0 && Number.isFinite(it.x) && Number.isFinite(it.y) ? it.size : 0;

  // THE ENDS THIN (D3). The far end: nothing where a puff first can lie (`m` places from the end), whole
  // `thinL` farther from it. The near end: from where a puff goes (`m` places ahead of the Runner's place)
  // to the body's rim, and never outside the body: the first place lies one stride from the Runner.
  const strength = (i: number): number => {
    const far = clamp01(((n - 1 - i - m) * gap) / TRAIL.thinL);
    const room = body - m * gap;
    const near = room > 0 ? clamp01(((i + 1 - m) * gap) / room) : 1;
    return far * near;
  };

  // The puffs: a whole puff where a place's first number is the least of `m` neighbours to each side, a
  // small one where its second number is; one does not ask after the other (a small puff may lie on a whole
  // one: a thicker puff). A place is weighed only where all those neighbours are laid: so a puff comes `m`
  // places from the far end and goes `m` places before the Runner's own, and between it lies as it lay
  // (a test rides it stride by stride: none goes ahead of the Runner's body, none comes late).
  const lobes: Lobe[] = [];
  for (let i = m; i + m < n; i++) {
    const w = strength(i);
    if (!(w > 0)) continue;
    if (least(first, i, m)) lobesOf(path, i, m, gap, 1, TRAIL.lobes, w, lobes);
    if (least(second, i, m)) lobesOf(path, i, m, gap, TRAIL.smallOfPuff, TRAIL.lobes - 1, w, lobes);
  }

  // The dust first, then its paler hearts: no heart lies under the dust of the puff beside it.
  const keep = it.look === TRAIL.look && frameInfo(grit);
  for (const l of lobes) if (!l.light) {
    // Half-extents .8 and .6 inscribe the whole patch in the old ellipse,
    // including at a bend. The other Runner's fork keeps its own dust.
    if (keep) sink.picture(grit, l.x, l.y, 1.6*l.long, 1.2*l.broad, l.rot, 0xffffff, l.alpha, .5, .5);
    else sink.add('disc', l.x, l.y, l.long, l.broad, l.rot, dust.dust, l.alpha);
  }
  for (const l of lobes) if (l.light) sink.add('disc', l.x, l.y, l.long, l.broad, l.rot, dust.light, l.alpha);

  // The loose flecks: where a place's third number says so, thinning to nothing at the far end; and at
  // every place under the Runner's body, whole.
  for (let i = 0; i < n; i++) {
    const p = path[i]!;
    const kicked = body > 0 && Math.hypot(p.x - it.x, p.y - it.y) < body;
    if (!kicked && grain(p, 2) >= TRAIL.fleckShare) continue;
    const w = kicked ? 1 : clamp01(((n - 1 - i) * gap) / TRAIL.thinL);
    if (!(w > 0)) continue;
    const turn = grain(p, 6) * TURN;
    const aside = TRAIL.fleckAsideL * grain(p, 7);
    const r = (TRAIL.fleckL / 2) * (0.6 + 0.4 * grain(p, 8));
    sink.add('disc', p.x + Math.cos(turn) * aside, p.y + Math.sin(turn) * aside, r, r, 0, dust.light, TRAIL.fleckAlpha * w);
  }
}
