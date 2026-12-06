// The Rune Stones' box and the window (src/sim/weapons/rune_stones.ts, `fly`, its last lines).
//
// THE PLAN (game-plan/BALANCE-weapons.md l.703, l.714): "a fixed 10.0 x 10.0 L box centred on the knight",
// whose edges turn a stone while it flies. FOUND by the effects painter (the lead's mail of Dec 6, 2026,
// 2:51 AM MT): on the upright phone at the closer view the window is narrower than that box, so a stone turned
// at an edge the player never saw. THE LEAD'S RULING (that mail, and his word of 2:54 AM MT on the helper's
// pick): "the box stays the plan's, centred on the knight, and each of its four edges is the NEARER TO HIM of
// the box's edge and the window's edge at that step (state.view.x, y, w, h, the window whole, the top strip
// not read)". Where the window holds the whole box nothing changes.
//
// RED FIRST, on the src that knew the plan's box alone: there a stone flew past the window's edge on the
// upright phone at a closer view, standing, with the camera off the knight, and in the real loop, riding and
// at a map's edge. THE KEEP (the last describe): on a window that holds the whole box every stone goes step
// for step as the plan's box alone sends it.
//
// THE WINDOWS are the judged ones, read from the judged rides the repo carries (judged/*.json, the start's
// view); THE CLOSER VIEWS are the rows of the data's list under the window itself (helper.ts, closerViews),
// and every case of the upright phone is laid at each of them. This file IS about the view: its beds give
// their own, by name, and none reads the data's start value. No number of the game is typed here.
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { levels, settingNumber } from '../../../src/data/index';
import { STEER_GRID, levelId } from '../../../src/sim/contract/index';
import type { InputBody, LevelId, ReplayFile, State, Vec, ViewSize } from '../../../src/sim/contract/index';
import { start } from '../integration/bed';
import { BED_VIEW, ROOT, checkRows, closerViews, ridden, rowSetting, run, weaponFixture } from './helper';
import type { CheckRow } from './helper';
import { LOOP_MS, levelTicks, made, step } from './made_loop';
import type { Made } from './made_loop';

// THE TIME LIMIT of every test of this file, in ms: a named number of its own, the real loop's bed's.
vi.setConfig({ testTimeout: LOOP_MS });

const ID = 'rune_stones';
const rows = checkRows(ID);
/** The rows the real loop rides: the first and the evolved (the most stones). */
const loopRows = [rows[0]!, rows.at(-1)!];
const box = settingNumber('w_runestones_box_L');
const half = box / 2;
const cooldown = (r: CheckRow) => rowSetting('w_runestones_cooldown_s', r);

/** A judged window by its name: the view of the start of its first judged ride. */
function windowOf(name: string): ViewSize {
  const tail = `-${name}.json`;
  const file = readdirSync(join(ROOT, 'judged')).filter((f) => f.endsWith(tail)).sort()[0];
  if (file === undefined) throw new Error(`no judged ride of the window ${name}`);
  return (JSON.parse(readFileSync(join(ROOT, 'judged', file), 'utf8')) as ReplayFile).start.view;
}
const PHONE = windowOf('phone-upright');
const WIDE = windowOf('wide');
/** The closer views a ride may start at (the data's list under the window itself): every case of the upright phone is laid at each. */
const VIEWS = closerViews();
/** The most the camera leads the knight at a view (src/sim/rider/index.ts: camera_lead_max_L times the field's value). */
const lead = (zoom: number): number => settingNumber('camera_lead_max_L') * zoom;

/** The casts a bed is watched for: this file's own count, no number of the game. */
const CASTS = 4;

interface Stone { x: number; y: number; dx: number; dy: number; step: number; back: number; n: number }
const flying = (own: Record<string, unknown>): Stone[] => ((own['stones'] ?? []) as Stone[]).filter((s) => s.back < 0);

/** How far a stone's middle is past the window's edge, in L: none at or under 0. The edges are laid as the rule lays them (the middle and half a side). */
const past = (v: State['view'], s: Vec): number => Math.max(v.x - v.w / 2 - s.x, s.x - (v.x + v.w / 2), v.y - v.h / 2 - s.y, s.y - (v.y + v.h / 2));

/** What a bed saw of its stones over its ticks. */
interface Seen {
  /** The ticks a stone flew on. */
  flights: number;
  /** The farthest any stone's middle was past the window's edge (never over 0: the rule). */
  past: number;
  /** The farthest a stone's middle was from the knight on each axis' two sides. */
  right: number; left: number; down: number; up: number;
  /** The longest step of a stone. */
  step: number;
}
const nothing = (): Seen => ({ flights: 0, past: -Infinity, right: 0, left: 0, down: 0, up: 0, step: 0 });
function look(seen: Seen, state: State, own: Record<string, unknown>): void {
  const v = state.view;
  const at = state.rider.pos;
  for (const s of flying(own)) {
    seen.flights += 1;
    seen.past = Math.max(seen.past, past(v, s));
    seen.right = Math.max(seen.right, s.x - at.x);
    seen.left = Math.max(seen.left, at.x - s.x);
    seen.down = Math.max(seen.down, s.y - at.y);
    seen.up = Math.max(seen.up, at.y - s.y);
    seen.step = Math.max(seen.step, s.step);
  }
}

/** The four edges of the rule, each as its way from the knight: the nearer to him of the plan's box's edge and the window's. */
interface Edges { right: number; left: number; down: number; up: number }
function edgesOf(state: State): Edges {
  const v = state.view;
  const at = state.rider.pos;
  return {
    right: Math.min(half, v.x + v.w / 2 - at.x), left: Math.min(half, at.x - (v.x - v.w / 2)),
    down: Math.min(half, v.y + v.h / 2 - at.y), up: Math.min(half, at.y - (v.y - v.h / 2)),
  };
}

/** The stones came to an edge and turned at it: the farthest of them stood within one step of the edge, and none past it. */
function turnedAt(far: number, edge: number, step: number): void {
  expect(far).toBeLessThanOrEqual(edge);
  expect(far).toBeGreaterThan(edge - step);
}

/**
 * The upright phone at a closer view, the weapons' fixture: the knight stands, having last ridden along `way`;
 * the window's middle is laid `off` to his right (the fixture rides no camera: the test's hand lays it).
 */
function standing(r: CheckRow, zoom: number, way: Vec, off: number): { seen: Seen; edges: Edges; view: State['view'] } {
  const fx = weaponFixture(ID, r.rank, r.form, { start: { view: PHONE, fieldZoomStart: zoom } });
  ridden(fx, way.x, way.y);
  fx.state.view.x = fx.state.rider.pos.x + off;
  fx.state.view.y = fx.state.rider.pos.y;
  const seen = nothing();
  const ticks = fx.ctx.ticks(cooldown(r)) * CASTS;
  for (let i = 0; i < ticks; i++) {
    run(fx, 1);
    look(seen, fx.state, fx.slot.own);
  }
  return { seen, edges: edgesOf(fx.state), view: fx.state.view };
}

const RIGHT: Vec = { x: 1, y: 0 };
const LEFT: Vec = { x: -1, y: 0 };
const DOWN: Vec = { x: 0, y: 1 };

describe('the beds of this file', () => {
  it('the data lists a closer view, and at the least of them the upright phone is narrower than the plan\'s box and higher than it', () => {
    expect(VIEWS.length).toBeGreaterThan(0);
    const { view } = weaponFixture(ID, rows[0]!.rank, rows[0]!.form, { start: { view: PHONE, fieldZoomStart: Math.min(...VIEWS) } }).state;
    expect(view.w).toBeLessThan(box);
    expect(view.h).toBeGreaterThan(box);
  });

  it('at every closer view the camera\'s lead lays an edge of the upright phone nearer to the knight than the plan\'s box\'s', () => {
    for (const zoom of VIEWS) {
      const { view } = weaponFixture(ID, rows[0]!.rank, rows[0]!.form, { start: { view: PHONE, fieldZoomStart: zoom } }).state;
      expect(lead(zoom)).toBeGreaterThan(0);
      expect(view.w / 2 - lead(zoom)).toBeLessThan(half);
    }
  });
});

for (const zoom of VIEWS) {
  describe(`the Rune Stones on the upright phone at the view of ${zoom}, the knight standing in the window's middle`, () => {
    for (const r of rows) {
      it(`${r.label}: thrown across the window, no stone's middle passes the window's edge, and the stones turn at the nearer of the window's edge and the plan's`, () => {
        const { seen, edges } = standing(r, zoom, RIGHT, 0);
        expect(seen.flights).toBeGreaterThan(0);
        expect(seen.past).toBeLessThanOrEqual(0);
        turnedAt(seen.right, edges.right, seen.step);
        turnedAt(seen.left, edges.left, seen.step);
      });

      it(`${r.label}: thrown along the high window, the stones turn at the plan's box of ${box} L, as before, and none passes the window's sides`, () => {
        const { seen, edges } = standing(r, zoom, DOWN, 0);
        expect(seen.flights).toBeGreaterThan(0);
        expect(seen.past).toBeLessThanOrEqual(0);
        // The window is the higher: the edges down and up are the plan's.
        expect(edges.down).toBe(half);
        expect(edges.up).toBe(half);
        turnedAt(seen.down, half, seen.step);
        turnedAt(seen.up, half, seen.step);
      });
    }
  });

  describe(`the Rune Stones on the upright phone at the view of ${zoom}, the window laid off the knight by the camera's lead`, () => {
    for (const r of rows) {
      it(`${r.label}: thrown the way the camera leads, the stones turn behind him at the window's edge and ahead of him at the nearer edge, and none passes the window`, () => {
        const { seen, edges } = standing(r, zoom, RIGHT, lead(zoom));
        expect(seen.flights).toBeGreaterThan(0);
        expect(seen.past).toBeLessThanOrEqual(0);
        // Behind him the window's edge is the nearer: the bed's own word.
        expect(edges.left).toBeLessThan(half);
        turnedAt(seen.left, edges.left, seen.step);
        turnedAt(seen.right, edges.right, seen.step);
      });

      it(`${r.label}: thrown against the camera's lead, the stones turn at the window's edge ahead of his throw, and none passes the window`, () => {
        const { seen, edges } = standing(r, zoom, LEFT, lead(zoom));
        expect(seen.flights).toBeGreaterThan(0);
        expect(seen.past).toBeLessThanOrEqual(0);
        expect(edges.left).toBeLessThan(half);
        turnedAt(seen.left, edges.left, seen.step);
      });
    }
  });
}

/** A leg of a ride in the real loop: the steering, on the contract's grid. */
const steer = (x: number, y: number): InputBody[] => [{ type: 'steer', x: x * STEER_GRID, y: y * STEER_GRID }];
/** The legs of the ride: right, down, left, up, each as long as a cast. */
const LEGS: Vec[] = [{ x: 1, y: 0 }, { x: 0, y: 1 }, { x: -1, y: 0 }, { x: 0, y: -1 }];

/** The real loop on a level with the Rune Stones alone, on a window at a view. */
const loop = (r: CheckRow, view: ViewSize, zoom: number, level: LevelId = start.level): Made => made(level, { id: ID, rank: r.rank, form: r.form }, { view, fieldZoomStart: zoom });

/** The first level of the data, in the lands' order, whose map has a wall to the right: the field's own word (state.field.bounds), read on a run of it. */
function walled(): LevelId {
  for (const land of levels) {
    for (const row of land.levels) {
      const id = levelId({ land: land.number, level: row.level });
      if (typeof made(id, null, { view: PHONE }).sim.state.field.bounds?.x1 === 'number') return id;
    }
  }
  throw new Error('no level of the data has a wall to the right');
}

for (const zoom of VIEWS) {
  describe(`the Rune Stones in the real loop on the upright phone at the view of ${zoom} (the real rider, his camera)`, () => {
    for (const r of loopRows) {
      it(`${r.label}: he rides right, down, left and up, the camera leading him: no stone's middle passes the window's edge on any step`, () => {
        const m = loop(r, PHONE, zoom);
        const { state, ctx } = m.sim;
        const seen = nothing();
        let off = 0;
        let cut = 0;
        const leg = ctx.ticks(cooldown(r));
        for (let cast = 0; cast < CASTS; cast++) {
          for (const way of LEGS) {
            for (let i = 0; i < leg; i++) {
              step(m, i === 0 ? steer(way.x, way.y) : []);
              look(seen, state, m.slot!.own);
              off = Math.max(off, Math.abs(state.rider.pos.x - state.view.x));
              const edges = edgesOf(state);
              if (Math.min(edges.right, edges.left) < half) cut += 1;
            }
          }
        }
        expect(seen.flights).toBeGreaterThan(0);
        // The case is the one named: the camera was off him across the window, and the window's edge was the nearer on steps of the ride.
        expect(off).toBeGreaterThan(0);
        expect(cut).toBeGreaterThan(0);
        expect(seen.past).toBeLessThanOrEqual(0);
      });

      it(`${r.label}: he rides right to the map's wall and on against it, the camera stopped at the map's edge: no stone's middle passes the window's edge`, () => {
        const level = walled();
        const m = loop(r, PHONE, zoom, level);
        const { state, ctx } = m.sim;
        const wall = state.field.bounds!.x1!;
        // To the wall: the bound of the wait is the level's own length in ticks (made_loop.ts, levelTicks).
        const most = levelTicks(level);
        const still = ctx.ticks(cooldown(r));
        let stood = 0;
        let turns = 0;
        step(m, steer(1, 0));
        while (stood < still) {
          if (turns >= most) throw new Error(`the knight did not come to stand at the wall in the ${most} ticks of the level ${level}`);
          turns += 1;
          const before = { x: state.rider.pos.x, v: state.view.x };
          step(m);
          stood = state.rider.pos.x === before.x && state.view.x === before.v ? stood + 1 : 0;
        }
        // The bed is the one named: he stands at the wall, the window shows past it, and the window's edge at
        // the wall is nearer to him than the plan's box's while its other edge is farther.
        const v = state.view;
        const edges = edgesOf(state);
        expect(v.x + v.w / 2).toBeGreaterThan(wall);
        expect(edges.right).toBeLessThan(half);
        expect(edges.left).toBe(half);
        const seen = nothing();
        for (let i = 0; i < still * CASTS; i++) {
          step(m);
          look(seen, state, m.slot!.own);
        }
        expect(seen.flights).toBeGreaterThan(0);
        expect(seen.past).toBeLessThanOrEqual(0);
        // Away from the wall the stones turn at the plan's box, as before.
        turnedAt(seen.left, half, seen.step);
      });
    }
  });
}

/** One axis of the plan's box alone, round `centre` (the rule before the window was read): a stone past an edge and flying outward turns back, set as far inside as it had gone out. */
function plain(place: number, way: number, centre: number): { place: number; way: number } {
  const lo = centre - half;
  const hi = centre + half;
  if (place > hi && way > 0) return { place: Math.max(lo, hi + hi - place), way: -way };
  if (place < lo && way < 0) return { place: Math.min(hi, lo + lo - place), way: -way };
  return { place, way };
}

describe('the Rune Stones in the real loop on the wide window at the view of 1: the window holds the whole box', () => {
  for (const r of loopRows) {
    it(`${r.label}: he rides right, down, left and up: every stone goes step for step as the plan's box alone sends it`, () => {
      const m = loop(r, WIDE, BED_VIEW);
      const { state, ctx } = m.sim;
      const leg = ctx.ticks(cooldown(r));
      let before = new Map<number, Stone>();
      let judged = 0;
      let turned = 0;
      let steps = 0;
      let held = 0;
      for (let cast = 0; cast < CASTS; cast++) {
        for (const way of LEGS) {
          for (let i = 0; i < leg; i++) {
            step(m, i === 0 ? steer(way.x, way.y) : []);
            const v = state.view;
            const at = state.rider.pos;
            // The case named: a step on which the window holds the plan's box whole. A step on which it does
            // not (the camera far off him) is the window's and is not judged here.
            const holds = v.x - v.w / 2 <= at.x - half && v.x + v.w / 2 >= at.x + half && v.y - v.h / 2 <= at.y - half && v.y + v.h / 2 >= at.y + half;
            steps += 1;
            if (holds) held += 1;
            const now = flying(m.slot!.own);
            for (const s of now) {
              const was = before.get(s.n);
              if (was === undefined || !holds) continue;
              const x = plain(was.x + was.dx * was.step, was.dx, at.x);
              const y = plain(was.y + was.dy * was.step, was.dy, at.y);
              expect({ x: s.x, y: s.y, dx: s.dx, dy: s.dy }).toEqual({ x: x.place, y: y.place, dx: x.way, dy: y.way });
              judged += 1;
              if (x.way !== was.dx || y.way !== was.dy) turned += 1;
            }
            before = new Map(now.map((s) => [s.n, { ...s }]));
          }
        }
      }
      expect(judged).toBeGreaterThan(0);
      // The window held the box on the most of the ride's steps: the case is the ride's, not a step of it.
      expect(held + held).toBeGreaterThan(steps);
      // Stones turned at the plan's box in the ride: the keep holds the turn, not a free flight alone.
      expect(turned).toBeGreaterThan(0);
    });
  }
});
