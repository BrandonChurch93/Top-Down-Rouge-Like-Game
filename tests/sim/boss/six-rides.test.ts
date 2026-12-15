// THE SIX RIDES (work/OWED.md, row O2005; the lead's yes of Dec 9, 2026, 1:08 PM MT: "the six rides of rule 9
// of addendum 007, a measure, no line of the rules, no stored ride").
//
// The plan: kit/addenda/007-a-ring-and-the-solids.md, rule 9: "The measures owed to the manager, one line
// each when they exist, whichever way they speak: the six rides with rule 1 alone and with rules 1 and 2 (the
// giant killed or not, the seconds shut in)". (The manager's seat has ended: the measures are the lead's.)
// Rule 1: "A boss's own body blocks the way out." Rule 2: "At the lock the ring stays round the knight where
// no prop makes a pocket at its wall ... Else the ring slides the shortest way to the nearest spot where no
// prop makes a pocket". The fact the rule rests on (the addendum's own, l.10): "With the first cure alone
// (rule 1) the Hooks stop, and the knight sat shut in and unhurt for 36.5 s in one ride and 95 s in another,
// until his weapons killed the giant."
//
// What stood before this file: the six rides were ridden once, on Dec 3, 2026, on a scratch tree that was
// never pushed, with two switches written into the rules for the ride (work/reports/boss_builder.md, "The six
// rides"). No test held them and the tree is gone. tests/sim/boss/ring-locks-rides.test.ts holds the other
// three measures of rule 9 (the locks).
//
// THE SIX RIDES. The bed's two seeds (BED_SEEDS of tests/sim/integration/bed.ts), each ridden by the bed's
// three riders of a fight: the kiter (EveryTickRider), and the two of addendum 005 (AwayRider), who ride as
// the kiter until a boss stands in its ring and then keep `far` from it or ride `straight` away from it. The
// bed's own start (the first level of the first land, the Open Field; its first fight is the giant's), the
// registry's own modules, the real loop, from the level's first tick to the ride's end or the bed's cap of
// steps. The knight's health is NOT kept by the test's hand: a ride dies where it dies, and that is read.
//
// THE TWO STATES OF THE RULES. `rules 1 and 2`: the registry's modules as they are. `rule 1 alone`: the one
// seam of ruleOneAlone() below, and no line of the rules. The switch the slide is built behind
// (RING_SLIDES_OFF_PROPS of src/sim/boss/index.ts; rule 10: "The lever is the switch the slide is built
// behind") is a constant no test can turn, so the test turns what the switch turns on these rides: the lock
// asks the field for the props near the knight (lockSpot: field.solidsNear at the knight's own place, the
// reach twice the ring's radius less the keep-inside), and with the switch off it takes no prop at all. The
// seam answers that one ask with no prop, and every other ask of every module as the field does. On a field
// with no wall and a fight with no gate (this level: the test holds both) that is all the switch does.
// PICK (kit/addenda/007-a-ring-and-the-solids.md l.30, rule 9, names the two states and not how the first is
// ridden once the second is built in; the lead's word is "no line of the rules"): the seam in the test, in place of a second switch in the rules. Reason:
// it moves no file of the game and no stored ride, and the test proves what it stands for on every lock it
// rides (below). To undo: delete this file.
//
// WHAT IS HELD, in every ride of the measure and in the ride of every `npm test`:
//  - the field has no wall (state.field.bounds is absent) and is the Open Field;
//  - rule 1 alone: the seam was asked, and every ring locked round the knight (its middle on his place);
//  - rules 1 and 2: every ring locked where the rule's own function (ringSpot) puts it for the field's own
//    props near the knight, and no ask was answered by the seam (there is none).
//
// SIX MORE, WHERE THE TWO STATES PART (the test's own; rule 9 asks the six alone). On the first measure's tree
// (Dec 9, 2026) neither of the bed's two seeds met a prop that makes a pocket at the giant's lock, so rule 2 slid neither
// ring and each of the six rides was the same ride under both states, to the last bit of its hash: the six spoke,
// and said nothing of rule 2. (It turns with the tree: see AS MEASURED ANEW below.) So the measure rides the same three riders on the first two seeds on from the
// bed's first whose giant's ring rule 2 does slide (PARTING_SEEDS; found by the scout, SIX_RIDES_SCOUT=n: the
// kiter under rule 1 alone to the giant's lock on n seeds from the bed's first on, each line with how far
// rule 2's own spot lies off him). PICK (the same l.30 asks the six alone); reason: a measure of two states that cannot part measures one, and
// the next seeds on are the pick with the least of the test's hand in it. To undo: take the second set out.
//
// With every `npm test`: the measure's own reading of a pocket on shapes laid by hand, and ONE ride, the
// first of those seeds by the kiter under rule 1 alone, to the lock of the giant's ring: the seam took (the
// ring is round the knight) and it bit (rule 2 would have slid that ring: a prop makes a pocket round him).
//
// WHAT IS READ (printed, `READING ...`, one line a ride and one a state of the rules; nothing of it is held,
// "whichever way they speak"): the giant killed or not and the tick, and its health as the ride last saw it; how the ride ended; and in the giant's
// fight, from the lock to its end: the seconds in a pocket, the longest still, the hits taken (the giant's
// own among them) and those taken in a pocket; the same of a second fight where a ride reaches one.
//  - IN A POCKET (the test's own reading of rule 2's width at the knight's place; rule 9 says "the seconds
//    shut in" and names no measure of it): the knight's middle stands between the ring's wall and a prop that
//    lies partly inside the ring, and the wall and the prop are less than way_out_clear_L apart through him
//    (his distance to the wall and his distance to the prop's edge, summed). A map's wall, a gate and a live
//    barrier are no prop. PICK (the same l.30); reason: it is the reading of the Dec 3 rides, so the two tables can be laid
//    side by side, and it is narrower than rule 2's own pocket (the two distances through him are never less
//    than the gap between the prop and the wall), so no second is counted that the rule would not call one.
//  - THE LONGEST STILL: the longest run of world ticks in the fight in which his place did not change. It is
//    the reading the addendum's "36.5 s" was (the Dec 3 table). Both are printed.
//  - A hit is counted in a pocket when he stands in one after the step that struck him.
//
// "THE GIANT KILLED OR NOT" IS OF THE BED'S RIDERS, NOT OF A PLAYER'S RIDE. As first measured (Dec 9, 2026,
// on agent/boss-39 952ada24) the giant was killed in none of the twenty-four rides (on Dec 3: in 2 and in 3
// of the six), and three of the kiter's rides fought it to the bed's cap of steps. The lead's ruling on it
// (his mail of Dec 9, 2026, 2:33 PM MT): "it is the beds kiter (or the beds build), not the giants health".
// His ground, STATED by the Land 6 team to him at 2:30 PM from bots/out/LA1.1.md on main, the riders' table
// made at 99d9c622 (a main of Dec 8, 4:35 PM, older than the main this file was measured over; twenty rides
// a rider; no ride made anew): "the first giant falls in EVERY ride that reaches him. Rider none: 17 of 20,
// median 49 s (least 18.8, most 117.5); the other 3 are defeats before 5:00. Rider all: 20 of 20, median
// 11.3 s." The bed's kiter seeks no body (he turns from every body within his look, EveryTickRider of
// tests/sim/integration/bed.ts), and the riders of bots/ do. WHY the bed's kiter no longer kills it is NOT
// MEASURED (the lead's guess, his mail of 2:26 PM: "since Dec 7 the forward weapons strike where he rides:
// MY GUESS, not measured"); NOT MEASURED either: the riders' table on the main of this file. So the count
// of giants killed below compares the two states of the rules on the same rides and says nothing of how
// long a player fights the first giant.
//
// AS MEASURED ANEW (Dec 13, 2026, on agent/boss_builder-o3030-one bff66f78dc75e938d112468810cc638b4f02898e, not
// over the main of that day; this file alone, SIX_RIDES=1: 35 passed of 35, 904.82 s; the keeper's row O3177).
// The six now part: the bed's first seed meets a prop at the giant's lock, and under rules 1 and 2 its three
// rings slid 0.85 L (rings that slid: 3 of the six, 6 of the six more). The giant killed: in 3 of the six
// under rule 1 alone and in 4 under rules 1 and 2; in none of the six more under either. Seconds in a pocket
// in the giant's fight: the six, rule 1 alone 21.5, 49.8, 63.5, 0.0, 0.0, 0.0 and rules 1 and 2 none in all
// six; the six more, rule 1 alone 7.8, 49.1, 0.0, 50.6, 4.1, 0.0 and rules 1 and 2 0.0, 0.4, 0.9, 0.0, 0.0,
// 0.0. A reading of that tree, held by nothing here: the next ride of the measure says its own.
//
// THE MEASURE is asked for by SIX_RIDES=1: twenty-four whole rides of the level, many minutes (a ride took
// from 24 s to 83 s on Dec 13). The 26 tests it makes (24 rides and one line a set) wait on that word alone:
// on no row, no seat and no key of the data.
// Every number of the game is read by name; the seeds are the bed's; the tolerance, the lengths of the
// hand-laid shapes (made of named numbers) and the time limits are the test's.
import { describe, expect, it, vi } from 'vitest';
import { solidGap, ticksOf } from '../../../src/sim/contract/index';
import type { Modules, Solid, State, Vec } from '../../../src/sim/contract/index';
import { ringSpot } from '../../../src/sim/boss/index';
import { OPEN_FIELD, mapShape } from '../../../src/sim/field/maps';
import { buildModules, createSim } from '../../../src/sim/index';
import { AwayRider, BED_SEEDS, CAP_STEPS, EveryTickRider, data, level, start } from '../integration/bed';
import type { BedRider } from '../integration/bed';

/**
 * The time limits, in the machine's milliseconds (the lead's rule 1 of Dec 4, 2026, 1:22 AM MT: a named
 * number of the test's own, at least 240,000 for a test that rides the real loop). A ride of the measure
 * runs a whole level. No number of the game.
 */
const REAL_RIDE_MS = 240_000;
const MEASURED_RIDE_MS = 1_800_000;
vi.setConfig({ testTimeout: REAL_RIDE_MS });

const NONE = [].length;
const ASKED = process.env['SIX_RIDES'] === '1';
/** How many seeds the scout rides to the giant's lock, from the bed's first on: the asker's word SIX_RIDES_SCOUT, none where it is not given. */
const SCOUT = Math.max(NONE, Math.trunc(Number(process.env['SIX_RIDES_SCOUT'] ?? NONE)) || NONE);

const KEEP = data.number('boss_arena_slide_keep_inside_L');
const CLEAR = data.number('way_out_clear_L');
const BODY = data.number('rider_body_radius_L');
/** The ticks of one second of the world's clock. */
const SECOND = ticksOf(1);
/** The width of the arithmetic: the test's own, no number of the game. */
const EPS_L = 1 / 1_000_000;

const away = (a: Vec, b: Vec): number => Math.hypot(a.x - b.x, a.y - b.y);
const seconds = (ticks: number): string => (ticks / SECOND).toFixed(1);

type Rules = 'rule 1 alone' | 'rules 1 and 2';
const RULES: readonly Rules[] = ['rule 1 alone', 'rules 1 and 2'];
type Way = 'the kiter' | 'far' | 'straight';
const WAYS: readonly Way[] = ['the kiter', 'far', 'straight'];
const riderOf = (way: Way, seed: number): BedRider => (way === 'the kiter' ? new EveryTickRider(seed) : new AwayRider(seed, way));

/**
 * The first two seeds on from the bed's first whose giant's ring rule 2 slides, as the scout below found them
 * (SIX_RIDES_SCOUT): so many on from the bed's first. The test's own pick of a ride, as a seed is; no number
 * of the game. The scout says anew which they are when a ride of the level moves.
 */
const PARTING_ON = [4, 7] as const;
const PARTING_SEEDS: readonly number[] = PARTING_ON.map((on) => BED_SEEDS[NONE] + on);
/** The rides of the measure: rule 9's six, and six more where the two states of the rules part. */
const SETS: readonly { name: string; seeds: readonly number[] }[] = [
  { name: 'the six rides', seeds: BED_SEEDS },
  { name: 'six more, where rule 2 slides the giant\'s ring', seeds: PARTING_SEEDS },
];

/** The seam of `rule 1 alone`, and how often it answered. */
interface Seam { modules: Modules; answered: number }

/**
 * The registry's modules with rule 2 taken out of the lock (the header): while the boss module runs and no
 * ring is locked, the field's answer to the lock's own ask (the props near the knight's own place, the reach
 * twice the ring's radius less the keep-inside) is no prop. Every other ask is the field's own.
 */
function ruleOneAlone(): Seam {
  const real = buildModules();
  const field = real.field;
  let inBoss = NONE;
  const seam: Seam = { modules: real, answered: NONE };
  // Every call of the boss module is counted in and out, so the seam knows the asker.
  const boss = Object.fromEntries(Object.entries(real.boss).map(([name, call]) => [name, typeof call !== 'function' ? call : (...args: unknown[]) => {
    inBoss += 1;
    try {
      return (call as (...a: unknown[]) => unknown).apply(real.boss, args);
    } finally {
      inBoss -= 1;
    }
  }])) as unknown as Modules['boss'];
  seam.modules = {
    ...real,
    boss,
    field: {
      ...field,
      solidsNear(state, ctx, pos, reach) {
        const fight = state.boss;
        // The lock's ask: from the boss module, before a ring is locked (the warning's first tick, when no
        // fight stands yet, and each tick of the warning), at the knight's own place, by the lock's reach.
        const warning = fight === null || fight.stage === 'warning';
        const r = fight?.ring?.r;
        if (inBoss > NONE && warning && pos === state.rider.pos && (r === undefined || reach === r + r - KEEP)) {
          seam.answered += 1;
          return [];
        }
        return field.solidsNear!(state, ctx, pos, reach);
      },
    },
  };
  return seam;
}

/** A prop of the field: no wall of a map, no gate, no live barrier (the classes of BALANCE-feel.md's props and the pillar). */
const isProp = (s: Solid): boolean => s.class !== 'wall' && s.class !== 'gate' && s.class !== 'barrier';

/**
 * The measure's pocket (the header): the knight's middle between a ring's wall and a prop that lies partly
 * inside the ring, the two less than way_out_clear_L apart through him.
 */
function inPocket(solids: readonly Solid[], ring: { x: number; y: number; r: number }, knight: Vec): boolean {
  const toWall = ring.r - away(knight, ring);
  for (const s of solids) {
    if (!isProp(s)) continue;
    // Partly inside the ring: its edge is nearer the ring's middle than the wall is.
    if (solidGap(s.shape, ring.x, ring.y) >= ring.r) continue;
    if (toWall + Math.max(NONE, solidGap(s.shape, knight.x, knight.y)) < CLEAR) return true;
  }
  return false;
}

/** A fight of a ride, from its ring's lock to its end. */
interface FightRead {
  fight: number;
  card: string;
  lockTick: number;
  /** At the lock: how far the ring's middle lies from the knight, and how far rule 2's own spot does. */
  slid: number;
  ruleTwoSlide: number;
  killedTick: number | null;
  escapedTick: number | null;
  /** The world ticks from the lock to the fight's end (its kill, its escape, the ride's end). */
  ticks: number;
  pocketTicks: number;
  still: number;
  hits: number;
  own: number;
  hitsInPocket: number;
  ownInPocket: number;
  /** The health of the fight's own body as the ride last saw it standing, and its whole health; null where it saw none. */
  bodyHp: number | null;
  bodyMaxHp: number | null;
}

interface Ride {
  seed: number;
  way: Way;
  rules: Rules;
  fights: FightRead[];
  /** How the ride ended: the route of its end, or the bed's cap of steps. */
  end: string;
  endTick: number;
  steps: number;
  hash: string;
  /** The asks the seam answered (rule 1 alone); nothing with rules 1 and 2. */
  answered: number;
}

/**
 * Rides the bed's level from its first tick: to the ride's end or the bed's cap of steps, or, with
 * `toFirstLock`, to the first lock of a ring. What the header says is held, is held here at every lock.
 */
function ride(seed: number, way: Way, rules: Rules, toFirstLock = false): Ride {
  const seam = rules === 'rule 1 alone' ? ruleOneAlone() : null;
  const real = buildModules();
  const sim = createSim(start, seed, 'computer', seam === null ? real : seam.modules);
  const state: State = sim.state;
  const rider = riderOf(way, seed);
  const what = `seed ${seed}, ${way}, ${rules}`;
  const fights: FightRead[] = [];
  let open: FightRead | null = null;
  let stillRun = NONE;
  let steps = NONE;
  // The field's own list, not the seam's: what stands near a place.
  const near = (at: Vec, reach: number): Solid[] => real.field.solidsNear?.(state, sim.ctx, at, reach) ?? [];
  expect(state.field.bounds, `${what}: the field has no wall`).toBeUndefined();
  expect(mapShape(state), `${what}: the field's shape`).toBe(OPEN_FIELD);
  while (state.run.end === null && steps < CAP_STEPS) {
    const before = { x: state.rider.pos.x, y: state.rider.pos.y };
    const body = state.boss?.enemyId;
    const report = sim.step(rider.inputs(state));
    steps += 1;
    const knight = { x: state.rider.pos.x, y: state.rider.pos.y };
    if (open !== null && report.worldTick) {
      const ring = state.boss?.ring;
      const pocket = ring !== undefined && ring !== null && inPocket(near(knight, CLEAR), ring, knight);
      open.ticks += 1;
      const stands = state.enemies.find((x) => x.id === body && !x.gone);
      if (stands !== undefined) {
        open.bodyHp = stands.hp;
        open.bodyMaxHp = stands.maxHp;
      }
      if (pocket) open.pocketTicks += 1;
      stillRun = knight.x === before.x && knight.y === before.y ? stillRun + 1 : NONE;
      if (stillRun > open.still) open.still = stillRun;
      for (const e of report.events) {
        if (e.type !== 'riderHit') continue;
        const own = e.from === body;
        open.hits += 1;
        if (own) open.own += 1;
        if (pocket) open.hitsInPocket += 1;
        if (pocket && own) open.ownInPocket += 1;
      }
    }
    for (const e of report.events) {
      if (e.type === 'ringLocked') {
        const ring = state.boss?.ring;
        expect(ring?.locked, `${what}: the ring of fight ${e.fight + 1} at its lock`).toBe(true);
        const at = { x: ring!.x, y: ring!.y };
        const ruled = ringSpot(near(knight, ring!.r + ring!.r - KEEP), knight, ring!.r, CLEAR, KEEP);
        open = {
          fight: e.fight, card: level.fights[e.fight]!.card, lockTick: state.clock.tick,
          slid: away(at, knight), ruleTwoSlide: away(ruled, knight),
          killedTick: null, escapedTick: null, ticks: NONE, pocketTicks: NONE, still: NONE, hits: NONE, own: NONE, hitsInPocket: NONE, ownInPocket: NONE, bodyHp: null, bodyMaxHp: null,
        };
        fights.push(open);
        stillRun = NONE;
        // The two states of the rules, held at the lock (the header).
        if (seam !== null) expect(open.slid, `${what}, fight ${e.fight + 1}, tick ${open.lockTick}: rule 1 alone, the ring locks round the knight`).toBeLessThanOrEqual(EPS_L);
        else expect(away(at, ruled), `${what}, fight ${e.fight + 1}, tick ${open.lockTick}: rules 1 and 2, the ring locks on rule 2's own spot`).toBeLessThanOrEqual(EPS_L);
      }
      if (open !== null && e.type === 'bossKilled' && e.fight === open.fight) {
        open.killedTick = state.clock.tick;
        open = null;
      }
      if (open !== null && e.type === 'bossEscaped' && e.fight === open.fight) {
        open.escapedTick = state.clock.tick;
        open = null;
      }
    }
    if (toFirstLock && fights.length > NONE) break;
  }
  if (seam !== null) expect(seam.answered, `${what}: the seam was asked`).toBeGreaterThan(NONE);
  const end = state.run.end;
  return {
    seed, way, rules, fights,
    end: end !== null ? end.route : toFirstLock ? 'the first lock' : `no end (the bed's cap of ${CAP_STEPS} steps)`,
    endTick: state.clock.tick, steps, hash: sim.hash(), answered: seam === null ? NONE : seam.answered,
  };
}

function fightLine(f: FightRead): string {
  const seen = f.bodyHp === null || f.bodyMaxHp === null ? 'its health not seen' : `its health last seen ${Math.round(f.bodyHp)} of ${Math.round(f.bodyMaxHp)}`;
  const ended = f.killedTick !== null ? `killed at tick ${f.killedTick}` : f.escapedTick !== null ? `not killed (it left at tick ${f.escapedTick}; ${seen})` : `not killed (${seen})`;
  return `fight ${f.fight + 1} (${f.card}): ${ended}; the ring locked at tick ${f.lockTick}, ${f.slid.toFixed(2)} L off the knight (rule 2's spot ${f.ruleTwoSlide.toFixed(2)} L off him); `
    + `${seconds(f.ticks)} s of fight, ${seconds(f.pocketTicks)} s in a pocket, the longest still ${seconds(f.still)} s; `
    + `hits ${f.hits} (the fight's own body's ${f.own}), in a pocket ${f.hitsInPocket} (${f.ownInPocket})`;
}

function rideLine(r: Ride): string {
  return `seed ${r.seed}, ${r.way}, ${r.rules}: ${r.fights.length === NONE ? 'no ring locked' : r.fights.map(fightLine).join(' | ')}; `
    + `the ride ended by ${r.end} at tick ${r.endTick} (${r.steps} steps); hash ${r.hash}`;
}

/** The line of one state of the rules over its six rides: the giant killed or not, the seconds shut in. */
function stateLine(rules: Rules, rides: readonly Ride[]): string {
  const of = rides.filter((r) => r.rules === rules);
  const giant = (r: Ride): FightRead | undefined => r.fights[NONE];
  const each = (read: (f: FightRead) => string): string => of.map((r) => { const f = giant(r); return f === undefined ? 'no lock' : read(f); }).join(', ');
  return `${rules}, ${of.length} rides (${of.map((r) => `${r.seed} ${r.way}`).join('; ')}): the giant killed in ${of.filter((r) => giant(r)?.killedTick != null).length} (its health last seen, of ${each((f) => String(f.bodyMaxHp === null ? '?' : Math.round(f.bodyMaxHp))).split(', ')[NONE]}: ${each((f) => (f.killedTick !== null ? 'killed' : f.bodyHp === null ? '?' : String(Math.round(f.bodyHp))))}); `
    + `seconds in a pocket in its fight: ${each((f) => seconds(f.pocketTicks))}; the longest still, s: ${each((f) => seconds(f.still))}; `
    + `the fight's own body's hits: ${each((f) => String(f.own))}, in a pocket: ${each((f) => String(f.ownInPocket))}; rings that slid: ${of.filter((r) => (giant(r)?.slid ?? NONE) > EPS_L).length}`;
}

describe('addendum 007, rule 9, the measure\'s own reading of a pocket, on shapes laid by hand', () => {
  // A ring of the giant's own radius about the ground's middle, and a round prop of the knight's body's size.
  const r = data.number('boss_arena_radius_L');
  const ring = { x: NONE, y: NONE, r };
  const prop = (x: number, y: number, cls: Solid['class'] = 'small'): Solid => ({ id: 1, class: cls, shape: { kind: 'circle', x, y, r: BODY } });
  // The knight with his body's edge on the wall, on the ring's own level; a prop inside, its edge on his other side.
  const knight = { x: r - BODY, y: NONE };
  const touching = prop(knight.x - BODY - BODY, NONE);

  it('the data: a knight with a prop at each shoulder is narrower than a way out, and the keep-inside is deeper than his body', () => {
    expect(BODY + BODY).toBeLessThan(CLEAR);
    expect(KEEP).toBeGreaterThan(BODY);
    expect(r).toBeGreaterThan(KEEP + CLEAR + BODY + BODY);
  });

  it('between the wall and a prop that touches him: in a pocket', () => {
    expect(inPocket([touching], ring, knight)).toBe(true);
  });

  it('the prop a way out\'s width farther from him: in none', () => {
    expect(inPocket([prop(touching.shape.x - CLEAR, NONE)], ring, knight)).toBe(false);
  });

  it('the knight the keep-inside deep, the prop touching him: in none (the wall is farther than a way out\'s width)', () => {
    const deep = { x: r - KEEP, y: NONE };
    expect(inPocket([prop(deep.x - BODY - BODY, NONE)], ring, deep)).toBe(false);
  });

  it('a prop wholly outside the ring is no pocket of the ring, though it touches the wall where he stands', () => {
    expect(inPocket([prop(r + BODY, NONE)], ring, knight)).toBe(false);
  });

  it('a prop the wall crosses, he beside it at the wall: in a pocket', () => {
    const crossed = prop(r, BODY + BODY);
    expect(solidGap(crossed.shape, ring.x, ring.y)).toBeLessThan(r);
    expect(inPocket([crossed], ring, knight)).toBe(true);
  });

  it('a map\'s wall, a gate and a live barrier are no prop; a pillar is one', () => {
    for (const cls of ['wall', 'gate', 'barrier'] as const) expect(inPocket([prop(touching.shape.x, NONE, cls)], ring, knight), cls).toBe(false);
    expect(inPocket([prop(touching.shape.x, NONE, 'pillar')], ring, knight)).toBe(true);
  });

  it('with no prop: in none', () => {
    expect(inPocket([], ring, knight)).toBe(false);
  });
});

/**
 * How many seeds, from the scout's first pick on, the ride of every npm test may try for one whose lock rule 2
 * slides: a size of the test, no number of the game. Which seed's lock rule 2 slides turns with the view the
 * field starts at and with every ride of the level that moves (the keeper's row O3177: at another row of the
 * view the scout's pick locks where rule 2 would lock it too, and this test was red on a tree with no fault).
 * So the pick is where the search starts and no more. On the stored view the pick slides and one ride is ridden.
 */
const SEEK = 8;
/** The limit of the seeking test, in the machine's milliseconds: a real ride's limit for each seed it may try. */
const SEEK_MS = SEEK * REAL_RIDE_MS;

describe('addendum 007, rule 9: the seam of `rule 1 alone` on a real ride (the real loop, every real module, the bed\'s kiter, the first seed from the scout\'s pick on whose lock rule 2 slides)', () => {
  it('to the lock of the giant\'s ring: on every seed tried the seam is asked and the ring locks round the knight; on one of them rule 2 would have slid it', () => {
    const tried: string[] = [];
    let parted: Ride | undefined;
    for (let on = NONE; on < SEEK && parted === undefined; on++) {
      const seed = PARTING_SEEDS[NONE]! + on;
      const r = ride(seed, 'the kiter', 'rule 1 alone', true);
      expect(r.fights.length, `seed ${seed}: a ring locked`).toBe(1);
      const f = r.fights[NONE]!;
      expect(f.fight, `seed ${seed}: the level's first fight`).toBe(NONE);
      expect(f.slid, `seed ${seed}: the ring is round the knight`).toBeLessThanOrEqual(EPS_L);
      expect(r.answered, `seed ${seed}: the seam answered`).toBeGreaterThan(NONE);
      tried.push(`seed ${seed}: rule 2's spot ${f.ruleTwoSlide.toFixed(2)} L off him`);
      // The seam bit: with rule 2 the lock of this ride lies elsewhere, so the two states are two.
      if (f.ruleTwoSlide > EPS_L) parted = r;
    }
    console.log(`READING six rides, the seeds tried by the ride of every npm test (${tried.length} of ${SEEK} at most): ${tried.join('; ')}`);
    expect(parted, `rule 2 would have slid the ring of none of the ${SEEK} seeds tried (${tried.join('; ')}): the seam is not shown to bite`).toBeDefined();
    console.log(`READING six rides, the ride of every npm test: ${rideLine(parted!)}; the seam answered ${parted!.answered} asks`);
  }, SEEK_MS);
});

describe.skipIf(SCOUT === NONE)('MEASURE: the seeds on from the bed\'s first whose giant\'s ring rule 2 slides (the scout of the six rides)', () => {
  for (let on = NONE; on < SCOUT; on++) {
    const seed = BED_SEEDS[NONE] + on;
    it(`seed ${seed}, the kiter, rule 1 alone, to the lock`, () => {
      const r = ride(seed, 'the kiter', 'rule 1 alone', true);
      console.log(`READING six rides, the scout: ${rideLine(r)}`);
    });
  }
});

describe.skipIf(!ASKED)('MEASURE: addendum 007, rule 9, the six rides with rule 1 alone and with rules 1 and 2', () => {
  for (const set of SETS) {
    const rides: Ride[] = [];
    for (const rules of RULES) {
      for (const seed of set.seeds) {
        for (const way of WAYS) {
          it(`${set.name}, ${rules}: seed ${seed}, ${way}`, () => {
            const r = ride(seed, way, rules);
            console.log(`READING six rides, ${set.name}: ${rideLine(r)}`);
            rides.push(r);
            expect(r.fights.length, 'the ride met the giant\'s ring').toBeGreaterThan(NONE);
            expect(r.fights[NONE]!.fight, 'the level\'s first fight').toBe(NONE);
          }, MEASURED_RIDE_MS);
        }
      }
    }

    it(`${set.name}: the two lines of rule 9, one a state of the rules`, () => {
      expect(rides.length).toBe(RULES.length * set.seeds.length * WAYS.length);
      for (const rules of RULES) console.log(`READING six rides, rule 9, ${set.name}: ${stateLine(rules, rides)}`);
      // Rule 1 alone, every ring round the knight; with rule 2, no second in a pocket is promised and none is held.
      for (const r of rides) if (r.rules === 'rule 1 alone') for (const f of r.fights) expect(f.slid, rideLine(r)).toBeLessThanOrEqual(EPS_L);
    });
  }
});
