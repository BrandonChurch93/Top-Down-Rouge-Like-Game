// HOW THE SCENE LISTS A LORD'S LIVE BOLT LINE (the row O825 of the keeper's list, by the lords' builder: "A
// lord's hazards are all `once`, so a live boltLine of his is ground AND a shot in the scene's lists
// (footprint.ts GROUND_AND_SHOT), and its Hazard.shape is no swept shot: the scene's to look at"; its owner's
// state of Dec 9, 2026: NOT SHOWN, "it needs a made state", a ride of another land wanted).
//
// THE MADE STATE, with no ride and no pack: every lord of the data is played on the lords' fixture
// (tests/sim/boss/lords/helpers.ts) through every phase, and on every tick on which a hazard of his that
// carries the mark of a kind of GROUND_AND_SHOT is live, the scene's model lists the state.
//
// THE RULING the listing stands on (src/scenes/level/footprint.ts, the lead, Dec 3, 2026, 8:09 AM MT): "the
// swept shot's disk still flies, so for `boltLine` the scene lists both"; "The scene lists both: the ground
// from Hazard.mark.shape and over it the shot from Hazard.shape". ./hazard-mark.test.ts holds it on a made
// hazard whose shape is a disk that travels.
//
// HELD GREEN, as main stands: the ground of every such line is listed on every tick it is live, once, with
// the mark's kind on it.
// HELD RED (MY PICK of what is right, said to its owner, who may turn it): a line whose shape that hurts
// stands still for its whole live window has no disk that flies (the lords' builder's "the whole lane"), so
// nothing of it is a shot. On main the scene lists one all the same (footprint.ts, isShot: live, `once`, a
// capsule, a mark of GROUND_AND_SHOT; no word of whether it moves): an item of the kind `shot` at the
// capsule's first end, on every live tick, beside the ground. NOT SEEN on a page by me: what the painter
// makes of that item is not looked at here.
// A line whose shape moves in its live window (a moving front) is printed, and where its shot should lie is
// its owner's.
//
// THE CURE (footprint.ts, isWholeLine; lent with the row by the scene's builder, Dec 10, 2026, 8:59 AM MT)
// reads the two shapes of the tick alone: a hazard whose shape that hurts is its whole told line (the lane
// of its mark, end to end) is ground alone. HELD here beside it, on the same rides, with the test's own
// arithmetic of the two shapes:
//  - a line that stands still is the whole told line on every live tick (so the cure's reading names every
//    line the pick names);
//  - a line that moves keeps its shot on every tick its shape is NOT the whole told line, and has none on a
//    tick it is (the Queen's Mirror Court, game-plan/ENEMIES-lords.md l.578: "stays live until 0.45 s after
//    the strike ends", the ribbon's run over), so the cure takes no shot from a front that travels.
// No number of the game is typed: the rides' length, distance and turn are the test's own, as in
// tests/sim/boss/lords/lane-marks.test.ts, whose rides these are.
import { describe, expect, it, vi } from 'vitest';
import type { Hazard } from '../../../src/sim/contract/index';
import { GROUND_AND_SHOT, laneOf } from '../../../src/scenes/level/footprint';
import { enter, kit, lordFixture, rideRound, tick, toPhase } from '../../sim/boss/lords/helpers';
import { modelLessEdges } from './less-edges';
import { copy } from './run';

/** The limit of one test of this file on the machine's own clock, named: of the test alone, no rule of the game reads it. */
const FILE_LIMIT_MS = 240_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

/** The ride: how far from the lord the rider circles, in parts of the ring, his turn a tick in parts of a turn, the ticks of a phase. */
const AWAY = 3 / 8;
const TURN_A_TICK = 1 / 480;
const TICKS = 2500;
const TURN = 2 * Math.PI;

/** The lands whose levels hold a lord's fight, by the data. */
const LANDS: number[] = lordFixture().data.tables.levels.filter((l) => l.levels.some((x) => x.fights.some((y) => y.lord === true))).map((l) => l.number);

/** One line of a lord, over the ticks it was live: what the scene listed of it and whether its shape that hurts moved. */
interface Line {
  card: string;
  live: number;
  /** The places its shape that hurts took, each once. */
  places: Set<string>;
  /** The ticks on which the ground was not listed exactly once with the mark's kind and the live form. */
  groundOff: number;
  /** The ticks on which a shot of it was listed. */
  shots: number;
  /** The ticks on which its shape that hurts was the whole told line, and of those the ticks with a shot. */
  whole: number;
  wholeShots: number;
  /** The ticks on which a shot of it was listed with no mouth or no way flown, and those on which its way flown fell. */
  noFlight: number;
  flownBack: number;
  /** The ticks on which the listed shot's head lay outside the told line's rectangle. */
  headOut: number;
  /** The way flown of the shot listed last. */
  flown: number;
  once: boolean;
  mark: string;
}

const placeOf = (h: Hazard): string => JSON.stringify(h.shape);

/** How near two places lie to be one in this test's own reading of two shapes, in L: of the arithmetic alone. */
const HAIR = 1e-6;
/** Whether the shape that hurts is the lane of the mark's shape end to end, either end first: the test's own reading. */
function wholeLine(h: Hazard): boolean {
  const told = h.mark!.shape;
  const s = h.shape;
  const far = (ax: number, ay: number, bx: number, by: number): number => Math.hypot(ax - bx, ay - by);
  // A lord's lane is told and hurts as the contract's box (the keeper's row O823; game-plan/ENEMIES-lords.md
  // l.28, "a band or lane by full width"): what hurts is the whole told line where the two boxes are one box,
  // its middle, its width and its half length the same, either end first.
  if (s.kind === 'box' && told.kind === 'box') {
    const sameMiddle = far(told.x, told.y, s.x, s.y) <= HAIR;
    const sameHalf = Math.min(far(told.hx, told.hy, s.hx, s.hy), far(told.hx, told.hy, -s.hx, -s.hy)) <= HAIR;
    return sameMiddle && sameHalf && Math.abs(told.w - s.w) <= HAIR;
  }
  const lane = laneOf(told);
  if (lane === null || s.kind !== 'capsule') return false;
  const asLaid = far(lane.x0, lane.y0, s.x0, s.y0) + far(lane.x1, lane.y1, s.x1, s.y1);
  const turned = far(lane.x0, lane.y0, s.x1, s.y1) + far(lane.x1, lane.y1, s.x0, s.y0);
  return Math.abs(lane.r - s.r) <= HAIR && Math.min(asLaid, turned) <= HAIR;
}

/** Whether a place lies in the told line's rectangle, its border with it: the test's own reading of the mark's box. */
function inTold(h: Hazard, x: number, y: number): boolean {
  const told = h.mark!.shape;
  if (told.kind !== 'box') return false;
  const long = Math.hypot(told.hx, told.hy);
  if (long === 0) return false;
  const dx = x - told.x;
  const dy = y - told.y;
  return Math.abs(dx * told.hx + dy * told.hy) / long <= long + HAIR && Math.abs(dy * told.hx - dx * told.hy) / long <= told.w + HAIR;
}

const rides = new Map<number, Line[]>();
/** The ride of a land, played once: every live line of the lord with what the scene listed of it. */
function rideOf(land: number): Line[] {
  const had = rides.get(land);
  if (had) return had;
  const lines = new Map<number, Line>();
  const f = lordFixture({ land });
  enter(f);
  const model = modelLessEdges();
  const ring = f.state.boss!.ring!;
  let angle = 0;
  for (let phase = 1; phase <= kit(f).phases; phase++) {
    toPhase(f, phase);
    for (let i = 0; i < TICKS; i++) {
      angle += TURN_A_TICK * TURN;
      rideRound(f, AWAY * ring.r, angle);
      tick(f);
      model.tick(f.state, []);
      const live = f.state.hazards.filter((h) => h.owner === 'boss' && h.phase === 'live' && h.mark !== undefined && GROUND_AND_SHOT.includes(h.mark.kind));
      if (live.length === 0) continue;
      const list = copy(model.list(f.state, 0));
      for (const h of live) {
        const line = lines.get(h.id) ?? { card: h.attack, live: 0, places: new Set<string>(), groundOff: 0, shots: 0, whole: 0, wholeShots: 0, noFlight: 0, flownBack: 0, headOut: 0, flown: 0, once: h.once, mark: h.mark!.shape.kind };
        lines.set(h.id, line);
        line.live += 1;
        line.places.add(placeOf(h));
        const ground = list.filter((it) => it.id === h.id && it.kind === 'hazard');
        if (ground.length !== 1 || ground[0]!.mark !== h.mark!.kind || ground[0]!.form !== 'live') line.groundOff += 1;
        const item = list.find((it) => it.id === h.id && it.kind === 'shot');
        const shot = item !== undefined;
        if (item !== undefined) {
          if (item.from === undefined || item.flown === undefined) line.noFlight += 1;
          else {
            if (item.flown < line.flown - HAIR) line.flownBack += 1;
            line.flown = item.flown;
          }
          if (!inTold(h, item.x, item.y)) line.headOut += 1;
        }
        const whole = wholeLine(h);
        if (shot) line.shots += 1;
        if (whole) line.whole += 1;
        if (whole && shot) line.wholeShots += 1;
      }
    }
  }
  const got = [...lines.values()];
  rides.set(land, got);
  return got;
}

/** A line whose shape that hurts stood still for its whole live window, seen on more ticks than one. */
const stands = (l: Line): boolean => l.live > 1 && l.places.size === 1;

/** The lines of a ride by their card: the count, the live ticks and the ticks with a shot, for the print and the failure's words. */
function byCard(lines: Line[]): string[] {
  const cards = new Map<string, Line[]>();
  for (const l of lines) cards.set(l.card, [...(cards.get(l.card) ?? []), l]);
  return [...cards].map(([card, ls]) => {
    const sum = (of: (l: Line) => number): number => ls.reduce((n, l) => n + of(l), 0);
    return `${card}: ${ls.length} lines (${ls.filter(stands).length} that stand still), live on ${sum((l) => l.live)} ticks, the whole told line on ${sum((l) => l.whole)} of them, a shot listed on ${sum((l) => l.shots)} of them`;
  });
}

describe('a lord\'s live bolt line in the scene\'s list (the row O825; footprint.ts, GROUND_AND_SHOT)', () => {
  it('lords of the data lay bolt lines, each a `once` hazard whose mark is the card\'s box: the made state the row asked for', () => {
    const all = LANDS.flatMap((land) => rideOf(land));
    for (const land of LANDS) console.log(`land ${land}: ${byCard(rideOf(land)).join('; ') || 'no bolt line live in this ride'}`);
    expect(all.length).toBeGreaterThan(0);
    expect(all.filter(stands).length).toBeGreaterThan(0);
    expect(all.filter((l) => l.live > 1 && !stands(l)).length).toBeGreaterThan(0);
    expect(all.filter((l) => !l.once).map((l) => l.card)).toEqual([]);
    expect([...new Set(all.map((l) => l.mark))]).toEqual(['box']);
  });

  it.each(LANDS)('land %i, as main stands: the ground of every live bolt line is listed once on every tick, with the mark\'s kind', (land) => {
    expect(rideOf(land).filter((l) => l.groundOff > 0).map((l) => `${l.card}: ${l.groundOff} of ${l.live} ticks`)).toEqual([]);
  });

  it.each(LANDS)('land %i: a bolt line whose shape that hurts stands still for its whole live window is no shot (no disk flies: nothing of it is listed over the bodies)', (land) => {
    const still = rideOf(land).filter(stands);
    expect(byCard(still.filter((l) => l.shots > 0))).toEqual([]);
  });

  it.each(LANDS)('land %i: a line that stands still is the whole told line on every live tick (what the cure reads names every line the pick names)', (land) => {
    expect(byCard(rideOf(land).filter((l) => stands(l) && l.whole !== l.live))).toEqual([]);
  });

  it.each(LANDS)('land %i: a line that moves keeps its shot on every tick its shape is not the whole told line, and has none on a tick it is', (land) => {
    const moving = rideOf(land).filter((l) => l.live > 1 && !stands(l));
    expect(byCard(moving.filter((l) => l.wholeShots > 0 || l.shots !== l.live - l.whole))).toEqual([]);
  });

  // WHAT A PLAYER SEES OF A FRONT THAT TRAVELS (the lead's term of Dec 10, 2026, 9:01 PM MT: "it asks the item
  // the scene LAYS for a lord's travelling front (kind shot, with its flight)"; game-plan/ENEMIES-lords.md
  // l.188 "Only its moving front hits", l.667 "only the moving head ... hurts"): the item of the kind `shot`
  // carries a mouth and a way flown on every tick it is listed, the way flown never falls, and its head lies
  // in the told line's rectangle (BUILD-36: nothing of a lane hurts beyond its card's rectangle).
  it.each(LANDS)('land %i: the shot of a line that moves carries its flight on every tick, its way flown never falls, and its head lies in the told rectangle', (land) => {
    const moving = rideOf(land).filter((l) => l.live > 1 && !stands(l));
    expect(moving.filter((l) => l.noFlight > 0 || l.flownBack > 0 || l.headOut > 0).map((l) => `${l.card}: of ${l.shots} ticks with a shot, ${l.noFlight} with no flight, ${l.flownBack} with the way flown fallen, ${l.headOut} with the head outside`)).toEqual([]);
  });

  it('the rides hold a line that moves and is not the whole told line, with its shot: the hold above is no empty one', () => {
    const moving = LANDS.flatMap((land) => rideOf(land)).filter((l) => l.live > 1 && !stands(l));
    expect(moving.filter((l) => l.shots > 0 && l.whole < l.live).length).toBeGreaterThan(0);
    expect(moving.filter((l) => l.whole > 0).length).toBeGreaterThan(0);
  });
});
