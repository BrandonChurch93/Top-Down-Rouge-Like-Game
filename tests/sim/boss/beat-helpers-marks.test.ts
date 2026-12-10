// A BEAT THAT CALLS HELPERS TELLS THEIR ENTRY POINTS THROUGH ITS TELL (the lead's ruling of Dec 6, 2026,
// 2:19 AM MT, on the Crag Wyvern Matriarch of land 5: "the kit's edge markers STAND through her 1.0 s inhale,
// fixed at the inhale's first step, a Flier enters where a marker stood, and the markers go with no Flier
// when her breath is cut"; "the general rule from now for every beat that calls helpers: a helper that enters
// during a fight enters on a mark that was told through the beat's tell, unless the land's card says by name
// that it does not"; the seat's half: "beat.ts: one word of a beat's helpers by which a beat tells its entry
// points through its tell and writes BossFight.entryMarks").
// The word: Beat.helpers.marks (src/sim/boss/beat.ts). The contract's word it writes: BossFight.entryMarks
// (src/sim/contract/types.ts, EntryMarks: "`from` the tick its tell starts, `liveAt` the tick the tell ends,
// `endAt` the tick the marks are over"; "Absent: no call is told; never empty"). The cards: S3
// (game-plan/ENEMIES-bosses.md l.453 "Edge markers show where the helpers will enter"), the land's
// (game-plan/boss-cards/LA5-frostpeak-pass.md l.106 to l.109).
//
// A beat brings its helpers at the END OF ITS STRIKE (Beat.helpers), so its marks have a strike of their own,
// as a giant's call has: they stand from the beat's first tick, through its tell and its strike, to the tick
// the helpers step in, and that tick is the first without the key.
//
// WHAT IS HELD ON EVERY TICK (`read`): the fight carries the key where, and only where, the role's bag says
// a beat of the test's name is in its tell or its strike with its helpers still to come; then its marks are
// the points fixed on the beat's first tick, the same on every tick, in a list and in points of the key's
// own; `from` is the beat's first tick, `liveAt` the tick its tell ends, `endAt` the tick its strike ends;
// the tick it ends is ahead of the tick the state holds; and the key never strays (entryMarksStray). On the
// tick the key goes at the strike's end the helpers step in, each where a point was told, in their order.
//
// One clause, one test:
//   1. the Skylord, both forms, a beat in the place of every Rookery Call that asks the word: the above on
//      every tick through whole loops; as many points as helpers asked; the first beat's Fliers, into an
//      empty ring, enter at the very points told; a later beat tells its points though the cap leaves room
//      for fewer Fliers or none;
//   2. the beat cut by a hit, in its tell and in its strike (BeatSeams.hit, a BeatEnd): the key is gone on
//      that tick and no helper enters;
//   3. the beat given up: at a Rise again (Role.rest) and at the death (Role.died) the key is gone at once;
//   4. the beat's own places (Beat.helpers.at) are the points told, in their order, and copies;
//   5. a beat that does not ask the word writes no key on any tick, and its helpers come as they did;
//   6. a role with no points of its own to give (the Bombardier): the beat's own places are told and the
//      key lives and goes by the beats alone; with no places at all the beat that asks is a builder's fault
//      and is not laid in silence: it throws.
// No number of the game is typed here.
import { describe, expect, it, vi } from 'vitest';
import { entryMarksOf, entryMarksStray } from '../../../src/sim/contract/index';
import type { BossFight, Ctx, Enemy, State, Vec } from '../../../src/sim/contract/index';
import type { Beat, BeatEnd, BeatNow, Joint } from '../../../src/sim/boss/beat';
import { bombardier, bombardierOwn } from '../../../src/sim/boss/bombardier';
import type { BombardierKit } from '../../../src/sim/boss/bombardier';
import { skylord, skylordKit, skylordOwn } from '../../../src/sim/boss/skylord';
import type { SkylordKit } from '../../../src/sim/boss/skylord';
import { fightOf, loopOf, roleFixture, tick, until } from './role-helpers';
import type { RoleFixture } from './role-helpers';

/**
 * The time limit of every test of this file, in the machine's milliseconds: a named number of its own (the
 * lead's rule 1 of Dec 4, 2026, 1:22 AM MT). These tests ride the role's fixture, not the real loop, for a
 * few loops, and read no carried file. No number of the game.
 */
const FILE_MS = 120_000;
vi.setConfig({ testTimeout: FILE_MS });

/** How many loops of a fight a ride plays: the test's own, no number of the game. */
const LOOPS = 3;
/** The test's beat, by its name; and the land's regular a Skylord calls, by the roster's word for its behaviour. */
const NAME = 'a test breath';
const FLIER = 'Flier';
/** A hit's damage and a cut's opening, in the test's own measure: neither is a number of the game. */
const DEALT = 1;
const CUT: BeatEnd = { openS: 1, coins: 0, skip: 0, slowTo: null };

/** What a test asks of its beat. `at`: the beat's own places; `cut`: the hit's answer ends it while true. */
interface Ask { marks: boolean; at: Vec[] | null; behaviour: string; count: number | null; cut: boolean; once: boolean; laid: number }
const askOf = (marks: boolean): Ask => ({ marks, at: null, behaviour: FLIER, count: null, cut: false, once: false, laid: 0 });

/** The test's beat: the times of the Skylord's own call (read by their names), no danger mark, the helpers of the ask. */
function beatOf(ask: Ask, ctx: Ctx, state: State, body: Enemy, instead: boolean): Beat {
  const kit = skylordKit(ctx.data, state.meta.level.land).call;
  // Built apart from the beat, so that the one word this file is about is a plain word of the helpers.
  const called = { behaviour: ask.behaviour, count: ask.count ?? kit.fliers, ...(ask.marks ? { marks: true as const } : {}), ...(ask.at ? { at: ask.at } : {}) };
  ask.laid += 1;
  return {
    name: NAME, marks: [], clearOf: null, tellS: kit.tellS, strikeS: kit.strikeS, recoveryS: kit.recoveryS, openS: 0,
    instead, by: body.id, face: null, helpers: called,
  };
}
const seamsOf = (ask: Ask) => ({
  /** In the place of every Rookery Call; or, with `once`, before the first joint asked, once. */
  beat(state: State, ctx: Ctx, _fight: BossFight, body: Enemy, joint: Joint): Beat | null {
    if (ask.once) return ask.laid > 0 ? null : beatOf(ask, ctx, state, body, false);
    return joint.next === 'call' ? beatOf(ask, ctx, state, body, true) : null;
  },
  hit(_state: State, _ctx: Ctx, _fight: BossFight, _body: Enemy, _dealt: number, now: BeatNow | null): BeatEnd | null {
    return ask.cut && now !== null && now.name === NAME && now.phase !== 'recovery' ? CUT : null;
  },
});

type S = RoleFixture<SkylordKit>;
type B = RoleFixture<BombardierKit>;
const sky = (strong: boolean, ask: Ask): S =>
  roleFixture((frame) => skylord(frame, [{ land: fightOf('Skylord', strong).land, role: 'Skylord', name: 'a test', key: 'test', seams: seamsOf(ask) }]), 'Skylord', strong);
const bomb = (ask: Ask): B =>
  roleFixture((frame) => bombardier(frame, [{ land: fightOf('Bombardier', false).land, role: 'Bombardier', name: 'a test', key: 'test', seams: seamsOf(ask) }]), 'Bombardier', false);
const copyOf = (marks: readonly Vec[]): Vec[] => marks.map((p) => ({ x: p.x, y: p.y }));

/** The bag's words a reading needs: the role's phase and clocks, and the beat or stand under way. */
type Bag = ReturnType<typeof skylordOwn> | ReturnType<typeof bombardierOwn>;
type F = S | B;
/** True while the bag says the test's beat is in its tell or its strike with its helpers still to come. */
const telling = (bag: Bag): boolean =>
  bag.phase === 'beat' && bag.inter !== null && bag.inter.name === NAME && bag.inter.helpers !== null && (bag.inter.part === 'tell' || bag.inter.part === 'strike');

/** What the watch keeps of a ride: the beats told, and of the one under way its points, its ticks and the helpers asked before it. */
interface Watch { beats: number; ended: number; came: number; first: number; told: boolean; at: Vec[]; from: number; liveAt: number; endAt: number; helpers: number }
const watchOf = (f: F): Watch => ({ beats: 0, ended: 0, came: 0, first: -1, told: false, at: [], from: -1, liveAt: -1, endAt: -1, helpers: f.calls.helpers.length });

/** One tick's reading, after the role's move: the header's words. `asks`: the beat under way asks the word. */
function read(f: F, bag: Bag, w: Watch, asks: boolean): void {
  const now = f.state.clock.tick;
  const key = entryMarksOf(f.fight);
  // Asked with the world's tick (the contract's T50, state.ts): a key whose end is this tick or behind it strays too.
  expect(entryMarksStray(f.fight, now), `the key strays, tick ${now}`).toBe(false);
  if (asks && telling(bag)) {
    const inter = bag.inter!;
    expect(key, `the key through the beat's ${inter.part}, tick ${now} (the beat began at ${inter.began}; the bag's part from ${bag.from} to ${bag.until})`).not.toBeNull();
    const told = key!;
    expect(told.marks.length).toBeGreaterThan(0);
    // Plain data: a checkpoint carries it.
    expect(JSON.parse(JSON.stringify(told))).toStrictEqual(told);
    // The beat's ticks: its first, its tell's end, its strike's end, never backwards, the end ahead of this tick.
    expect(told.from).toBe(inter.began);
    expect(told.liveAt).toBe(inter.part === 'tell' ? bag.until : bag.from);
    if (inter.part === 'strike') expect(told.endAt).toBe(bag.until);
    expect(told.liveAt).toBeGreaterThan(told.from);
    expect(told.endAt).toBeGreaterThanOrEqual(told.liveAt);
    expect(told.endAt).toBeGreaterThan(now);
    if (!w.told) {
      // Written on the beat's first tick.
      expect(now).toBe(told.from);
      w.beats += 1;
      w.at = copyOf(told.marks);
      w.from = told.from;
      w.liveAt = told.liveAt;
      w.endAt = told.endAt;
      w.helpers = f.calls.helpers.length;
    } else {
      // The same beat: the points fixed on its first tick and the same ticks, on every tick of its tell and strike.
      expect(told.marks).toEqual(w.at);
      expect(told.from).toBe(w.from);
      expect(told.liveAt).toBe(w.liveAt);
      expect(told.endAt).toBe(w.endAt);
      // No helper steps in while the marks stand.
      expect(f.calls.helpers.length).toBe(w.helpers);
    }
    w.told = true;
    return;
  }
  // No beat tells helpers: the key is absent, not empty and not null.
  expect('entryMarks' in f.fight, `no key outside the beat's tell and strike, tick ${now} (the bag: ${bag.phase} ${bag.attack} ${bag.inter?.part ?? ''})`).toBe(false);
  expect(key).toBeNull();
  if (w.told && bag.inter !== null && bag.inter.name === NAME && bag.inter.part === 'recovery') {
    // The strike ended on the tick the key said, and the helpers step in on it, each where a point was told,
    // in their order: as many as the cap leaves room for (ENEMIES-bosses.md l.107).
    expect(now).toBe(w.endAt);
    const asked = f.calls.helpers.slice(w.helpers).map((h) => h.mark);
    expect(asked).toEqual(w.at.slice(0, asked.length));
    if (w.first < 0) w.first = asked.length;
    w.came += asked.length;
    w.ended += 1;
  }
  w.told = false;
}

/** A ride of whole loops, the way-out check answered yes, each tick read. */
function ride(f: S, ask: Ask, loops: number): Watch {
  f.answer = () => true;
  const w = watchOf(f);
  const whole = f.ctx.ticks(f.data.number('level_length_s'));
  for (let i = 0; i < whole && loopOf(f).loop < loops; i++) {
    tick(f);
    read(f, skylordOwn(f.fight), w, ask.marks);
  }
  expect(loopOf(f).loop, 'the loops ridden').toBeGreaterThanOrEqual(loops);
  return w;
}

/** A fight played, each tick read, to a tick in the middle of the beat's tell, or of its strike. */
function toPart(f: S, ask: Ask, part: 'tell' | 'strike'): Watch {
  f.answer = () => true;
  const w = watchOf(f);
  until(f, () => {
    const bag = skylordOwn(f.fight);
    read(f, bag, w, ask.marks);
    return telling(bag) && bag.inter!.part === part && f.state.clock.tick > bag.from && f.state.clock.tick < bag.until - 1;
  }, `the middle of the beat's ${part}`);
  expect(entryMarksOf(f.fight)).not.toBeNull();
  return w;
}

describe('a beat that calls helpers tells their entry points through its tell (Beat.helpers.marks; BossFight.entryMarks)', () => {
  it('1. the Skylord, both forms: the key stands from the beat\'s first tick to the tick its helpers step in, the points fixed on the first tick; the Fliers enter where the points were told; a later beat tells its points whatever room the cap leaves', () => {
    for (const strong of [false, true]) {
      const ask = askOf(true);
      const f = sky(strong, ask);
      const w = ride(f, ask, LOOPS);
      // A beat in the place of the call of every loop, each told and each ended on the tick told.
      expect(w.beats, `beats told, strong ${strong}`).toBe(LOOPS);
      expect(w.ended).toBe(LOOPS);
      // As many points as helpers asked, whatever room the cap left (the last beat's, into a full ring).
      expect(w.at).toHaveLength(f.kit.call.fliers);
      // The first beat's Fliers, into an empty ring: every one asked came, at the very points told.
      expect(w.first).toBe(Math.min(f.kit.call.fliers, f.kit.helperCap));
      // And the cap held: no more came in all than it lets live (nothing kills a helper in the fixture).
      expect(w.came).toBe(Math.min(LOOPS * f.kit.call.fliers, f.kit.helperCap));
      // The marks stood through a tell and a strike of some length.
      expect(w.liveAt - w.from).toBeGreaterThan(1);
      expect(w.endAt - w.liveAt).toBeGreaterThan(1);
    }
  });

  it('2. the beat cut by a hit, in its tell and in its strike: the key is gone on that tick and no helper enters', () => {
    for (const part of ['tell', 'strike'] as const) {
      const ask = askOf(true);
      const f = sky(false, ask);
      const w = toPart(f, ask, part);
      const before = f.calls.helpers.length;
      ask.cut = true;
      f.role.hit!(f.state, f.ctx, f.fight, f.body, DEALT);
      ask.cut = false;
      expect('entryMarks' in f.fight, `the key on the tick of the cut, in the ${part}`).toBe(false);
      // The stand the cut ends it in, and the loop after it, to the next beat's first tick: no helper came.
      w.told = false;
      until(f, () => {
        read(f, skylordOwn(f.fight), w, true);
        return w.told;
      }, 'the next beat\'s first tick');
      expect(f.calls.helpers.length, `helpers after a cut in the ${part}`).toBe(before);
    }
  });

  it('3. the beat given up loses the key at once: at a Rise again and at the death', () => {
    const r = sky(false, askOf(true));
    toPart(r, askOf(true), 'tell');
    r.role.rest(r.state, r.ctx, r.fight, r.body, r.data.number('revive_boss_rest_s'));
    expect('entryMarks' in r.fight, 'the key after a Rise again').toBe(false);
    // And the ride goes on as the header says: the next beat tells its own.
    const after = watchOf(r);
    until(r, () => {
      read(r, skylordOwn(r.fight), after, true);
      return after.ended > 0;
    }, 'the beat after the Rise again');

    const d = sky(false, askOf(true));
    toPart(d, askOf(true), 'strike');
    d.role.died!(d.state, d.ctx, d.fight, d.body);
    expect('entryMarks' in d.fight, 'the key after the death').toBe(false);
  });

  it('4. the beat\'s own places are the points told, in their order, and copies; the helpers enter there', () => {
    const ask = askOf(true);
    const f = sky(false, ask);
    const ring = f.fight.ring!;
    // Two places of the test's own, inside the ring.
    const places: Vec[] = [{ x: ring.x + ring.r / 2, y: ring.y }, { x: ring.x, y: ring.y + ring.r / 2 }];
    ask.at = places;
    ask.count = places.length;
    const w = toPart(f, ask, 'tell');
    const key = entryMarksOf(f.fight)!;
    expect(key.marks).toEqual(places);
    expect(key.marks).not.toBe(places);
    key.marks.forEach((p, k) => expect(p).not.toBe(places[k]));
    // A reader's hand on the key changes nothing of where the helpers enter.
    key.marks[0]!.x += ring.r;
    const before = f.calls.helpers.length;
    until(f, () => !telling(skylordOwn(f.fight)), 'the end of the beat\'s strike');
    expect(f.state.clock.tick).toBe(w.endAt);
    expect(f.calls.helpers.slice(before).map((h) => h.mark)).toEqual(places);
    expect('entryMarks' in f.fight).toBe(false);
  });

  it('5. a beat that does not ask the word writes no key on any tick, and its helpers come as they did', () => {
    const ask = askOf(false);
    const f = sky(false, ask);
    const w = ride(f, ask, LOOPS);
    expect(ask.laid).toBe(LOOPS);
    expect(w.beats).toBe(0);
    expect(f.calls.helpers.length).toBe(Math.min(LOOPS * f.kit.call.fliers, f.kit.helperCap));
  });

  it('6. a role with no points of its own to give: the beat\'s own places are told and the key lives and goes by the beats alone; with no places at all the beat that asks throws', () => {
    const ask = askOf(true);
    ask.once = true;
    const f = bomb(ask);
    const ring = f.fight.ring!;
    const places: Vec[] = [{ x: ring.x + ring.r / 2, y: ring.y }];
    ask.at = places;
    ask.count = places.length;
    ask.behaviour = f.kit.helper;
    f.answer = () => true;
    const w = watchOf(f);
    until(f, () => {
      read(f, bombardierOwn(f.fight), w, true);
      return w.ended > 0;
    }, 'the end of the beat\'s strike');
    expect(w.beats).toBe(1);
    expect(w.at).toEqual(places);
    expect(w.endAt - w.from).toBeGreaterThan(1);
    // A Rise again in the beat's tell (Role.rest; the beats' `clear`): gone at once.
    const again = askOf(true);
    again.once = true;
    again.at = places;
    again.count = places.length;
    const g = bomb(again);
    again.behaviour = g.kit.helper;
    g.answer = () => true;
    const gw = watchOf(g);
    until(g, () => {
      read(g, bombardierOwn(g.fight), gw, true);
      return gw.told && g.state.clock.tick > gw.from;
    }, 'the beat\'s tell');
    g.role.rest(g.state, g.ctx, g.fight, g.body, g.data.number('revive_boss_rest_s'));
    expect('entryMarks' in g.fight, 'the key after a Rise again').toBe(false);

    // No places of the beat's own and none of the role's: not laid in silence.
    const bare = askOf(true);
    bare.once = true;
    const b = bomb(bare);
    bare.behaviour = b.kit.helper;
    b.answer = () => true;
    const whole = b.ctx.ticks(b.data.number('level_length_s'));
    expect(() => {
      for (let i = 0; i < whole && bare.laid === 0; i++) tick(b);
      tick(b);
    }).toThrow(/entry points/);
  });
});
