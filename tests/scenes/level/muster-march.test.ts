// THE MUSTER LINE'S ROW ON A MARCHING TICK, RIDDEN ON THE REAL RULES (the mapper's row O1774: "on a marching
// tick of the Warlord's Muster Line nothing draws the row that hurts; the reader that draws the six guards is
// yours"; the lead's order of Dec 8, 2026, 5:37 AM MT: "first one test on 086ce911 as it is: on a marching step
// of the Muster Line the row that hurts is drawn where it hurts (the six from Hazard.figures, none beyond the
// round wall, the gap bare)"; card W4, game-plan/ENEMIES-bosses.md l.522 to l.526).
// The parts of the row are held each by its own test on hand-laid hazards (muster-band.test.ts, the band;
// row-figures.test.ts, the figures); here the WHOLE is ridden: the real loop on the level of Land 1's stronger
// Warlord, the scene's model stepped on every step, its list read on every tick a Muster Line stands.
// WHAT IS HELD, on every tick of a Muster Line's tell and march:
//  - THE GUARDS: one item a figure the rules say (Hazard.figures of the two sides), at its place, in its look,
//    a regular's size, pale, facing the march; and no item more;
//  - NONE BEYOND THE ROUND WALL: each guard's whole body lies inside the fight's ring;
// and on every tick of the march (a side live):
//  - THE BAND: each side that hurts has ONE band, the capsule that hurts on that tick; a side with no floor
//    has none; in the tell no side has one;
//  - THE GAP BARE: no band and no part of a guard's body lies between the two sides' edges at the aisle;
//  - THE GUARDS MARCH WITH THE BAND: no guard's middle stands behind the band's middle line along the march,
//    and where the band has the row's whole depth (the deepest the ride shows) it stands on that line;
//  - THE MARK CLEARS BEHIND THE ROW (l.524 "Behind the row the mark clears as the row passes"): each side that
//    hurts has ONE printed mark's fill; it begins no farther back along the march than the row's whole depth
//    behind the band's middle line and no farther on than the band's back; through a side's march its back
//    moves on, and falls back only with the back of what hurts, by less than the row marched on that step
//    (a side whose band is a disc may grow along the wall faster than the row marches; the role's maker's
//    word of Dec 8, 2026, 6:29 AM MT), never where the row stood;
//  - NO GUARD STANDS CLEAR OF WHAT HURTS (the lead's ruling of Dec 8, 2026, 6:12 AM MT; the role's cure of
//    de73a091): each guard's body touches a band. The count is held at none after the ride.
// And of the tree as it stands: a line of the painted bodies (src/world/bodies/index.ts, plainLines) answers
// the regular look of every guard this land's Warlord musters, so the guards are drawn where its pack stands.
// The rules lay the guards and the band each by its own pick (src/sim/boss/warlord.ts: figuresOf; rowOf, the
// band a STAND-IN capsule whose far round tip lies on the wall on the row's middle line, so its round end
// lies in part beyond the round wall). The scene lays each as the rules say it; the band's picture is cut at
// the wall (muster-wall-cut.test.ts).
// The guards are drawn only where a painter answers their look (row-figures.ts, figureLook): the ride names a
// painter of its own for each look the rules say, as a pack that stands does. No pack is read and no picture
// made. Every number is read from the state the rules made; the hair is the test's own.
import { afterEach, describe, expect, it } from 'vitest';
import { ticksOf } from '../../../src/sim/contract/index';
import type { Hazard, HazardFigure, State } from '../../../src/sim/contract/index';
import { buildModules, createSim } from '../../../src/sim/index';
import { bodyLook } from '../../../src/scenes/level/kinds';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { musterAttack, musterRowOf, musterWay } from '../../../src/scenes/level/muster-band';
import type { MusterRow } from '../../../src/scenes/level/muster-band';
import { FIGURE_FORM, FIGURE_ID, figureFacing, figureRadius, figureStrength, rowFiguresOf } from '../../../src/scenes/level/row-figures';
import { plainLines } from '../../../src/world/bodies/index';
import { register, unregister } from '../../../src/world/index';
import { fightOf } from '../../sim/boss/role-helpers';
import { BED_SEEDS, EveryTickRider, data, start } from '../../sim/integration/bed';
import { copy } from './run';

/** This file's own time limit for the ride of the real loop to and through a boss's fight. */
const RIDE_MS = 240_000;
/** The land whose stronger Warlord is ridden: the first, the land the packs hold today. The test's condition. */
const LAND = 1;
/** How near two lengths are one, in L: a rounding of the sums, no number of the game. */
const NEAR = 1e-6;

const named: string[] = [];
/** A painter of the test's own for a guard's look, named once. */
function namePainter(look: string): void {
  if (named.includes(look)) return;
  register('enemy', look, FIGURE_FORM, () => {});
  named.push(look);
}
afterEach(() => {
  for (const look of named.splice(0)) unregister('enemy', look, FIGURE_FORM);
});

/** The guards of a picture: the items the scene lays for the figures of a row (row-figures.ts: a body's item with no id of the state, pale). */
const guardsOf = (list: readonly DrawItem[]): DrawItem[] => list.filter((o) => o.kind === 'enemy' && o.id === FIGURE_ID && o.pale !== undefined);
/** A side's items in a picture, and of them its bands: those that are no printed mark's (muster-band.test.ts). */
const itemsOf = (list: readonly DrawItem[], h: Hazard): DrawItem[] => list.filter((o) => o.id === h.id && (o.kind === 'hazard' || o.kind === 'warning' || o.kind === 'shot' || o.kind === 'burst'));
const bandsOf = (list: readonly DrawItem[], h: Hazard): DrawItem[] => itemsOf(list, h).filter((o) => o.mark === undefined);
/** A side's printed mark in a picture: its fill, not the line of its edge laid over the bodies. */
const fillsOf = (list: readonly DrawItem[], h: Hazard): DrawItem[] => itemsOf(list, h).filter((o) => o.mark !== undefined && o.line !== true);

/** How far a place is from the line of a capsule between its two ends. */
function fromLine(row: MusterRow, x: number, y: number): number {
  const ax = row.x1 - row.x0, ay = row.y1 - row.y0;
  const len2 = ax * ax + ay * ay;
  const t = len2 > 0 ? Math.min(1, Math.max(0, ((x - row.x0) * ax + (y - row.y0) * ay) / len2)) : 0;
  return Math.hypot(x - (row.x0 + ax * t), y - (row.y0 + ay * t));
}

describe(`the Muster Line's row ridden on the real rules, Land ${LAND}'s stronger Warlord (O1774; card W4)`, () => {
  it('on every tick of the tell and the march the guards the rules say are listed, each whole inside the round wall; on every marching tick each side that hurts has its one band, the gap is bare, the guards march with the band and the mark clears behind the row; the tree\'s painted bodies hold the guards\' looks', () => {
    const where = fightOf('Warlord', true, LAND);
    const row = data.level(where.level);
    const seed = BED_SEEDS[0];
    const sim = createSim({ ...start, level: where.level, firstRun: false }, seed, 'computer', buildModules());
    const state: State = sim.state;
    state.fightsDone = row.fights.map((_, i) => i).filter((i) => i < where.fight);
    state.clock.wave = ticksOf(row.fights[where.fight]!.atS) - 1;
    const rider = new EveryTickRider(seed);
    const model = new SceneModel();
    const MUSTER = musterAttack();
    const cap = 2 * ticksOf(row.lengthS);
    const seen = { sides: new Set<number>(), tellTicks: 0, liveTicks: 0, guards: 0, mostTell: 0, most: 0, bands: 0, noFloor: 0, oneSideTicks: 0, rises: 0, falls: 0, mostFall: 0 };
    const bodies = new Set<string>();
    /** Each guard of a marching tick: how far its middle is on from the band's middle line, how far its body is from the nearest band, that band's radius. */
    const stood: { tick: number; on: number; off: number; size: number; r: number }[] = [];
    /** Each side's mark of a marching tick: where its fill begins along the march, the band's middle line and radius. */
    const marked: { tick: number; id: number; back: number; line: number; r: number }[] = [];
    const lastBack = new Map<number, number>();
    /** Each side's band on the marching tick before: its middle line along the march and the back of what hurts. */
    const lastRow = new Map<number, { line: number; back: number }>();
    /** The deepest a side's band has been: half the row's whole depth as the ride shows it. */
    let deepest = 0;
    let steps = 0;
    let last = -1;
    let fought = false;
    while (state.run.end === null && steps < cap) {
      state.rider.hp = state.rider.maxHp;
      const events = sim.step(rider.inputs(state)).events;
      steps += 1;
      // A painter for each look the rules say, before the scene looks (a pack that stands).
      for (const h of state.hazards) for (const f of rowFiguresOf(h)) { bodies.add(f.body); namePainter(bodyLook(f.body).id); }
      model.tick(state, events);
      if (state.boss === null) {
        if (fought) break;
        continue;
      }
      fought = true;
      if (state.clock.tick === last) continue;
      last = state.clock.tick;
      const tick = state.clock.tick;
      const sides = state.hazards.filter((h) => h.owner === 'boss' && h.attack === MUSTER && (h.phase === 'tell' || h.phase === 'live'));
      if (sides.length === 0) continue;
      const what = `${where.level}, tick ${tick}`;
      const ring = state.boss.ring;
      if (ring === null) throw new Error(`${what}: a Muster Line with no ring`);
      for (const h of sides) seen.sides.add(h.id);
      const live = sides.some((h) => h.phase === 'live');
      if (live) seen.liveTicks += 1;
      else seen.tellTicks += 1;
      const list = copy(model.list(state, 0));

      // THE GUARDS: one item a figure of the rules, and no more.
      const said: { f: HazardFigure; h: Hazard }[] = sides.flatMap((h) => rowFiguresOf(h).map((f) => ({ f, h })));
      const guards = guardsOf(list);
      expect(guards.length, `${what}: one guard a figure the rules say`).toBe(said.length);
      const left = guards.slice();
      for (const { f, h } of said) {
        const at = left.findIndex((o) => o.x === f.x && o.y === f.y && o.look === bodyLook(f.body).id);
        expect(at, `${what}: the figure ${f.body} at ${f.x}, ${f.y} is listed`).toBeGreaterThanOrEqual(0);
        const [o] = left.splice(at, 1);
        expect(o!.form).toBe(FIGURE_FORM);
        expect(o!.size).toBe(figureRadius(f.body));
        expect(o!.pale).toBe(figureStrength());
        expect(o!.facing).toBe(figureFacing(h));
        // NONE BEYOND THE ROUND WALL: its whole body inside the ring.
        expect(Math.hypot(o!.x - ring.x, o!.y - ring.y) + o!.size, `${what}: the guard at ${o!.x}, ${o!.y} stands whole inside the round wall`).toBeLessThanOrEqual(ring.r + NEAR);
      }
      seen.guards += guards.length;
      if (!live) {
        seen.mostTell = Math.max(seen.mostTell, guards.length);
        // In the tell a side's shape is the way-out lane and no row: no band (muster-band.ts).
        for (const h of sides) expect(bandsOf(list, h), `${what}: no band in the tell`).toEqual([]);
        continue;
      }
      seen.most = Math.max(seen.most, guards.length);

      // THE BAND: each side that hurts has ONE, the capsule that hurts on this tick.
      const rows: { h: Hazard; row: MusterRow }[] = [];
      for (const h of sides) {
        const r = musterRowOf(h);
        const bands = bandsOf(list, h);
        if (r === null) {
          expect(bands, `${what}: a side with no floor has no band`).toEqual([]);
          if (h.phase === 'live') seen.noFloor += 1;
          continue;
        }
        expect(bands.length, `${what}: the side ${h.id} has one band`).toBe(1);
        const b = bands[0]!;
        expect([b.x, b.y, b.x2, b.y2, b.size], `${what}: the band is the capsule that hurts`).toEqual([r.x0, r.y0, r.x1, r.y1, r.r]);
        rows.push({ h, row: r });
        seen.bands += 1;
        deepest = Math.max(deepest, r.r);
      }
      if (rows.length === 0) continue;

      // The march's way and the way across it, from the printed mark (muster-band.ts, musterWay).
      const way = musterWay(rows[0]!.h, rows[0]!.row);
      const ux = Math.cos(way), uy = Math.sin(way);
      const across = (x: number, y: number): number => -uy * (x - ring.x) + ux * (y - ring.y);
      const along = (x: number, y: number): number => ux * (x - ring.x) + uy * (y - ring.y);

      // THE GAP BARE: between the two sides' edges at the aisle (each band's first end, its radius nearer the
      // other side) no part of a guard's body lies. The bands end at their edges by their own shape.
      if (rows.length > 1) {
        const edges = rows.map(({ row: r }, i) => {
          const mine = across(r.x0, r.y0);
          return mine - Math.sign(mine - across(rows[1 - i]!.row.x0, rows[1 - i]!.row.y0)) * r.r;
        }).sort((p, q) => p - q);
        for (const o of guards) {
          const a = across(o.x, o.y);
          expect(a + o.size > edges[0]! + NEAR && a - o.size < edges[1]! - NEAR, `${what}: the guard at ${o.x}, ${o.y} reaches into the gap`).toBe(false);
        }
      } else seen.oneSideTicks += 1;

      // THE GUARDS MARCH WITH THE BAND: none behind its middle line (the whole depth is judged after the ride).
      const line = along(rows[0]!.row.x0, rows[0]!.row.y0);
      for (const o of guards) {
        const on = along(o.x, o.y) - line;
        expect(on, `${what}: the guard at ${o.x}, ${o.y} stands behind the band's middle line`).toBeGreaterThanOrEqual(-NEAR);
        let off = Infinity;
        let r = 0;
        for (const { row: band } of rows) {
          const d = fromLine(band, o.x, o.y) - band.r;
          if (d < off) { off = d; r = band.r; }
        }
        stood.push({ tick, on, off, size: o.size, r });
      }

      // THE MARK CLEARS BEHIND THE ROW: one fill a side that hurts, begun no farther on than the band's back,
      // never falling back (how far behind the band's line it may begin is judged after the ride).
      for (const { h, row: r } of rows) {
        const fills = fillsOf(list, h);
        expect(fills.length, `${what}: the side ${h.id} has one printed mark's fill`).toBe(1);
        const m = fills[0]!;
        const mid = along((m.x + m.x2) / 2, (m.y + m.y2) / 2);
        // A box's back is its half length behind its middle; a capsule's its radius behind its hinder end.
        const back = m.size2 > 0 ? mid - m.size2 : Math.min(along(m.x, m.y), along(m.x2, m.y2)) - m.size;
        expect(back, `${what}: the side ${h.id}'s mark begins past the band's back`).toBeLessThanOrEqual(along(r.x0, r.y0) - r.r + NEAR);
        // Its back falls back only with the back of what hurts (a side whose band is a disc may grow along
        // the wall faster than the row marches: warlord.ts, rowOf), never of itself, and by less than the
        // row marched on that step; where the row stood, not at all.
        const before = lastBack.get(h.id);
        const line = along(r.x0, r.y0);
        const hurtBack = line - r.r;
        const rowBefore = lastRow.get(h.id);
        if (before !== undefined && rowBefore !== undefined) {
          const fall = before - back;
          if (fall > NEAR) {
            const step = line - rowBefore.line;
            expect(fall, `${what}: the side ${h.id}'s mark falls back farther than the back of what hurts does`).toBeLessThanOrEqual(Math.max(0, rowBefore.back - hurtBack) + NEAR);
            expect(fall, `${what}: the side ${h.id}'s mark falls back by a step's march or more (the row marched ${step})`).toBeLessThan(step);
            seen.falls += 1;
            seen.mostFall = Math.max(seen.mostFall, fall);
          }
          if (back > before + NEAR) seen.rises += 1;
        }
        lastRow.set(h.id, { line, back: hurtBack });
        lastBack.set(h.id, back);
        marked.push({ tick, id: h.id, back, line: along(r.x0, r.y0), r: r.r });
      }
    }

    expect(seen.sides.size, 'the ride saw a Muster Line').toBeGreaterThan(0);
    expect(seen.liveTicks, 'the ride saw it march').toBeGreaterThan(0);
    expect(seen.bands, 'the ride saw the band').toBeGreaterThan(0);
    expect(seen.mostTell, 'the ride saw guards form').toBeGreaterThan(0);
    expect(seen.most, 'the ride saw guards march').toBeGreaterThan(0);
    expect(seen.rises, 'the ride saw a mark clear').toBeGreaterThan(0);
    expect(deepest).toBeGreaterThan(0);

    // Where the band has the row's whole depth, each guard stands on its middle line.
    const whole = stood.filter((g) => g.r >= deepest - NEAR);
    expect(whole.length, 'the ride saw the row at its whole depth').toBeGreaterThan(0);
    for (const g of whole) expect(Math.abs(g.on), `${where.level}, tick ${g.tick}: a guard off the middle line of a band of the whole depth`).toBeLessThanOrEqual(NEAR);
    // No mark begins farther back than the row's whole depth behind the band's middle line.
    for (const m of marked) expect(m.back, `${where.level}, tick ${m.tick}: the side ${m.id}'s mark is left behind the row`).toBeGreaterThanOrEqual(m.line - deepest - NEAR);

    // THE TREE'S PAINTED BODIES hold the regular look of every guard the ride saw.
    const lines = plainLines();
    expect(bodies.size, 'the ride saw the guards\' bodies').toBeGreaterThan(0);
    for (const body of bodies) {
      const look = bodyLook(body).id;
      expect(lines.some((l) => l.look === look && l.form === FIGURE_FORM), `a painted line of ${look}, ${FIGURE_FORM}`).toBe(true);
    }

    // NO GUARD STANDS CLEAR OF WHAT HURTS (the lead's ruling of Dec 8, 2026, 6:12 AM MT): on every marching
    // tick each guard's body touches a band.
    const clear = stood.filter((g) => g.off > g.size + NEAR);
    expect(stood.length, 'the ride saw guards on marching ticks').toBeGreaterThan(0);
    expect(clear.length, `guards on marching ticks whose body touches no band, of ${stood.length}${clear.length > 0 ? `; the first at tick ${clear[0]!.tick}, ${clear[0]!.off - clear[0]!.size} L clear` : ''}`).toBe(0);
    const clearWhole = clear.filter((g) => g.r >= deepest - NEAR);
    const ticksOfThem = (xs: readonly { tick: number }[]): number => new Set(xs.map((g) => g.tick)).size;
    console.log(`muster-march: ${where.level}, seed ${seed}: ${steps} steps; sides of Muster Lines ${seen.sides.size}; ticks of a tell ${seen.tellTicks}, of a march ${seen.liveTicks}; guards listed ${seen.guards}, most at once in a tell ${seen.mostTell}, in a march ${seen.most}; bands ${seen.bands}; live sides with no floor ${seen.noFloor}; marching ticks with one side alone ${seen.oneSideTicks}; marks ${marked.length}, steps on of a mark's back ${seen.rises}, steps back with the back of what hurts ${seen.falls}, the farthest ${seen.mostFall} L; guards' bodies ${[...bodies].join(', ')}. HELD AT NONE: of ${stood.length} guards on marching ticks ${clear.length} touch no band (on ${ticksOfThem(clear)} of ${ticksOfThem(stood)} marching ticks with a guard): ${clear.length - clearWhole.length} while the band is short of its depth (on ${ticksOfThem(clear.filter((g) => g.r < deepest - NEAR))} ticks), ${clearWhole.length} beside a band of the whole depth (on ${ticksOfThem(clearWhole)} ticks); the farthest ${Math.max(0, ...clear.map((g) => g.off - g.size))} L clear of it`);
  }, RIDE_MS);
});
