// Empty-Bank Clapper, the signature of the Drowned Bell-Captain (game-plan/boss-cards/LA3-blighted-mire.md
// l.139 to l.145): one describe a line of its card, Sees, Happens, Can do, Never, and the stronger form's
// line. Every expected number is read from the data by its name, never from the signature's file.
//
// Two ways: the signature's seams asked as the role asks them (and `clapper`, `rung` as the role will ask
// them: it does not yet, the seams are asked of its owner), to prove each answer; and the Captain's whole
// loop run through the role (the last describe), with the clapper struck by the test, to prove they play.
//
// Two things the plan and the data do not name yet are handed in here (the signature's WAITS): the stands'
// distance from the wall and the clapper's size. Their stand-ins are lengths read from the data, of no
// meaning but that they are lengths: when the data names them the hand-in goes.
import { describe, expect, it } from 'vitest';
import type { Vec } from '../../../src/sim/contract/index';
import { tellSeconds } from '../../../src/sim/boss/role';
import type { BeatNow, Joint } from '../../../src/sim/boss/role';
import { warlord, warlordOwn } from '../../../src/sim/boss/warlord';
import type { WarlordKit } from '../../../src/sim/boss/warlord';
import { EMPTY_BANK_CLAPPER, EMPTY_BANK_CLAPPER_KEY, bankPlaces, clapperOwn, emptyBankClapper } from '../../../src/sim/boss/warlord-la3';
import type { ClapperGiven } from '../../../src/sim/boss/warlord-la3';
import { NEAR, at, phaseLog, rideTo, roleFixture, standing, tick, until, untilPhase } from './role-helpers';
import type { RoleFixture } from './role-helpers';

type F = RoleFixture<WarlordKit>;
type Circle = { kind: 'circle'; x: number; y: number; r: number };
type Capsule = { kind: 'capsule'; x0: number; y0: number; x1: number; y1: number; r: number };
/** The Mire. */
const LAND = emptyBankClapper().land;
const DATA = roleFixture((frame) => warlord(frame, []), 'Warlord', false, LAND).data;
const n = (name: Parameters<F['data']['number']>[0]) => DATA.number(name);
/** The stand-ins (see the head). */
const GIVEN: Required<ClapperGiven> = { insetL: n('bellcaptain.clapper.range_L'), clapperL: n('bellcaptain.clapper.range_L') / 2 };
/** More ticks than any loop of the role runs: read from the role's own fixture, the fight's whole clock. */
const LIMIT = DATA.stepHz * DATA.stepHz;
const far = (a: Vec, b: Vec) => Math.hypot(a.x - b.x, a.y - b.y);

/** The Captain at the end of his Rallying Roar, his guards called; the rider at the ring's middle. */
function captain(given: ClapperGiven = GIVEN, strong = false, toRoar = true) {
  const sign = emptyBankClapper(given);
  const f: F = roleFixture((frame) => warlord(frame, [sign]), 'Warlord', strong, LAND);
  f.answer = () => true;
  const ring = f.fight.ring!;
  rideTo(f, { x: ring.x, y: ring.y });
  if (toRoar) untilPhase(f, 'recovery', 'roar');
  const bag = warlordOwn(f.fight);
  const seams = sign.seams;
  const banks = bankPlaces(f.fight, GIVEN.insetL);
  return {
    f,
    sign,
    bag,
    banks,
    /** The stand the first toll points to, and the empty bank, whose clapper is open. */
    chosen: banks[0],
    empty: banks[1],
    afterRoar: (next = 'rest'): Joint => ({ next, last: 'roar', nth: 1, step: 1, loop: bag.loop }),
    afterToll: (next = 'rest'): Joint => ({ next, last: EMPTY_BANK_CLAPPER, nth: 1, step: 1, loop: bag.loop }),
    beat: (joint: Joint) => seams.beat!(f.state, f.ctx, f.fight, f.body, joint),
    beatTick: (now: BeatNow) => seams.beatTick!(f.state, f.ctx, f.fight, f.body, now),
    clapper: () => seams.clapper!(f.state, f.ctx, f.fight, f.body),
    rung: () => seams.rung!(f.state, f.ctx, f.fight, f.body),
    guards: () => bag.guards.map((g) => f.state.enemies.find((e) => e.id === g.id)!),
  };
}
type Captain = ReturnType<typeof captain>;
/** A part of the toll's beat as the role names it, `left` ticks of it left. */
const now = (c: Captain, phase: BeatNow['phase'], left = 1, name = EMPTY_BANK_CLAPPER): BeatNow => {
  const t = c.f.state.clock.tick;
  return { name, phase, from: t, until: t + left, began: t };
};
/** The first toll told and its window open, as the role plays it. */
function inWindow(c: Captain): void {
  expect(c.beat(c.afterRoar())).not.toBeNull();
  expect(c.beatTick(now(c, 'recovery', c.f.ctx.ticks(n('bellcaptain.clapper.window_s'))))).toBeNull();
}
const ridesInto = (c: Captain, share: number) => rideTo(c.f, at(c.empty, Math.PI / 2, n('bellcaptain.clapper.range_L') * share));

describe('Empty-Bank Clapper: its place', () => {
  it('is the Warlord\'s signature of land 3, under its own key, and lays its state there at the fight\'s start', () => {
    const c = captain(GIVEN, false, false);
    expect(c.sign).toMatchObject({ land: LAND, role: 'Warlord', name: EMPTY_BANK_CLAPPER, key: EMPTY_BANK_CLAPPER_KEY });
    expect(clapperOwn(c.f.fight)).toMatchObject({ tolls: 0, rung: false });
    expect(clapperOwn(c.f.fight).window).toBeLessThan(0);
    expect(JSON.parse(JSON.stringify(c.f.fight.own[EMPTY_BANK_CLAPPER_KEY]))).toEqual(c.f.fight.own[EMPTY_BANK_CLAPPER_KEY]);
  });

  it('with no stand distance handed in it is off whole: no toll, no clapper, no hit counts', () => {
    const c = captain({});
    expect(c.beat(c.afterRoar())).toBeNull();
    expect(c.clapper()).toBeNull();
    clapperOwn(c.f.fight).window = c.f.state.clock.tick + 1;
    rideTo(c.f, c.empty);
    expect(c.rung()).toBe(false);
  });

  it.todo('the clapper\'s size as a target by its own name: the card gives none (LA3 l.140 to l.142; asked of the lead for the manager): handed in until it is named');
  it.todo('the stands sit bellcaptain.bank.inset_L inside the wall: the name is on the card (LA3 l.140) and in BALANCE.md, not in src/data yet (asked of the data agent)');
});

describe('Empty-Bank Clapper: Sees (l.140)', () => {
  it('the two stands sit the handed distance inside opposite sides of the ring', () => {
    const c = captain();
    const ring = c.f.fight.ring!;
    for (const bank of c.banks) expect(far(bank, ring)).toBeCloseTo(ring.r - GIVEN.insetL, 12);
    expect(far(c.chosen, c.empty)).toBeCloseTo((ring.r - GIVEN.insetL) + (ring.r - GIVEN.insetL), 12);
  });

  it('after W2: a neutral line from the Captain to the first stand, for bellcaptain.bank.tell_s; he faces it', () => {
    const c = captain();
    const beat = c.beat(c.afterRoar())!;
    expect(beat).toMatchObject({ name: EMPTY_BANK_CLAPPER, instead: false, by: c.f.body.id, clearOf: null, helpers: null });
    expect(beat.tellS).toBe(n('bellcaptain.bank.tell_s'));
    expect(beat.openS).toBeFalsy();
    const line = beat.marks[0]!.shape as Capsule;
    expect(line.kind).toBe('capsule');
    expect(line.r).toBeFalsy();
    expect({ x: line.x0, y: line.y0 }).toEqual({ x: c.f.body.pos.x, y: c.f.body.pos.y });
    expect({ x: line.x1, y: line.y1 }).toEqual(c.chosen);
    expect(far(at(c.f.body.pos, beat.face!, far(c.f.body.pos, c.chosen)), c.chosen)).toBeCloseTo(0, 9);
    expect(clapperOwn(c.f.fight).tolls).toBe(c.banks.indexOf(c.chosen) + 1);
  });

  it('the empty bank\'s clapper shows its neutral approach circle of bellcaptain.clapper.range_L', () => {
    const c = captain();
    const beat = c.beat(c.afterRoar())!;
    expect(beat.marks).toHaveLength(c.banks.length);
    const circle = beat.marks[1]!.shape as Circle;
    expect(circle).toEqual({ kind: 'circle', x: c.empty.x, y: c.empty.y, r: n('bellcaptain.clapper.range_L') });
  });

  it('only at the joint of the rest after W2', () => {
    const c = captain();
    expect(c.beat(c.afterRoar('call'))).toBeNull();
    expect(c.beat({ ...c.afterRoar(), last: 'call' })).toBeNull();
    expect(clapperOwn(c.f.fight).tolls).toBe(0);
  });
});

describe('Empty-Bank Clapper: Happens (l.141), Loop (l.145)', () => {
  it('the window is the first transfer: the toll\'s recovery of bellcaptain.clapper.window_s, with no strike of its own', () => {
    const c = captain();
    const beat = c.beat(c.afterRoar())!;
    expect(beat.recoveryS).toBe(n('bellcaptain.clapper.window_s'));
    expect(beat.strikeS).toBeFalsy();
    const left = c.f.ctx.ticks(beat.recoveryS);
    expect(c.beatTick(now(c, 'tell', left))).toBeNull();
    expect(clapperOwn(c.f.fight).window).toBeLessThan(0);
    expect(c.beatTick(now(c, 'recovery', left))).toBeNull();
    expect(clapperOwn(c.f.fight).window).toBe(c.f.state.clock.tick + left);
  });

  it('on expiry the other bank gets a whole new tell and one opposite transfer; then the loop goes on', () => {
    const c = captain();
    c.beat(c.afterRoar());
    const second = c.beat(c.afterToll())!;
    expect(second.tellS).toBe(n('bellcaptain.bank.tell_s'));
    expect(second.recoveryS).toBe(n('bellcaptain.clapper.window_s'));
    expect(second.marks).toHaveLength(1);
    const line = second.marks[0]!.shape as Capsule;
    expect({ x: line.x1, y: line.y1 }).toEqual(c.empty);
    // No window in the second transfer.
    expect(c.beatTick(now(c, 'recovery'))).toBeNull();
    expect(clapperOwn(c.f.fight).window).toBeLessThan(0);
    expect(c.beat(c.afterToll())).toBeNull();
  });

  it('at most one sequence a loop: a toll\'s joint of another loop, or of another beat, tells nothing', () => {
    const c = captain();
    c.beat(c.afterRoar());
    expect(c.beat({ ...c.afterToll(), last: 'call' })).toBeNull();
    c.bag.loop += 1;
    expect(c.beat(c.afterToll())).toBeNull();
    // The next loop's W2 starts a new sequence at the first stand.
    const again = c.beat(c.afterRoar())!;
    expect({ x: (again.marks[0]!.shape as Capsule).x1, y: (again.marks[0]!.shape as Capsule).y1 }).toEqual(c.chosen);
  });

  it('another beat\'s ticks are not its own', () => {
    const c = captain();
    c.beat(c.afterRoar());
    expect(c.beatTick(now(c, 'recovery', 1, 'roar'))).toBeNull();
    expect(clapperOwn(c.f.fight).window).toBeLessThan(0);
  });
});

describe('Empty-Bank Clapper: Can do (l.142)', () => {
  it('struck in its window from inside its circle: the hit counts once, the toll ends, he stands open bellcaptain.clapper.open_s, and the next toll never shows', () => {
    const c = captain();
    inWindow(c);
    ridesInto(c, 1);
    expect(c.rung()).toBe(true);
    expect(c.rung()).toBe(false);
    const end = c.beatTick(now(c, 'recovery'))!;
    expect(end.openS).toBe(n('bellcaptain.clapper.open_s'));
    expect(end.coins).toBeFalsy();
    expect(end.skip).toBeFalsy();
    expect(end.slowTo).toBeNull();
    expect(c.beat(c.afterToll())).toBeNull();
  });

  it('the clapper is a target at the empty bank, of the handed size, only while its window is open and it is not yet struck', () => {
    const c = captain();
    expect(c.clapper()).toMatchObject({ at: c.empty, radiusL: GIVEN.clapperL, takes: false });
    inWindow(c);
    expect(c.clapper()!.takes).toBe(true);
    ridesInto(c, 1);
    c.rung();
    expect(c.clapper()!.takes).toBe(false);
    expect(captain({ insetL: GIVEN.insetL }).clapper()).toBeNull();
  });

  it('with no living guard both banks would be empty: no toll', () => {
    const c = captain();
    for (const g of c.guards()) g.hp = 0;
    expect(c.beat(c.afterRoar())).toBeNull();
    const one = captain();
    one.guards().slice(1).forEach((g) => (g.gone = true));
    expect(one.guards().length).toBeGreaterThan(0);
    expect(one.beat(one.afterRoar())).not.toBeNull();
  });

  it('the rider who could not ride the straight line to the approach circle before the window ends gets no toll', () => {
    for (const [share, told] of [[1 - NEAR, true], [1 + NEAR, false]] as const) {
      const c = captain();
      const time = tellSeconds(c.f.data, c.bag, n('bellcaptain.bank.tell_s')) + n('bellcaptain.clapper.window_s');
      const reach = c.f.state.build.derived.mountSpeed * time;
      rideTo(c.f, at(c.empty, Math.PI, n('bellcaptain.clapper.range_L') + reach * share));
      expect(c.beat(c.afterRoar()) !== null, `at ${share} of his reach`).toBe(told);
    }
  });
});

describe('Empty-Bank Clapper: Never (l.143)', () => {
  it('no mark of either toll hurts: every one is neutral, and neither toll calls a guard', () => {
    const c = captain();
    const first = c.beat(c.afterRoar())!;
    const second = c.beat(c.afterToll())!;
    for (const beat of [first, second]) {
      expect(beat.marks.every((m) => m.class === null)).toBe(true);
      expect(beat.helpers).toBeNull();
    }
  });

  it('a hit cannot count remotely: the rider just outside the circle, and the circle\'s own line is inside', () => {
    const c = captain();
    inWindow(c);
    ridesInto(c, 1 + NEAR);
    expect(c.rung()).toBe(false);
    expect(clapperOwn(c.f.fight).rung).toBe(false);
    ridesInto(c, 1);
    expect(c.rung()).toBe(true);
  });

  it('nor without the open sign: before the window, in the toll\'s tell, on the window\'s last tick gone, and in the second transfer', () => {
    const c = captain();
    ridesInto(c, 0);
    expect(c.rung()).toBe(false);
    c.beat(c.afterRoar());
    c.beatTick(now(c, 'tell'));
    expect(c.rung()).toBe(false);
    c.beatTick(now(c, 'recovery'));
    c.f.state.clock.tick += 1;
    expect(c.rung()).toBe(false);
    c.beat(c.afterToll());
    c.beatTick(now(c, 'recovery'));
    expect(c.rung()).toBe(false);
    expect(c.beatTick(now(c, 'recovery'))).toBeNull();
  });

  it('"Already risen guards walk to the indicated bank" (l.141): each toll sends the guards to its own chosen stand', () => {
    const c = captain();
    expect(c.beat(c.afterRoar())?.guardsTo).toEqual(c.chosen);
    c.beatTick(now(c, 'recovery'));
    expect(c.beat(c.afterToll())?.guardsTo).toEqual(c.empty);
  });
});

describe('Empty-Bank Clapper, through the role', () => {
  const tolling = (c: Captain) => c.bag.attack === EMPTY_BANK_CLAPPER;
  const toToll = (c: Captain) => until(c.f, () => tolling(c), 'the first toll');
  /**
   * The parts of the tolls (the beat's own parts, the role's bag) from this tick to the tick `stop` holds, and
   * how many ticks each ran; `seen` is asked on every tick of a toll.
   */
  function sequence(c: Captain, stop: () => boolean = () => !tolling(c), seen: () => void = () => {}): { phase: string; ticks: number }[] {
    const log: { phase: string; ticks: number }[] = [];
    let last = '';
    for (let i = 0; !stop(); i++) {
      if (i > LIMIT) throw new Error('the sequence never ended');
      const part = tolling(c) ? c.bag.inter!.part : '';
      if (part !== '') {
        seen();
        if (part !== last) log.push({ phase: part, ticks: 0 });
        log[log.length - 1]!.ticks += 1;
      }
      last = part;
      tick(c.f);
    }
    return log;
  }

  it('after W2 the two tolls play, each its tell (the first loop\'s extension with it) and its transfer, and nothing of them is a hazard', () => {
    const c = captain();
    toToll(c);
    const tell = c.f.ctx.ticks(tellSeconds(c.f.data, c.bag, n('bellcaptain.bank.tell_s')));
    const transfer = c.f.ctx.ticks(n('bellcaptain.clapper.window_s'));
    let hazards = 0;
    const log = sequence(c, undefined, () => (hazards += standing(c.f).filter((h) => h.attack === EMPTY_BANK_CLAPPER).length));
    expect(log.map((p) => p.phase)).toEqual(['tell', 'recovery', 'tell', 'recovery']);
    expect(log.map((p) => p.ticks)).toEqual([tell, transfer, tell, transfer]);
    expect(hazards).toBe(0);
    expect(clapperOwn(c.f.fight).tolls).toBe(c.banks.length);
    expect(c.f.fight.open).toBe(false);
  });

  it('the clapper struck in the window: the toll ends there, he stands open bellcaptain.clapper.open_s, no second toll shows, and the loop goes on', () => {
    const c = captain();
    toToll(c);
    until(c.f, () => clapperOwn(c.f.fight).window > c.f.state.clock.tick, 'the window');
    ridesInto(c, 0);
    expect(c.rung()).toBe(true);
    until(c.f, () => c.f.fight.open, 'he opens');
    const from = c.f.state.clock.tick;
    until(c.f, () => !c.f.fight.open, 'the opening ends');
    expect(c.f.state.clock.tick - from).toBe(c.f.ctx.ticks(n('bellcaptain.clapper.open_s')));
    const loop = c.bag.loop;
    const rest = phaseLog(c.f, () => c.bag.loop > loop);
    expect(rest.some((p) => p.attack === EMPTY_BANK_CLAPPER)).toBe(false);
    expect(clapperOwn(c.f.fight).tolls).toBe(1);
  });

  it('through both tolls the role holds the guards and keeps the bank they walk to; after the sequence it lets them go', () => {
    const c = captain();
    toToll(c);
    const seen: (typeof c.chosen)[] = [];
    sequence(c, undefined, () => {
      const to = c.bag.guardsTo!;
      expect(to).not.toBeNull();
      expect(c.bag.guardsHeldUntil).toBeGreaterThan(c.f.state.clock.tick);
      if (!seen.some((b) => far(b!, to) === 0)) seen.push({ ...to });
    });
    expect(seen).toEqual([c.chosen, c.empty]);
    tick(c.f);
    expect(c.bag.guardsTo).toBeNull();
    expect(c.bag.guardsHeldUntil).toBeLessThanOrEqual(c.f.state.clock.tick);
  });

  it('the clapper hangs at the empty bank, the handed size, a target only in its window; a weapon\'s hit there with the rider in the circle rings it: he opens bellcaptain.clapper.open_s', () => {
    const c = captain();
    const part = () => c.f.state.enemies.find((e) => e.id === c.bag.clapper)!;
    toToll(c);
    tick(c.f);
    expect(part().pos).toEqual(c.empty);
    expect(part().radius).toBe(GIVEN.clapperL);
    expect(part().targetable).toBe(false);
    until(c.f, () => clapperOwn(c.f.fight).window > c.f.state.clock.tick, 'the window');
    expect(part().targetable).toBe(true);
    // A hit from afar: it does not count, and the clapper is whole again.
    const whole = part().hp;
    part().hp -= 1;
    tick(c.f);
    expect(clapperOwn(c.f.fight).rung).toBe(false);
    expect(part().hp).toBe(whole);
    expect(part().targetable).toBe(true);
    expect(c.f.fight.open).toBe(false);
    // From inside the circle: it rings.
    ridesInto(c, 0);
    part().hp -= 1;
    tick(c.f);
    expect(clapperOwn(c.f.fight).rung).toBe(true);
    expect(part().targetable).toBe(false);
    until(c.f, () => c.f.fight.open, 'he opens');
    const from = c.f.state.clock.tick;
    until(c.f, () => !c.f.fight.open, 'the opening ends');
    expect(c.f.state.clock.tick - from).toBe(c.f.ctx.ticks(n('bellcaptain.clapper.open_s')));
    expect(clapperOwn(c.f.fight).tolls).toBe(1);
  });

  it('with no size handed in the role keeps no clapper', () => {
    const c = captain({ insetL: GIVEN.insetL });
    toToll(c);
    until(c.f, () => clapperOwn(c.f.fight).window > c.f.state.clock.tick, 'the window');
    expect(c.bag.clapper).toBeLessThan(0);
  });

  it('once a loop, and again after the next loop\'s W2', () => {
    const c = captain();
    toToll(c);
    const loop = c.bag.loop;
    expect(sequence(c).filter((p) => p.phase === 'tell')).toHaveLength(c.banks.length);
    const rest = phaseLog(c.f, () => c.bag.loop > loop);
    expect(rest.some((p) => p.attack === EMPTY_BANK_CLAPPER)).toBe(false);
    toToll(c);
    expect(c.bag.loop).toBe(loop + 1);
  });

  it('with no stand distance handed in the loop is the plain kit\'s', () => {
    const key = (p: { phase: string; attack: string; ticks: number }) => `${p.attack}/${p.phase}/${p.ticks}`;
    const plain: F = roleFixture((frame) => warlord(frame, []), 'Warlord', false, LAND);
    plain.answer = () => true;
    rideTo(plain, { x: plain.fight.ring!.x, y: plain.fight.ring!.y });
    const off = captain({}, false, false);
    const a = phaseLog(plain, () => warlordOwn(plain.fight).loop >= 1).map(key);
    const b = phaseLog(off.f, () => off.bag.loop >= 1).map(key);
    expect(b).toEqual(a);
  });

  it('the stronger form: the Muster Line comes after W2 and the whole rotation (l.144)', () => {
    const c = captain(GIVEN, true);
    toToll(c);
    let other = 0;
    const log = sequence(c, () => {
      if (c.bag.attack === 'call' || c.bag.attack === 'reave') other += 1;
      return c.bag.attack === 'muster';
    });
    expect(log.filter((p) => p.phase === 'tell')).toHaveLength(c.banks.length);
    expect(other).toBe(0);
  });
});
