// A signature's beats, stands and ground (src/sim/boss/beat.ts), as the three roles ask at them: one test a
// seam, on each role where the seam is every role's, on its own role where it is one role's. The signature is
// the test's own (no land's card): its seconds and lengths are stand-ins of the test, no number of the game.
// Every expected number of the game is read from the data.
import { describe, expect, it, vi } from 'vitest';
// THE TIME LIMIT of every test of this file that names none of its own, in milliseconds: a named number of
// the file's own (the lead's rule 1 of Dec 4, 2026, 1:22 AM MT, and his word of 3:17 AM MT: no test file
// stands on vitest's own 5,000). Its ground: such a test rides a fixture, well under a second alone, and a
// whole run on two cores has made a file many times slower. No number of the game.
const FILE_MS = 60_000;
vi.setConfig({ testTimeout: FILE_MS });
import { kitCardNumber } from '../../../src/data/index';
import { harmlessAt, pausedAt, sentStrays, sentTo } from '../../../src/sim/contract/index';
import type { Enemy, Shape, Vec } from '../../../src/sim/contract/index';
import type { Beat, BeatEnd, BeatNow, BeatSeams, BeatsOwn, Ground, Joint } from '../../../src/sim/boss/beat';
import { PART_FORM, isPart, ownOf, partName } from '../../../src/sim/boss/role';
import type { Frame, LoopOwn, Role, RoleName, Signature } from '../../../src/sim/boss/role';
import { bombardier } from '../../../src/sim/boss/bombardier';
import { marksman } from '../../../src/sim/boss/marksman';
import { runner, runnerOwn } from '../../../src/sim/boss/runner';
import type { RunnerSeams } from '../../../src/sim/boss/runner';
import { BLOCK_PART, skylord, skylordOwn } from '../../../src/sim/boss/skylord';
import type { Lane, SkylordSeams } from '../../../src/sim/boss/skylord';
import { CLAPPER, warlord, warlordOwn } from '../../../src/sim/boss/warlord';
import type { WarlordSeams } from '../../../src/sim/boss/warlord';
import { NEAR, boxOfLane, cardLane, events, fightOf, rawOfClass, rideTo, roleFixture, sameCapsule, sharedClock, standing, tick, ticks, toldOfLane, until, untilPhase } from './role-helpers';
import type { RoleFixture } from './role-helpers';

type F = RoleFixture;

/** The test's own seconds and lengths: stand-ins, no number of the game. */
const T = { tell: 1 / 2, strike: 1 / 4, recovery: 1 / 4, open: 1, short: 1 / 8 };
const R = 3 / 8;
const NEUTRAL: Shape = { kind: 'circle', x: 0, y: 0, r: R / 2 };

interface Case {
  name: RoleName;
  /** The first attack of its loop, in the role's own word. */
  first: string;
  make(seams: BeatSeams): (frame: Frame) => Role;
}

const sign = <S>(role: RoleName, seams: S): Signature<S> => ({ land: fightOf(role, false).land, role, name: 'a test', key: 'test', seams });

const CASES: Case[] = [
  { name: 'Skylord', first: 'drop', make: (seams) => (frame) => skylord(frame, [sign('Skylord', seams)]) },
  { name: 'Warlord', first: 'call', make: (seams) => (frame) => warlord(frame, [sign('Warlord', seams)]) },
  { name: 'Runner', first: 'caltrop', make: (seams) => (frame) => runner(frame, [sign('Runner', seams)]) },
];

const bag = (f: F) => ownOf<LoopOwn & BeatsOwn>(f.fight, f.role.key);
const extra = (f: F) => f.data.number('boss_first_loop_extra_tell_s');
const far = (a: Vec, b: Vec) => Math.hypot(a.x - b.x, a.y - b.y);

/** A role with the test's seams; every way-out check passes unless the test says otherwise. */
function fixture(c: Case, seams: BeatSeams): F {
  const f = roleFixture(c.make(seams), c.name);
  f.answer = () => true;
  return f;
}

/**
 * What the rider does before a tick: he chases the Runner (he rides where it rode a few ticks ago, nearer
 * than every card's range), so that its cards' When hold; before the other two he stands.
 */
function driver(c: Case, f: F): () => void {
  if (c.name !== 'Runner') return () => undefined;
  const trail: Vec[] = [];
  const nearest = Math.min(...(['R1', 'R2', 'R3', 'R4'] as const).map((k) => kitCardNumber(k, 'When', 'within_L')));
  const pace = f.data.number('speed_run') * f.data.number('knight_ride_speed_L_s');
  const lag = Math.max(1, Math.round((nearest / 2 / pace) * f.data.stepHz));
  return () => {
    if (bag(f).phase === 'beat') return;
    trail.push({ ...f.body.pos });
    if (trail.length > lag) rideTo(f, trail[trail.length - 1 - lag]!);
  };
}

/** Run, the rider driven, until a thing holds. */
function run(c: Case, f: F, holds: () => boolean, what: string, drive = driver(c, f)): () => void {
  until(f, () => {
    if (holds()) return true;
    drive();
    return false;
  }, what);
  return drive;
}

/** The test's beat: a danger mark at the body, a neutral mark, in the place of what was about to begin. */
function beatOf(body: Enemy, over: Partial<Beat> = {}): Beat {
  return {
    name: 'B',
    marks: [{ shape: { kind: 'circle', x: body.pos.x, y: body.pos.y, r: R }, class: 'Hit' }, { shape: NEUTRAL, class: null }],
    clearOf: null, tellS: T.tell, strikeS: T.strike, recoveryS: T.recovery, openS: 0, instead: true, by: body.id, face: null, helpers: null,
    ...over,
  };
}

const marksOf = (f: F, name = 'B') => f.state.hazards.filter((h) => h.attack === name);

describe.each(CASES)('a beat at a joint of the $name\'s loop', (c) => {
  /** A beat at the first attack's joint, once. */
  function atFirst(over: Partial<Beat> = {}) {
    const joints: Joint[] = [];
    const seams: BeatSeams = {
      beat(_state, _ctx, _fight, body, joint) {
        joints.push({ ...joint });
        return joint.next === c.first && joint.last !== 'B' ? beatOf(body, over) : null;
      },
    };
    const f = fixture(c, seams);
    const drive = run(c, f, () => bag(f).phase === 'beat', 'the beat');
    return { f, joints, seams, drive };
  }

  it('is asked with the role\'s own word of what is about to begin; in its place it plays its tell (the first loop\'s extra added), its strike and its recovery, its danger mark a hazard and its neutral mark none, and what follows the attack follows it', () => {
    const { f, joints } = atFirst();
    const o = bag(f);
    expect(joints[joints.length - 1]).toEqual({ next: c.first, last: '', nth: 0, step: 0, loop: 0 });
    expect(o.attack).toBe('B');
    expect(o.inter).toMatchObject({ part: 'tell', name: 'B', began: f.state.clock.tick, neutral: [NEUTRAL], next: c.first, instead: true });
    expect(marksOf(f)).toHaveLength(1);
    const mark = marksOf(f)[0]!;
    expect(mark).toMatchObject({ owner: 'boss', ownerId: f.body.id, class: 'Hit', phase: 'tell', once: false, raw: rawOfClass(f, 'Hit') });
    expect(mark.shape).toEqual({ kind: 'circle', x: f.body.pos.x, y: f.body.pos.y, r: R });
    const stood = { ...f.body.pos };
    // The tell: the beat's own and the first loop's extra (l.146).
    const tell = f.ctx.ticks(T.tell + extra(f));
    expect(o.until - o.from).toBe(tell);
    ticks(f, tell - 1);
    expect(o.inter!.part).toBe('tell');
    expect(mark.phase).toBe('tell');
    tick(f);
    expect(o.inter!.part).toBe('strike');
    expect(mark.phase).toBe('live');
    // The strike: the mark is live for the beat's time.
    ticks(f, f.ctx.ticks(T.strike) - 1);
    expect(mark.phase).toBe('live');
    tick(f);
    expect(mark.phase).toBe('spent');
    expect(o.inter!.part).toBe('recovery');
    expect(f.body.pos).toEqual(stood);
    ticks(f, f.ctx.ticks(T.recovery) - 1);
    expect(o.phase).toBe('beat');
    tick(f);
    // The attack was not played: its rest follows, and the joint of the rest was asked with the beat as the last.
    expect(o.phase).toBe('rest');
    expect(o.inter).toBeNull();
    expect(o.played).toEqual({ B: 1 });
    expect(joints[joints.length - 1]).toEqual({ next: 'rest', last: 'B', nth: 1, step: 0, loop: 0 });
    expect(standing(f)).toHaveLength(0);
  });

  it('before what was about to begin (instead false): the attack begins when the beat is over, and its joint is asked again', () => {
    const { f, joints, drive } = atFirst({ instead: false });
    run(c, f, () => bag(f).phase !== 'beat', 'the beat\'s end', drive);
    expect(joints[joints.length - 1]).toEqual({ next: c.first, last: 'B', nth: 1, step: 0, loop: 0 });
    expect(bag(f).phase).toBe('tell');
    expect(bag(f).attack).toBe(c.first);
    expect(bag(f).played).toEqual({ B: 1, [c.first]: 1 });
  });

  it('with no way out of its danger marks it is not played and the loop goes on plain (l.144); with `clearOf` the check runs on those shapes instead', () => {
    const seams: BeatSeams = { beat: (_s, _c, _f, body, joint) => (joint.next === c.first ? beatOf(body) : null) };
    const f = fixture(c, seams);
    f.answer = (marks) => !marks.some((m) => m.kind === 'circle' && m.r === R);
    run(c, f, () => bag(f).phase === 'tell', 'the first attack');
    expect(bag(f).attack).toBe(c.first);
    expect(marksOf(f)).toHaveLength(0);
    const asked = f.calls.wayOut.find((w) => w.marks.some((m) => m.kind === 'circle' && m.r === R))!;
    expect(asked.answer).toBe(false);
    expect(asked.tellS).toBe(T.tell + extra(f));

    const rim: Shape = { kind: 'circle', x: 0, y: 0, r: R * 2 };
    const g = fixture(c, { beat: (_s, _c, _f, body, joint) => (joint.next === c.first && joint.last !== 'B' ? beatOf(body, { clearOf: [rim] }) : null) });
    g.answer = (marks) => !marks.some((m) => m.kind === 'circle' && m.r === R);
    run(c, g, () => bag(g).phase === 'beat', 'the beat');
    expect(g.calls.wayOut[g.calls.wayOut.length - 1]!.marks).toEqual([rim]);
    expect(marksOf(g)).toHaveLength(1);
  });

  it('stands open from its first tick for its opening\'s seconds, and faces where it says', () => {
    const { f } = atFirst({ openS: T.short, face: 1 });
    expect(f.fight.open).toBe(true);
    expect(f.fight.openUntil).toBe(f.state.clock.tick + f.ctx.ticks(T.short));
    expect(bag(f).aim).toBe(1);
    ticks(f, f.ctx.ticks(T.short) - 1);
    expect(f.fight.open).toBe(true);
    tick(f);
    expect(f.fight.open).toBe(false);
    expect(bag(f).inter!.part).toBe('tell');
    expect(events(f, 'bossOpen').map((e) => (e as { open: boolean }).open).slice(-2)).toEqual([true, false]);
  });

  it('calls its helpers at the end of its strike, under the role\'s cap', () => {
    const { f } = atFirst({ helpers: { behaviour: 'Swarmer', count: 1 } });
    const before = f.calls.helpers.length;
    until(f, () => bag(f).inter?.part === 'strike', 'the strike');
    ticks(f, f.ctx.ticks(T.strike) - 1);
    expect(f.calls.helpers).toHaveLength(before);
    tick(f);
    const cap = (f.kit as unknown as { helperCap: number }).helperCap;
    expect(f.calls.helpers.slice(before).map((h) => h.behaviour)).toEqual(cap > 0 ? ['Swarmer'] : []);
  });

  it('beatTick is told every tick of the beat; its answer ends the beat: the marks are spent, it stands open for the answer\'s seconds, skips the places it says, keeps the pace it says, and goes on', () => {
    const { f, seams } = atFirst();
    const nows: BeatNow[] = [];
    const end: BeatEnd = { openS: T.open, coins: 0, skip: 1, slowTo: R };
    seams.beatTick = (_s, _c, _f, _b, now) => {
      nows.push({ ...now });
      return now.phase === 'strike' ? end : null;
    };
    const began = f.state.clock.tick;
    const tell = f.ctx.ticks(T.tell + extra(f));
    ticks(f, tell);
    expect(nows).toHaveLength(tell);
    expect(nows[0]).toEqual({ name: 'B', phase: 'tell', from: began, until: began + tell, began });
    expect(nows[tell - 1]!.phase).toBe('strike');
    const o = bag(f);
    expect(o.inter!.part).toBe('stand');
    expect(marksOf(f).every((h) => h.phase === 'spent')).toBe(true);
    expect(f.fight.open).toBe(true);
    expect(f.fight.openUntil).toBe(f.state.clock.tick + f.ctx.ticks(T.open));
    expect(o.step).toBe(1);
    expect(o.pace).toBe(R);
    ticks(f, f.ctx.ticks(T.open) - 1);
    expect(o.phase).toBe('beat');
    expect(nows).toHaveLength(tell);
    tick(f);
    expect(f.fight.open).toBe(false);
    expect(o.phase).toBe('rest');
  });

  it('a hit that ends the beat under way is told the beat; a Rise again spends the beat\'s marks and nothing waits', () => {
    const { f, seams } = atFirst();
    const heard: (BeatNow | null)[] = [];
    seams.hit = (_s, _c, _f, _b, _dealt, now) => {
      heard.push(now);
      return { openS: T.open, coins: 0, skip: 0, slowTo: null };
    };
    f.role.hit!(f.state, f.ctx, f.fight, f.body, 1);
    expect(heard[0]).toMatchObject({ name: 'B', phase: 'tell' });
    expect(bag(f).inter!.part).toBe('stand');
    expect(marksOf(f).every((h) => h.phase === 'spent')).toBe(true);
    expect(f.fight.open).toBe(true);

    const again = atFirst();
    again.f.role.rest(again.f.state, again.f.ctx, again.f.fight, again.f.body, T.open);
    expect(marksOf(again.f).every((h) => h.phase === 'spent')).toBe(true);
    expect(bag(again.f)).toMatchObject({ phase: 'rest', inter: null, queued: null, last: '', played: {} });
  });
});

describe.each(CASES)('a beat that leaves out what was about to begin (Beat.skip), on the $name', (c) => {
  /** How many changes of the loop's place a play is read for: a length of the test, more than a loop of every role. */
  const CHANGES = 24;

  /**
   * One play: the seam answers its beat once, at the first asking of the joint `at`. Read: every change of
   * the role's phase, attack, step and loop with its tick; the tick the seam answered on; the bag at the end.
   */
  function play(at: string, over: Partial<Beat> | null) {
    let answered = -1;
    const seams: BeatSeams = {
      beat(state, _ctx, _fight, body, joint) {
        if (over === null || joint.next !== at || answered >= 0) return null;
        answered = state.clock.tick;
        return beatOf(body, { marks: [], tellS: 0, strikeS: 0, recoveryS: 0, ...over });
      },
    };
    const f = fixture(c, seams);
    const drive = driver(c, f);
    const log: { tick: number; at: string }[] = [];
    let beats = 0;
    let was = '';
    const limit = f.ctx.ticks(f.data.number('level_length_s'));
    for (let i = 0; i < limit && log.length < CHANGES; i += 1) {
      drive();
      tick(f);
      const o = bag(f);
      if (o.phase === 'beat') beats += 1;
      const now = `${o.phase}/${o.attack}/${o.step}/${o.loop}`;
      if (now !== was) log.push({ tick: f.state.clock.tick, at: now });
      was = now;
    }
    expect(log).toHaveLength(CHANGES);
    return { f, log, beats, answered };
  }

  it.each([c.first, 'rest', 'opening'])('at the joint of %s: nothing is laid or played, and the loop goes on, on the very tick it was asked, as it does after a beat of no seconds played in that place', (at) => {
    const skipped = play(at, { skip: true });
    const played = play(at, {});
    expect(skipped.answered).toBeGreaterThan(0);
    expect(played.answered).toBe(skipped.answered);
    // No tick of a beat, no mark, and its name is not among the played.
    expect(skipped.beats).toBe(0);
    expect(played.beats).toBeGreaterThan(0);
    expect(marksOf(skipped.f)).toHaveLength(0);
    expect(bag(skipped.f).played['B']).toBeUndefined();
    expect(bag(skipped.f).inter).toBeNull();
    // Up to the joint the two plays are one; from it the skipped one runs ahead by the beat's own ticks.
    const before = (l: { tick: number }[]) => l.filter((x) => x.tick < skipped.answered);
    expect(before(skipped.log)).toEqual(before(played.log));
    const beatAt = played.log.findIndex((x) => x.at.startsWith('beat/'));
    expect(played.log[beatAt]!.tick).toBe(played.answered);
    const after = played.log.slice(beatAt + 1);
    const took = after[0]!.tick - played.answered;
    expect(took).toBe(played.beats);
    const ahead = skipped.log.filter((x) => x.tick >= skipped.answered);
    expect(ahead[0]!.tick).toBe(skipped.answered);
    const both = Math.min(ahead.length, after.length);
    expect(both).toBeGreaterThan(1);
    expect(ahead.slice(0, both).map((x) => x.at)).toEqual(after.slice(0, both).map((x) => x.at));
    expect(ahead.slice(0, both).map((x) => x.tick)).toEqual(after.slice(0, both).map((x) => x.tick - took));
    // The bag stays a plain record.
    expect(JSON.parse(JSON.stringify(bag(skipped.f)))).toEqual(bag(skipped.f));
  });

  it('of a beat played before an attack (instead false) it says nothing: no beat is played and the attack begins as with no signature', () => {
    const plain = play(c.first, null);
    const said = play(c.first, { skip: true, instead: false });
    expect(said.answered).toBeGreaterThan(0);
    expect(said.beats).toBe(0);
    expect(said.log).toEqual(plain.log);
    expect(bag(said.f).played).toEqual(bag(plain.f).played);
  });
});

describe('every role of the kit answers whether its body is shut (Role.shut)', () => {
  const ALL: { name: RoleName; make: (frame: Frame) => Role }[] = [
    { name: 'Skylord', make: (frame) => skylord(frame) },
    { name: 'Warlord', make: (frame) => warlord(frame) },
    { name: 'Runner', make: (frame) => runner(frame) },
    { name: 'Marksman', make: (frame) => marksman(frame) },
    { name: 'Bombardier', make: (frame) => bombardier(frame) },
  ];
  it.each(ALL)('the $name with no signature: false before its loop and through its first ticks, whatever its body says of a target', (c) => {
    const f = roleFixture(c.make, c.name);
    f.answer = () => true;
    expect(f.role.shut?.(f.state, f.ctx, f.fight, f.body)).toBe(false);
    for (let k = 0; k < f.ctx.ticks(T.open); k++) {
      tick(f);
      expect(f.role.shut?.(f.state, f.ctx, f.fight, f.body)).toBe(false);
    }
    // A body that is no target for another cause is not shut by that.
    f.body.targetable = false;
    expect(f.role.shut?.(f.state, f.ctx, f.fight, f.body)).toBe(false);
  });
});

describe.each(CASES)('a beat that takes the $name under (Beat.under)', (c) => {
  /** A beat at the first attack's joint, once, that takes the body under and brings it up at a place. */
  function gone(toward: (f: F) => Vec) {
    const was: { targetable: boolean; contact: boolean; pose: Enemy['pose'] } = { targetable: false, contact: false, pose: undefined };
    const seams: BeatSeams = {};
    const f = fixture(c, seams);
    seams.beat = (_state, _ctx, _fight, body, joint) => {
      if (joint.next !== c.first || joint.last === 'B') return null;
      was.targetable = body.targetable;
      was.contact = body.contact;
      was.pose = body.pose;
      // The test gives its touch a danger, so that the going under is seen to take it.
      body.contact = true;
      return beatOf(body, { marks: [], under: { toward: toward(f) } });
    };
    run(c, f, () => bag(f).phase === 'beat', 'the beat');
    return { f, was, seams };
  }
  const middle = (f: F): Vec => ({ x: f.fight.ring!.x, y: f.fight.ring!.y });

  it('through the beat\'s tell the body is no target and its touch deals nothing; at the tell\'s end it stands at the place, a target again, for the strike', () => {
    const { f, was } = gone(middle);
    expect(was.targetable).toBe(true);
    const o = bag(f);
    // What its body said of where it was is kept with it (the Skylord: 'air'; the others said nothing).
    expect(o.inter!.under).toEqual({ ...middle(f), contact: true, ...(was.pose === undefined ? {} : { pose: was.pose }) });
    expect(JSON.parse(JSON.stringify(o.inter))).toEqual(o.inter);
    const stood = { ...f.body.pos };
    const tell = f.ctx.ticks(T.tell + extra(f));
    for (let k = 0; k < tell - 1; k++) {
      expect(f.body.targetable).toBe(false);
      expect(f.body.contact).toBe(false);
      tick(f);
    }
    expect(o.inter!.part).toBe('tell');
    expect(f.body.targetable).toBe(false);
    expect(f.body.pos).toEqual(stood);
    tick(f);
    expect(o.inter).toMatchObject({ part: 'strike', under: null });
    expect(f.body.targetable).toBe(true);
    expect(f.body.contact).toBe(true);
    expect(f.body.pos).toEqual(middle(f));
    // It came up there: it is not drawn riding the way between.
    expect(f.body.vel).toEqual({ x: 0, y: 0 });
  });

  it('the body says it is under the ground (contract 3, E3, Enemy.pose; the lead\'s order of Dec 4, 2026, 2:01 PM MT) on every tick it is under and on no other: at the tell\'s end, at a beat ended in its tell and at a Rise again it says what it said before', () => {
    const { f, was } = gone(middle);
    const tell = f.ctx.ticks(T.tell + extra(f));
    for (let k = 0; k < tell - 1; k++) {
      expect(bag(f).inter!.under).not.toBeNull();
      expect(f.body.pose).toBe('under');
      tick(f);
    }
    expect(f.body.pose).toBe('under');
    expect(JSON.parse(JSON.stringify(bag(f).inter))).toEqual(bag(f).inter);
    tick(f);
    expect(bag(f).inter).toMatchObject({ part: 'strike', under: null });
    expect(f.body.pose).toBe(was.pose);
    if (c.name === 'Skylord') expect(f.body.pose).toBe(skylordOwn(f.fight).air);

    const ended = gone(middle);
    expect(ended.f.body.pose).toBe('under');
    ended.seams.beatTick = () => ({ openS: T.open, coins: 0, skip: 0, slowTo: null });
    tick(ended.f);
    expect(bag(ended.f).inter).toMatchObject({ part: 'stand', under: null });
    // The Skylord stands open on the ground (the stand sets it down), and says nothing there.
    expect(ended.f.body.pose).toBe(c.name === 'Skylord' ? undefined : ended.was.pose);
    if (c.name === 'Skylord') expect(skylordOwn(ended.f.fight).air).toBe('ground');

    const again = gone(middle);
    expect(again.f.body.pose).toBe('under');
    again.f.role.rest(again.f.state, again.f.ctx, again.f.fight, again.f.body, T.open);
    expect(bag(again.f).inter).toBeNull();
    expect(again.f.body.pose).toBe(again.was.pose);
    if (c.name === 'Skylord') expect(again.f.body.pose).toBe(skylordOwn(again.f.fight).air);
  });

  it('the role says its body is shut (Role.shut; LA4-scorched-wastes.md l.187 "invulnerable while submerged") on every tick the beat holds it under and on no other: before the beat, at the tell\'s end, at a beat ended in its tell and at a Rise again it says false; the asking writes nothing', () => {
    const shut = (g: F) => g.role.shut?.(g.state, g.ctx, g.fight, g.body);
    const fresh = fixture(c, {});
    expect(shut(fresh)).toBe(false);
    run(c, fresh, () => bag(fresh).phase !== 'start', 'the loop');
    expect(shut(fresh)).toBe(false);

    const { f } = gone(middle);
    const tell = f.ctx.ticks(T.tell + extra(f));
    for (let k = 0; k < tell - 1; k++) {
      expect(bag(f).inter!.under).not.toBeNull();
      expect(f.body.targetable).toBe(false);
      expect(shut(f)).toBe(true);
      tick(f);
    }
    const before = JSON.stringify(f.state);
    expect(shut(f)).toBe(true);
    expect(JSON.stringify(f.state)).toBe(before);
    tick(f);
    expect(bag(f).inter).toMatchObject({ part: 'strike', under: null });
    expect(shut(f)).toBe(false);

    const ended = gone(middle);
    expect(shut(ended.f)).toBe(true);
    ended.seams.beatTick = () => ({ openS: T.open, coins: 0, skip: 0, slowTo: null });
    tick(ended.f);
    expect(bag(ended.f).inter).toMatchObject({ part: 'stand', under: null });
    expect(shut(ended.f)).toBe(false);

    const again = gone(middle);
    expect(shut(again.f)).toBe(true);
    again.f.role.rest(again.f.state, again.f.ctx, again.f.fight, again.f.body, T.open);
    expect(shut(again.f)).toBe(false);
  });

  it('a place beyond the ring wall: it comes up inside the wall', () => {
    const { f } = gone((g) => ({ x: g.fight.ring!.x + 2 * g.fight.ring!.r, y: g.fight.ring!.y }));
    ticks(f, f.ctx.ticks(T.tell + extra(f)));
    const ring = f.fight.ring!;
    expect(f.body.targetable).toBe(true);
    expect(far(f.body.pos, ring)).toBeCloseTo(ring.r - f.body.radius, 9);
  });

  it('a beat ended in its tell, and a Rise again in it, bring the body up where it went under', () => {
    const ended = gone(middle);
    const stood = { ...ended.f.body.pos };
    ended.seams.beatTick = () => ({ openS: T.open, coins: 0, skip: 0, slowTo: null });
    tick(ended.f);
    expect(bag(ended.f).inter).toMatchObject({ part: 'stand', under: null });
    expect(ended.f.body.targetable).toBe(true);
    expect(ended.f.body.contact).toBe(true);
    expect(ended.f.body.pos).toEqual(stood);

    const again = gone(middle);
    again.f.role.rest(again.f.state, again.f.ctx, again.f.fight, again.f.body, T.open);
    expect(bag(again.f).inter).toBeNull();
    expect(again.f.body.targetable).toBe(true);
    expect(again.f.body.contact).toBe(true);
  });
});

describe.each(CASES)('a beat\'s helpers and its fall, on the $name', (c) => {
  /** The plain attack of each role (ENEMIES-bosses.md l.144), in the role's own word. */
  const PLAIN: Record<string, string> = { Skylord: 'drop', Warlord: 'call', Runner: 'flick' };
  const cap = (f: F) => (f.kit as unknown as { helperCap: number }).helperCap;

  function atFirst(over: (f: F) => Partial<Beat>, noWayOut = false) {
    const seams: BeatSeams = {};
    const f = fixture(c, seams);
    // The beat's own danger mark is the circle of the test's radius: the test may leave it no way out.
    f.answer = (marks) => !(noWayOut && marks.length === 1 && marks[0]!.kind === 'circle' && marks[0]!.r === R);
    seams.beat = (_state, _ctx, _fight, body, joint) => (joint.next === c.first && joint.last !== 'B' ? beatOf(body, over(f)) : null);
    return { f, seams };
  }

  it('helpers with places and a grace: they come at the places given, in turn, under the role\'s cap; each that came stands in the bag to the grace\'s last tick', () => {
    const places = (f: F): Vec[] => [{ x: f.fight.ring!.x + 1, y: f.fight.ring!.y }, { x: f.fight.ring!.x - 1, y: f.fight.ring!.y }];
    const { f } = atFirst((g) => ({ marks: [], helpers: { behaviour: 'Swarmer', count: 2, at: places(g), graceS: T.open } }));
    run(c, f, () => bag(f).phase === 'beat', 'the beat');
    const before = f.calls.helpers.length;
    const had = new Set(f.state.enemies.map((e) => e.id));
    until(f, () => bag(f).inter?.part === 'recovery', 'the strike\'s end');
    const came = f.calls.helpers.slice(before);
    const room = Math.min(2, cap(f));
    expect(came.map((h) => h.mark)).toEqual(places(f).slice(0, room));
    const fresh = f.state.enemies.filter((e) => e.form === 'helper' && !had.has(e.id)).map((e) => e.id);
    expect(fresh).toHaveLength(room);
    const until_ = f.state.clock.tick + f.ctx.ticks(T.open);
    expect(bag(f).graced).toEqual(fresh.map((id) => ({ id, until: until_ })));
    // Each begins no attack before the grace ends (Enemy.holdAttackUntil).
    expect(f.state.enemies.filter((e) => fresh.includes(e.id)).every((e) => e.holdAttackUntil === until_)).toBe(true);
    expect(JSON.parse(JSON.stringify(bag(f).graced))).toEqual(bag(f).graced);
    if (room > 0) {
      until(f, () => f.state.clock.tick === until_, 'the grace\'s last tick');
      expect(bag(f).graced).toHaveLength(room);
      tick(f);
      expect(bag(f).graced).toEqual([]);
    }
  });

  it('a beat in an attack\'s place with no way out: the kit\'s attack is played; with elsePlain the role\'s plain attack is', () => {
    const kit = atFirst(() => ({}), true);
    run(c, kit.f, () => bag(kit.f).phase === 'tell', 'the first attack');
    expect(bag(kit.f).attack).toBe(c.first);
    expect(marksOf(kit.f)).toHaveLength(0);

    const plain = atFirst(() => ({ elsePlain: true }), true);
    run(c, plain.f, () => bag(plain.f).phase === 'tell', 'the plain attack');
    expect(bag(plain.f).attack).toBe(PLAIN[c.name]);
    expect(marksOf(plain.f)).toHaveLength(0);

    // A beat before the attack (not in its place) is left out, and the attack is played, elsePlain or not.
    const before = atFirst(() => ({ elsePlain: true, instead: false }), true);
    run(c, before.f, () => bag(before.f).phase === 'tell', 'the first attack');
    expect(bag(before.f).attack).toBe(c.first);
  });
});

describe.each(CASES)('a beat that asks its joint again (Beat.again) and a mark that locks later (BeatMark.afterS), on the $name', (c) => {
  /** A beat B at the first attack's joint with `again`; where its joint is asked once more, `then` answers. */
  function twice(then: (body: Enemy) => Beat | null, over: Partial<Beat> = {}) {
    const joints: Joint[] = [];
    const seams: BeatSeams = {
      beat(_state, _ctx, _fight, body, joint) {
        joints.push({ ...joint });
        if (joint.next !== c.first) return null;
        if (joint.last === '') return beatOf(body, { marks: [], again: true, ...over });
        return joint.last === 'B' ? then(body) : null;
      },
    };
    const f = fixture(c, seams);
    run(c, f, () => bag(f).phase === 'beat', 'the beat');
    return { f, joints, seams };
  }
  const beatTicks = (f: F, first: boolean) => f.ctx.ticks(T.tell + (first ? extra(f) : 0)) + f.ctx.ticks(T.strike) + f.ctx.ticks(T.recovery);

  it('at its own end the same joint is asked once more; a beat laid there stands in the same place, whatever it says of itself, and what follows the attack follows the two', () => {
    const { f, joints } = twice((body) => beatOf(body, { name: 'C', marks: [], instead: false }));
    const o = bag(f);
    expect(o.inter).toMatchObject({ name: 'B', again: true, instead: true });
    ticks(f, beatTicks(f, true) - 1);
    expect(o.inter!.name).toBe('B');
    tick(f);
    // The joint of the first attack, asked again on the tick the beat ended, the beat the last.
    expect(joints[joints.length - 1]).toEqual({ next: c.first, last: 'B', nth: 1, step: 0, loop: 0 });
    expect(o.phase).toBe('beat');
    expect(o.inter).toMatchObject({ part: 'tell', name: 'C', began: f.state.clock.tick, next: c.first, instead: true, again: false });
    expect(JSON.parse(JSON.stringify(o.inter))).toEqual(o.inter);
    ticks(f, beatTicks(f, true));
    // The attack was not played: its rest follows the second beat.
    expect(o.phase).toBe('rest');
    expect(o.played).toEqual({ B: 1, C: 1 });
    expect(joints[joints.length - 1]).toEqual({ next: 'rest', last: 'C', nth: 1, step: 0, loop: 0 });
  });

  it('with no beat at the joint asked again, the loop is taken up as after any beat played in an attack\'s place', () => {
    const { f, joints } = twice(() => null);
    const o = bag(f);
    ticks(f, beatTicks(f, true));
    expect(o.phase).toBe('rest');
    expect(o.played).toEqual({ B: 1 });
    expect(joints.slice(-2)).toEqual([
      { next: c.first, last: 'B', nth: 1, step: 0, loop: 0 },
      { next: 'rest', last: 'B', nth: 1, step: 0, loop: 0 },
    ]);
  });

  it('a beat ended early does not ask again: after its stand the loop goes on; a beat played before an attack does not either', () => {
    const { f, joints, seams } = twice((body) => beatOf(body, { name: 'C', marks: [] }));
    const o = bag(f);
    seams.beatTick = () => ({ openS: T.open, coins: 0, skip: 0, slowTo: null });
    tick(f);
    seams.beatTick = undefined;
    expect(o.inter).toMatchObject({ part: 'stand', again: false });
    until(f, () => o.phase !== 'beat', 'the stand\'s end');
    expect(o.played).toEqual({ B: 1 });
    expect(joints.some((j) => j.next === c.first && j.last === 'B')).toBe(false);

    // Before the attack (instead false): the joint is asked again as after every such beat, and what is laid
    // there says for itself whether it stands in the attack's place.
    const before = twice((body) => beatOf(body, { name: 'C', marks: [], instead: false }), { instead: false });
    expect(bag(before.f).inter).toMatchObject({ name: 'B', again: false, instead: false });
    ticks(before.f, beatTicks(before.f, true));
    expect(bag(before.f).inter).toMatchObject({ name: 'C', instead: false });
  });

  /** A beat at the first attack's joint whose second danger mark locks after the test's short time. */
  function late(afterS: number) {
    const ring = (body: Enemy): Shape => ({ kind: 'circle', x: body.pos.x + R, y: body.pos.y, r: R / 2 });
    const seams: BeatSeams = {
      beat: (_state, _ctx, _fight, body, joint) => (joint.next === c.first && joint.last !== 'B'
        ? beatOf(body, { marks: [{ shape: { kind: 'circle', x: body.pos.x, y: body.pos.y, r: R }, class: 'Hit' }, { shape: ring(body), class: 'Heavy', once: true, afterS }] })
        : null),
    };
    const f = fixture(c, seams);
    run(c, f, () => bag(f).phase === 'beat', 'the beat');
    return { f, seams, ring: ring(f.body) };
  }

  it('a mark with a time of its own locks that long after the beat\'s first tick, fills to the tell\'s end, is live with the others and spent with them; the way-out check runs at the first tick on every danger mark, with the time of the shortest fill', () => {
    const { f, ring } = late(T.short);
    const o = bag(f);
    const tell = f.ctx.ticks(T.tell + extra(f));
    const after = f.ctx.ticks(T.short);
    expect(marksOf(f)).toHaveLength(1);
    expect(o.inter!.later).toEqual([{ shape: ring, class: 'Heavy', once: true, by: f.body.id, raw: rawOfClass(f, 'Heavy'), at: o.inter!.began + after }]);
    expect(JSON.parse(JSON.stringify(o.inter))).toEqual(o.inter);
    const check = f.calls.wayOut[f.calls.wayOut.length - 1]!;
    expect(check.marks).toHaveLength(2);
    expect(check.marks[1]).toEqual(ring);
    expect(check.tellS).toBeCloseTo((tell - after) / f.data.stepHz, 9);
    ticks(f, after - 1);
    expect(marksOf(f)).toHaveLength(1);
    tick(f);
    expect(marksOf(f)).toHaveLength(2);
    expect(o.inter!.later).toEqual([]);
    const mark = marksOf(f)[1]!;
    expect(mark).toMatchObject({ owner: 'boss', ownerId: f.body.id, class: 'Heavy', phase: 'tell', once: true, raw: rawOfClass(f, 'Heavy'), liveAt: o.until, shape: ring });
    expect(mark.liveAt).toBe(marksOf(f)[0]!.liveAt);
    expect(mark.endAt).toBe(marksOf(f)[0]!.endAt);
    ticks(f, tell - after);
    expect(o.inter!.part).toBe('strike');
    expect(marksOf(f).map((h) => h.phase)).toEqual(['live', 'live']);
    ticks(f, f.ctx.ticks(T.strike));
    expect(marksOf(f).map((h) => h.phase)).toEqual(['spent', 'spent']);
  });

  it('a time longer than the tell: the mark locks on the tick before the tell\'s end; a beat ended before a mark locked lays none of it', () => {
    const { f } = late(T.tell + T.open + T.open);
    const o = bag(f);
    const tell = f.ctx.ticks(T.tell + extra(f));
    expect(o.inter!.later[0]!.at).toBe(o.inter!.began + tell - 1);
    ticks(f, tell - 2);
    expect(marksOf(f)).toHaveLength(1);
    tick(f);
    expect(marksOf(f)).toHaveLength(2);
    expect(marksOf(f)[1]!.phase).toBe('tell');
    tick(f);
    expect(marksOf(f)[1]!.phase).toBe('live');

    const ended = late(T.short);
    ended.seams.beatTick = () => ({ openS: T.open, coins: 0, skip: 0, slowTo: null });
    tick(ended.f);
    ended.seams.beatTick = undefined;
    expect(bag(ended.f).inter).toMatchObject({ part: 'stand', later: [] });
    until(ended.f, () => bag(ended.f).phase !== 'beat', 'the stand\'s end');
    expect(marksOf(ended.f).filter((h) => h.class === 'Heavy')).toHaveLength(0);
  });
});

describe.each(CASES)('a hit on the $name told to its signature', (c) => {
  const END: BeatEnd = { openS: T.open, coins: 0, skip: 0, slowTo: null };

  it('in an attack of the kit its answer waits for the attack\'s end: then the role stands open, and goes on', () => {
    const seams: BeatSeams = {};
    const f = fixture(c, seams);
    const drive = run(c, f, () => bag(f).phase === 'tell', 'the first attack');
    const heard: (BeatNow | null)[] = [];
    seams.hit = (_s, _c, _f, _b, _dealt, now) => {
      heard.push(now);
      return heard.length === 1 ? END : null;
    };
    f.role.hit!(f.state, f.ctx, f.fight, f.body, 1);
    expect(heard).toEqual([null]);
    expect(bag(f).phase).toBe('tell');
    expect(bag(f).queued).toEqual(END);
    expect(f.fight.open).toBe(false);
    run(c, f, () => bag(f).phase === 'beat', 'the stand', drive);
    expect(bag(f).inter!.part).toBe('stand');
    expect(bag(f).queued).toBeNull();
    expect(bag(f).played).toEqual({ [c.first]: 1 });
    expect(f.fight.open).toBe(true);
    expect(f.fight.openUntil).toBe(f.state.clock.tick + f.ctx.ticks(T.open));
    ticks(f, f.ctx.ticks(T.open));
    expect(f.fight.open).toBe(false);
    expect(bag(f).phase).not.toBe('beat');
  });

  it('in a rest its answer is played at once: a stand is open from that tick and the loop\'s next place follows it; a beat begins on that tick', () => {
    const seams: BeatSeams = {};
    const f = fixture(c, seams);
    run(c, f, () => bag(f).phase === 'rest', 'a rest');
    const step = bag(f).step;
    seams.hit = () => END;
    f.role.hit!(f.state, f.ctx, f.fight, f.body, 1);
    expect(bag(f)).toMatchObject({ phase: 'beat', attack: '' });
    expect(bag(f).inter).toMatchObject({ part: 'stand', next: 'rest', instead: true });
    expect(f.fight.open).toBe(true);
    seams.hit = undefined;
    ticks(f, f.ctx.ticks(T.open));
    expect(f.fight.open).toBe(false);
    expect(bag(f).phase).not.toBe('beat');
    expect(bag(f).step).toBe(step + 1);

    const g = fixture(c, seams);
    run(c, g, () => bag(g).phase === 'rest', 'a rest');
    seams.hit = (_s, _c, _f, body) => beatOf(body);
    g.role.hit!(g.state, g.ctx, g.fight, g.body, 1);
    expect(bag(g)).toMatchObject({ phase: 'beat', attack: 'B' });
    expect(bag(g).inter).toMatchObject({ part: 'tell', next: 'rest', instead: true });
    expect(marksOf(g)).toHaveLength(1);
  });
});

describe.each(CASES)('the $name\'s every tick', (c) => {
  it('tick is called first thing on every tick the role is moved, a held tick too; begin once, when the role has laid its bag', () => {
    let begun = 0;
    let told = 0;
    const seams: BeatSeams = {
      begin: (_s, _c, fight) => {
        begun += 1;
        expect(fight.own[c.name.toLowerCase()]).toBeDefined();
      },
      tick: () => {
        told += 1;
      },
    };
    const f = fixture(c, seams);
    expect(begun).toBe(1);
    const ran = (() => {
      const from = f.state.clock.tick;
      run(c, f, () => bag(f).phase === 'rest', 'a rest');
      return f.state.clock.tick - from;
    })();
    expect(told).toBe(ran);
    // A Freeze holds its rest (LR67): the signature's clock runs on.
    f.body.stunUntil = f.state.clock.tick + 3;
    const until0 = bag(f).until;
    ticks(f, 2);
    expect(bag(f).until).toBe(until0 + 2);
    expect(told).toBe(ran + 2);
  });
});

// ---------------------------------------------------------------------------------------------------
// The Skylord's own seams

describe('the Skylord\'s own seams', () => {
  const C = CASES[0]!;
  const own = (f: F) => skylordOwn(f.fight);
  const make = (seams: SkylordSeams): F => fixture(C, seams);
  const AT = (f: F): Vec => ({ x: f.fight.ring!.x - 1, y: f.fight.ring!.y + 1 });

  it('a beat\'s ground: it stands on the ground through the beat and takes off when the loop is taken up; a beat without it leaves it in the air', () => {
    const at = (ground: boolean): F => {
      const f = make({ beat: (_s, _c, _f, body, joint) => (joint.next === 'drop' && joint.last !== 'B' ? beatOf(body, { ground }) : null) });
      untilPhase(f, 'beat', 'B');
      return f;
    };
    const f = at(true);
    expect(own(f).air).toBe('ground');
    expect(f.body.targetable).toBe(true);
    expect(own(f).inter!.ground).toBe(true);
    until(f, () => own(f).inter?.part === 'recovery', 'the recovery');
    expect(own(f).air).toBe('ground');
    until(f, () => own(f).phase !== 'beat', 'the beat\'s end');
    expect(own(f).air).toBe('air');
    expect(own(f).phase).toBe('rest');

    const plain = at(false);
    expect(plain.body.targetable).toBe(true);
    expect(own(plain).air).toBe('air');
  });

  it('a beat\'s ground: ended early it stands open on the ground, and takes off when the stand is over', () => {
    const seams: SkylordSeams = { beat: (_s, _c, _f, body, joint) => (joint.next === 'call' && joint.last !== 'B' ? beatOf(body, { ground: true }) : null) };
    const f = make(seams);
    untilPhase(f, 'beat', 'B');
    seams.beatTick = () => ({ openS: T.open, coins: 0, skip: 0, slowTo: null });
    tick(f);
    seams.beatTick = undefined;
    expect(own(f).inter).toMatchObject({ part: 'stand', ground: true });
    expect(own(f).air).toBe('ground');
    until(f, () => own(f).phase !== 'beat', 'the stand\'s end');
    expect(own(f).air).toBe('air');
  });

  it('staggers: in a tell its mark that is not yet live is cleared, it comes to the place at its Run, lands there, stands open for the seconds given, and the land\'s rest follows; it is not asked in a strike, an opening or the stand', () => {
    let armed = false;
    let asked = 0;
    const seams: SkylordSeams = {};
    const f = make(seams);
    seams.staggers = () => {
      asked += 1;
      if (!armed) return null;
      armed = false;
      return { openS: T.open, at: AT(f) };
    };
    untilPhase(f, 'strike', 'drop');
    const inStrike = asked;
    tick(f);
    expect(asked).toBe(inStrike);
    untilPhase(f, 'tell', 'swoop');
    expect(standing(f)).toHaveLength(1);
    armed = true;
    tick(f);
    expect(standing(f)).toHaveLength(0);
    expect(own(f)).toMatchObject({ phase: 'beat', attack: '', air: 'air', hazard: -1 });
    expect(own(f).inter).toMatchObject({ part: 'come', next: 'swoop', instead: true });
    expect(f.body.targetable).toBe(true);
    expect(f.fight.open).toBe(false);
    // The way there, at Run.
    const stride = (f.data.number('speed_run') * f.data.number('knight_ride_speed_L_s')) / f.data.stepHz;
    const from = { ...f.body.pos };
    tick(f);
    expect(far(from, f.body.pos)).toBeCloseTo(Math.min(stride, far(from, AT(f))), 9);
    until(f, () => own(f).inter?.part === 'stand', 'the stand');
    expect(f.body.pos).toEqual(AT(f));
    expect(own(f).air).toBe('ground');
    expect(f.fight.open).toBe(true);
    expect(f.fight.openUntil).toBe(f.state.clock.tick + f.ctx.ticks(T.open));
    const inStand = asked;
    ticks(f, f.ctx.ticks(T.open) - 1);
    expect(asked).toBe(inStand);
    expect(own(f).phase).toBe('beat');
    tick(f);
    expect(f.fight.open).toBe(false);
    expect(own(f).phase).toBe('rest');
    expect(own(f).step).toBe(1);
  });

  it('landed: the block\'s life is the answer\'s (none: no block lies), and its lines are laid as ground, a tell and then live for their time, beside the flight', () => {
    const lines: Ground = { name: 'L', class: 'Hit', tellS: T.tell, lifeS: T.strike, once: true, marks: [{ kind: 'capsule', x0: 0, y0: 0, x1: 1, y1: 0, r: R }] };
    const blocks: number[] = [];
    const f = make({
      landed: (_s, _c, _f, _b, block) => {
        blocks.push(block.id);
        return { lifeS: 0, lines };
      },
    });
    untilPhase(f, 'flight');
    expect(blocks).toEqual([0]);
    expect(own(f).blocks).toEqual([]);
    expect(own(f).fallen).toBe(1);
    const laid = marksOf(f, 'L');
    expect(laid).toHaveLength(1);
    expect(laid[0]).toMatchObject({ phase: 'tell', class: 'Hit', once: true, ownerId: f.body.id, raw: rawOfClass(f, 'Hit') });
    expect(laid[0]!.shape).toEqual(lines.marks[0]);
    const tell = f.ctx.ticks(T.tell + extra(f));
    ticks(f, tell - 1);
    expect(laid[0]!.phase).toBe('tell');
    tick(f);
    expect(laid[0]!.phase).toBe('live');
    ticks(f, f.ctx.ticks(T.strike));
    expect(laid[0]!.phase).toBe('spent');
    expect(own(f).ground).toEqual([]);

    // With a life of its own the block lies that long; with no way out of the lines none is laid.
    const g = make({ landed: () => ({ lifeS: T.open, lines }) });
    g.answer = (marks) => !marks.some((m) => m.kind === 'capsule' && m.r === R);
    untilPhase(g, 'flight');
    expect(own(g).blocks).toHaveLength(1);
    expect(own(g).blocks[0]!.until).toBe(g.state.clock.tick + g.ctx.ticks(T.open));
    expect(marksOf(g, 'L')).toHaveLength(0);
  });

  it('struck: a hit on a body that stands in a fallen block is the block\'s; it breaks when the answer says so, and with seconds the Skylord drops where it hovers, open, and its loop goes on after', () => {
    const heard: { block: number; dealt: number; body: number }[] = [];
    let answer: { breaks: boolean; openS: number | null } | null = { breaks: false, openS: null };
    const f = make({
      struck: (_s, _c, _f, body, block, dealt) => {
        heard.push({ block: block.id, dealt, body: body.id });
        return answer;
      },
    });
    untilPhase(f, 'flight');
    const block = own(f).blocks[0]!;
    const part: Enemy = { ...f.body, id: f.body.id + 1, pos: { x: block.x, y: block.y } };
    f.role.hit!(f.state, f.ctx, f.fight, part, 7);
    expect(heard).toEqual([{ block: block.id, dealt: 7, body: f.body.id }]);
    expect(own(f).blocks).toHaveLength(1);
    expect(own(f).phase).toBe('flight');
    // A body of the fight that stands in no block is no block's.
    f.role.hit!(f.state, f.ctx, f.fight, { ...part, pos: { x: block.x + block.r * 2, y: block.y } }, 7);
    expect(heard).toHaveLength(1);
    answer = { breaks: true, openS: T.open };
    const step = own(f).step;
    f.role.hit!(f.state, f.ctx, f.fight, part, 7);
    expect(own(f).blocks).toEqual([]);
    expect(own(f).phase).toBe('beat');
    expect(own(f).inter).toMatchObject({ part: 'stand' });
    expect(own(f).air).toBe('ground');
    expect(f.fight.open).toBe(true);
    expect(f.fight.openUntil).toBe(f.state.clock.tick + f.ctx.ticks(T.open));
    ticks(f, f.ctx.ticks(T.open));
    expect(f.fight.open).toBe(false);
    expect(own(f).step).toBe(step + 1);
    expect(own(f).attack).toBe('swoop');
  });

  it('landed with a `target`: the role lays a part named BLOCK_PART on the block, a circle of the answer\'s radius a weapon can reach, its bar whole; a hit on it is that block\'s (struck), wherever the part\'s middle is, and the bar is whole again; it goes with no kill when the block breaks, when it crumbles, when it is taken, and when the Skylord dies; with no `target` no part is laid (the lead\'s ruling of Dec 3, 2026, 8:31 PM MT; LA6-ashen-citadel.md l.107)', () => {
    const slabs = (f: RoleFixture) => f.state.enemies.filter((e) => !e.gone && partName(e) === BLOCK_PART);
    const heard: number[] = [];
    let answer: { breaks: boolean; openS: number | null } | null = { breaks: false, openS: null };
    const seams = (target: boolean): SkylordSeams => ({
      landed: (_s, _c, _f, _b, block) => (target ? { target: { radiusL: block.r / 2 } } : null),
      struck: (_s, _c, _f, _body, block) => {
        heard.push(block.id);
        return answer;
      },
    });
    // No target: no part.
    const plain = make(seams(false));
    untilPhase(plain, 'flight');
    expect(own(plain).blocks).toHaveLength(1);
    expect(slabs(plain)).toEqual([]);
    expect(own(plain).blocks[0]!.part).toBeUndefined();

    // A target: one part, on the block, of the answer's radius, a weapon can reach it, its bar whole.
    const f = make(seams(true));
    untilPhase(f, 'flight');
    const block = own(f).blocks[0]!;
    expect(slabs(f)).toHaveLength(1);
    const part = slabs(f)[0]!;
    expect(isPart(f.fight, part)).toBe(true);
    expect(part.form).toBe(PART_FORM);
    expect(part.pos).toEqual({ x: block.x, y: block.y });
    expect(part.radius).toBe(block.r / 2);
    expect(part.hurtRadius).toBe(block.r / 2);
    expect(part.targetable).toBe(true);
    expect(part.contact).toBe(false);
    expect(part.maxHp).toBe(f.body.maxHp);
    expect(part.hp).toBe(part.maxHp);
    expect(block.part).toBe(part.id);
    expect(JSON.parse(JSON.stringify(f.fight.own))).toEqual(f.fight.own);
    // It stands while the block lies, and moves nowhere.
    ticks(f, 2);
    expect(slabs(f).map((e) => e.id)).toEqual([part.id]);
    expect(part.pos).toEqual({ x: block.x, y: block.y });
    // A weapon's hit on it: the block's, by the part itself; the bar is whole again (the count is the signature's).
    part.hp -= 7;
    f.role.hit!(f.state, f.ctx, f.fight, part, 7);
    expect(heard).toEqual([block.id]);
    expect(part.hp).toBe(part.maxHp);
    expect(slabs(f)).toHaveLength(1);
    // It breaks: the part goes with the block, removed as faded, no kill.
    answer = { breaks: true, openS: null };
    f.role.hit!(f.state, f.ctx, f.fight, part, 7);
    expect(own(f).blocks).toEqual([]);
    expect(slabs(f)).toEqual([]);
    expect(f.calls.removed).toEqual([part.id]);
    expect(events(f, 'enemyKilled')).toEqual([]);

    // It crumbles: the part goes on the tick the block does.
    answer = { breaks: false, openS: null };
    const g = make(seams(true));
    untilPhase(g, 'flight');
    const lying = own(g).blocks[0]!;
    const gPart = slabs(g)[0]!;
    until(g, () => !own(g).blocks.some((b) => b.id === lying.id), 'the block crumbles');
    expect(g.state.clock.tick).toBeGreaterThanOrEqual(lying.until);
    expect(g.calls.removed).toContain(gPart.id);
    expect(slabs(g).some((e) => e.id === gPart.id)).toBe(false);
    expect(events(g, 'enemyKilled')).toEqual([]);

    // It is taken (a signature's `before` answers the block's number): the part goes with it.
    const taken: SkylordSeams = { ...seams(true) };
    const k = make(taken);
    taken.before = (_s, _c, fight) => {
      const lies = skylordOwn(fight).blocks[0];
      return lies ? { take: lies.id } : null;
    };
    untilPhase(k, 'flight');
    const kPart = slabs(k)[0]!;
    expect(own(k).blocks).toHaveLength(1);
    untilPhase(k, 'tell', 'swoop');
    expect(own(k).blocks).toEqual([]);
    expect(k.calls.removed).toEqual([kPart.id]);
    expect(slabs(k)).toEqual([]);

    // The Skylord dies: its parts go with it.
    const h = make(seams(true));
    untilPhase(h, 'flight');
    const hPart = slabs(h)[0]!;
    h.role.died!(h.state, h.ctx, h.fight, h.body);
    expect(h.calls.removed).toEqual([hPart.id]);
    expect(slabs(h)).toEqual([]);
  });

  it('before: asked when an attack\'s tell would start; with a place it lands there, open, and then that attack starts with its full tell, asked once; with a block\'s number the block is taken off the floor', () => {
    const asked: string[] = [];
    let mode: 'stand' | 'take' = 'stand';
    const seams: SkylordSeams = {};
    const f = make(seams);
    seams.before = (_s, _c, _f, _b, attack) => {
      asked.push(attack);
      if (attack !== 'swoop') return null;
      return mode === 'stand' ? { openS: T.open, at: AT(f) } : { take: own(f).blocks[0]!.id };
    };
    until(f, () => own(f).phase === 'beat', 'the stand before the Swoop');
    expect(asked).toEqual(['drop', 'swoop']);
    expect(own(f).inter).toMatchObject({ part: 'come', next: 'swoop', instead: false });
    expect(standing(f)).toHaveLength(0);
    until(f, () => own(f).inter?.part === 'stand', 'the landing');
    expect(f.body.pos).toEqual(AT(f));
    expect(own(f).air).toBe('ground');
    expect(f.fight.open).toBe(true);
    ticks(f, f.ctx.ticks(T.open));
    expect(f.fight.open).toBe(false);
    expect(own(f)).toMatchObject({ phase: 'tell', attack: 'swoop' });
    expect(own(f).until - own(f).from).toBe(f.ctx.ticks(f.data.number('skylord.swoop.tell_s') + extra(f)));
    expect(asked).toEqual(['drop', 'swoop']);

    const g = make(seams);
    mode = 'take';
    untilPhase(g, 'flight');
    expect(own(g).blocks).toHaveLength(1);
    untilPhase(g, 'tell', 'swoop');
    expect(own(g).blocks).toEqual([]);
  });

  it('before with a place the ring\'s wall keeps its body from (a mark where the rider stood at the wall): it lands at the nearest place inside the wall, stands open, and the attack starts', () => {
    const seams: SkylordSeams = {};
    const f = make(seams);
    const ring = f.fight.ring!;
    // The rider's body is the smaller: it stands nearer the wall than the Skylord's own body is let.
    const most = ring.r - f.body.radius;
    const at = { x: ring.x + ring.r - f.data.number('rider_body_radius_L'), y: ring.y };
    expect(at.x - ring.x).toBeGreaterThan(most);
    seams.before = (_s, _c, _f, _b, attack) => (attack === 'swoop' ? { openS: T.open, at } : null);
    until(f, () => own(f).phase === 'beat', 'the stand before the Swoop');
    expect(own(f).inter!.to!.x).toBeCloseTo(ring.x + most, 9);
    expect(own(f).inter!.to!.y).toBeCloseTo(ring.y, 9);
    // It lands: before the place was brought inside the wall it rode at it for ever, held by the wall.
    until(f, () => own(f).inter?.part === 'stand', 'the landing');
    expect(far(f.body.pos, { x: ring.x + most, y: ring.y })).toBeCloseTo(0, 9);
    expect(f.fight.open).toBe(true);
    ticks(f, f.ctx.ticks(T.open));
    expect(own(f)).toMatchObject({ phase: 'tell', attack: 'swoop' });
  });

  it('laneOf: the lane of a dive is the answer\'s in place of the line through the rider, for the Swoop and for each dive of the Cross Swoop', () => {
    const asked: string[] = [];
    const lanes: Lane[] = [];
    const seams: SkylordSeams = {};
    const f = roleFixture((frame) => skylord(frame, [{ ...sign('Skylord', seams), land: fightOf('Skylord', true).land }]), 'Skylord', true);
    f.answer = () => true;
    const ring = f.fight.ring!;
    const across: Lane = { x0: ring.x - ring.r, y0: ring.y, x1: ring.x + ring.r, y1: ring.y, length: ring.r * 2 };
    const down: Lane = { x0: ring.x, y0: ring.y - ring.r, x1: ring.x, y1: ring.y + ring.r, length: ring.r * 2 };
    seams.laneOf = (_s, _c, _f, _b, attack, dive) => {
      asked.push(`${attack} ${dive}`);
      const lane = dive === 2 ? down : across;
      lanes.push(lane);
      return lane;
    };
    // The rider stands off both lanes: neither runs through him.
    rideTo(f, { x: ring.x + 1, y: ring.y + 1 });
    untilPhase(f, 'tell', 'swoop');
    expect(asked).toEqual(['swoop 1']);
    expect(own(f).lane).toEqual(across);
    expect(own(f).aim).toBeCloseTo(0, 12);
    // The answer's lane is the card's lane of the hazard, end to end: the box in its mark for the paint, and
    // what is told the STAND-IN inside its two ends (the lead's ruling of the box readers' table, BUILD-36).
    const dive = standing(f)[0]!;
    const half = cardLane(dive).r;
    expect(dive.mark!.shape).toEqual(boxOfLane({ kind: 'capsule', x0: across.x0, y0: across.y0, x1: across.x1, y1: across.y1, r: half }));
    expect(sameCapsule(dive.shape, toldOfLane({ kind: 'capsule', x0: across.x0, y0: across.y0, x1: across.x1, y1: across.y1, r: half }))).toBe(true);
    untilPhase(f, 'tell', 'cross');
    expect(asked.slice(-2)).toEqual(['cross 1', 'cross 2']);
    expect(own(f).lane).toEqual(across);
    expect(own(f).second).toEqual(down);
  });
});

// ---------------------------------------------------------------------------------------------------
// The Warlord's own seams

describe('the Warlord\'s own seams', () => {
  const C = CASES[1]!;
  const own = (f: F) => warlordOwn(f.fight);
  const make = (seams: WarlordSeams): F => fixture(C, seams);

  it('staggers: in the Call to Arms\' tell its marks are cleared and no guard steps in; it stands open, its standard down while the answer says so, and the land\'s rest follows; it is not asked in the stand', () => {
    let armed = false;
    let asked = 0;
    const f = make({
      staggers: () => {
        asked += 1;
        if (!armed) return null;
        armed = false;
        return { openS: T.open, toppled: true };
      },
    });
    untilPhase(f, 'tell', 'call');
    expect(own(f).marks.length).toBeGreaterThan(0);
    armed = true;
    tick(f);
    expect(own(f)).toMatchObject({ phase: 'beat', attack: '', marks: [], toppled: true, staggered: true, planted: true });
    expect(own(f).inter).toMatchObject({ part: 'stand', next: 'call', instead: true });
    expect(f.fight.open).toBe(true);
    expect(f.fight.openUntil).toBe(f.state.clock.tick + f.ctx.ticks(T.open));
    const inStand = asked;
    ticks(f, f.ctx.ticks(T.open) - 1);
    expect(asked).toBe(inStand);
    tick(f);
    expect(f.fight.open).toBe(false);
    expect(own(f)).toMatchObject({ phase: 'rest', toppled: false, staggered: false, step: 0 });
    expect(f.calls.helpers).toHaveLength(0);
    expect(own(f).guards).toEqual([]);
  });

  it('staggers with a place: it runs there before it stands open', () => {
    let armed = false;
    const seams: WarlordSeams = {};
    const f = make(seams);
    const to = { x: f.fight.ring!.x, y: f.fight.ring!.y };
    seams.staggers = () => {
      if (!armed) return null;
      armed = false;
      return { openS: T.open, at: to };
    };
    untilPhase(f, 'rest');
    armed = true;
    tick(f);
    expect(own(f).inter).toMatchObject({ part: 'come', next: 'rest', instead: true });
    expect(own(f).toppled).toBe(false);
    const from = { ...f.body.pos };
    tick(f);
    const stride = (f.data.number('speed_run') * f.data.number('knight_ride_speed_L_s')) / f.data.stepHz;
    expect(far(from, f.body.pos)).toBeCloseTo(Math.min(stride, far(from, to)), 9);
    expect(f.fight.open).toBe(false);
    until(f, () => own(f).inter?.part === 'stand', 'the stand');
    expect(f.body.pos).toEqual(to);
    expect(f.fight.open).toBe(true);
  });

  it('staggers with a place beyond what the ring\'s wall lets its body hold: it runs to the nearest place inside the wall and stands open there', () => {
    let armed = false;
    const seams: WarlordSeams = {};
    const f = make(seams);
    const ring = f.fight.ring!;
    const most = ring.r - f.body.radius;
    const to = { x: ring.x, y: ring.y + ring.r };
    seams.staggers = () => {
      if (!armed) return null;
      armed = false;
      return { openS: T.open, at: to };
    };
    untilPhase(f, 'rest');
    armed = true;
    tick(f);
    expect(own(f).inter).toMatchObject({ part: 'come', next: 'rest', instead: true });
    expect(own(f).inter!.to!.x).toBeCloseTo(ring.x, 9);
    expect(own(f).inter!.to!.y).toBeCloseTo(ring.y + most, 9);
    until(f, () => own(f).inter?.part === 'stand', 'the stand');
    expect(far(f.body.pos, { x: ring.x, y: ring.y + most })).toBeCloseTo(0, 9);
    expect(f.fight.open).toBe(true);
  });

  it('ground that stays is lingering ground: its patches of one laying share one clock, a hit at most once in lingering_ground_every_s (ENEMIES-bosses.md l.158); ground a hit spends carries no such word', () => {
    const laid = (once: boolean) => {
      const f = make({
        called: (_s, _c, _f, _b, marks) => ({ name: 'G', class: 'Graze', tellS: T.tell, lifeS: 4 * T.open, once, marks: marks.map((m) => ({ kind: 'circle', x: m.x, y: m.y, r: R })) }),
      });
      untilPhase(f, 'recovery', 'call');
      return { f, marks: marksOf(f, 'G') };
    };
    const stays = laid(false);
    expect(stays.marks.length).toBeGreaterThan(1);
    // The rider's own reading: one hit a clock's length through the ground's life, whatever he touches.
    const life = stays.marks[0]!.endAt - stays.marks[0]!.liveAt;
    expect(sharedClock(stays.f, stays.marks)).toBe(Math.ceil(life / stays.f.ctx.ticks(stays.f.data.number('lingering_ground_every_s'))));
    const spent = laid(true);
    expect(spent.marks.length).toBeGreaterThan(1);
    expect(spent.marks.every((h) => h.once && h.group === undefined && h.again === undefined)).toBe(true);
  });

  it('called: on the tick the guards step out the signature\'s ground is laid at the entry marks, a tell and then live for its time, beside the loop', () => {
    const given: Vec[][] = [];
    const f = make({
      called: (_s, _c, _f, _b, marks) => {
        given.push(marks.map((m) => ({ ...m })));
        return { name: 'G', class: 'Graze', tellS: T.tell, lifeS: T.open, once: false, marks: marks.map((m) => ({ kind: 'circle', x: m.x, y: m.y, r: R })) };
      },
    });
    untilPhase(f, 'recovery', 'call');
    expect(given).toEqual([own(f).marks]);
    const laid = marksOf(f, 'G');
    expect(laid).toHaveLength(own(f).marks.length);
    expect(laid.map((h) => h.shape)).toEqual(own(f).marks.map((m) => ({ kind: 'circle', x: m.x, y: m.y, r: R })));
    expect(laid.every((h) => h.phase === 'tell' && h.class === 'Graze' && !h.once && h.raw === rawOfClass(f, 'Graze'))).toBe(true);
    const tell = f.ctx.ticks(T.tell + extra(f));
    ticks(f, tell);
    expect(laid.every((h) => h.phase === 'live')).toBe(true);
    ticks(f, f.ctx.ticks(T.open) - 1);
    expect(laid.every((h) => h.phase === 'live')).toBe(true);
    tick(f);
    expect(laid.every((h) => h.phase === 'spent')).toBe(true);
    expect(own(f).ground).toEqual([]);
  });

  it('clapper, rung: from its first tick after the walk in the land\'s placed target is a part of the Warlord at its place, a target while the answer says so; a hit on it is told once and its bar is full again; with no answer it leaves the field', () => {
    const spec: { at: Vec; radiusL: number; takes: boolean } = { at: { x: 0, y: 0 }, radiusL: R, takes: true };
    let hangs = true;
    let counts = true;
    let rung = 0;
    const f = make({
      clapper: () => (hangs ? spec : null),
      rung: () => {
        rung += 1;
        return counts;
      },
    });
    spec.at = { x: f.fight.ring!.x + R, y: f.fight.ring!.y - R };
    const parts = () => f.state.enemies.filter((e) => partName(e) === CLAPPER && !e.gone);
    // None before its first tick after the walk in.
    expect(own(f).phase).toBe('start');
    expect(parts()).toEqual([]);
    tick(f);
    expect(own(f).phase).not.toBe('start');
    expect(parts()).toHaveLength(1);
    const part = parts()[0]!;
    expect(own(f).clapper).toBe(part.id);
    expect(part).toMatchObject({ owner: 'boss', form: PART_FORM, body: f.body.body, pos: spec.at, radius: R, hurtRadius: R, targetable: true, contact: false });
    expect(part.hp).toBe(f.body.maxHp);
    expect(part.maxHp).toBe(f.body.maxHp);
    expect(isPart(f.fight, part)).toBe(true);
    // A hit the role reads off its health on the next tick: told once, the bar full again.
    part.hp -= 1;
    tick(f);
    expect(rung).toBe(1);
    expect(part.hp).toBe(part.maxHp);
    expect(part.targetable).toBe(true);
    tick(f);
    expect(rung).toBe(1);
    // A hit the frame hands over on its own tick: told at once, and it is no target for the rest of the tick.
    part.hp -= 1;
    f.role.hit!(f.state, f.ctx, f.fight, part, 1);
    expect(rung).toBe(2);
    expect(part.hp).toBe(part.maxHp);
    expect(part.targetable).toBe(false);
    tick(f);
    expect(rung).toBe(2);
    expect(part.targetable).toBe(true);
    // A hit that does not count leaves it a target.
    counts = false;
    part.hp -= 1;
    f.role.hit!(f.state, f.ctx, f.fight, part, 1);
    expect(rung).toBe(3);
    expect(part.targetable).toBe(true);
    // It moves with the answer, and is no target while the answer says so.
    spec.at = { x: f.fight.ring!.x - R, y: f.fight.ring!.y + R };
    spec.takes = false;
    tick(f);
    expect(part.pos).toEqual(spec.at);
    expect(part.targetable).toBe(false);
    expect(JSON.parse(JSON.stringify(own(f)))).toEqual(own(f));
    // With no answer it leaves the field, with no kill.
    hangs = false;
    tick(f);
    expect(part.gone).toBe(true);
    expect(f.calls.removed).toContain(part.id);
    expect(own(f).clapper).toBe(-1);
    expect(events(f, 'enemyKilled')).toEqual([]);
    expect(rung).toBe(3);
  });

  it('clapper: it goes with the Warlord when it dies, with no kill and no reward', () => {
    const f = make({ clapper: (_s, _c, fight) => ({ at: { x: fight.ring!.x, y: fight.ring!.y }, radiusL: R, takes: true }) });
    until(f, () => own(f).clapper >= 0, 'the clapper');
    const id = own(f).clapper;
    f.role.died!(f.state, f.ctx, f.fight, f.body);
    expect(f.calls.removed).toContain(id);
    expect(own(f).clapper).toBe(-1);
    expect(f.calls.xp).toEqual([]);
    expect(f.calls.chests).toEqual([]);
  });

  it('riders: the places of the cap the land keeps are taken off the guards\' cap: a Call to Arms brings no more guards than the rest, and is skipped when the rest is full', () => {
    let riders = 0;
    const f = make({ riders: () => riders });
    const cap = (f.kit as unknown as { helperCap: number }).helperCap;
    riders = cap - 1;
    until(f, () => own(f).guards.length > 0, 'the first guards');
    expect(own(f).guards).toHaveLength(1);
    // The one place left is full: the next Call to Arms is skipped (l.489).
    const calls = f.calls.helpers.length;
    until(f, () => own(f).loop === 2, 'two loops');
    expect(own(f).guards).toHaveLength(1);
    expect(f.calls.helpers).toHaveLength(calls);
    expect(f.state.hazards.every((h) => h.attack !== 'call')).toBe(true);
  });

  it('marksOf: at the lock of a Call to Arms the land\'s entry marks stand in the place of the kit\'s, one beyond the wall brought to it and one too near the rider left out; its trails stand in the bag while they run, the call\'s tell lasts no less than they do, and the guards step out at the land\'s marks', () => {
    const asked: Vec[][] = [];
    const seams: WarlordSeams = {};
    const f = make(seams);
    const ring = f.fight.ring!;
    const clear = (f.kit as unknown as { call: { clearL: number } }).call.clearL;
    // The trails run longer than the call's own tell: a stand-in of the test.
    const trailS = kitCardNumber('W1', 'Tell', 'time_s') + extra(f) + T.tell;
    const land = (): Vec[] => {
      const rider = f.state.rider.pos;
      const side = rider.x <= ring.x ? 1 : -1;
      return [
        { x: ring.x + (side * ring.r) / 2, y: ring.y },
        { x: ring.x + side * 2 * ring.r, y: ring.y },
        { x: rider.x + clear / 2, y: rider.y },
      ];
    };
    seams.marksOf = (_s, _c, fight) => {
      asked.push(warlordOwn(fight).marks.map((m) => ({ ...m })));
      return { marks: land(), neutral: [NEUTRAL], trailS };
    };
    untilPhase(f, 'tell', 'call');
    const o = own(f);
    // It is asked once, after the kit's own marks are laid.
    expect(asked).toHaveLength(1);
    expect(asked[0]!.length).toBeGreaterThan(0);
    const [inside, beyond] = land();
    expect(o.marks).toHaveLength(2);
    expect(o.marks[0]).toEqual(inside);
    expect(far(o.marks[1]!, ring)).toBeCloseTo(ring.r, 9);
    expect(o.marks[1]!.y).toBeCloseTo(beyond!.y, 9);
    expect(o.marks.every((m) => far(m, f.state.rider.pos) >= clear)).toBe(true);
    const began = f.state.clock.tick;
    expect(o.trails).toEqual({ shapes: [NEUTRAL], from: began, until: began + f.ctx.ticks(trailS) });
    expect(o.until - o.from).toBe(f.ctx.ticks(trailS));
    expect(standing(f)).toHaveLength(0);
    expect(JSON.parse(JSON.stringify(o))).toEqual(o);
    const marks = o.marks.map((m) => ({ ...m }));
    ticks(f, f.ctx.ticks(trailS) - 1);
    expect(o.phase).toBe('tell');
    expect(o.trails).not.toBeNull();
    expect(f.calls.helpers).toHaveLength(0);
    tick(f);
    expect(o.phase).toBe('recovery');
    expect(o.trails).toBeNull();
    expect(f.calls.helpers.length).toBeGreaterThan(0);
    expect(f.calls.helpers.every((h) => marks.some((m) => m.x === h.mark.x && m.y === h.mark.y))).toBe(true);
  });

  it('marksOf: trails shorter than the call\'s tell end before it, and the tell keeps its own time; a stagger in the tell clears them', () => {
    let armed = false;
    const f = make({
      marksOf: (_s, _c, fight) => ({ marks: warlordOwn(fight).marks.map((m) => ({ ...m })), neutral: [NEUTRAL], trailS: T.short }),
      staggers: () => (armed ? { openS: T.open } : null),
    });
    untilPhase(f, 'tell', 'call');
    const o = own(f);
    expect(o.until - o.from).toBe(f.ctx.ticks(kitCardNumber('W1', 'Tell', 'time_s') + extra(f)));
    expect(o.trails).not.toBeNull();
    armed = true;
    tick(f);
    armed = false;
    expect(o.trails).toBeNull();
    expect(o.marks).toEqual([]);

    const plain = make({ marksOf: (_s, _c, fight) => ({ marks: warlordOwn(fight).marks.map((m) => ({ ...m })), neutral: [NEUTRAL], trailS: T.short }) });
    untilPhase(plain, 'tell', 'call');
    ticks(plain, plain.ctx.ticks(T.short));
    expect(own(plain).phase).toBe('tell');
    expect(own(plain).trails).toBeNull();
  });

  it('staggers, what it takes from the guards: the glow of the guards named falls while the stand lasts, the guards named begin no attack for the seconds given, and only the Warlord\'s own guards are kept', () => {
    let armed = false;
    let ids: number[] = [];
    const f = make({ staggers: () => (armed ? { openS: T.open, noGlow: [...ids, -7], hold: { ids: [...ids, -7], s: T.short } } : null) });
    until(f, () => own(f).guards.length > 1, 'the first guards');
    untilPhase(f, 'rest');
    const o = own(f);
    ids = o.guards.map((g) => g.id).slice(0, 1);
    // Two guards by the planted banner: the one the stagger names, and another.
    const [named, other] = o.guards.map((g) => f.state.enemies.find((e) => e.id === g.id)!);
    const share = 1 - f.data.number('warlord.banner_guard_share');
    const byBanner = () => {
      named!.pos = { x: o.banner.x, y: o.banner.y };
      other!.pos = { x: o.banner.x, y: o.banner.y };
    };
    byBanner();
    armed = true;
    tick(f);
    armed = false;
    const at = f.state.clock.tick;
    expect(o.inter).toMatchObject({ part: 'stand' });
    expect(o.noGlow).toEqual(ids);
    expect(o.paused).toEqual(ids.map((id) => ({ id, until: at + f.ctx.ticks(T.short) })));
    expect(o.noHaste).toBe(false);
    expect(JSON.parse(JSON.stringify(o))).toEqual(o);
    // On the bodies (CONTRACT 3): the named guard takes a hit whole and begins no attack before its pause ends.
    expect(named!.takenMult).toBeUndefined();
    expect(other!.takenMult).toBe(share);
    expect(named!.holdAttackUntil).toBe(at + f.ctx.ticks(T.short));
    // A guard the stagger does not name carries no hold of the pause. Since the turns of the guards
    // (ENEMIES-bosses.md l.485 "Only one guard attack is allowed at a time"; `turnOf` of warlord.ts) what
    // it may carry is the turn's alone, the tick after its next step and no further: of the guards not
    // named one is free, and the paused guard takes no turn.
    const rest = () => o.guards.filter((g) => g.id !== named!.id).map((g) => f.state.enemies.find((e) => e.id === g.id)!);
    expect(other!.holdAttackUntil === undefined || other!.holdAttackUntil === at + 2).toBe(true);
    expect(rest().filter((e) => e.holdAttackUntil === undefined)).toHaveLength(1);
    expect(rest().filter((e) => e.holdAttackUntil !== undefined && e.holdAttackUntil !== at + 2)).toEqual([]);
    ticks(f, f.ctx.ticks(T.short) - 1);
    expect(o.paused).toHaveLength(1);
    tick(f);
    expect(o.paused).toEqual([]);
    // The pause's hold is off the named guard: it carries none, or the turn's while it waits its turn, and
    // of all the guards one is free.
    const ended = f.state.clock.tick;
    const all = () => o.guards.map((g) => f.state.enemies.find((e) => e.id === g.id)!);
    expect(named!.holdAttackUntil === undefined || named!.holdAttackUntil === ended + 2).toBe(true);
    expect(all().filter((e) => e.holdAttackUntil === undefined)).toHaveLength(1);
    expect(all().filter((e) => e.holdAttackUntil !== undefined && e.holdAttackUntil !== ended + 2)).toEqual([]);
    expect(o.noGlow).toEqual(ids);
    until(f, () => o.phase !== 'beat', 'the stand\'s end');
    expect(o.noGlow).toEqual([]);
    byBanner();
    tick(f);
    if (o.planted) expect(named!.takenMult).toBe(share);
  });

  it('staggers with noHaste: the gust of the Rallying Roar that follows blows and hastes no guard; the Roar after it hastes them again', () => {
    let armed = false;
    const f = make({ staggers: () => (armed ? { openS: T.short, noHaste: true } : null) });
    until(f, () => own(f).guards.length > 0, 'the first guards');
    const o = own(f);
    // The joint before the Roar: the rest that follows the Call to Arms.
    untilPhase(f, 'rest');
    armed = true;
    tick(f);
    armed = false;
    expect(o.noHaste).toBe(true);
    untilPhase(f, 'strike', 'roar');
    until(f, () => o.phase !== 'strike', 'the gust\'s end');
    expect(o.hasted).toEqual([]);
    expect(o.noHaste).toBe(false);
    untilPhase(f, 'strike', 'roar');
    until(f, () => o.phase !== 'strike', 'the next gust\'s end');
    expect(o.hasted.length).toBeGreaterThan(0);
  });

  it('staggers with noHaste: where the attack that follows is not the Roar, its tell takes the word back, and the next Roar hastes the guards', () => {
    let armed = false;
    const f = make({ staggers: () => (armed ? { openS: T.short, noHaste: true } : null) });
    until(f, () => own(f).guards.length > 0, 'the first guards');
    const o = own(f);
    // The Roar's recovery: what follows it is the loop's next attack, not the Roar.
    untilPhase(f, 'recovery', 'roar');
    armed = true;
    tick(f);
    armed = false;
    expect(o.noHaste).toBe(true);
    until(f, () => o.phase === 'tell', 'the attack that follows');
    expect(o.attack).not.toBe('roar');
    expect(o.noHaste).toBe(false);
    untilPhase(f, 'strike', 'roar');
    until(f, () => o.phase !== 'strike', 'the next gust\'s end');
    expect(o.hasted.length).toBeGreaterThan(0);
  });

  // OWED O297 (the contract's Enemy.pausedUntil, src/sim/contract/types.ts: "WRITTEN by its boss alone, in
  // boss.move, once, with the tick the pause ends ... and taken off (deleted) or left to pass"). What was a
  // todo here ("a paused guard stands still", LA4-scorched-wastes.md l.158) is held in two halves: the word
  // the role writes, here; that the body the word is written on stands still in the real loop, in
  // tests/sim/boss/warlord-sent-ride.test.ts.
  it('staggers, what it takes from the guards: a paused guard carries the tick its pause ends (Enemy.pausedUntil) from the stagger\'s tick to that tick, no other guard and no helper of another\'s carries it, and it is taken off, never nulled, on the tick the pause ends (LA4-scorched-wastes.md l.158; OWED O297)', () => {
    let armed = false;
    let ids: number[] = [];
    const f = make({ staggers: () => (armed ? { openS: T.open, hold: { ids, s: T.short } } : null) });
    until(f, () => own(f).guards.length > 1, 'the first guards');
    untilPhase(f, 'rest');
    const o = own(f);
    const [named, other] = o.guards.map((g) => f.state.enemies.find((e) => e.id === g.id)!);
    // A helper that is none of the Warlord's guards, with a pause another hand wrote: the role leaves it be.
    const stranger = f.ctx.modules.enemies.spawn(f.state, f.ctx, { body: named!.body, form: 'helper', pos: { ...named!.pos }, hpMult: 1, hp: null, slot: -1 })!;
    const theirs = f.state.clock.tick + f.ctx.ticks(T.open + T.open);
    stranger.pausedUntil = theirs;
    for (const e of [named!, other!]) expect('pausedUntil' in e).toBe(false);
    ids = [named!.id];
    armed = true;
    tick(f);
    armed = false;
    const at = f.state.clock.tick;
    const ends = at + f.ctx.ticks(T.short);
    expect(o.paused).toEqual([{ id: named!.id, until: ends }]);
    for (let t = at; t < ends; t++) {
      expect(f.state.clock.tick).toBe(t);
      expect(named!.pausedUntil).toBe(ends);
      expect(pausedAt(named!, t)).toBe(true);
      expect('pausedUntil' in other!).toBe(false);
      expect(stranger.pausedUntil).toBe(theirs);
      expect(sentStrays(f.state.enemies)).toEqual([]);
      tick(f);
    }
    // The tick the pause ends: the bag forgets it and the key is gone from the body, not null on it.
    expect(f.state.clock.tick).toBe(ends);
    expect(o.paused).toEqual([]);
    expect('pausedUntil' in named!).toBe(false);
    expect(stranger.pausedUntil).toBe(theirs);
    // Neither word of a sending was written for a pause.
    for (const e of [named!, other!]) expect(['goTo' in e, 'harmlessUntil' in e]).toEqual([false, false]);
  });

  it('staggers, what it takes from the guards: a Rise again and the Warlord\'s death each take the pause off its guard at once (Enemy.pausedUntil; OWED O297)', () => {
    for (const how of ['a Rise again', 'the death'] as const) {
      let armed = false;
      let ids: number[] = [];
      const f = make({ staggers: () => (armed ? { openS: T.open, hold: { ids, s: T.open } } : null) });
      until(f, () => own(f).guards.length > 1, 'the first guards');
      untilPhase(f, 'rest');
      const named = f.state.enemies.find((e) => e.id === own(f).guards[0]!.id)!;
      ids = [named.id];
      armed = true;
      tick(f);
      armed = false;
      expect(pausedAt(named, f.state.clock.tick), how).toBe(true);
      if (how === 'the death') f.role.died!(f.state, f.ctx, f.fight, f.body);
      else f.role.rest(f.state, f.ctx, f.fight, f.body, T.open);
      expect('pausedUntil' in named, how).toBe(false);
    }
  });

  it('a beat\'s guardsTo: from the beat\'s first tick the place stands in the bag and the guards\' hold runs tick for tick, through a beat that follows at the same joint, and both end the tick it leaves its beats', () => {
    const to = { x: 1, y: 2 };
    const f = make({
      beat(_state, _ctx, _fight, body, joint) {
        if (joint.next !== 'rest' || joint.loop > 0 || joint.last === 'B2') return null;
        if (joint.last === 'B') return beatOf(body, { name: 'B2', marks: [], instead: false });
        return beatOf(body, { marks: [], instead: false, guardsTo: to });
      },
    });
    expect(own(f).guardsTo).toBeNull();
    untilPhase(f, 'beat', 'B');
    expect(own(f).guards.length).toBeGreaterThan(0);
    expect(own(f).inter!.guardsTo).toEqual(to);
    until(f, () => {
      if (own(f).phase !== 'beat') return true;
      expect(own(f).guardsTo).toEqual(to);
      // Held at the guards' next step, which is the enemies' of the tick after: `tick < holdAttackUntil` is
      // asked there (src/sim/loop/sim.ts: enemies.move runs before boss.move). Before O297 the hold named the
      // tick after and no further, and held nothing at that step.
      expect(own(f).guardsHeldUntil).toBeGreaterThan(f.state.clock.tick + 1);
      return false;
    }, 'the beats\' end');
    expect(own(f).played['B2']).toBe(1);
    expect(own(f).phase).toBe('rest');
    expect(own(f).guardsTo).toBeNull();
    // The hold ended with the last tick of the beats: the guards' next step is free.
    expect(own(f).guardsHeldUntil).toBeLessThanOrEqual(f.state.clock.tick + 1);
    expect(JSON.parse(JSON.stringify(own(f)))).toEqual(own(f));
  });

  it('a beat\'s guardsTo: a Rise again in the beat ends the walk', () => {
    const f = make({
      beat: (_s, _c, _f, body, joint) => (joint.next === 'rest' && joint.last !== 'B' ? beatOf(body, { marks: [], instead: false, guardsTo: { x: 1, y: 2 } }) : null),
    });
    untilPhase(f, 'beat', 'B');
    expect(own(f).guardsTo).not.toBeNull();
    f.role.rest(f.state, f.ctx, f.fight, f.body, T.open);
    expect(own(f).guardsTo).toBeNull();
  });

  // OWED O297 (the contract's Enemy.goTo and Enemy.harmlessUntil, src/sim/contract/types.ts: goTo "WRITTEN by
  // its boss alone ..., on every tick the sending stands, and taken off (deleted, never null) on the tick it
  // ends"; harmlessUntil "a tick ahead for as long as the body is to be harmless"). What was a todo here ("the
  // living guards walk to the place, their touch deals nothing and they begin no attack", LA3-blighted-mire.md
  // l.141) is held in two halves: the words the role writes, here; that the bodies they are written on walk
  // to the place and begin no attack in the real loop, in tests/sim/boss/warlord-sent-ride.test.ts.
  it('a beat\'s guardsTo: on every tick the sending stands each living guard carries the place, a pair of its own (Enemy.goTo), and a touch that deals nothing on that tick (Enemy.harmlessUntil, a tick ahead), and is held from a new attack at its next step; the tick the Warlord leaves its beats both words are taken off, never nulled, and its next step is free (LA3-blighted-mire.md l.141; OWED O297)', () => {
    const to = { x: 1, y: 2 };
    const f = make({
      beat(_state, _ctx, _fight, body, joint) {
        if (joint.next !== 'rest' || joint.loop > 0 || joint.last === 'B2') return null;
        if (joint.last === 'B') return beatOf(body, { name: 'B2', marks: [], instead: false });
        return beatOf(body, { marks: [], instead: false, guardsTo: to });
      },
    });
    const guards = () => own(f).guards.map((g) => f.state.enemies.find((e) => e.id === g.id && !e.gone)!);
    const said = (e: Enemy) => [ 'goTo' in e, 'harmlessUntil' in e, 'pausedUntil' in e ];
    // Before the beat no guard carries a word of a sending.
    until(f, () => {
      if (own(f).phase === 'beat' && own(f).attack === 'B') return true;
      for (const e of guards()) expect(said(e)).toEqual([false, false, false]);
      return false;
    }, 'the beat');
    expect(guards().length).toBeGreaterThan(1);
    let stood = 0;
    until(f, () => {
      if (own(f).phase !== 'beat') return true;
      const now = f.state.clock.tick;
      for (const e of guards()) {
        expect(sentTo(e)).toEqual(to);
        expect(e.harmlessUntil).toBe(now + 1);
        expect(harmlessAt(e, now)).toBe(true);
        // Its next step is the enemies' of the tick after: `tick < holdAttackUntil` is asked there.
        expect(e.holdAttackUntil).toBeGreaterThan(now + 1);
        expect('pausedUntil' in e).toBe(false);
      }
      // A pair of its own: no guard is handed the bag's pair or another guard's.
      const pairs = guards().map((e) => e.goTo);
      expect(new Set([...pairs, own(f).guardsTo]).size).toBe(pairs.length + 1);
      expect(sentStrays(f.state.enemies)).toEqual([]);
      stood += 1;
      return false;
    }, 'the beats\' end');
    expect(stood).toBeGreaterThan(1);
    expect(own(f).played['B2']).toBe(1);
    const left = f.state.clock.tick;
    for (const e of guards()) expect(said(e)).toEqual([false, false, false]);
    // The hold of the walk is off: at the guards' next step one guard is free, and each other is held by
    // the turn alone, to the tick after that step and no further (ENEMIES-bosses.md l.485 "Only one guard
    // attack is allowed at a time"; `turnOf` of warlord.ts).
    expect(guards().filter((e) => e.holdAttackUntil === undefined || !(left + 1 < e.holdAttackUntil))).toHaveLength(1);
    expect(guards().filter((e) => e.holdAttackUntil !== undefined && left + 1 < e.holdAttackUntil && e.holdAttackUntil !== left + 2)).toEqual([]);
  });

  it('a beat\'s guardsTo: a Rise again in the beat and the Warlord\'s death in it each take the place and the harmless touch off its guards at once (Enemy.goTo, Enemy.harmlessUntil; OWED O297)', () => {
    for (const how of ['a Rise again', 'the death'] as const) {
      const f = make({
        beat: (_s, _c, _f, body, joint) => (joint.next === 'rest' && joint.last !== 'B' ? beatOf(body, { marks: [], instead: false, guardsTo: { x: 1, y: 2 } }) : null),
      });
      untilPhase(f, 'beat', 'B');
      const guards = own(f).guards.map((g) => f.state.enemies.find((e) => e.id === g.id && !e.gone)!);
      expect(guards.length, how).toBeGreaterThan(0);
      for (const e of guards) expect([sentTo(e), harmlessAt(e, f.state.clock.tick)], how).toEqual([{ x: 1, y: 2 }, true]);
      if (how === 'the death') f.role.died!(f.state, f.ctx, f.fight, f.body);
      else f.role.rest(f.state, f.ctx, f.fight, f.body, T.open);
      for (const e of guards) expect(['goTo' in e, 'harmlessUntil' in e], how).toEqual([false, false]);
    }
  });

  // Reworded with the guards' keep of the Warlord's own tells (ENEMIES-bosses.md l.485; the lead's rulings
  // of Dec 7, 2026, 3:08 AM and 3:11 AM MT): what stood here ("writes none of the three words ... through two
  // whole loops") holds on every tick outside a tell of its own as it did, and in a tell no body but a guard
  // of its own carries a word. No check is taken away: the tells' own words are held in
  // tests/sim/boss/warlord.test.ts and tests/sim/boss/warlord-guards-keep.test.ts.
  it('a Warlord that sends no guard in a beat and pauses none writes no word outside its own tells: through two whole loops no body of the ring carries Enemy.goTo or Enemy.harmlessUntil on a tick that is no tell of its own, none carries Enemy.pausedUntil ever, and in its tells its own living guards alone carry the two words of the keep (OWED O297; ENEMIES-bosses.md l.485)', () => {
    const f = make({});
    let guarded = 0;
    let keeps = 0;
    until(f, () => {
      if (own(f).loop > 1) return true;
      const tell = own(f).phase === 'tell';
      const mine = new Set(own(f).guards.map((g) => g.id));
      for (const e of f.state.enemies) {
        const kept = tell && mine.has(e.id) && !e.gone;
        expect(['goTo' in e, 'harmlessUntil' in e, 'pausedUntil' in e]).toEqual([kept, kept, false]);
        if (kept) keeps += 1;
      }
      if (own(f).guards.length > 0) guarded += 1;
      return false;
    }, 'the third loop');
    expect(guarded).toBeGreaterThan(0);
    expect(keeps).toBeGreaterThan(0);
  });
});

// ---------------------------------------------------------------------------------------------------
// The Runner's own seams

describe('the Runner\'s own seams', () => {
  const C = CASES[2]!;
  const own = (f: F) => runnerOwn(f.fight);
  const make = (seams: RunnerSeams): F => fixture(C, seams);
  const caltropTell = (f: F) => f.ctx.ticks(kitCardNumber('R1', 'Tell', 'time_s') + extra(f));

  it('spill: the Caltrop Spill\'s rings are neutral: no hazard and no way-out check; from the tell\'s end they stand in the bag for the seconds given', () => {
    const given: { rings: { x: number; y: number; r: number }[]; tellS: number }[] = [];
    const f = make({
      spill: (_s, _c, _f, _b, rings, tellS) => {
        given.push({ rings: rings.map((r) => ({ ...r })), tellS });
        return { neutral: true, solidS: T.open };
      },
    });
    run(C, f, () => own(f).attack === 'caltrop', 'the Caltrop Spill');
    expect(given).toHaveLength(1);
    expect(given[0]!.tellS).toBe(kitCardNumber('R1', 'Tell', 'time_s') + extra(f));
    expect(given[0]!.rings.length).toBeGreaterThan(0);
    expect(given[0]!.rings.every((r) => r.r === kitCardNumber('R1', 'Tell', 'radius_L'))).toBe(true);
    expect(standing(f)).toHaveLength(0);
    expect(f.calls.wayOut).toHaveLength(0);
    const from = f.state.clock.tick + caltropTell(f);
    expect(own(f).solids).toEqual(given[0]!.rings.map((r) => ({ ...r, from, until: from + f.ctx.ticks(T.open) })));
    until(f, () => f.state.clock.tick === from + f.ctx.ticks(T.open) - 1, 'the solids\' last tick');
    expect(own(f).solids).toHaveLength(given[0]!.rings.length);
    expect(own(f).patches).toEqual([]);
    tick(f);
    expect(own(f).solids).toEqual([]);
  });

  it('patchLifeS and cooled: the patches lie for the land\'s seconds, and where each lay its time the signature\'s coins are spilt at its middle, counted in the fight\'s gold', () => {
    const cooledAt: Vec[] = [];
    const f = make({
      patchLifeS: () => T.open,
      cooled: (_s, _c, _f, _b, at) => {
        cooledAt.push({ ...at });
        return { coins: 1 };
      },
    });
    run(C, f, () => own(f).attack === 'caltrop', 'the Caltrop Spill');
    const rings = standing(f);
    expect(rings.length).toBeGreaterThan(0);
    const liveAt = f.state.clock.tick + caltropTell(f);
    expect(rings.every((h) => h.liveAt === liveAt && h.endAt === liveAt + f.ctx.ticks(T.open))).toBe(true);
    const middles = rings.map((h) => (h.shape.kind === 'circle' ? { x: h.shape.x, y: h.shape.y } : { x: 0, y: 0 }));
    until(f, () => f.state.clock.tick === liveAt + f.ctx.ticks(T.open) - 1, 'the patches\' last tick');
    expect(cooledAt).toEqual([]);
    const placed = f.calls.placed.length;
    const spilt = own(f).spilt;
    tick(f);
    expect(cooledAt).toEqual(middles);
    expect(f.calls.placed.slice(placed)).toEqual(middles.map((pos) => ({ kind: 'coin', pos, gold: f.data.number('coin'), line: 'coin' })));
    expect(own(f).spilt).toBe(spilt + middles.length * f.data.number('coin'));
    expect(own(f).patches).toEqual([]);
  });

  it('holds: asked when a rest ends; while it says so the Runner stays in its rest, fleeing, a tick at a time', () => {
    let hold = 3;
    let asked = 0;
    const f = make({
      holds: () => {
        asked += 1;
        hold -= 1;
        return hold >= 0;
      },
    });
    const drive = run(C, f, () => own(f).phase === 'rest', 'a rest');
    const step = own(f).step;
    const ends = own(f).until;
    run(C, f, () => f.state.clock.tick === ends - 1, 'the rest\'s last tick', drive);
    expect(asked).toBe(0);
    for (let k = 1; k <= 3; k++) {
      const from = { ...f.body.pos };
      tick(f);
      expect(asked).toBe(k);
      expect(own(f)).toMatchObject({ phase: 'rest', step });
      expect(far(from, f.body.pos)).toBeGreaterThan(0);
    }
    tick(f);
    expect(asked).toBe(4);
    expect(own(f).step).toBe(step + 1);
    expect(own(f).phase).not.toBe('rest');
  });

  it('pace and tips: its stride is the signature\'s pace in place of its Run; while it tips it rides on, open, and the opening closes when it tips no more', () => {
    let pace: number | null = null;
    let tips = false;
    const f = make({ pace: () => pace, tips: () => tips });
    // In its rest it flees: no card begins for these ticks.
    run(C, f, () => own(f).phase === 'rest', 'a rest');
    const ring = f.fight.ring!;
    f.body.pos = { x: ring.x, y: ring.y };
    const run0 = (f.data.number('speed_run') * f.data.number('knight_ride_speed_L_s')) / f.data.stepHz;
    let from = { ...f.body.pos };
    tick(f);
    expect(far(from, f.body.pos)).toBeGreaterThanOrEqual(run0 - NEAR);
    expect(f.fight.open).toBe(false);
    pace = (run0 * f.data.stepHz) / 4;
    tips = true;
    from = { ...f.body.pos };
    tick(f);
    expect(far(from, f.body.pos)).toBeCloseTo(run0 / 4, 9);
    expect(f.fight.open).toBe(true);
    expect(own(f).tipped).toBe(true);
    expect(own(f).phase).toBe('rest');
    tick(f);
    expect(f.fight.open).toBe(true);
    tips = false;
    tick(f);
    expect(f.fight.open).toBe(false);
    expect(own(f).tipped).toBe(false);
    expect(events(f, 'bossOpen').map((e) => (e as { open: boolean }).open)).toEqual([true, false]);
  });

  it('a beat\'s helpers are the Runner\'s one call: its own at runner.helpers_at_s comes no more', () => {
    let played = false;
    const f = make({
      beat: (_s, _c, _f, body, joint) => {
        if (played || joint.next !== 'caltrop') return null;
        played = true;
        return beatOf(body, { marks: [], helpers: { behaviour: 'Pack Flanker', count: 1 } });
      },
    });
    const drive = run(C, f, () => own(f).phase === 'beat', 'the beat');
    expect(own(f).helped).toBe(false);
    until(f, () => own(f).inter?.part === 'recovery', 'the strike\'s end');
    expect(own(f).helped).toBe(true);
    const called = f.calls.helpers.length;
    expect(called).toBeGreaterThan(0);
    run(C, f, () => own(f).lived > f.ctx.ticks(f.data.number('runner.helpers_at_s')) + 1 || own(f).leaving, 'the time of its own call', drive);
    expect(own(f).lived).toBeGreaterThan(f.ctx.ticks(f.data.number('runner.helpers_at_s')));
    expect(f.calls.helpers).toHaveLength(called);
  });

  it('tips: while it tips it begins no attack of its loop, the rider at its heels; the attack begins when it tips no more', () => {
    // With no tipping the Caltrop Spill is told after so many ticks of the chase.
    const g = make({});
    const plain = run(C, g, () => own(g).phase === 'tell', 'the plain Runner\'s first tell') && g.state.clock.tick;
    let tips = true;
    const f = make({ tips: () => tips });
    const drive = driver(C, f);
    // Twice as long, tipping: it flees on, open, and tells nothing.
    for (let i = 0; i < 2 * plain; i++) {
      drive();
      tick(f);
      expect(own(f).phase).toBe('run');
      expect(own(f).step).toBe(0);
    }
    expect(f.fight.open).toBe(true);
    expect(standing(f)).toEqual([]);
    tips = false;
    run(C, f, () => own(f).phase === 'tell', 'the tell after the tipping', drive);
    expect(own(f).attack).toBe('caltrop');
    expect(f.fight.open).toBe(false);
  });

  it('a beat\'s end spills its coins through the capped spill, and the pace it sets holds to the fight\'s end', () => {
    const seams: RunnerSeams = {
      beat: (_s, _c, _f, body, joint) => (joint.next === 'caltrop' && joint.last !== 'B' ? beatOf(body) : null),
      beatTick: () => ({ openS: T.short, coins: 2, skip: 0, slowTo: 1 }),
    };
    const f = make(seams);
    const placed = f.calls.placed.length;
    run(C, f, () => own(f).inter?.part === 'stand', 'the beat\'s end');
    expect(f.calls.placed.slice(placed).map((p) => (p as { line: string }).line)).toEqual(['coin', 'coin']);
    expect(own(f).spilt).toBe(2 * f.data.number('coin'));
    expect(own(f).pace).toBe(1);
    seams.beat = undefined;
    seams.beatTick = undefined;
    rideTo(f, { x: f.fight.ring!.x - f.fight.ring!.r / 2, y: f.fight.ring!.y });
    until(f, () => own(f).phase === 'rest' || own(f).phase === 'run', 'its flight');
    f.body.pos = { x: f.fight.ring!.x, y: f.fight.ring!.y };
    const from = { ...f.body.pos };
    tick(f);
    expect(far(from, f.body.pos)).toBeCloseTo(1 / f.data.stepHz, 9);
  });
});
