// LAND 5, the clause by clause read of the six boss cards against rides of the real loop: what each clause
// asks of a fight the watch wrote down (./boss-watch.ts). The ride files (boss-cards-ride-<n>.test.ts) call
// `bossCardsRide`, one level a file, so that the rides run side by side; boss-cards-cover.test.ts holds that
// the rides show every card in both its forms.
//
// The plan: game-plan/boss-cards/LA5-frostpeak-pass.md, the six cards of the land's bosses (the table of each:
// Attack, Kit card, Recovery poses, Mark, Overrides; and its lines Signature, Sees, Happens, Can do, Never,
// Stronger form), with the lines of game-plan/ENEMIES-bosses.md the cards stand on: l.134 (the loop: a rest
// after each attack, an opening at its end, a trigger in the place of the next rest), l.135 (the land's rest),
// l.138 (the opening), l.146 and l.158 (the first loop's longer tells), l.153 (a mark is drawn up to a wall),
// l.161 (a stun clears the marks not yet live), l.162 ("Triggers come before rests and never cut a tell
// short."), and the kits' own lines where a clause names them.
//
// The rides: the fewest levels of the land that show every card in both its forms, each ridden ONCE from its
// first step on every real module by the rider the land's tables were made by (./ride.ts), to the end of the
// last fight that is asked for. One clause, one test, on every fight of the card the rides show.
//
// HOW A CLAUSE IS HELD. What a card does on every loop (its tells, its marks, its recoveries, the stronger
// form's added attack) must be SHOWN by the ride and is held on every time it is shown. What a card does only
// where the rider stands or strikes just so (a range, a trigger, a stagger) is held WHERE THE RIDE SHOWS IT:
// a ride moves with any change of the sim, and a test that asked for a stagger would ask the rider for it.
// work/reports/land-5.md names what the measured rides showed.
//
// A length is read from the act's own clock (`since` to `until`): a Freeze moves both on alike (LR67) and the
// length stands; an act a blow began (a beat of the signature) is first seen a step after its `since`.
//
// NOT HELD HERE: the look of anything (the lead's order: free of the look for now); a hit taken by the rider
// (the kept-alive rider of the tables); the way-out check of a mark (the roles' and the frame's own tests);
// the order of a role's loop and its ranges (tests/sim/boss/, the roles' builder's); the Muster Line's row and
// aisle (W4, the Warlord kit's own test); the Ettin's second quarrel in a loop, which no measured ride showed.
// The second lane of Twin Avalanche and the Frostbow's rebound stagger, which no ride of the test rider's own
// showed, are held on STEERED rides (bossCardsSteered, at this file's end): twin-second-lane.test.ts (the
// keeper's row O2496) and frostbow-rebound.test.ts (O2497), each with every clause of its card as well.
//
// No number of the game is typed: every number is read from the card's own cells in the data, from the
// settings by name, or from the fight. The numbers of this file are its own: places of a list, turns of a
// circle, a slack of a float.
import { readdirSync } from 'node:fs';
import { beforeAll, describe, expect, it } from 'vitest';
import type { DamageClass, HazardShape, LevelId, Vec } from '../../../src/sim/contract/index';
import { kitCards } from '../../../src/data/kit-cards';
import { ticksOf } from '../../../src/sim/index';
import type { Act, Fight, Mark, Tock } from './boss-watch';
import { watchBosses } from './boss-watch';
import { RIDE_LIMIT_MS, landData } from './ride';
import type { Steer } from './ride';

export const LAND = 5;
const CARD_FILE = 'game-plan/boss-cards/LA5-frostpeak-pass.md';

export const ETTIN = 'Avalanche Ettin';
export const FROSTBOW = 'Frostbow Draugr';
const MORTARMAN = 'Icebound Mortarman';
const MATRIARCH = 'Crag Wyvern Matriarch';
const MAMMOTH = 'Mammoth Bull';
const SLED = 'Draugr Sled-Robber';

/** The signatures' names, as the cards write them: the name a mark of a signature is made under. */
export const QUARREL = 'Two-Head Quarrel';
export const RICOCHET = 'Wall-Shatter Ricochet';
const BREATH = 'Interruptible Frost Breath';
const CREW = 'Platform Crew';
const SHATTER = 'Shatter Shards';

/** A slack of a float, in L, in radians and in degrees: no number of the game. */
export const SLACK = 1e-6;
/** The arithmetic's width for a bearing read back from a line's two ends, in degrees, and for a place on the ring's wall. */
const NEAR_DEG = 1e-4;
const TURN = 360;

type Setting = Parameters<typeof landData.number>[0];
export const num = (name: Setting): number => landData.number(name);
export const T = (seconds: number): number => ticksOf(seconds);
export const dist = (a: Vec, b: Vec): number => Math.hypot(a.x - b.x, a.y - b.y);
const rad = (deg: number): number => (deg * Math.PI) / (TURN / 2);
export const deg = (r: number): number => (r * (TURN / 2)) / Math.PI;
/** The turn from one bearing to another, in degrees, in (-180, 180]. */
export function turn(from: number, to: number): number {
  let a = (to - from) % TURN;
  if (a > TURN / 2) a -= TURN;
  if (a <= -TURN / 2) a += TURN;
  return a;
}
export const lengthOf = (a: Act): number => a.until - a.since;

type Capsule = Extract<HazardShape, { kind: 'capsule' }>;
type Circle = Extract<HazardShape, { kind: 'circle' }>;
type Sector = Extract<HazardShape, { kind: 'sector' }>;
/**
 * A lane's line: a capsule as it is, and the contract's box (the card's rectangle a lane hurts by) read as
 * the capsule that lies in it, its two round ends drawn in by its half width, or laid across it where it is
 * shorter than it is wide. No other shape is a line.
 */
export function laneLine(shape: HazardShape): Capsule | null {
  if (shape.kind === 'capsule') return shape;
  if (shape.kind !== 'box') return null;
  const half = Math.hypot(shape.hx, shape.hy);
  if (!(half > 0)) return { kind: 'capsule', x0: shape.x, y0: shape.y, x1: shape.x, y1: shape.y, r: 0 };
  const ux = shape.hx / half;
  const uy = shape.hy / half;
  if (half >= shape.w) {
    const reach = half - shape.w;
    return { kind: 'capsule', x0: shape.x - ux * reach, y0: shape.y - uy * reach, x1: shape.x + ux * reach, y1: shape.y + uy * reach, r: shape.w };
  }
  const reach = shape.w - half;
  return { kind: 'capsule', x0: shape.x + uy * reach, y0: shape.y - ux * reach, x1: shape.x - uy * reach, y1: shape.y + ux * reach, r: half };
}
export function capsule(m: Mark): Capsule {
  const line = laneLine(m.shape);
  if (!line) throw new Error(`${m.attack}: a ${m.shape.kind}, no line`);
  return line;
}
type Box = Extract<HazardShape, { kind: 'box' }>;
/** A lane that hurts as its card's rectangle (the boss roles' row O783): what hurts is the contract's box. */
export function boxOf(m: Mark): Box {
  if (m.shape.kind !== 'box') throw new Error(`${m.attack}: a ${m.shape.kind}, no rectangle`);
  return m.shape;
}
/** The two ends of a box's middle line, and the way it runs in degrees. */
const endsOf = (b: Box): [Vec, Vec] => [{ x: b.x - b.hx, y: b.y - b.hy }, { x: b.x + b.hx, y: b.y + b.hy }];
const wayOfBox = (b: Box): number => deg(Math.atan2(b.hy, b.hx));
function circle(m: Mark): Circle {
  if (m.shape.kind !== 'circle') throw new Error(`${m.attack}: a ${m.shape.kind}, no ring`);
  return m.shape;
}
function sector(m: Mark): Sector {
  if (m.shape.kind !== 'sector') throw new Error(`${m.attack}: a ${m.shape.kind}, no cone`);
  return m.shape;
}
export const bearingOf = (c: Capsule): number => deg(Math.atan2(c.y1 - c.y0, c.x1 - c.x0));
export const reachOf = (c: Capsule): number => Math.hypot(c.x1 - c.x0, c.y1 - c.y0);

/** A line of a card as it was laid: where it begins, the way it runs (in degrees, and as a unit), how long and how wide it is. */
export interface Line { from: Vec; u: Vec; bearing: number; long: number; wide: number }
/**
 * A lane read ALONG ITS AIM, however short: the contract's box runs the way of its half vector from its near
 * end to its far end, `w` half its width (src/sim/contract/state.ts, shapeBox: "a lane from where it starts
 * to where it ends"); a capsule runs from its first end to its second, its round ends counted in. A lane a
 * solid cut shorter than it is wide is a lane all the same (tests/sim/boss/charge-short-lane.test.ts: a lane
 * of the front that hurts and more "is told with its clipped length"), which `laneLine` above lays across.
 * Null for a shape that has no way: no box and no capsule, or one of no length.
 */
export function laneRun(shape: HazardShape): Line | null {
  if (shape.kind === 'box') {
    const half = Math.hypot(shape.hx, shape.hy);
    if (!(half > 0)) return null;
    const u = { x: shape.hx / half, y: shape.hy / half };
    return { from: { x: shape.x - shape.hx, y: shape.y - shape.hy }, u, bearing: deg(Math.atan2(u.y, u.x)), long: 2 * half, wide: 2 * shape.w };
  }
  if (shape.kind === 'capsule') {
    const reach = Math.hypot(shape.x1 - shape.x0, shape.y1 - shape.y0);
    if (!(reach > 0)) return null;
    const u = { x: (shape.x1 - shape.x0) / reach, y: (shape.y1 - shape.y0) / reach };
    return { from: { x: shape.x0 - u.x * shape.r, y: shape.y0 - u.y * shape.r }, u, bearing: deg(Math.atan2(u.y, u.x)), long: reach + 2 * shape.r, wide: 2 * shape.r };
  }
  return null;
}
/**
 * The line a mark stands in for, read back from its capsule by the stand-in's own rule (src/sim/boss/role.ts,
 * boltOn): a line at least as long as it is wide lies along its capsule, the capsule's rims on its two ends;
 * a line the wall cut SHORTER than its width lies ACROSS its capsule, half its length the capsule's radius.
 * `wide` is the width the card names for the line: it tells the two apart.
 */
export function lineOf(m: Mark, wide: number): Line {
  const s = capsule(m);
  const reach = reachOf(s);
  const along = Math.abs(2 * s.r - wide) <= SLACK;
  if (along) {
    const u = reach > 0 ? { x: (s.x1 - s.x0) / reach, y: (s.y1 - s.y0) / reach } : { x: 1, y: 0 };
    return { from: { x: s.x0 - u.x * s.r, y: s.y0 - u.y * s.r }, u, bearing: deg(Math.atan2(u.y, u.x)), long: reach + 2 * s.r, wide: 2 * s.r };
  }
  // Across: the capsule runs a quarter turn on from the line's way, about the line's middle.
  const v = reach > 0 ? { x: (s.x1 - s.x0) / reach, y: (s.y1 - s.y0) / reach } : { x: 0, y: 1 };
  const u = { x: v.y, y: -v.x };
  const mid = { x: (s.x0 + s.x1) / 2, y: (s.y0 + s.y1) / 2 };
  return { from: { x: mid.x - u.x * s.r, y: mid.y - u.y * s.r }, u, bearing: deg(Math.atan2(u.y, u.x)), long: 2 * s.r, wide: reach + 2 * s.r };
}

/** The id of the catalogue's row that shows this name. */
function idOf(shown: string): string {
  for (const group of Object.values(landData.tables.catalogue)) {
    for (const [id, row] of Object.entries(group.items)) if (row['Shown name']?.raw === shown) return id;
  }
  throw new Error(`The catalogue shows no ${shown}`);
}

// ---------------------------------------------------------------------------------------------------
// The card's table, read from the data's cells

interface Recovery { ticks: number; open: boolean }
export interface Row {
  attack: string;
  code: string;
  kitName: string;
  /** The words of the Kit card cell in its brackets. */
  kit: string;
  stronger: boolean;
  tellS: number;
  classes: DamageClass[];
  mark: string;
  recovery: Recovery[];
  /** "continues running": the card gives no recovery. */
  runsOn: boolean;
  /** The kit's own When names no range ("any range"): the row is played on every loop. */
  everyLoop: boolean;
}

const cardsOfLand = landData.tables.bossCards[`LA${LAND}` as keyof typeof landData.tables.bossCards];

function first(re: RegExp, text: string, what: string): string[] {
  const m = re.exec(text);
  if (!m) throw new Error(`${CARD_FILE}: no ${what} in "${text}"`);
  return m.slice(1);
}
const maybe = (re: RegExp, text: string): string[] | null => re.exec(text)?.slice(1) ?? null;

/** The rows of a card of the land, by its place in the land's list. */
export function rowsOf(card: number): Row[] {
  const c = cardsOfLand[card];
  if (!c) throw new Error(`${CARD_FILE}: no card at place ${card}`);
  return c.tables[0]!.rows.map((r) => {
    const cell = (r['Kit card'] as { raw: string }).raw;
    const [code, kitName, kit] = first(/^(\w+) ([^(]+) \((.*)\)$/s, cell, 'kit card') as [string, string, string];
    const [tell] = first(/(\d+(?:\.\d+)?) s tells?\b/, kit, 'tell') as [string];
    const recoveryCell = (r['Recovery poses'] as { raw: string }).raw;
    const [inBrackets] = first(/\(([^)]*)\)/, recoveryCell, 'recovery') as [string];
    const recovery = [...inBrackets.matchAll(/(\d+(?:\.\d+)?) s( open)?/g)].map((m) => ({ ticks: T(Number(m[1])), open: m[2] !== undefined }));
    const when = (kitCards as Record<string, { fields: Record<string, { raw: string }> }>)[code]?.fields['When']?.raw;
    return {
      attack: (r['Attack'] as { raw: string }).raw,
      code,
      kitName: kitName.trim(),
      kit,
      stronger: /stronger form/.test(kit),
      tellS: Number(tell),
      classes: [...kit.matchAll(/\b(Graze|Hit|Heavy)\b/g)].map((m) => m[1] as DamageClass),
      mark: (r['Mark'] as { raw: string }).raw,
      recovery,
      runsOn: /continues running/.test(inBrackets),
      everyLoop: when !== undefined && /\bany range\b/.test(when) && !/skipped/.test(when),
    };
  });
}

// ---------------------------------------------------------------------------------------------------
// A fight, read by its casts

/** One playing of a row: its tells and strikes as they follow each other, the act after them, its marks. */
export interface Cast { tells: Act[]; strikes: Act[]; first: Act; after: Act | undefined; marks: Mark[]; loop: number }

const tocks = new WeakMap<Fight, Map<number, Tock>>();
export function tockAt(f: Fight, tick: number): Tock | undefined {
  let map = tocks.get(f);
  if (!map) { map = new Map(f.ticks.map((t) => [t.tick, t])); tocks.set(f, map); }
  return map.get(tick);
}
/** The boss's marks of the fight itself: made from the tick its ring locked. */
export const bossMarks = (f: Fight): Mark[] => f.marks.filter((m) => m.owner === 'boss' && f.lockedAt !== null && m.at >= f.lockedAt);
export const told = (m: Mark): number => m.tellAt ?? m.at;

export function castsOf(f: Fight, row: Row): Cast[] {
  const out: Cast[] = [];
  let cur: Cast | null = null;
  for (const a of f.acts) {
    if (a.card === row.code && (a.state === 'tell' || a.state === 'strike')) {
      if (cur === null) { cur = { tells: [], strikes: [], first: a, after: undefined, marks: [], loop: a.loop }; out.push(cur); }
      (a.state === 'tell' ? cur.tells : cur.strikes).push(a);
    } else if (cur !== null) {
      cur.after = a;
      cur = null;
    }
  }
  const marks = bossMarks(f).filter((m) => m.card === row.code);
  out.forEach((c, i) => {
    const end = out[i + 1]?.first.at ?? Number.POSITIVE_INFINITY;
    c.marks = marks.filter((m) => m.at >= c.first.at && m.at < end);
  });
  return out;
}
/** A cast the fight went on after. */
export const whole = (c: Cast): boolean => c.after !== undefined;

/** The acts of the fight that stand open for this long (a stagger of a setting's length). */
export function openActs(f: Fight, seconds: number): Act[] {
  return f.acts.filter((a) => a.open && a.state === 'move' && lengthOf(a) === T(seconds));
}

// ---------------------------------------------------------------------------------------------------
// The clauses

export interface Clause { name: string; hold: (f: Fight) => void }

export const FIRST_LOOP = (): number => num('boss_first_loop_extra_tell_s');
const REST = (): number => {
  const rest = landData.numbers('boss_rest_by_land_s')[LAND - 1];
  if (rest === undefined) throw new Error('boss_rest_by_land_s holds no rest for the land');
  return T(rest);
};

/** The open staggers a card's signature and its kit may put in the place of a recovery, by their settings. */
const STAGGERS: Record<string, { open: Setting[]; shut: Setting[] }> = {
  [ETTIN]: { open: ['ettin.quarrel_open_s'], shut: [] },
  [FROSTBOW]: { open: ['frostbow.rebound_stun_s'], shut: [] },
  [MORTARMAN]: { open: ['mortarman.boxed_open_s', 'bombardier.self_blast_stun_s'], shut: [] },
  [MATRIARCH]: { open: ['matriarch.breath_interrupt_open_s'], shut: [] },
  [MAMMOTH]: { open: ['mammoth.platform_stagger_s'], shut: [] },
  [SLED]: { open: ['sled.cut_loose_open_s'], shut: ['sled.cut_loose_tell_s'] },
};

function staggered(card: string, a: Act): boolean {
  const s = STAGGERS[card];
  if (!s) return false;
  const length = lengthOf(a);
  return a.open ? s.open.some((n) => T(num(n)) === length) : s.shut.some((n) => T(num(n)) === length);
}

/** The clause of the Mark cell: what the row's marks are, as the cell's own words measure them. */
function markClause(card: string, row: Row): ((f: Fight, casts: Cast[]) => void) | null {
  const cell = row.mark;
  const lane = maybe(/(\d+(?:\.\d+)?)x(\d+(?:\.\d+)?) L/, cell);
  if (lane) {
    const [wide, long] = lane.map(Number) as [number, number];
    const endRing = maybe(/\+ (\d+(?:\.\d+)?) L Landing ring at end/, cell);
    const twice = /^Two /.test(cell);
    return (f, casts) => {
      for (const c of casts) {
        const lanes = c.marks.filter((m) => m.kind === 'lane');
        expect(lanes.length, `${row.attack}: the lanes of one cast`).toBeLessThanOrEqual(twice ? 2 : 1);
        if (whole(c)) expect(lanes.length, `${row.attack}: a cast played out shows its lane`).toBeGreaterThanOrEqual(1);
        for (const m of lanes) {
          // The lane is the drawn box; what hurts lies inside it, no wider: a rectangle where the role lays
          // the lane (the boss roles' row O783: a lane hurts as its card's rectangle, to its corners), a
          // capsule where the frame lays it (src/sim/boss/lane.ts, the Breaker's charge: the stand-in still).
          expect(m.box!.w, `${row.attack}: half the drawn lane's width`).toBeCloseTo(wide / 2, 6);
          expect(m.shape.kind === 'box' ? m.shape.w : capsule(m).r, `${row.attack}: half the width of what hurts in the lane`).toBeLessThanOrEqual(wide / 2 + SLACK);
          // l.153: "a mark that would pass the ring wall, a map wall or a solid block is drawn only up to it".
          expect(2 * Math.hypot(m.box!.hx, m.box!.hy), `${row.attack}: the drawn lane's length`).toBeLessThanOrEqual(long + SLACK);
        }
        const rings = c.marks.filter((m) => m.shape.kind === 'circle');
        if (!endRing) { expect(rings.length, `${row.attack}: no ring`).toBe(0); continue; }
        expect(rings.length, `${row.attack}: the end rings of one cast`).toBeLessThanOrEqual(1);
        for (const m of rings) {
          const box = lanes[0]!.box!;
          const ends = [{ x: box.x + box.hx, y: box.y + box.hy }, { x: box.x - box.hx, y: box.y - box.hy }];
          expect(circle(m).r, `${row.attack}: the end ring's radius`).toBeCloseTo(Number(endRing[0]), 6);
          expect(Math.min(...ends.map((e) => dist(e, circle(m)))), `${row.attack}: the end ring stands at the lane's end`).toBeLessThanOrEqual(SLACK);
        }
      }
      void f;
    };
  }
  const stampede = maybe(/Stampede lanes?[^,]*, (\d+(?:\.\d+)?) L wide/, cell);
  if (stampede) {
    const wide = Number(stampede[0]);
    const twice = /^Two /.test(cell);
    return (f, casts) => {
      for (const c of casts) {
        expect(c.marks.length, `${row.attack}: the lanes of one cast`).toBeLessThanOrEqual(twice ? 2 : 1);
        if (whole(c)) expect(c.marks.length, `${row.attack}: a cast played out shows ${twice ? 'both lanes' : 'its lane'}`).toBe(twice ? 2 : 1);
        for (const m of c.marks) {
          const s = boxOf(m);
          expect(m.kind, `${row.attack}: a Stampede lane`).toBe('stampede');
          expect(s.w, `${row.attack}: half the lane's width`).toBeCloseTo(wide / 2, 6);
          // "wall to wall": each end of the lane's middle line stands within the lane's half width of the wall.
          for (const end of endsOf(s)) {
            const short = f.ring!.r - dist(end, f.ring!);
            expect(short, `${row.attack}: an end's distance short of the ring's wall`).toBeGreaterThanOrEqual(-SLACK);
            expect(short, `${row.attack}: an end's distance short of the ring's wall`).toBeLessThanOrEqual(wide / 2 + SLACK);
          }
        }
        if (twice && c.marks.length === 2) {
          const [a, b] = c.marks as [Mark, Mark];
          // "in an X": the two cross. "non-overlapping tells": the second's tell begins when the first's has ended.
          expect(Math.abs(Math.sin(rad(turn(wayOfBox(boxOf(a)), wayOfBox(boxOf(b)))))), `${row.attack}: the lanes cross`).toBeGreaterThan(SLACK);
          expect(told(b), `${row.attack}: the second lane's tell begins after the first's`).toBeGreaterThanOrEqual(a.liveAt);
          expect(b.preview || b.at >= a.liveAt, `${row.attack}: the second lane, seen before its tell, is a preview`).toBe(true);
        }
      }
    };
  }
  const bolts = maybe(/^(\d+) Bolt lines/, cell);
  if (bolts) {
    const count = Number(bolts[0]);
    const fan = maybe(/(\d+) deg fan/, cell);
    const wide = maybe(/(\d+(?:\.\d+)?) L wide/, cell);
    const slots = maybe(/(\d+) even slots/, cell);
    const backward = /backward/.test(cell);
    return (f, casts) => {
      let full = 0;
      for (const c of casts) {
        expect(c.marks.length, `${row.attack}: the lines of one cast`).toBeLessThanOrEqual(count);
        if (c.marks.length === count) full += 1;
        // A line is read back from its stand-in (lineOf), as a shard's is: one the wall cut shorter than its width lies
        // across its capsule, and the capsule's own radius and way are then half its length and a quarter turn off
        // (seen on the real loop, the steered ride of LA5.7 on the riders' head: a Rime Bead cut to less than its width).
        for (const m of c.marks) if (wide) expect(lineOf(m, Number(wide[0])).wide / 2, `${row.attack}: half a line's width`).toBeCloseTo(Number(wide[0]) / 2, 6);
        if (!fan || c.marks.length !== count) continue;
        const ways = c.marks.map((m) => (wide ? lineOf(m, Number(wide[0])).bearing : bearingOf(capsule(m))));
        const steps = ways.slice(1).map((w, i) => Math.abs(turn(ways[i]!, w)));
        if (slots) {
          // "12 even slots, 2 neighbouring slots left empty as the one gap" (the kit, ENEMIES-bosses.md l.349:
          // "the two lines beyond the gap swing outward" for a rider near the bow, so the gap is no narrower).
          const step = Number(fan[0]) / (Number(slots[0]) - 1);
          const wideSteps = steps.filter((s) => s > step + SLACK);
          expect(wideSteps.length, `${row.attack}: one gap in the fan`).toBe(1);
          expect(wideSteps[0]!, `${row.attack}: the gap, two empty slots at the least`).toBeGreaterThanOrEqual((Number(slots[0]) - count + 1) * step - SLACK);
          for (const s of steps) if (s <= step + SLACK) expect(s, `${row.attack}: a slot of the fan`).toBeCloseTo(step, 6);
        } else {
          expect(Math.abs(turn(ways[0]!, ways.at(-1)!)), `${row.attack}: the fan from its first line to its last`).toBeCloseTo(Number(fan[0]), 6);
          for (const s of steps) expect(s, `${row.attack}: the lines of the fan are even`).toBeCloseTo(Number(fan[0]) / (count - 1), 6);
        }
        if (backward) {
          const way = headingAt(f, c.first.since);
          if (way !== null) expect(Math.abs(turn(way, ways[(count - 1) / 2]!)), `${row.attack}: the fan's middle line, off the sled's heading`).toBeGreaterThan(TURN / 4 - HEADING_SLACK);
        }
      }
      // A later line that fails its way-out check is cancelled with those after it (l.156): a cast may
      // show fewer; the ride shows a whole one.
      if (casts.length > 0) expect(full, `${row.attack}: the casts that show every line of the cell`).toBeGreaterThan(0);
    };
  }
  const wave = maybe(/(\d+(?:\.\d+)?) to (\d+(?:\.\d+)?) L with (\d+) deg gap/, cell);
  if (wave) {
    const [inner, outer, gap] = wave.map(Number) as [number, number, number];
    return (_f, casts) => {
      for (const c of casts) {
        expect(c.marks.length, `${row.attack}: the rings of one cast`).toBe(1);
        const s = sector(c.marks[0]!);
        expect([s.rInner ?? 0, s.rOuter], `${row.attack}: the ring from and to`).toEqual([inner, outer]);
        expect(deg(s.halfAngle), `${row.attack}: half the ring's arc, the gap left out`).toBeCloseTo((TURN - gap) / 2, 6);
      }
    };
  }
  const cone = maybe(/Cone \((\d+) deg, (\d+(?:\.\d+)?) L radius\)/, cell);
  if (cone) {
    const [arc, long] = cone.map(Number) as [number, number];
    const behind = /behind/.test(cell);
    return (f, casts) => {
      for (const c of casts) {
        expect(c.marks.length, `${row.attack}: the cones of one cast`).toBe(1);
        const s = sector(c.marks[0]!);
        expect([s.rInner ?? 0, s.rOuter], `${row.attack}: the cone from and to`).toEqual([0, long]);
        expect(deg(s.halfAngle), `${row.attack}: half the cone's arc`).toBeCloseTo(arc / 2, 6);
        const way = behind ? headingAt(f, c.first.since) : null;
        if (way !== null) expect(Math.abs(turn(way, deg(s.dir))), `${row.attack}: the cone's middle, off the sled's heading`).toBeGreaterThan(TURN / 4 - HEADING_SLACK);
      }
    };
  }
  const rings = maybe(/Landing rings?[^.;]*?(\d+(?:\.\d+)?) L radius/, cell);
  if (rings) {
    const radius = Number(rings[0]);
    const count = Number(maybe(/^(\d+) Landing rings/, cell)?.[0] ?? 1);
    const patch = maybe(/patch for (\d+(?:\.\d+)?) s/, cell);
    const solid = maybe(/leaves (\d+(?:\.\d+)?) L solid [^.]*? for (\d+(?:\.\d+)?) s/, cell);
    const plus = maybe(/in a plus shape[^;]* at (\d+(?:\.\d+)?) L/, cell);
    const fromCentre = maybe(/\((\d+(?:\.\d+)?) L from its centre/, cell);
    const behind = /behind the sled/.test(cell);
    // "In a line behind it, touching rim to rim" (game-plan/ENEMIES-bosses.md l.557): the rings of such a row
    // stand in one line from the sled, a ring's width from middle to middle.
    const line = behind && count > 1 && !plus;
    return (f, casts) => {
      let full = 0;
      for (const c of casts) {
        expect(c.marks.length, `${row.attack}: the rings of one cast`).toBeLessThanOrEqual(count);
        if (c.marks.length === count) full += 1;
        if (line && c.marks.length > 0) {
          const shown = c.marks.map(circle).sort((a, b) => dist(a, c.first.pos) - dist(b, c.first.pos));
          for (let i = 1; i < shown.length; i += 1) expect(dist(shown[i]!, shown[i - 1]!), `${row.attack}: the rings of the line, rim to rim`).toBeCloseTo(radius * 2, 6);
          if (shown.length < count) {
            // A ring that lies wholly beyond the ring's wall is not laid (l.154). The rings shown are the
            // line's nearest, so the next of the line is the nearest of those the cast does not show.
            const last = shown[shown.length - 1]!;
            const from = shown[shown.length - 2];
            if (from) {
              const next = { x: last.x + (last.x - from.x), y: last.y + (last.y - from.y) };
              expect(dist(next, f.ring!), `${row.attack}: a cast of ${shown.length} rings: the next ring of its line, from the middle of the ring's wall`).toBeGreaterThanOrEqual(f.ring!.r + radius - SLACK);
            } else {
              // One ring shows no line. Wherever the line runs, its next ring stands a ring's width from this
              // one, and lies wholly beyond the wall only where this one reaches the wall.
              expect(dist(last, f.ring!), `${row.attack}: a cast of one ring: the ring, from the middle of the ring's wall`).toBeGreaterThanOrEqual(f.ring!.r - radius - SLACK);
            }
          }
        }
        for (const m of c.marks) {
          expect(circle(m).r, `${row.attack}: a ring's radius`).toBeCloseTo(radius, 6);
          if (patch) expect(m.endAt - m.liveAt, `${row.attack}: the patch's time`).toBe(T(Number(patch[0])));
          if (plus) expect(dist(circle(m), c.first.pos), `${row.attack}: a ring's centre from the boss`).toBeCloseTo(Number(plus[0]), 6);
          if (fromCentre) expect(dist(circle(m), c.first.pos), `${row.attack}: the ring's centre from the boss's`).toBeCloseTo(Number(fromCentre[0]), 6);
          if (behind) {
            const way = headingAt(f, c.first.since);
            const off = deg(Math.atan2(circle(m).y - c.first.pos.y, circle(m).x - c.first.pos.x));
            if (way !== null) expect(Math.abs(turn(way, off)), `${row.attack}: a ring, off the sled's heading`).toBeGreaterThan(TURN / 4 - HEADING_SLACK);
          }
        }
        if (plus && c.marks.length === count) {
          // "ahead, behind, left and right": the rings stand a quarter turn from each other round the boss.
          const ways = c.marks.map((m) => deg(Math.atan2(circle(m).y - c.first.pos.y, circle(m).x - c.first.pos.x))).sort((a, b) => a - b);
          for (let i = 1; i < ways.length; i += 1) expect(ways[i]! - ways[i - 1]!, `${row.attack}: the plus`).toBeCloseTo(TURN / count, 6);
        }
        if (solid) {
          for (const m of c.marks) {
            const blocks = f.raised.filter((r) => r.what === 'block' && r.at >= m.liveAt && r.at <= m.endAt);
            if (m.endAt > (f.endAt ?? Number.POSITIVE_INFINITY)) continue;
            expect(blocks.length, `${row.attack}: the solid a ring that burst leaves`).toBeLessThanOrEqual(1);
            for (const b of blocks) {
              const shape = b.shape as { kind: string; x: number; y: number; r: number };
              expect(shape.r * 2, `${row.attack}: the solid, across`).toBeCloseTo(Number(solid[0]), 6);
              expect(dist(shape, circle(m)), `${row.attack}: the solid stands in the ring`).toBeLessThanOrEqual(circle(m).r + SLACK);
              expect(b.until - b.at, `${row.attack}: the solid's time`).toBe(T(Number(solid[1])));
            }
          }
        }
      }
      // A ring that would stand beyond a wall is not laid (l.153) and a later mark that fails its way-out
      // check is cancelled with those after it (l.156): a cast may show fewer; the ride shows a whole one.
      // A line behind the sled is held ring by ring above instead, and its ride is asked for no whole cast:
      // what a ride shows is the ride's, not the card's. MEASURED Dec 12, 2026 on the enemies builder's src
      // 92312eb6 with the view turned (`field_zoom_start` 1.00): the ride of LA5.7 shows three casts, of
      // three, four and four rings, each beside the wall with its next ring wholly beyond it. The whole cast
      // by itself, whatever a ride shows, is tests/sim/boss/runner.test.ts: "is the first of the loop, played
      // when the rider is behind it within the card's range: the card's count of Landing rings of its radius
      // in a line behind it, rim to rim, for the card's time, locked while the run goes on".
      if (casts.length > 0 && !line) expect(full, `${row.attack}: the casts that show every ring of the cell`).toBeGreaterThan(0);
    };
  }
  const entry = maybe(/(\d+) dashed grey entry marks >=(\d+(?:\.\d+)?) L from rider/, cell);
  if (entry) {
    const [most, away] = entry.map(Number) as [number, number];
    const cap = Number(first(/cap (\d+)/, row.kit, 'cap')[0]);
    return (f, casts) => {
      for (const c of casts) {
        const until = c.after && c.after.card === row.code ? c.after.until : c.tells.at(-1)!.until;
        const called = f.born.filter((b) => b.form === 'helper' && b.at >= c.first.since && b.at <= until);
        expect(called.length, `${row.attack}: the guards of one call`).toBeLessThanOrEqual(most);
        for (const b of called) {
          const rider = tockAt(f, c.first.at)!.rider;
          expect(dist(b.pos, rider), `${row.attack}: a guard's entry from the rider, as he stood when the tell began`).toBeGreaterThanOrEqual(away - SLACK);
        }
        expect(c.marks.length, `${row.attack}: no mark that hurts`).toBe(0);
      }
      // "cap 6", the two on the platform counted in it (the card's Never line): the lines of a crew beat
      // are the crew's count.
      const crew = Math.max(0, ...groupBy(bossMarks(f).filter((m) => m.attack === CREW), (m) => m.at).map((g) => g.length));
      for (const t of f.ticks) expect(t.helpers + crew, `${row.attack}: the helpers at tick ${t.tick}, the crew counted`).toBeLessThanOrEqual(cap);
    };
  }
  if (/no damage/.test(cell)) {
    return (_f, casts) => {
      for (const c of casts) expect(c.marks.length, `${row.attack}: no mark that hurts`).toBe(0);
    };
  }
  void card;
  return null;
}

function groupBy<V>(list: V[], key: (v: V) => number): V[][] {
  const map = new Map<number, V[]>();
  for (const v of list) { const k = key(v); const g = map.get(k); if (g) g.push(v); else map.set(k, [v]); }
  return [...map.values()];
}

/**
 * The way the sled points as this tick begins, in degrees: its last stride BEFORE the tick, a stand looked
 * through; null where it never rode, or where the fight does not hold the tick.
 * Why not the stride of the tick itself: a card locks its marks on the tell's first tick, behind the sled as
 * it stands then, and the step of that same tick may go another way (game-plan/ENEMIES-bosses.md l.581, "the
 * opening (1.5 s), then it turns and runs"; ./sled-heading.test.ts holds this reading on made fights).
 * PICK (l.556 "in a line behind it" names no heading for a sled that stands): a sled that stands points the
 * way it last rode.
 */
export function headingAt(f: Fight, tick: number): number | null {
  if (!tockAt(f, tick)) return null;
  for (let t = tick - 1; ; t -= 1) {
    const now = tockAt(f, t);
    const then = tockAt(f, t - 1);
    if (!now || !then) return null;
    if (dist(now.boss, then.boss) > STRIDE_SEEN) return deg(Math.atan2(now.boss.y - then.boss.y, now.boss.x - then.boss.x));
  }
}
/** The watch's own: the least way that counts as riding. */
const STRIDE_SEEN = 1e-3;
/** A heading read from a stride lags a sled that turns: so many degrees are let go. */
const HEADING_SLACK = 1;

/** The clauses of one row of a card's table, for a fight of the card in the form given. */
function rowClauses(card: string, row: Row, stronger: boolean): Clause[] {
  const out: Clause[] = [];
  const name = `the row of ${row.attack} (${row.code} ${row.kitName})`;
  if (row.stronger && !stronger) {
    return [{
      name: `${name}: the stronger form's attack is not played by the plain body`,
      hold: (f) => {
        expect(f.dread, 'the body is the plain one').toBe(false);
        expect(castsOf(f, row).length, `${row.attack}: its casts`).toBe(0);
        expect(bossMarks(f).filter((m) => m.card === row.code).length, `${row.attack}: its marks`).toBe(0);
      },
    }];
  }
  // The Matriarch's S3 is her signature's beat (the Overrides cell): her own clauses hold it.
  const beat = card === MATRIARCH && /replacing/.test(row.mark);
  if (beat) return out;
  if (row.stronger || row.everyLoop) {
    out.push({
      name: `${name}: ${row.stronger ? 'the stronger form adds it to the loop' : 'it is played'}`,
      hold: (f) => {
        if (row.stronger) expect(f.dread, 'the body is the stronger one').toBe(true);
        expect(castsOf(f, row).length, `${row.attack}: its casts in the ride`).toBeGreaterThan(0);
      },
    });
  }
  out.push({
    name: `${name}: its tell is the cell's, the first loop's the longer (l.146), and none is cut short`,
    hold: (f) => {
      for (const c of castsOf(f, row)) {
        for (const a of c.tells) {
          expect(lengthOf(a), `${row.attack}: a tell of loop ${a.loop}`).toBe(T(row.tellS + (a.loop === 0 ? FIRST_LOOP() : 0)));
          const next = f.acts[f.acts.indexOf(a) + 1];
          // l.161: a stun may end a tell (its marks not yet live are cleared); nothing else does.
          if (next && !next.open) expect(next.since, `${row.attack}: the act after a tell begins at its end`).toBeGreaterThanOrEqual(a.until);
        }
        for (const m of c.marks) expect(m.liveAt - told(m), `${row.attack}: a mark's own tell`).toBeGreaterThanOrEqual(T(row.tellS));
      }
    },
  });
  if (row.classes.length > 0) {
    out.push({
      name: `${name}: its marks hurt as the cell says (${row.classes.join(', ')})`,
      hold: (f) => {
        for (const c of castsOf(f, row)) {
          for (const m of c.marks) {
            // "Run roll Hit + end Heavy": the lane is the first, the ring at its end the second.
            const cls = row.classes.length === 1 || m.kind === 'lane' ? row.classes[0] : row.classes.at(-1);
            expect(m.cls, `${row.attack}: the class of a ${m.shape.kind}`).toBe(cls);
          }
        }
      },
    });
  }
  const marks = markClause(card, row);
  if (marks) out.push({ name: `${name}: its marks are the Mark cell's`, hold: (f) => marks(f, castsOf(f, row)) });
  out.push({
    name: `${name}: what follows it is the Recovery cell's`,
    hold: (f) => {
      for (const c of castsOf(f, row)) {
        const a = c.after;
        if (!a) continue;
        if (row.runsOn) {
          // "continues running": no recovery, and the sled rides on through the act that follows.
          expect(a.state, `${row.attack}: no recovery`).toBe('move');
          // A signature's cue that takes the card's place at its end is no recovery of the card ("Triggers
          // come before rests", game-plan/ENEMIES-bosses.md l.161): the pose there is the beat's, and whether
          // the body rides in it is the signature's to say (Cut Loose makes its ring where the sled stands;
          // the cue's own clauses hold it). So nothing is asked of the way ridden in a beat.
          if (tockAt(f, a.at)?.pose === 'beat') continue;
          // An act that names no end runs until another takes its place (the ride for the gate, when the
          // escape time ran out as the card ended): its way is read to the tick the next act is first seen,
          // or to the fight's last tick.
          const end = a.until > a.since ? a.until : f.acts[f.acts.indexOf(a) + 1]?.at ?? f.ticks.at(-1)?.tick ?? a.until;
          const [from, to] = [tockAt(f, a.since), tockAt(f, end)];
          if (from && to && !a.moved) expect(dist(from.boss, to.boss), `${row.attack}: the way ridden after it`).toBeGreaterThan(STRIDE_SEEN);
          continue;
        }
        const named = row.recovery.some((r) => r.ticks === lengthOf(a) && r.open === a.open);
        // A stagger of the card's signature or of its kit may stand in a recovery's place (l.161).
        const stagger = staggered(card, a);
        // The stronger form's added attack is slotted after a row that goes "straight to" the opening
        // (ENEMIES-bosses.md l.406): the rest of l.134 then stands between the two.
        const slotted = f.dread && row.recovery.every((r) => r.open) && !a.open && lengthOf(a) === REST();
        expect(
          named || stagger || slotted,
          `${row.attack}: the act after it at tick ${a.at} is a ${a.state} of ${lengthOf(a)} ticks, ${a.open ? 'open' : 'not open'}; the cell names ${JSON.stringify(row.recovery)}`,
        ).toBe(true);
      }
    },
  });
  return out;
}

// --- The loop (ENEMIES-bosses.md) ---

function loopClauses(card: string): Clause[] {
  const out: Clause[] = [{
    name: 'ENEMIES-bosses.md l.135: where it rests, the rest is the land\'s (boss_rest_by_land_s) and it is not open',
    hold: (f) => {
      const rests = f.acts.filter((a) => a.state === 'move' && tockAt(f, a.at)?.pose === 'rest');
      expect(rests.length, 'the rests of the ride').toBeGreaterThan(0);
      for (const a of rests) expect([lengthOf(a), a.open], `the rest at tick ${a.at}`).toEqual([REST(), false]);
    },
  }];
  // The Runner's loop ends on its R3's own open recovery (ENEMIES-bosses.md l.550: "No opening while it is
  // running for the gate"; the row's Recovery cell holds its length).
  if (card !== SLED) {
    out.push({
      name: 'ENEMIES-bosses.md l.134, l.138: every loop ends in an opening of boss_opening_s, open',
      hold: (f) => {
        const loops = Math.max(...f.acts.map((a) => a.loop));
        for (let loop = 0; loop < loops; loop += 1) {
          const openings = f.acts.filter((a) => a.loop === loop && a.state === 'move' && tockAt(f, a.at)?.pose === 'opening');
          expect(openings.length, `the openings of loop ${loop}`).toBe(1);
          expect([lengthOf(openings[0]!), openings[0]!.open], `the opening of loop ${loop}`).toEqual([T(num('boss_opening_s')), true]);
        }
        expect(loops, 'the loops the ride played out').toBeGreaterThan(0);
      },
    });
  }
  return out;
}

// --- The signatures ---

function ettinClauses(): Clause[] {
  const stomp = rowsOf(cardPlace(ETTIN)).find((r) => / gap/.test(r.mark))!;
  const chunks = (f: Fight): Mark[] => bossMarks(f).filter((m) => m.attack === QUARREL);
  return [
    {
      name: 'l.28: after the stomp, ice-chunks mark Landing rings of ettin.chunk.ring_L with a whole ettin.chunk.tell_s, of ettin.chunk.class, shown when the stomp lands',
      hold: (f) => {
        expect(chunks(f).length, 'the chunks of the ride').toBeGreaterThan(0);
        for (const m of chunks(f)) {
          expect(circle(m).r, 'a chunk ring\'s radius').toBeCloseTo(num('ettin.chunk.ring_L'), 6);
          expect(m.liveAt - told(m), 'a chunk ring\'s tell').toBeGreaterThanOrEqual(T(num('ettin.chunk.tell_s')));
          expect(m.cls, 'a chunk\'s class').toBe(landData.word('ettin.chunk.class'));
          const strike = f.acts.find((a) => a.card === stomp.code && a.state === 'strike' && a.until === m.at);
          expect(strike, `the stomp whose wave ended on the tick the chunk ring showed (${m.at})`).toBeDefined();
        }
      },
    },
    {
      name: 'l.28: the chunk rings stand at the three bearings round the Ettin from the gap\'s centre line, ettin.chunk.dist_L from it, none touching the ring\'s wall or the gap',
      hold: (f) => {
        const bearings = (['ettin.chunk.bearing_first_deg', 'ettin.chunk.bearing_second_deg', 'ettin.chunk.bearing_third_deg'] as const).map((n) => num(n));
        for (const group of groupBy(chunks(f), (m) => m.at)) {
          const wave = bossMarks(f).filter((m) => m.card === stomp.code && m.endAt === group[0]!.at).at(-1);
          expect(wave, 'the wave the chunks follow').toBeDefined();
          const s = sector(wave!);
          const gap = deg(s.dir) + TURN / 2;
          expect(group.length, 'the chunks of one stomp').toBeLessThanOrEqual(bearings.length);
          const seen: number[] = [];
          for (const m of group) {
            const c = circle(m);
            expect(dist(c, s), 'a chunk ring\'s centre from the Ettin').toBeCloseTo(num('ettin.chunk.dist_L'), 6);
            const off = (turn(gap, deg(Math.atan2(c.y - s.y, c.x - s.x))) + TURN) % TURN;
            const at = bearings.findIndex((b) => Math.abs(turn(b, off)) <= 1e-6);
            expect(at, `a chunk ring's bearing from the gap's centre line (${off})`).toBeGreaterThanOrEqual(0);
            expect(seen, 'one chunk a bearing').not.toContain(at);
            seen.push(at);
            expect(dist(c, f.ring!) + c.r, 'a chunk ring\'s far rim from the ring\'s middle').toBeLessThanOrEqual(f.ring!.r + SLACK);
            // Outside the gap's sector: the ring's rim does not reach the gap's edge line.
            expect(Math.abs(turn(gap, deg(Math.atan2(c.y - s.y, c.x - s.x)))), 'a chunk ring\'s bearing off the gap').toBeGreaterThan(TURN / 2 - deg(s.halfAngle));
          }
        }
      },
    },
    {
      name: 'l.29: a quarrel is an open stagger of ettin.quarrel_open_s, after ettin.blind_hold_s held inside the blind side, between tells, at most once a loop',
      hold: (f) => {
        const hold = T(num('ettin.blind_hold_s'));
        const seen = new Set<number>();
        for (const a of openActs(f, num('ettin.quarrel_open_s'))) {
          if (tockAt(f, a.at)?.pose !== 'quarrel') continue;
          expect(seen.has(a.loop), `a second quarrel in loop ${a.loop}`).toBe(false);
          seen.add(a.loop);
          const before = f.acts[f.acts.indexOf(a) - 1];
          expect(before?.state, 'the act the quarrel follows').not.toBe('tell');
          // The signature's own count of the ticks held (fight.own), as it stood on the tick before the hold came
          // whole (its `ready`): the heads erupt "between tells" (l.30), so a hold that came whole in a tell or
          // a strike waits, however long, for the next place between two. Read back from the tick the quarrel
          // first stood (Act.at; a weapon's Freeze moves its `since` on).
          const said = f.sign.filter((s) => s.at < a.at);
          let last = said.length - 1;
          while (last >= 0 && said[last]!.own['ready'] === true) last -= 1;
          expect(Number(said[last]?.own['held']) + 1, 'the ticks held inside the blind side before the quarrel').toBeGreaterThanOrEqual(hold);
        }
      },
    },
  ];
}

function frostbowClauses(): Clause[] {
  const rows = rowsOf(cardPlace(FROSTBOW));
  const shards = (f: Fight): Mark[] => bossMarks(f).filter((m) => m.attack === RICOCHET);
  /** The arrows whose flight ended on this tick: the lines of the two rows the card names (the first two). */
  const arrows = (f: Fight, tick: number): Mark[] => bossMarks(f).filter((m) => (m.card === rows[0]!.code || m.card === rows[1]!.code) && m.endAt === tick);
  /** An arrow's line, read back by the width its own row's Mark cell names (lineOf): the wall may have cut it shorter than that. */
  const arrowLine = (m: Mark): Line => lineOf(m, Number(first(/(\d+(?:\.\d+)?) L wide/, rows.find((r) => r.code === m.card)!.mark, 'width of a line')[0]));
  const farEnd = (l: Line): Vec => ({ x: l.from.x + l.u.x * l.long, y: l.from.y + l.u.y * l.long });
  return [
    {
      name: 'l.54: where an arrow of Frost Fan or Rime Bead ends, two Bolt lines light up from its end, frostbow.shard_angle_deg off the incoming line back into the ring',
      hold: (f) => {
        expect(shards(f).length, 'the shards of the ride').toBeGreaterThan(0);
        for (const pair of groupBy(shards(f), (m) => m.group ?? m.id)) {
          // A shard's line is read back from its stand-in (lineOf): one the wall cut shorter than its width lies across it.
          const lines = pair.map((m) => lineOf(m, num('frostbow.shard_width_L')));
          const a = lines[0]!;
          const arrow = arrows(f, pair[0]!.at).map(arrowLine).find((l) => dist(farEnd(l), a.from) <= l.wide + SLACK);
          expect(arrow, `the arrow of M1 or M2 that ended where the pair lit up (tick ${pair[0]!.at})`).toBeDefined();
          for (const l of lines) expect(dist(a.from, l.from), 'the shards of one impact begin at one place, the wall impact').toBeLessThanOrEqual(SLACK);
          const back = arrow!.bearing + TURN / 2;
          const offs = lines.map((l) => turn(back, l.bearing)).sort((x, y) => x - y);
          const wanted = [-num('frostbow.shard_angle_deg'), num('frostbow.shard_angle_deg')];
          if (lines.length === 2) {
            expect(offs[0]!, 'one shard, off the incoming line').toBeCloseTo(wanted[0]!, 6);
            expect(offs[1]!, 'the other shard, off the incoming line').toBeCloseTo(wanted[1]!, 6);
            continue;
          }
          // "back into the ring" (l.54; ENEMIES-bosses.md l.154): of an arrow that met the wall far aslant one
          // shard alone lights up, and the one that does not would lead from the wall impact out of the ring.
          expect(lines.length, `the shards of the impact of tick ${pair[0]!.at}`).toBe(1);
          const lit = wanted.find((w) => Math.abs(turn(w, offs[0]!)) <= NEAR_DEG);
          expect(lit, 'the one shard, off the incoming line by the card\'s angle to a side').toBeDefined();
          const dark = ((back - lit!) * Math.PI) / (TURN / 2);
          const outward = { x: a.from.x - f.ring!.x, y: a.from.y - f.ring!.y };
          expect(dist(a.from, f.ring!), 'the wall impact, from the ring\'s middle: on the wall').toBeGreaterThanOrEqual(f.ring!.r - NEAR_DEG);
          expect(outward.x * Math.cos(dark) + outward.y * Math.sin(dark), 'the way of the shard that did not light up, along the way out of the ring at the impact').toBeGreaterThanOrEqual(0);
        }
      },
    },
    {
      name: 'l.54, l.57: a reflected line is frostbow.shard_width_L wide, frostbow.shard_length_L long where no wall cuts it, and never shown for less than frostbow.shard_tell_s',
      hold: (f) => {
        let full = 0;
        for (const m of shards(f)) {
          const l = lineOf(m, num('frostbow.shard_width_L'));
          expect(l.wide, 'a shard line\'s width').toBeCloseTo(num('frostbow.shard_width_L'), 6);
          const long = l.long;
          expect(long, 'a shard line\'s length, its round ends in').toBeLessThanOrEqual(num('frostbow.shard_length_L') + SLACK);
          if (Math.abs(long - num('frostbow.shard_length_L')) <= SLACK) full += 1;
          expect(m.liveAt - told(m), 'a shard line\'s tell').toBeGreaterThanOrEqual(T(num('frostbow.shard_tell_s')));
        }
        expect(full, 'the shard lines of the card\'s whole length').toBeGreaterThan(0);
      },
    },
    {
      name: 'l.55: the shards fly for frostbow.shard_travel_s and graze once for the pair',
      hold: (f) => {
        for (const pair of groupBy(shards(f), (m) => m.group ?? m.id)) {
          for (const m of pair) {
            expect(m.endAt - m.liveAt, 'a shard\'s flight').toBe(T(num('frostbow.shard_travel_s')));
            expect([m.cls, m.once, m.group], 'a shard: its class, spent by its hit, one group for the pair').toEqual(['Graze', true, pair[0]!.group]);
          }
        }
      },
    },
    {
      name: 'l.57: no shard bounces a second time, none comes of Hoarfrost Vault or the stronger form\'s volley, and the Frostbow makes no Shatter Shards',
      hold: (f) => {
        for (const m of shards(f)) expect(arrows(f, m.at).length, `the arrows of M1 and M2 that ended on tick ${m.at}`).toBeGreaterThan(0);
        expect(bossMarks(f).filter((m) => m.attack === SHATTER).length, 'the Shatter Shards of the boss').toBe(0);
      },
    },
  ];
}

function mortarmanClauses(): Clause[] {
  const rows = rowsOf(cardPlace(MORTARMAN));
  const blasts = rows.filter((r) => !r.stronger).map((r) => r.code);
  const clusters = (f: Fight) => f.raised.filter((r) => r.what === 'cluster');
  const centre = (r: { shape: unknown }): Circle => r.shape as Circle;
  return [
    {
      name: 'l.80, l.84: a spike cluster mortarman.spike_across_L across stands at a blast\'s ring centre of Bo1, Bo2 or Bo3 for mortarman.spike_life_s, never before the ring has burst',
      hold: (f) => {
        expect(clusters(f).length, 'the clusters of the ride').toBeGreaterThan(0);
        for (const r of clusters(f)) {
          const c = centre(r);
          expect(c.r * 2, 'a cluster, across').toBeCloseTo(num('mortarman.spike_across_L'), 6);
          expect(r.until - r.at, 'a cluster\'s time').toBe(T(num('mortarman.spike_life_s')));
          const blast = bossMarks(f).find((m) => m.card !== null && blasts.includes(m.card) && m.shape.kind === 'circle' && dist(circle(m), c) <= SLACK && r.at >= m.liveAt && r.at <= m.endAt);
          expect(blast, `the blast of Bo1, Bo2 or Bo3 the cluster of tick ${r.at} stands in`).toBeDefined();
        }
      },
    },
    {
      name: 'l.80: every blast of Bo1, Bo2 and Bo3 that bursts leaves its cluster, and the stronger form\'s barrel leaves none',
      hold: (f) => {
        let left = 0;
        let burst = 0;
        for (const m of bossMarks(f)) {
          if (m.shape.kind !== 'circle' || m.card === null || !rows.some((r) => r.code === m.card)) continue;
          const here = clusters(f).filter((r) => dist(centre(r), circle(m)) <= SLACK && r.at >= m.liveAt && r.at <= m.endAt);
          if (!blasts.includes(m.card)) { expect(here.length, 'the clusters of the great barrel').toBe(0); continue; }
          expect(here.length, 'the clusters of one blast').toBeLessThanOrEqual(1);
          burst += 1;
          left += here.length;
        }
        // l.84: "never raises a cluster where it would leave the knight no counted way out (LR29); that blast
        // then leaves none"; l.161: a blast his own stun cleared never burst. So not every ring leaves one:
        // the ride shows that most do.
        expect(left, 'the blasts that left a cluster').toBeGreaterThan(burst / 2);
      },
    },
    {
      name: 'l.80, l.81: a box-in is an open stagger of mortarman.boxed_open_s with the three clusters of one Frost Shell Lob standing within mortarman.box_radius_L of him, at most once a loop',
      hold: (f) => {
        const seen = new Set<number>();
        for (const a of openActs(f, num('mortarman.boxed_open_s'))) {
          expect(seen.has(a.loop), `a second box-in in loop ${a.loop}`).toBe(false);
          seen.add(a.loop);
          const at = tockAt(f, a.at)!;
          const near = clusters(f).filter((r) => r.at <= a.since && (r.ended ?? r.until) >= a.since && dist(centre(r), at.boss) <= num('mortarman.box_radius_L') + SLACK);
          const lobs = near.filter((r) => bossMarks(f).some((m) => m.card === rows[0]!.code && m.shape.kind === 'circle' && dist(circle(m), centre(r)) <= SLACK));
          expect(lobs.length, `the Bo1 clusters within the box radius at the box-in of tick ${a.at}`).toBeGreaterThanOrEqual(rows[0]!.mark.match(/^(\d+)/) ? Number(/^(\d+)/.exec(rows[0]!.mark)![1]) : 0);
        }
      },
    },
    {
      name: 'ENEMIES-bosses.md l.362: where his own blast stuns him (bombardier.self_blast_stun_s, open), he stood inside that blast\'s ring',
      hold: (f) => {
        for (const a of openActs(f, num('bombardier.self_blast_stun_s'))) {
          // O3012: from the tick the stun first stood (`began`): a weapon's Freeze moves its `since` on (boss-watch.ts).
          const at = tockAt(f, a.began) ?? tockAt(f, a.at)!;
          const hurt = bossMarks(f).filter((m) => m.shape.kind === 'circle' && m.card !== null && m.liveAt <= a.began && m.endAt >= a.began - 1);
          const inside = hurt.some((m) => dist(circle(m), at.boss) <= circle(m).r + num('enemy_boss_hurt_radius_L') + SLACK);
          expect(inside, `at the self-blast stun of tick ${a.at} he stands inside a ring of his that is bursting`).toBe(true);
        }
      },
    },
  ];
}

function matriarchClauses(): Clause[] {
  const row = rowsOf(cardPlace(MATRIARCH)).find((r) => /replacing/.test(r.mark))!;
  const [most, cap] = first(/calls up to (\d+) [^,]*, cap (\d+)/, row.kit, 'call').map(Number) as [number, number];
  const wyvern = idOf('Crag Wyvern');
  const breaths = (f: Fight): Mark[] => bossMarks(f).filter((m) => m.attack === BREATH);
  const cutAt = (f: Fight, m: Mark): number | null => {
    const s = f.sign.find((x) => x.at > told(m) && x.at <= m.endAt && x.own['cut'] === true);
    return s ? s.at : null;
  };
  return [
    {
      name: 'the row of Glacial Breath and Call (S3), l.103, l.106: the breath is a Cone of matriarch.breath_cone_deg and matriarch.breath_len_L, of the cell\'s class, in the place of the kit\'s ring',
      hold: (f) => {
        expect(breaths(f).length, 'the breaths of the ride').toBeGreaterThan(0);
        for (const m of breaths(f)) {
          const s = sector(m);
          expect([s.rInner ?? 0, s.rOuter], 'the cone from and to').toEqual([0, num('matriarch.breath_len_L')]);
          expect(deg(s.halfAngle), 'half the cone\'s arc').toBeCloseTo(num('matriarch.breath_cone_deg') / 2, 6);
          expect(m.cls, 'the cone\'s class').toBe(row.classes[0]);
        }
        expect(bossMarks(f).filter((m) => m.card === row.code || m.attack === row.kitName).length, 'the marks of the kit\'s own S3').toBe(0);
      },
    },
    {
      name: 'l.106, l.109: the cone shows for a whole matriarch.s3_tell_s, the first loop\'s the longer, and the breath blows for matriarch.breath_s',
      hold: (f) => {
        for (const m of breaths(f)) {
          const loop = tockAt(f, m.at)!.loop;
          expect(m.liveAt - told(m), `the inhale of loop ${loop}`).toBe(T(num('matriarch.s3_tell_s') + (loop === 0 ? FIRST_LOOP() : 0)));
          expect(m.endAt - m.liveAt, 'the breath').toBe(T(num('matriarch.breath_s')));
        }
      },
    },
    {
      name: 'l.107: a breath that is not cut calls Crag Wyverns at its end, up to the cell\'s count and its cap',
      hold: (f) => {
        for (const m of breaths(f)) {
          if (cutAt(f, m) !== null || m.endAt > (f.endAt ?? Number.POSITIVE_INFINITY)) continue;
          const called = f.born.filter((b) => b.form === 'helper' && b.at === m.endAt);
          expect(called.length, 'the helpers called at the breath\'s end').toBeLessThanOrEqual(most);
          for (const b of called) expect(b.body, 'a called helper').toBe(wyvern);
          expect(tockAt(f, m.endAt)!.helpers, 'the helpers alive at the breath\'s end').toBe(Math.min(cap, tockAt(f, m.endAt - 1)!.helpers + most));
        }
        for (const t of f.ticks) expect(t.helpers, `the helpers at tick ${t.tick}`).toBeLessThanOrEqual(cap);
      },
    },
    {
      name: 'l.107, l.109: a blow that cuts the breath falls in the inhale or the breath, calls no helper that loop and staggers her open for matriarch.breath_interrupt_open_s',
      hold: (f) => {
        for (const m of breaths(f)) {
          const cut = cutAt(f, m);
          if (cut === null) continue;
          const loop = tockAt(f, m.at)!.loop;
          expect(f.born.filter((b) => b.form === 'helper' && b.at >= told(m) && tockAt(f, b.at)?.loop === loop).length, `the helpers called in loop ${loop} after the cut`).toBe(0);
          const stagger = openActs(f, num('matriarch.breath_interrupt_open_s')).find((a) => a.at >= cut && a.at <= cut + 1);
          expect(stagger, `the open stagger the cut of tick ${cut} begins`).toBeDefined();
        }
        expect(f.born.filter((b) => b.form === 'helper').every((b) => breaths(f).some((m) => m.endAt === b.at && cutAt(f, m) === null)), 'every helper of the fight was called by a breath that was not cut').toBe(true);
      },
    },
  ];
}

function mammothClauses(): Clause[] {
  const rows = rowsOf(cardPlace(MAMMOTH));
  const after = rows.slice(0, 2).map((r) => r.code);
  const lines = (f: Fight): Mark[] => bossMarks(f).filter((m) => m.attack === CREW);
  return [
    {
      name: 'l.132: on a crew beat each Javelineer shows a Bolt line of mammoth.crew_bolt_len_L and mammoth.crew_bolt_wide_L, a Hit, for a whole mammoth.crew_bolt_tell_s',
      hold: (f) => {
        expect(lines(f).length, 'the crew\'s lines of the ride').toBeGreaterThan(0);
        for (const m of lines(f)) {
          const s = capsule(m);
          expect(reachOf(s), 'a crew line\'s length').toBeCloseTo(num('mammoth.crew_bolt_len_L'), 6);
          expect(s.r * 2, 'a crew line\'s width').toBeCloseTo(num('mammoth.crew_bolt_wide_L'), 6);
          expect(m.cls, 'a crew line\'s class').toBe('Hit');
          expect(m.liveAt - told(m), 'a crew line\'s tell').toBeGreaterThanOrEqual(T(num('mammoth.crew_bolt_tell_s')));
        }
        for (const beat of groupBy(lines(f), (m) => m.at)) expect(beat.length, 'the lines of one crew beat, one a Javelineer').toBe(groupBy(lines(f), (m) => m.at)[0]!.length);
      },
    },
    {
      name: 'l.132, l.135: the crew\'s beat comes after W1 and W2, never in a tell of the Mammoth, and lays no line behind its rump (mammoth.crew_arc_deg)',
      hold: (f) => {
        for (const beat of groupBy(lines(f), (m) => m.at)) {
          const at = beat[0]!.at;
          const i = f.acts.findIndex((a) => a.at >= at);
          const before = f.acts.slice(0, i).reverse().find((a) => a.card !== '');
          expect(after, `the card the crew beat of tick ${at} follows`).toContain(before?.card);
          for (const m of beat) {
            const tells = f.acts.filter((a) => a.state === 'tell' && a.since < m.endAt && a.until > told(m));
            expect(tells.length, 'the Mammoth\'s tells while a crew line shows or flies').toBe(0);
          }
          // The Mammoth "does not turn in the beat": its facing is the way it last told an attack.
          const faced = f.acts.slice(0, i).reverse().find((a) => a.state === 'tell');
          if (!faced) continue;
          const way = deg(Math.atan2(faced.dir.y, faced.dir.x));
          for (const m of beat) expect(Math.abs(turn(way, bearingOf(capsule(m)))), 'a crew line, off the Mammoth\'s facing').toBeLessThanOrEqual(num('mammoth.crew_arc_deg') / 2 + 1e-6);
        }
      },
    },
    {
      name: 'l.133: the crew recovers for the rest of mammoth.crew_window_s after its throw',
      hold: (f) => {
        let seen = 0;
        for (const beat of groupBy(lines(f), (m) => m.at)) {
          const end = beat[0]!.endAt;
          const rec = f.acts.find((a) => a.state === 'move' && !a.open && !a.moved && a.since === end);
          if (!rec) continue;
          seen += 1;
          expect(lengthOf(rec), `the crew's recovery after the throw of tick ${end}`).toBe(T(num('mammoth.crew_window_s') - num('mammoth.crew_bolt_tell_s')));
        }
        expect(seen, 'the crew recoveries of the ride').toBeGreaterThan(0);
      },
    },
    {
      name: 'l.133: a rattle staggers the Mammoth open for mammoth.platform_stagger_s, in the crew\'s recovery, at most once a loop, and the crew misses its next beat',
      hold: (f) => {
        const seen = new Set<number>();
        const beats = groupBy(lines(f), (m) => m.at).map((g) => g[0]!);
        for (const a of openActs(f, num('mammoth.platform_stagger_s'))) {
          expect(seen.has(a.loop), `a second rattle in loop ${a.loop}`).toBe(false);
          seen.add(a.loop);
          // From the tick the stagger first stood (Act.at): a weapon's Freeze moves its `since` on (boss-watch.ts).
          const thrown = beats.filter((m) => m.endAt <= a.at).at(-1);
          expect(thrown, 'the throw the rattle follows').toBeDefined();
          expect(a.at - thrown!.endAt, 'the ticks from the throw to the rattle').toBeLessThanOrEqual(T(num('mammoth.crew_window_s') - num('mammoth.crew_bolt_tell_s')));
          // The next W1 or W2 that is played out is followed by no line of the crew.
          const next = f.acts.find((x) => x.since >= a.until && x.state === 'recover' && after.includes(x.card));
          if (!next) continue;
          const following = f.acts.find((x) => x.since >= next.until && after.includes(x.card) && x.state === 'tell');
          const until = following?.since ?? f.endAt ?? Number.POSITIVE_INFINITY;
          expect(beats.filter((m) => m.at >= next.until && m.at < until).length, `the crew's lines after the ${next.card} that follows the rattle of tick ${a.at}`).toBe(0);
        }
      },
    },
  ];
}

function sledClauses(): Clause[] {
  const rows = rowsOf(cardPlace(SLED));
  const stalker = idOf('Snow Stalker');
  const cue = (f: Fight): Act | undefined => {
    const stall = openActs(f, num('sled.cut_loose_open_s'))[0];
    return stall ? f.acts[f.acts.indexOf(stall) - 1] : undefined;
  };
  const coinsAt = (f: Fight, tick: number, line: string): number => f.spilled.filter((s) => s.at === tick && s.line === line).length;
  return [
    {
      name: 'l.159, l.161: the traces are cut once, at sled.cut_loose_share of its health or under, with a cue of sled.cut_loose_tell_s that lays no mark',
      hold: (f) => {
        const stalls = openActs(f, num('sled.cut_loose_open_s'));
        expect(stalls.length, 'the stalls of the fight').toBeLessThanOrEqual(1);
        const c = cue(f);
        if (!c) {
          // No cut: it never stood at the share while it could still be cut (a sled that rides for the gate is not cut loose).
          return;
        }
        expect([c.state, lengthOf(c), c.open], 'the cue').toEqual(['move', T(num('sled.cut_loose_tell_s')), false]);
        expect(tockAt(f, c.since)!.hp, 'its health as the cue begins').toBeLessThanOrEqual(f.hpMost * num('sled.cut_loose_share') + SLACK);
        expect(bossMarks(f).filter((m) => m.at >= c.since && m.at < c.until).length, 'the marks made in the cue').toBe(0);
      },
    },
    {
      name: 'l.160, l.161: the stall of sled.cut_loose_open_s follows the cue at once, open, and is never skipped',
      hold: (f) => {
        const c = cue(f);
        if (!c) return;
        const stall = f.acts[f.acts.indexOf(c) + 1]!;
        // Where the stall began is its first word (`began`): a stun that falls in the stall holds its clock
        // and moves both its ends on (boss-watch.ts, `moved`), so `since` is no longer where it began.
        expect([stall.began, lengthOf(stall), stall.open], 'the stall').toEqual([c.until, T(num('sled.cut_loose_open_s')), true]);
        const next = f.acts[f.acts.indexOf(stall) + 1];
        if (next) expect(next.since, 'the act after the stall begins at its end').toBeGreaterThanOrEqual(stall.until);
      },
    },
    {
      name: 'l.160: from the cut to the fight\'s end the sled goes at Walk and sprints no more',
      hold: (f) => {
        const c = cue(f);
        if (!c) return;
        const walk = (num('speed_walk') * num('knight_ride_speed_L_s')) / landData.stepHz;
        for (let i = 1; i < f.ticks.length; i += 1) {
          const [a, b] = [f.ticks[i - 1]!, f.ticks[i]!];
          if (b.tick <= c.until || b.tick - a.tick !== 1) continue;
          // "Poles the sled ... at Walk speed" is the sled's ride between its cards. The travel of a card's own
          // strike (Sled-Horn Ram down its Charge lane) goes at the card's pace (game-plan/ENEMIES-bosses.md
          // l.154, "Its travel time is the clipped length divided by the card's pace") and is no Sprint burst.
          if (b.act === 'strike') continue;
          expect(dist(a.boss, b.boss), `the sled's stride at tick ${b.tick}`).toBeLessThanOrEqual(walk + SLACK);
        }
        expect(f.beats.filter((b) => b.at >= c.since && b.moment === 'sprint').length, 'the sprints after the cut').toBe(0);
      },
    },
    {
      name: 'l.160, l.161: no more than two Snow Stalkers are born in the fight, and no other helper',
      hold: (f) => {
        const helpers = f.born.filter((b) => b.form === 'helper');
        for (const b of helpers) expect(b.body, 'a helper of the sled').toBe(stalker);
        expect(helpers.length, 'the Snow Stalkers of the fight').toBeLessThanOrEqual(2);
      },
    },
    {
      name: 'l.163: it is always hittable (sled.unreachable_max_s)',
      hold: (f) => {
        expect(num('sled.unreachable_max_s'), 'the setting').toBe(0);
        expect(f.ticks.filter((t) => t.hid).length, 'the ticks it could not be hit').toBe(0);
      },
    },
    {
      name: 'l.163: each fifth of its health spills sled.spill.pouches and sled.spill.coins, and the stronger form\'s Runner Fishtail sled.fishtail.coins, under runner.trail_gold_cap',
      hold: (f) => {
        const share = num('runner.spill_every_share');
        let last = Math.round(1 / share);
        let fifths = 0;
        for (const t of f.ticks) {
          const left = Math.ceil(t.hp / (f.hpMost * share) - SLACK);
          if (left >= last || t.hp <= 0) continue;
          last = left;
          fifths += 1;
          expect([coinsAt(f, t.tick, 'pouch'), coinsAt(f, t.tick, 'coin')], `the spill of the fifth crossed at tick ${t.tick}`).toEqual([num('sled.spill.pouches'), num('sled.spill.coins')]);
        }
        expect(fifths, 'the fifths of its health the ride took').toBeGreaterThan(0);
        const fishtail = rows.find((r) => r.stronger)!;
        for (const a of f.acts.filter((x) => x.card === fishtail.code && x.state === 'strike')) {
          if (a.until > (f.endAt ?? Number.POSITIVE_INFINITY)) continue;
          expect(coinsAt(f, a.until, 'coin'), `the coins of the Fishtail that ended at tick ${a.until}`).toBe(num('sled.fishtail.coins'));
        }
        const gold = f.spilled.filter((s) => f.lockedAt !== null && s.at >= f.lockedAt && (s.line === 'pouch' || s.line === 'coin')).reduce((sum, s) => sum + s.gold, 0);
        expect(gold, 'the gold it spilled in the fight').toBeLessThanOrEqual(num('runner.trail_gold_cap'));
      },
    },
  ];
}

const SIGNATURES: Record<string, () => Clause[]> = {
  [ETTIN]: ettinClauses,
  [FROSTBOW]: frostbowClauses,
  [MORTARMAN]: mortarmanClauses,
  [MATRIARCH]: matriarchClauses,
  [MAMMOTH]: mammothClauses,
  [SLED]: sledClauses,
};

export function cardPlace(name: string): number {
  const at = cardsOfLand.findIndex((c) => c.name === name);
  if (at < 0) throw new Error(`${CARD_FILE}: no card of ${name}`);
  return at;
}

/** Every clause held on a fight of this card of the land, in the form given. */
export function clausesOf(card: number, stronger: boolean): Clause[] {
  const name = cardsOfLand[card]!.name;
  const signature = SIGNATURES[name];
  if (!signature) throw new Error(`${CARD_FILE}: the card of ${name} has no clauses here`);
  return [...loopClauses(name), ...rowsOf(card).flatMap((r) => rowClauses(name, r, stronger)), ...signature()];
}

// ---------------------------------------------------------------------------------------------------
// The rides

export interface Asked { place: number; body: string; card: number; stronger: boolean }
export interface Ride { level: LevelId; last: number; fights: Asked[] }

const pairOf = (a: { card: number; stronger: boolean }): string => `${a.card}|${a.stronger}`;

/** The fights of the land's levels that stand on a card of a role (a giant's and the lord's are not these). */
function roleFights(): { level: LevelId; at_s: number; asked: Asked }[] {
  const land = landData.tables.levels.find((l) => l.number === LAND)!;
  const out: { level: LevelId; at_s: number; asked: Asked }[] = [];
  for (const lv of land.levels) {
    lv.fights.forEach((raw, place) => {
      const fight = raw as { at_s: number; body: string; card?: number; role?: string; strongerForm: boolean };
      if (fight.role === undefined || fight.card === undefined) return;
      out.push({ level: `LA${LAND}.${lv.level}` as LevelId, at_s: fight.at_s, asked: { place, body: fight.body, card: fight.card, stronger: fight.strongerForm } });
    });
  }
  return out;
}

/** Every card of a role the land's levels show, in each form they show it. */
export function pairsOfLand(): string[] {
  return [...new Set(roleFights().map((f) => pairOf(f.asked)))].sort();
}

/**
 * The rides: the level that shows the most forms not yet ridden, again and again, until none is left; among
 * equals the one whose last asked fight comes soonest, then the first. A ride ends with its last asked fight.
 */
export function ridesOfLand(): Ride[] {
  const all = roleFights();
  const levels = [...new Set(all.map((f) => f.level))];
  const left = new Set(pairsOfLand());
  const rides: Ride[] = [];
  while (left.size > 0) {
    let best: { ride: Ride; ends: number } | null = null;
    for (const level of levels) {
      const fresh = new Set<string>();
      const fights = all.filter((f) => f.level === level).filter((f) => {
        const key = pairOf(f.asked);
        if (!left.has(key) || fresh.has(key)) return false;
        fresh.add(key);
        return true;
      });
      if (fights.length === 0) continue;
      const ends = Math.max(...fights.map((f) => f.at_s));
      const ride: Ride = { level, last: Math.max(...fights.map((f) => f.asked.place)), fights: fights.map((f) => f.asked) };
      if (best === null || ride.fights.length > best.ride.fights.length || (ride.fights.length === best.ride.fights.length && ends < best.ends)) best = { ride, ends };
    }
    if (best === null) break;
    rides.push(best.ride);
    for (const f of best.ride.fights) left.delete(pairOf(f));
  }
  return rides;
}

/** The ride files of this folder, as they stand on the disk. */
export function rideFiles(): string[] {
  return readdirSync(__dirname).filter((n) => /^boss-cards-ride-\d+\.test\.ts$/.test(n)).sort();
}

/**
 * A clause a ride file flags as expected to fail, in the house form: the `it.fails` is written in the ride file
 * itself, where tools/skips.mjs finds it, with its row in tests/tools/skips.list.ts. `clause` is read against
 * the test's whole title; `run` makes the test in the clause's place, with the clause's own hold.
 */
export interface Flagged { clause: RegExp; run: (title: string, hold: () => void) => void }

/**
 * The tests of one ride: the level at this place of `ridesOfLand`, ridden once, every clause of its fights.
 * A flag must meet one test of the ride and no more: one that meets none, or two, is no flag, and the file is red.
 */
export function bossCardsRide(place: number, flagged: Flagged[] = []): void {
  const ride = ridesOfLand()[place];
  if (!ride) {
    it(`the land's rides hold a ride at place ${place}`, () => { expect.fail(`ridesOfLand() holds ${ridesOfLand().length} rides: this file rides nothing`); });
    return;
  }
  describe(`LAND ${LAND}, the boss cards on a ride of ${ride.level}`, () => {
    let fights: Fight[] = [];
    beforeAll(() => { fights = watchBosses(ride.level, LAND, ride.last); }, RIDE_LIMIT_MS);
    const met = new Map<Flagged, string[]>();
    for (const asked of ride.fights) {
      const fightOf = (): Fight => {
        const f = fights.find((x) => x.fight === asked.place);
        if (!f || f.lockedAt === null || f.ring === null) throw new Error(`The ride of ${ride.level} shows no locked fight at place ${asked.place}`);
        expect([f.card, f.dread], 'the fight is the card\'s, in the form the level names').toEqual([cardsOfLand[asked.card]!.name, asked.stronger]);
        return f;
      };
      for (const clause of clausesOf(asked.card, asked.stronger)) {
        const title = `${asked.body}: ${clause.name}`;
        const hold = (): void => clause.hold(fightOf());
        const flag = flagged.find((x) => x.clause.test(title));
        if (!flag) it(title, hold);
        else {
          met.set(flag, [...(met.get(flag) ?? []), title]);
          flag.run(title, hold);
        }
      }
    }
    for (const flag of flagged) {
      const titles = met.get(flag) ?? [];
      if (titles.length !== 1) throw new Error(`The flag ${flag.clause} of the ride of ${ride.level} meets ${titles.length} of its tests, where a flag meets one${titles.map((t) => `\n  ${t}`).join('')}`);
    }
  });
}

// ---------------------------------------------------------------------------------------------------
// A steered ride (the keeper's rows O2496 and O2497)

/**
 * What a steered ride is asked for: a card of the land in one of its forms; the steer that takes the reins in
 * that fight (./ride.ts: an input as a player gives one), made for the fight's place in its level; and the
 * clauses of what the steer brings about, which no ride of the test rider's own showed.
 */
export interface Steered { what: string; card: string; stronger: boolean; steer: (place: number) => Steer; more: Clause[] }

/** The soonest fight of the land's levels that stands on this card in this form: the shortest ride to it. */
export function soonestFight(card: string, stronger: boolean): { level: LevelId; asked: Asked } {
  const place = cardPlace(card);
  const all = roleFights().filter((f) => f.asked.card === place && f.asked.stronger === stronger).sort((a, b) => a.at_s - b.at_s);
  if (!all[0]) throw new Error(`The land's levels show no fight of ${card}${stronger ? ', stronger form' : ''}`);
  return all[0];
}

/**
 * The tests of one steered ride: the level of the card's soonest fight in that form, ridden once to the end
 * of that fight, the steer holding the reins in it; the clauses of what it brings about, and then every
 * clause of the card, which a fight ridden another way must hold as well.
 */
export function bossCardsSteered(s: Steered): void {
  const where = soonestFight(s.card, s.stronger);
  describe(`LAND ${LAND}, ${s.what}: a steered ride of ${where.level}`, () => {
    let fights: Fight[] = [];
    beforeAll(() => { fights = watchBosses(where.level, LAND, where.asked.place, s.steer(where.asked.place)); }, RIDE_LIMIT_MS);
    const fightOf = (): Fight => {
      const f = fights.find((x) => x.fight === where.asked.place);
      if (!f || f.lockedAt === null || f.ring === null) throw new Error(`The ride of ${where.level} shows no locked fight at place ${where.asked.place}`);
      expect([f.card, f.dread], 'the fight is the card\'s, in the form asked for').toEqual([s.card, s.stronger]);
      return f;
    };
    for (const clause of [...s.more, ...clausesOf(where.asked.card, where.asked.stronger)]) it(`${where.asked.body}: ${clause.name}`, () => clause.hold(fightOf()));
  });
}
