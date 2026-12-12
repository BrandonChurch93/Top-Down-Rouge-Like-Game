// Platform Crew, the signature of the Frost-Skull War Mammoth (game-plan/boss-cards/LA5-frostpeak-pass.md
// l.131 to l.137): one describe a line of its card, Sees, Happens, Never, the stronger form's line and the
// loop's. Every expected number is read from the data by its name, never from the signature's file.
//
// Two ways: the signature's seams asked as the role asks them, to prove each answer; and the Mammoth's whole
// loop run through the role (the last describe), to prove the answers are played.
import { describe, expect, it, vi } from 'vitest';
import { bossHelperCap } from '../../../src/data/index';
import type { EnemyHit } from '../../../src/sim/contract/index';
import { tellSeconds } from '../../../src/sim/boss/role';
import type { Beat, BeatNow, Joint } from '../../../src/sim/boss/role';
import { warlord, warlordOwn } from '../../../src/sim/boss/warlord';
import type { WarlordKit } from '../../../src/sim/boss/warlord';
import { PLATFORM_CREW, PLATFORM_CREW_KEY, crewOwn, platformCrew } from '../../../src/sim/boss/warlord-la5';
import { NEAR, at, inside, phaseLog, rideTo, roleFixture, standing, tick, until } from './role-helpers';
import type { RoleFixture } from './role-helpers';
import { TEST_WEAPON, momentOf, moments, radians } from './helpers';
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
type Capsule = { kind: 'capsule'; x0: number; y0: number; x1: number; y1: number; r: number };
/** The Pass. */
const LAND = platformCrew().land;
const DATA = roleFixture((frame) => warlord(frame, []), 'Warlord', false, LAND).data;
const n = (name: Parameters<F['data']['number']>[0]) => DATA.number(name);
/** The Bolt line's time, range and width and the crew's arc (LA5 l.132), by their names. */
const BOLT_TELL = n('mammoth.crew_bolt_tell_s');
const BOLT_LEN = n('mammoth.crew_bolt_len_L');
const BOLT_WIDE = n('mammoth.crew_bolt_wide_L');
const HALF = radians(n('mammoth.crew_arc_deg')) / 2;
/** Loops enough for the calls to fill the cap with no guard felled: as many as the cap has places. */
const LOOPS = bossHelperCap('Warlord');
/** The Warlord's own words for W1 and W2 (warlord.ts): the crew's beat follows these. */
const AFTER: readonly string[] = ['call', 'roar'];
const RATTLE = { openS: n('mammoth.platform_stagger_s'), coins: 0, skip: 0, slowTo: null };
/** The turn from one way to another, the short way round. */
const turn = (from: number, to: number) => Math.atan2(Math.sin(to - from), Math.cos(to - from));

/** The Mammoth: the Warlord's role with the Pass's signature. */
function mammoth(strong = false, land = LAND, crew = true) {
  const sign = platformCrew();
  // `crew` false: the Warlord's own loop in the same land, with no signature, to hold the crewed loop against.
  const f: F = roleFixture((frame) => warlord(frame, crew ? [sign] : []), 'Warlord', strong, land);
  f.answer = () => true;
  const seams = sign.seams;
  return {
    f,
    sign,
    bag: warlordOwn(f.fight),
    after: (last: string, nth = 1, loop = 0): Joint => ({ next: 'rest', last, nth, step: 0, loop }),
    beat: (joint: Joint) => seams.beat!(f.state, f.ctx, f.fight, f.body, joint),
    // `blow`: the hit itself, the last word of the seam (beat.ts, BeatSeams.hit); absent where the frame hands none.
    hit: (now: BeatNow | null, blow?: EnemyHit) => seams.hit!(f.state, f.ctx, f.fight, f.body, 1, now, blow),
    riders: () => seams.riders!(f.state, f.ctx, f.fight, f.body),
  };
}
type Mammoth = ReturnType<typeof mammoth>;
const now = (m: Mammoth, phase: BeatNow['phase'] = 'recovery', name = PLATFORM_CREW): BeatNow => {
  const t = m.f.state.clock.tick;
  return { name, phase, from: t, until: t + 1, began: t };
};
/** The Mammoth at the ring's middle, facing a way; the rider a turn off its facing, some of its widths off. */
function facing(way: number, riderTurn: number, strong = false): Mammoth {
  const m = mammoth(strong);
  const ring = m.f.fight.ring!;
  m.f.body.pos.x = ring.x;
  m.f.body.pos.y = ring.y;
  m.bag.aim = way;
  ridesRound(m, riderTurn);
  return m;
}
const ridesRound = (m: Mammoth, riderTurn: number) => rideTo(m.f, at(m.f.body.pos, m.bag.aim + riderTurn, m.f.body.radius * 4));
/** A weapon's hit on it as the frame hands it: with no place and no kind, as a hit made before contract 2. */
const bare = (m: Mammoth): EnemyHit => ({ enemyId: m.f.body.id, amount: m.f.body.maxHp, weapon: TEST_WEAPON, crit: false });
/**
 * A direct hit that comes from a place a turn off its facing, as far off as `ridesRound` puts the rider
 * (EnemyHit.from, contract 2: a body of a weapon that flies or turns on its own).
 */
const blowFrom = (m: Mammoth, blowTurn: number): EnemyHit => ({ ...bare(m), kind: 'direct', from: at(m.f.body.pos, m.bag.aim + blowTurn, m.f.body.radius * 4) });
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
});

describe('Platform Crew, Sees (LA5 l.132)', () => {
  it('two Bolt lines, a Hit each, one from each rail toward the rider: mammoth.crew_bolt_len_L long and mammoth.crew_bolt_wide_L wide, told mammoth.crew_bolt_tell_s, before what follows', () => {
    for (const way of [0, Math.PI / 3, -Math.PI / 2]) {
      const m = facing(way, 0);
      const beat = m.beat(m.after('call'))!;
      expect(beat.name).toBe(PLATFORM_CREW);
      expect(beat.instead).toBe(false);
      expect(beat.tellS).toBe(BOLT_TELL);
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
        expect(Math.hypot(line.x1 - line.x0, line.y1 - line.y0)).toBeCloseTo(BOLT_LEN, 12);
        expect(line.r).toBe(BOLT_WIDE / 2);
        expect(turn(wayOf(line), Math.atan2(rider.y - rail.y, rider.x - rail.x))).toBeCloseTo(0, 12);
        expect(inside(line, rider)).toBe(true);
        expect(crewOwn(m.f.fight).lines[k]).toBeCloseTo(wayOf(line), 12);
      });
    }
  });

  it('across the arc and never behind the rump: wherever the rider is, each line lies in mammoth.crew_arc_deg about its facing; a rider in the blind spot is on no line', () => {
    const steps = 24;
    let behind = 0;
    for (let k = 0; k < steps; k++) {
      const riderTurn = turn(0, (k * 2 * Math.PI) / steps);
      const m = facing(Math.PI / 5, riderTurn);
      const beat = m.beat(m.after('call'))!;
      const rider = m.f.state.rider.pos;
      let turned = 0;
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
          turned += 1;
        }
      });
      // The blind spot behind the rump: neither rail can turn to him.
      if (turned === rails(m).length) {
        expect(Math.abs(riderTurn)).toBeGreaterThan(HALF);
        behind += 1;
      }
    }
    expect(behind).toBeGreaterThan(0);
    expect(behind).toBeLessThan(steps);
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
});

describe('Platform Crew, Happens (LA5 l.133), Can do (l.134)', () => {
  it('the throw: each line is spent by its first hit, live the role\'s least strike; the recovery is what mammoth.crew_window_s leaves of the Bolt line\'s time', () => {
    const m = facing(0, 0);
    const beat = m.beat(m.after('call'))!;
    for (const mark of beat.marks) expect(mark.once).toBe(true);
    expect(beat.strikeS).toBe(0);
    expect(beat.recoveryS).toBe(n('mammoth.crew_window_s') - BOLT_TELL);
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

  // "lands a hit on the Mammoth's flank or rump" (l.133) is where the BLOW falls. The seam is told the hit with the
  // place it comes from (beat.ts, BeatSeams.hit; the keeper's row O2432), and the contract reads it (hits.ts, hitOrigin).
  it('the flank or the rump is the blow\'s, not the rider\'s: a hit that comes from its rump or from either flank rattles the platform while he rides before its tusks', () => {
    for (const blowTurn of [Math.PI, Math.PI / 2, -Math.PI / 2, Math.PI / 4 + NEAR, -Math.PI / 4 - NEAR]) {
      const m = facing(Math.PI / 7, 0);
      expect(m.hit(now(m), blowFrom(m, blowTurn)), `${blowTurn}`).toEqual(RATTLE);
      expect(crewOwn(m.f.fight)).toMatchObject({ rattled: m.bag.loop, silenced: true });
    }
  });

  it('a hit that comes from before its tusks rattles nothing while he rides at its rump', () => {
    for (const blowTurn of [0, Math.PI / 4 - NEAR, -Math.PI / 4 + NEAR]) {
      const m = facing(Math.PI / 7, Math.PI);
      expect(m.hit(now(m), blowFrom(m, blowTurn)), `${blowTurn}`).toBeNull();
      expect(crewOwn(m.f.fight)).toMatchObject({ rattled: -1, silenced: false });
    }
  });

  it('a strike that says its kind and has no place on the ground falls on no flank: it rattles nothing', () => {
    const m = facing(Math.PI / 7, Math.PI);
    expect(m.hit(now(m), { ...bare(m), kind: 'direct' })).toBeNull();
    expect(crewOwn(m.f.fight)).toMatchObject({ rattled: -1, silenced: false });
  });

  it('a hit that says neither a place nor a kind is read from where the rider is, as it was', () => {
    const rump = facing(Math.PI / 7, Math.PI);
    expect(rump.hit(now(rump), bare(rump))).toEqual(RATTLE);
    const tusks = facing(Math.PI / 7, 0);
    expect(tusks.hit(now(tusks), bare(tusks))).toBeNull();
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

  // HIS RULING (the manager, BUILD-37 7 (d), Dec 3, 2026, 10:45 PM MT): "the missed beat's 1.5 s passes, with
  // the crew silent. The beat is a timer of its own (l.132, l.137), and what the rattle takes is the crew's
  // part in it, not the beat (l.134 silencing the crew for the next beat). So in a silent beat: no Bolt
  // line, no throw, no rattle window, and the loop keeps its length."
  it('"miss their next crew beat": after the next W1 or W2 the silenced crew\'s beat is a silent one, as long, with no Bolt line and no rattle window; the crew has its beat again after the W that follows', () => {
    const m = facing(0, Math.PI);
    const thrown = m.beat(m.after('call'))!;
    expect(thrown.marks).toHaveLength(2);
    expect(m.hit(now(m))).toEqual(RATTLE);
    const silent = m.beat(m.after('roar'))!;
    expect(silent).not.toBeNull();
    expect(crewOwn(m.f.fight).silenced).toBe(false);
    // No line, and no beat of the crew's name: nothing of it is told, thrown or said.
    expect(silent.marks).toEqual([]);
    expect(silent.name).not.toBe(PLATFORM_CREW);
    expect(crewOwn(m.f.fight).lines).toEqual([]);
    // The timer's own time: the Bolt line's, the throw's tick and the crew's recovery, as the thrown beat's.
    expect(silent).toMatchObject({ tellS: thrown.tellS, recoveryS: thrown.recoveryS, openS: 0, instead: false, face: null, helpers: null, clearOf: null });
    expect(m.f.ctx.ticks(silent.strikeS)).toBe(1);
    // No rattle window in it: a hit on the rump in its recovery rattles nothing, in the next loop either.
    m.bag.loop += 1;
    expect(m.hit(now(m, 'recovery', silent.name))).toBeNull();
    expect(crewOwn(m.f.fight)).toMatchObject({ silenced: false });
    m.bag.loop -= 1;
    // One silent beat for the W: the roar's later joint gets none.
    expect(m.beat({ ...m.after('roar'), next: 'call' })).toBeNull();
    expect(m.beat(m.after('call', 2))!.marks).toHaveLength(2);
  });
});

describe('Platform Crew, Never (LA5 l.135)', () => {
  it('never fires a javelin without the full Bolt line: the lines are danger marks of the beat, told its whole tell', () => {
    const m = facing(0, 0);
    const beat = m.beat(m.after('roar'))!;
    expect(beat.tellS).toBe(BOLT_TELL);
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
      const crewed = mammoth(strong);
      const cap = crewed.f.kit.helperCap;
      expect(most(crewed)).toBe(cap - rails(crewed).length);
      expect(most(mammoth(strong, LAND, false))).toBe(cap);
    }
  });
});

describe('Platform Crew, the stronger form (LA5 l.136)', () => {
  it('the Dread Mammoth Bull\'s crew throws the same, after W1 and W2 and not after the Shieldwall March', () => {
    const m = facing(0, 0, true);
    expect(m.bag.strong).toBe(true);
    expect(m.beat(m.after('muster'))).toBeNull();
    const beat = m.beat(m.after('call'))!;
    expect(beat.marks).toHaveLength(rails(m).length);
    expect(beat.tellS).toBe(BOLT_TELL);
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
  /** The ticks a moment was said on: the moment the data keys to the Mammoth whose cue the plan words so (game-plan/sound/cues.tsv). */
  const saidOf = (m: Mammoth, words: RegExp) => moments(m.f as unknown as BossFixture, momentOf(m.f as unknown as BossFixture, words)).map((e) => e.tick);

  it('"so the crew never overlaps a Mammoth tell", "never overrides boss_rest_by_land_s": the loop with the crew is the loop without it, each part as long, with a crew beat after each W1 and each W2', () => {
    for (const strong of [false, true]) {
      const crewed = mammoth(strong);
      const bare = mammoth(strong, LAND, false);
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
    const tell = m.f.ctx.ticks(tellSeconds(m.f.data, m.bag, BOLT_TELL));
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
    expect(m.f.state.clock.tick - throwAt).toBe(m.f.ctx.ticks(n('mammoth.crew_window_s') - BOLT_TELL));
    expect(m.f.state.clock.tick - from).toBe(tell + 1 + m.f.ctx.ticks(n('mammoth.crew_window_s') - BOLT_TELL));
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

  /** Runs to a crew beat's recovery, strikes the rump there and rides off again: whether the Mammoth stands open for it. */
  const rattle = (m: Mammoth) => {
    until(m.f, () => crewing(m), 'a crew beat');
    until(m.f, () => bolts(m).length === 0, 'the throw is over');
    fellGuards(m);
    const home = { ...m.f.state.rider.pos };
    ridesRound(m, Math.PI);
    m.f.role.hit!(m.f.state, m.f.ctx, m.f.fight, m.f.body, 1);
    const open = m.f.fight.open;
    rideTo(m.f, home);
    return open;
  };
  /** The loop from here to the next crew beat, or to the loop's end where no beat comes; the guards felled as they come. */
  const toNextBeat = (m: Mammoth) => {
    const loop = m.bag.loop;
    return phaseLog(m.f, () => {
      fellGuards(m);
      return crewing(m) || m.bag.loop > loop;
    });
  };

  // THE LEAD'S PICK (work/lead/to-manager/mail-13.md, 1 (c), on the manager's ASK of BUILD-32 2 (c); l.133
  // "miss their next crew beat", "at most once per loop"): "The silence is not tied to the loop, so the beat
  // missed is THE NEXT LOOP'S FIRST; 'at most once per loop' is counted by the loop the rattle fell in, so the
  // new loop may be rattled again at a crew beat it still has; no rattle is lost and none is carried twice."
  it('a rattle at the loop\'s last crew beat: the beat missed is the next loop\'s first; the new loop is rattled again at a beat it still has; no rattle is lost and none is carried twice', () => {
    for (const strong of [false, true]) {
      // How many crew beats a loop of this Mammoth has: counted on a twin that is never rattled.
      const twin = mammoth(strong);
      const whole = phaseLog(twin.f, () => {
        fellGuards(twin);
        return twin.bag.loop > 0;
      });
      const beatsALoop = whole.filter((l) => l.phase === 'beat' && l.attack === PLATFORM_CREW).length;
      expect(beatsALoop).toBeGreaterThan(1);

      const m = mammoth(strong);
      const loop = m.bag.loop;
      // To the loop's last crew beat, the others left alone.
      for (let k = 1; k < beatsALoop; k++) {
        until(m.f, () => {
          fellGuards(m);
          return crewing(m);
        }, 'a crew beat');
        until(m.f, () => !crewing(m), 'its end');
      }
      expect(rattle(m), `the loop's last beat rattles, strong ${strong}`).toBe(true);
      expect(m.bag.loop).toBe(loop);
      expect(crewOwn(m.f.fight)).toMatchObject({ rattled: loop, silenced: true });
      // Nothing of this loop is left for the crew: the loop ends, and the next loop's first W1 has no beat.
      const rest = toNextBeat(m);
      expect(m.bag.loop).toBe(loop + 1);
      expect(rest.some((l) => l.phase === 'beat' && l.attack === PLATFORM_CREW)).toBe(false);
      expect(crewOwn(m.f.fight).silenced, 'carried over the loop\'s end').toBe(true);
      const missed = toNextBeat(m);
      expect(m.bag.loop).toBe(loop + 1);
      expect(crewing(m)).toBe(true);
      expect(missed.filter((l) => l.phase === 'recovery' && AFTER.includes(l.attack)), 'one W passed with no beat').toHaveLength(2);
      expect(crewOwn(m.f.fight).silenced).toBe(false);
      // The new loop is rattled at the beat it still has: counted by the loop the rattle falls in.
      expect(rattle(m), `the next loop rattles again, strong ${strong}`).toBe(true);
      expect(crewOwn(m.f.fight)).toMatchObject({ rattled: loop + 1, silenced: true });
      // One beat is missed for it, and one only: the loop's beats that are left less one are thrown.
      let thrown = 0;
      phaseLog(m.f, () => {
        fellGuards(m);
        return m.bag.loop > loop + 1;
      }).forEach((l) => {
        thrown += l.phase === 'beat' && l.attack === PLATFORM_CREW ? 1 : 0;
      });
      expect(thrown).toBe(beatsALoop - 2 - 1);
      // None is carried twice: the loop after it has its first beat.
      const after = toNextBeat(m);
      expect(m.bag.loop).toBe(loop + 2);
      expect(crewing(m)).toBe(true);
      expect(after.filter((l) => l.phase === 'recovery' && AFTER.includes(l.attack))).toHaveLength(1);
    }
  });

  // HIS RULING (the manager, BUILD-37 7 (d), Dec 3, 2026, 10:45 PM MT; it overturns the lead's pick that the
  // missed beat's time does not pass): "the missed beat's 1.5 s passes, with the crew silent ... So in a
  // silent beat: no Bolt line, no throw, no rattle window, and the loop keeps its length. A rider who earned
  // the stagger is not paid with a faster loop."
  it('a missed beat\'s mammoth.crew_window_s passes with the crew silent: after the W the silenced crew misses, the loop is part for part and tick for tick the loop of a Mammoth never rattled, a beat of no line where the missed one stands; no Bolt line, no throw said, and a hit on its rump in it rattles nothing', () => {
    for (const strong of [false, true]) {
      const twin = mammoth(strong);
      const whole = phaseLog(twin.f, () => {
        fellGuards(twin);
        return twin.bag.loop > 0;
      });
      const m = mammoth(strong);
      expect(rattle(m)).toBe(true);
      const whistles = saidOf(m, /release or travel of Platform Crew/).length;
      // To the next beat the crew throws: the missed one is on the way, and in it the rider strikes the rump.
      let silentTicks = 0;
      let bolted = 0;
      let struck = false;
      const loop = m.bag.loop;
      const log = phaseLog(m.f, () => {
        fellGuards(m);
        if (crewing(m) || m.bag.loop > loop) return true;
        // A beat of a name (a stand has none): the silent one.
        if (m.bag.phase === 'beat' && m.bag.attack !== '') {
          silentTicks += 1;
          bolted += bolts(m).length + standing(m.f).filter((h) => h.attack === m.bag.attack).length;
          // In the last tick of the silent beat (its recovery): a blow on the rump.
          if (!struck && silentTicks > m.f.ctx.ticks(tellSeconds(m.f.data, m.bag, BOLT_TELL)) + 1) {
            struck = true;
            const home = { ...m.f.state.rider.pos };
            ridesRound(m, Math.PI);
            m.f.role.hit!(m.f.state, m.f.ctx, m.f.fight, m.f.body, 1);
            expect(m.f.fight.open, 'no rattle window in a silent beat').toBe(false);
            rideTo(m.f, home);
          }
        }
        return false;
      });
      expect(crewing(m), 'the beat after the missed one').toBe(true);
      expect(struck).toBe(true);
      expect(bolted).toBe(0);
      expect(crewOwn(m.f.fight)).toMatchObject({ rattled: loop, silenced: false });
      // No throw was said in it.
      expect(saidOf(m, /release or travel of Platform Crew/)).toHaveLength(whistles);
      // From the tell of the W whose beat is missed to the recovery of the W whose beat is thrown: the same
      // parts, each as long, as the loop never rattled plays there; the missed beat's place holds a beat of
      // another name, as long to the tick.
      const fromW = (l: { phase: string; attack: string }) => l.phase === 'tell' && AFTER.includes(l.attack);
      const mine = log.slice(log.findIndex(fromW));
      const second = whole.findIndex((l, k) => fromW(l) && whole.slice(0, k).some(fromW));
      expect(second).toBeGreaterThan(0);
      const theirs = whole.slice(second, second + mine.length);
      const silent = mine.filter((l) => l.phase === 'beat');
      expect(silent, `strong ${strong}`).toHaveLength(1);
      expect(silent[0]!.attack).not.toBe(PLATFORM_CREW);
      const named = (l: { phase: string; attack: string; loop: number; ticks: number }) => ({ ...l, attack: l.phase === 'beat' ? PLATFORM_CREW : l.attack });
      expect(line(mine.map(named)), `strong ${strong}`).toEqual(line(theirs));
      expect(theirs.filter((l) => l.phase === 'beat' && l.attack === PLATFORM_CREW)).toHaveLength(1);
    }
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
    const m = mammoth(false, LAND - 1);
    const log = phaseLog(m.f, () => m.bag.loop > 0);
    expect(log.some((l) => l.phase === 'beat')).toBe(false);
    expect(log.some((l) => l.attack === 'call')).toBe(true);
  });
});

describe('Platform Crew, its moments said (src/sim/boss/beats.ts, rule 3 of the seam)', () => {
  const crewing = (m: Mammoth) => m.bag.phase === 'beat' && m.bag.attack === PLATFORM_CREW;
  const bolts = (m: Mammoth) => standing(m.f).filter((h) => h.attack === PLATFORM_CREW);
  /** The moment the data keys to the Mammoth whose cue the plan words so (game-plan/sound/cues.tsv), and the ticks it was said on. */
  const cue = (m: Mammoth, words: RegExp) => momentOf(m.f as unknown as BossFixture, words);
  const saidAt = (m: Mammoth, moment: string) => moments(m.f as unknown as BossFixture, moment).map((e) => e.tick);
  const WHISTLE = /release or travel of Platform Crew/;
  const RATTLE = /signature or counter moment: Platform Crew/;

  it('the javelin whistle: said once a crew beat, on the tick the two lines go live, not in the Bolt line\'s time', () => {
    const m = mammoth();
    const whistle = cue(m, WHISTLE);
    until(m.f, () => crewing(m), 'the first crew beat');
    until(m.f, () => {
      if (bolts(m)[0]?.phase === 'live') return true;
      expect(saidAt(m, whistle)).toEqual([]);
      return false;
    }, 'the throw');
    const thrown = m.f.state.clock.tick;
    expect(saidAt(m, whistle)).toEqual([thrown]);
    until(m.f, () => !crewing(m), 'the beat\'s end');
    expect(saidAt(m, whistle)).toEqual([thrown]);
    expect(saidAt(m, cue(m, RATTLE))).toEqual([]);
    until(m.f, () => crewing(m), 'the next crew beat');
    until(m.f, () => bolts(m)[0]?.phase === 'live', 'the next throw');
    expect(saidAt(m, whistle)).toEqual([thrown, m.f.state.clock.tick]);
  });

  it('at the seam: only the crew\'s own beat whistles, only in its strike, only on the strike\'s first tick', () => {
    const m = mammoth();
    const whistle = cue(m, WHISTLE);
    const asked = (at: BeatNow) => m.sign.seams.beatTick!(m.f.state, m.f.ctx, m.f.fight, m.f.body, at);
    const t = m.f.state.clock.tick;
    expect(asked(now(m, 'strike', m.f.kit.call.name))).toBeNull();
    expect(asked(now(m, 'tell'))).toBeNull();
    expect(asked(now(m, 'recovery'))).toBeNull();
    expect(asked({ ...now(m, 'strike'), from: t - 1, began: t - 1 })).toBeNull();
    expect(saidAt(m, whistle)).toEqual([]);
    expect(asked(now(m, 'strike'))).toBeNull();
    expect(saidAt(m, whistle)).toEqual([t]);
  });

  it('the rattled wood: said on the tick of the blow on its rump that rattles the platform, once; a blow that rattles nothing says nothing', () => {
    const m = mammoth();
    const rattle = cue(m, RATTLE);
    until(m.f, () => crewing(m), 'the first crew beat');
    // On its rump in the Bolt line's time: the beat goes on, nothing rattles.
    ridesRound(m, Math.PI);
    m.f.role.hit!(m.f.state, m.f.ctx, m.f.fight, m.f.body, 1);
    until(m.f, () => bolts(m).length === 0, 'the throw is over');
    // From before its tusks while the crew recovers: nothing rattles.
    ridesRound(m, 0);
    m.f.role.hit!(m.f.state, m.f.ctx, m.f.fight, m.f.body, 1);
    expect(saidAt(m, rattle)).toEqual([]);
    ridesRound(m, Math.PI);
    m.f.role.hit!(m.f.state, m.f.ctx, m.f.fight, m.f.body, 1);
    const rattled = m.f.state.clock.tick;
    expect(m.f.fight.open).toBe(true);
    expect(saidAt(m, rattle)).toEqual([rattled]);
    // A second blow in the stagger rattles nothing more.
    tick(m.f);
    m.f.role.hit!(m.f.state, m.f.ctx, m.f.fight, m.f.body, 1);
    until(m.f, () => !m.f.fight.open, 'the stagger ends');
    expect(saidAt(m, rattle)).toEqual([rattled]);
  });
});
