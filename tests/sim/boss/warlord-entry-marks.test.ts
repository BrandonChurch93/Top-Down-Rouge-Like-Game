// THE WARLORD'S CALL TO ARMS TELLS ITS ENTRY MARKS IN THE CONTRACT'S WORD (row 3 of the roles' seat, handed
// over Dec 6, 2026, 1:19 AM MT, its Warlord's part; the Skylord's is tests/sim/boss/skylord-entry-marks.test.ts
// and this file holds the same law; the contract's T49, src/sim/contract/types.ts, BossFight.entryMarks: "the
// points of a call's entry marks, in L, in the order the helpers take them, and the call's ticks as a hazard
// has them: `from` the tick its tell starts, `liveAt` the tick the tell ends, `endAt` the tick the marks are
// over. A call with no strike of its own (a role's: the helpers step in as the tell ends) has `endAt` equal
// to `liveAt`"; "written by the boss module on the tick the call's tell starts and taken off (the key
// deleted) once the marks are over. Absent: no call is told; never empty").
// The card: W1 Call to Arms (game-plan/ENEMIES-bosses.md l.487 to l.495; l.490 "entry marks ... at four points
// of the ring, at least 2 L from the rider"; l.492 the guards step in at the marks, "The strike has no time of
// its own", src/sim/boss/warlord.ts). The role keeps its marks in its bag (`marks`, `startCall`: the kit's,
// or a land's own in their place, WarlordSeams.marksOf, with a tell as long as the land's trails), which the
// scene read by the bag's own words (src/scenes/level/model.ts, wallMarks: the bag's `phase` 'tell', `attack`
// 'call', `from`, `until`, `marks`); the key says the same in the contract's word. The bag keeps its marks:
// the guards enter at them (`callGuards`).
//
// WHAT IS HELD ON EVERY TICK (`read`): the fight carries the key where, and only where, the role's bag says
// the tell of a call is under way and holds a mark; then its marks are the bag's, point for point in their
// order, in a list and in points of the key's own; `from` is the tick the tell began, `liveAt` the tick it
// ends and `endAt` the same; the tick it ends is ahead of the tick the state holds; and the key never strays
// (entryMarksStray). Every call the bag tells with a mark is told by the key; one with no mark at all (every
// point nearer the rider than the card's length) is told by none, and is counted apart (`bare`).
//
// One clause, one test:
//   1. the plain kit, both forms, through whole loops: the above on every tick; the key is written on the
//      tick the call's tell starts and is gone on the tick the tell ends, the tick the guards step in, each
//      at a point it told, in the points' order; the first call, into an empty ring, is told;
//   2. a call given up in its tell loses the key at once: at a Rise again (Role.rest), at the death
//      (Role.died), on the tick a signature staggers the Warlord out of it, and on the tick its standard
//      topples (WarlordSeams.struck);
//   3. a call skipped because the guards' cap is full (l.489) writes no key: from the tick the cap is full
//      no key is seen again, while the loops go on;
//   4. the key's marks are a copy: a reader that changes them changes nothing of the bag's, and the guards
//      enter where the role laid its marks;
//   5. in every land and form with the built signatures: the same held on every tick, and calls were told.
// No number of the game is typed here.
import { describe, expect, it, vi } from 'vitest';
import { levels } from '../../../src/data/index';
import { entryMarksOf, entryMarksStray } from '../../../src/sim/contract/index';
import type { Vec } from '../../../src/sim/contract/index';
import type { RoleName } from '../../../src/sim/boss/role';
import { rolesOn } from '../../../src/sim/boss/roles';
import { warlord, warlordOwn } from '../../../src/sim/boss/warlord';
import type { WarlordKit, WarlordSeams } from '../../../src/sim/boss/warlord';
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

type F = RoleFixture<WarlordKit>;
const own = (f: F) => warlordOwn(f.fight);
const plain = (strong: boolean, seams?: WarlordSeams): F =>
  roleFixture((frame) => warlord(frame, seams ? [{ land: fightOf('Warlord', strong).land, role: 'Warlord', name: 'a test', key: 'test', seams }] : []), 'Warlord', strong);
/** The Warlord as it is built, with every land's signature, in its fight of a land and form. */
const built = (strong: boolean, land: number): F => roleFixture((frame) => rolesOn(frame).Warlord!, 'Warlord', strong, land) as unknown as F;
/** The lands whose levels hold a fight of a role in a form. */
const landsOf = (role: RoleName, strong: boolean): number[] =>
  levels.filter((l) => l.levels.some((lv) => lv.fights.some((x) => x.role === role && (x.strongerForm === true) === strong))).map((l) => l.number);
/** True while the role's bag says the tell of a call is under way and holds a mark: what the scene read (the header). */
const telling = (f: F): boolean => own(f).phase === 'tell' && own(f).attack === 'call' && own(f).marks.length > 0;
const copyOf = (marks: readonly Vec[]): Vec[] => marks.map((p) => ({ x: p.x, y: p.y }));
/** The helpers that live, as the role counts them against its cap. */
const live = (f: F): number => f.state.enemies.filter((e) => e.form === 'helper' && !e.gone).length;

/** What the watch keeps of a ride: the calls told, and of the call under way its points, its ticks and the helpers asked before it. */
interface Watch { calls: number; ended: number; came: number; told: boolean; at: Vec[]; from: number; liveAt: number; helpers: number; most: number; tells: number; bare: number; bagFrom: number }
const watchOf = (f: F): Watch => ({ calls: 0, ended: 0, came: 0, told: false, at: [], from: -1, liveAt: -1, helpers: f.calls.helpers.length, most: 0, tells: 0, bare: 0, bagFrom: -1 });

/** One tick's reading, after the role's move: the header's words. */
function read(f: F, w: Watch): void {
  const now = f.state.clock.tick;
  const bag = own(f);
  const key = entryMarksOf(f.fight);
  expect(entryMarksStray(f.fight), `the key strays, tick ${now}`).toBe(false);
  // The bag's own count of its calls' tells, by their first tick: with a mark or with none.
  if (bag.phase === 'tell' && bag.attack === 'call' && bag.from !== w.bagFrom) {
    w.bagFrom = bag.from;
    w.tells += 1;
    if (bag.marks.length === 0) w.bare += 1;
  }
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
      if (w.at.length > w.most) w.most = w.at.length;
    } else {
      // The same call: the same points and the same ticks on every tick of its tell.
      expect(told.marks).toEqual(w.at);
      expect(told.from).toBe(w.from);
      expect(told.liveAt).toBe(w.liveAt);
    }
    w.told = true;
    return;
  }
  // No call is told: the key is absent, not empty and not null.
  expect('entryMarks' in f.fight, `no key outside a call's tell, tick ${now} (the bag: ${bag.phase} ${bag.attack})`).toBe(false);
  expect(key).toBeNull();
  if (w.told && bag.phase === 'recovery' && bag.attack === 'call') {
    // The tell ended on the tick the key said (the strike has no time of its own: the recovery starts), and
    // the guards step in on it, each at a point the key told, in the points' order: as many as the cap
    // leaves room for (l.492, l.107).
    expect(now).toBe(w.liveAt);
    const asked = f.calls.helpers.slice(w.helpers).map((h) => h.mark);
    let last = -1;
    for (const mark of asked) {
      const k = w.at.findIndex((p, i) => i > last && p.x === mark.x && p.y === mark.y);
      expect(k, `a guard entered at a point the key told, after the guard before it, tick ${now}`).toBeGreaterThan(last);
      last = k;
    }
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
  // Every call's tell of the bag was told by the key, but one with no mark at all.
  expect(w.calls + w.bare, 'calls told against the bag\'s tells').toBe(w.tells);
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

describe('the Warlord\'s Call to Arms tells its entry marks in the contract\'s word (BossFight.entryMarks; T49)', () => {
  it('1. the plain kit, both forms: the key stands where the bag says a call\'s tell is under way and nowhere else; it is the bag\'s marks and the tell\'s ticks; written on the tick the tell starts, gone on the tick the guards step in at its points', () => {
    for (const strong of [false, true]) {
      const f = plain(strong);
      const w = ride(f, LOOPS);
      // The first call, into an empty ring, is told (later ones are skipped where the cap is full, clause 3).
      expect(w.calls, `calls told, strong ${strong}`).toBeGreaterThan(0);
      expect(w.bare).toBe(0);
      expect(w.ended).toBe(w.calls);
      expect(w.came).toBeGreaterThan(0);
      // No more points than the card's count; one nearer the rider than the card's length is left out (l.490).
      expect(w.most).toBeGreaterThan(0);
      expect(w.most).toBeLessThanOrEqual(f.kit.call.marks);
      expect(w.liveAt - w.from).toBeGreaterThan(1);
    }
  });

  it('2. a call given up in its tell loses the key at once: at a Rise again, at the death, on the tick a signature staggers the Warlord out of it, and on the tick its standard topples', () => {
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

    // A signature's stagger (WarlordSeams.staggers: "Its marks that are not yet live are cleared (a call's, a roar's)").
    let stagger = false;
    const s = plain(false, { staggers: () => (stagger ? { openS: 1 } : null) });
    const w = toTell(s);
    stagger = true;
    tick(s);
    stagger = false;
    expect(telling(s)).toBe(false);
    expect('entryMarks' in s.fight, 'the key on the tick of the stagger').toBe(false);
    read(s, w);

    // The standard topples in the call's tell (WarlordSeams.standard, .struck: "The role breaks off what it was doing").
    const t = plain(false, {
      standard: (_state, _ctx, _fight, body) => ({ radiusL: body.radius, full: body.maxHp, takes: true }),
      struck: () => ({ openS: 1 }),
    });
    const tw = toTell(t);
    const pole = t.state.enemies.find((e) => e.id === own(t).standard);
    expect(pole, 'the standard\'s body, planted in the call').toBeDefined();
    pole!.hp -= 1;
    tick(t);
    expect(own(t).phase, 'the Warlord runs for its standard').not.toBe('tell');
    expect('entryMarks' in t.fight, 'the key on the tick the standard topples').toBe(false);
    read(t, tw);
  });

  it('3. a call skipped because the guards\' cap is full writes no key: from the tick the cap is full no key is seen again, while the loops go on', () => {
    const f = plain(false);
    f.answer = () => true;
    const w = watchOf(f);
    const whole = f.ctx.ticks(f.data.number('level_length_s'));
    let fullAt = -1;
    let fullLoop = -1;
    let callsAtFull = -1;
    let tellsAtFull = -1;
    for (let i = 0; i < whole && (fullAt < 0 || loopOf(f).loop < fullLoop + LOOPS); i++) {
      tick(f);
      read(f, w);
      if (fullAt < 0 && live(f) >= f.kit.helperCap) {
        fullAt = f.state.clock.tick;
        fullLoop = loopOf(f).loop;
        callsAtFull = w.calls;
        tellsAtFull = w.tells;
      }
    }
    // The cap was filled (nothing kills a guard in the fixture), and whole loops were ridden after it.
    expect(fullAt, 'the tick the cap was full').toBeGreaterThan(0);
    expect(loopOf(f).loop).toBeGreaterThanOrEqual(fullLoop + LOOPS);
    expect(live(f)).toBe(f.kit.helperCap);
    // No call was told after it, and the bag told none: the calls of those loops were skipped.
    expect(callsAtFull).toBeGreaterThan(0);
    expect(w.calls).toBe(callsAtFull);
    expect(w.tells).toBe(tellsAtFull);
    expect(w.bare).toBe(0);
    expect('entryMarks' in f.fight).toBe(false);
  });

  it('4. the key\'s marks are a copy: a reader that changes them changes nothing of the bag\'s, and the guards enter where the role laid its marks', () => {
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
    expect(own(f).phase).toBe('recovery');
    const came = f.calls.helpers.slice(asked).map((h) => h.mark);
    expect(came.length).toBeGreaterThan(0);
    for (const mark of came) expect(laid).toContainEqual(mark);
    expect('entryMarks' in f.fight).toBe(false);
  });

  it('5. in every land and form with the built signatures: the same held on every tick, and calls were told', () => {
    const rows: string[] = [];
    let calls = 0;
    for (const strong of [false, true]) {
      const lands = landsOf('Warlord', strong);
      expect(lands.length).toBeGreaterThan(0);
      for (const land of lands) {
        const f = built(strong, land);
        const w = ride(f, LOOPS);
        calls += w.calls;
        rows.push(`land ${land}${strong ? ' stronger' : ''}: ${w.calls} calls told in ${LOOPS} loops, ${w.ended} ended at the tick told, ${w.came} guards came at the points told, ${w.most} points at the most, ${w.bare} tells with no mark`);
      }
    }
    console.info(`warlord-entry-marks, the built signatures:\n${rows.join('\n')}`);
    expect(calls, 'calls told, all lands and forms').toBeGreaterThan(0);
  });
});
