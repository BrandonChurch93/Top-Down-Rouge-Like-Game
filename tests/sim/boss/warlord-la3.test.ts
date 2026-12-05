// Empty-Bank Clapper, the signature of the Drowned Bell-Captain (game-plan/boss-cards/LA3-blighted-mire.md
// l.139 to l.145): one describe a line of its card, Sees, Happens, Can do, Never, and the stronger form's
// line. Every expected number is read from the data by its name, never from the signature's file.
//
// Two ways: the signature's seams asked as the role asks them, to prove each answer; and the Captain's whole
// loop run through the role (the last describe), with the clapper struck by the test, to prove they play.
//
// The clapper's size is the manager's addendum 012, rule 2 (kit/addenda/012-sizes-and-lengths.md):
// `bellcaptain.clapper.radius_L`, read from the data by that name; nothing is handed in.
import { describe, expect, it, vi } from 'vitest';
import type { Enemy, EnemyHit, SimEvent, Vec } from '../../../src/sim/contract/index';
import { tellSeconds } from '../../../src/sim/boss/role';
import type { BeatNow, Joint } from '../../../src/sim/boss/role';
import { warlord, warlordOwn } from '../../../src/sim/boss/warlord';
import type { WarlordKit } from '../../../src/sim/boss/warlord';
import { EMPTY_BANK_CLAPPER, EMPTY_BANK_CLAPPER_KEY, bankPlaces, clapperOwn, emptyBankClapper } from '../../../src/sim/boss/warlord-la3';
import { NEAR, at, phaseLog, rideTo, roleFixture, standing, tick, until, untilPhase } from './role-helpers';
import type { RoleFixture } from './role-helpers';
import { momentOf, moments } from './helpers';
import type { BossFixture } from './helpers';

/**
 * The time limit of every test of this file, in the machine's milliseconds: a named number of its own (the
 * lead's rule 1 of Dec 4, 2026, 1:22 AM MT, and his word of 3:17 AM MT, by J2's mail of 4:35 AM MT: no test
 * file stands on vitest's own 5,000). These tests ride the role's fixture, not the real loop, and read no
 * carried file; a loaded whole run has made such files many times slower. No number of the game.
 */
const ROLE_FIXTURE_MS = 60_000;
vi.setConfig({ testTimeout: ROLE_FIXTURE_MS });

type F = RoleFixture<WarlordKit>;
type Circle = { kind: 'circle'; x: number; y: number; r: number };
type Capsule = { kind: 'capsule'; x0: number; y0: number; x1: number; y1: number; r: number };
/** The Mire. */
const LAND = emptyBankClapper().land;
const DATA = roleFixture((frame) => warlord(frame, []), 'Warlord', false, LAND).data;
const n = (name: Parameters<F['data']['number']>[0]) => DATA.number(name);
/** The clapper's size as a target (addendum 012, rule 2), by its name. */
const SIZE_NAME = 'bellcaptain.clapper.radius_L';
/** How far inside the ring wall each stand sits (LA3 l.140), by its name. */
const INSET = n('bellcaptain.bank.inset_L');
/** More ticks than any loop of the role runs: read from the role's own fixture, the fight's whole clock. */
const LIMIT = DATA.stepHz * DATA.stepHz;
const far = (a: Vec, b: Vec) => Math.hypot(a.x - b.x, a.y - b.y);

/** The Captain at the end of his Rallying Roar, his guards called; the rider at the ring's middle. */
function captain(strong = false, toRoar = true) {
  const sign = emptyBankClapper();
  const f: F = roleFixture((frame) => warlord(frame, [sign]), 'Warlord', strong, LAND);
  f.answer = () => true;
  const ring = f.fight.ring!;
  rideTo(f, { x: ring.x, y: ring.y });
  if (toRoar) untilPhase(f, 'recovery', 'roar');
  const bag = warlordOwn(f.fight);
  const seams = sign.seams;
  const banks = bankPlaces(f.ctx, f.fight);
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
    const c = captain(false, false);
    expect(c.sign).toMatchObject({ land: LAND, role: 'Warlord', name: EMPTY_BANK_CLAPPER, key: EMPTY_BANK_CLAPPER_KEY });
    expect(clapperOwn(c.f.fight)).toMatchObject({ tolls: 0, rung: false });
    expect(clapperOwn(c.f.fight).window).toBeLessThan(0);
    expect(JSON.parse(JSON.stringify(c.f.fight.own[EMPTY_BANK_CLAPPER_KEY]))).toEqual(c.f.fight.own[EMPTY_BANK_CLAPPER_KEY]);
  });

  it('the clapper\'s size as a target is bellcaptain.clapper.radius_L, read by its name each time it is asked (addendum 012, rule 2)', () => {
    const c = captain();
    expect(c.clapper()!.radiusL).toBe(n(SIZE_NAME));
    expect(c.clapper()!.at).toEqual(c.empty);
    // Another number under that name, and that name alone, is the size the seam answers.
    const other = n(SIZE_NAME) + n('bellcaptain.clapper.range_L');
    const asked: string[] = [];
    const number = (name: Parameters<F['data']['number']>[0]) => {
      asked.push(name);
      return name === SIZE_NAME ? other : c.f.ctx.data.number(name);
    };
    const data = { ...c.f.ctx.data, number };
    const ctx = new Proxy(c.f.ctx, { get: (real, key) => (key === 'data' ? data : Reflect.get(real, key, real)) });
    expect(c.sign.seams.clapper!(c.f.state, ctx, c.f.fight, c.f.body)!.radiusL).toBe(other);
    expect(asked).toContain(SIZE_NAME);
  });
});

describe('Empty-Bank Clapper: Sees (l.140)', () => {
  it('the two stands sit the handed distance inside opposite sides of the ring', () => {
    const c = captain();
    const ring = c.f.fight.ring!;
    for (const bank of c.banks) expect(far(bank, ring)).toBeCloseTo(ring.r - INSET, 12);
    expect(far(c.chosen, c.empty)).toBeCloseTo((ring.r - INSET) + (ring.r - INSET), 12);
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

  it('the clapper is a target at the empty bank, of its named size, only while its window is open and it is not yet struck', () => {
    const c = captain();
    expect(c.clapper()).toMatchObject({ at: c.empty, radiusL: n(SIZE_NAME), takes: false });
    inWindow(c);
    expect(c.clapper()!.takes).toBe(true);
    ridesInto(c, 1);
    c.rung();
    expect(c.clapper()!.takes).toBe(false);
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

  it('the clapper hangs at the empty bank, its named size, a target only in its window; a weapon\'s hit there with the rider in the circle rings it: he opens bellcaptain.clapper.open_s', () => {
    const c = captain();
    const part = () => c.f.state.enemies.find((e) => e.id === c.bag.clapper)!;
    toToll(c);
    tick(c.f);
    expect(part().pos).toEqual(c.empty);
    expect(part().radius).toBe(n(SIZE_NAME));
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

  it('with no open sign a hit on the clapper counts nothing, the rider inside its circle (addendum 012, rule 2): in the first toll\'s tell, and on every tick of the second toll', () => {
    const c = captain();
    const part = () => c.f.state.enemies.find((e) => e.id === c.bag.clapper)!;
    const open = () => clapperOwn(c.f.fight).window > c.f.state.clock.tick;
    toToll(c);
    tick(c.f);
    ridesInto(c, 0);
    let struck = 0;
    const strike = (when: string) => {
      const whole = part().hp;
      expect(open(), when).toBe(false);
      part().hp -= 1;
      tick(c.f);
      struck += 1;
      expect(clapperOwn(c.f.fight).rung, when).toBe(false);
      expect(c.f.fight.open, when).toBe(false);
      if (c.bag.clapper >= 0) expect(part().hp, when).toBe(whole);
    };
    expect(c.bag.inter!.part).toBe('tell');
    strike('the first toll\'s tell');
    until(c.f, open, 'the window');
    until(c.f, () => !open(), 'the window\'s end');
    const before = struck;
    while (tolling(c)) strike('the second toll');
    expect(struck - before).toBe(c.f.ctx.ticks(tellSeconds(c.f.data, c.bag, n('bellcaptain.bank.tell_s'))) + c.f.ctx.ticks(n('bellcaptain.clapper.window_s')));
    expect(clapperOwn(c.f.fight).tolls).toBe(c.banks.length);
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

  it('the stronger form: the Muster Line comes after W2 and the whole rotation (l.144)', () => {
    const c = captain(true);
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

describe('Empty-Bank Clapper, its beats and its moment said (src/sim/boss/beats.ts, rules 2 and 3 of the seam)', () => {
  type Said = Extract<SimEvent, { type: 'attackBeat' }>;
  const tolling = (c: Captain) => c.bag.attack === EMPTY_BANK_CLAPPER;
  /** The beats said under the signature's name. */
  const tolls = (c: Captain) => c.f.ctx.events.filter((e): e is Said => e.type === 'attackBeat' && e.attack === EMPTY_BANK_CLAPPER);
  /** The moment the data keys to the Captain whose cue the plan words so (game-plan/sound/cues.tsv), and the ticks it was said on. */
  const cue = (c: Captain, words: RegExp) => momentOf(c.f as unknown as BossFixture, words);
  const saidAt = (c: Captain, moment: string) => moments(c.f as unknown as BossFixture, moment).map((m) => m.tick);
  const SNAP = /hits the clapper of the empty bank inside its/;

  it('each toll\'s tell is said by the signature, the beat laying no hazard: once a toll, on the tick it is told, as a tell that hurts nothing, at the Captain, with the tick its tell ends', () => {
    const c = captain();
    expect(tolls(c)).toEqual([]);
    const seen: { told: number; ends: number }[] = [];
    let last = '';
    let hazards = 0;
    for (let i = 0; i <= LIMIT && (seen.length === 0 || tolling(c)); i++) {
      const part = tolling(c) ? c.bag.inter!.part : '';
      hazards += standing(c.f).filter((h) => h.attack === EMPTY_BANK_CLAPPER).length;
      if (part === 'tell' && last !== 'tell') seen.push({ told: c.f.state.clock.tick, ends: -1 });
      if (part !== 'tell' && last === 'tell') seen[seen.length - 1]!.ends = c.f.state.clock.tick;
      last = part;
      tick(c.f);
    }
    expect(seen).toHaveLength(c.banks.length);
    expect(hazards).toBe(0);
    expect(tolls(c).map((e) => ({ told: e.tick, ends: e.liveAt }))).toEqual(seen);
    for (const e of tolls(c)) {
      expect(e).toMatchObject({ id: c.f.body.id, body: c.f.body.body, hazard: -1, class: 'none', beat: 'tell' });
      expect(e.pos).toEqual(c.f.body.pos);
    }
  });

  it('a joint that tolls nothing says nothing: with no living guard, and at a joint that is not the rest after W2', () => {
    const c = captain();
    for (const g of c.guards()) g.hp = 0;
    expect(c.beat(c.afterRoar())).toBeNull();
    expect(c.beat(c.afterRoar('opening'))).toBeNull();
    expect(tolls(c)).toEqual([]);
  });

  it('the clapper snap: said on the tick the hit on the clapper counts, once; a hit that does not count says nothing', () => {
    const c = captain();
    const snap = cue(c, SNAP);
    const part = () => c.f.state.enemies.find((e) => e.id === c.bag.clapper)!;
    until(c.f, () => tolling(c), 'the first toll');
    until(c.f, () => clapperOwn(c.f.fight).window > c.f.state.clock.tick, 'the window');
    // A hit from afar: it does not count.
    part().hp -= 1;
    tick(c.f);
    expect(clapperOwn(c.f.fight).rung).toBe(false);
    expect(saidAt(c, snap)).toEqual([]);
    // From inside the circle: it rings.
    ridesInto(c, 0);
    part().hp -= 1;
    tick(c.f);
    expect(clapperOwn(c.f.fight).rung).toBe(true);
    const rang = c.f.state.clock.tick;
    expect(saidAt(c, snap)).toEqual([rang]);
    const loop = c.bag.loop;
    until(c.f, () => c.bag.loop > loop, 'the loop goes on');
    expect(saidAt(c, snap)).toEqual([rang]);
  });
});

describe('Empty-Bank Clapper: a tick of a status is damage and never a hit (BUILD-57 point 4 (a), F2 and F3; l.142 "hit its clapper from inside its circle with any weapon", l.143 "A hit cannot count remotely")', () => {
  const tolling = (c: Captain) => c.bag.attack === EMPTY_BANK_CLAPPER;
  const SNAP = /hits the clapper of the empty bank inside its/;
  const snaps = (c: Captain) => moments(c.f as unknown as BossFixture, momentOf(c.f as unknown as BossFixture, SNAP));
  const part = (c: Captain) => c.f.state.enemies.find((e) => e.id === c.bag.clapper)!;
  const open = (c: Captain) => clapperOwn(c.f.fight).window > c.f.state.clock.tick;
  /** The empty bank of the toll that plays now: the card's own reading of the stands. */
  const emptyNow = (c: Captain): Vec => {
    const banks = bankPlaces(c.f.ctx, c.f.fight);
    return banks[banks.length - 1]!;
  };
  /** A hit on the clapper as boss.damage is handed it and hands it on (role.ts, `hit`): its health lowered, the role told with the hit. */
  const land = (c: Captain, on: Enemy, kind: NonNullable<EnemyHit['kind']>): void => {
    const blow: EnemyHit = { enemyId: on.id, amount: 1, weapon: null, crit: false, kind };
    on.hp -= blow.amount;
    c.f.role.hit!(c.f.state, c.f.ctx, c.f.fight, on, blow.amount, blow);
  };
  const toWindow = (c: Captain) => {
    until(c.f, () => tolling(c), 'the toll');
    until(c.f, () => open(c), 'the window');
  };

  it('F2: the rider inside the circle in the window, a tick of a status comes due on the clapper (the hit that laid it was made from outside and did not count): nothing rings, nothing is said, he does not open, the clapper stays a whole target; a weapon\'s own hit from inside then rings it', () => {
    const c = captain();
    toWindow(c);
    const whole = part(c).hp;
    // The weapon's own hit from afar lays the status: it does not count.
    land(c, part(c), 'direct');
    tick(c.f);
    expect(clapperOwn(c.f.fight).rung).toBe(false);
    expect(part(c).hp).toBe(whole);
    // He rides in; the status ticks, on this tick and the next.
    ridesInto(c, 0);
    for (const _ of [0, 1]) {
      expect(open(c)).toBe(true);
      land(c, part(c), 'status');
      expect(clapperOwn(c.f.fight).rung).toBe(false);
      tick(c.f);
      expect(clapperOwn(c.f.fight).rung).toBe(false);
      expect(snaps(c)).toEqual([]);
      expect(c.f.fight.open).toBe(false);
      expect(part(c).hp).toBe(whole);
      expect(part(c).targetable).toBe(true);
    }
    // A weapon's own hit from inside the circle, of either kind: it rings.
    land(c, part(c), 'area');
    expect(clapperOwn(c.f.fight).rung).toBe(true);
    expect(snaps(c)).toHaveLength(1);
  });

  it('F3: the hit that rang it laid a status; its tick that comes due in the next loop\'s window, the rider inside the circle, rings nothing with no hit; a weapon\'s own hit there rings it', () => {
    const c = captain();
    toWindow(c);
    ridesInto(c, 0);
    land(c, part(c), 'direct');
    expect(clapperOwn(c.f.fight).rung).toBe(true);
    expect(snaps(c)).toHaveLength(1);
    const loop = c.bag.loop;
    until(c.f, () => c.bag.loop > loop, 'the next loop');
    toWindow(c);
    rideTo(c.f, emptyNow(c));
    const whole = part(c).hp;
    expect(clapperOwn(c.f.fight).rung).toBe(false);
    land(c, part(c), 'status');
    tick(c.f);
    expect(clapperOwn(c.f.fight).rung).toBe(false);
    expect(snaps(c)).toHaveLength(1);
    expect(open(c)).toBe(true);
    expect(c.f.fight.open).toBe(false);
    expect(part(c).hp).toBe(whole);
    land(c, part(c), 'direct');
    expect(clapperOwn(c.f.fight).rung).toBe(true);
    expect(snaps(c)).toHaveLength(2);
  });
});
