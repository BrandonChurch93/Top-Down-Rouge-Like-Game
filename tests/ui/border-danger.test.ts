// THE DANGER MARKS OF THE HUD-SAFE BORDER AS THE APP LAYS THEM (rows O877 and O1372; src/ui/border-danger.ts).
//
// The plan: game-plan/BALANCE-feel.md l.105 ("every off-screen attack MUST paint an always-on HUD-safe
// attack-entry chevron"), l.127 ("where any off-screen telegraphed lane enters the screen"; "both Runner exit
// gate edge marks during a `9 L` Runner fight"), l.405 (the HUD-safe rectangle).
//
// The two readers are the lent hand's (floor reader 6: src/ui/lane-entry.ts, held by
// tests/ui/boss-lane-chevron.test.ts and tests/app/lane-chevron-ride.test.ts; src/ui/gate-marks.ts, held by
// tests/ui/gate-marks.test.ts). THIS file holds the two CALLS, which are the app's:
//   1. `entryChevrons` (src/ui/edge-marker.ts) lays a boss's lane's chevron by the lane's card (bossLaneEntry),
//      so a lane whose rectangle begins off the screen by less than its half width has its chevron;
//   2. `dangerOnBorder` is what the app lays of danger at the border (src/app/game.ts calls it and nothing
//      else for them): the attack-entry chevrons, the gates' marks, and the boss's marker on top.
// Every place is read from the view and every measure from the data: no number of the game is typed.
import { describe, expect, it } from 'vitest';
import showcase from '../../config/showcase.json';
import { cos, sin, TAU } from '../../src/core/math';
import { laneBox, laneTold } from '../../src/sim/boss/lane';
import type { Lane } from '../../src/sim/boss/lane';
import { runnerGates } from '../../src/sim/boss/runner';
import { addHazard } from '../../src/sim/contract/index';
import type { Enemy, State } from '../../src/sim/contract/index';
import { stampedeLaneWidthL } from '../../src/sim/director/index';
import { dangerOnBorder } from '../../src/ui/border-danger';
import { bossMarker, bossMarkerForm, CHEVRON, entryChevrons, markerSource } from '../../src/ui/edge-marker';
import { GATE_MARKER, gateMarks } from '../../src/ui/gate-marks';
import { proseNumber } from '../../src/data/index';
import { hudRowShare } from '../../src/ui/hud-top';
import { bossLaneChevrons } from '../../src/ui/lane-entry';
import { textScales } from '../../src/ui/window-rule';
import { layoutFile, makeCore, WINDOW_NAMES } from '../app/helpers';

/**
 * This file's own limit for a test, in milliseconds (the lead's rule of Dec 4, 2026, 1:22 AM MT: a named number
 * of its own, at least 60,000 where it reads a carried file). Each test reads the composed marker's file from
 * the disk and rides no loop. A number of the tests' patience, none of the game.
 */
const READS_CARRIED_MS = 60_000;

const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
const HALF = 2; // the middle of a length: half of it
const PCT = 100; // per cent: a unit
const BASE = textScales()[0]! * PCT;
const QUARTERS = 4; // the four ways of the screen's sides: a count of ways, not a value of the game

/**
 * A ride's first step in a window with a fight standing, as the boss's module holds one: the boss's body one
 * screen to the right of the view (out of sight, so his marker stands), a locked ring with the Runner's own two
 * gates, both beyond the screen. The form is the composed boss's marker.
 */
function fight(window: string) {
  const core = makeCore(window);
  core.act('menu.title.ride');
  core.step();
  const state = core.state()!;
  const v = state.view;
  const id = state.enemies.reduce((most, e) => Math.max(most, e.id), 0) + state.enemies.length;
  const radius = core.data.number('boss_arena_radius_runner_L');
  state.enemies.push({ ...(state.enemies[0] ?? {}), id, pos: { x: v.x + v.w, y: v.y }, gone: false } as unknown as Enemy);
  state.boss = { fight: 0, last: false, card: '', enemyId: id, stage: 'fight', warningUntil: state.run.gateTick, ring: { x: v.x, y: v.y, r: radius + v.w + v.h, locked: true, gates: runnerGates() }, open: false, openUntil: state.run.gateTick, own: {} };
  const lay = core.layout();
  const source = markerSource(state)!;
  const form = bossMarkerForm(layoutFile(source.id, source.moment, lay.family))!;
  return { core, state, lay, form };
}

/** A boss's lane toward a quarter of the screen, laid as the boss's module lays one: its card's rectangle begins off the screen by half its half width, what is told begins on it. */
function laneFrom(core: ReturnType<typeof makeCore>, state: State, quarter: number): void {
  const v = state.view;
  const dir = (TAU * quarter) / QUARTERS;
  const ux = cos(dir);
  const uy = sin(dir);
  const reach = (Math.abs(ux) * v.w + Math.abs(uy) * v.h) / HALF;
  const r = stampedeLaneWidthL() / HALF;
  const lane: Lane = { x0: v.x - ux * (reach + r / HALF), y0: v.y - uy * (reach + r / HALF), x1: v.x, y1: v.y, r };
  const at = state.clock.tick + core.data.stepHz;
  addHazard(state, { ownerId: 0, owner: 'boss', class: 'Graze', phase: 'tell', liveAt: at, endAt: at, once: false, raw: 0, attack: 'A lane', own: {}, shape: laneTold(lane), mark: { kind: 'lane', shape: laneBox(lane), from: state.clock.tick } });
}

describe('the danger marks of the border as the app lays them', () => {
  for (const window of WINDOWS) {
    it(`${window}: entryChevrons lays a boss's lane's chevron by the lane's card: the one chevron the lane's own reader lays, from each of the four ways`, () => {
      for (let quarter = 0; quarter < QUARTERS; quarter += 1) {
        const made = fight(window);
        laneFrom(made.core, made.state, quarter);
        const own = bossLaneChevrons(made.form, made.state, made.lay);
        expect(own.length, `way ${quarter}`).toBe([made.state.hazards.at(-1)].length);
        expect(own[0]!.name.startsWith(CHEVRON), `way ${quarter}`).toBe(true);
        expect(entryChevrons(made.form, made.state, made.lay), `way ${quarter}`).toEqual(own);
        const row = hudRowShare(made.lay, BASE);
        expect(entryChevrons(made.form, made.state, made.lay, row), `way ${quarter}, the row's border`).toEqual(bossLaneChevrons(made.form, made.state, made.lay, row));
      }
    }, READS_CARRIED_MS);

    it(`${window}: what the app lays of danger at the border: the chevrons, then the gates' marks, then the boss's marker on top; by the row's border where no boss's block stands, and no boss's marker there`, () => {
      const made = fight(window);
      laneFrom(made.core, made.state, 0);
      const { form, state, lay } = made;
      const row = hudRowShare(lay, BASE);
      const marker = bossMarker(form, state, lay);
      expect(marker, 'the boss stands out of sight: his marker stands').not.toBeNull();
      const gates = gateMarks(form, state, lay);
      expect(gates.map((g) => g.name)).toEqual([`${GATE_MARKER}, top`, `${GATE_MARKER}, bottom`]);
      const chevrons = entryChevrons(form, state, lay);
      expect(chevrons.length).toBeGreaterThan(0);
      // Under the boss's block: the view's own strip.
      expect(dangerOnBorder(form, state, lay, true, row)).toEqual([...chevrons, ...gates, marker]);
      // In the field's row: the row's border, and the boss's marker is not laid (it stands under his block alone).
      expect(dangerOnBorder(form, state, lay, false, row)).toEqual([...entryChevrons(form, state, lay, row), ...gateMarks(form, state, lay, row)]);
      // No fight: nothing of a gate, nothing of a boss.
      state.boss = null;
      state.hazards.length = 0;
      expect(dangerOnBorder(form, state, lay, true, row)).toEqual([]);
    }, READS_CARRIED_MS);

    it(`${window}: a gate's mark that would lie over the boss's marker stands beside it on the same border, the plan's inset between the two; the boss's marker stays where it was`, () => {
      // The Runner out past the top gate, as he rides for it (tests/app/gate-marks-meet.test.ts, the ridden finding):
      // his marker and the top gate's mark are pinned toward one point of the top border.
      const made = fight(window);
      const { form, state, lay } = made;
      const v = state.view;
      state.enemies.find((e) => e.id === state.boss!.enemyId)!.pos = { x: v.x, y: v.y - v.h };
      const row = hudRowShare(lay, BASE);
      const marker = bossMarker(form, state, lay)!;
      const alone = gateMarks(form, state, lay);
      const top = `${GATE_MARKER}, top`;
      type Box = [number, number, number, number];
      const shares = (a: Box, b: Box): boolean => a[0] < b[0] + b[2] && b[0] < a[0] + a[2] && a[1] < b[1] + b[3] && b[1] < a[1] + a[3];
      // As each reader lays its own, the two lie on each other: the fault.
      expect(shares(alone.find((g) => g.name === top)!.box as Box, marker.box as Box), 'laid each alone, the two share ground').toBe(true);
      const laid = dangerOnBorder(form, state, lay, true, row);
      expect(laid.map((el) => el.name)).toEqual([...alone.map((g) => g.name), marker.name]);
      // The boss's marker is the one that holds its place.
      expect(laid.at(-1)).toEqual(marker);
      const gate = laid.find((el) => el.name === top)!;
      const g = gate.box as Box;
      const m = marker.box as Box;
      expect(shares(g, m), 'laid together, the two share no ground').toBe(false);
      // Still on the top border (it moved along it and not off it), with the room the plan keeps by a marker.
      expect(g[1]).toBe((alone.find((el) => el.name === top)!.box as Box)[1]);
      const room = ((proseNumber('edge_marker_inset_below_top_hud_L') / v.h) * lay.heightPx) / lay.pxPerUnit;
      expect(Math.min(Math.abs(g[0] - (m[0] + m[2])), Math.abs(m[0] - (g[0] + g[2])))).toBeCloseTo(room);
      // Every other part of the mark is as its own reader laid it; the far gate's mark is not moved.
      expect({ ...gate, box: null }).toEqual({ ...alone.find((el) => el.name === top)!, box: null });
      expect(laid.find((el) => el.name === `${GATE_MARKER}, bottom`)).toEqual(alone.find((el) => el.name === `${GATE_MARKER}, bottom`));
    }, READS_CARRIED_MS);
  }
});
