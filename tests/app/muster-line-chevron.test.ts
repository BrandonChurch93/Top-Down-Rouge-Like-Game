// O2941 (the keeper's row; the lead's ruling bb54 of Dec 10, 2026, 9:05 PM MT; found by the bosses' builder in
// the ride of tests/app/lane-chevron-ride.test.ts on the fifth round's join): THE TWO SIDES OF THE MUSTER LINE
// SHOW NO ENTRY CHEVRON WHERE THEIR MARK BEGINS OFF THE SCREEN.
//
// The plan, game-plan/BALANCE-feel.md l.105: "Only bosses, lords, and authored cross-screen events (Stampede,
// Crow Sweep) can originate off screen, and every off-screen attack MUST paint an always-on HUD-safe
// attack-entry chevron plus its lane/line danger mark for the full tell duration."
//
// WHAT IS SEEN. The stronger Warlord's Muster Line (game-plan/ENEMIES-bosses.md l.522: a row "abreast from wall
// to wall" that sweeps the whole ring from the start wall) lays each of its two sides with a mark under the
// cross-screen word: the card's rectangle of that side, from the start wall to the far wall
// (src/sim/boss/warlord.ts, the side's mark, a box). What the side is TOLD by is another shape, as wide as its
// rule needs (the same file, `sidesOf`: a capsule wide enough to reach the wall from any aisle), lying beside
// the mark. The reader of src/ui/lane-entry.ts takes a mark's rectangle only where it holds the told shape's
// two ends, so here it reads the told shape, whose line does not come into the screen, and lays no chevron,
// though the mark a player sees begins off the screen.
//
// THE LEAD'S PICK OF WHOSE (bb54, a working ruling): the reader. "The mark is what a player sees, so where a
// line that hurts carries a mark the chevron is read off the mark; the told form stays as wide as its rule
// needs and the roles file does not move." The cure is the app's builder's; this file is the failing test
// alone, an expected failure under the row, so that it is seen while the app's own ride stops at its two fights.
//
// THE RIDE: the fights of the stronger Warlord in the data's order, each in the narrowest window of the
// showcase as the app's ride rides it (tests/app/lane-chevron-ride.test.ts), to the first of them in which a
// boss's lane that is told by another shape than its card's rectangle has that rectangle begun off the screen
// on a tick of its tell. No number of the game is typed: the fights are the data's, the lanes the loop's.
import { describe, expect, it } from 'vitest';
import showcase from '../../config/showcase.json';
import { laneOfMark } from '../../src/sim/boss/lane';
import type { Lane } from '../../src/sim/boss/lane';
import { levelId } from '../../src/sim/contract/index';
import type { Hazard, LevelId, State } from '../../src/sim/contract/index';
import { CHEVRON, CHEVRON_SOURCE, bossMarkerForm, entryOf, hudSafe, markerSource } from '../../src/ui/edge-marker';
import { bossLaneChevrons, bossLaneEntry } from '../../src/ui/lane-entry';
import type { LayoutElement } from '../../src/ui/layouts';
import { layoutFile, makeCore, WINDOW_NAMES } from './helpers';

/** A test that rides the real loop: its own limit (the lead's rule of Dec 4, 2026, 1:22 AM MT: at least 240,000 ms). A limit of the test, not a number of the game. */
const RIDES_LOOP_MS = 240_000;
/** A limit of the test, not a number of the game: the most steps one fight is ridden for. */
const PATIENCE_STEPS = 12_000;
/** A limit of the test, not a value of the game: what two measures of one place may differ by, the arithmetic's hair, in L. */
const HAIR = 1e-9;
const HALF = 2; // the middle of a length: half of it
const PLACES = 3; // the places a logged measure is written to

/** The role whose stronger form tells the Muster Line (src/data, the levels' fights name it so; game-plan/ENEMIES-bosses.md, the Warlord). */
const ROLE = 'Warlord';
/** The word of a cross-screen lane (src/sim/contract/types.ts, DANGER_MARK_KINDS). */
const CROSS_SCREEN = 'stampede';

const windows = showcase.windows as unknown as Record<string, { width: number; height: number }>;
/** The narrowest window of the showcase: the least width for its height. */
const NARROWEST = WINDOW_NAMES.filter((name) => typeof windows[name] === 'object').reduce((least, name) => (windows[name]!.width / windows[name]!.height < windows[least]!.width / windows[least]!.height ? name : least));

type Point = { x: number; y: number };
const away = (a: Point, b: Point): number => Math.hypot(a.x - b.x, a.y - b.y);
const offBy = (v: State['view'], p: Point): number => Math.max(Math.abs(p.x - v.x) - v.w / HALF, Math.abs(p.y - v.y) - v.h / HALF);
const onScreen = (v: State['view'], p: Point): boolean => offBy(v, p) <= 0;

/** The card's rectangle a boss's lane carries in its mark: the rules' own reading under 'lane' (laneOfMark), the same arithmetic under the cross-screen word. */
function cardLane(h: Hazard): Lane | null {
  const lane = laneOfMark(h);
  if (lane !== null) return lane;
  const m = h.mark;
  if (m === undefined || m.kind !== CROSS_SCREEN || m.shape.kind !== 'box') return null;
  const s = m.shape;
  return { x0: s.x - s.hx, y0: s.y - s.hy, x1: s.x + s.hx, y1: s.y + s.hy, r: s.w };
}
/** True where what a hazard is told by is its card's rectangle, the box of its mark: the same middle, half vector and half width. */
function toldByCard(h: Hazard): boolean {
  const told = h.shape;
  const card = h.mark?.shape;
  if (told.kind !== 'box' || card === undefined || card.kind !== 'box') return false;
  return away(told, card) <= HAIR && away({ x: told.hx, y: told.hy }, { x: card.hx, y: card.hy }) <= HAIR && Math.abs(told.w - card.w) <= HAIR;
}

/** One fight ridden: what was seen of its lanes that are told by another shape than their card's rectangle. */
interface Ridden {
  level: LevelId;
  at: number;
  ticks: number;
  /** The attacks that told such a lane, by the hazard's own word. */
  attacks: Set<string>;
  /** Ticks of a tell, a lane each, on which the card's rectangle began off the screen and its line comes in: a chevron is owed. */
  owed: number;
  /** Of them, those on which the reader gave the chevron's place as the card's rectangle gives it. */
  read: number;
  /** Of them, those on which that chevron was among the laid ones. */
  laid: number;
  /** The first owed tick on which the reader gave another place, or none: said in the failure. */
  first: string | null;
  /** The least and the most, over the owed ticks, that the rectangle's first end stood off the screen by, in L. */
  offLeast: number;
  offMost: number;
}
function ride(level: LevelId, at: number): Ridden {
  const core = makeCore(NARROWEST);
  core.rideAt(level, true);
  core.state()!.due.bossWarning = at;
  const lay = core.layout();
  let form: LayoutElement | null = null;
  const got: Ridden = { level, at, ticks: 0, attacks: new Set(), owed: 0, read: 0, laid: 0, first: null, offLeast: Infinity, offMost: 0 };
  for (let n = 0; n < PATIENCE_STEPS; n++) {
    if (!core.step()) break;
    const state = core.state()!;
    if (state.boss === null && state.fightsDone.includes(at)) break;
    got.ticks += 1;
    const v = state.view;
    const safe = hudSafe(v);
    const names: string[] = [];
    for (const h of state.hazards) {
      if (h.owner !== 'boss' || h.phase !== 'tell' || toldByCard(h)) continue;
      const lane = cardLane(h);
      if (lane === null) continue;
      const from = { x: lane.x0, y: lane.y0 };
      const pin = onScreen(v, from) ? null : entryOf(safe, from, { x: lane.x1, y: lane.y1 });
      if (pin === null) continue;
      got.attacks.add(h.attack);
      got.owed += 1;
      got.offLeast = Math.min(got.offLeast, offBy(v, from));
      got.offMost = Math.max(got.offMost, offBy(v, from));
      const entry = bossLaneEntry(h, v, safe);
      const same = entry !== null && entry.side === pin.side && away(entry, pin) <= HAIR;
      if (same) got.read += 1;
      else got.first ??= `${level} fight ${at}, tick ${state.clock.tick}, ${h.attack} (hazard ${h.id}): the reader gives ${JSON.stringify(entry)}, the card's rectangle ${JSON.stringify(pin)}`;
      names.push(`${CHEVRON}, ${pin.side}`);
    }
    if (names.length === 0) continue;
    // The chevrons as they are laid, from the form of the warning that stands (src/app/game.ts takes it so).
    const source = markerSource(state) ?? CHEVRON_SOURCE;
    form ??= bossMarkerForm(layoutFile(source.id, source.moment, lay.family))!;
    const laneNames = bossLaneChevrons(form, state, lay).map((c) => c.name);
    let next = 0;
    for (const name of names) {
      const found = laneNames.indexOf(name, next);
      if (found < next) continue;
      got.laid += 1;
      next = found + 1;
    }
  }
  return got;
}

/** The fights of the role's stronger form in the data's order. */
function fightsInOrder(): { level: LevelId; at: number }[] {
  const probe = makeCore(NARROWEST);
  const all: { level: LevelId; at: number }[] = [];
  for (const land of probe.data.tables.levels) for (const row of land.levels) {
    const level = levelId({ land: land.number, level: row.level });
    probe.data.level(level).fights.forEach((fight, at) => {
      if (fight.row.role === ROLE && fight.row.strongerForm) all.push({ level, at });
    });
  }
  return all;
}
/** The first of them in which a chevron is owed to such a lane, ridden once and kept for the two clauses. */
let kept: { found: Ridden | null; ridden: number } | null = null;
function firstOwed(): { found: Ridden | null; ridden: number } {
  if (kept !== null) return kept;
  const all = fightsInOrder();
  for (let i = 0; i < all.length; i++) {
    const got = ride(all[i]!.level, all[i]!.at);
    if (got.owed > 0) return (kept = { found: got, ridden: i });
  }
  return (kept = { found: null, ridden: all.length });
}

describe('O2941: a boss\'s lane told by another shape than its card\'s rectangle has its entry chevron by the mark a player sees', () => {
  it(`${NARROWEST}: THE CASE STANDS: a fight of the stronger ${ROLE} tells a lane by another shape than its card's rectangle while that rectangle, its mark, begins off the screen and its line comes in`, () => {
    const { found, ridden } = firstOwed();
    expect(found, `a fight of the data holds the case (${ridden} fights of the stronger ${ROLE} ridden)`).not.toBeNull();
    expect(found!.owed, 'ticks of a tell on which a chevron is owed').toBeGreaterThan(0);
    expect(found!.offLeast, 'on each of them the rectangle\'s first end is off the screen').toBeGreaterThan(0);
    console.log(`[muster-line chevron] ${NARROWEST} ${found!.level} fight ${found!.at} (${ridden} fights of the stronger ${ROLE} ridden before it, ${found!.ticks} ticks of it): ${[...found!.attacks].join(', ')} told by another shape than the card's rectangle; a chevron owed on ${found!.owed} ticks of a tell (a lane each), the rectangle begun ${found!.offLeast.toFixed(PLACES)} to ${found!.offMost.toFixed(PLACES)} L off the screen; read by the reader on ${found!.read}, laid on ${found!.laid}${found!.first === null ? '' : `; the first not read: ${found!.first}`}`);
  }, RIDES_LOOP_MS);

  it.fails(`EXPECTED FAIL O2941 (the lead's ruling bb54 of Dec 10, 2026, 9:05 PM MT; the cure is the app's builder's, in src/ui/lane-entry.ts): BALANCE-feel.md l.105, "every off-screen attack MUST paint an always-on HUD-safe attack-entry chevron ... for the full tell duration": on every tick of its tell on which such a lane's rectangle begins off the screen, the chevron stands where that rectangle's line comes in, and is laid`, () => {
    const { found } = firstOwed();
    expect(found, 'the case stands (the clause above)').not.toBeNull();
    expect(found!.owed, 'the case stands (the clause above)').toBeGreaterThan(0);
    expect(found!.read, `the chevron's place is read off the mark on every owed tick (${found!.first ?? 'all read'})`).toBe(found!.owed);
    expect(found!.laid, 'and the chevron is laid on every owed tick').toBe(found!.owed);
  }, RIDES_LOOP_MS);
});
