/**
 * O790 (C), the lead's ruling of Dec 6, 2026, 1:23 PM MT, read against game-plan/ENEMIES-bosses.md l.522 and
 * l.524 and game-plan/LEAD-RULINGS.md LR105: "LR105 says the mark is the whole path of the row, the floor of
 * the ring from the start wall to the far wall on both sides of the aisle, and l.524 says that behind the row
 * the mark clears as the row passes. So the floor AHEAD of the row stays marked while the row marches and
 * clears behind it", and (B): "you give each side its mark for the paint, the box from wall to wall along the
 * march and from the edge of the aisle to the wall".
 *
 * What is held here, of the rules alone (no picture is read): each of the two hazards of a Muster Line
 * carries a mark for the paint (src/sim/contract/types.ts, HazardMark), a Stampede band's (l.522 "Tell:
 * Stampede band, way B"), whose shape is a box along the march:
 *   - in the tell, from the start wall to the far wall, and across the march from the aisle's edge to the
 *     wall on its side;
 *   - while the row marches, from the row's back to the far wall: the floor ahead of the row and under it is
 *     in a mark on both sides of the aisle, the floor behind it and the aisle are in none;
 *   - what hurts lies in its mark on every tick;
 *   - a side with no floor between the aisle's edge and the wall says no mark at all.
 * The rider is put at other places of the ring from loop to loop, so that the aisle lies at other places.
 * Before the cure the hazards carried no mark: the picture drew what was told (two capsules far wider than
 * the ring) and, in the strike, the row alone (tests/sim/boss/role-corners.measure.test.ts, the measure).
 */
import { describe, expect, it, vi } from 'vitest';
// THE TIME LIMIT of every test of this file, in milliseconds: a named number of the file's own (the lead's
// rule 1 of Dec 4, 2026, 1:22 AM MT). Its ground: the test rides one fixture and asks a grid of the ring on
// the ticks of its Muster Lines, a few seconds alone; a whole run on two cores has made a file many times
// slower. No number of the game.
const FILE_MS = 120_000;
vi.setConfig({ testTimeout: FILE_MS });
import type { BoxShape, Hazard, Vec } from '../../../src/sim/contract/index';
import { warlord, warlordOwn } from '../../../src/sim/boss/warlord';
import type { WarlordKit } from '../../../src/sim/boss/warlord';
import { unitOf } from '../../../src/sim/boss/role';
import { NEAR, awayFrom, rideTo, roleFixture, tick } from './role-helpers';

/** As many ticks as tests/sim/boss/lane-ends.test.ts rides its Muster Lines: a limit of the test. */
const RIDE_TICKS = 9000;
/** The step of the grid of places asked, in L: the fineness of the test, no number of the game. */
const GRID_L = 0.25;
/**
 * Where the rider is put, loop by loop: the ring's middle, then places a share of the ring's radius from it
 * (`share`) at a turn about it (`turn`, in quarter turns). Conditions of the test, no numbers of the game.
 */
const PLACES: readonly { share: number; turn: number }[] = [
  { share: 0, turn: 0 }, { share: 0.5, turn: 0 }, { share: 0.5, turn: 1 }, { share: 0.5, turn: 2 }, { share: 0.5, turn: 3 },
  { share: 0.8, turn: 0.5 }, { share: 0.8, turn: 1.5 }, { share: 0.8, turn: 2.5 }, { share: 0.8, turn: 3.5 },
];

/**
 * A box's reach along and across a way `u` from a middle `c`: its two ends along, its two edges across,
 * and how truly it lies along the way.
 */
function reachOf(box: BoxShape, c: Vec, u: Vec): { back: number; front: number; low: number; high: number; alongWay: number } {
  const half = Math.hypot(box.hx, box.hy);
  const along = (box.x - c.x) * u.x + (box.y - c.y) * u.y;
  // Across the march, to its left (warlord.ts, leftOf: (u.y, -u.x)).
  const across = (box.x - c.x) * u.y - (box.y - c.y) * u.x;
  return { back: along - half, front: along + half, low: across - box.w, high: across + box.w, alongWay: half > 0 ? (box.hx * u.x + box.hy * u.y) / half : 0 };
}

describe('W4 Muster Line: each side\'s mark for the paint (O790 (C); ENEMIES-bosses.md l.522, l.524; LR105)', () => {
  it('the floor beside the aisle is marked from wall to wall in the tell; while the row marches the floor ahead of it stays marked and the floor behind it is clear', () => {
    const f = roleFixture<WarlordKit>(warlord, 'Warlord', true);
    const ring = f.fight.ring!;
    const m = f.kit.muster;
    const c = { x: ring.x, y: ring.y };
    const seen = { musters: 0, tellTicks: 0, liveTicks: 0, boxes: 0, rows: 0, bare: 0, wholeRing: 0, asked: 0, ahead: 0, behind: 0, aisle: 0 };
    const first = new Set<number>();
    for (let t = 0; t < RIDE_TICKS; t++) {
      const own = warlordOwn(f.fight);
      // Between two Muster Lines the rider is put at the loop's place; while one is told or marches he stays.
      if (own.attack !== 'muster') {
        const place = PLACES[own.loop % PLACES.length]!;
        const way = unitOf((place.turn * Math.PI) / 2);
        rideTo(f, { x: ring.x + way.x * ring.r * place.share, y: ring.y + way.y * ring.r * place.share });
      }
      tick(f);
      const now = f.state.clock.tick;
      const of: Hazard[] = f.state.hazards.filter((h) => h.owner === 'boss' && h.attack === m.name && h.phase !== 'spent');
      if (of.length === 0) continue;
      const mine = warlordOwn(f.fight);
      const u = unitOf(mine.aim);
      expect(of.length, `tick ${now}: the two sides of a Muster Line`).toBe(2);
      const live = of[0]!.phase === 'live';
      if (!first.has(of[0]!.id)) {
        first.add(of[0]!.id);
        seen.musters += 1;
      }
      if (live) seen.liveTicks += 1;
      else seen.tellTicks += 1;
      // The row's back along the march, from the ring's middle: the start wall in the tell; in the strike the
      // front has marched from the start wall toward the far wall at the card's pace and the row is the
      // card's depth deep (l.522 "1.2 L deep from front to back", l.524 "marches ... across the whole ring"),
      // cut at the two walls. One tick's march is the hair of this reading: which end of a tick the front is
      // read at is the role's.
      const liveAt = of[0]!.liveAt;
      const endAt = of[0]!.endAt;
      const perTick = (ring.r + ring.r) / Math.max(1, endAt - liveAt);
      const front = live ? -ring.r + perTick * (now - liveAt) : -ring.r;
      const back = live ? Math.min(Math.max(front - m.deepL, -ring.r), ring.r) : -ring.r;
      const hair = live ? perTick + perTick : NEAR;
      const marks: BoxShape[] = [];
      for (const h of of) {
        const k = mine.hazards.indexOf(h.id);
        expect(k, `tick ${now}: hazard ${h.id} is one of the role's two sides`).toBeGreaterThanOrEqual(0);
        // The first of the two is the side to the march's left, the second the side to its right
        // (warlord.ts, sidesOf).
        const side = k === 0 ? 1 : -1;
        // The aisle's edge on this side, counted outward from the ring's middle, and the wall.
        const edge = side * mine.gap + m.gapL / 2;
        expect(h.mark, `tick ${now}: side ${side} carries a mark`).toBeDefined();
        const mark = h.mark!;
        expect(h.tellAt, `tick ${now}: the tick its tell began`).toBe(mark.from);
        expect(mark.from).toBeLessThan(liveAt);
        if (edge >= ring.r) {
          // No floor between the aisle's edge and the wall: no mark at all, and nothing with a size hurts.
          seen.bare += 1;
          expect(mark.kind, `tick ${now}: side ${side} has no floor (the aisle's edge ${edge} at or beyond the wall ${ring.r})`).toBe('none');
          if (live && h.shape.kind === 'capsule') expect(h.shape.r).toBe(0);
          continue;
        }
        seen.boxes += 1;
        if (edge <= -ring.r) seen.wholeRing += 1;
        expect(mark.kind, `tick ${now}: side ${side}, a Stampede band's mark (l.522)`).toBe('stampede');
        expect(mark.preview).toBeUndefined();
        expect(mark.shape.kind).toBe('box');
        const box = mark.shape as BoxShape;
        marks.push(box);
        const r = reachOf(box, c, u);
        // It lies along the march and points the march's way: its fill sweeps from the start wall (LR105
        // "Way B").
        expect(r.alongWay, `tick ${now}: side ${side}, the box along the march`).toBeCloseTo(1, 9);
        // Along the march: from the row's back (the start wall in the tell) to the far wall.
        expect(r.front, `tick ${now}: side ${side}, the far wall`).toBeCloseTo(ring.r, 9);
        expect(Math.abs(r.back - back), `tick ${now}: side ${side}, the box's back ${r.back} at the row's back ${back}`).toBeLessThanOrEqual(hair);
        // Across the march: from the aisle's edge to the wall on its side, and no farther than the wall on
        // the other.
        const near = side > 0 ? r.low : -r.high;
        const far = side > 0 ? r.high : -r.low;
        expect(far, `tick ${now}: side ${side}, the wall`).toBeCloseTo(ring.r, 9);
        expect(near, `tick ${now}: side ${side}, the aisle's edge`).toBeCloseTo(Math.max(edge, -ring.r), 9);
        // What hurts lies in the mark: each round end of the row a radius or more inside the box.
        if (live && h.shape.kind === 'capsule' && h.shape.r > 0) {
          const s = h.shape;
          for (const p of [{ x: s.x0, y: s.y0 }, { x: s.x1, y: s.y1 }]) expect(awayFrom(box, p) + s.r, `tick ${now}: side ${side}, the row in its mark`).toBeLessThanOrEqual(NEAR);
        }
        // The row that marches is the contract's box since the keeper's row O2045 (warlord.ts, rowOf: from the
        // aisle's edge to the wall, half the row's depth to each side of its middle line), and the clause
        // above takes a capsule alone: so the same is asked of the box, each of its four corners in the mark
        // (floor reader 1's reading, the keeper's line of Dec 13, 2026, 12:17 AM MT). Its back is read to the
        // hair of this reading, as the mark's back is above.
        if (live && h.shape.kind === 'box') {
          const s = h.shape;
          const len = Math.hypot(s.hx, s.hy);
          expect(len, `tick ${now}: side ${side}, a row with floor has a length`).toBeGreaterThan(0);
          seen.rows += 1;
          for (const end of [-1, 1]) {
            for (const edgeOf of [-1, 1]) {
              const p = { x: s.x + end * s.hx - edgeOf * (s.hy / len) * s.w, y: s.y + end * s.hy + edgeOf * (s.hx / len) * s.w };
              expect(awayFrom(box, p), `tick ${now}: side ${side}, the row's corner (${end}, ${edgeOf}) in its mark`).toBeLessThanOrEqual(hair);
            }
          }
        }
      }
      // The floor of the ring, place by place: marked where it lies beside the aisle and not behind the row.
      for (let gx = -ring.r; gx <= ring.r; gx += GRID_L) {
        for (let gy = -ring.r; gy <= ring.r; gy += GRID_L) {
          if (Math.hypot(gx, gy) > ring.r) continue;
          const along = gx * u.x + gy * u.y;
          const off = Math.abs(gx * u.y - gy * u.x - mine.gap) - m.gapL / 2;
          // A place within a hair of the aisle's edge or of the row's back is neither side's to say.
          if (Math.abs(off) <= NEAR || Math.abs(along - back) <= hair) continue;
          const p = { x: ring.x + gx, y: ring.y + gy };
          // In a mark, or on its edge within a hair (a place of the grid on the wall itself).
          const marked = marks.some((box) => awayFrom(box, p) <= NEAR);
          seen.asked += 1;
          if (off < 0) {
            seen.aisle += 1;
            expect(marked, `tick ${now}: a place of the aisle (${gx}, ${gy}) in a mark`).toBe(false);
          } else if (along > back) {
            seen.ahead += 1;
            expect(marked, `tick ${now}: a place beside the aisle and not behind the row (${gx}, ${gy}), ${along} along the march, the row's back at ${back}`).toBe(true);
          } else {
            seen.behind += 1;
            expect(marked, `tick ${now}: a place behind the row (${gx}, ${gy}), ${along} along the march, the row's back at ${back}`).toBe(false);
          }
        }
      }
    }
    console.log(`MUSTER-MARK ${JSON.stringify(seen)}`);
    // The test met what it holds: Muster Lines told and marching, sides with floor, a side with none,
    // floor ahead, behind and in the aisle.
    expect(seen.musters).toBeGreaterThan(PLACES.length);
    expect(seen.tellTicks).toBeGreaterThan(0);
    expect(seen.liveTicks).toBeGreaterThan(0);
    expect(seen.boxes).toBeGreaterThan(0);
    // a row that marches as a box was met, its corners asked
    expect(seen.rows).toBeGreaterThan(0);
    expect(seen.bare).toBeGreaterThan(0);
    expect(seen.ahead).toBeGreaterThan(0);
    expect(seen.behind).toBeGreaterThan(0);
    expect(seen.aisle).toBeGreaterThan(0);
  });
});
