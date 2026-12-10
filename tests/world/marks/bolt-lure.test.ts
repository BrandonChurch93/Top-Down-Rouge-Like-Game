// THE LURE BOLT AS THE RULES LAY IT IS PAINTED AS ONE LINE (MARKS 200, Dec 9, 2026; the keeper's row O1841,
// "the warning of a bent bolt of several pieces is painted as one line ... a chain of 8 to 10 capsules in
// level 5 of land 7"; game-plan/boss-cards/LA7-gloaming-glade.md l.76: "Three curved Bolt lines (new FX: the
// 0.25 L Bolt line drawn as an arc)").
//
// WIRED, NOTHING BY HAND: the Marksman's own role with the land's seam (src/sim/boss/marksman.ts,
// marksman-la7-lure.ts, lureLines; the roles' helper, tests/sim/boss/role-helpers.ts, roleFixture) lays the
// Tracking Burst of the Lantern Courtier; the scene's own model (src/scenes/level/model.ts, SceneModel)
// lists its pieces, each with the words of the contract (src/contracts/world.ts, WorldItem.boltPath,
// boltTold, boltOver); the game's row `hazard` (src/world/marks/paint.ts) paints each as it comes. The one
// thing taken off an item is the scene's wall cut (`paintCut`), where the whole line is asked: the arc ends
// at a wall and the paint beyond the wall's face is cut there (role-lanes.test.ts does the same and says
// why); a clause of its own asks the items with their cut.
//
// WHAT IT HOLDS, of every bolt of every picture taken (in its tell from its first picture, and in its
// flight with its first pieces over):
//   - THE ITEMS: several pieces of one list, each a capsule in its tell with NO word of a mark, each broader
//     in its paint than it is long (so a chain of them lays its wash twice and more on most of the line);
//     a lane that names no footprint and carries the list is a Bolt line, round at both ends (paint.ts,
//     laneCard; rulings/LR490.md (12) 2), so the line asked is the capsules' as one shape;
//   - THE WASH ONCE on every place of the line the pieces on the ground make, and nowhere outside it;
//   - THE FILL never twice; with the tell run whole (the bolt in flight) once on every place of the line;
//   - RED CONTROL: the same items with their list taken off are the chain as it was painted before this
//     (each a square-ended lane that names no footprint): the wash twice and more.
// THE LINE IN THE FLIGHT (MEASURED here, said in the report): the scene lists a piece the bolt is on as the
// shot and not on the ground, and counts it not over (boltOver counts the pieces out of the state), so the
// first piece on the ground stands one or two pieces after the count and no item can tell which. A piece
// after the count is parted at its joint toward the mouth as in the tell, so the line on the ground begins
// at the joint before its first piece, cut straight on the line that halves the bend there, under the
// bolt's head: nothing of it is laid behind that cut. The round closed end of bolt-told.test.ts is the
// piece's the count names.
// SINCE MARKS 202 (Dec 9, 2026; WorldItem.boltGround, the contract builder's 92e5f46b): the painter begins
// the line on the ground at the piece `boltGround` names where an item says one. The scene of this tree
// writes none yet (the scene builder builds his side over the contract's sha), so the line here begins
// with the straight cut still. This file holds on both sides of that day: where the number the painter
// begins at (`boltGround` where the item says one, else the count over) names the first piece that
// stands, the line asked begins ROUND at that piece's first end (beginsRound) and no cut is asked.
// The laws of the share, of the one outline, of the head and of the closed end are bolt-one.test.ts's and
// bolt-told.test.ts's; this file asks that the rules' own bolt reaches them.
//
// Written BEFORE the painter (red first; the red is said in the report). No picture is read. No number of
// the game is typed: the bolt is the rules', the sizes of the paint are the data's by name.
import { describe, expect, it, vi } from 'vitest';
import type { WorldItem } from '../../../src/contracts/world';
import { marksman, marksmanOwn } from '../../../src/sim/boss/marksman';
import type { MarksmanKit } from '../../../src/sim/boss/marksman';
import { lureLines } from '../../../src/sim/boss/marksman-la7-lure';
import { SceneModel } from '../../../src/scenes/level/model';
import { paintNumbers, widths } from '../../../src/world/marks/index';
import { hazard } from '../../../src/world/marks/paint';
import { at, rideTo, roleFixture, tick, until } from '../../sim/boss/role-helpers';
import type { RoleFixture } from '../../sim/boss/role-helpers';
import { reader, recorder, type Part } from './raster';
import { RIDE_LIMIT_MS } from './limits';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test's limit is a named number of its own (./limits).
vi.setConfig({ testTimeout: RIDE_LIMIT_MS });

// The land of the Lure Bolts, by its number; the test's own: the length of a point in L, the step of the
// places asked and their offset from a round place, how near an outline or a joint's parting line a place
// is not asked, the most ticks the burst is watched, and how many pictures at most are asked place by place.
const LAND = 7;
const POINT_L = 1 / 80;
const STEP = 0.03;
const OFF_X = 0.0031;
const OFF_Y = 0.0077;
const SEAM = 0.008;
const TICKS = 600;
const SEVERAL = 3;
/** The most parts a piece of a bolt may cost in one listing (bolt-one.test.ts, PARTS_MOST: the same bound, held here on the fight's own items). */
const PARTS_MOST = 400;

const n = paintNumbers();
const w = widths(n, POINT_L, true, 0);
const under = n.outsetL - w.dark - w.pale / 2;

type F = RoleFixture<MarksmanKit>;
/** A bolt of a picture: the items of its pieces that stand, first piece first, and the words they share. */
interface Bolt { tick: number; pieces: WorldItem[]; told: number; over: number; places: number }

/** The fight: the Marksman of the land with the seam of the arc alone, as the role's own test lays it (tests/sim/boss/marksman-la7-lure.test.ts). */
function fight(): F {
  return roleFixture((frame) => marksman(frame, [{ land: LAND, role: 'Marksman', name: 'the arc alone', key: 'lure.marks', seams: { lines: lureLines } }]), 'Marksman', false, LAND);
}

/** Every picture of the burst's bolts on the ground, a tick apart: the scene's items of the pieces that stand, bolt by bolt. */
function pictures(): Bolt[][] {
  const f = fight();
  const ring = f.fight.ring!;
  const keep = f.data.number('marksman.keep_L');
  // To the last tick before the Tracking Burst of the first loop, the rider held far off.
  until(f, () => {
    const o = marksmanOwn(f.fight);
    if (o.loop === 0 && o.phase === 'rest' && o.step === 0 && f.state.clock.tick + 1 >= o.until) return true;
    rideTo(f, at(f.body.pos, Math.atan2(ring.y - f.body.pos.y, ring.x - f.body.pos.x), keep));
    return false;
  }, 'the rest before the burst');
  // A scene off every axis: the Marksman a way from the middle, the rider across it.
  const body = at(ring, 2 / 3, ring.r / 2);
  f.body.pos = { ...body };
  f.body.prev = { ...body };
  rideTo(f, at(ring, 5 / 2, ring.r / 3));
  const model = new SceneModel();
  const out: Bolt[][] = [];
  for (let t = 0; t < TICKS; t++) {
    tick(f);
    model.tick(f.state, []);
    const rows = model.list(f.state, 1) as unknown as WorldItem[];
    const byList = new Map<readonly number[], WorldItem[]>();
    for (const row of rows) {
      if (row.kind !== 'hazard' || row.line === true || row.boltPath === undefined) continue;
      const list = byList.get(row.boltPath) ?? [];
      list.push(row);
      byList.set(row.boltPath, list);
    }
    if (byList.size === 0) {
      if (out.length > 0) break;
      continue;
    }
    out.push([...byList.entries()].map(([path, pieces]) => {
      pieces.sort((a, b) => a.id - b.id);
      return { tick: f.state.clock.tick, pieces: pieces.map((p) => ({ ...p })), told: pieces[0]!.boltTold ?? Number.NaN, over: pieces[0]!.boltOver ?? Number.NaN, places: path.length / 2 };
    }));
  }
  return out;
}

const ALL = pictures();
/** The bolts asked place by place: of the first picture, of the tell half run, of the flight with pieces over and three or more standing, and of a picture where two bolts stand. */
const ASKED: Bolt[] = (() => {
  const flat = ALL.flat();
  const picked = new Set<Bolt>();
  const take = (b: Bolt | undefined): void => { if (b) picked.add(b); };
  take(flat[0]);
  take(flat.filter((b) => b.told < 1).sort((a, b) => Math.abs(a.told - 0.5) - Math.abs(b.told - 0.5))[0]);
  take(flat.find((b) => b.over > 0 && b.pieces.length >= SEVERAL));
  take(flat.filter((b) => b.over > 0 && b.pieces.length >= SEVERAL).pop());
  for (const b of ALL.find((p) => p.length > 1) ?? []) take(b);
  return [...picked];
})();

const bared = (it: WorldItem): WorldItem => {
  const { paintCut: _cut, ...rest } = it;
  return rest as WorldItem;
};
const listless = (it: WorldItem): WorldItem => {
  const { boltPath: _list, boltTold: _told, boltOver: _over, boltGround: _ground, ...rest } = bared(it) as WorldItem & { boltGround?: unknown };
  return rest as WorldItem;
};
function paint(it: WorldItem, tick: number): Part[] {
  const got = recorder(POINT_L, tick);
  hazard(it, got.sink);
  return got.parts;
}
const washes = (parts: readonly Part[]): Part[] => parts.filter((p) => p.colour === n.palette.fill);
const cores = (parts: readonly Part[]): Part[] => parts.filter((p) => p.colour === n.palette.core);

/** How far a place lies from a piece's middle line. */
function offOf(p: WorldItem, x: number, y: number): number {
  const dx = p.x2 - p.x;
  const dy = p.y2 - p.y;
  const len2 = dx * dx + dy * dy;
  const s = len2 > 0 ? Math.min(1, Math.max(0, ((x - p.x) * dx + (y - p.y) * dy) / len2)) : 0;
  return Math.hypot(x - p.x - dx * s, y - p.y - dy * s);
}
/** How far a place lies from the nearest line that halves the bend of two standing pieces. */
function fromParting(pieces: readonly WorldItem[], x: number, y: number): number {
  let least = Infinity;
  for (let k = 1; k < pieces.length; k++) {
    const a = pieces[k - 1]!;
    const b = pieces[k]!;
    const la = Math.hypot(a.x2 - a.x, a.y2 - a.y);
    const lb = Math.hypot(b.x2 - b.x, b.y2 - b.y);
    const mx = (a.x2 - a.x) / la + (b.x2 - b.x) / lb;
    const my = (a.y2 - a.y) / la + (b.y2 - b.y) / lb;
    least = Math.min(least, Math.abs(((x - b.x) * mx + (y - b.y) * my) / Math.hypot(mx, my)));
  }
  return least;
}
/** The places of a lattice over the whole painted line of the pieces. */
function* field(pieces: readonly WorldItem[]): Generator<[number, number]> {
  const reach = pieces[0]!.size + n.outsetL + STEP;
  const xs = pieces.flatMap((p) => [p.x, p.x2]);
  const ys = pieces.flatMap((p) => [p.y, p.y2]);
  for (let py = Math.min(...ys) - reach + OFF_Y; py <= Math.max(...ys) + reach; py += STEP) {
    for (let px = Math.min(...xs) - reach + OFF_X; px <= Math.max(...xs) + reach; px += STEP) yield [px, py];
  }
}
/**
 * The cut the line on the ground begins at, where pieces before its first are on the ground no more: the
 * line through that piece's first end that halves the bend from the piece before it (by the list). Null
 * where the first piece of the list stands. A place is behind it where the answer is below 0.
 */
function beginOf(bolt: Bolt): ((x: number, y: number) => number) | null {
  const first = bolt.pieces[0]!;
  const path = first.boltPath!;
  const k = bolt.places - 1 - bolt.pieces.length;
  if (k <= 0) return null;
  const px = path[(k - 1) * 2]!;
  const py = path[(k - 1) * 2 + 1]!;
  const before = Math.hypot(first.x - px, first.y - py);
  const own = Math.hypot(first.x2 - first.x, first.y2 - first.y);
  const mx = (first.x - px) / before + (first.x2 - first.x) / own;
  const my = (first.y - py) / before + (first.y2 - first.y) / own;
  const m = Math.hypot(mx, my);
  return (x, y) => ((x - first.x) * mx + (y - first.y) * my) / m;
}
/** Whether the line on the ground begins round: the number its painter begins at (WorldItem.boltGround where the item says one, else the count over) names the first piece that stands. */
function beginsRound(bolt: Bolt): boolean {
  const ground: unknown = (bolt.pieces[0] as { boltGround?: unknown }).boltGround;
  return (typeof ground === 'number' ? ground : bolt.over) === bolt.places - 1 - bolt.pieces.length;
}
/** Of the places of a bolt's line on the ground: how many lie inside it, and how many of them wear more than one of these layers, fewer than one, and how many outside it (or behind the cut it begins at) wear any. */
function laid(bolt: Bolt, layers: readonly ((x: number, y: number) => number)[]): { inside: number; twice: number; bare: number; outside: number } {
  const got = { inside: 0, twice: 0, bare: 0, outside: 0 };
  const big = bolt.pieces[0]!.size + under;
  const begin = beginsRound(bolt) ? null : beginOf(bolt);
  for (const [x, y] of field(bolt.pieces)) {
    const off = Math.min(...bolt.pieces.map((p) => offOf(p, x, y)));
    if (Math.abs(off - big) < SEAM || fromParting(bolt.pieces, x, y) < SEAM) continue;
    const ahead = begin ? begin(x, y) : 1;
    if (Math.abs(ahead) < SEAM) continue;
    const sum = layers.reduce((s, at) => s + at(x, y), 0);
    if (off < big && ahead > 0) {
      got.inside++;
      if (sum > 1) got.twice++;
      if (sum < 1) got.bare++;
    } else if (sum > 0) got.outside++;
  }
  return got;
}

describe('the Lure Bolt of land 7, laid by the rules and listed by the scene, is painted as one line', () => {
  it('THE ITEMS: the scene lists every bolt as several pieces of one list, each a capsule in its tell with no word of a mark, broader in its paint than it is long; in the tell and in the flight', () => {
    expect(ALL.length).toBeGreaterThan(0);
    const flat = ALL.flat();
    for (const b of flat) {
      expect(Number.isFinite(b.told) && Number.isInteger(b.over)).toBe(true);
      // In the tell every piece is on the ground; in the flight the pieces over are not, nor is a piece the bolt is on (the scene lists it as the shot).
      if (b.told < 1) expect([b.over, b.pieces.length]).toEqual([0, b.places - 1]);
      else expect(b.pieces.length).toBeLessThanOrEqual(b.places - 1 - b.over);
      for (const p of b.pieces) {
        expect([p.form, p.mark, p.look.startsWith('capsule')]).toEqual(['tell', undefined, true]);
        expect(Math.hypot(p.x2 - p.x, p.y2 - p.y)).toBeLessThan((p.size + n.outsetL) * 2);
      }
    }
    expect(Math.min(...flat.map((b) => b.places - 1))).toBeGreaterThanOrEqual(SEVERAL);
    // What was asked place by place: a first picture, a tell half run, a flight with pieces over, and two bolts in one picture.
    expect(ASKED.some((b) => b.told < 0.1)).toBe(true);
    expect(ASKED.some((b) => b.told > 0.3 && b.told < 0.7)).toBe(true);
    expect(ASKED.some((b) => b.over > 0 && b.told === 1 && b.pieces.length < b.places - 1 - b.over)).toBe(true);
    expect(new Set(ASKED.map((b) => b.pieces[0]!.boltPath)).size).toBeGreaterThan(1);
  });

  it('THE WASH ONCE on every place of the line the pieces on the ground make, and nowhere outside it', () => {
    for (const b of ASKED) {
      const got = laid(b, b.pieces.map((p) => reader(washes(paint(bared(p), b.tick)))));
      expect(got.inside, `tick ${b.tick}`).toBeGreaterThan(1000);
      expect([got.twice, got.bare, got.outside], `tick ${b.tick}, told ${b.told}, over ${b.over}: twice, bare, outside`).toEqual([0, 0, 0]);
    }
  });

  it('THE FILL never twice; with the tell run whole (the bolt in flight) once on every place of the line; in a tell half run on a part of it alone', () => {
    for (const b of ASKED) {
      const got = laid(b, b.pieces.map((p) => reader(cores(paint(bared(p), b.tick)))));
      expect([got.twice, got.outside], `tick ${b.tick}, told ${b.told}, over ${b.over}: twice, outside`).toEqual([0, 0]);
      if (b.told === 1) expect(got.bare, `tick ${b.tick}: told whole`).toBe(0);
      if (b.told > 0.3 && b.told < 0.7) {
        expect(got.bare).toBeGreaterThan(got.inside / 10);
        expect(got.inside - got.bare).toBeGreaterThan(got.inside / 10);
      }
    }
  });

  it('WITH THE SCENE\'S WALL CUT, as the items come: nothing of the wash or of the fill is laid twice', () => {
    expect(ASKED.some((b) => b.pieces.some((p) => p.paintCut !== undefined))).toBe(true);
    for (const b of ASKED) {
      const parts = b.pieces.map((p) => paint(p, b.tick));
      expect(laid(b, parts.map((p) => reader(washes(p)))).twice, `tick ${b.tick}: the wash`).toBe(0);
      expect(laid(b, parts.map((p) => reader(cores(p)))).twice, `tick ${b.tick}: the fill`).toBe(0);
    }
  });

  it('WHAT IT COSTS, as the items come: no piece lays more than the bound in any of its three listings (the mark, the pale line above the bodies, the two edge lines above the weapons)', () => {
    let most = 0;
    for (const b of ASKED) {
      let one = 0;
      let chain = 0;
      for (const p of b.pieces) {
        // The three listings of the scene: the mark; with `line`; with `line` and `edges` (no body's box said).
        const three = (it: WorldItem): number[] => {
          const last = recorder(POINT_L, b.tick);
          hazard({ ...it, line: true, edges: true } as WorldItem, { ...last.sink, riderBox: () => null, coverBox: () => null } as typeof last.sink);
          return [paint(it, b.tick).length, paint({ ...it, line: true } as WorldItem, b.tick).length, last.parts.length];
        };
        const got = three(p);
        for (const parts of got) expect(parts, `tick ${b.tick}`).toBeLessThanOrEqual(PARTS_MOST);
        most = Math.max(most, ...got);
        one += got.reduce((sum, parts) => sum + parts, 0);
        chain += three(listless(p)).reduce((sum, parts) => sum + parts, 0);
      }
      if (process.env['MARKS_BOLT_SAY']) console.log(`tick ${b.tick}, told ${b.told.toFixed(2)}, over ${b.over}: ${b.pieces.length} pieces on the ground, ${one} parts in the three listings as one line, ${chain} as a chain`);
    }
    expect(most).toBeGreaterThan(0);
    if (process.env['MARKS_BOLT_SAY']) console.log(`the most parts of a piece in one listing: ${most}`);
  });

  it('RED CONTROL: the same items with their list taken off are a chain, each piece whole: the wash lies twice and more on most of the line', () => {
    for (const b of ASKED) {
      if (b.pieces.length < 2) continue;
      const got = laid(b, b.pieces.map((p) => reader(washes(paint(listless(p), b.tick)))));
      expect(got.bare).toBe(0);
      expect(got.twice, `tick ${b.tick}`).toBeGreaterThan(got.inside / 2);
    }
  });
});
