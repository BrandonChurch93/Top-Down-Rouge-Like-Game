/**
 * A sweep of the bosses' builder's own rules, lot 5: what the frame does with the answers of a Breaker's
 * signature (src/sim/boss/index.ts: signOf, earns, owes, stunOf, stuns, openBy, nowOf, recovers, signBeat).
 * The lead's bb57 of Dec 10, 2026, 10:08 PM MT: one rule line changed at a time in a scratch copy, a test
 * written for each change that stood green.
 *
 * TEN CHANGES STOOD GREEN under the files of these rules, and each is red under a test of this file:
 *   1. earns: it does not turn to the rider                  (a rest and a shut recovery face him)
 *   2. earns: it turns its back                              (the same test)
 *   3. earns: it opens and says it did not                   (it does not walk on the tick it opens)
 *   4. stuns: an entry is stunned                            (the entry is not asked)
 *   5. stuns: a second stun ends at its own end              (the later of the two ends)
 *   6. stuns: the live marks are spent too                   (a mark already striking finishes)
 *   7. stuns: marks of any owner are spent                   (the Breaker's own marks alone)
 *   8. nowOf: the longer tell is told after it rose          (plain tells after a Rise again)
 *   9. recovers: a shorter recovery is taken                 (an answer no longer changes nothing)
 *  10. recovers: the open end moves though shut              (a shut boss's opening's end stands)
 *
 * WHAT THE PLAN AND THE RULINGS SAY:
 *   - game-plan/ENEMIES-bosses.md l.249: a Breaker at rest is "always facing him".
 *   - The manager's ruling of Dec 3, 2026 (BUILD-31, item 6 c), as `stuns` has it: "the stagger begins on the
 *     hit's tick, or on the tick after a live strike's last. If the Titan is open then, or an opening would
 *     begin then, it is open until the later of the two ends; the times are not added. It clears the marks
 *     not yet live on that tick (l.57) and no tell that begins later." ENEMIES-bosses.md l.161: "marks already
 *     striking finish".
 *   - ENEMIES-bosses.md l.146 and l.196: the first loop's tells are longer, and after a Rise again the boss
 *     "starts its loop again from the first attack" with plain tells (the lead's ruling LR34).
 *   - src/sim/boss/breaker.ts, BreakerSeams.recovering: "an answer no longer than the recovery already is
 *     changes nothing".
 *   - src/sim/contract/types.ts, BossFight: "True while the boss is open ..., and the tick the opening ends."
 *
 * THE DOUBLE OF THIS FILE, SAID PLAINLY: the list of the Breaker's signatures (roles.ts, breakerSigns) is
 * given as it is but for its first, whose seams are taken out and three of the test's own put in their
 * place: `earned`, `stunned` and `recovering`, each of which answers when a test arms it and says nothing
 * else. The frame and the kit are the real ones; the signature of that land is NOT played here, so no test of
 * this file holds a rule of a land's card. Every scene is laid by the test's hand on the boss's fixture; the
 * two marks of the sixth test are copies the test makes of the Breaker's own. The tests hold the frame's
 * readings, not a ride.
 *
 * THE KEEPER'S ROW O3140 (the lead's ruling bb73 (3) of Dec 11, 2026, 7:54 AM MT), the last block of this
 * file: ENEMIES-bosses.md l.161 "if the boss is stunned (Wall Stun, self-blast) its marks not yet live are
 * cleared; marks already striking finish" names no tell, and the frame cleared them in a tell alone. On the
 * same double: a told mark of the Breaker's own that stands OUTSIDE a tell (in a rest, in a shut recovery, in
 * an opening) is spent by a stun; one already striking finishes; a mark of another owner stands. The marks
 * are copies the test makes of the Breaker's own, their ticks moved on: no land of today lays such a mark
 * and stuns, so the scene is the test's.
 *
 * Every number of the game is read by name from the data.
 */
import { describe, expect, it, vi } from 'vitest';
import { levels } from '../../../src/data/index';
import { boss } from '../../../src/sim/boss/index';
import { NO_MAKER } from '../../../src/sim/contract/index';
import type { Hazard, LevelId } from '../../../src/sim/contract/index';
import { at, bossBody, bossFixture, enter, hazard, own, rideTo, tick, until } from './helpers';
import type { BossFixture } from './helpers';

/** The double's switches: what each seam answers when it is next asked (null: nothing), and what was asked. */
const sw = vi.hoisted(() => ({
  land: 0,
  earnedS: null as number | null,
  stunS: null as number | null,
  totalS: null as number | null,
  earned: 0,
  stunned: 0,
  told: [] as number[],
}));

vi.mock('../../../src/sim/boss/roles', async (original) => {
  const real = await original<typeof import('../../../src/sim/boss/roles')>();
  const first = real.breakerSigns().find(() => true)!;
  sw.land = first.land;
  return {
    ...real,
    breakerSigns: () => real.breakerSigns().map((sign) => sign.land !== first.land ? sign : {
      ...sign,
      seams: {
        // Each answers once for an arming: "who asks takes it" (index.ts, stunOf).
        earned: () => {
          if (sw.earnedS === null) return null;
          const openS = sw.earnedS;
          sw.earnedS = null;
          sw.earned += 1;
          return { openS };
        },
        stunned: () => {
          if (sw.stunS === null) return null;
          const openS = sw.stunS;
          sw.stunS = null;
          sw.stunned += 1;
          return { openS };
        },
        // What the frame tells it of the moment is kept; it answers while it is armed.
        recovering: (_state: unknown, _ctx: unknown, _fight: unknown, _boss: unknown, now: { extraTellS: number }) => {
          sw.told.push(now.extraTellS);
          return sw.totalS === null ? null : { totalS: sw.totalS };
        },
      },
    }),
  };
});

/**
 * This file's own limit for a test, in milliseconds (the lead's rule of Dec 4, 2026, 1:22 AM MT: a test's
 * limit is a named number of its own). The tests play the boss's fixture, not the real loop. No number of the
 * game.
 */
const FIXTURE_TEST_MS = 60_000;
vi.setConfig({ testTimeout: FIXTURE_TEST_MS });

/** The width under which two lengths of the test are one: the arithmetic's, no width of the game. */
const GRAIN = 1 / (1 << 20);
/** The turns the test puts the rider at, round the boss from the way it faces: bearings of the test. */
const ASIDE = [Math.PI / 2, -Math.PI / 2, Math.PI];
/** How many body widths of the boss the test puts the rider from it: a distance of the test. */
const WIDTHS_AWAY = 3;
/** How many ticks the test lets pass between its two stuns: a count of the test. */
const BETWEEN = 3;

/** The plain Breaker of the double's land in its ring (or its stronger form): the first such fight of the land. */
function breaker(strong = false): BossFixture {
  sw.earnedS = null;
  sw.stunS = null;
  sw.totalS = null;
  sw.earned = 0;
  sw.stunned = 0;
  sw.told = [];
  for (const lv of levels.find((l) => l.number === sw.land)!.levels) {
    const fight = lv.fights.findIndex((x) => x.role === 'Breaker' && (x.strongerForm === true) === strong);
    if (fight < 0) continue;
    const level: LevelId = `LA${sw.land}.${lv.level}`;
    const f = bossFixture({ level });
    enter(f, fight);
    expect(own(f).kind).toBe('breaker');
    return f;
  }
  throw new Error(`land ${sw.land} has no ${strong ? 'stronger' : 'plain'} Breaker`);
}

/** The seconds the double opens the Breaker for: the land's own opening, read by name. */
function openS(f: BossFixture): number {
  return f.data.number('ogre.wrongfoot_open_s');
}

/** One tick's seconds. */
function tickS(f: BossFixture): number {
  return 1 / f.data.stepHz;
}

/** The rider put aside of the boss, and what the boss's facing must be after the tick: at him, from where it stood. */
function facesHim(f: BossFixture, turn: number, what: string): void {
  const b = bossBody(f);
  const from = { x: b.pos.x, y: b.pos.y };
  const to = at(from, own(f).face + turn, WIDTHS_AWAY * 2 * b.radius);
  rideTo(f, to);
  tick(f);
  const away = Math.hypot(to.x - from.x, to.y - from.y);
  const want = { x: (to.x - from.x) / away, y: (to.y - from.y) / away };
  const face = own(f).face;
  expect(Math.abs(Math.cos(face) - want.x), `${what}: the facing's x`).toBeLessThan(GRAIN);
  expect(Math.abs(Math.sin(face) - want.y), `${what}: the facing's y`).toBeLessThan(GRAIN);
  // What the picture is told of it (the body's act).
  expect(Math.abs(b.act!.dir.x - want.x), `${what}: the act's x`).toBeLessThan(GRAIN);
  expect(Math.abs(b.act!.dir.y - want.y), `${what}: the act's y`).toBeLessThan(GRAIN);
}

describe('earns: a Breaker that rests, or stands in a recovery that is not open, faces the rider (ENEMIES-bosses.md l.249)', () => {
  it('turns to him on every tick of a rest, wherever he rides round it', () => {
    const f = breaker();
    until(f, () => own(f).phase === 'rest' && own(f).until - f.state.clock.tick > ASIDE.length, 'a rest long enough');
    for (const turn of ASIDE) {
      facesHim(f, turn, `a rest, the rider ${turn} round`);
      expect(own(f).phase).toBe('rest');
    }
  });

  it('turns to him in a recovery that is not open', () => {
    const f = breaker();
    until(f, () => own(f).phase === 'recovery' && !f.state.boss!.open && own(f).until - f.state.clock.tick > ASIDE.length, 'a shut recovery long enough');
    for (const turn of ASIDE) {
      facesHim(f, turn, `a shut recovery, the rider ${turn} round`);
      expect(own(f).phase).toBe('recovery');
      expect(f.state.boss!.open).toBe(false);
    }
  });
});

describe('earns: an opening the rider earned in a rest takes the rest\'s place on that tick', () => {
  it('the Breaker walks on the tick before and stands on the tick it opens', () => {
    const f = breaker();
    const b = bossBody(f);
    until(f, () => own(f).phase === 'rest' && own(f).until - f.state.clock.tick > BETWEEN, 'a rest long enough');
    // The rider far enough for a walk: across the ring's middle from the boss.
    const ring = f.state.boss!.ring!;
    rideTo(f, { x: 2 * ring.x - b.pos.x, y: 2 * ring.y - b.pos.y });
    const before = { x: b.pos.x, y: b.pos.y };
    tick(f);
    expect(own(f).phase).toBe('rest');
    const walked = Math.hypot(b.pos.x - before.x, b.pos.y - before.y);
    // The pair is no empty pair: it walks at him while it rests.
    expect(walked).toBeGreaterThan(GRAIN);
    const stood = { x: b.pos.x, y: b.pos.y };
    sw.earnedS = openS(f);
    tick(f);
    expect(sw.earned).toBe(1);
    expect(own(f).phase).toBe('earned');
    expect(f.state.boss!.open).toBe(true);
    expect(own(f).until).toBe(f.state.clock.tick + f.ctx.ticks(openS(f)));
    expect(b.pos).toEqual(stood);
  });
});

describe('stuns: a signature\'s stun (the manager\'s ruling of Dec 3, 2026, BUILD-31, item 6 c)', () => {
  it('is not asked while the boss enters: the entry keeps its time and stays shut, and the stun that waited is taken on the tick the entry ends', () => {
    const f = breaker();
    expect(own(f).phase).toBe('entry');
    const end = own(f).until;
    expect(end).toBeGreaterThan(f.state.clock.tick + 1);
    sw.stunS = openS(f);
    while (f.state.clock.tick < end - 1) {
      tick(f);
      expect(own(f).phase, `tick ${f.state.clock.tick}`).toBe('entry');
      expect(sw.stunned, `tick ${f.state.clock.tick}`).toBe(0);
      expect(f.state.boss!.open, `tick ${f.state.clock.tick}`).toBe(false);
      expect(own(f).until, `tick ${f.state.clock.tick}`).toBe(end);
    }
    tick(f);
    expect(f.state.clock.tick).toBe(end);
    expect(sw.stunned).toBe(1);
    expect(own(f).phase).toBe('earned');
    expect(f.state.boss!.open).toBe(true);
  });

  it('laid over a stun that ends later ends with it: "the later of the two ends; the times are not added"', () => {
    const f = breaker();
    until(f, () => own(f).phase === 'rest', 'a rest');
    sw.stunS = openS(f);
    tick(f);
    expect(sw.stunned).toBe(1);
    expect(own(f).phase).toBe('earned');
    const end = own(f).until;
    expect(end).toBe(f.state.clock.tick + f.ctx.ticks(openS(f)));
    // The first stun is longer than the test's wait and a tick: no empty pair.
    expect(end - f.state.clock.tick).toBeGreaterThan(BETWEEN + 1);
    for (let k = 0; k < BETWEEN; k++) tick(f);
    // A second stun of one tick: its own end is sooner than the first's.
    sw.stunS = tickS(f);
    tick(f);
    expect(sw.stunned).toBe(2);
    expect(f.state.clock.tick + f.ctx.ticks(tickS(f))).toBeLessThan(end);
    expect(own(f).phase).toBe('earned');
    expect(own(f).until).toBe(end);
    expect(f.state.boss!.openUntil).toBe(end);
    while (f.state.clock.tick < end - 1) {
      tick(f);
      expect(own(f).phase, `tick ${f.state.clock.tick}`).toBe('earned');
      expect(f.state.boss!.open, `tick ${f.state.clock.tick}`).toBe(true);
    }
    tick(f);
    expect(own(f).phase).not.toBe('earned');
  });

  it('in a tell it spends the Breaker\'s own marks that are not yet live, and no other: a mark already striking finishes, and a mark of another owner stands in its tell', () => {
    const f = breaker();
    until(f, () => own(f).phase === 'tell' && own(f).until - f.state.clock.tick > 1, 'a tell');
    const mark = hazard(f);
    expect(mark.phase).toBe('tell');
    const next = Math.max(...f.state.hazards.map((h) => h.id)) + 1;
    // Two copies of the Breaker's own mark, made by the test: one of its own that strikes already, one of
    // the enemies' in its tell, made by no body.
    const striking: Hazard = { ...structuredClone(mark), id: next, phase: 'live' };
    const other: Hazard = { ...structuredClone(mark), id: next + 1, owner: 'enemies', ownerId: NO_MAKER };
    f.state.hazards.push(striking, other);
    sw.stunS = openS(f);
    tick(f);
    expect(sw.stunned).toBe(1);
    expect(own(f).phase).toBe('earned');
    expect(f.state.boss!.open).toBe(true);
    expect(mark.phase, 'the mark of the tell').toBe('spent');
    expect(striking.phase, 'the mark already striking').toBe('live');
    expect(other.phase, 'the mark of another owner').toBe('tell');
  });
});

describe('nowOf: what a signature is told of the first loop\'s longer tells (ENEMIES-bosses.md l.146, l.196)', () => {
  it('the longer tell is told in the first loop, and no longer after a Rise again in that same loop', () => {
    const f = breaker();
    const extra = f.data.number('boss_first_loop_extra_tell_s');
    expect(extra).toBeGreaterThan(0);
    until(f, () => own(f).phase === 'recovery' && sw.told.length > 0, 'a recovery the signature is asked in');
    expect(own(f).loop).toBe(0);
    expect(sw.told[sw.told.length - 1]).toBe(extra);
    // The Rise again: the boss rests and starts its loop again from the first attack, with plain tells.
    boss.rest!(f.state, f.ctx, f.data.number('revive_boss_rest_s'));
    sw.told = [];
    until(f, () => own(f).phase === 'recovery' && sw.told.length > 0, 'a recovery after the rest');
    // The PICK of boss.rest: the loop's number does not move.
    expect(own(f).loop).toBe(0);
    expect(sw.told.every((s) => s === 0), `told after the rest: ${sw.told.join(' ')}`).toBe(true);
  });
});

describe('recovers: a recovery the signature makes longer (breaker.ts, BreakerSeams.recovering)', () => {
  it('an answer shorter than the recovery changes nothing: it ends on its own tick', () => {
    const f = breaker();
    until(f, () => own(f).phase === 'recovery' && own(f).until - f.state.clock.tick > 1, 'a recovery');
    const end = own(f).until;
    const openEnd = f.state.boss!.openUntil;
    // A recovery of one tick in all is shorter than the kit's.
    sw.totalS = tickS(f);
    while (f.state.clock.tick < end - 1) {
      tick(f);
      expect(own(f).phase, `tick ${f.state.clock.tick}`).toBe('recovery');
      expect(own(f).until, `tick ${f.state.clock.tick}`).toBe(end);
      expect(f.state.boss!.openUntil, `tick ${f.state.clock.tick}`).toBe(openEnd);
    }
    expect(sw.told.length).toBeGreaterThan(0);
    sw.totalS = null;
    tick(f);
    expect(own(f).phase).not.toBe('recovery');
  });

  it('a shut recovery made longer ends later and stays shut, and the opening\'s end the fight holds stands where it stood', () => {
    const f = breaker();
    until(f, () => own(f).phase === 'recovery' && !f.state.boss!.open && own(f).until - f.state.clock.tick > 1, 'a shut recovery');
    const end = own(f).until;
    const openEnd = f.state.boss!.openUntil;
    // A recovery as long as the level's waves is longer than the kit's: a length of the data, a limit of the test.
    sw.totalS = f.data.number('level_length_s');
    tick(f);
    sw.totalS = null;
    expect(own(f).phase).toBe('recovery');
    expect(own(f).until).toBeGreaterThan(end);
    expect(f.state.boss!.open).toBe(false);
    expect(f.state.boss!.openUntil).toBe(openEnd);
  });
});

describe('stuns: a stun clears the Breaker\'s marks not yet live at any time, not in a tell alone (the keeper\'s row O3140; ENEMIES-bosses.md l.161)', () => {
  /** The scenes a stun finds the Breaker in, outside a tell: each brings the fixture there. */
  const SCENES: { name: string; open: boolean; to: (f: BossFixture) => void }[] = [
    { name: 'a rest', open: false, to: (f) => { until(f, () => own(f).phase === 'rest' && own(f).until - f.state.clock.tick > BETWEEN, 'a rest long enough'); } },
    { name: 'a recovery that is not open', open: false, to: (f) => { until(f, () => own(f).phase === 'recovery' && !f.state.boss!.open && own(f).until - f.state.clock.tick > BETWEEN, 'a shut recovery long enough'); } },
    {
      name: 'an opening the rider earned',
      open: true,
      to: (f) => {
        until(f, () => own(f).phase === 'rest' && own(f).until - f.state.clock.tick > BETWEEN, 'a rest long enough');
        sw.earnedS = openS(f);
        tick(f);
        expect(sw.earned).toBe(1);
      },
    },
  ];

  it.each(SCENES)('in $name: a told mark of its own is spent, a mark already striking finishes, and a mark of another owner stands in its tell', ({ open, to }) => {
    const f = breaker();
    // The Breaker's own mark, as its tell lays it: what the copies are made of, and how far off its strike was.
    until(f, () => own(f).phase === 'tell' && own(f).until - f.state.clock.tick > 1, 'a tell');
    const seed = structuredClone(hazard(f));
    const ahead = seed.liveAt - f.state.clock.tick;
    const lasts = seed.endAt - seed.liveAt;
    expect(ahead).toBeGreaterThan(0);
    to(f);
    expect(own(f).phase).not.toBe('tell');
    expect(f.state.boss!.open).toBe(open);
    const now = f.state.clock.tick;
    const next = Math.max(...f.state.hazards.map((h) => h.id)) + 1;
    const me = bossBody(f).id;
    // Three copies, their ticks moved on from now: a told one of its own, one of its own that strikes
    // already, and a told one of the enemies', made by no body.
    const told: Hazard = { ...structuredClone(seed), id: next, ownerId: me, phase: 'tell', liveAt: now + ahead, endAt: now + ahead + lasts };
    const striking: Hazard = { ...structuredClone(seed), id: next + 1, ownerId: me, phase: 'live', liveAt: now, endAt: now + ahead + lasts };
    const other: Hazard = { ...structuredClone(seed), id: next + 2, owner: 'enemies', ownerId: NO_MAKER, phase: 'tell', liveAt: now + ahead, endAt: now + ahead + lasts };
    f.state.hazards.push(told, striking, other);
    sw.stunS = openS(f);
    tick(f);
    expect(sw.stunned).toBe(1);
    expect(own(f).phase).toBe('earned');
    expect(f.state.boss!.open).toBe(true);
    expect(told.phase, 'the told mark of its own').toBe('spent');
    expect(striking.phase, 'the mark already striking').toBe('live');
    expect(other.phase, 'the mark of another owner').toBe('tell');
  });

  it.each(SCENES)('in $name, with no stun: the told mark of its own stands in its tell on the next tick (the stun is what spends it)', ({ to }) => {
    const f = breaker();
    until(f, () => own(f).phase === 'tell' && own(f).until - f.state.clock.tick > 1, 'a tell');
    const seed = structuredClone(hazard(f));
    const ahead = seed.liveAt - f.state.clock.tick;
    const lasts = seed.endAt - seed.liveAt;
    to(f);
    const now = f.state.clock.tick;
    const next = Math.max(...f.state.hazards.map((h) => h.id)) + 1;
    const told: Hazard = { ...structuredClone(seed), id: next, ownerId: bossBody(f).id, phase: 'tell', liveAt: now + ahead, endAt: now + ahead + lasts };
    f.state.hazards.push(told);
    tick(f);
    expect(sw.stunned).toBe(0);
    expect(told.phase, 'the told mark of its own').toBe('tell');
  });

  // THE SECOND DOOR OF A STUN (index.ts, nextPhase, 'strike'): a stun that waited out the first run of a Twin
  // Charge begins on the tick after that run's last, and the second run is not told. It is the same stun:
  // the Breaker's marks not yet live are cleared there too.
  it('a stun that waited out the first run of a Twin Charge: on the tick after the run\'s last a told mark of its own is spent, a mark already striking finishes, a mark of another owner stands, and the second run is not told', () => {
    const f = breaker(true);
    const b = bossBody(f);
    const ring = f.state.boss!.ring!;
    // The scene of tests/sim/boss/charge-short-lane.test.ts: on the last tick of the rest before the Twin
    // Charge the Breaker is put in the ring's west, clear of its wall, and the knight on the ring's middle,
    // no prop between them: a first run that stops short of the wall.
    until(f, () => own(f).phase === 'rest' && own(f).attack === 'quake' && own(f).until - f.state.clock.tick <= 1, 'the last tick of the rest before the Twin Charge');
    const west = { x: ring.x - ring.r + b.radius + f.data.number('boss_leading_edge_L'), y: ring.y };
    b.pos = { ...west };
    b.prev = { ...west };
    f.state.field.solids = [];
    rideTo(f, { x: ring.x, y: ring.y });
    rideTo(f, { x: ring.x, y: ring.y });
    tick(f);
    expect(own(f).phase).toBe('tell');
    expect(own(f).attack).toBe('twin');
    const seed = structuredClone(hazard(f));
    const lasts = seed.endAt - seed.liveAt;
    until(f, () => own(f).phase === 'strike' && own(f).attack === 'twin', 'the first run of the Twin Charge');
    expect(own(f).run).toBe(0);
    // The scene is a run that stops short of the ring's wall: no Wall Stun stands in the stun's place.
    expect(own(f).toWall).toBe(false);
    // The stun is armed in the run: a strike is not stunned, so it waits.
    sw.stunS = openS(f);
    while (f.state.clock.tick < own(f).until - 1) {
      tick(f);
      expect(own(f).phase, `tick ${f.state.clock.tick}`).toBe('strike');
      expect(sw.stunned, `tick ${f.state.clock.tick}`).toBe(0);
    }
    const now = f.state.clock.tick;
    const next = Math.max(...f.state.hazards.map((h) => h.id)) + 1;
    const me = b.id;
    // Three copies of the run's own lane, their ticks moved on from now: a told one of its own, one of its own
    // that strikes already, and a told one of the enemies', made by no body. BETWEEN: a count of the test.
    const told: Hazard = { ...structuredClone(seed), id: next, ownerId: me, phase: 'tell', liveAt: now + BETWEEN, endAt: now + BETWEEN + lasts };
    const striking: Hazard = { ...structuredClone(seed), id: next + 1, ownerId: me, phase: 'live', liveAt: now, endAt: now + BETWEEN + lasts };
    const other: Hazard = { ...structuredClone(seed), id: next + 2, owner: 'enemies', ownerId: NO_MAKER, phase: 'tell', liveAt: now + BETWEEN, endAt: now + BETWEEN + lasts };
    f.state.hazards.push(told, striking, other);
    const before = new Set(f.state.hazards.map((h) => h.id));
    tick(f);
    expect(sw.stunned).toBe(1);
    expect(own(f).phase).toBe('earned');
    expect(f.state.boss!.open).toBe(true);
    // The second run is not told: no mark is laid on this tick.
    expect(f.state.hazards.filter((h) => !before.has(h.id))).toEqual([]);
    expect(told.phase, 'the told mark of its own').toBe('spent');
    expect(striking.phase, 'the mark already striking').toBe('live');
    expect(other.phase, 'the mark of another owner').toBe('tell');
  });
});
