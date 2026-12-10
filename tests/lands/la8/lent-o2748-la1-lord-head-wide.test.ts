// LENT ROW O2748 (the keeper's, laid under the rider and field's builder; lent to this seat by the lead's pm192
// (8) and pm184, the keeper's mail of Dec 10, 2026, 11:59 AM MT; the owner's yes of 12:04 PM MT: "the failing
// test alone is yours ... Put the file outside tests/sim/rider and tests/sim/field ... or in your own folder").
// The row: "at the ring's north wall the lord of Land 1, Castellan Vane, has his head cut off by the wide
// window's top edge and the hit's number lies where his head would be"; its finder (the knight's painter,
// 8e4b14b0) saw it in one still of a scratch probe on the bodies' page, which hands the rules a view with no top
// strip (src/world/bodies/dev/dev.ts, `viewOf(width / height)`), and no test held it.
//
// WHAT THIS FILE RIDES: the game's own core (tests/app/helpers `makeCore`, its own seed) in the wide window, the
// first level whose fight wears the lord's bar (Land 1's tenth: Castellan Vane), brought to its lock as
// tests/sim/boss/lords/ipad-lord-camera.test.ts brings it (the fights before it written as done, the page's
// own view of the lord's block waited for, the warning set due). From the lock the knight is steered north for
// a share of the ride across the ring, then south for two rides across it, and nothing else is handed: no
// place, no health and no view is set by hand. Nine rides, each a longer way north.
//
// WHAT THE PLAN SAYS: game-plan/BALANCE-feel.md l.142 (the wide window at a lord's ring: the zoom at its cap,
// the full outer ring fits "No", edge markers "Yes (boss / gates / lanes)"), l.176 ("the camera clamps the
// fitting axis so the ring stays framed and uses a weighted blend ... on the narrower axis, paired with
// HUD-safe edge markers") and l.405 (the boundary of the markers); kit/REQUESTS.md R118 (l.134: the marker is
// laid only while no part of his picture's box is inside the HUD-safe rectangle). That is held below as it
// stands: a lord cut by the top edge is told by his marker on every such tick.
//
// PICK (game-plan/BALANCE-feel.md l.176 lets the far wall of a ring over the cap leave the view and names the
// markers for what is off the screen; no line of the plan says whether a lord may stand HALF in the window, his
// head over its top edge and his feet under it; the row O2748 calls that a fault): the test holds the row's
// own words, that on no tick is a part of his picture in the window while its top lies over the window's top
// edge. It is red today and is kept as an expected fail; the cure, or the word that it is no fault, is the
// camera's owner's (src/sim/rider/index.ts). To undo: take the expected fail and its row of
// tests/tools/skips.list.ts out.
import { describe, expect, it } from 'vitest';
import showcase from '../../../config/showcase.json';
import { settingNumber } from '../../../src/data/index';
import { STEER_GRID, VIEW_UNITS_PER_L, levelId, stepSeconds } from '../../../src/sim/contract/index';
import { bossMarker, bossMarkerForm, markerSource, pictureBox } from '../../../src/ui/edge-marker';
import { barKindOf, viewInputOf, windowView } from '../../../src/ui/hud-top';
import { layoutWindow, referenceWindow, textScales } from '../../../src/ui/window-rule';
import { layoutFile, makeCore } from '../../app/helpers';

/** The limit of each test of this file: it rides the real loop (the lead's rule of the limits). */
const RIDES_LOOP_MS = 240_000;

const WIDE = 'wide';
const LORD_BAR = 'captioned';
const size = (showcase.windows as unknown as Record<string, { width: number; height: number }>)[WIDE]!;
const win = referenceWindow(WIDE, size);
const lay = layoutWindow(win);
const PERCENT = 100;
const TEXT_PCT = textScales()[0]! * PERCENT;
const HALF = 2;

// The test's own shape of a ride, no number of the game: the way north is so many eighths of the ride across
// the ring, the way south two such rides (the knight comes to the south wall and stands at it).
const EIGHTHS = 8;
const NORTH_EIGHTHS = [4, 5, 6, 7, 8, 9, 10, 11, 12] as const;
const SOUTH_RIDES = 2;
const NORTH = -1;
const SOUTH = 1;

interface Ride {
  northTicks: number;
  level: string;
  lockTick: number;
  ring: { x: number; y: number; r: number };
  zoom: number;
  viewW: number;
  viewH: number;
  stripL: number;
  fightTicks: number;
  /** Ticks on which a part of his picture is in the window and its top lies over the window's top edge. */
  cutTicks: number;
  /** Of them, the ticks on which no marker of the boss is laid. */
  cutUnmarked: number;
  firstCutTick: number;
  /** The most of his picture over the top edge, in L, and the tick, his feet and the knight then. */
  most: number;
  mostTick: number;
  lordAt: { x: number; y: number };
  knightAt: { x: number; y: number };
  pictureHigh: number;
  /** Ticks on which his whole picture lies over the top edge, and of them those with no marker. */
  goneTicks: number;
  goneUnmarked: number;
  ended: string;
}

function ride(northEighths: number): Ride {
  const core = makeCore(WIDE);
  let found: { level: string; at: number } | null = null;
  for (const land of core.data.tables.levels) for (const row of land.levels) {
    if (found !== null) break;
    const level = levelId({ land: land.number, level: row.level });
    const at = core.data.level(level).fights.findIndex((fight) => barKindOf(fight) === LORD_BAR);
    if (at >= 0) found = { level, at };
  }
  if (found === null) throw new Error('no level of the game wears the lord bar');
  core.rideAt(found.level, true);
  const patience = Math.ceil(settingNumber('lord_level_length_s') / stepSeconds());
  for (let i = 0; i < found.at; i++) core.state()!.fightsDone.push(i);
  const stripL = viewInputOf(windowView(win, lay, core.data, TEXT_PCT, LORD_BAR)).hudTop! / VIEW_UNITS_PER_L;
  for (let k = 0; core.state()!.view.base.hudTop !== stripL; k++) if (k >= patience || !core.step()) throw new Error('the lord block was never told to the rules');
  core.state()!.due.bossWarning = found.at;
  for (let k = 0; core.state()!.boss?.stage !== 'fight'; k++) if (k >= patience || !core.step()) throw new Error('the ring never locked');
  const locked = core.state()!;
  const ring = { ...locked.boss!.ring! };
  const across = Math.ceil((ring.r + ring.r) / (locked.build.derived.mountSpeed * stepSeconds()));
  const northTicks = Math.round((across * northEighths) / EIGHTHS);
  const out: Ride = {
    northTicks, level: found.level, lockTick: locked.clock.tick, ring, zoom: locked.view.zoom, viewW: locked.view.w, viewH: locked.view.h, stripL,
    fightTicks: 0, cutTicks: 0, cutUnmarked: 0, firstCutTick: -1, most: 0, mostTick: -1, lordAt: { x: 0, y: 0 }, knightAt: { x: 0, y: 0 }, pictureHigh: 0,
    goneTicks: 0, goneUnmarked: 0, ended: 'rode both ways',
  };
  const markerLaid = (): boolean => {
    const state = core.state()!;
    const source = markerSource(state);
    if (source === null) return false;
    const form = bossMarkerForm(layoutFile(source.id, source.moment, lay.family));
    return form !== null && bossMarker(form, state, lay) !== null;
  };
  for (const leg of [{ way: NORTH, ticks: northTicks }, { way: SOUTH, ticks: across * SOUTH_RIDES }]) {
    core.queueInputs([{ type: 'steer', x: 0, y: leg.way * STEER_GRID, tick: core.state()!.clock.tick + 1 }]);
    for (let t = 0; t < leg.ticks;) {
      const offered = core.state()!.run.overlay !== null;
      if (offered) core.act('card:0');
      if (!core.step()) { out.ended = 'the run ended'; return out; }
      if (offered) continue;
      const state = core.state()!;
      if (state.boss === null || state.boss.stage !== 'fight') { out.ended = `the fight left the stage fight (${state.boss?.stage ?? 'no boss'})`; return out; }
      t += 1;
      out.fightTicks += 1;
      const body = state.enemies.find((e) => e.id === state.boss!.enemyId);
      if (body === undefined) { out.ended = 'the lord is gone'; return out; }
      const v = state.view;
      const box = pictureBox(body);
      const top = v.y - v.h / HALF, left = v.x - v.w / HALF, right = v.x + v.w / HALF;
      if (box.right <= left || box.left >= right || box.top >= top) continue;
      if (box.bottom <= top) {
        out.goneTicks += 1;
        if (!markerLaid()) out.goneUnmarked += 1;
        continue;
      }
      out.cutTicks += 1;
      if (out.firstCutTick < 0) out.firstCutTick = state.clock.tick;
      if (!markerLaid()) out.cutUnmarked += 1;
      if (top - box.top > out.most) {
        out.most = top - box.top;
        out.mostTick = state.clock.tick;
        out.lordAt = { x: body.pos.x, y: body.pos.y };
        out.knightAt = { x: state.rider.pos.x, y: state.rider.pos.y };
        out.pictureHigh = box.bottom - box.top;
      }
    }
  }
  return out;
}

let ridden: Ride[] | null = null;
const rides = (): Ride[] => (ridden ??= NORTH_EIGHTHS.map(ride));
const sum = (of: (r: Ride) => number): number => rides().reduce((n, r) => n + of(r), 0);

describe('O2748 (lent): the lord of Land 1 at the top edge of the wide window, on the game core under the lord block', () => {
  it('READING: each ride, its ticks with the lord cut by the top edge, the most of him over it and where', () => {
    const DIGITS = 3;
    const f = (n: number): string => n.toFixed(DIGITS);
    const first = rides()[0]!;
    console.log(`READING O2748 window ${WIDE} ${size.width}x${size.height}, level ${first.level}, lock at tick ${first.lockTick}, ring (${first.ring.x}, ${first.ring.y}) r ${first.ring.r}, zoom ${first.zoom}, view ${f(first.viewW)} x ${f(first.viewH)} L, top strip ${f(first.stripL)} L before the zoom (clear ${f(first.viewH - first.stripL * first.zoom)} L high at the zoom)`);
    for (const r of rides()) console.log(`READING O2748 north ${r.northTicks} ticks: fight ticks ${r.fightTicks}, cut ${r.cutTicks} (no marker ${r.cutUnmarked}), first at tick ${r.firstCutTick}, most ${f(r.most)} L of ${f(r.pictureHigh)} L at tick ${r.mostTick}, lord (${f(r.lordAt.x)}, ${f(r.lordAt.y)}), knight (${f(r.knightAt.x)}, ${f(r.knightAt.y)}); wholly over ${r.goneTicks} (no marker ${r.goneUnmarked}); ${r.ended}`);
    expect(rides().length).toBe(NORTH_EIGHTHS.length);
    for (const r of rides()) expect(r.fightTicks, `north ${r.northTicks}: ${r.ended}`).toBeGreaterThan(r.northTicks);
  }, RIDES_LOOP_MS);

  it('HELD (BALANCE-feel.md l.176 and l.405, R118): on every tick on which the lord is cut by the top edge or wholly over it, his marker is laid', () => {
    expect(sum((r) => r.cutUnmarked)).toBe(0);
    expect(sum((r) => r.goneUnmarked)).toBe(0);
  }, RIDES_LOOP_MS);

  it.fails('EXPECTED FAIL O2748 (lent by the keeper, the rider and field builder owns the cure in src/sim/rider/index.ts): on no tick of the nine rides is a part of the lord picture in the wide window while its top lies over the top edge of the window', () => {
    expect(sum((r) => r.cutTicks)).toBe(0);
  }, RIDES_LOOP_MS);
});
