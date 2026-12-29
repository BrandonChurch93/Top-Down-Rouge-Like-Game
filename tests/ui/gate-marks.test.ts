// O1372: THE EDGE MARKS OF THE RUNNER'S TWO EXIT GATES (src/ui/gate-marks.ts).
//
// The plan: game-plan/BALANCE-feel.md l.127, always on, "both Runner exit gate edge marks during a `9 L` Runner
// fight"; l.405 "Any tracked boss, Runner, Runner exit gate ... whose centre lies outside this HUD-safe
// rectangle pins its marker cleanly along that border"; game-plan/ENEMIES-bosses.md l.127 (LR83: "the Runner's
// gate marks are always on"), l.540 (two gates, at the top and the bottom of the ring). work/CAMERA.md l.41
// gives them to the app. On main 817cc4b7 no mark was drawn for a gate.
//
// Both pins show the gate. Only an open exit adds the coin.
//
// The fight is laid on the state by hand at places read from the view, with the Runner's own gates
// (src/sim/boss/runner.ts, runnerGates) and the data's own radius; the last test rides the first Runner's fight
// of the data on the real loop. No number of the game is typed.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import showcase from '../../config/showcase.json';
import type { Core } from '../../src/app/core';
import { cos, sin, TAU } from '../../src/core/math';
import { runnerGatePoints, runnerGates } from '../../src/sim/boss/runner';
import { levelId } from '../../src/sim/contract/index';
import type { BossRing, Enemy, LevelId, State } from '../../src/sim/contract/index';
import { compose } from '../../src/ui/compose';
import { bossMarker, bossMarkerForm, bossSafe, hudSafe, markerSource, pinOnBorder } from '../../src/ui/edge-marker';
import type { Side } from '../../src/ui/edge-marker';
import { GATE_MARK, GATE_MARKER, GATE_PIECE, gateMarkForm, gateMarks, gatesToMark } from '../../src/ui/gate-marks';
import { barKindOf, hudRowShare } from '../../src/ui/hud-top';
import type { LayoutElement } from '../../src/ui/layouts';
import { textScales } from '../../src/ui/window-rule';
import { nameOf, words } from '../../src/ui/words';
import { layoutFile, makeCore, WINDOW_NAMES } from '../app/helpers';

/**
 * This file's own limits for a test, in milliseconds (the lead's rule of Dec 4, 2026, 1:22 AM MT: a named number
 * of its own, at least 60,000 for a test that reads a carried file, at least 240,000 for one that rides the real
 * loop). Numbers of the tests' patience, none of the game.
 */
const READS_CARRIED_MS = 60_000;
const RIDES_LOOP_MS = 240_000;
/** The test's own patience, not a number of the game: the most steps the Runner's fight is ridden for. */
const PATIENCE_STEPS = 200_000;

const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
const HALF = 2; // the middle of a length: half of it
const PCT = 100; // per cent: a unit
const BASE = textScales()[0]! * PCT;
const NEAR = 6; // the digits a place in the window is held to: the arithmetic's, not the game's
/** The bearing of each side from the middle, as a sector's `dir` (the top of the screen is where y is least). */
const BEARING: Record<Side, number> = { right: 0, bottom: TAU / (HALF * HALF), left: TAU / HALF, top: -TAU / (HALF * HALF) };
const SIDES = Object.keys(BEARING) as Side[];
type Ring = (view: State['view'], radius: number) => BossRing | null;

/** A ride with a fight standing and a ring laid on it by hand, as the boss's module holds one (the contract's BossRing). */
function withRing(window: string, ring: Ring, body: (view: State['view'], radius: number) => { x: number; y: number } = (v) => ({ x: v.x, y: v.y })) {
  const core = makeCore(window);
  core.act('menu.title.ride');
  core.step();
  const state = core.state()!;
  const id = state.enemies.reduce((most, e) => Math.max(most, e.id), 0) + state.enemies.length;
  const radius = core.data.number('boss_arena_radius_runner_L');
  state.enemies.push({ ...(state.enemies[0] ?? {}), id, pos: body(state.view, radius), gone: false } as unknown as Enemy);
  state.boss = { fight: 0, last: false, card: '', enemyId: id, stage: 'fight', warningUntil: state.run.gateTick, ring: ring(state.view, radius), open: false, openUntil: state.run.gateTick, own: {} };
  const lay = core.layout();
  const source = markerSource(state)!;
  const form = bossMarkerForm(layoutFile(source.id, source.moment, lay.family))!;
  const composed = (elements: LayoutElement[]) => compose({ ...layoutFile('boss_bar', 'bar_runner_running', lay.family), elements }, lay, { overScene: true, words, nameOf, deviceScale: core.window().deviceScale });
  return { core, state, lay, form, composed };
}
/** The window's place of a place on the ground. */
const toWindow = (v: State['view'], lay: { widthPx: number; heightPx: number }) => ({
  x: (x: number): number => ((x - (v.x - v.w / HALF)) / v.w) * lay.widthPx,
  y: (y: number): number => ((y - (v.y - v.h / HALF)) / v.h) * lay.heightPx,
});
const arrowOf = (el: LayoutElement): LayoutElement => (el.children ?? []).find((c) => c.icon !== undefined)!;

describe('O1372: the edge marks of a ring\'s gates, on the HUD-safe border', () => {
  it('the piece is a row of the kit\'s register with a picture of its own, and the form is the boss\'s marker with it where the boss\'s mark stands', () => {
    const register = JSON.parse(readFileSync(new URL('../../public/assets/ui/kit/register.json', import.meta.url), 'utf8')) as { parts: Record<string, { file?: string } | undefined> };
    expect(register.parts[GATE_PIECE]?.file, GATE_PIECE).toBeTypeOf('string');
    const { form } = withRing(WINDOWS[0]!, () => null);
    const made = gateMarkForm(form);
    // Every part of the boss's marker, in its order and its box; the one part that is his mark asks the gate's piece.
    expect((made.children ?? []).map((c) => c.box)).toEqual((form.children ?? []).map((c) => c.box));
    const changed = (made.children ?? []).filter((c, n) => c.name !== form.children![n]!.name || c.part !== form.children![n]!.part);
    expect(changed.map((c) => ({ name: c.name, part: c.part }))).toEqual([{ name: GATE_MARK, part: GATE_PIECE }]);
    expect(made.box).toEqual(form.box);
    // The composed form is not written on.
    expect((form.children ?? []).some((c) => c.part === GATE_PIECE)).toBe(false);
  }, READS_CARRIED_MS);

  it('no fight, a fight in its warning or ended, a ring that is not locked, a ring with no gate: no mark', () => {
    const far: Ring = (v, r) => ({ x: v.x, y: v.y, r: r + v.w + v.h, locked: true, gates: runnerGates() });
    const standing = withRing(WINDOWS[0]!, far);
    expect(gateMarks(standing.form, standing.state, standing.lay).length).toBe(runnerGates().length);
    for (const stage of ['warning', 'dead'] as const) {
      const { form, state, lay } = withRing(WINDOWS[0]!, far);
      state.boss!.stage = stage;
      expect(gatesToMark(state), stage).toEqual([]);
      expect(gateMarks(form, state, lay), stage).toEqual([]);
    }
    const rings: [string, Ring][] = [
      ['no ring', () => null],
      ['not locked', (v, r) => ({ ...far(v, r)!, locked: false })],
      ['no gates', (v, r) => ({ x: v.x, y: v.y, r: r + v.w + v.h, locked: true })],
      ['an empty list of gates', (v, r) => ({ ...far(v, r)!, gates: [] })],
    ];
    for (const [why, ring] of rings) {
      const { form, state, lay } = withRing(WINDOWS[0]!, ring);
      expect(gatesToMark(state), why).toEqual([]);
      expect(gateMarks(form, state, lay), why).toEqual([]);
    }
    const none = withRing(WINDOWS[0]!, far);
    none.state.boss = null;
    expect(gateMarks(none.form, none.state, none.lay)).toEqual([]);
  }, READS_CARRIED_MS);

  for (const window of WINDOWS) {
    it(`${window}: a gate inside the rectangle has no mark; a gate beyond a side has one on the border, inside it, where the boss's marker would stand for a body there`, () => {
      // A ring wholly inside the rectangle, about its middle: neither gate is marked.
      const inside = withRing(window, (v) => {
        const safe = bossSafe(v);
        return { x: (safe.left + safe.right) / HALF, y: (safe.top + safe.bottom) / HALF, r: Math.min(safe.right - safe.left, safe.bottom - safe.top) / (HALF * HALF), locked: true, gates: runnerGates() };
      });
      expect(gatesToMark(inside.state).length).toBe(runnerGates().length);
      expect(gateMarks(inside.form, inside.state, inside.lay)).toEqual([]);
      for (const side of SIDES) {
        // The Runner's ring by the data's radius, its one gate at this bearing, the gate a radius beyond the screen's edge.
        const dir = BEARING[side];
        const at = (v: State['view']) => ({ x: v.x + (cos(dir) * v.w) / HALF, y: v.y + (sin(dir) * v.h) / HALF });
        const gate = (v: State['view'], r: number) => ({ x: at(v).x + cos(dir) * r, y: at(v).y + sin(dir) * r });
        let point = { x: 0, y: 0 };
        const { state, lay, form, composed } = withRing(window, (v, r) => ({ ...at(v), r, locked: true, gates: [{ dir, open: false }] }), (v, r) => { point = gate(v, r); return point; });
        const marks = gateMarks(form, state, lay);
        expect(marks.map((m) => m.name), side).toEqual([`${GATE_MARKER}, ${side}`]);
        const mark = marks[0]!;
        // The gate's own place, as the Runner's module says it for its two.
        expect(gatesToMark(state).map((g) => ({ x: g.x, y: g.y }))[0]!.x).toBeCloseTo(point.x, NEAR);
        expect(gatesToMark(state)[0]!.y).toBeCloseTo(point.y, NEAR);
        // The boss's marker's parts and size, the gate's piece for his mark.
        expect((mark.children ?? []).map((c) => c.name)).toEqual((gateMarkForm(form).children ?? []).map((c) => c.name));
        expect((mark.children ?? []).filter((c) => c.part === GATE_PIECE).map((c) => c.name)).toEqual([GATE_MARK]);
        expect(mark.box!.slice(HALF).sort()).toEqual(form.box!.slice(HALF).sort());
        // Where the boss's marker stands for a body at the gate's place, part for part, its arrow turned the same.
        const boss = bossMarker(form, state, lay)!;
        expect(boss, side).not.toBeNull();
        expect(mark.box, side).toEqual(boss.box);
        expect((mark.children ?? []).map((c) => c.box), side).toEqual((boss.children ?? []).map((c) => c.box));
        expect(arrowOf(mark).rotate, side).toBe(arrowOf(boss).rotate);
        // Composed with the HUD: its backing inside the HUD-safe rectangle, its outer side on the border, the piece asked of the kit.
        const done = composed([mark]);
        const box = done.items.flatMap((item) => ('rect' in item ? [item.rect] : []))[0]!;
        const v = state.view;
        const safe = bossSafe(v);
        const to = toWindow(v, lay);
        const pin = pinOnBorder(safe, point)!;
        expect(pin.side).toBe(side);
        if (side === 'left') expect(box.x).toBeCloseTo(to.x(safe.left), NEAR);
        if (side === 'right') expect(box.x + box.width).toBeCloseTo(to.x(safe.right), NEAR);
        if (side === 'top') expect(box.y).toBeCloseTo(to.y(safe.top), NEAR);
        if (side === 'bottom') expect(box.y + box.height).toBeCloseTo(to.y(safe.bottom), NEAR);
        if (side === 'left' || side === 'right') expect(box.y + box.height / HALF).toBeCloseTo(to.y(pin.y), NEAR);
        else expect(box.x + box.width / HALF).toBeCloseTo(to.x(pin.x), NEAR);
        expect(done.items.some((item) => 'piece' in item && item.piece?.part === GATE_PIECE), `${side}: the kit's piece is asked`).toBe(true);
      }
    }, READS_CARRIED_MS);

    it(`${window}: the Runner's two gates stay pinned and only the open exit gains a coin`, () => {
      const both: Ring = (v, r) => ({ x: v.x, y: v.y, r: r + v.w + v.h, locked: true, gates: runnerGates() });
      const { state, lay, form, composed } = withRing(window, both);
      const barred = gateMarks(form, state, lay);
      expect(barred.map((m) => m.name)).toEqual([`${GATE_MARKER}, top`, `${GATE_MARKER}, bottom`]);
      const coins = (mark: LayoutElement) => mark.children!.filter(c => c.part === 'icon.coin').length;
      expect(barred.map(coins)).toEqual([0, 0]);
      // The places are the Runner's own two points on the wall.
      const points = runnerGatePoints(state.boss!.ring!);
      expect(gatesToMark(state).map((g) => ({ x: g.x, y: g.y, open: g.open }))).toEqual([{ ...points.top, open: false }, { ...points.bottom, open: false }].map((p) => ({ x: expect.closeTo(p.x, NEAR), y: expect.closeTo(p.y, NEAR), open: p.open })));
      for (const open of ['top', 'bottom'] as const) {
        state.boss!.ring!.gates = runnerGates(open);
        expect(gatesToMark(state).map((g) => g.open), open).toEqual(runnerGates(open).map((g) => g.open));
        const marks = gateMarks(form, state, lay);
        const exit = open === 'top' ? 0 : 1;
        expect(marks.map(coins)).toEqual(open === 'top' ? [1, 0] : [0, 1]);
        expect(marks[1 - exit]).toEqual(barred[1 - exit]);
        expect(marks[exit]!.box).toEqual(barred[exit]!.box);
        expect(marks[exit]!.children!.filter(c => c.part !== 'icon.coin')).toEqual(barred[exit]!.children);
      }
      // The top border: the view's own strip (the boss's block) with no share given, the row's with the row's share.
      const v = state.view;
      const to = toWindow(v, lay);
      const topOf = (marks: LayoutElement[]): number => composed([marks[0]!]).items.flatMap((item) => ('rect' in item ? [item.rect] : []))[0]!.y;
      expect(topOf(barred)).toBeCloseTo(to.y(bossSafe(v).top), NEAR);
      const row = hudRowShare(lay, BASE);
      const rowL = row * v.base.h;
      expect(v.base.hudTop).toBeGreaterThan(rowL);
      expect(topOf(gateMarks(form, state, lay, row))).toBeCloseTo(to.y(hudSafe(v, rowL).top), NEAR);
    }, READS_CARRIED_MS);
  }

  /** The first Runner's fight of the data's levels, in the data's order. */
  function firstRunner(core: Core): { level: LevelId; at: number } {
    for (const land of core.data.tables.levels) for (const row of land.levels) {
      const level = levelId({ land: land.number, level: row.level });
      const at = core.data.level(level).fights.findIndex((fight) => barKindOf(fight) === 'runner');
      if (at >= 0) return { level, at };
    }
    throw new Error('No level of the data holds a Runner\'s fight.');
  }

  for (const window of WINDOWS) {
    it(`${window}: the first Runner's fight of the data ridden on the real loop: from the lock to its end each gate whose place lies outside the rectangle has its mark, and no other`, () => {
      const core = makeCore(window);
      const { level, at } = firstRunner(core);
      core.rideAt(level, true);
      core.state()!.due.bossWarning = at;
      const lay = core.layout();
      let form: LayoutElement | null = null;
      const seen = { ticks: 0, marked: 0, top: 0, bottom: 0, open: 0 };
      for (let n = 0; n < PATIENCE_STEPS; n++) {
        if (!core.step()) break;
        const state = core.state()!;
        if (state.boss === null && state.fightsDone.includes(at)) break;
        const source = markerSource(state);
        if (source === null) continue;
        form ??= bossMarkerForm(layoutFile(source.id, source.moment, lay.family))!;
        const ring = state.boss!.ring;
        const marks = gateMarks(form, state, lay);
        if (ring === null || !ring.locked) { expect(marks, `tick ${state.clock.tick}: no ring locked`).toEqual([]); continue; }
        // The Runner's ring is the data's, its gates the Runner's two.
        expect(ring.r).toBe(core.data.number('boss_arena_radius_runner_L'));
        expect(ring.gates?.map((g) => g.dir), `tick ${state.clock.tick}`).toEqual(runnerGates().map((g) => g.dir));
        const safe = bossSafe(state.view);
        const points = runnerGatePoints(ring);
        const pins = [pinOnBorder(safe, points.top), pinOnBorder(safe, points.bottom)];
        expect(marks.map((m) => m.name), `tick ${state.clock.tick}`).toEqual(pins.flatMap((pin) => (pin === null ? [] : [`${GATE_MARKER}, ${pin.side}`])));
        seen.ticks += 1;
        if (marks.length > 0) seen.marked += 1;
        if (pins[0] !== null) seen.top += 1;
        if (pins[1] !== null) seen.bottom += 1;
        if (ring.gates!.some((g) => g.open)) seen.open += 1;
      }
      // The fight was ridden with its ring locked, to the gate's unbarring and past it.
      expect(core.state()!.fightsDone, 'the fight ended').toContain(at);
      expect(seen.ticks).toBeGreaterThan(0);
      expect(seen.open).toBeGreaterThan(0);
      console.log(`[gate-marks ride] ${window} ${level} fight ${at}: ${JSON.stringify(seen)}`);
    }, RIDES_LOOP_MS);
  }
});
