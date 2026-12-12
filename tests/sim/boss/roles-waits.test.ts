// WHAT WAITS AND WHAT HOLDS NOTHING, ON EVERY ROLE OF MINE (src/sim/boss/marksman.ts, bombardier.ts,
// skylord.ts, warlord.ts, runner.ts), found by the sweep the lead asked for (br176 of Dec 10, 2026, 3:28 PM
// MT: "a sweep of small changes over your own src against its fast tests: name each change no test catches
// and write the missing test, tests alone").
//
// The sweep: every small change of one sign of two lines each role has, one at a time, against the tests
// of tests/sim/boss that read that role and the tests of the beats (the slow ones named in the record left
// out). Those that stood with every such test green are held here, on each role's fixture:
//   1. A FREEZE THAT FALLS IN A STRIKE OF THE KIT HOLDS NOTHING, THEN OR AFTER IT (lead ruling LR67;
//      ENEMIES-bosses.md l.161; role.ts, `held`): the role frozen in its strike plays tick for tick as the
//      role not frozen (the tests of it froze a tell, a rest or an opening; the change: a strike was held);
//   2. A FREEZE THAT FALLS IN THE TELL OR THE STRIKE OF A SIGNATURE'S BEAT HOLDS NOTHING (the same ruling: a
//      beat's tell is a tell, its strike a strike; the change: the beat's tell, or its tell and its strike,
//      were held, the mark live before the role went on);
//   3. A HIT'S ANSWER WAITS FOR THE END OF WHAT THE ROLE MAY NOT BREAK (beat.ts, `hit`: "it || host.busy"):
//      told in a strike of the kit, on every role; on the Runner in its run for the gate (ENEMIES-bosses.md
//      l.542; when it is through the gate its signature is told no hit at all); on the Warlord in its run
//      to the toppled standard and while it raises it (kit/addenda/014-the-hierarchs-standard.md, rule 5;
//      LA1-borderland-keep.md l.149). It is kept, and nothing stands open (the changes: the strike, the
//      gate and the standard were broken).
// The second sample of the sweep (br180 of Dec 10, 2026, 5:52 PM MT, "a fourth head, the other three roles"):
//   4. A HIT'S ANSWER THAT IS A BEAT, TOLD IN THE OPENING, ENDS THE OPENING ON THAT TICK (the hosts' `cut`:
//      "if (fight.open) setOpen(..., false, ...)"; ENEMIES-bosses.md l.146, a tell is no opening): the role
//      stands open no more from the tick the beat's tell begins, on every role (the change, on the
//      Marksman: it stood open into the beat's tell, to the role's next step).
// The fifth head (br182 of Dec 10, 2026, 7:00 PM MT, "YES to a fifth head: the 21 ring sums and the rest
// lines, tests alone"):
//   5. WHAT ENDS AN OPENING ENDS IT ON THAT TICK (each role's "if (fight.open) setOpen(..., false, ...)"):
//      a Rise again (lead ruling LR34; ENEMIES-bosses.md l.196, the boss rests), on every role; the
//      Runner's escape clock run out in its opening (l.542, l.550: "No opening while it is running for the
//      gate"); the Warlord's standard toppled in its opening (LA1-borderland-keep.md l.149, it "breaks off
//      what it was doing to run and raise it"). The role stands open no more from that tick (the change:
//      the line gone, it stood open into its rest, its run for the gate, its run to the standard).
// No number of the game is typed here: the test's own seconds and lengths are stand-ins.
import { describe, expect, it, vi } from 'vitest';
import { hypot } from '../../../src/core/math';
import { kitCardNumber } from '../../../src/data/index';
import type { Enemy, Vec } from '../../../src/sim/contract/index';
import type { Beat, BeatEnd, BeatSeams, BeatsOwn } from '../../../src/sim/boss/beat';
import { ownOf } from '../../../src/sim/boss/role';
import type { Frame, LoopOwn, Role, RoleName, Signature } from '../../../src/sim/boss/role';
import { bombardier } from '../../../src/sim/boss/bombardier';
import { marksman } from '../../../src/sim/boss/marksman';
import { runner, runnerOwn } from '../../../src/sim/boss/runner';
import { skylord } from '../../../src/sim/boss/skylord';
import { warlord, warlordOwn } from '../../../src/sim/boss/warlord';
import { strikeTheStandard } from '../../../src/sim/boss/warlord-la1';
import { fightOf, rideTo, roleFixture, tick, until } from './role-helpers';
import type { RoleFixture } from './role-helpers';

/**
 * The time limit of every test of this file, in the machine's milliseconds: a named number of its own (the
 * lead's rule 1 of Dec 4, 2026, 1:22 AM MT). These tests ride the role's fixture, not the real loop, and
 * read no carried file. No number of the game.
 */
const FILE_MS = 120_000;
vi.setConfig({ testTimeout: FILE_MS });

type F = RoleFixture;

const NONE = 0;
const ONE = 1;
const TWICE = 2;
/** The test's own seconds and lengths: stand-ins, no number of the game. */
const T = { tell: 1 / 2, strike: 1 / 4, recovery: 1 / 4, open: 1, hold: 1 / 4, watched: 3 };
const R = 3 / 8;
/** What the test's signature answers a hit with: a stand, open for the test's own time. */
const END: BeatEnd = { openS: T.open, coins: NONE, skip: NONE, slowTo: null };

interface Case {
  name: RoleName;
  make(seams: BeatSeams): (frame: Frame) => Role;
}

const sign = <S>(role: RoleName, seams: S): Signature<S> => ({ land: fightOf(role, false).land, role, name: 'a test', key: 'test', seams });

const CASES: Case[] = [
  { name: 'Marksman', make: (seams) => (frame) => marksman(frame, [sign('Marksman', seams)]) },
  { name: 'Bombardier', make: (seams) => (frame) => bombardier(frame, [sign('Bombardier', seams)]) },
  { name: 'Skylord', make: (seams) => (frame) => skylord(frame, [sign('Skylord', seams)]) },
  { name: 'Warlord', make: (seams) => (frame) => warlord(frame, [sign('Warlord', seams)]) },
  { name: 'Runner', make: (seams) => (frame) => runner(frame, [sign('Runner', seams)]) },
];

const bag = (f: F) => ownOf<LoopOwn & BeatsOwn>(f.fight, f.role.key);
const far = (a: Vec, b: Vec) => hypot(a.x - b.x, a.y - b.y);

/** A role with the test's seams; every way-out check passes. */
function fixture(c: Case, seams: BeatSeams): F {
  const f = roleFixture(c.make(seams), c.name);
  f.answer = () => true;
  return f;
}

/**
 * What the rider does before a tick (as tests/sim/boss/beat.test.ts drives the three): he chases the Runner
 * (he rides where it rode a few ticks ago, nearer than every card's range), so that its cards' When hold;
 * before the other roles he stands.
 */
function driver(c: Case, f: F): () => void {
  if (c.name !== 'Runner') return () => undefined;
  const trail: Vec[] = [];
  const nearest = Math.min(...(['R1', 'R2', 'R3', 'R4'] as const).map((k) => kitCardNumber(k, 'When', 'within_L')));
  const pace = f.data.number('speed_run') * f.data.number('knight_ride_speed_L_s');
  const lag = Math.max(ONE, Math.round((nearest / TWICE / pace) * f.data.stepHz));
  return () => {
    if (bag(f).phase === 'beat') return;
    trail.push({ ...f.body.pos });
    if (trail.length > lag) rideTo(f, trail[trail.length - ONE - lag]!);
  };
}

/** Run, the rider driven, until a thing holds. */
function run(f: F, drive: () => void, holds: () => boolean, what: string): void {
  until(f, () => {
    if (holds()) return true;
    drive();
    return false;
  }, what);
}

/** The test's beat: a danger mark at the body, in the place of what was about to begin. */
function beatOf(body: Enemy): Beat {
  return {
    name: 'B',
    marks: [{ shape: { kind: 'circle', x: body.pos.x, y: body.pos.y, r: R }, class: 'Hit' }],
    clearOf: null, tellS: T.tell, strikeS: T.strike, recoveryS: T.recovery, openS: NONE, instead: true, by: body.id, face: null, helpers: null,
  };
}

/** Seams that play the test's beat once, at the first joint the role asks at. */
function beatOnce(): BeatSeams {
  let given = false;
  return {
    beat(_state, _ctx, _fight, body) {
      if (given) return null;
      given = true;
      return beatOf(body);
    },
  };
}

/** What a role's bag and body say of where its loop is. */
const said = (f: F) => {
  const o = bag(f);
  return {
    phase: o.phase, attack: o.attack, part: o.inter?.part ?? null, from: o.from, until: o.until, step: o.step, loop: o.loop,
    x: f.body.pos.x, y: f.body.pos.y, open: f.fight.open, openUntil: f.fight.openUntil,
  };
};

/**
 * Two fights of one role driven the same way to a moment; then the one is frozen (a Freeze as the weapons
 * write it, Enemy.stunUntil) for the test's own time, and both are watched tick for tick: they say the same.
 */
function frozenAt(c: Case, seams: () => BeatSeams, moment: (f: F) => boolean, what: string): void {
  const warm = fixture(c, seams());
  const cold = fixture(c, seams());
  const drives = [driver(c, warm), driver(c, cold)] as const;
  run(warm, drives[NONE], () => moment(warm), what);
  run(cold, drives[ONE], () => moment(cold), what);
  expect(said(cold)).toEqual(said(warm));
  cold.body.stunUntil = cold.state.clock.tick + ONE + cold.ctx.ticks(T.hold);
  const watched = warm.ctx.ticks(T.watched);
  for (let k = NONE; k < watched; k++) {
    drives[NONE]();
    drives[ONE]();
    tick(warm);
    tick(cold);
    expect(said(cold), `${c.name}, tick ${k + ONE} after the freeze`).toEqual(said(warm));
  }
}

describe.each(CASES)('a Freeze on the $name (LR67; ENEMIES-bosses.md l.161)', (c) => {
  it('1. that falls in a strike of the kit holds nothing, then or after it', () => {
    frozenAt(c, () => ({}), (f) => bag(f).phase === 'strike', 'a strike of the kit');
  });

  it('2. that falls in the tell of a signature\'s beat holds nothing, then or after it', () => {
    frozenAt(c, beatOnce, (f) => bag(f).phase === 'beat' && bag(f).inter?.part === 'tell', 'the beat\'s tell');
  });

  it('2. that falls in the strike of a signature\'s beat holds nothing, then or after it', () => {
    frozenAt(c, beatOnce, (f) => bag(f).phase === 'beat' && bag(f).inter?.part === 'strike', 'the beat\'s strike');
  });
});

/** The hit its signature answers with a stand, told now: what the role's bag says after it. */
function hitNow(f: F, seams: BeatSeams): void {
  seams.hit = () => END;
  f.role.hit!(f.state, f.ctx, f.fight, f.body, ONE);
  seams.hit = undefined;
}

describe.each(CASES)('3. a hit on the $name its signature answers, told in a strike of the kit', (c) => {
  it('waits: it is kept, the strike goes on and nothing stands open', () => {
    const seams: BeatSeams = {};
    const f = fixture(c, seams);
    run(f, driver(c, f), () => bag(f).phase === 'strike', 'a strike of the kit');
    const before = said(f);
    hitNow(f, seams);
    expect(bag(f).queued).toEqual(END);
    expect(said(f)).toEqual(before);
    expect(bag(f).inter).toBeNull();
    expect(f.fight.open).toBe(false);
  });
});

describe.each(CASES)('4. a hit on the $name its signature answers with a beat, told in its opening', (c) => {
  it('ends the opening on that tick: the beat\'s tell begins, and it stands open no more', () => {
    const seams: BeatSeams = {};
    const f = fixture(c, seams);
    run(f, driver(c, f), () => bag(f).phase === 'opening' && f.fight.open, 'the opening');
    seams.hit = (_state, _ctx, _fight, body) => beatOf(body);
    f.role.hit!(f.state, f.ctx, f.fight, f.body, ONE);
    seams.hit = undefined;
    expect(bag(f).phase).toBe('beat');
    expect(bag(f).inter).toMatchObject({ name: 'B', part: 'tell' });
    expect(bag(f).queued).toBeNull();
    expect(f.fight.open).toBe(false);
  });
});

describe('3. a hit on the Runner its signature answers (ENEMIES-bosses.md l.542)', () => {
  const C = CASES.find((c) => c.name === 'Runner')!;
  /** The Runner on the last tick of its escape clock (the clock read by name), the rider in the ring's lower half. */
  function toGate(seams: BeatSeams): F {
    const f = fixture(C, seams);
    const ring = f.fight.ring!;
    until(f, () => bag(f).phase !== 'start', 'the entry\'s end');
    runnerOwn(f.fight).lived = f.ctx.ticks(f.data.number('runner.escape_s')) - ONE;
    rideTo(f, { x: ring.x, y: ring.y + ring.r / TWICE });
    until(f, () => bag(f).phase === 'gate', 'it runs for the gate');
    return f;
  }

  it('told in its run for the gate waits: it is kept, the run goes on and nothing stands open', () => {
    const seams: BeatSeams = {};
    const f = toGate(seams);
    hitNow(f, seams);
    expect(bag(f).queued).toEqual(END);
    expect(bag(f)).toMatchObject({ phase: 'gate', inter: null });
    expect(f.fight.open).toBe(false);
    tick(f);
    expect(bag(f).phase === 'gate' || bag(f).phase === 'gone').toBe(true);
  });

  it('told when it is through the gate is told to no signature: nothing is kept, nothing stands open, and it stays gone', () => {
    const seams: BeatSeams = {};
    const f = toGate(seams);
    until(f, () => bag(f).phase === 'gone', 'it is through the gate');
    let asked = NONE;
    seams.hit = () => {
      asked += ONE;
      return END;
    };
    f.role.hit!(f.state, f.ctx, f.fight, f.body, ONE);
    expect(asked).toBe(NONE);
    expect(bag(f).queued).toBeNull();
    expect(bag(f)).toMatchObject({ phase: 'gone', inter: null });
    expect(f.fight.open).toBe(false);
    tick(f);
    expect(bag(f).phase).toBe('gone');
  });
});

describe('3. a hit on the Warlord its signature answers, its standard toppled (addendum 014, rule 5; LA1 l.149)', () => {
  /** The Keep's own signature, and with it a hit the test answers when it says so. */
  function chief(seams: BeatSeams): RoleFixture {
    const keep = strikeTheStandard();
    const f = roleFixture((frame) => warlord(frame, [{ ...keep, seams: { ...keep.seams, hit: (...a) => seams.hit?.(...a) ?? null } }]), 'Warlord', false, keep.land);
    f.answer = () => true;
    return f;
  }
  const own = (f: F) => warlordOwn(f.fight);
  /** The standard falls in the Call to Arms' tell: the Warlord on the standard's point, or a way off it. */
  function toppled(f: F, off: boolean): void {
    until(f, () => own(f).phase === 'tell' && own(f).attack === 'call', 'the Call to Arms');
    const part = f.state.enemies.find((e) => e.id === own(f).standard)!;
    expect(part).toBeDefined();
    if (off) {
      // A stage of the test: the Warlord stands half the ring's radius off its standard, on the side the ring's middle is.
      const ring = f.fight.ring!;
      const banner = own(f).banner;
      const side = banner.x > ring.x ? -ONE : ONE;
      const place = { x: banner.x + (side * ring.r) / TWICE, y: banner.y };
      f.body.pos = { ...place };
      f.body.prev = { ...place };
    }
    part.hp = NONE;
    tick(f);
    expect(own(f).toppled).toBe(true);
  }

  it('told in its run to the standard waits: it is kept, the run goes on and no stand begins', () => {
    const seams: BeatSeams = {};
    const f = chief(seams);
    toppled(f, true);
    expect(own(f).phase).toBe('toBanner');
    const open = { open: f.fight.open, until: f.fight.openUntil };
    hitNow(f, seams);
    expect(own(f).queued).toEqual(END);
    expect(own(f)).toMatchObject({ phase: 'toBanner', inter: null });
    expect({ open: f.fight.open, until: f.fight.openUntil }).toEqual(open);
    expect(far(f.body.pos, own(f).banner)).toBeGreaterThan(NONE);
  });

  it('told while it raises the standard waits: it is kept, the raise goes on and no stand begins', () => {
    const seams: BeatSeams = {};
    const f = chief(seams);
    toppled(f, false);
    expect(own(f).phase).toBe('raise');
    const open = { open: f.fight.open, until: f.fight.openUntil };
    hitNow(f, seams);
    expect(own(f).queued).toEqual(END);
    expect(own(f)).toMatchObject({ phase: 'raise', inter: null });
    expect({ open: f.fight.open, until: f.fight.openUntil }).toEqual(open);
  });
});

describe.each(CASES)('5. a Rise again while the $name stands open (LR34; ENEMIES-bosses.md l.196)', (c) => {
  it('ends the opening on that tick: it stands open no more, then or on the tick after', () => {
    const f = fixture(c, {});
    run(f, driver(c, f), () => bag(f).phase === 'opening' && f.fight.open, 'the opening');
    expect(f.fight.openUntil).toBeGreaterThan(f.state.clock.tick);
    f.role.rest(f.state, f.ctx, f.fight, f.body, f.data.number('revive_boss_rest_s'));
    expect({ open: f.fight.open, until: f.fight.openUntil }).toEqual({ open: false, until: f.state.clock.tick });
    const ended = f.state.clock.tick;
    tick(f);
    expect({ open: f.fight.open, until: f.fight.openUntil }).toEqual({ open: false, until: ended });
  });
});

describe('5. the Runner\'s escape clock runs out while it stands open (ENEMIES-bosses.md l.542, l.550)', () => {
  const C = CASES.find((c) => c.name === 'Runner')!;

  it('ends the opening on the tick it turns for the gate: no opening while it is running for the gate', () => {
    const f = fixture(C, {});
    run(f, driver(C, f), () => bag(f).phase === 'opening' && f.fight.open, 'the opening');
    // The opening is longer than the tick the test gives it: it would stand open on the next tick.
    expect(f.fight.openUntil).toBeGreaterThan(f.state.clock.tick + ONE);
    // The last tick of its escape clock (the clock read by name).
    runnerOwn(f.fight).lived = f.ctx.ticks(f.data.number('runner.escape_s')) - ONE;
    tick(f);
    expect(bag(f).phase).toBe('gate');
    expect({ open: f.fight.open, until: f.fight.openUntil }).toEqual({ open: false, until: f.state.clock.tick });
  });
});

describe('5. the Warlord\'s standard topples while it stands open (LA1-borderland-keep.md l.149)', () => {
  it('ends the opening on that tick: it breaks off the opening and runs for the standard, open no more', () => {
    const keep = strikeTheStandard();
    const f = roleFixture((frame) => warlord(frame, [keep]), 'Warlord', false, keep.land);
    f.answer = () => true;
    const own = warlordOwn(f.fight);
    until(f, () => own.phase === 'opening' && f.fight.open, 'the opening');
    expect(f.fight.openUntil).toBeGreaterThan(f.state.clock.tick + ONE);
    const part = f.state.enemies.find((e) => e.id === own.standard)!;
    expect(part).toBeDefined();
    // A stage of the test: the Warlord stands half the ring's radius off its standard, on the side the ring's middle is.
    const ring = f.fight.ring!;
    const side = own.banner.x > ring.x ? -ONE : ONE;
    const place = { x: own.banner.x + (side * ring.r) / TWICE, y: own.banner.y };
    f.body.pos = { ...place };
    f.body.prev = { ...place };
    part.hp = NONE;
    tick(f);
    expect(own).toMatchObject({ toppled: true, phase: 'toBanner', brokeOpening: true });
    expect({ open: f.fight.open, until: f.fight.openUntil }).toEqual({ open: false, until: f.state.clock.tick });
  });
});
