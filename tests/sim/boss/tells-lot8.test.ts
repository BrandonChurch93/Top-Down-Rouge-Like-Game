// LOT 8 of the sweep of the bosses' rules (the lead's bb57): what a tell does where its card may not begin,
// and what the mark it lays keeps (src/sim/boss/index.ts, startTell and layTell). Each clause was written
// against a change of those two that every test of the bosses left green (the record J 153).
//
// THE PLAN. ENEMIES-bosses.md l.144, l.145 (LR29): "an attack with no such place is swapped for its role's
// plain attack, played with its own full tell; a plain attack with no such place gives way to the rest".
// Card G3 (l.648): the Wall Breaker's lane ends "in a Landing ring"; the two are one mark for the check.
// Card G2: the Pounce Chain. Card B4 (l.292): the Twin Charge. Card B1 (l.262): "a shorter lane less".
// Card G1 (l.628) and ENEMIES-behaviours.md l.29, "Skip blocked or unsafe points".
// R89 (src/sim/contract/modules.ts, EnemiesModule.landRuleAim): the inherited card that is told in the place
// of its added attack asks the land's rule its aim there: a null and it does not begin, a turned bearing is
// the card's.
//
// WHAT IS HELD:
//   1. a Wall Breaker whose end ring alone shuts the way out gives its place to the Ram, which asks the
//      land's rule there: a null and the giant rests, a turned aim is the Ram's;
//   2. a Pounce Chain with no way out gives its place to the Cut-in, which asks the land's rule there;
//   3. the Twin Charge of the second loop has its runs again;
//   4. a recovery the signature makes longer is as long in the second loop as in the first;
//   5. a Quake Stomp with the land's own gaps and no way out gives its place to the Charge, not to the rest;
//   6. a Warcry Rally with no mark to tell writes no key of entry marks;
//   7. a Charge whose lane has no length still hurts for a tick.
//
// THE SCENE OF 1: the knight stands in a pocket of ground that the blows of other bodies leave (READING C, the
// lead's ruling of Dec 7, 2026, 12:39 PM MT: a shape of another body that hurts in the tell is read by its
// ticks, its ground grown by boss_safe_gap_L / 2). The pocket lies round the lane's end and is wider than the
// lane, so the Ram's lane leaves a place beside it; every such place is under the end ring, so the Wall
// Breaker leaves none.
// Every number of the game is read from the data by its name or from the state the boss laid; the sizes of
// the scenes are the test's own.
import { describe, expect, it, vi } from 'vitest';
import { enemyCardNumber, kitCardNumber, levels, proseNumber } from '../../../src/data/index';
import { bellsideSinkhole, sinkholeOwn } from '../../../src/sim/boss/breaker-la3';
import { looseDrum } from '../../../src/sim/boss/breaker-la8';
import { giantOf } from '../../../src/sim/boss/kit';
import type { GiantOf } from '../../../src/sim/boss/kit';
import { hypot } from '../../../src/core/math';
import { NO_MAKER, addHazard } from '../../../src/sim/contract/index';
import type { Ctx, Enemy, Hazard, LevelId, State, Vec } from '../../../src/sim/contract/index';
import { NEAR, at, bossBody, bossFixture, enter, hazard, hookMeasure, own, planNumber, radians, rideRound, rideTo, tick, until, untilPhase } from './helpers';
import type { BossFixture } from './helpers';

/**
 * This file's own limit for a test, in milliseconds (the lead's rule of Dec 4, 2026, 1:22 AM MT: a test's
 * limit is a named number of its own, and none stands on vitest's own). The tests play the boss's fixture,
 * not the real loop. No number of the game.
 */
const FIXTURE_TEST_MS = 60_000;
vi.setConfig({ testTimeout: FIXTURE_TEST_MS });

/** The heading of the two inherited cards the tests ask of, as the plan writes it (ENEMIES-behaviours.md l.150, l.225). */
const HEADING: Partial<Record<GiantOf, string>> = {
  'Pack Flanker': 'Giant Cut-in, inherited giant Pack Flanker move',
  'Charger': 'Giant Ram, inherited giant Telegraphed Charger move',
};
/** The place of the added attack in a giant's loop, counted from nothing (ENEMIES-bosses.md l.614: the third attack). */
const ADDED_PLACE = 2;
/** The room the pocket leaves a clear disk's centre along the lane and beside the nearest place off it, in L: a size of the test. */
const ROOM_L = 1 / 2;
/** The radius of a blow of the test, in rings: so large that its edge is all but a straight line over the ring. A size of the test. */
const BLOW_RINGS = 64;
/** The turn of the test's rule, in radians: a turn of the test. */
const TURN = Math.PI / 12;

const g3 = (field: string, name: string): number => kitCardNumber('G3', field, name);
const ram = (field: string, name: string): number => enemyCardNumber(HEADING['Charger']!, field, name);

/** The first fight of the levels that is a giant of a kind. */
function fightOf(kind: GiantOf): { level: LevelId; fight: number } {
  for (const land of levels) {
    for (const lv of land.levels) {
      const fight = lv.fights.findIndex((x) => giantOf(x) === kind);
      if (fight >= 0) return { level: `LA${land.number}.${lv.level}` as LevelId, fight };
    }
  }
  throw new Error(`no giant made of the ${kind}`);
}

/** A giant of a kind in its ring, on the first tick of its fight. */
function giant(kind: GiantOf): BossFixture {
  const where = fightOf(kind);
  const f = bossFixture({ level: where.level });
  enter(f, where.fight);
  expect(own(f).kind).toBe('giant');
  expect(own(f).giant).toBe(kind);
  return f;
}

function place(f: BossFixture, pos: Vec): void {
  const b = bossBody(f);
  b.pos = { ...pos };
  b.prev = { ...pos };
}

/** The knight at a place, and still there (the stub of the rider moves nobody): no stride of his is read. */
function stand(f: BossFixture, pos: Vec): void {
  rideTo(f, pos);
  rideTo(f, pos);
}

/** Run to the last tick before the place of the added attack begins, the knight on the giant: nearer than every range. */
function beforeAdded(f: BossFixture): void {
  until(f, () => {
    stand(f, bossBody(f).pos);
    const o = own(f);
    return o.phase === 'rest' && o.step === ADDED_PLACE - 1 && o.until - f.state.clock.tick <= 1;
  }, 'the last tick before the place of the added attack');
}

/** The hazards of the boss's that are not spent. */
function told(f: BossFixture): Hazard[] {
  return f.state.hazards.filter((h) => h.owner === 'boss' && h.phase !== 'spent');
}

/** What the test's rule was asked for an aim, and what it answers. */
interface Door {
  aim: (plain: Vec) => Vec | null;
  aims: { tick: number; card: string; plain: Vec }[];
}

/** The double of the land's rule on the fixture's own module of the enemies: the aim alone (land-rule-ask.test.ts has the whole door). */
function door(f: BossFixture): Door {
  const d: Door = { aim: (plain) => plain, aims: [] };
  Object.assign(f.ctx.modules.enemies, {
    landRuleAim(s: State, _c: Ctx, _body: Enemy, card: string, plain: Vec): Vec | null {
      d.aims.push({ tick: s.clock.tick, card, plain: { ...plain } });
      return d.aim(plain);
    },
  });
  return d;
}

/** Where the Giant Battering Rammer stands for the scene: its lane, at its card's length, lies along x across the ring's middle. */
function rammerAt(f: BossFixture): Vec {
  const ring = f.state.boss!.ring!;
  return { x: ring.x - g3('Tell', 'long_L') / 2, y: ring.y };
}

/** The end of the Wall Breaker's lane from the scene's place, read off the end ring the boss itself lays there with no blow about. */
function laneEnd(): Vec {
  const f = giant('Charger');
  beforeAdded(f);
  const from = rammerAt(f);
  place(f, from);
  stand(f, { x: from.x + g3('Tell', 'long_L'), y: from.y });
  tick(f);
  // With no blow about, the Wall Breaker is told there: the scene's place is in its When and has its way out.
  expect(own(f).phase).toBe('tell');
  expect(own(f).attack).toBe('wallbreaker');
  const ring = f.state.hazards.find((h) => h.id === own(f).endRing)!;
  if (ring.shape.kind !== 'circle') throw new Error(`the end ring is a ${ring.shape.kind}`);
  expect(ring.shape.r).toBe(g3('Tell', 'radius_L'));
  return { x: ring.shape.x, y: ring.shape.y };
}

/**
 * The scene on its last tick before the place of the added attack: the giant at its place, the knight on the
 * lane's end, and four blows of other bodies that hurt from now to long after, which leave a pocket round
 * the lane's end. A clear disk's centre keeps boss_safe_gap_L / 2 from each blow: the ground left it is
 * ROOM_L each way along the lane, and across it out to ROOM_L beyond the nearest place off the lane.
 */
function pocket(f: BossFixture, end: Vec): void {
  const n = f.data.number;
  const keeps = n('boss_safe_gap_L') / 2;
  // The nearest a clear disk's centre comes to the lane's middle line: half the lane and the keep.
  const beside = g3('Tell', 'wide_L') / 2 + keeps;
  // Every place of the pocket is under the end ring's keep, and the ground beside the lane has places in it:
  // else the scene says nothing.
  expect(hypot(ROOM_L, beside + ROOM_L)).toBeLessThan(g3('Tell', 'radius_L') + keeps - NEAR);
  // The knight reaches a place beside the lane in the Ram's plain tell.
  expect(beside + ROOM_L).toBeLessThan((ram('Tell', 'time_s') - n('boss_reach_margin_s')) * n('knight_ride_speed_L_s'));
  beforeAdded(f);
  place(f, rammerAt(f));
  stand(f, end);
  const r = BLOW_RINGS * f.state.boss!.ring!.r;
  const now = f.state.clock.tick;
  const along = keeps + ROOM_L;
  const across = beside + ROOM_L + keeps;
  for (const [dx, dy] of [[r + along, 0], [-r - along, 0], [0, r + across], [0, -r - across]] as const) {
    addHazard(f.state, {
      ownerId: NO_MAKER, owner: 'enemies', attack: 'a blow of the test', class: 'Graze', phase: 'live',
      shape: { kind: 'circle', x: end.x + dx, y: end.y + dy, r }, liveAt: now, endAt: now + f.ctx.ticks(n('level_length_s')),
      once: false, own: {},
    });
  }
}

describe('J LOT 8: a Wall Breaker whose end ring alone shuts the way out gives its place to the Ram (card G3; l.144, l.145)', () => {
  it('the Ram is told there, checked in its turn by its own lane: no Wall Breaker, and no rest', () => {
    const end = laneEnd();
    const f = giant('Charger');
    pocket(f, end);
    tick(f);
    expect(own(f).phase).toBe('tell');
    expect(own(f).attack).toBe('ram');
    const marks = told(f);
    expect(marks).toHaveLength(1);
    expect(marks[0]!.tellAt).toBe(f.state.clock.tick);
    // The Ram's tell is its own (the first loop's is longer).
    const more = own(f).loop === 0 ? f.data.number('boss_first_loop_extra_tell_s') : 0;
    expect(marks[0]!.liveAt - marks[0]!.tellAt!).toBe(f.ctx.ticks(ram('Tell', 'time_s') + more));
  });

  it('R89: the Ram told there asks the land\'s rule its aim; a null and it does not begin: the land\'s rest stands in the place, and then the opening', () => {
    const end = laneEnd();
    const f = giant('Charger');
    const d = door(f);
    pocket(f, end);
    d.aim = () => null;
    const asked = d.aims.length;
    tick(f);
    expect(d.aims.slice(asked).map((a) => [a.tick, a.card])).toEqual([[f.state.clock.tick, HEADING['Charger']]]);
    expect(own(f).phase).toBe('rest');
    expect(own(f).attack).toBe('');
    expect(told(f)).toEqual([]);
    until(f, () => own(f).phase !== 'rest', 'the end of the rest');
    expect(own(f).phase).toBe('opening');
  });

  it('R89: an aim the rule turns there is the Ram\'s, laid on the tick it was taken', () => {
    const end = laneEnd();
    const f = giant('Charger');
    const d = door(f);
    pocket(f, end);
    d.aim = (plain) => ({ x: plain.x * Math.cos(TURN) - plain.y * Math.sin(TURN), y: plain.x * Math.sin(TURN) + plain.y * Math.cos(TURN) });
    tick(f);
    expect(own(f).phase).toBe('tell');
    expect(own(f).attack).toBe('ram');
    const plain = d.aims.at(-1)!.plain;
    const want = d.aim(plain)!;
    // The turn is one a reader can tell from none.
    expect(hypot(want.x - plain.x, want.y - plain.y)).toBeGreaterThan(NEAR);
    expect(Math.cos(own(f).aim)).toBeCloseTo(want.x);
    expect(Math.sin(own(f).aim)).toBeCloseTo(want.y);
    expect(own(f).chain[0]!.aim).toBe(own(f).aim);
    expect(told(f)).toHaveLength(1);
    expect(told(f)[0]!.tellAt).toBe(f.state.clock.tick);
  });
});

describe('J LOT 8: a Pounce Chain whose first lane leaves no way out gives its place to the Cut-in (card G2; l.144, l.145)', () => {
  it('R89: the Cut-in is tried there, so the land\'s rule is asked its aim on that tick by the card\'s heading; with no way out of its own lane the giant rests', () => {
    const f = giant('Pack Flanker');
    const d = door(f);
    const ring = f.state.boss!.ring!;
    beforeAdded(f);
    // For the tick, a ring too small for a clear disk (the scene of tests/sim/boss/giant-flanker.test.ts): no lane has a way out.
    const whole = ring.r;
    ring.r = f.data.number('way_out_clear_L') / 2 - NEAR;
    place(f, { x: ring.x - kitCardNumber('G2', 'When', 'from_L') - NEAR, y: ring.y });
    stand(f, { x: ring.x, y: ring.y });
    const asked = d.aims.length;
    tick(f);
    ring.r = whole;
    expect(d.aims.slice(asked).map((a) => [a.tick, a.card])).toEqual([[f.state.clock.tick, HEADING['Pack Flanker']]]);
    expect(own(f).phase).toBe('rest');
    expect(own(f).attack).toBe('');
    expect(told(f)).toEqual([]);
  });
});

/** One: a count of the test. */
const ONE = 1;
/** Half: a share of the test. */
const HALF = 1 / 2;
/** The place among the fixture's own level's fights of the giant that calls (tests/sim/boss/giant-marks-free.test.ts): the first, counted from nothing. */
const CALLER_FIGHT = 0;
/** The loops a test of a later loop rides, counted from nothing: the first and the one after. A size of the test. */
const LOOPS = [0, 1];

/** The Breaker of a land, plain or stronger, in its ring; of the first land that has one where none is named. */
function breaker(strong: boolean, land?: number): BossFixture {
  for (const l of levels) {
    if (land !== undefined && l.number !== land) continue;
    for (const lv of l.levels) {
      const fight = lv.fights.findIndex((x) => x.role === 'Breaker' && (x.strongerForm === true) === strong);
      if (fight < 0) continue;
      const f = bossFixture({ level: `LA${l.number}.${lv.level}` as LevelId });
      enter(f, fight);
      expect(own(f).kind).toBe('breaker');
      return f;
    }
  }
  throw new Error(`no ${strong ? 'stronger' : 'plain'} Breaker${land === undefined ? '' : ` in land ${land}`}`);
}

/** Run to the last tick of the rest that follows an attack, in a loop. */
function restAfter(f: BossFixture, attack: string, loop: number): void {
  until(f, () => own(f).loop === loop && own(f).phase === 'rest' && own(f).attack === attack && own(f).until - f.state.clock.tick <= 1, `the last tick of the rest after the ${attack} of loop ${loop}`);
}

describe('J LOT 8: the Twin Charge of a later loop (card B4, ENEMIES-bosses.md l.292)', () => {
  it('has its runs again: as many lanes as in the first loop, the first of them numbered as the first', () => {
    const f = breaker(true);
    const ring = f.state.boss!.ring!;
    // A run laid with its middle on the ring's middle is whole, and so is the run back along it (tests/sim/boss/twin.test.ts).
    const half = f.data.number('breaker.charge.length_L') / 2;
    expect(half + f.data.number('enemy_boss_hurt_radius_L')).toBeLessThan(ring.r);
    const from = { x: ring.x - half, y: ring.y };
    const lanes: number[] = [];
    const firsts: number[] = [];
    for (const loop of LOOPS) {
      restAfter(f, 'quake', loop);
      place(f, from);
      rideTo(f, { x: ring.x, y: ring.y });
      tick(f);
      expect(own(f).phase, `loop ${loop}`).toBe('tell');
      expect(own(f).attack, `loop ${loop}`).toBe('twin');
      firsts.push(own(f).run);
      const seen = new Set<number>(told(f).map((h) => h.id));
      until(f, () => own(f).phase === 'strike', 'the first run');
      until(f, () => own(f).until - f.state.clock.tick <= 1, 'the last tick of the first run');
      // The rider is back where the Ogre started when the first run ends: the second lane runs back.
      rideTo(f, from);
      until(f, () => {
        for (const h of told(f)) seen.add(h.id);
        return own(f).phase === 'opening';
      }, 'the opening');
      lanes.push(seen.size);
    }
    // The card's name: more than one run.
    expect(lanes[0]).toBeGreaterThan(ONE);
    expect(lanes[1]).toBe(lanes[0]);
    expect(firsts[1]).toBe(firsts[0]);
  });
});

describe('J LOT 8: a recovery the signature makes longer, loop after loop (src/sim/boss/breaker.ts, BreakerSeams.recovering; LA3-blighted-mire.md l.34)', () => {
  it('the rider on the lip in the Smash\'s open recovery makes it colossus.sinkhole.open_s long in the second loop as in the first', () => {
    const f = breaker(false, bellsideSinkhole().land);
    const ring = f.state.boss!.ring!;
    const n = f.data.number;
    const long = f.ctx.ticks(n('colossus.sinkhole.open_s'));
    expect(long).toBeGreaterThan(f.ctx.ticks(planNumber('breaker.smash.recovery_s')));
    // From the Colossus's middle to the middle of the Smash's ring (card B2).
    const reach = n('enemy_boss_hurt_radius_L') + planNumber('breaker.smash.offset_L');
    for (const loop of LOOPS) {
      restAfter(f, 'charge', loop);
      // Each loop's Smash on ground of its own, a side of the ring's middle each: the disk of the loop before may stand yet.
      const disk = { x: ring.x + (loop === LOOPS[0] ? -ring.r : ring.r) / 2, y: ring.y };
      place(f, { x: disk.x - reach, y: disk.y });
      rideTo(f, disk);
      tick(f);
      expect(own(f).phase, `loop ${loop}`).toBe('tell');
      expect(own(f).attack, `loop ${loop}`).toBe('smash');
      const g = sinkholeOwn(f.state.boss!);
      expect(g.shown, `loop ${loop}: the lip is offered`).toBe(true);
      untilPhase(f, 'recovery', 'smash');
      const from = f.state.clock.tick;
      tick(f);
      // A place on the lip: against the rim from outside, at the bearing the boss laid it.
      rideTo(f, at(disk, g.lip, g.r + n('rider_body_radius_L') / 2));
      tick(f);
      expect(sinkholeOwn(f.state.boss!).reached, `loop ${loop}: the lip is reached`).toBe(true);
      expect(own(f).until - from, `loop ${loop}: the recovery's length`).toBe(long);
      rideTo(f, { x: ring.x, y: ring.y });
    }
  });
});

describe('J LOT 8: the Quake Stomp with the land\'s own gaps and no way out (src/sim/boss/breaker.ts, BreakerSeams.gaps; LA8-dawnreach-terrace.md l.52; l.144)', () => {
  it('gives its place to the plain attack, the Charge, with its own full tell: no rest in its place', () => {
    const f = breaker(false, looseDrum().land);
    const ring = f.state.boss!.ring!;
    const n = f.data.number;
    // The rest before the Quake of the second loop (a plain tell, no first-loop extra), as tests/sim/boss/wayout.test.ts rides it.
    until(f, () => own(f).loop === LOOPS[1] && own(f).phase === 'recovery' && own(f).attack !== 'quake' && own(f).step > 0, 'the recovery before the Quake');
    untilPhase(f, 'rest');
    until(f, () => own(f).phase === 'rest' && own(f).until - f.state.clock.tick <= 1, 'the last tick of the rest');
    // A ring whose wall is where a gap of the land's width starts to count (LR471 (6): from where it is
    // boss_safe_gap_L wide): no disk of any gap stands on its floor.
    ring.r = n('boss_safe_gap_L') / (2 * Math.sin(radians(proseNumber('titan.quake_gap_deg')) / 2));
    // No solid of the land stands in the scene: the ring's wall alone ends the Charge's lane.
    f.state.field.solids = [];
    place(f, { x: ring.x, y: ring.y });
    rideTo(f, at(ring, 0, ring.r / 2));
    tick(f);
    expect(own(f).phase).toBe('tell');
    expect(own(f).attack).toBe('charge');
    expect(own(f).until - f.state.clock.tick).toBe(f.ctx.ticks(n('breaker.charge.tell_s')));
  });
});

describe('J LOT 8: a Warcry Rally with no mark to tell (card G1; ENEMIES-behaviours.md l.29; the contract\'s BossFight.entryMarks, "never an empty list")', () => {
  it('a field that leaves no point of the wall free: the call is told with no mark, and the key of the entry marks is not written', () => {
    const calls = (): BossFixture => {
      const f = bossFixture();
      enter(f, CALLER_FIGHT);
      // The rider inside the Hook's range, as tests/sim/boss/giant-marks-free.test.ts rides it.
      rideRound(f, hookMeasure('When', 'L') * HALF, Math.PI);
      return f;
    };
    const telling = (f: BossFixture): boolean => own(f).phase === 'tell' && own(f).attack === 'warcry';
    const bare = calls();
    const ticks = until(bare, () => telling(bare), 'the tell of the first Warcry Rally');
    // With every place free the call tells its marks and writes the key.
    expect(own(bare).marks.length).toBeGreaterThan(0);
    expect(bare.state.boss!.entryMarks?.marks.length).toBe(own(bare).marks.length);
    const f = calls();
    for (let i = ONE; i < ticks; i += ONE) tick(f);
    expect(telling(f)).toBe(false);
    // The field's word from the tick before the tell: no place is free (every place is moved).
    f.ctx.modules.field.freePlace = (_state: State, _ctx: Ctx, pos: Vec): Vec => ({ x: pos.x + ONE, y: pos.y });
    tick(f);
    expect(telling(f)).toBe(true);
    expect(own(f).marks).toEqual([]);
    expect(f.state.boss!.entryMarks).toBeUndefined();
    expect('entryMarks' in f.state.boss!).toBe(false);
  });
});

describe('J LOT 8: a strike is at least one tick long (src/sim/boss/index.ts, layTell; card B1, ENEMIES-bosses.md l.262 "a shorter lane less")', () => {
  it('a Charge whose front stands on the ring\'s wall: its lane has no length, and its mark still hurts for a tick before the Wall Stun', () => {
    const f = breaker(false);
    const b = bossBody(f);
    const ring = f.state.boss!.ring!;
    until(f, () => own(f).phase === 'entry' && own(f).until - f.state.clock.tick <= 1, 'the last tick of the entry');
    // The Ogre's front on the wall, east; the knight against the wall beyond its middle: the aim is straight at the wall.
    place(f, { x: ring.x + ring.r - b.hurtRadius, y: ring.y });
    f.state.field.solids = [];
    stand(f, { x: ring.x + ring.r - f.data.number('rider_body_radius_L'), y: ring.y });
    tick(f);
    expect(own(f).phase).toBe('tell');
    expect(own(f).attack).toBe('charge');
    expect(own(f).toWall).toBe(true);
    expect(own(f).lane).toBeLessThanOrEqual(NEAR);
    const mark = hazard(f);
    expect(mark.endAt).toBeGreaterThan(mark.liveAt);
    const live: number[] = [];
    until(f, () => {
      if (f.state.hazards.some((h) => h.id === mark.id && h.phase === 'live')) live.push(f.state.clock.tick);
      return own(f).phase !== 'tell' && own(f).phase !== 'strike';
    }, 'the end of the run');
    expect(live.length).toBeGreaterThan(0);
    expect(own(f).phase).toBe('wallStun');
  });
});
