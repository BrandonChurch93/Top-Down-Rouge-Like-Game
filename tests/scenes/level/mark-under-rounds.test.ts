// THE COUNT OF ROUNDS A DANGER MARK IS ASKED UNDER A SOLID'S BOX IS BOUNDED (the lead's order of Dec 5, 2026,
// 7:17 PM MT: "a column one rounding step wide with a danger mark under it must END (the test fails by a
// count of rounds, not by a time limit that hangs the suite) ... AND the count of rounds bounded by
// construction for every box (name the bound in the file; a test holds it for w or h down to 1e-12 and for
// the widest solid of the lands)"; src/scenes/level/mark-under.ts, MARK_ROUNDS_MOST and MARK_SLIVER_L).
// The fault: where a long solid's foot ended one rounding step past a column's edge, decideGives handed
// markUnder a box 8.88e-16 L wide and 2 L high and it ran 2,251,799,813,685,249 rounds: the tick never
// returned (found by the rider field builder, 7:15 PM MT, in tests/scenes/level/stood-cut.test.ts at 0.75).
//
// Every asking of the mark goes through this file's own count (the mock of in-mark.ts below), which THROWS
// past a count of the test's own: a runaway ends as a red by its count, never by a time limit.
// No number of the game is typed: every length is a setting, a solid's own, or a count of the test's own.
import { readFileSync } from 'node:fs';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { levels as LANDS, settingNumber } from '../../../src/data/index';
import { addHazard } from '../../../src/sim/contract/index';
import type { LevelId, Solid, SolidShape, State } from '../../../src/sim/contract/index';
import type { WorldItem, WorldPainter, WorldSink } from '../../../src/contracts/world';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { blankGive, columnsOf, frameOf, standTop, standsOver } from '../../../src/scenes/level/give-way';
import type { GiveWay } from '../../../src/scenes/level/give-way';
import { STANDING_SOLIDS, blankItem } from '../../../src/scenes/level/kinds';
import type { DrawItem, ItemKind } from '../../../src/scenes/level/kinds';
import { MARK_ROUNDS_MOST, MARK_SLIVER_L, markRoundsOf, markUnder } from '../../../src/scenes/level/mark-under';
import { turnedBoxOf } from '../../../src/scenes/level/measure';
import { SceneModel } from '../../../src/scenes/level/model';
import { solidsNear } from '../../../src/sim/field/solids';
import { ANY, lookFor, register, unregister } from '../../../src/world/index';
import { registerSolids, unregisterSolids } from '../../../src/world/floors/solids';
import type { PackJson } from '../../../src/world/sheets/pack';
import { drop, hold } from '../../../src/world/sheets/pack';
import { fieldFixture } from '../../sim/field/helpers';
import { PHASE_1_WINDOWS, aspectOf, copy } from './run';

/** The limit of a test of this file that reads no pack, in milliseconds. */
const TEST_MS = 60_000;
/** The limit of the test that reads a pack and lays the fields of every level, in milliseconds. */
const SWEEP_MS = 240_000;

/** This file's count of the askings of a mark, and the count past which an asking throws. */
const asked = vi.hoisted(() => ({ n: 0, stop: Number.POSITIVE_INFINITY }));
vi.mock('../../../src/scenes/level/in-mark', async (original) => {
  const real = await original<typeof import('../../../src/scenes/level/in-mark')>();
  return {
    ...real,
    inPaintedMark: (...a: Parameters<typeof real.inPaintedMark>): boolean => {
      asked.n++;
      if (asked.n > asked.stop) throw new Error(`a mark was asked ${asked.n} times under one solid: past the ${asked.stop} rounds the bound allows`);
      return real.inPaintedMark(...a);
    },
  };
});

const lines: [ItemKind, string, string][] = [];
afterEach(() => {
  for (const [kind, look, form] of lines.splice(0)) unregister(kind, look, form);
  asked.n = 0;
  asked.stop = Number.POSITIVE_INFINITY;
});

/** The test's own picture of a solid: as wide as its solid's foot, this many of its radius high over its anchor. No number of the game. */
const HIGH = 4;
const WHITE = 0xffffff;
/** The test's painter of a long solid: one picture exactly as wide as the solid's foot, its foot on the anchor. */
const footWide: WorldPainter = (item: WorldItem, sink: WorldSink): void => {
  sink.picture('a test', item.x, item.y, 2 * (Math.abs(item.x2) + item.size), HIGH * item.size, 0, WHITE, 1, 0.5, 1);
};
/** Ticks far enough off that the test's mark neither lands nor ends in it. No number of the game. */
const FAR_TICKS = 100_000;
/** How many places the test tries for a foot that ends a rounding step past a column's edge, and the step between them as a share of the radius. Counts of the test's own. */
const TRIES = 4096;
const TRY_STEP = 1 / 64;
/** A rounding step's reach, in L, of the test's own: under it a width is a rounding step and no length. */
const ROUNDING_L = 1e-12;

/** What decideGives keeps of a solid (model.ts: the same lines, by the painter a class is painted by), or null where the class has no painter. */
function giveOf(sh: SolidShape, cls: string, id = 1): GiveWay | null {
  const painter = lookFor('solid', cls, '');
  if (!painter) return null;
  const probe = blankItem();
  probe.kind = 'solid'; probe.id = id; probe.x = sh.x; probe.y = sh.y; probe.size = sh.r; probe.look = cls;
  probe.x2 = sh.kind === 'capsule' ? sh.hx : 0;
  probe.y2 = sh.kind === 'capsule' ? sh.hy : 0;
  const box = turnedBoxOf(painter, probe);
  if (!box) return null;
  const g = blankGive(id);
  frameOf(g, sh.x, sh.y, box.rot);
  g.x0 = box.x0; g.y0 = box.y0; g.x1 = box.x1; g.y1 = box.y1; g.painted = true; g.pictures = box.pictures;
  let local: SolidShape = sh;
  if (sh.kind === 'capsule' && g.rot !== 0) local = { ...sh, hx: sh.hx * g.cos + sh.hy * g.sin, hy: -sh.hx * g.sin + sh.hy * g.cos };
  columnsOf(g, local);
  return g;
}
/** The box decideGives hands to markUnder for the column `c`: what stands there over its foot, between the solid's two sides. */
function columnBox(g: GiveWay, c: number): { x0: number; y0: number; x1: number; y1: number } {
  return { x0: Math.max(g.left + c * g.width, g.footLeft), y0: standTop(g, c), x1: Math.min(g.left + (c + 1) * g.width, g.footRight), y1: g.line[c]! };
}

/** A long solid three of its radius wide, at the first place east of `x` where its foot ends a rounding step past the edge of a column. */
function sliverSolid(x: number, y: number, r: number): { shape: SolidShape; g: GiveWay; column: number; width: number } {
  for (let i = 0; i < TRIES; i++) {
    const shape: SolidShape = { kind: 'capsule', x: x + i * TRY_STEP * r, y, hx: r / 2, hy: 0, r };
    const g = giveOf(shape, 'long')!;
    const c = g.n - 1;
    const b = columnBox(g, c);
    if (standsOver(g, c) && b.x1 - b.x0 > 0 && b.x1 - b.x0 < ROUNDING_L) return { shape, g, column: c, width: b.x1 - b.x0 };
  }
  throw new Error('no place where the foot ends a rounding step past a column\'s edge');
}

/** A danger mark of an enemy, a round tell of the radius `r` about (x, y). */
function mark(state: State, x: number, y: number, r: number): void {
  const t = state.clock.tick;
  addHazard(state, { ownerId: -1, owner: 'enemies', attack: 'a test', class: 'Hit', phase: 'tell', shape: { kind: 'circle', x, y, r }, liveAt: t + FAR_TICKS, endAt: t + 2 * FAR_TICKS, once: true, own: {} });
}
const hazardItem = (x: number, y: number, r: number): DrawItem => {
  const dev = demoScene(aspectOf(PHASE_1_WINDOWS[0]!));
  dev.state.enemies = []; dev.state.hazards = []; dev.state.field.solids = [];
  mark(dev.state, x, y, r);
  const model = new SceneModel();
  model.tick(dev.state, []);
  return copy(model.list(dev.state, 1)).find((it) => it.kind === 'hazard')!;
};

describe('the rounds a danger mark is asked under a solid\'s box', () => {
  it('names a bound and a sliver, and gives no box more rounds than the bound: sides from 1e-12 L to 1e12 L, none, and no number', () => {
    expect(Number.isInteger(MARK_ROUNDS_MOST)).toBe(true);
    expect(MARK_ROUNDS_MOST).toBeGreaterThan(0);
    expect(MARK_SLIVER_L).toBeGreaterThan(0);
    const sides: number[] = [0, -1, Number.NaN, Number.POSITIVE_INFINITY, Number.MIN_VALUE, Number.EPSILON, MARK_SLIVER_L, MARK_SLIVER_L - Number.EPSILON];
    for (let e = -12; e <= 12; e++) for (const m of [1, 2, 3, 5, 7]) sides.push(m * 10 ** e);
    let most = 0;
    for (const w of sides) for (const h of sides) {
      const n = markRoundsOf(w, h);
      expect(Number.isInteger(n), `${w} by ${h}`).toBe(true);
      expect(n, `${w} by ${h}`).toBeGreaterThanOrEqual(0);
      expect(n, `${w} by ${h}`).toBeLessThanOrEqual(MARK_ROUNDS_MOST);
      if (!(w >= MARK_SLIVER_L) || !(h >= MARK_SLIVER_L)) expect(n, `${w} by ${h}: a sliver`).toBe(0);
      else expect(n, `${w} by ${h}`).toBeGreaterThan(0);
      if (n > most) most = n;
    }
    expect(most).toBe(MARK_ROUNDS_MOST);
  }, TEST_MS);

  it('asks a mark under any box no more times than the bound, and misses no mark under a box held to it', () => {
    const g = blankGive(1);
    frameOf(g, 0, 0, 0);
    const sides: number[] = [];
    for (let e = -12; e <= 4; e++) sides.push(10 ** e, 3 * 10 ** e);
    const outset = settingNumber('mark_paint_outset_L');
    // A mark far from every box: every round of a box is asked, so the count is the box's whole count.
    const far = hazardItem(10 ** 6, 10 ** 6, 1);
    for (const w of sides) for (const h of sides) {
      asked.n = 0;
      expect(markUnder(far, g, 0, 0, w, h, outset), `${w} by ${h}`).toBe(false);
      expect(asked.n, `${w} by ${h}`).toBe(markRoundsOf(w, h));
      expect(asked.n, `${w} by ${h}`).toBeLessThanOrEqual(MARK_ROUNDS_MOST);
    }
    // A box held to the bound (far longer than MARK_ROUNDS_MOST of its width): a small mark anywhere on its middle line is found.
    const wide = 1;
    const long = 4 * MARK_ROUNDS_MOST * wide;
    expect(markRoundsOf(wide, long)).toBe(MARK_ROUNDS_MOST);
    const small = wide / 8;
    for (let i = 0; i <= 4 * MARK_ROUNDS_MOST; i++) {
      const at = (long * i) / (4 * MARK_ROUNDS_MOST);
      expect(markUnder(hazardItem(wide / 2, at, small), g, 0, 0, wide, long, outset), `upright, at ${at}`).toBe(true);
      expect(markUnder(hazardItem(at, wide / 2, small), g, 0, 0, long, wide, outset), `lying, at ${at}`).toBe(true);
    }
  }, TEST_MS);

  it('ENDS a tick where a long solid\'s foot ends one rounding step past a column\'s edge and a danger mark lies under its box', () => {
    register('solid', ANY, ANY, footWide);
    lines.push(['solid', ANY, ANY]);
    for (const window of PHASE_1_WINDOWS) {
      const dev = demoScene(aspectOf(window));
      const state = dev.state;
      const v = state.view;
      state.enemies = [];
      state.hazards = [];
      const r = settingNumber('prop_small_radius_L');
      const { shape, g, column, width } = sliverSolid(v.x, v.y + v.h / 4, r);
      // The fault's own case: the last column stands over its foot by a rounding step's width.
      expect(width, window).toBeGreaterThan(0);
      expect(width, window).toBeLessThan(ROUNDING_L);
      expect(column, window).toBe(g.n - 1);
      const solid: Solid = { id: 1, class: 'long', shape };
      expect(STANDING_SOLIDS).toContain(solid.class);
      state.field.solids = [solid];
      // A mark under the west end of the box, clear of the sliver at its east end: every round of the sliver is asked.
      mark(state, g.x0, (g.y0 + g.y1) / 2, r / 4);
      const model = new SceneModel();
      asked.n = 0;
      asked.stop = (g.n + 1) * MARK_ROUNDS_MOST;
      model.tick(state, []);
      expect(asked.n, window).toBeGreaterThan(0);
      expect(asked.n, window).toBeLessThanOrEqual((g.n + 1) * MARK_ROUNDS_MOST);
      // And the solid still gives way where the mark lies: its first column thins, its last (the sliver's) stands over it.
      for (let i = 0; i < FAR_TICKS / 100; i++) { state.clock.tick++; asked.n = 0; model.tick(state, []); }
      const item = copy(model.list(state, 1)).find((it) => it.kind === 'solid')!;
      expect(item.gives!.under[0], window).toBeLessThan(1);
      expect(item.gives!.under[g.n - 1], window).toBeGreaterThan(item.gives!.under[0]!);
    }
  }, TEST_MS);

  it('holds for every standing solid of every level of the eight lands: no column over its foot is a sliver, and none asks for more rounds than the bound, so the bound moves no paint there', () => {
    const pack = JSON.parse(readFileSync('public/assets/la1/pack.json', 'utf8')) as PackJson;
    hold(pack);
    registerSolids();
    /** How far about a level's start the test reads its solids, in L: a reach of the test's own. */
    const REACH_L = 300;
    let solids = 0, painted = 0, columns = 0, least = Number.POSITIVE_INFINITY, mostRounds = 0, widest = 0, levels = 0;
    try {
      for (const land of LANDS) for (const row of land.levels) {
        const level: LevelId = `LA${land.number}.${row.level}`;
        const f = fieldFixture({ level });
        levels++;
        for (const so of solidsNear(f.state, f.ctx, { x: 0, y: 0 }, REACH_L)) {
          if (!STANDING_SOLIDS.includes(so.class)) continue;
          solids++;
          const g = giveOf(so.shape, so.class, so.id);
          if (!g) continue;
          painted++;
          if (g.x1 - g.x0 > widest) widest = g.x1 - g.x0;
          const whole = Math.ceil(Math.max(g.x1 - g.x0, g.y1 - g.y0) / Math.min(g.x1 - g.x0, g.y1 - g.y0));
          expect(whole, `${level}, solid ${so.id}: its whole box`).toBeLessThanOrEqual(MARK_ROUNDS_MOST);
          expect(markRoundsOf(g.x1 - g.x0, g.y1 - g.y0), `${level}, solid ${so.id}: its whole box`).toBe(whole);
          if (whole > mostRounds) mostRounds = whole;
          for (let c = 0; c < g.n; c++) {
            if (!standsOver(g, c)) continue;
            const b = columnBox(g, c);
            const w = b.x1 - b.x0;
            const h = b.y1 - b.y0;
            columns++;
            if (!(w > 0)) continue;
            if (w < least) least = w;
            const rounds = Math.ceil(Math.max(w, h) / Math.min(w, h));
            if (rounds > mostRounds) mostRounds = rounds;
            if (w < MARK_SLIVER_L || rounds > MARK_ROUNDS_MOST) throw new Error(`${level}, solid ${so.id} (${so.class}), column ${c} of ${g.n}: ${w} L wide, ${h} L high, ${rounds} rounds`);
          }
        }
      }
    } finally {
      unregisterSolids();
      drop(pack);
    }
    console.log(`SWEEP: ${levels} levels, ${solids} standing solids within ${REACH_L} L of the start, ${painted} painted, ${columns} columns over their foot, least width ${least} L, most rounds ${mostRounds}, widest box ${widest} L`);
    expect(levels).toBe(LANDS.reduce((n, land) => n + land.levels.length, 0));
    expect(painted).toBeGreaterThan(0);
    expect(columns).toBeGreaterThan(0);
    expect(least).toBeGreaterThanOrEqual(MARK_SLIVER_L);
    expect(mostRounds).toBeLessThanOrEqual(MARK_ROUNDS_MOST);
  }, SWEEP_MS);
});
