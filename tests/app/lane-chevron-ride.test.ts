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
//       the rectangle's first end toward its far end, never back; and it sets out from the RECTANGLE's first end,
//       nearer to it at the strike's first tick than to the place half the lane's width in from it, where the
//       capsule the lane was once told by began.
// And the fault the row's mend answers is seen in the ride itself: ticks on which the chevron stands while that
// place, half the lane's width in from the rectangle's first end, is ON the screen: there the STAND-IN's capsule
// began, and a reading of it laid no chevron.
//
// THE STAND-IN IS ENDED SINCE, AND THE CLAUSES ARE PINNED TO THE BOX (Dec 10, 2026, on the join of the fifth
// round). A lane of the roles, which are the lanes this ride finds (the Bombardier's Fuse Roll, the Skylord's
// Swoop), is told by the contract's box since the keeper's row O783 (the roles' builder's 9e1e3621:
// src/sim/boss/role.ts, laneTold); a lane of the bosses' own module since O779 and O842 (the bosses' builder's
// J 121, ba0d2ca0: src/sim/boss/lane.ts, laneTold). So the first end of a told capsule can be read from no
// hazard. The place it stood at is reckoned from the card's lane by the stand-in's own arithmetic (`drawnIn`,
// below): every clause measures against the same place as before, holds what it held and finds the fights it
// found. MEASURED with the two stand-ins put back under the file as it was, against this file on the join:
// the same two fights after the same count of fights ridden, and every figure of the two lines it prints the
// same, number for number. One clause is added (`held`): what tells the lane is its card's rectangle on every
// tick of its tell. src/ui is as it was.
//
//
// THE SECOND CASE, THE LANE UNDER THE CROSS-SCREEN WORD (the screens app builder's ask of Dec 10, 2026: the
// Skylord's Swoop, where the reading of the rectangle lays a chevron on more ticks than the reading of the
// shape, "one case that holds which is right by the plan's l.105"). l.105: "Only bosses, lords, and authored
// cross-screen events ... can originate off screen, and every off-screen attack MUST paint an always-on HUD-safe
// attack-entry chevron plus its lane/line danger mark for the full tell duration"; l.127 names "Skylord Swoop"
// among those lanes. So the question is where the attack ORIGINATES, and the ride answers it by (4): the strike
// sets out from the rectangle's first end (the ring's wall), not from the place the STAND-IN's capsule was
// drawn in to. The case is the first fight of the data with such a lane that DIVIDES the two readings: its
// rectangle begins off the screen, the drawn-in place on it. By l.105 it originates off the screen and has its
// chevron for the whole of its tell. The rectangle of such a lane is read here by the same arithmetic as the
// rules' laneOfMark, which reads the word 'lane' alone.
//
// No number of the game is typed: the level, the fight and the lane are the data's and the loop's.
import { describe, expect, it } from 'vitest';
import showcase from '../../config/showcase.json';
import { laneOfMark } from '../../src/sim/boss/lane';
import type { Lane } from '../../src/sim/boss/lane';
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

/** The word of a cross-screen lane (src/sim/contract/types.ts, DANGER_MARK_KINDS; the Skylord's Swoop is laid under it, src/sim/boss/skylord.ts, laneMark). */
const CROSS_SCREEN = 'stampede';

type Point = { x: number; y: number };
const away = (a: Point, b: Point): number => Math.hypot(a.x - b.x, a.y - b.y);
/** The card's rectangle a boss's lane carries in its mark: the rules' own reading under 'lane' (laneOfMark), the same arithmetic under the cross-screen word. */
function cardLane(h: Hazard): Lane | null {
  const lane = laneOfMark(h);
  if (lane !== null) return lane;
  const m = h.mark;
  if (m === undefined || m.kind !== CROSS_SCREEN || m.shape.kind !== 'box') return null;
  const s = m.shape;
  return { x0: s.x - s.hx, y0: s.y - s.hy, x1: s.x + s.hx, y1: s.y + s.hy, r: s.w };
}
/**
 * Where the STAND-IN's capsule of a lane began while a boss's lane was told by one (src/sim/boss/role.ts and
 * src/sim/boss/lane.ts, laneTold, as they stood before O783, O779 and O842 ended it): half the lane's width in
 * from the rectangle's first end along the lane; for a lane shorter than it is wide, which the capsule of
 * lane.ts lay across, its first end beside the lane's middle (that file's own arithmetic). A lane of no length
 * has its one place.
 */
function drawnIn(lane: Lane): Point {
  const dx = lane.x1 - lane.x0;
  const dy = lane.y1 - lane.y0;
  const long = Math.hypot(dx, dy);
  if (!(long > 0)) return { x: lane.x0, y: lane.y0 };
  const mid = { x: (lane.x0 + lane.x1) / HALF, y: (lane.y0 + lane.y1) / HALF };
  if (long >= lane.r + lane.r) return { x: mid.x - (dx / long) * (long / HALF - lane.r), y: mid.y - (dy / long) * (long / HALF - lane.r) };
  return { x: mid.x + (dy / long) * (lane.r - long / HALF), y: mid.y - (dx / long) * (lane.r - long / HALF) };
}
/** How far outside the view's rectangle a point stands, in L; 0 or less on the screen. */
const offBy = (v: State['view'], p: Point): number => Math.max(Math.abs(p.x - v.x) - v.w / HALF, Math.abs(p.y - v.y) - v.h / HALF);
const onScreen = (v: State['view'], p: Point): boolean => offBy(v, p) <= 0;
/** A limit of the test, not a value of the game: what two measures of one place may differ by, the arithmetic's hair, in L. */
const HAIR = 1e-9;
/** True where what a hazard is told by is its card's rectangle, the contract's box of its mark: the same middle, half vector and half width (laneTold of src/sim/boss/role.ts since O783, of src/sim/boss/lane.ts since O779 and O842). */
function toldByCard(h: Hazard): boolean {
  const told = h.shape;
  const card = h.mark?.shape;
  if (told.kind !== 'box' || card === undefined || card.kind !== 'box') return false;
  return away(told, card) <= HAIR && away({ x: told.hx, y: told.hy }, { x: card.hx, y: card.hy }) <= HAIR && Math.abs(told.w - card.w) <= HAIR;
}
/** The middle of what a hazard hurts by, where it has one middle. */
function middleOf(shape: Hazard['shape']): Point | null {
  if (shape.kind === 'capsule') return { x: (shape.x0 + shape.x1) / HALF, y: (shape.y0 + shape.y1) / HALF };
  return shape.kind === 'box' || shape.kind === 'circle' ? { x: shape.x, y: shape.y } : null;
}

/** What one lane was seen to do. */
interface Seen {
  attack: string;
  /** The word of its mark. */
  word: string;
  from: Point;
  to: Point;
  /** The place the stand-in's capsule of this lane began at (`drawnIn`): half the lane's width in from its rectangle's first end. */
  inFrom: Point;
  tell: number;
  pinned: number;
  /** Ticks with a chevron on which the drawn-in place is on the screen. */
  inOnScreen: number;
  /** Ticks of its tell on which what it is told by is its card's rectangle, the contract's box. */
  toldByCard: number;
  /** The least, over its tell, that the rectangle's first end stood off the screen by, in L. */
  off: number;
  live: number;
  first: number | null;
  last: number | null;
  back: number;
  /** At the strike's first tick, how far the middle of what hurts is from the rectangle's first end and from the drawn-in place. */
  setOut: { fromCard: number; fromIn: number } | null;
}

/** One fight ridden: its lanes that had a chevron, and how many ticks of it were ridden. */
interface Ridden { level: LevelId; at: number; lanes: Map<number, Seen>; ticks: number }
function ride(level: LevelId, at: number): Ridden {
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
      const lane = cardLane(h);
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
        const seen: Seen = known ?? { attack: h.attack, word: h.mark!.kind, from, to, inFrom: drawnIn(lane), tell: 0, pinned: 0, inOnScreen: 0, toldByCard: 0, off: Infinity, live: 0, first: null, last: null, back: 0, setOut: null };
        seen.tell += 1;
        if (pin !== null) seen.pinned += 1;
        seen.off = Math.min(seen.off, offBy(v, from));
        if (pin !== null && onScreen(v, seen.inFrom)) seen.inOnScreen += 1;
        if (toldByCard(h)) seen.toldByCard += 1;
        lanes.set(h.id, seen);
      } else if (known !== undefined && h.phase === 'live') {
        // (4) How far along the line, from its first end (0) to its far end (1), the middle of what hurts stands.
        const mid = middleOf(h.shape);
        if (mid === null) continue;
        const dx = known.to.x - known.from.x;
        const dy = known.to.y - known.from.y;
        const t = ((mid.x - known.from.x) * dx + (mid.y - known.from.y) * dy) / (dx * dx + dy * dy);
        if (known.last !== null && t < known.last) known.back += 1;
        if (known.live === 0) known.setOut = { fromCard: away(mid, known.from), fromIn: away(mid, known.inFrom) };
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
    // A lane of another word than the two read here (a lord's family, a lunge's) may be laid besides: those read here are all among the laid ones, in their order.
    let next = 0;
    for (const name of names) {
      const found = laneNames.indexOf(name, next);
      expect(found, `${level} fight ${at}, tick ${state.clock.tick}: ${name} is laid (laid: ${laneNames.join('; ')})`).toBeGreaterThanOrEqual(next);
      next = found + 1;
    }
  }
  return { level, at, lanes, ticks };
}

/** The fights of the data in the data's order, each ridden once and kept, so the two cases share the rides to the first of them. */
let fights: { level: LevelId; at: number }[] | null = null;
const kept: Ridden[] = [];
function fightsInOrder(): { level: LevelId; at: number }[] {
  if (fights !== null) return fights;
  const probe = makeCore(NARROWEST);
  fights = [];
  for (const land of probe.data.tables.levels) for (const row of land.levels) {
    const level = levelId({ land: land.number, level: row.level });
    const count = probe.data.level(level).fights.length;
    for (let at = 0; at < count; at++) fights.push({ level, at });
  }
  return fights;
}
/** The first fight of the data that `wanted` holds of, and how many fights were ridden to it. */
function firstFight(wanted: (got: Ridden) => boolean): { found: Ridden | null; ridden: number } {
  const all = fightsInOrder();
  for (let i = 0; i < all.length; i++) {
    const got = (kept[i] ??= ride(all[i]!.level, all[i]!.at));
    if (wanted(got)) return { found: got, ridden: i + 1 };
  }
  return { found: null, ridden: all.length };
}

/** What every lane with a chevron is held to: (3) the chevron for its whole tell, (4) the strike from the rectangle's first end. */
function held(lane: Seen): void {
  expect(lane.pinned, `${lane.attack}: a chevron on every tick of its tell`).toBe(lane.tell);
  expect(lane.live, `${lane.attack}: its strike was ridden`).toBeGreaterThan(0);
  expect(lane.back, `${lane.attack}: never back toward the first end`).toBe(0);
  expect(lane.last!, `${lane.attack}: from the first end toward the far end`).toBeGreaterThan(lane.first!);
  expect(lane.toldByCard, `${lane.attack}: told by its card's rectangle, the contract's box, on every tick of its tell (O783; O779, O842)`).toBe(lane.tell);
  expect(lane.setOut, `${lane.attack}: its strike's first tick seen`).not.toBeNull();
  expect(lane.setOut!.fromCard, `${lane.attack}: the strike sets out from the rectangle's first end, not from the place the stand-in's capsule was drawn in to`).toBeLessThan(lane.setOut!.fromIn);
}
const PLACES = 3; // the places a logged measure is written to
const said = (seen: Seen[]): string => {
  const ran = [...new Set(seen.map((lane) => `${lane.first!.toFixed(PLACES)} to ${lane.last!.toFixed(PLACES)}`))].join('; ');
  const setOut = [...new Set(seen.map((lane) => `${lane.setOut!.fromCard.toFixed(PLACES)} against ${lane.setOut!.fromIn.toFixed(PLACES)}`))].join('; ');
  return `ticks of tell ${seen.map((l) => l.tell).join(',')}, with a chevron ${seen.map((l) => l.pinned).join(',')}, of them with the drawn-in place on the screen ${seen.map((l) => l.inOnScreen).join(',')}; the strike along the line ${ran}; at its first tick from the rectangle's first end against from the drawn-in place, in L: ${setOut}`;
};

describe('O877: the chevron of a boss\'s lane from off the screen, seen in a ridden fight', () => {
  it(`${NARROWEST}: the first fight of the data whose boss tells a lane from off the screen: each such lane has its chevron through its whole tell, where its card's rectangle comes in, and its strike runs from that end`, () => {
    const { found, ridden } = firstFight((got) => got.lanes.size > 0);
    expect(found, `a fight of the data tells a lane from off the screen (${ridden} fights ridden)`).not.toBeNull();
    const { level, at, lanes, ticks } = found!;
    const seen = [...lanes.values()];
    for (const lane of seen) held(lane);
    // The fault's case, in the ride itself: the chevron stands while what is told begins on the screen.
    const fault = seen.reduce((sum, lane) => sum + lane.inOnScreen, 0);
    expect(fault, 'ticks with a chevron for a lane whose drawn-in place, where the stand-in\'s capsule began, is on the screen').toBeGreaterThan(0);
    console.log(`[lane-chevron ride] ${NARROWEST} ${level} fight ${at} (${ridden} fights ridden to it, ${ticks} ticks of it): ${seen.length} lanes of ${[...new Set(seen.map((lane) => `${lane.attack} ('${lane.word}')`))].join(', ')} with a chevron; ${said(seen)}`);
  }, RIDES_LOOP_MS);

  it(`${NARROWEST}: the first fight of the data whose boss tells a lane under the cross-screen word that divides the two readings (its rectangle begun off the screen, the place half its width in from that end on it): the strike sets out from the rectangle's first end, so by the plan's l.105 it originates off the screen and has its chevron through its whole tell`, () => {
    const divides = (lane: Seen): boolean => lane.word === CROSS_SCREEN && lane.inOnScreen > 0;
    const { found, ridden } = firstFight((got) => [...got.lanes.values()].some(divides));
    expect(found, `a fight of the data tells such a lane (${ridden} fights ridden)`).not.toBeNull();
    const { level, at, lanes, ticks } = found!;
    const seen = [...lanes.values()].filter((lane) => lane.word === CROSS_SCREEN);
    for (const lane of seen) held(lane);
    const dividing = seen.filter(divides);
    // Where the readings part, every tick of the tell is such a tick: the chevron the shape's reading would not lay.
    for (const lane of dividing) expect(lane.inOnScreen, `${lane.attack}: the drawn-in place is on the screen through the whole tell`).toBe(lane.tell);
    const all = seen.reduce((sum, lane) => sum + lane.pinned, 0);
    const parted = dividing.reduce((sum, lane) => sum + lane.inOnScreen, 0);
    console.log(`[lane-chevron ride] ${NARROWEST} ${level} fight ${at} (${ridden} fights ridden to it, ${ticks} ticks of it): ${seen.length} lanes of ${[...new Set(seen.map((lane) => lane.attack))].join(', ')} under '${CROSS_SCREEN}' with a chevron on ${all} ticks, ${dividing.length} of them dividing the readings on ${parted} ticks (a reading of the shape lays ${all - parted}), its rectangle begun ${dividing.map((lane) => lane.off.toFixed(PLACES)).join(', ')} L off the screen at the least; ${said(seen)}`);
  }, RIDES_LOOP_MS);
});
