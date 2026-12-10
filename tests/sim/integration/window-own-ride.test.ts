// Each window rides its own ride (the mapper's row O1449, ruled to the contract by the lead, Dec 5, 2026,
// 6:33 AM MT: "the rules' bodies stand elsewhere in the upright phone's ride than in the wide window's at
// the same tick ... it may be no fault"). It is the plan's own rule and no fault: the window is a part of
// the ride (RunStart.view is in the start, which is hashed), and the rules lay things by the view
// (game-plan/BALANCE.md l.340, "Nothing spawns inside the screen"; l.1313, D13, "Ring 0.75 L past the
// edge"; l.1314, D14, "Removed past 4.00 L outside the screen"). Held here on the real modules: two windows
// of the plan's table with one seed and the same inputs lay their first bodies at other places; and what
// WOULD be a fault is held beside it: one window and one seed are one ride, made twice the same.
// No number of the game is typed: the windows are the rows of the plan's table (BALANCE-feel.md l.55), the
// cap is the level's own length.
import { describe, expect, it } from 'vitest';
import { planTable } from '../../../src/data/index';
import { ZOOM_NONE, buildModules, createSim, hashState, ticksOf, viewOf } from '../../../src/sim/index';
import type { RunStart, Vec } from '../../../src/sim/index';
import { BED_SEEDS, data, level, start } from './bed';
import { rideLimit } from './limits';

rideLimit();

const PER_CENT = 100;
const table = planTable('BALANCE-feel').tables.find((t) => t.header.includes('Top HUD share'))!;
/** Every window of the plan's table: its name, its sides' ratio and the share of its top HUD strip. */
const WINDOWS = table.rows.map((row) => {
  const size = /`(\d+)x(\d+)`/.exec(row[0]!)!;
  return {
    name: row[0]!.slice(0, row[0]!.indexOf('(')).trim(),
    aspect: Number(size[1]) / Number(size[2]),
    share: parseFloat(row[table.header.indexOf('Top HUD share')]!) / PER_CENT,
  };
});
const CAP = ticksOf(level.lengthS);
const SEED = BED_SEEDS[0];

/** `shown` is the rectangle on the glass (state.view) as it stood after the last tick ridden: the window's sides times the zoom. */
interface Ride { view: RunStart['view']; firstTick: number; hashes: string[]; places: Vec[][]; shown: { x: number; y: number; w: number; h: number } }

/** Ride a window with no input until `until` ticks, or until the first body stands where `until` is not given. */
function ride(w: (typeof WINDOWS)[number], until?: number): Ride {
  const view = viewOf(w.aspect, data, w.share);
  const sim = createSim({ ...start, view }, SEED, 'computer', buildModules());
  const out: Ride = { view, firstTick: -1, hashes: [], places: [], shown: { x: sim.state.view.x, y: sim.state.view.y, w: sim.state.view.w, h: sim.state.view.h } };
  const end = until ?? CAP;
  while (sim.state.clock.tick < end && sim.state.run.end === null) {
    sim.step([]);
    out.hashes.push(hashState(sim.state));
    out.places.push(sim.state.enemies.map((e) => ({ x: e.pos.x, y: e.pos.y })));
    out.shown = { x: sim.state.view.x, y: sim.state.view.y, w: sim.state.view.w, h: sim.state.view.h };
    if (out.firstTick < 0 && sim.state.enemies.length > 0) {
      out.firstTick = sim.state.clock.tick;
      if (until === undefined) break;
    }
  }
  return out;
}

describe('each window rides its own ride (O1449): the plan\'s rule, not a fault', () => {
  const first = WINDOWS.map((w) => ride(w));
  /** A tick by which every window has laid its first body. */
  const all = first.reduce((most, r) => Math.max(most, r.firstTick), 0);
  const rides = WINDOWS.map((w) => ride(w, all));

  it('the table holds more than one window, each of another shape, and each lays a body before the level ends', () => {
    expect(WINDOWS.length).toBeGreaterThan(1);
    expect(new Set(WINDOWS.map((w) => w.aspect)).size).toBe(WINDOWS.length);
    for (const [i, r] of first.entries()) expect([WINDOWS[i]!.name, r.firstTick > 0 && r.firstTick <= CAP]).toEqual([WINDOWS[i]!.name, true]);
  });

  it('one window and one seed are one ride: made twice, every tick hashes the same and every body stands at the same place', () => {
    for (const [i, w] of WINDOWS.entries()) {
      const again = ride(w, all);
      expect([w.name, again.hashes]).toEqual([w.name, rides[i]!.hashes]);
      expect([w.name, again.places]).toEqual([w.name, rides[i]!.places]);
    }
  });

  it('two windows are two rides: with one seed and the same inputs the bodies stand elsewhere, as the plan lays them by the view', () => {
    for (const [i, a] of rides.entries()) {
      for (const [j, b] of rides.entries()) {
        if (j <= i) continue;
        const pair = `${WINDOWS[i]!.name} and ${WINDOWS[j]!.name}`;
        expect([pair, a.view.w === b.view.w && a.view.h === b.view.h]).toEqual([pair, false]);
        expect([pair, JSON.stringify(a.places.at(-1)) === JSON.stringify(b.places.at(-1))]).toEqual([pair, false]);
        expect([pair, a.hashes.at(-1) === b.hashes.at(-1)]).toEqual([pair, false]);
      }
    }
  });

  // The screen is the rectangle shown (state.view): the window's sides times the zoom that stands, round the
  // view's own middle. At a view of 1 it is the window itself; at a closer start value of the field (the
  // data's `field_zoom_start`, or the row a player chose) it is smaller, and a body laid just past its edge
  // stands inside the window at 1.00x and still off the glass.
  it('every first body is laid outside the rectangle its own window shows: nothing spawns inside the screen', () => {
    for (const [i, r] of first.entries()) {
      const laid = r.places.at(-1)!;
      const inside = laid.filter((p) => Math.abs(p.x - r.shown.x) < r.shown.w / 2 && Math.abs(p.y - r.shown.y) < r.shown.h / 2);
      expect([WINDOWS[i]!.name, laid.length > 0, inside]).toEqual([WINDOWS[i]!.name, true, []]);
    }
  });

  it('the rectangle shown at the first body is the window\'s sides times the zoom that stands, never wider than the window', () => {
    for (const [i, r] of first.entries()) {
      const zoom = r.shown.w / r.view.w;
      expect([WINDOWS[i]!.name, zoom > 0 && zoom <= ZOOM_NONE]).toEqual([WINDOWS[i]!.name, true]);
      expect(r.shown.h / r.view.h).toBeCloseTo(zoom);
    }
  });
});
