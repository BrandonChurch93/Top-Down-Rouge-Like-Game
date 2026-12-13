// TWO DISKS OF THE BELLSIDE SINKHOLE AT ONCE (the lead's kp126 (2) of Dec 13, 2026, 12:59 AM MT, a finding of
// floor reader 6; the keeper's row O3542).
//
// The plan: game-plan/ENEMIES-bosses.md l.161, "When a boss dies, everything it made is cleared at once", and
// the lead's kp125 (4): from the death step the rules hold no barrier of the boss's making.
// game-plan/boss-cards/LA3-blighted-mire.md l.33: the disk "remains fixed for `colossus.sinkhole.life_s`".
//
// THE ASK, as it was asked. src/sim/boss/breaker-la3.ts kept ONE id of ONE disk (sinkholeOwn(fight).solid,
// written by `struck` and lowered by `over`). If a second Overhead Smash could lay a disk while the first still stood, the second
// id would stand in the first's place and the first disk would be out of the death's clearing and stay in the
// rules until its own end. The lead: "first a test that asks it (two Smashes inside the life of the first,
// then the death, the list asked on the step AFTER the death step); if it cannot happen, the test says so and
// the row closes".
//
// WHAT THIS FILE ASKS, on the boss's fixture (the frame's own loop, the stub field's own barriers), of the
// plain Colossus and of the stronger one, with a knight the test's hand lays on every tick where the next
// Smash comes soonest:
//  - beside the Colossus, inside the Smash's range (the loop's second place is the Smash only there,
//    ENEMIES-bosses.md l.253), in the ring and off the disk, so that the loop plays whole;
//  - or first in the middle of the disk for a part of its life (each eighth of it, from none to the whole),
//    so that the attacks told meanwhile find no way out and the land's rest stands in their places
//    (ENEMIES-bosses.md l.145), and then beside the Colossus as above;
//  - each of these with a Rise again on the tick a disk is laid (ENEMIES-bosses.md l.196: the boss rests for
//    revive_boss_rest_s "and then starts its loop again from the first attack": the one way from a Smash to
//    the next that does not cross the loop's opening).
// He is laid, not ridden: no knight keeps pace with a Charge. It is the nearest any knight can stand.
// HELD: on no tick of any of these rides do two disks stand; each disk is laid after the one before it has
// ended; each ride lays two disks at least, so each asked. And on the tick the second disk of each such ride
// is laid the Colossus dies: on the death step and on the step after it the field holds no barrier at all.
// READ and printed (`READING ...`), held only as said above: the time from one disk to the next. AS FIRST
// MEASURED (Dec 13, 2026): the least is 4.62 s against the disk's 4.00 s, with a Rise again on the tick the
// disk is laid and the knight in it for a part of its life: the Rise again's rest, the land's rest in the
// Charge's place, the loop's own rest, then the Smash's tell and strike. So two disks cannot stand at once AS
// THE DATA STANDS, by 0.62 s. A change of the data that closes that (a longer life of the disk, a shorter
// rest) turns the first group of this file red. The death's clearing holds on that day too: since the cure of
// Dec 13, 2026 the frame keeps the id of every disk that still stands (src/sim/boss/breaker-la3.ts, `struck`
// and `over`, the PICK mark there), and the second group asks it.
//
// THE DAY IT CAN (the second group; the lead's bb119 (2) of Dec 13, 2026, 1:41 AM MT: the cure before that day
// is the seat's pick, "a failing test first (your control with the life of the disk doubled, as a value the
// test lays, shows the red)"). The test lays the disk's life longer than the data's, so that the second disk
// of the rides with a Rise again is laid while the first stands. HELD: the Colossus dies on the tick the second
// is laid, and the field holds no barrier on the death step nor on the step after it (l.161); and where it
// lives on, the earlier disk stands to its own end and no longer, and the later one after it (LA3 l.33).
//
// A DISK STANDS ITS WHOLE LIFE (a gap found in a control of row O3554, Dec 13, 2026: with the last disk lowered
// one tick after its laying this file stayed green, and tests/sim/boss/breaker-la3.test.ts asks the end at the
// laying only). HELD in the first group: every disk of a ride, its last too (the keeper's row O3557: the ride
// goes on, with no further Rise again, to the end of its last disk), is watched on every tick from its laying,
// and the field holds it on each tick before its end and on none from its end on. The end itself is the
// field's own (it takes the disk off in its step 15, whatever its maker: src/sim/field/barriers.ts; held of a
// plain circle by tests/sim/field/barriers.test.ts, the rider and field builder's word of Dec 13, 2026,
// 2:17 AM MT); here it is asked of the Sinkhole's own disk on the fixture's field, and on the real loop and
// the real field by tests/sim/boss/barrier-id-real-field.test.ts (the Rise again of land 3: "leaves at its
// own time").
//
// EACH BY ITSELF (the keeper's row O3554: the expects that had not been shown red). Where a clause asks two
// things one after the other, each is asked whether or not the one before it held (`expect.soft`), so that a
// fault shows at every line it breaks and not at the first alone.
//
// NOT ASKED: every other way of riding (a knight has more than these); the real field (the fixture's is the
// stub's, held beside the real one by tests/sim/integration/stub-beside-real.test.ts); the real loop.
// Every number of the game is read by name; the sizes of the rides are the test's.
import { describe, expect, it, vi } from 'vitest';
import { levels } from '../../../src/data/index';
import { boss } from '../../../src/sim/boss/index';
import { bellsideSinkhole, sinkholeOwn } from '../../../src/sim/boss/breaker-la3';
import { solidGap } from '../../../src/sim/contract/index';
import type { Barrier, BarrierWhat, LevelId, Vec } from '../../../src/sim/contract/index';
import { bossBody, bossFixture, enter, hit, own, rideTo, tick } from './helpers';
import type { BossFixture } from './helpers';

/**
 * This file's own limit for a test, in the machine's milliseconds (the lead's rule of Dec 4, 2026, 1:22 AM MT:
 * a named number of the test's own). The tests play the boss's fixture, not the real loop. No number of the game.
 */
const FIXTURE_TEST_MS = 240_000;
vi.setConfig({ testTimeout: FIXTURE_TEST_MS });

const LAND = bellsideSinkhole().land;
/** The sinkhole's word of the contract's closed list (types.ts, BARRIER_WHATS). */
const DISK: BarrierWhat = 'disk';
/** How many disks a ride lays before it ends: a size of the test, the least that makes two pairs of neighbours. */
const DISKS_A_RIDE = 3;
/** The death's ride ends on its second disk: a size of the test. */
const SECOND = 2;
/** The data's name of the disk's life. */
const LIFE = 'colossus.sinkhole.life_s';
/** For the day two disks can stand: the disk's life the test lays, so many times the data's. A size of the test. */
const LONGER = 2;

type Form = 'plain' | 'stronger';
const FORMS: readonly Form[] = ['plain', 'stronger'];
/** The parts of a disk's life the knight stands in it, in eighths of it: sizes of the test. */
const PARTS = 8;
const STAYS: readonly number[] = Array.from({ length: PARTS + 1 }, (_, i) => i);
const RISES: readonly boolean[] = [false, true];
/** The bearings round the Colossus the knight is tried at: a size of the test. */
const BEARINGS = 8;

/** The Bell-Diver Colossus in its ring: the first such fight of the land. */
function colossus(form: Form): BossFixture {
  for (const lv of levels.find((l) => l.number === LAND)!.levels) {
    const fight = lv.fights.findIndex((x) => x.role === 'Breaker' && (x.strongerForm === true) === (form === 'stronger'));
    if (fight < 0) continue;
    const level: LevelId = `LA${LAND}.${lv.level}`;
    const f = bossFixture({ level });
    enter(f, fight);
    expect(own(f).kind).toBe('breaker');
    return f;
  }
  throw new Error(`land ${LAND} has no ${form} Breaker`);
}

function barriers(f: BossFixture): Barrier[] {
  return f.state.field.barriers ?? [];
}

function disks(f: BossFixture): Barrier[] {
  return barriers(f).filter((b) => b.what === DISK);
}

/** The ticks a disk stands, by the data. */
function life(f: BossFixture): number {
  return f.ctx.ticks(f.data.number('colossus.sinkhole.life_s'));
}

/** The longest a ride of this file may run: the level's own length. */
function limit(f: BossFixture): number {
  return f.ctx.ticks(f.data.number('level_length_s'));
}

/**
 * The knight laid beside the Colossus: inside the Smash's range of it, clear of its body, in the ring and under
 * no barrier. He stays where he is while that holds; else the first of the bearings round the Colossus, from
 * the one toward the ring's middle on, at which it holds.
 */
function beside(f: BossFixture): void {
  const bodyR = f.data.number('rider_body_radius_L');
  const ring = f.state.boss!.ring!;
  const b = bossBody(f).pos;
  const near = f.data.number('breaker.smash.range_L') - bodyR;
  const clearOfBody = f.data.number('enemy_boss_hurt_radius_L') + bodyR;
  const good = (p: Vec): boolean => {
    const away = Math.hypot(p.x - b.x, p.y - b.y);
    return away <= near && away >= clearOfBody && Math.hypot(p.x - ring.x, p.y - ring.y) < ring.r - bodyR
      && !barriers(f).some((x) => solidGap(x.shape, p.x, p.y, bodyR) < 0);
  };
  if (good(f.state.rider.pos)) return;
  const base = Math.atan2(ring.y - b.y, ring.x - b.x);
  for (let i = 0; i < BEARINGS; i++) {
    const angle = base + (i * 2 * Math.PI) / BEARINGS;
    const p = { x: b.x + Math.cos(angle) * near, y: b.y + Math.sin(angle) * near };
    if (good(p)) return rideTo(f, p);
  }
  // No such place this tick (the Colossus against the wall with its disk before it): he stays where he is.
}

interface Ride {
  /** The tick each disk was first seen on, in order. */
  laid: number[];
  /** The tick each of them was to end on, as the field holds it. */
  ends: number[];
  /** The most disks seen after any one tick. */
  most: number;
  /** Each tick before a laid disk's end on which the field did not hold it: "disk n, tick t". */
  gone: string[];
  /** Each tick from a laid disk's end on on which the field still held it: "disk n, tick t". */
  late: string[];
  /** The ticks until the last disk was laid. */
  ticks: number;
  /** The tick the ride ended on. */
  end: number;
}

/**
 * One ride: the fight from the ring's lock until `count` disks were laid or the level's length is over. The
 * knight stands in the middle of the last disk for `stay` parts of its life from its laying, and beside
 * the Colossus on every other tick. With `rises`, a Rise again on the tick each disk but the last is laid.
 * With `toEnd`, the ride then goes on in the same way to the tick the last of them ends on; a disk laid
 * meanwhile is counted in `most` and no further.
 */
function ride(f: BossFixture, stay: number, rises: boolean, count: number, toEnd = false): Ride {
  const r: Ride = { laid: [], ends: [], most: 0, gone: [], late: [], ticks: 0, end: 0 };
  const known = new Set<number>();
  const ids: number[] = [];
  const step = (): void => {
    const last = disks(f)[0];
    const since = r.laid.length > 0 ? f.state.clock.tick - r.laid[r.laid.length - 1]! : 0;
    if (last !== undefined && last.shape.kind === 'circle' && since * PARTS < stay * life(f)) rideTo(f, { x: last.shape.x, y: last.shape.y });
    else beside(f);
    tick(f);
    const now = disks(f);
    r.most = Math.max(r.most, now.length);
    for (const d of now) {
      if (known.has(d.id)) continue;
      known.add(d.id);
      if (r.laid.length >= count) continue;
      ids.push(d.id);
      r.laid.push(f.state.clock.tick);
      r.ends.push(d.until);
      // The frame keeps the id of the disk it laid last.
      expect(sinkholeOwn(f.state.boss!).solid).toBe(d.id);
      if (rises && r.laid.length < count) boss.rest!(f.state, f.ctx, f.data.number('revive_boss_rest_s'));
    }
    // Every disk laid so far is watched: before its end the field holds it, and from its end on it does not.
    ids.forEach((id, i) => {
      const held = now.some((d) => d.id === id);
      if (f.state.clock.tick < r.ends[i]! && !held) r.gone.push(`disk ${i + 1}, tick ${f.state.clock.tick}`);
      if (f.state.clock.tick >= r.ends[i]! && held) r.late.push(`disk ${i + 1}, tick ${f.state.clock.tick}`);
    });
  };
  for (; r.ticks < limit(f) && r.laid.length < count; r.ticks++) step();
  // To the last disk's end: its `until` is a tick of the clock, so this ends.
  while (toEnd && r.laid.length === count && f.state.clock.tick < r.ends[count - 1]!) step();
  r.end = f.state.clock.tick;
  return r;
}

/** The Colossus hit for more than the health it has: true when that hit killed it. */
function slain(f: BossFixture): boolean {
  return hit(f, bossBody(f).hp * SECOND).killed;
}

/**
 * The fixture's data with the disk's life the test's own, LONGER times the data's: a condition the test lays
 * (the lead's bb119 (2) of Dec 13, 2026, 1:41 AM MT: "the life of the disk doubled, as a value the test lays").
 * The fixture's own reader (`f.data`) stays the data's, so `life` above stays the data's life.
 */
function longerLife(f: BossFixture): void {
  const real = f.ctx.data;
  (f.ctx as { data: typeof real }).data = { ...real, number: (asked) => (asked === LIFE ? real.number(asked) * LONGER : real.number(asked)) };
}

const seconds = (f: BossFixture, ticks: number): string => (ticks / f.ctx.ticks(1)).toFixed(2);

describe('Bellside Sinkhole, ENEMIES-bosses.md l.161: can two disks stand at once? (the lead\'s kp126 (2))', () => {
  for (const form of FORMS) {
    for (const stay of STAYS) {
      for (const rises of RISES) {
        const name = `the ${form} Colossus, a knight in the disk for ${stay} of ${PARTS} parts of its life and beside the Colossus else${rises ? ', a Rise again on the tick each disk is laid' : ''}`;
        it(`${name}: no two disks stand on any tick, each is laid after the one before it has ended, and each stands on every tick of its life and is gone on the tick it ends`, () => {
          const f = colossus(form);
          const r = ride(f, stay, rises, DISKS_A_RIDE, true);
          const gaps = r.laid.slice(1).map((t, i) => t - r.laid[i]!);
          console.log(`READING sinkhole, two disks: ${name}: ${r.laid.length} disks in ${r.ticks} ticks, laid on ticks ${r.laid.join(', ')}; `
            + `from one to the next ${gaps.map((g) => `${seconds(f, g)} s`).join(', ') || 'none'}; a disk stands ${seconds(f, life(f))} s; most at once ${r.most}`);
          // The ride asked: two disks at least were laid, each for the data's life.
          expect(r.laid.length, 'the disks this ride laid').toBeGreaterThanOrEqual(SECOND);
          r.laid.forEach((t, i) => expect(r.ends[i]! - t, `disk ${i + 1}: its life`).toBe(life(f)));
          // CANNOT HAPPEN AS BUILT, on these rides: one disk at most on every tick ...
          expect.soft(r.most, 'the most disks after any one tick').toBe(1);
          // ... and the next is laid after the end of the one before it, so no earlier disk stands as the next is laid.
          gaps.forEach((g, i) => expect.soft(g, `from disk ${i + 1} to disk ${i + SECOND}`).toBeGreaterThan(life(f)));
          // LA3-blighted-mire.md l.33, "remains fixed for `colossus.sinkhole.life_s`": every disk, the ride's
          // last too, is watched from its laying to its end and stands throughout ...
          expect.soft(r.end, 'the ride went on to the end of its last disk').toBe(r.ends[r.ends.length - 1]);
          expect.soft(r.gone, 'the ticks of a disk\'s life on which the field did not hold it').toEqual([]);
          // ... and for that long alone: on the tick its life is over it is gone, and on every tick after it that
          // the ride still plays (for the ride's last disk that is the end tick alone: the ride stops there).
          expect.soft(r.late, 'the ticks from a disk\'s end on on which the field still held it').toEqual([]);
        });
      }
    }
  }

  for (const form of FORMS) {
    it(`the ${form} Colossus dies on the tick its second disk is laid, in each of those rides: on the death step and on the step after it the field holds no barrier`, () => {
      for (const stay of STAYS) {
        for (const rises of RISES) {
          const what = `in the disk for ${stay} of ${PARTS} parts${rises ? ', a Rise again' : ''}`;
          const f = colossus(form);
          const r = ride(f, stay, rises, SECOND);
          expect(r.laid.length, what).toBe(SECOND);
          expect(disks(f).length, `${what}: the second disk stands`).toBe(1);
          expect(slain(f), `${what}: the hit killed`).toBe(true);
          expect.soft(barriers(f), `${what}: on the death step`).toEqual([]);
          tick(f);
          expect.soft(barriers(f), `${what}: on the step after the death step`).toEqual([]);
        }
      }
    });
  }
});

describe('Bellside Sinkhole, ENEMIES-bosses.md l.161, the day two disks can stand (the disk\'s life laid by the test, longer than the data\'s)', () => {
  for (const form of FORMS) {
    it(`the ${form} Colossus, a Rise again on the tick the first disk is laid, the death on the tick the second is: the field holds no barrier on the death step nor on the step after it`, () => {
      let two = 0;
      for (const stay of STAYS) {
        const what = `in the disk for ${stay} of ${PARTS} parts`;
        const f = colossus(form);
        longerLife(f);
        const r = ride(f, stay, true, SECOND);
        expect(r.laid.length, what).toBe(SECOND);
        if (disks(f).length === SECOND) two += 1;
        expect(slain(f), `${what}: the hit killed`).toBe(true);
        expect.soft(barriers(f), `${what}: on the death step`).toEqual([]);
        tick(f);
        expect.soft(barriers(f), `${what}: on the step after the death step`).toEqual([]);
      }
      // The clause asked: in one of its rides at least, two disks stood as the Colossus died.
      expect(two, 'the rides in which two disks stood at the death').toBeGreaterThan(0);
    });

    it(`the ${form} Colossus lives on: the earlier disk stands to its own end and no longer, and the later one after it (LA3-blighted-mire.md l.33)`, () => {
      let two = 0;
      for (const stay of STAYS) {
        const what = `in the disk for ${stay} of ${PARTS} parts`;
        const f = colossus(form);
        longerLife(f);
        const r = ride(f, stay, true, SECOND);
        expect(r.laid.length, what).toBe(SECOND);
        if (disks(f).length < SECOND) continue;
        two += 1;
        const [first, second] = [r.ends[0]!, r.ends[1]!];
        expect(second, what).toBeGreaterThan(first);
        // To the earlier disk's end both stand; from it on, the later alone.
        while (f.state.clock.tick < first - 1) {
          tick(f);
          expect.soft(disks(f).length, `${what}: tick ${f.state.clock.tick}, before the earlier disk's end at ${first}`).toBe(SECOND);
        }
        tick(f);
        expect.soft(disks(f).map((d) => d.until), `${what}: on the earlier disk's last tick`).toEqual([second]);
      }
      expect(two, 'the rides in which two disks stood').toBeGreaterThan(0);
    });
  }
});
