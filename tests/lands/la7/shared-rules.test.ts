// The shared attack rules, on the real loop of the land's bosses and giants
// (game-plan/boss-cards/LA7-gloaming-glade.md l.21: "The shared attack rules of section 1 (lock at tell
// start, origin at the front edge or the named weapon point, clipping at the first solid thing, a leading
// edge 1 L deep unless the kit card gives its own, as S1 gives 1.8 L) hold on every card. A card says so
// where it differs."; game-plan/ENEMIES-bosses.md, "Shared rules for every attack":
//   l.152: "Lock: every mark locks in world space at the first moment of its tell, measured from the boss's
//     position and facing then. Nothing moves with the boss or the knight after that."
//   l.153: "Origin: a lane, cone or line starts at the front edge of the boss's body (0.8 L from its centre
//     on a 1.6 L body); a shot leaves from the weapon point the body card names".
//   l.154: "Clipping: a mark that would pass the ring wall, a map wall or a solid block is drawn only up to
//     it. A travelling body stops with its front edge at the first solid thing on its lane."
//   l.155: "Travel hurt box: a travelling body hurts only with its leading edge, a band as wide as the lane
//     and 1 L deep at its front (`boss_leading_edge_L` = 1). Its body is harmless behind that.").
//
// WHY THIS FILE: no test of tests/lands/la7 cited l.21 or read a mark's shape through its tell, a lane's near
// end against its body, or the band of a travelling body. The roles' own tests (tests/sim/boss, their
// builders') hold these on a body laid by hand; ./runner-loop.test.ts holds l.154 of the Runner's charge
// alone. MEASURED on a copy of the tree: with the front edge read as the body radius, with the Charge's band
// half as deep, with the roles' leading band half as deep, and with a lane moved on the last tick of its
// tell, each alone, ./breaker-loop.test.ts, ./boss-loop.test.ts, ./moth-loop.test.ts,
// ./runner-loop.test.ts, ./giant-loop.test.ts, ./fights-ride.test.ts, ./pillars.test.ts and
// ./signatures.test.ts pass.
//
// WHAT IS HELD:
//   (A) THE FIGURES, by name and off the plan's own lines (no number is typed): the frame's and the
//       Bombardier's leading edge follow `boss_leading_edge_L` and the Skylord's does not (its card's own);
//       the card's "1 L deep" is that name's figure and its "as S1 gives 1.8 L" the Skylord's; l.155's
//       "1 L deep" is the name's; l.153's "0.8 L from its centre on a 1.6 L body" is the hurt radius of a
//       boss and of a giant, and twice it.
//   (B) ON THE REAL LOOP, the land's first fight of each boss in each form and of each giant, each seed,
//       RIDE_S seconds of the fight, every mark whose owner is the fight (`owner` 'boss'):
//       LOCK: on every tick of its tell a mark has the shape of its first tick.
//       ORIGIN: a lane of FRONT (the Charge, the Twin Charge, the Fuse Roll) starts, on its first tick,
//         the body's hurt radius from the body's middle, and runs straight away from it. PICK
//         (l.153 "the front edge of the boss's body" names no circle; "0.8 L from its centre on a 1.6 L
//         body"): the hurt circle, the one that is 0.8 (src/sim/boss/index.ts l.727, the frame's own pick).
//       CLIPPING: no lane or line of the fight ends beyond the ring wall; the band of a travelling body
//         never lies behind its lane's near end nor beyond its far end, nor off its middle line.
//       LEADING EDGE: the band of a travelling body (TRAVEL) is as wide as its lane, never deeper than its
//         card's leading edge, and as deep as it on some tick where the lane is that long.
//       THE PREMISE, ride by ride: a ride holds, told and run on a lane as long as its leading edge, the
//         travelling bodies of TRAVEL that its body lays by the table LAYS, and no other: so the lines of
//         ORIGIN, of the band and of the leading edge ask in every ride of a body that lays one, and the
//         test says which rides those are.
//       A CARD SAYS SO WHERE IT DIFFERS: every lane or line seen is one of FRONT, or of OWN with the
//         line that places it; a mark of a new name fails here till it is read and put in one of the two.
//
// NOT HELD, and said in the record:
//   - "a shot leaves from the weapon point the body card names": the card names none for the Courtier and
//     the data none (src/sim/boss/marksman.ts l.24, WAITS); the bolts are held to the ring wall only.
//   - A cone from the front edge (the Hook, the Shield Shove, the Scimitar Reave): the far rider of these
//     rides draws none. The Horse-Thief in both forms and the plain Herald lay no mark of the fight here;
//     QUIET names them and the test says when one of them does.
//   - Clipping at a map wall, a pillar or a prop (./pillars.test.ts holds the stones of the Courtyards);
//     "Its travel time is the clipped length divided by the card's pace"; l.156 to l.160.
//   - The Pounce Chain's lanes and the Giant Cut-in's start at the giant's middle, the frame's marked pick
//     (src/sim/boss/index.ts l.2007, "the giant's card names no origin"), not at its front edge: read here
//     as OWN, neither held nor judged; asked of the lead (LAND-7 53).
//   - The Muster Line's mark (card W4, ENEMIES-bosses.md l.522, "over the row's whole path"): locked, and
//     no more is read of it.
//   - WHERE the band of a travelling body is at a moment (its pace): MEASURED, the Swoop's band laid a
//     little ahead of its place on every tick passes here. And a mark with a hole (a Quake Stomp behind a
//     stone of a Courtyard): none is told in these rides, so its lock is not held.
//
// No number of the game is typed: the figures are read by their names, the plan's off its lines.
// LA7_SAY=1 prints each ride.

import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import type { SettingName } from '../../../src/data/index';
import { bombardierKit } from '../../../src/sim/boss/bombardier';
import { kitOf } from '../../../src/sim/boss/kit';
import { skylordKit } from '../../../src/sim/boss/skylord';
import { levelId, ticksOf } from '../../../src/sim/contract/index';
import type { SimData } from '../../../src/sim/contract/index';
import type { HazardShape, LevelId, State } from '../../../src/sim/contract/types';
import { data } from '../../sim/integration/bed';
import { SAY, SEEDS, begin, hands } from './elite-ride';
import { LA7_LOOP_MS } from './limits';
import { land } from './ride';

vi.setConfig({ testTimeout: LA7_LOOP_MS, hookTimeout: LA7_LOOP_MS });

const LEADING: SettingName = 'boss_leading_edge_L';
const BOSS_HURT: SettingName = 'enemy_boss_hurt_radius_L';
const GIANT_HURT: SettingName = 'enemy_giant_hurt_radius_L';

/** The test's own choices, no number of the game: the seconds of a fight that are ridden, the step of the stand-in, how near two lengths are one. */
const RIDE_S = 60;
const STEP = 1;
const EPS = 1e-6;
const near = (a: number, b: number): boolean => Math.abs(a - b) <= EPS;

/** The data with another figure for one name, and its own for every other. A new one at each call. */
function moved(name: SettingName): SimData {
  return new Proxy(data, {
    get(target, key) {
      if (key === 'number') return (asked: SettingName) => target.number(asked) + (asked === name ? STEP : 0);
      const value: unknown = Reflect.get(target, key);
      return typeof value === 'function' ? (value as (...args: unknown[]) => unknown).bind(target) : value;
    },
  });
}

/** The leading edge of each kit that lays a travelling body in this land. */
const frameLead = (d: SimData): number => kitOf(d, land.number).leadingEdgeL;
const rollLead = (d: SimData): number => bombardierKit(d, land.number).roll.leadingL;
const swoopLead = (d: SimData): number => skylordKit(d, land.number).swoop.leadingL;

const PLAN = join(import.meta.dirname, '..', '..', '..', 'game-plan');
/** The one line of a file of the plan that begins so. */
function lineOf(file: string, begins: string): string[] {
  return readFileSync(join(PLAN, file), 'utf8').split('\n').filter((l) => l.startsWith(begins));
}
const figure = (re: RegExp, line: string | undefined, at = 1): number => Number(re.exec(line ?? '')?.[at]);

const CARD_LINE = lineOf(join('boss-cards', 'LA7-gloaming-glade.md'), '- The shared attack rules of section 1');
const ORIGIN_LINE = lineOf('ENEMIES-bosses.md', '- Origin: ');
const TRAVEL_LINE = lineOf('ENEMIES-bosses.md', '- Travel hurt box: ');
const CARD_DEEP = /a leading edge (\d+(?:\.\d+)?) L deep/;
const CARD_S1 = /as S1 gives (\d+(?:\.\d+)?) L/;
const PLAN_DEEP = /(\d+(?:\.\d+)?) L deep at its front/;
const PLAN_FRONT = /\((\d+(?:\.\d+)?) L from its centre on a (\d+(?:\.\d+)?) L body\)/;

describe('l.21, the figures: by their names and off the plan\'s own lines', () => {
  it('the frame\'s and the Bombardier\'s leading edge follow `boss_leading_edge_L`; the Skylord\'s is its card\'s own and does not', () => {
    const name = data.number(LEADING);
    expect(frameLead(data), 'the frame\'s').toBe(name);
    expect(rollLead(data), 'the Bombardier\'s roll').toBe(name);
    expect(frameLead(moved(LEADING)), 'the frame\'s, the name moved').toBe(name + STEP);
    expect(rollLead(moved(LEADING)), 'the Bombardier\'s roll, the name moved').toBe(name + STEP);
    expect(swoopLead(moved(LEADING)), 'the Skylord\'s swoop, the name moved').toBe(swoopLead(data));
    expect(swoopLead(data), 'the Skylord\'s swoop against the name').not.toBe(name);
  });

  // The plan's line with its figures: game-plan/boss-cards/LA7-gloaming-glade.md l.21.
  it('the card holds one line of the shared rules: the figure of its "L deep" is that of `boss_leading_edge_L`, and the figure of its "as S1 gives" that of the Skylord\'s swoop', () => {
    expect(CARD_LINE.length, 'lines of the card that begin so').toBe(1);
    expect(figure(CARD_DEEP, CARD_LINE[0]), 'the card\'s L deep').toBe(data.number(LEADING));
    expect(figure(CARD_S1, CARD_LINE[0]), 'the card\'s S1').toBe(swoopLead(data));
  });

  // The plan's lines with their figures: game-plan/ENEMIES-bosses.md l.155 (the travel hurt box) and l.153 (the origin).
  it('the bosses file holds one line of the travel hurt box and one of the origin: the figure of its "L deep at its front" is that of `boss_leading_edge_L`; that of its "L from its centre", of `enemy_boss_hurt_radius_L` and of `enemy_giant_hurt_radius_L`; that of its "L body", twice it', () => {
    expect(TRAVEL_LINE.length, 'lines that begin "- Travel hurt box: "').toBe(1);
    expect(ORIGIN_LINE.length, 'lines that begin "- Origin: "').toBe(1);
    expect(figure(PLAN_DEEP, TRAVEL_LINE[0]), 'L deep at its front').toBe(data.number(LEADING));
    const from = figure(PLAN_FRONT, ORIGIN_LINE[0]);
    const across = figure(PLAN_FRONT, ORIGIN_LINE[0], 2);
    for (const name of [BOSS_HURT, GIANT_HURT]) {
      expect(data.number(name), `${name} against the line's L from its centre`).toBe(from);
      expect(near(data.number(name) + data.number(name), across), `twice ${name} against the line's L body`).toBe(true);
    }
  });
});

/** The lanes that start at the front edge of their body: the card of each names no other place. */
const FRONT: Record<string, string> = {
  'Breaker Charge': 'card B1, ENEMIES-bosses.md l.260',
  'Twin Charge': 'card B4, l.291: "Charge lane as B1"',
  'Fuse Roll': 'card Bo2, l.386',
};
/** The lanes and lines whose card places them itself, or whose place is another's pick; the line of each. */
const OWN: Record<string, string> = {
  Swoop: 'card S1, ENEMIES-bosses.md l.432: "from ring wall to ring wall ... it starts at the wall behind the Skylord"',
  'Cross Swoop': 'card S4, l.465: "two Stampede lanes forming an X through the rider\'s position"',
  'Pounce Chain': 'card G2, l.638, names no origin; the frame\'s marked pick, src/sim/boss/index.ts l.2007: the giant\'s middle',
  'Giant Cut-in': 'the giant\'s inherited move, ENEMIES-behaviours.md l.155; the same pick of the frame: the giant\'s middle',
  'Tracking Burst': 'a shot, l.153: the weapon point the body card names; none is named (src/sim/boss/marksman.ts l.24)',
  'Bolt Wall': 'a shot, as the Tracking Burst; card M4, l.349',
  'Muster Line': 'card W4, l.522: "over the row\'s whole path"',
};
/** The travelling bodies, and where the depth of the leading edge of each is read. */
const TRAVEL: Record<string, () => number> = {
  'Breaker Charge': () => frameLead(data),
  'Twin Charge': () => frameLead(data),
  'Fuse Roll': () => rollLead(data),
  Swoop: () => swoopLead(data),
  'Cross Swoop': () => swoopLead(data),
};
/** The marks that are not held to the ring wall here: the Muster Line's is the row's whole path (card W4). */
const PAST_THE_RING = new Set(['Muster Line']);
/** The bodies that lay no mark of the fight with the far rider of these rides. */
const QUIET = new Set(['Hob Horse-Thief', 'Dread Hob Horse-Thief', 'Hollow Herald']);
/**
 * The travelling bodies of TRAVEL that each body lays in these rides: by its card the Boggart is a Breaker, the Duchess
 * a Bombardier, the Moth a Skylord (boss-cards/LA7-gloaming-glade.md l.33, l.89, l.117), and MEASURED in these rides,
 * each seed. A body with no row here lays none; a ride that says otherwise fails at THE PREMISE till its row is put right.
 */
const LAYS: Record<string, string[]> = {
  'Briar Boggart': ['Breaker Charge'],
  'Dread Briar Boggart': ['Breaker Charge', 'Twin Charge'],
  'Spore Duchess': ['Fuse Roll'],
  'Dread Spore Duchess': ['Fuse Roll'],
  'Death\'s-Head Moth': ['Swoop'],
  'Dread Death\'s-Head Moth': ['Cross Swoop', 'Swoop'],
};

interface Line {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
  half: number;
}
/** A lane or a line as its near end, its far end and its half width; null for a shape that is neither. */
function lineOfShape(shape: HazardShape): Line | null {
  const s = shape.kind === 'holed' ? shape.of : shape;
  if (s.kind === 'box') return { x0: s.x - s.hx, y0: s.y - s.hy, x1: s.x + s.hx, y1: s.y + s.hy, half: s.w };
  if (s.kind === 'capsule') return { x0: s.x0, y0: s.y0, x1: s.x1, y1: s.y1, half: s.r };
  return null;
}
const lengthOf = (l: Line): number => Math.hypot(l.x1 - l.x0, l.y1 - l.y0);

interface Mark {
  attack: string;
  /** The tick of the ride it was first seen on, and its phase then. */
  first: number;
  phase: string;
  /** Its shape on that tick, as text, and as a lane or line. */
  shape: string;
  line: Line | null;
  /** The ticks it was a tell, and those of them on which its shape was not its first. */
  tells: number;
  strayed: number;
  /** On its first tick: how far its near end lay from the body's middle, the body's hurt radius, how straight away from the body it ran (1: straight), how far past the ring wall its far end lay. */
  fromBody: number;
  hurtR: number;
  away: number;
  pastRing: number;
  /** Live, as a box on its lane: the ticks, the deepest band, the furthest it lay behind the near end, beyond the far end and off the middle line, and the most its half width differed. */
  lives: number;
  deep: number;
  behind: number;
  beyond: number;
  off: number;
  wide: number;
}

interface Where {
  level: LevelId;
  fight: number;
  atS: number;
  body: string;
}
/** The land's first fight of each boss in each form and of each giant; the lord is left out. */
const WHERES: Where[] = (() => {
  const seen = new Set<string>();
  const out: Where[] = [];
  for (const row of land.levels) {
    const level = levelId({ land: land.number, level: row.level });
    data.level(level).fights.forEach((f, fight) => {
      const r = f.row as { body?: string; lord?: boolean };
      if (r.lord === true || r.body === undefined || seen.has(r.body)) return;
      seen.add(r.body);
      out.push({ level, fight, atS: f.atS, body: r.body });
    });
  }
  return out;
})();

interface Ride {
  ticks: number;
  marks: Mark[];
  ended: string;
}

function ride(where: Where, seed: number): Ride {
  const { sim, bed, cap } = begin({ level: where.level, atS: where.atS }, seed);
  const state: State = sim.state;
  const out: Ride = { ticks: 0, marks: [], ended: '' };
  const byId = new Map<number, Mark>();
  let id = -1;
  let steps = 0;
  while (state.run.end === null && steps < cap && out.ended === '') {
    hands(state, id);
    sim.step(bed.inputs(state));
    steps += 1;
    const fight = state.boss;
    if (id < 0) {
      if (fight === null || fight.fight !== where.fight) continue;
      const came = state.enemies.find((e) => (e.form === 'boss' || e.form === 'giant') && !e.gone);
      if (came === undefined) continue;
      id = came.id;
    }
    const body = state.enemies.find((e) => e.id === id);
    if (body === undefined || body.gone) {
      out.ended = 'the body is gone';
      break;
    }
    out.ticks += 1;
    for (const h of state.hazards) {
      if (h.owner !== 'boss') continue;
      const text = JSON.stringify(h.shape);
      const now = lineOfShape(h.shape);
      let m = byId.get(h.id);
      if (m === undefined) {
        m = { attack: h.attack, first: out.ticks, phase: h.phase, shape: text, line: now, tells: 0, strayed: 0, fromBody: 0, hurtR: body.hurtRadius, away: 0, pastRing: 0, lives: 0, deep: 0, behind: 0, beyond: 0, off: 0, wide: 0 };
        if (now !== null) {
          const length = lengthOf(now);
          m.fromBody = Math.hypot(now.x0 - body.pos.x, now.y0 - body.pos.y);
          m.away = length > 0 && m.fromBody > 0 ? ((now.x0 - body.pos.x) * (now.x1 - now.x0) + (now.y0 - body.pos.y) * (now.y1 - now.y0)) / (m.fromBody * length) : 0;
          const ring = fight?.ring ?? null;
          m.pastRing = ring === null ? Number.POSITIVE_INFINITY : Math.hypot(now.x1 - ring.x, now.y1 - ring.y) - ring.r;
        }
        byId.set(h.id, m);
        out.marks.push(m);
      }
      if (h.phase === 'tell') {
        m.tells += 1;
        if (text !== m.shape) m.strayed += 1;
      } else if (h.phase === 'live' && m.line !== null && now !== null && TRAVEL[m.attack] !== undefined) {
        const lane = m.line;
        const length = lengthOf(lane);
        const ux = (lane.x1 - lane.x0) / length;
        const uy = (lane.y1 - lane.y0) / length;
        const along = (x: number, y: number): number => (x - lane.x0) * ux + (y - lane.y0) * uy;
        const across = (x: number, y: number): number => Math.abs((x - lane.x0) * uy - (y - lane.y0) * ux);
        const a = along(now.x0, now.y0);
        const b = along(now.x1, now.y1);
        m.lives += 1;
        m.deep = Math.max(m.deep, Math.abs(b - a));
        m.behind = Math.max(m.behind, -Math.min(a, b));
        m.beyond = Math.max(m.beyond, Math.max(a, b) - length);
        m.off = Math.max(m.off, across(now.x0, now.y0), across(now.x1, now.y1));
        m.wide = Math.max(m.wide, Math.abs(now.half - lane.half));
      }
    }
    if (out.ticks >= ticksOf(RIDE_S)) out.ended = 'the ride\'s seconds';
  }
  if (out.ended === '') out.ended = state.run.end === null ? 'the level\'s length' : `the run ended: ${state.run.end}`;
  if (SAY) {
    const sum = new Map<string, { n: number; tells: number; strayed: number; lives: number; deep: number; from: number[]; past: number }>();
    for (const m of out.marks) {
      const k = `${m.attack}|${m.line === null ? 'round' : 'line'}`;
      const s = sum.get(k) ?? { n: 0, tells: 0, strayed: 0, lives: 0, deep: 0, from: [Number.POSITIVE_INFINITY, 0], past: Number.NEGATIVE_INFINITY };
      s.n += 1;
      s.tells += m.tells;
      s.strayed += m.strayed;
      s.lives += m.lives;
      s.deep = Math.max(s.deep, m.deep);
      s.from = [Math.min(s.from[0]!, m.fromBody), Math.max(s.from[1]!, m.fromBody)];
      s.past = Math.max(s.past, m.pastRing);
      sum.set(k, s);
    }
    console.log(JSON.stringify({ level: where.level, body: where.body, seed, ticks: out.ticks, ended: out.ended, marks: [...sum] }));
  }
  return out;
}

const rides = new Map<string, Ride>();
const rideOf = (where: Where, seed: number): Ride => {
  const key = `${where.level}|${where.fight}|${seed}`;
  let r = rides.get(key);
  if (r === undefined) {
    r = ride(where, seed);
    rides.set(key, r);
  }
  return r;
};
const all = (): Mark[] => WHERES.flatMap((where) => SEEDS.flatMap(({ seed }) => rideOf(where, seed).marks));
const say = (m: Mark): string => `${m.attack}, first seen on tick ${m.first} of the fight`;

describe('l.21 on the real loop: "hold on every card"', () => {
  it('the rides hold a tell and a live band of every travelling body of TRAVEL, and a lane of every name of FRONT', () => {
    const marks = all();
    // A name of FRONT is a travelling body: asked of the rides, where the band of a lane is read for a name of TRAVEL alone.
    for (const attack of Object.keys(FRONT)) expect(marks.filter((m) => m.attack === attack && m.lives > 0).length, `${attack} of FRONT is a travelling body: its lanes run`).toBeGreaterThan(0);
    for (const attack of Object.keys(TRAVEL)) {
      expect(marks.filter((m) => m.attack === attack && m.line !== null && m.tells > 0).length, `${attack}: lanes told`).toBeGreaterThan(0);
      expect(marks.filter((m) => m.attack === attack && m.lives > 0).length, `${attack}: lanes run`).toBeGreaterThan(0);
    }
  });

  it('a card says so where it differs: every lane or line seen is of FRONT, or of OWN with the line that places it, and of one alone', () => {
    const seen = new Set(all().filter((m) => m.line !== null).map((m) => m.attack));
    for (const attack of seen) {
      const places = (FRONT[attack] === undefined ? 0 : 1) + (OWN[attack] === undefined ? 0 : 1);
      expect(places, `${attack}: a lane or line of the fight, in FRONT or in OWN`).toBe(1);
    }
    for (const attack of [...Object.keys(FRONT), ...Object.keys(OWN)]) expect(seen.has(attack), `${attack}: seen in the rides`).toBe(true);
  });

  describe.each(WHERES)('$body, $level', (where) => {
    it.each(SEEDS)('$name: the fight is come to; its marks are read, or it is of QUIET and lays none', ({ seed }) => {
      const r = rideOf(where, seed);
      expect(r.ticks, 'ticks of the fight ridden').toBeGreaterThan(0);
      expect(['the ride\'s seconds', 'the body is gone'], r.ended).toContain(r.ended);
      if (QUIET.has(where.body)) expect(r.marks.length, 'marks of a body of QUIET: take it out of QUIET').toBe(0);
      else expect(r.marks.filter((m) => m.tells > 1).length, 'marks told on a tick behind their first, where LOCK asks').toBeGreaterThan(0);
    });

    it.each(SEEDS)('$name, THE PREMISE: the ride holds, told and run on a lane as long as its leading edge, the travelling bodies of its row of LAYS, and no other', ({ seed }) => {
      const r = rideOf(where, seed);
      const lays = [...(LAYS[where.body] ?? [])].sort();
      const names = (held: (m: Mark) => boolean): string[] => [...new Set(r.marks.filter((m) => TRAVEL[m.attack] !== undefined && held(m)).map((m) => m.attack))].sort();
      expect(names((m) => m.line !== null && m.tells > 0), 'the travelling bodies told in this ride, against the row of LAYS').toEqual(lays);
      expect(names((m) => m.lives > 0), 'the travelling bodies run in this ride, against the row of LAYS').toEqual(lays);
      expect(names((m) => m.line !== null && m.lives > 0 && lengthOf(m.line) >= TRAVEL[m.attack]!()), 'the travelling bodies run on a lane as long as their leading edge, against the row of LAYS').toEqual(lays);
    });

    it.each(SEEDS)('$name, LOCK: on every tick of its tell each mark has the shape of its first tick', ({ seed }) => {
      for (const m of rideOf(where, seed).marks) expect(m.strayed, `${say(m)}: ticks of its ${m.tells} of tell with another shape`).toBe(0);
    });

    it.each(SEEDS)('$name, ORIGIN: a lane of FRONT starts the body\'s hurt radius from its middle and runs straight away from it', ({ seed }) => {
      for (const m of rideOf(where, seed).marks) {
        if (FRONT[m.attack] === undefined || m.line === null) continue;
        expect(m.phase, `${say(m)}: its phase when first seen`).toBe('tell');
        expect(near(m.fromBody, m.hurtR), `${say(m)}: its near end ${m.fromBody} from the body's middle, the hurt radius ${m.hurtR}`).toBe(true);
        expect(near(m.away, 1), `${say(m)}: how straight away from the body it runs, ${m.away}`).toBe(true);
      }
    });

    it.each(SEEDS)('$name, CLIPPING: no lane or line ends beyond the ring wall; a travelling body\'s band stays on its lane, between its two ends', ({ seed }) => {
      for (const m of rideOf(where, seed).marks) {
        if (m.line === null) continue;
        if (!PAST_THE_RING.has(m.attack)) expect(m.pastRing, `${say(m)}: its far end past the ring wall`).toBeLessThanOrEqual(EPS);
        if (m.lives === 0) continue;
        expect(m.behind, `${say(m)}: the band behind the lane's near end`).toBeLessThanOrEqual(EPS);
        expect(m.beyond, `${say(m)}: the band beyond the lane's far end`).toBeLessThanOrEqual(EPS);
        expect(m.off, `${say(m)}: the band off the lane's middle line`).toBeLessThanOrEqual(EPS);
      }
    });

    it.each(SEEDS)('$name, LEADING EDGE: the band is as wide as the lane, never deeper than the card\'s leading edge, and as deep where the lane is that long', ({ seed }) => {
      for (const m of rideOf(where, seed).marks) {
        const deep = TRAVEL[m.attack];
        if (deep === undefined || m.line === null || m.lives === 0) continue;
        expect(m.wide, `${say(m)}: the band's half width against the lane's`).toBeLessThanOrEqual(EPS);
        expect(m.deep, `${say(m)}: the deepest band`).toBeLessThanOrEqual(deep() + EPS);
        if (lengthOf(m.line) >= deep()) expect(m.deep, `${say(m)}: the deepest band of a lane ${lengthOf(m.line)} long`).toBeGreaterThanOrEqual(deep() - EPS);
      }
    });
  });
});
