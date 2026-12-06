// THE SKYLORD'S ROOKERY CALL TELLS ITS ENTRY MARKS IN THE CONTRACT'S WORD (row 3 of the roles' seat, handed
// over Dec 6, 2026, 1:19 AM MT; the contract's T49, src/sim/contract/types.ts, BossFight.entryMarks: "the
// points of a call's entry marks, in L, in the order the helpers take them, and the call's ticks as a hazard
// has them: `from` the tick its tell starts, `liveAt` the tick the tell ends, `endAt` the tick the marks are
// over. A call with no strike of its own (a role's: the helpers step in as the tell ends) has `endAt` equal
// to `liveAt`"; "written by the boss module on the tick the call's tell starts and taken off (the key
// deleted) in the boss module's own step of the tick `endAt` ... A role's call (`endAt` equal to `liveAt`)
// loses it on the tick its helpers step in. A call given up before its end (a Rise again, the death, the
// fight's end) loses it at once, on that tick. Absent: no call is told; never empty, never null").
// The card: S3 Rookery Call (game-plan/ENEMIES-bosses.md l.449 to l.457; l.453 "Edge markers show where the
// helpers will enter"). The role keeps its marks in its bag (`marks`, src/sim/boss/skylord.ts, `startCall`),
// which the scene read by the bag's own words (src/scenes/level/model.ts, wallMarks: the bag's `phase`
// 'tell', `attack` 'call', `from`, `until`, `marks`); the key says the same in the contract's word, so that a
// reader of the key sees the marks no sooner and no later than a reader of the bag did. The bag keeps its
// marks: the helpers enter at them (`callFliers`).
//
// WHAT IS HELD ON EVERY TICK (`read`): the fight carries the key where, and only where, the role's bag says
// the tell of a call is under way; then its marks are the bag's, point for point in their order, in a list
// and in points of the key's own; `from` is the tick the tell began, `liveAt` the tick it ends and `endAt`
// the same; the tick it ends is ahead of the tick the state holds (the contract's T50 sentence: "the state
// of the tick `endAt` is the first without the key"); and the key never strays (entryMarksStray).
//
// A BEAT THAT TELLS ITS HELPERS' MARKS (the lead's ruling of Dec 6, 2026, 2:19 AM MT; src/sim/boss/beat.ts,
// Beat.helpers.marks; tests/sim/boss/beat-helpers-marks.test.ts holds the beats' word itself): while the
// bag's phase is 'beat' and its beat has told helpers still to come, in its tell or its strike, the key is
// OWED and is the beat's: the points the bag keeps for those helpers, from the beat's first tick, with the
// tick its tell ends and the tick its strike ends. `read` holds that too, so that a land's signature that
// asks the word (SIGNS A's mail of 2:52 AM MT: land 5's Frost Breath, over this seat's word) rides clause 5
// green, and a key anywhere else is still a stray. A beat whose helpers are not told owes none, as before.
//
// One clause, one test:
//   1. the plain kit, both forms, through whole loops: the above on every tick; the key is written on the
//      tick the call's tell starts and is gone on the tick the tell ends, the tick the Fliers step in at the
//      very points it told; a call is told in every loop;
//   2. a call given up in its tell loses the key at once: at a Rise again (Role.rest), at the death
//      (Role.died), and on the tick a signature staggers the Skylord out of it;
//   3. a call the way-out check refuses (the plain attack is played in its place, l.144) writes no key;
//   4. the key's marks are a copy: a reader that changes them changes nothing of the bag's, and the Fliers
//      enter where the role laid its marks;
//   5. in every land and form with the built signatures: the same held on every tick, and calls were told;
//      a beat that tells its helpers' marks carries the key through its tell and its strike, and no other.
// No number of the game is typed here.
import { describe, expect, it, vi } from 'vitest';
import { levels } from '../../../src/data/index';
import { entryMarksOf, entryMarksStray } from '../../../src/sim/contract/index';
import type { Vec } from '../../../src/sim/contract/index';
import type { RoleName } from '../../../src/sim/boss/role';
import { rolesOn } from '../../../src/sim/boss/roles';
import { skylord, skylordOwn } from '../../../src/sim/boss/skylord';
import type { SkylordKit, SkylordSeams } from '../../../src/sim/boss/skylord';
import { fightOf, loopOf, roleFixture, tick, until } from './role-helpers';
import type { RoleFixture } from './role-helpers';

/**
 * The time limit of every test of this file, in the machine's milliseconds: a named number of its own (the
 * lead's rule 1 of Dec 4, 2026, 1:22 AM MT). These tests ride the role's fixture, not the real loop, for a
 * few loops in every land and form, and read no carried file. No number of the game.
 */
const FILE_MS = 120_000;
vi.setConfig({ testTimeout: FILE_MS });

/** How many loops of a fight a ride plays: the test's own, no number of the game. */
const LOOPS = 3;

type F = RoleFixture<SkylordKit>;
const own = (f: F) => skylordOwn(f.fight);
const plain = (strong: boolean, seams?: SkylordSeams): F =>
  roleFixture((frame) => skylord(frame, seams ? [{ land: fightOf('Skylord', strong).land, role: 'Skylord', name: 'a test', key: 'test', seams }] : []), 'Skylord', strong);
/** The Skylord as it is built, with every land's signature, in its fight of a land and form. */
const built = (strong: boolean, land: number): F => roleFixture((frame) => rolesOn(frame).Skylord!, 'Skylord', strong, land) as unknown as F;
/** The lands whose levels hold a fight of a role in a form. */
const landsOf = (role: RoleName, strong: boolean): number[] =>
  levels.filter((l) => l.levels.some((lv) => lv.fights.some((x) => x.role === role && (x.strongerForm === true) === strong))).map((l) => l.number);
/** True while the role's bag says the tell of a call is under way: what the scene read (the header). */
const telling = (f: F): boolean => own(f).phase === 'tell' && own(f).attack === 'call';
const copyOf = (marks: readonly Vec[]): Vec[] => marks.map((p) => ({ x: p.x, y: p.y }));

/** What the watch keeps of a ride: the calls told, and of the call under way its points, its ticks and the helpers asked before it. */
interface Watch { calls: number; ended: number; came: number; told: boolean; at: Vec[]; from: number; liveAt: number; helpers: number; beats: number; beat: boolean }
const watchOf = (f: F): Watch => ({ calls: 0, ended: 0, came: 0, told: false, at: [], from: -1, liveAt: -1, helpers: f.calls.helpers.length, beats: 0, beat: false });
/** The beat under way whose told helpers are still to come, in its tell or its strike (the header), or null. */
const beatTold = (f: F) => {
  const bag = own(f);
  const it = bag.phase === 'beat' ? bag.inter : null;
  return it && it.helpers && it.helpers.told === true && (it.part === 'tell' || it.part === 'strike') ? it : null;
};

/** One tick's reading, after the role's move: the header's words. */
function read(f: F, w: Watch): void {
  const now = f.state.clock.tick;
  const bag = own(f);
  const key = entryMarksOf(f.fight);
  // Asked with the world's tick (the contract's T50, state.ts): a key whose end is this tick or behind it strays too.
  expect(entryMarksStray(f.fight, now), `the key strays, tick ${now}`).toBe(false);
  if (telling(f)) {
    expect(key, `the key through a call's tell, tick ${now} (the bag's tell from ${bag.from} to ${bag.until})`).not.toBeNull();
    const told = key!;
    // The bag's marks, point for point in their order, in a list and in points of the key's own.
    expect(told.marks.length).toBeGreaterThan(0);
    expect(told.marks).toEqual(bag.marks);
    expect(told.marks).not.toBe(bag.marks);
    told.marks.forEach((p, k) => expect(p).not.toBe(bag.marks[k]));
    // Plain data: a checkpoint carries it.
    expect(JSON.parse(JSON.stringify(told))).toStrictEqual(told);
    // The call's ticks: the tell's first, the tell's end, and no strike of its own.
    expect(told.from).toBe(bag.from);
    expect(told.liveAt).toBe(bag.until);
    expect(told.endAt).toBe(told.liveAt);
    // The tick it ends is ahead of the tick this state holds.
    expect(told.endAt).toBeGreaterThan(now);
    if (!w.told) {
      // Written on the tick the call's tell starts.
      expect(now).toBe(told.from);
      w.calls += 1;
      w.at = copyOf(told.marks);
      w.from = told.from;
      w.liveAt = told.liveAt;
      w.helpers = f.calls.helpers.length;
    } else {
      // The same call: the same points and the same ticks on every tick of its tell.
      expect(told.marks).toEqual(w.at);
      expect(told.from).toBe(w.from);
      expect(told.liveAt).toBe(w.liveAt);
    }
    w.told = true;
    w.beat = false;
    return;
  }
  const beat = beatTold(f);
  if (beat) {
    // A beat that tells its helpers' marks: the key is the beat's, the points its bag keeps for the helpers.
    expect(key, `the key through a beat's ${beat.part} with told helpers, tick ${now} (the beat ${beat.name} began at ${beat.began})`).not.toBeNull();
    const told = key!;
    const at = beat.helpers!.at!;
    expect(told.marks.length).toBeGreaterThan(0);
    expect(told.marks).toEqual(at);
    expect(told.marks).not.toBe(at);
    told.marks.forEach((p, k) => expect(p).not.toBe(at[k]));
    expect(JSON.parse(JSON.stringify(told))).toStrictEqual(told);
    // The beat's ticks: its first, its tell's end, its strike's end; the end is ahead of this state's tick.
    expect(told.from).toBe(beat.began);
    expect(told.liveAt).toBe(beat.part === 'tell' ? bag.until : bag.from);
    if (beat.part === 'strike') expect(told.endAt).toBe(bag.until);
    expect(told.endAt).toBeGreaterThanOrEqual(told.liveAt);
    expect(told.endAt).toBeGreaterThan(now);
    // Written on the beat's first tick.
    if (!w.beat) {
      expect(now).toBe(told.from);
      w.beats += 1;
    }
    w.beat = true;
    w.told = false;
    return;
  }
  w.beat = false;
  // No call is told and no beat tells helpers: the key is absent, not empty and not null.
  expect('entryMarks' in f.fight, `no key outside a call's tell, tick ${now} (the bag: ${bag.phase} ${bag.attack})`).toBe(false);
  expect(key).toBeNull();
  if (w.told && bag.phase === 'strike' && bag.attack === 'call') {
    // The tell ended on the tick the key said, and the Fliers step in on it at the points it told, in their
    // order: as many as the cap leaves room for (l.455, l.107), so none where the Fliers of the calls before
    // still fill it (nothing kills a helper in the fixture).
    expect(now).toBe(w.liveAt);
    const asked = f.calls.helpers.slice(w.helpers).map((h) => h.mark);
    expect(asked).toEqual(w.at.slice(0, asked.length));
    w.came += asked.length;
    w.ended += 1;
  }
  w.told = false;
}

/** A ride of whole loops, the way-out check answered yes (no solid stands in the fixture's ring), each tick read. */
function ride(f: F, loops: number): Watch {
  f.answer = () => true;
  const w = watchOf(f);
  read(f, w);
  const whole = f.ctx.ticks(f.data.number('level_length_s'));
  for (let i = 0; i < whole && loopOf(f).loop < loops; i++) {
    tick(f);
    read(f, w);
  }
  expect(loopOf(f).loop, 'the loops ridden').toBeGreaterThanOrEqual(loops);
  return w;
}

/** A fight played, each tick read, to a tick in the middle of a call's tell. */
function toTell(f: F): Watch {
  f.answer = () => true;
  const w = watchOf(f);
  until(f, () => {
    read(f, w);
    return telling(f) && f.state.clock.tick > own(f).from && f.state.clock.tick < own(f).until - 1;
  }, 'the middle of a call\'s tell');
  expect(entryMarksOf(f.fight)).not.toBeNull();
  return w;
}

describe('the Skylord\'s Rookery Call tells its entry marks in the contract\'s word (BossFight.entryMarks; T49)', () => {
  it('1. the plain kit, both forms: the key stands where the bag says a call\'s tell is under way and nowhere else; it is the bag\'s marks and the tell\'s ticks; written on the tick the tell starts, gone on the tick the Fliers step in at its points', () => {
    for (const strong of [false, true]) {
      const f = plain(strong);
      const w = ride(f, LOOPS);
      // A call in every loop (the loop of both forms holds one Rookery Call), each told and each ended on the tick told.
      expect(w.calls, `calls told, strong ${strong}`).toBe(LOOPS);
      expect(w.ended).toBe(LOOPS);
      // Fliers came at the points told (the first call's, into an empty ring, at the least).
      expect(w.came).toBeGreaterThan(0);
      expect(w.at).toHaveLength(f.kit.call.fliers);
      expect(w.liveAt - w.from).toBeGreaterThan(1);
    }
  });

  it('2. a call given up in its tell loses the key at once: at a Rise again, at the death, and on the tick a signature staggers the Skylord out of it', () => {
    // A Rise again (Role.rest; l.196).
    const r = plain(false);
    toTell(r);
    r.role.rest(r.state, r.ctx, r.fight, r.body, r.data.number('revive_boss_rest_s'));
    expect('entryMarks' in r.fight, 'the key after a Rise again').toBe(false);
    // And the ride goes on as the header says: the next call tells its own.
    const after = watchOf(r);
    until(r, () => {
      read(r, after);
      return after.ended > 0;
    }, 'the call after the Rise again');

    // The death (Role.died).
    const d = plain(false);
    toTell(d);
    d.role.died!(d.state, d.ctx, d.fight, d.body);
    expect('entryMarks' in d.fight, 'the key after the death').toBe(false);

    // A signature's stagger (SkylordSeams.staggers: "its marks that are not yet live are cleared").
    let stagger = false;
    const seams: SkylordSeams = { staggers: () => (stagger ? { openS: 1 } : null) };
    const s = plain(false, seams);
    const w = toTell(s);
    stagger = true;
    tick(s);
    stagger = false;
    expect(telling(s)).toBe(false);
    expect('entryMarks' in s.fight, 'the key on the tick of the stagger').toBe(false);
    read(s, w);
  });

  it('3. a call the way-out check refuses is not told: the plain attack is played in its place and no key is written', () => {
    const f = plain(false);
    const w = watchOf(f);
    // Every check is refused where a call would begin: the loop's place before it is watched for.
    let refused = 0;
    f.answer = (marks) => {
      // The shriek's check: one circle at the body's place (skylord.ts, startCall); every other check passes.
      const one = marks.length === 1 ? marks[0]! : null;
      const cry = one !== null && one.kind === 'circle' && one.x === f.body.pos.x && one.y === f.body.pos.y && one.r === f.kit.call.radiusL;
      if (cry) refused += 1;
      return !cry;
    };
    const whole = f.ctx.ticks(f.data.number('level_length_s'));
    for (let i = 0; i < whole && loopOf(f).loop < LOOPS; i++) {
      tick(f);
      read(f, w);
    }
    expect(loopOf(f).loop).toBeGreaterThanOrEqual(LOOPS);
    expect(refused).toBeGreaterThanOrEqual(LOOPS);
    expect(w.calls).toBe(0);
  });

  it('4. the key\'s marks are a copy: a reader that changes them changes nothing of the bag\'s, and the Fliers enter where the role laid its marks', () => {
    const f = plain(false);
    toTell(f);
    const laid = copyOf(own(f).marks);
    const key = entryMarksOf(f.fight)!;
    const asked = f.calls.helpers.length;
    // A reader's hand on the key: a point moved, a point added.
    key.marks[0]!.x += f.fight.ring!.r;
    key.marks.push({ x: f.fight.ring!.x, y: f.fight.ring!.y });
    expect(own(f).marks).toEqual(laid);
    until(f, () => !telling(f), 'the end of the call\'s tell');
    expect(own(f).phase).toBe('strike');
    const came = f.calls.helpers.slice(asked).map((h) => h.mark);
    expect(came.length).toBeGreaterThan(0);
    expect(came).toEqual(laid.slice(0, came.length));
    expect('entryMarks' in f.fight).toBe(false);
  });

  it('5. in every land and form with the built signatures: the same held on every tick, and calls were told', () => {
    const rows: string[] = [];
    let calls = 0;
    for (const strong of [false, true]) {
      const lands = landsOf('Skylord', strong);
      expect(lands.length).toBeGreaterThan(0);
      for (const land of lands) {
        const f = built(strong, land);
        const w = ride(f, LOOPS);
        calls += w.calls;
        rows.push(`land ${land}${strong ? ' stronger' : ''}: ${w.calls} calls told in ${LOOPS} loops, ${w.ended} ended at the tick told, ${w.beats} beats told their helpers' marks, ${w.came} Fliers came at the points told, ${w.at.length} points`);
      }
    }
    console.info(`skylord-entry-marks, the built signatures:\n${rows.join('\n')}`);
    expect(calls, 'calls told, all lands and forms').toBeGreaterThan(0);
  });
});
