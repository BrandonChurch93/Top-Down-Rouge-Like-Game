// Platform Crew, the signature of the Frost-Skull War Mammoth (game-plan/boss-cards/LA5-frostpeak-pass.md
// l.131 to l.137): one describe a line of its card, Sees, Happens, Never, the stronger form's line and the
// loop's. Every expected number is read from the data by its name, never from the signature's file.
//
// Two ways: the signature's seams asked as the role asks them, to prove each answer; and the Mammoth's whole
// loop run through the role (the last describe), to prove the answers are played.
//
// Four numbers the card writes with no name are handed in here (the signature's WAITS): the Bolt line's
// time, its range, its width and the crew's arc. Their stand-ins are a time, two lengths and an angle read
// from the data, of no meaning but that they are a time, two lengths and an angle: when the data names the
// card's own, the hand-in goes.
import { describe, expect, it } from 'vitest';
import { bossHelperCap } from '../../../src/data/index';
import { tellSeconds } from '../../../src/sim/boss/role';
import type { Beat, BeatNow, Joint } from '../../../src/sim/boss/role';
import { warlord, warlordOwn } from '../../../src/sim/boss/warlord';
import type { WarlordKit } from '../../../src/sim/boss/warlord';
import { PLATFORM_CREW, PLATFORM_CREW_KEY, crewOwn, platformCrew } from '../../../src/sim/boss/warlord-la5';
import type { CrewGiven } from '../../../src/sim/boss/warlord-la5';
import { NEAR, at, inside, phaseLog, rideTo, roleFixture, standing, tick, until } from './role-helpers';
import type { RoleFixture } from './role-helpers';
import { radians } from './helpers';

type F = RoleFixture<WarlordKit>;
type Capsule = { kind: 'capsule'; x0: number; y0: number; x1: number; y1: number; r: number };
/** The Pass. */
const LAND = platformCrew().land;
const DATA = roleFixture((frame) => warlord(frame, []), 'Warlord', false, LAND).data;
const n = (name: Parameters<F['data']['number']>[0]) => DATA.number(name);
/** The stand-ins (see the head). */
const GIVEN: Required<CrewGiven> = {
  boltTellS: n('goldthief.plunge_tell_s'),
  boltLenL: n('greatroc.gust_len_L'),
  boltWideL: n('rider_body_radius_L'),
  arcDeg: n('queen.meal.cone_deg'),
};
const HALF = radians(GIVEN.arcDeg) / 2;
/** Loops enough for the calls to fill the cap with no guard felled: as many as the cap has places. */
const LOOPS = bossHelperCap('Warlord');
const RATTLE = { openS: n('mammoth.platform_stagger_s'), coins: 0, skip: 0, slowTo: null };
/** The turn from one way to another, the short way round. */
const turn = (from: number, to: number) => Math.atan2(Math.sin(to - from), Math.cos(to - from));

/** The Mammoth: the Warlord's role with the Pass's signature. */
function mammoth(given: CrewGiven = GIVEN, strong = false, land = LAND) {
  const sign = platformCrew(given);
  const f: F = roleFixture((frame) => warlord(frame, [sign]), 'Warlord', strong, land);
  f.answer = () => true;
  const seams = sign.seams;
  return {
    f,
    sign,
    bag: warlordOwn(f.fight),
    after: (last: string, nth = 1, loop = 0): Joint => ({ next: 'rest', last, nth, step: 0, loop }),
    beat: (joint: Joint) => seams.beat!(f.state, f.ctx, f.fight, f.body, joint),
    hit: (now: BeatNow | null) => seams.hit!(f.state, f.ctx, f.fight, f.body, 1, now),
    riders: () => seams.riders!(f.state, f.ctx, f.fight, f.body),
  };
}
type Mammoth = ReturnType<typeof mammoth>;
const now = (m: Mammoth, phase: BeatNow['phase'] = 'recovery', name = PLATFORM_CREW): BeatNow => {
  const t = m.f.state.clock.tick;
  return { name, phase, from: t, until: t + 1, began: t };
};
/** The Mammoth at the ring's middle, facing a way; the rider a turn off its facing, some of its widths off. */
function facing(way: number, riderTurn: number, given: CrewGiven = GIVEN, strong = false): Mammoth {
  const m = mammoth(given, strong);
  const ring = m.f.fight.ring!;
  m.f.body.pos.x = ring.x;
  m.f.body.pos.y = ring.y;
  m.bag.aim = way;
  ridesRound(m, riderTurn);
  return m;
}
const ridesRound = (m: Mammoth, riderTurn: number) => rideTo(m.f, at(m.f.body.pos, m.bag.aim + riderTurn, m.f.body.radius * 4));
/** The two rails: the rim of its body a quarter turn to either side of its facing. */
const rails = (m: Mammoth) => [-1, 1].map((side) => at(m.f.body.pos, m.bag.aim + (side * Math.PI) / 2, m.f.body.radius));
const linesOf = (beat: Beat) => beat.marks.map((mark) => mark.shape as Capsule);
const wayOf = (c: Capsule) => Math.atan2(c.y1 - c.y0, c.x1 - c.x0);

describe('Platform Crew: its place', () => {
  it('is the Warlord\'s signature of land 5, under its own key, and lays its state there at the fight\'s start', () => {
    const m = mammoth();
    expect(m.sign).toMatchObject({ land: LAND, role: 'Warlord', name: PLATFORM_CREW, key: PLATFORM_CREW_KEY });
    expect(crewOwn(m.f.fight)).toEqual({ served: '', lines: [], rattled: -1, silenced: false });
    expect(JSON.parse(JSON.stringify(m.f.fight.own[PLATFORM_CREW_KEY]))).toEqual(m.f.fight.own[PLATFORM_CREW_KEY]);
  });

  it('with any hand-in missing it is off whole: no crew beat after W1', () => {
    for (const missing of ['boltTellS', 'boltLenL', 'boltWideL', 'arcDeg'] as const) {
      const given: CrewGiven = { ...GIVEN };
      delete given[missing];
      const m = mammoth(given);
      expect(m.beat(m.after('call')), missing).toBeNull();
      expect(crewOwn(m.f.fight).served, missing).toBe('');
    }
  });

  it.todo('the Bolt line\'s 0.90 s, 5.0 L and 0.25 L and the arc\'s 240 deg by their own names: the card writes them with no name (LA5 l.132; asked of the data agent)');
});

describe('Platform Crew, Sees (LA5 l.132)', () => {
  it('two Bolt lines, a Hit each, one from each rail toward the rider: the handed range and width, told the handed time, before what follows', () => {
    for (const way of [0, Math.PI / 3, -Math.PI / 2]) {
      const m = facing(way, 0);
      const beat = m.beat(m.after('call'))!;
      expect(beat.name).toBe(PLATFORM_CREW);
      expect(beat.instead).toBe(false);
      expect(beat.tellS).toBe(GIVEN.boltTellS);
      expect(beat.openS).toBe(0);
      expect(beat.clearOf).toBeNull();
      expect(beat.by).toBe(m.f.body.id);
      expect(beat.face).toBeNull();
      expect(beat.helpers).toBeNull();
      expect(beat.marks).toHaveLength(rails(m).length);
      const rider = m.f.state.rider.pos;
      linesOf(beat).forEach((line, k) => {
        const rail = rails(m)[k]!;
        expect(beat.marks[k]!.class).toBe('Hit');
        expect(line.kind).toBe('capsule');
        expect(line.x0).toBeCloseTo(rail.x, 12);
        expect(line.y0).toBeCloseTo(rail.y, 12);
        expect(Math.hypot(line.x1 - line.x0, line.y1 - line.y0)).toBeCloseTo(GIVEN.boltLenL, 12);
        expect(line.r).toBe(GIVEN.boltWideL / 2);
        expect(turn(wayOf(line), Math.atan2(rider.y - rail.y, rider.x - rail.x))).toBeCloseTo(0, 12);
        expect(inside(line, rider)).toBe(true);
        expect(crewOwn(m.f.fight).lines[k]).toBeCloseTo(wayOf(line), 12);
      });
    }
  });

  it('across the arc and never behind the rump: wherever the rider is, each line lies in the handed arc about its facing; a rider in the blind spot is on no line', () => {
    const steps = 24;
    let behind = 0;
    for (let k = 0; k < steps; k++) {
      const riderTurn = turn(0, (k * 2 * Math.PI) / steps);
      const m = facing(Math.PI / 5, riderTurn);
      const beat = m.beat(m.after('call'))!;
      const rider = m.f.state.rider.pos;
      linesOf(beat).forEach((line, r) => {
        const off = turn(m.bag.aim, wayOf(line));
        expect(Math.abs(off)).toBeLessThanOrEqual(HALF * (1 + NEAR));
        const rail = rails(m)[r]!;
        const want = turn(m.bag.aim, Math.atan2(rider.y - rail.y, rider.x - rail.x));
        if (Math.abs(want) <= HALF) {
          expect(off).toBeCloseTo(want, 12);
        } else {
          // Turned to the arc's nearer edge.
          expect(off).toBeCloseTo(want < 0 ? -HALF : HALF, 12);
          expect(inside(line, rider)).toBe(false);
        }
      });
      if (Math.abs(riderTurn) > HALF + Math.PI / 2) behind += 1;
    }
    expect(behind).toBeGreaterThan(0);
  });

  it('"inserted after W1 and W2": after a call and after a roar, after no other attack, not at a loop\'s start, not after itself', () => {
    const m = facing(0, 0);
    for (const last of ['', 'reave', 'muster', PLATFORM_CREW]) expect(m.beat(m.after(last)), last).toBeNull();
    expect(m.beat(m.after('call'))?.name).toBe(PLATFORM_CREW);
    expect(m.beat(m.after('roar'))?.name).toBe(PLATFORM_CREW);
  });

  it('once after each: the same attack\'s later joints get none; the loop\'s second call and the next loop\'s first get their own', () => {
    const m = facing(0, 0);
    expect(m.beat(m.after('call'))).not.toBeNull();
    expect(m.beat(m.after('call'))).toBeNull();
    expect(m.beat({ ...m.after('call'), next: 'roar' })).toBeNull();
    expect(m.beat(m.after('call', 2))).not.toBeNull();
    expect(m.beat(m.after('call', 2))).toBeNull();
    expect(m.beat(m.after('call', 1, 1))).not.toBeNull();
    expect(m.beat(m.after('call', 2, 1))).not.toBeNull();
  });

  it('the two Javelineers are counted in the Warlord\'s cap (LA5 l.132): a place of it a rail', () => {
    const m = facing(0, 0);
    expect(m.riders()).toBe(rails(m).length);
    expect(m.riders()).toBeLessThan(m.f.kit.helperCap);
  });

  it('with any hand-in missing there is no crew, and no place of the cap is kept for it', () => {
    for (const missing of ['boltTellS', 'boltLenL', 'boltWideL', 'arcDeg'] as const) {
      const given: CrewGiven = { ...GIVEN };
      delete given[missing];
      expect(mammoth(given).riders(), missing).toBe(0);
    }
  });
});

describe('Platform Crew, Happens (LA5 l.133), Can do (l.134)', () => {
  it('the throw: each line is spent by its first hit, live the role\'s least strike; the recovery is what mammoth.crew_window_s leaves of the Bolt line\'s time', () => {
    const m = facing(0, 0);
    const beat = m.beat(m.after('call'))!;
    for (const mark of beat.marks) expect(mark.once).toBe(true);
    expect(beat.strikeS).toBe(0);
    expect(beat.recoveryS).toBe(n('mammoth.crew_window_s') - GIVEN.boltTellS);
    expect(beat.recoveryS).toBeGreaterThan(0);
  });

  it('a hit from its rump or from either flank while the crew recovers rattles the platform: open mammoth.platform_stagger_s, and the crew is silenced', () => {
    for (const riderTurn of [Math.PI, Math.PI / 2, -Math.PI / 2, Math.PI / 4 + NEAR, -Math.PI / 4 - NEAR]) {
      const m = facing(Math.PI / 7, riderTurn);
      expect(m.hit(now(m)), `${riderTurn}`).toEqual(RATTLE);
      expect(crewOwn(m.f.fight)).toMatchObject({ rattled: m.bag.loop, silenced: true });
    }
  });

  it('a hit from before its tusks rattles nothing', () => {
    for (const riderTurn of [0, Math.PI / 4 - NEAR, -Math.PI / 4 + NEAR]) {
      const m = facing(Math.PI / 7, riderTurn);
      expect(m.hit(now(m)), `${riderTurn}`).toBeNull();
      expect(crewOwn(m.f.fight)).toMatchObject({ rattled: -1, silenced: false });
    }
  });

  it('only "during that 0.60 s window": not in the Bolt line\'s time, not in the throw, not in another beat, not with no beat under way', () => {
    const m = facing(0, Math.PI);
    expect(m.hit(now(m, 'tell'))).toBeNull();
    expect(m.hit(now(m, 'strike'))).toBeNull();
    expect(m.hit(now(m, 'recovery', 'another beat'))).toBeNull();
    expect(m.hit(null)).toBeNull();
    expect(crewOwn(m.f.fight).silenced).toBe(false);
    expect(m.hit(now(m))).toEqual(RATTLE);
  });

  it('"at most once per loop": a second hit in the same loop rattles nothing; in the next loop it does again', () => {
    const m = facing(0, Math.PI);
    expect(m.hit(now(m))).toEqual(RATTLE);
    expect(m.hit(now(m))).toBeNull();
    m.bag.loop += 1;
    expect(m.hit(now(m))).toEqual(RATTLE);
    expect(crewOwn(m.f.fight).rattled).toBe(m.bag.loop);
  });

  it('"miss their next crew beat": the silenced crew has no beat after the next W1 or W2, and has its beat again after the one that follows', () => {
    const m = facing(0, Math.PI);
    expect(m.beat(m.after('call'))).not.toBeNull();
    expect(m.hit(now(m))).toEqual(RATTLE);
    expect(m.beat(m.after('roar'))).toBeNull();
    expect(crewOwn(m.f.fight).silenced).toBe(false);
    // The missed beat is missed whole: the roar's later joint gets none either.
    expect(m.beat({ ...m.after('roar'), next: 'call' })).toBeNull();
    expect(m.beat(m.after('call', 2))).not.toBeNull();
  });
});

describe('Platform Crew, Never (LA5 l.135)', () => {
  it('never fires a javelin without the full Bolt line: the lines are danger marks of the beat, told its whole tell', () => {
    const m = facing(0, 0);
    const beat = m.beat(m.after('roar'))!;
    expect(beat.tellS).toBe(GIVEN.boltTellS);
    expect(beat.marks.every((mark) => mark.class !== null)).toBe(true);
  });

  it('never exceeds the Warlord\'s cap of helpers, the two on the platform and the rest on the ground: with no guard ever felled the role calls up to the cap less the rails, and no more; with no crew, up to the whole cap', () => {
    const most = (m: Mammoth) => {
      let top = 0;
      until(m.f, () => {
        top = Math.max(top, m.f.state.enemies.filter((e) => e.form === 'helper' && !e.gone).length);
        return m.bag.loop > LOOPS;
      }, 'the loops');
      return top;
    };
    for (const strong of [false, true]) {
      const crewed = mammoth(GIVEN, strong);
      const cap = crewed.f.kit.helperCap;
      expect(most(crewed)).toBe(cap - rails(crewed).length);
      expect(most(mammoth({}, strong))).toBe(cap);
    }
  });
});

describe('Platform Crew, the stronger form (LA5 l.136)', () => {
  it('the Dread Mammoth Bull\'s crew throws the same, after W1 and W2 and not after the Shieldwall March', () => {
    const m = facing(0, 0, GIVEN, true);
    expect(m.bag.strong).toBe(true);
    expect(m.beat(m.after('muster'))).toBeNull();
    const beat = m.beat(m.after('call'))!;
    expect(beat.marks).toHaveLength(rails(m).length);
    expect(beat.tellS).toBe(GIVEN.boltTellS);
    ridesRound(m, Math.PI);
    expect(m.hit(now(m))).toEqual(RATTLE);
  });
});

describe('Platform Crew, through the role (LA5 l.137)', () => {
  const crewing = (m: Mammoth) => m.bag.phase === 'beat' && m.bag.attack === PLATFORM_CREW;
  const bolts = (m: Mammoth) => standing(m.f).filter((h) => h.attack === PLATFORM_CREW);
  /** The rider fells every guard on the ground, so that the cap never shapes the loop (a full cap skips a call). */
  const fellGuards = (m: Mammoth) => {
    for (const e of m.f.state.enemies) {
      if (e.form !== 'helper' || e.gone) continue;
      e.hp = 0;
      e.gone = true;
    }
  };
  const line = (log: ReturnType<typeof phaseLog>) => log.map((l) => `${l.phase}/${l.attack}/${l.loop}:${l.ticks}`);

  it('"so the crew never overlaps a Mammoth tell", "never overrides boss_rest_by_land_s": the loop with the crew is the loop without it, each part as long, with a crew beat after each W1 and each W2', () => {
    for (const strong of [false, true]) {
      const crewed = mammoth(GIVEN, strong);
      const bare = mammoth({}, strong);
      // The crew holds two places of the cap (l.132), so a loop with every guard left standing is not the
      // same loop: here the guards are felled as they come, in both, and only the crew's beats differ.
      const loopsOf = (m: Mammoth) => phaseLog(m.f, () => {
        fellGuards(m);
        return m.bag.loop > 1;
      });
      const withCrew = loopsOf(crewed);
      const without = loopsOf(bare);
      const beats = withCrew.filter((l) => l.phase === 'beat');
      expect(beats.every((l) => l.attack === PLATFORM_CREW)).toBe(true);
      expect(line(withCrew.filter((l) => l.phase !== 'beat'))).toEqual(line(without));
      // After each W1 and each W2: as many beats as the two were played, each right after its recovery.
      const played = without.filter((l) => l.phase === 'recovery' && (l.attack === 'call' || l.attack === 'roar'));
      expect(played.length).toBeGreaterThan(0);
      expect(beats).toHaveLength(played.length);
      withCrew.forEach((l, k) => {
        if (l.phase !== 'beat') return;
        const before = withCrew[k - 1]!;
        expect(before.phase).toBe('recovery');
        expect(['call', 'roar']).toContain(before.attack);
      });
      expect(without.some((l) => l.phase === 'rest' && l.ticks === bare.f.ctx.ticks(bare.f.kit.restS))).toBe(true);
    }
  });

  it('the beat: two lines told the whole Bolt line\'s time, live one tick, gone; then the crew recovers; mammoth.crew_window_s and the throw\'s tick in all', () => {
    const m = mammoth();
    until(m.f, () => crewing(m), 'the first crew beat');
    const from = m.f.state.clock.tick;
    const tell = m.f.ctx.ticks(tellSeconds(m.f.data, m.bag, GIVEN.boltTellS));
    const facingThen = m.bag.aim;
    const laid = bolts(m).map((h) => JSON.stringify(h.shape));
    expect(laid).toHaveLength(2);
    until(m.f, () => {
      if (m.f.state.clock.tick - from >= tell) return true;
      expect(bolts(m).map((h) => h.phase)).toEqual(['tell', 'tell']);
      // Locked: the rider rides off and the lines stay.
      ridesRound(m, Math.PI);
      expect(bolts(m).map((h) => JSON.stringify(h.shape))).toEqual(laid);
      return false;
    }, 'the Bolt line\'s time');
    expect(bolts(m).map((h) => h.phase)).toEqual(['live', 'live']);
    expect(bolts(m).every((h) => h.once && h.class === 'Hit' && h.ownerId === m.f.body.id)).toBe(true);
    tick(m.f);
    expect(bolts(m)).toHaveLength(0);
    const throwAt = m.f.state.clock.tick;
    until(m.f, () => !crewing(m), 'the beat\'s end');
    expect(m.f.state.clock.tick - throwAt).toBe(m.f.ctx.ticks(n('mammoth.crew_window_s') - GIVEN.boltTellS));
    expect(m.f.state.clock.tick - from).toBe(tell + 1 + m.f.ctx.ticks(n('mammoth.crew_window_s') - GIVEN.boltTellS));
    expect(m.bag.aim).toBe(facingThen);
    expect(m.f.fight.open).toBe(false);
  });

  it('a hit on its rump while the crew recovers: it stands open mammoth.platform_stagger_s, the crew misses its next beat and throws again at the one after; a second rattle in the loop earns nothing', () => {
    const m = mammoth();
    until(m.f, () => crewing(m), 'the first crew beat');
    until(m.f, () => bolts(m).length === 0, 'the throw is over');
    // The first call's guards are felled: the loop's second W1 has room under the cap the crew shares.
    fellGuards(m);
    const home = { ...m.f.state.rider.pos };
    ridesRound(m, Math.PI);
    const loop = m.bag.loop;
    m.f.role.hit!(m.f.state, m.f.ctx, m.f.fight, m.f.body, 1);
    expect(m.f.fight.open).toBe(true);
    // He rides off again, out of the Reave's reach: the loop's third place is its second W1.
    rideTo(m.f, home);
    const from = m.f.state.clock.tick;
    until(m.f, () => !m.f.fight.open, 'the stagger ends');
    expect(m.f.state.clock.tick - from).toBe(m.f.ctx.ticks(n('mammoth.platform_stagger_s')));
    expect(crewOwn(m.f.fight)).toMatchObject({ rattled: loop, silenced: true });
    // W2 plays with no crew beat after it.
    const log = phaseLog(m.f, () => crewing(m) || m.bag.loop > loop);
    expect(m.bag.loop).toBe(loop);
    expect(log.some((l) => l.attack === 'roar' && l.phase === 'recovery')).toBe(true);
    expect(log.filter((l) => l.attack === 'call')).toHaveLength(2);
    expect(crewOwn(m.f.fight).silenced).toBe(false);
    // The crew of the loop's second W1 throws; a hit on the rump in its recovery is the loop's second.
    until(m.f, () => bolts(m).length === 0, 'the second throw is over');
    ridesRound(m, Math.PI);
    m.f.role.hit!(m.f.state, m.f.ctx, m.f.fight, m.f.body, 1);
    expect(crewing(m)).toBe(true);
    expect(m.f.fight.open).toBe(false);
    expect(crewOwn(m.f.fight).silenced).toBe(false);
  });

  it('a hit from before its tusks while the crew recovers, and a hit on its rump in the Bolt line\'s time: the beat goes on', () => {
    const m = mammoth();
    until(m.f, () => crewing(m), 'the first crew beat');
    ridesRound(m, Math.PI);
    m.f.role.hit!(m.f.state, m.f.ctx, m.f.fight, m.f.body, 1);
    expect(m.f.fight.open).toBe(false);
    until(m.f, () => bolts(m).length === 0, 'the throw is over');
    ridesRound(m, 0);
    m.f.role.hit!(m.f.state, m.f.ctx, m.f.fight, m.f.body, 1);
    expect(m.f.fight.open).toBe(false);
    expect(crewing(m)).toBe(true);
    expect(crewOwn(m.f.fight).silenced).toBe(false);
  });

  it('in another land the same Warlord has no crew', () => {
    const m = mammoth(GIVEN, false, LAND - 1);
    const log = phaseLog(m.f, () => m.bag.loop > 0);
    expect(log.some((l) => l.phase === 'beat')).toBe(false);
    expect(log.some((l) => l.attack === 'call')).toBe(true);
  });
});
