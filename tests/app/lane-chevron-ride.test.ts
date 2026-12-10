// O877, THE RIDDEN SIGHT: A BOSS'S LANE THAT BEGINS OFF THE SCREEN CARRIES ITS CHEVRON IN A FIGHT OF THE REAL LOOP.
//
// The row waited on "its owner's own sight of it in a ridden fight": every test of the chevron laid its lane by
// hand, and "that `from` is the entry end" was read, not measured. Here nothing is laid by hand: the fights of
// the data are ridden in the data's order, on the real loop of the rules under the app's own core, in the
// narrowest window of the showcase (where a ring fits the screen least across), until the first whose boss tells
// a lane that begins off the screen and comes into the HUD-safe rectangle. The ride is begun by `Core.rideAt`
// with the rules' test switch `keptAlive`, since no one steers the knight; THE ONE THING SET BY HAND is that the
// fight is called early, by the mark the loop itself sets when a fight's time has come (state.due.bossWarning),
// as tests/app/fights-ride.test.ts does.
//
// What is held on every tick of that fight:
//   (1) each lane's place on the border is the one its card's rectangle gives, the rectangle read by the rules'
//       OWN reader (src/sim/boss/lane.ts, laneOfMark) and not by the app's (src/ui/lane-entry.ts);
//   (2) the chevrons laid are those places, one a lane, named by the side it comes in by;
//   (3) a lane that has a chevron has it on every tick of its tell (game-plan/BALANCE-feel.md l.105: "for the
//       full tell duration");
//   (4) THE FIRST END IS THE ENTRY END, MEASURED: over the strike the body that hurts runs along the line from
//       the rectangle's first end toward its far end, never back.
// And the fault the row's mend answers is seen in the ride itself: ticks on which the chevron stands while what
// is told (the STAND-IN's capsule, drawn in by half the lane's width) begins ON the screen, where a reading of
// the shape lays none.
//
// No number of the game is typed: the level, the fight and the lane are the data's and the loop's.
import { describe, expect, it } from 'vitest';
import showcase from '../../config/showcase.json';
import { laneOfMark } from '../../src/sim/boss/lane';
import { levelId } from '../../src/sim/contract/index';
import type { Hazard, LevelId, State } from '../../src/sim/contract/index';
import { bossMarkerForm, CHEVRON, CHEVRON_SOURCE, entryOf, hudSafe, markerSource } from '../../src/ui/edge-marker';
import { bossLaneChevrons, bossLaneEntry } from '../../src/ui/lane-entry';
import type { LayoutElement } from '../../src/ui/layouts';
import { layoutFile, makeCore, WINDOW_NAMES } from './helpers';

/** A test that rides the real loop: its own limit (the lead's rule of Dec 4, 2026, 1:22 AM MT: at least 240,000 ms). Not a number of the game. */
const RIDES_LOOP_MS = 240_000;
/** The test's own patience, not a number of the game: the most steps one fight is ridden for. */
const PATIENCE_STEPS = 12_000;
const HALF = 2; // the middle of a length: half of it

const windows = showcase.windows as unknown as Record<string, { width: number; height: number }>;
/** The narrowest window of the showcase: the least width for its height. */
const NARROWEST = WINDOW_NAMES.filter((name) => typeof windows[name] === 'object').reduce((least, name) => (windows[name]!.width / windows[name]!.height < windows[least]!.width / windows[least]!.height ? name : least));

type Point = { x: number; y: number };
const onScreen = (v: State['view'], p: Point): boolean => Math.abs(p.x - v.x) <= v.w / HALF && Math.abs(p.y - v.y) <= v.h / HALF;
/** The middle of what a hazard hurts by, where it has one middle. */
function middleOf(shape: Hazard['shape']): Point | null {
  if (shape.kind === 'capsule') return { x: (shape.x0 + shape.x1) / HALF, y: (shape.y0 + shape.y1) / HALF };
  return shape.kind === 'box' || shape.kind === 'circle' ? { x: shape.x, y: shape.y } : null;
}

/** What one lane was seen to do. */
interface Seen { attack: string; from: Point; to: Point; tell: number; pinned: number; toldOnScreen: number; live: number; first: number | null; last: number | null; back: number }

/** One fight ridden: its lanes that had a chevron, and the ticks the fault's case was seen on. */
function ride(level: LevelId, at: number): { lanes: Map<number, Seen>; ticks: number } {
  const core = makeCore(NARROWEST);
  core.rideAt(level, true);
  core.state()!.due.bossWarning = at;
  const lay = core.layout();
  let form: LayoutElement | null = null;
  const lanes = new Map<number, Seen>();
  let ticks = 0;
  for (let n = 0; n < PATIENCE_STEPS; n++) {
    if (!core.step()) break;
    const state = core.state()!;
    if (state.boss === null && state.fightsDone.includes(at)) break;
    ticks += 1;
    const v = state.view;
    const safe = hudSafe(v);
    const names: string[] = [];
    for (const h of state.hazards) {
      if (h.owner !== 'boss') continue;
      const lane = laneOfMark(h);
      if (lane === null) continue;
      const from = { x: lane.x0, y: lane.y0 };
      const to = { x: lane.x1, y: lane.y1 };
      const known = lanes.get(h.id);
      if (h.phase === 'tell') {
        // (1) The place the rules' own reading of the card's rectangle gives: begun off the screen, where its line comes in.
        const pin = onScreen(v, from) ? null : entryOf(safe, from, to);
        expect(bossLaneEntry(h, v, safe), `${level} fight ${at}, tick ${state.clock.tick}, ${h.attack} (hazard ${h.id})`).toEqual(pin);
        if (pin !== null) names.push(`${CHEVRON}, ${pin.side}`);
        if (pin === null && known === undefined) continue;
        const seen = known ?? { attack: h.attack, from, to, tell: 0, pinned: 0, toldOnScreen: 0, live: 0, first: null, last: null, back: 0 };
        seen.tell += 1;
        if (pin !== null) seen.pinned += 1;
        if (pin !== null && h.shape.kind === 'capsule' && onScreen(v, { x: h.shape.x0, y: h.shape.y0 })) seen.toldOnScreen += 1;
        lanes.set(h.id, seen);
      } else if (known !== undefined && h.phase === 'live') {
        // (4) How far along the line, from its first end (0) to its far end (1), the middle of what hurts stands.
        const mid = middleOf(h.shape);
        if (mid === null) continue;
        const dx = known.to.x - known.from.x;
        const dy = known.to.y - known.from.y;
        const t = ((mid.x - known.from.x) * dx + (mid.y - known.from.y) * dy) / (dx * dx + dy * dy);
        if (known.last !== null && t < known.last) known.back += 1;
        known.first ??= t;
        known.last = t;
        known.live += 1;
      }
    }
    if (names.length === 0 && form === null) continue;
    // (2) The chevrons as they are laid, from the form of the warning that stands (src/app/game.ts takes it so).
    const source = markerSource(state) ?? CHEVRON_SOURCE;
    form ??= bossMarkerForm(layoutFile(source.id, source.moment, lay.family))!;
    const laneNames = bossLaneChevrons(form, state, lay).map((c) => c.name);
    // A lane of another word than 'lane' (a lord's family, a lunge's) is not read by laneOfMark: those of 'lane' are all among the laid ones, in their order.
    let next = 0;
    for (const name of names) {
      const found = laneNames.indexOf(name, next);
      expect(found, `${level} fight ${at}, tick ${state.clock.tick}: ${name} is laid (laid: ${laneNames.join('; ')})`).toBeGreaterThanOrEqual(next);
      next = found + 1;
    }
  }
  return { lanes, ticks };
}

describe('O877: the chevron of a boss\'s lane from off the screen, seen in a ridden fight', () => {
  it(`${NARROWEST}: the first fight of the data whose boss tells a lane from off the screen: each such lane has its chevron through its whole tell, where its card's rectangle comes in, and its strike runs from that end`, () => {
    const probe = makeCore(NARROWEST);
    let ridden = 0;
    let found: { level: LevelId; at: number; lanes: Map<number, Seen>; ticks: number } | null = null;
    search: for (const land of probe.data.tables.levels) for (const row of land.levels) {
      const level = levelId({ land: land.number, level: row.level });
      const fights = probe.data.level(level).fights;
      for (let at = 0; at < fights.length; at++) {
        ridden += 1;
        const got = ride(level, at);
        if (got.lanes.size === 0) continue;
        found = { level, at, ...got };
        break search;
      }
    }
    expect(found, `a fight of the data tells a lane from off the screen (${ridden} fights ridden)`).not.toBeNull();
    const { level, at, lanes, ticks } = found!;
    const seen = [...lanes.values()];
    for (const lane of seen) {
      // (3) For the full tell.
      expect(lane.pinned, `${lane.attack}: a chevron on every tick of its tell`).toBe(lane.tell);
      // (4) The strike was seen, and ran from the first end toward the far end, never back.
      expect(lane.live, `${lane.attack}: its strike was ridden`).toBeGreaterThan(0);
      expect(lane.back, `${lane.attack}: never back toward the first end`).toBe(0);
      expect(lane.last!, `${lane.attack}: from the first end toward the far end`).toBeGreaterThan(lane.first!);
    }
    // The fault's case, in the ride itself: the chevron stands while what is told begins on the screen.
    const fault = seen.reduce((sum, lane) => sum + lane.toldOnScreen, 0);
    expect(fault, 'ticks with a chevron for a lane whose told capsule begins on the screen').toBeGreaterThan(0);
    const attacks = [...new Set(seen.map((lane) => lane.attack))].join(', ');
    const ran = seen.map((lane) => `${lane.first!.toFixed(HALF + 1)} to ${lane.last!.toFixed(HALF + 1)}`);
    console.log(`[lane-chevron ride] ${NARROWEST} ${level} fight ${at} (${ridden} fights ridden to it, ${ticks} ticks of it): ${seen.length} lanes of ${attacks} with a chevron; ticks of tell ${seen.map((l) => l.tell).join(',')}, with a chevron ${seen.map((l) => l.pinned).join(',')}, of them with the told capsule begun on the screen ${fault}; the strike along the line ${[...new Set(ran)].join('; ')}`);
  }, RIDES_LOOP_MS);
});
