// Interruptible Frost Breath, the signature of the Crag Wyvern Matriarch
// (game-plan/boss-cards/LA5-frostpeak-pass.md l.105 to l.110): one describe a line of its card, Sees, Happens,
// Never, and the stronger form's line. Every expected number is read from the data by its name, never from
// the signature's file.
//
// Two ways: the signature's seams asked as the role asks them, to prove each answer; and the Matriarch's
// whole loop run through the role (the last describe), to prove the answers are played.
//
// THE FLIERS' EDGE MARKERS (the lead's ruling of Dec 6, 2026, 2:19 AM MT, on l.106 to l.109 and the kit's S3,
// game-plan/ENEMIES-bosses.md l.453 "Edge markers show where the helpers will enter": "the kit's edge markers
// STAND through her 1.0 s inhale, fixed at the inhale's first step, a Flier enters where a marker stood, and
// the markers go with no Flier when her breath is cut (l.109)"): a describe of its own, through the role. The
// markers are read in the contract's word (BossFight.entryMarks, entryMarksOf), which the beats write for a
// beat that asks it (src/sim/boss/beat.ts, Beat.helpers.marks; tests/sim/boss/beat-helpers-marks.test.ts
// holds the word itself).
import { describe, expect, it, vi } from 'vitest';
import { entryMarksOf, entryMarksStray } from '../../../src/sim/contract/index';
import type { EnemyHit, Vec } from '../../../src/sim/contract/index';
import { skylord, skylordOwn } from '../../../src/sim/boss/skylord';
import type { SkylordKit } from '../../../src/sim/boss/skylord';
import { FROST_BREATH, FROST_BREATH_KEY, breathOwn, interruptibleFrostBreath } from '../../../src/sim/boss/skylord-la5';
import { dist, tellSeconds } from '../../../src/sim/boss/role';
import type { BeatNow, Joint } from '../../../src/sim/boss/role';
import { at, inside, NEAR, rideTo, roleFixture, standing, tick, until } from './role-helpers';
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

type F = RoleFixture<SkylordKit>;
type Sector = { kind: 'sector'; x: number; y: number; rInner: number; rOuter: number; dir: number; halfAngle: number };
/** The Pass. */
const LAND = interruptibleFrostBreath().land;
const DATA = roleFixture((frame) => skylord(frame, []), 'Skylord', false, LAND).data;
const n = (name: Parameters<F['data']['number']>[0]) => DATA.number(name);
/** The cone's width and length (LA5 l.106) and the breath's time (l.107), by their names. */
const CONE = n('matriarch.breath_cone_deg');
const LEN = n('matriarch.breath_len_L');
const BREATH = n('matriarch.breath_s');
const HALF = radians(CONE) / 2;
const CUT = { openS: n('matriarch.breath_interrupt_open_s'), coins: 0, skip: 0, slowTo: null };

/** The Matriarch: the Skylord's role with the Pass's signature. */
function matriarch(strong = false, land = LAND) {
  const sign = interruptibleFrostBreath();
  const f: F = roleFixture((frame) => skylord(frame, [sign]), 'Skylord', strong, land);
  f.answer = () => true;
  const seams = sign.seams;
  return {
    f,
    sign,
    beforeCall: (): Joint => ({ next: 'call', last: 'swoop', nth: 1, step: 2, loop: 0 }),
    beat: (joint: Joint) => seams.beat!(f.state, f.ctx, f.fight, f.body, joint),
    // `blow`: the hit itself, the last word of the seam (beat.ts, BeatSeams.hit); absent where the frame hands none.
    hit: (now: BeatNow | null, blow?: EnemyHit) => seams.hit!(f.state, f.ctx, f.fight, f.body, f.body.maxHp, now, blow),
  };
}
type Matriarch = ReturnType<typeof matriarch>;
const now = (m: Matriarch, phase: BeatNow['phase'] = 'tell', name = FROST_BREATH): BeatNow => {
  const t = m.f.state.clock.tick;
  return { name, phase, from: t, until: t + 1, began: t };
};
/** The Matriarch at the ring's middle, the rider to her right: the cone is locked on him. */
function breathing(strong = false) {
  const m = matriarch(strong);
  const ring = m.f.fight.ring!;
  m.f.body.pos.x = ring.x;
  m.f.body.pos.y = ring.y;
  rideTo(m.f, at(ring, 0, ring.r / 2));
  const beat = m.beat(m.beforeCall());
  expect(beat).not.toBeNull();
  return { ...m, laid: beat! };
}
/** The rider put a turn off the way the cone was locked, two of her body's widths from her middle. */
const ridesRound = (m: Matriarch, turn: number) => rideTo(m.f, at(m.f.body.pos, breathOwn(m.f.fight).dir + turn, m.f.body.radius * 4));
/** A weapon's hit on her as the frame hands it: with no place and no kind, as a hit made before contract 2. */
const bare = (m: Matriarch): EnemyHit => ({ enemyId: m.f.body.id, amount: m.f.body.maxHp, weapon: TEST_WEAPON, crit: false });
/**
 * A direct hit that comes from a place a turn off the way the cone was locked, as far off as `ridesRound` puts
 * the rider (EnemyHit.from, contract 2: a body of a weapon that flies or turns on its own).
 */
const blowFrom = (m: Matriarch, turn: number): EnemyHit => ({ ...bare(m), kind: 'direct', from: at(m.f.body.pos, breathOwn(m.f.fight).dir + turn, m.f.body.radius * 4) });

describe('Interruptible Frost Breath: its place', () => {
  it('is the Skylord\'s signature of land 5, under its own key, and lays its state there at the fight\'s start', () => {
    const m = matriarch();
    expect(m.sign).toMatchObject({ land: LAND, role: 'Skylord', name: FROST_BREATH, key: FROST_BREATH_KEY });
    expect(breathOwn(m.f.fight)).toEqual({ dir: 0, cut: false });
    expect(JSON.parse(JSON.stringify(m.f.fight.own[FROST_BREATH_KEY]))).toEqual(m.f.fight.own[FROST_BREATH_KEY]);
  });
});

describe('Interruptible Frost Breath, Sees (LA5 l.106)', () => {
  it('in S3\'s place: one cone from the front edge of her body toward the rider, matriarch.breath_cone_deg wide and matriarch.breath_len_L long, told matriarch.s3_tell_s', () => {
    const m = breathing();
    const beat = m.laid;
    expect(beat.instead).toBe(true);
    expect(beat.name).toBe(FROST_BREATH);
    expect(beat.tellS).toBe(n('matriarch.s3_tell_s'));
    expect(beat.openS).toBe(0);
    expect(beat.clearOf).toBeNull();
    expect(beat.by).toBe(m.f.body.id);
    expect(beat.marks).toHaveLength(1);
    const cone = beat.marks[0]!.shape as Sector;
    expect(cone.kind).toBe('sector');
    // The rider stands on the line to her right: the cone points along it, from her body's edge.
    const edge = at(m.f.body.pos, 0, m.f.body.radius);
    expect(cone.x).toBeCloseTo(edge.x, 12);
    expect(cone.y).toBeCloseTo(edge.y, 12);
    expect(cone.dir).toBeCloseTo(0, 12);
    expect(beat.face).toBe(cone.dir);
    expect(breathOwn(m.f.fight).dir).toBe(cone.dir);
    expect(cone.rInner).toBe(0);
    expect(cone.rOuter).toBe(LEN);
    expect(cone.halfAngle).toBeCloseTo(HALF, 12);
  });

  it('"with no 360 deg Shockwave ring": at S3\'s joint only, and in its place; at no other joint of the loop', () => {
    const m = matriarch();
    for (const next of ['drop', 'flight', 'swoop', 'perch', 'rest', 'opening', 'cross']) {
      expect(m.beat({ next, last: 'call', nth: 1, step: 1, loop: 0 }), next).toBeNull();
    }
    for (const last of ['', 'swoop', 'drop', 'call']) expect(m.beat({ next: 'call', last, nth: 1, step: 2, loop: 1 })?.instead, last).toBe(true);
  });
});

describe('Interruptible Frost Breath, Happens (LA5 l.107)', () => {
  it('undisturbed: the cone is a Hit, live matriarch.breath_s, then the kit\'s S3 recovery, and the kit\'s Fliers are called at its end', () => {
    const m = breathing();
    expect(m.laid.marks[0]!.class).toBe('Hit');
    expect(m.laid.marks[0]!.once).not.toBe(true);
    expect(m.laid.strikeS).toBe(BREATH);
    expect(m.laid.recoveryS).toBe(m.f.kit.call.recoveryS);
    // The kit's Fliers, and the word by which the beat tells where they will enter (Beat.helpers.marks).
    expect(m.laid.helpers).toEqual({ behaviour: 'Flier', count: m.f.kit.call.fliers, marks: true });
  });

  it('a blow from her back in the inhale or in the breath cuts it: open matriarch.breath_interrupt_open_s; in the recovery it earns nothing', () => {
    for (const phase of ['tell', 'strike'] as const) {
      const m = breathing();
      ridesRound(m, Math.PI);
      expect(m.hit(now(m, phase)), phase).toEqual(CUT);
      expect(breathOwn(m.f.fight).cut).toBe(true);
    }
    const late = breathing();
    ridesRound(late, Math.PI);
    expect(late.hit(now(late, 'recovery'))).toBeNull();
    expect(breathOwn(late.f.fight).cut).toBe(false);
  });

  it('"her exposed flanks or back": from outside the cone\'s width on either side, not from inside it', () => {
    for (const side of [1, -1]) {
      const front = breathing();
      ridesRound(front, side * (HALF - NEAR));
      expect(front.hit(now(front)), `inside the cone's edge, side ${side}`).toBeNull();
      const flank = breathing();
      ridesRound(flank, side * (HALF + NEAR));
      expect(flank.hit(now(flank)), `outside the cone's edge, side ${side}`).toEqual(CUT);
    }
    const ahead = breathing();
    ridesRound(ahead, 0);
    expect(ahead.hit(now(ahead))).toBeNull();
  });

  // "strikes her exposed flanks or back" (l.107) is where the BLOW falls. The seam is told the hit with the place
  // it comes from (beat.ts, BeatSeams.hit; the keeper's row O2432), and the contract reads it (hits.ts, hitOrigin).
  it('the flank or the back is the blow\'s, not the rider\'s: a blow that comes from her back or from outside the cone\'s edge cuts the breath while he stands in her cone', () => {
    for (const turn of [Math.PI, HALF + NEAR, -HALF - NEAR]) {
      const m = breathing();
      ridesRound(m, 0);
      expect(m.hit(now(m), blowFrom(m, turn)), `${turn}`).toEqual(CUT);
      expect(breathOwn(m.f.fight).cut).toBe(true);
    }
  });

  it('a blow that comes from inside her cone cuts nothing while he stands behind her', () => {
    for (const turn of [0, HALF - NEAR, -HALF + NEAR]) {
      const m = breathing();
      ridesRound(m, Math.PI);
      expect(m.hit(now(m), blowFrom(m, turn)), `${turn}`).toBeNull();
      expect(breathOwn(m.f.fight).cut).toBe(false);
    }
  });

  it('a strike that says its kind and has no place on the ground falls on no flank: it cuts nothing', () => {
    const m = breathing();
    ridesRound(m, Math.PI);
    expect(m.hit(now(m), { ...bare(m), kind: 'direct' })).toBeNull();
    expect(breathOwn(m.f.fight).cut).toBe(false);
  });

  it('a hit that says neither a place nor a kind is read from where the rider is, as it was', () => {
    const m = breathing();
    ridesRound(m, Math.PI);
    expect(m.hit(now(m), bare(m))).toEqual(CUT);
    const front = breathing();
    ridesRound(front, 0);
    expect(front.hit(now(front), bare(front))).toBeNull();
  });

  it('once a breath: a second blow earns nothing, and the next loop\'s breath is whole again', () => {
    const m = breathing();
    ridesRound(m, Math.PI);
    expect(m.hit(now(m))).toEqual(CUT);
    expect(m.hit(now(m, 'strike'))).toBeNull();
    expect(m.beat(m.beforeCall())).not.toBeNull();
    expect(breathOwn(m.f.fight).cut).toBe(false);
    ridesRound(m, Math.PI);
    expect(m.hit(now(m))).toEqual(CUT);
  });

  it('a blow with no breath under way, or in another beat, earns nothing', () => {
    const m = breathing();
    ridesRound(m, Math.PI);
    expect(m.hit(null)).toBeNull();
    expect(m.hit(now(m, 'tell', 'another beat'))).toBeNull();
    expect(breathOwn(m.f.fight).cut).toBe(false);
  });
});

describe('Interruptible Frost Breath, Never (LA5 l.109)', () => {
  it('never threatens behind her during S3: the one mark covers no place at her back or her flanks', () => {
    const m = breathing();
    const cone = m.laid.marks[0]!.shape;
    expect(inside(cone, at(m.f.body.pos, 0, m.f.body.radius + LEN / 2))).toBe(true);
    for (const turn of [Math.PI, Math.PI / 2, -Math.PI / 2]) {
      for (const away of [m.f.body.radius, m.f.body.radius + LEN / 2, LEN]) {
        expect(inside(cone, at(m.f.body.pos, turn, away)), `a turn of ${turn}, ${away} away`).toBe(false);
      }
    }
  });
});

describe('Interruptible Frost Breath, the stronger form (LA5 l.110)', () => {
  it('the Dread Matriarch breathes the same cone, and the same blow cuts it', () => {
    const m = breathing(true);
    expect(skylordOwn(m.f.fight).strong).toBe(true);
    expect(m.laid.marks).toHaveLength(1);
    expect(m.laid.tellS).toBe(n('matriarch.s3_tell_s'));
    ridesRound(m, Math.PI);
    expect(m.hit(now(m))).toEqual(CUT);
  });
});

describe('Interruptible Frost Breath, through the role', () => {
  const bag = (m: Matriarch) => skylordOwn(m.f.fight);
  const inBeat = (m: Matriarch) => bag(m).phase === 'beat' && bag(m).attack === FROST_BREATH;
  const breath = (m: Matriarch) => standing(m.f).filter((h) => h.attack === FROST_BREATH);
  /** The loop run to the breath's first tick; every hazard of the kit's own S3 seen on the way is counted. */
  function atBreath(strong = false): { m: Matriarch; rings: number } {
    const m = matriarch(strong);
    let rings = 0;
    until(m.f, () => {
      rings += standing(m.f).filter((h) => h.attack === m.f.kit.call.name).length;
      return inBeat(m);
    }, 'the breath');
    return { m, rings };
  }

  it('undisturbed: the full tell, the cone live for matriarch.breath_s, the kit\'s Fliers under the cap, never open, no ring of the kit\'s S3, and the loop goes on', () => {
    for (const strong of [false, true]) {
      const { m, rings } = atBreath(strong);
      expect(rings).toBe(0);
      expect(breath(m)).toHaveLength(1);
      expect(breath(m)[0]!.class).toBe('Hit');
      expect(breath(m)[0]!.phase).toBe('tell');
      // He stays in front of her: no blow, and the cone runs its whole time.
      const from = m.f.state.clock.tick;
      let open = 0;
      until(m.f, () => {
        open += m.f.fight.open ? 1 : 0;
        return breath(m)[0]?.phase === 'live';
      }, 'the breath is live');
      expect(m.f.state.clock.tick - from).toBe(m.f.ctx.ticks(tellSeconds(m.f.data, bag(m), n('matriarch.s3_tell_s'))));
      expect(m.f.calls.helpers).toHaveLength(0);
      const live = m.f.state.clock.tick;
      until(m.f, () => breath(m).length === 0, 'the breath is spent');
      expect(m.f.state.clock.tick - live).toBe(Math.max(1, m.f.ctx.ticks(BREATH)));
      expect(m.f.calls.helpers).toHaveLength(Math.min(m.f.kit.call.fliers, m.f.kit.helperCap));
      for (const h of m.f.calls.helpers) expect(h.behaviour).toBe('Flier');
      let ring = 0;
      until(m.f, () => {
        open += m.f.fight.open ? 1 : 0;
        ring += standing(m.f).filter((h) => h.attack === m.f.kit.call.name).length;
        return !inBeat(m);
      }, 'the breath\'s recovery ends');
      expect(open).toBe(0);
      expect(ring).toBe(0);
      expect(breathOwn(m.f.fight).cut).toBe(false);
      until(m.f, () => bag(m).attack === 'swoop', 'the next dive');
    }
  });

  it('"When she lands" (l.106), "grounded" (l.107): on the ground from the breath\'s first tick to its end, in the air before it and when the loop is taken up', () => {
    for (const strong of [false, true]) {
      const m = matriarch(strong);
      let air = 0;
      until(m.f, () => {
        if (!inBeat(m) && bag(m).air !== 'ground') air += 1;
        return inBeat(m);
      }, 'the breath');
      expect(air).toBeGreaterThan(0);
      expect(breathing(strong).laid).toMatchObject({ ground: true, elsePlain: true, instead: true });
      until(m.f, () => {
        if (inBeat(m)) expect(bag(m).air).toBe('ground');
        return !inBeat(m);
      }, 'the breath ends');
      expect(bag(m).air).toBe('air');
    }
  });

  it('a cone with no way out (LR29) is not laid, and the kit\'s ring is never shown in its place (l.106): the role\'s plain attack is played there, the Block Drop', () => {
    for (const strong of [false, true]) {
      const m = matriarch(strong);
      const loop = bag(m).loop;
      m.f.answer = (marks) => !marks.some((s) => s.kind === 'sector');
      const seen: string[] = [];
      until(m.f, () => {
        expect(inBeat(m)).toBe(false);
        expect(standing(m.f).filter((h) => h.attack === m.f.kit.call.name || h.attack === FROST_BREATH)).toHaveLength(0);
        if (bag(m).attack !== '' && seen[seen.length - 1] !== bag(m).attack) seen.push(bag(m).attack);
        return bag(m).loop > loop;
      }, 'the loop ends');
      expect(seen).not.toContain('call');
      // The plain attack stands where the call stood: one Block Drop more than the kit's loop has.
      const plain = roleFixture((frame) => skylord(frame, []), 'Skylord', strong, LAND);
      plain.answer = () => true;
      const kits: string[] = [];
      until(plain, () => {
        const o = skylordOwn(plain.fight);
        if (o.attack !== '' && kits[kits.length - 1] !== o.attack) kits.push(o.attack);
        return o.loop > 0;
      }, 'the kit\'s loop ends');
      expect(kits).toContain('call');
      expect(seen).toEqual(kits.map((a) => (a === 'call' ? 'drop' : a)));
      expect(m.f.calls.helpers).toHaveLength(0);
    }
  });

  it('a blow from her back in the inhale: the cone is spent, no Flier is called in that loop, she stands open matriarch.breath_interrupt_open_s, and the loop goes on', () => {
    for (const strong of [false, true]) {
      const { m } = atBreath(strong);
      ridesRound(m, Math.PI);
      tick(m.f);
      m.f.role.hit!(m.f.state, m.f.ctx, m.f.fight, m.f.body, 1);
      expect(breathOwn(m.f.fight).cut).toBe(true);
      expect(breath(m)).toHaveLength(0);
      expect(m.f.fight.open).toBe(true);
      const from = m.f.state.clock.tick;
      until(m.f, () => !m.f.fight.open, 'the opening ends');
      expect(m.f.state.clock.tick - from).toBe(m.f.ctx.ticks(n('matriarch.breath_interrupt_open_s')));
      until(m.f, () => bag(m).attack === 'swoop' || bag(m).loop > 0, 'the loop goes on');
      expect(m.f.calls.helpers).toHaveLength(0);
    }
  });

  it('a blow in the breath itself cuts it too', () => {
    const { m } = atBreath();
    until(m.f, () => breath(m)[0]?.phase === 'live', 'the breath is live');
    ridesRound(m, Math.PI);
    m.f.role.hit!(m.f.state, m.f.ctx, m.f.fight, m.f.body, 1);
    expect(breath(m)).toHaveLength(0);
    expect(m.f.fight.open).toBe(true);
    until(m.f, () => !m.f.fight.open, 'the opening ends');
    expect(m.f.calls.helpers).toHaveLength(0);
  });

  it('a blow from inside the cone cuts nothing: the breath runs on and the Fliers come', () => {
    const { m } = atBreath();
    ridesRound(m, 0);
    m.f.role.hit!(m.f.state, m.f.ctx, m.f.fight, m.f.body, 1);
    expect(breathOwn(m.f.fight).cut).toBe(false);
    expect(breath(m)).toHaveLength(1);
    expect(m.f.fight.open).toBe(false);
    until(m.f, () => !inBeat(m), 'the breath ends');
    expect(m.f.calls.helpers.length).toBeGreaterThan(0);
  });

  it('in another land the same Skylord plays the kit\'s own S3', () => {
    const other = matriarch(false, LAND - 1);
    until(other.f, () => skylordOwn(other.f.fight).attack === 'call', 'the kit\'s S3');
    expect(standing(other.f).filter((h) => h.attack === FROST_BREATH)).toHaveLength(0);
  });
});

describe('Interruptible Frost Breath, the Fliers\' edge markers (the lead\'s ruling of Dec 6, 2026, 2:19 AM MT; LA5 l.106 to l.109; ENEMIES-bosses.md l.453)', () => {
  const bag = (m: Matriarch) => skylordOwn(m.f.fight);
  const inBeat = (m: Matriarch) => bag(m).phase === 'beat' && bag(m).attack === FROST_BREATH;
  const breath = (m: Matriarch) => standing(m.f).filter((h) => h.attack === FROST_BREATH);
  const copyOf = (marks: readonly Vec[]): Vec[] => marks.map((p) => ({ x: p.x, y: p.y }));
  /** The Fliers that stand in the ring, where they stand. */
  const fliers = (m: Matriarch): Vec[] => m.f.state.enemies.filter((e) => e.form === 'helper' && !e.gone).map((e) => ({ x: e.pos.x, y: e.pos.y }));
  /** No marker stands: the key is absent, not empty and not null. */
  const none = (m: Matriarch, where: string) => expect('entryMarks' in m.f.fight, `a marker ${where}, tick ${m.f.state.clock.tick}`).toBe(false);
  /** The loop run to the first tick of a breath; no marker stands on the way to it. */
  function toBreath(m: Matriarch): void {
    until(m.f, () => {
      if (!inBeat(m)) none(m, 'outside a breath');
      return inBeat(m);
    }, 'the breath');
  }
  /**
   * The markers on the breath's first tick: as many as the kit's Fliers, each on the ring wall and no two in
   * one place, told from this tick, the inhale's end the tick the tell ends. Given as copies.
   */
  function markers(m: Matriarch): { at: Vec[]; liveAt: number } {
    const told = entryMarksOf(m.f.fight);
    expect(told, `the markers on the breath's first tick, ${m.f.state.clock.tick}`).not.toBeNull();
    expect(entryMarksStray(m.f.fight)).toBe(false);
    const ring = m.f.fight.ring!;
    expect(told!.marks).toHaveLength(m.f.kit.call.fliers);
    told!.marks.forEach((p, k) => {
      expect(dist(p, ring)).toBeCloseTo(ring.r);
      for (const q of told!.marks.slice(0, k)) expect(dist(p, q)).toBeGreaterThan(NEAR);
    });
    expect(told!.from).toBe(m.f.state.clock.tick);
    expect(told!.liveAt - told!.from).toBe(m.f.ctx.ticks(tellSeconds(m.f.data, bag(m), n('matriarch.s3_tell_s'))));
    return { at: copyOf(told!.marks), liveAt: told!.liveAt };
  }
  /** The same markers stand on this tick, where they were fixed, and no Flier has been called. */
  function stands(m: Matriarch, at: Vec[], called: number): void {
    const told = entryMarksOf(m.f.fight);
    expect(told, `the markers stand, tick ${m.f.state.clock.tick}`).not.toBeNull();
    expect(entryMarksStray(m.f.fight)).toBe(false);
    expect(told!.marks).toEqual(at);
    expect(m.f.calls.helpers).toHaveLength(called);
  }

  it('undisturbed: the kit\'s markers stand through the whole inhale and the breath, fixed on the inhale\'s first tick; the kit\'s Fliers enter where they stood, in their order, and the markers go on that tick', () => {
    for (const strong of [false, true]) {
      const m = matriarch(strong);
      toBreath(m);
      const fixed = markers(m);
      // The inhale: he rides aside while she inhales, still inside the cone's width; the markers do not follow him.
      ridesRound(m, HALF / 2);
      until(m.f, () => {
        stands(m, fixed.at, 0);
        return breath(m)[0]?.phase === 'live';
      }, 'the breath is live');
      expect(m.f.state.clock.tick).toBe(fixed.liveAt);
      // The breath: the markers stand to the tick the Fliers step in.
      until(m.f, () => {
        if (breath(m).length > 0) stands(m, fixed.at, 0);
        return breath(m).length === 0;
      }, 'the breath is spent');
      none(m, 'on the tick the Fliers step in');
      // The first breath's Fliers, into an empty ring: the kit's count under the role's cap, each where a marker stood.
      const came = m.f.calls.helpers.map((h) => h.mark);
      expect(came).toHaveLength(Math.min(m.f.kit.call.fliers, m.f.kit.helperCap));
      expect(came.length).toBeGreaterThan(0);
      expect(came).toEqual(fixed.at.slice(0, came.length));
      for (const h of m.f.calls.helpers) expect(h.behaviour).toBe('Flier');
      expect(fliers(m)).toEqual(came);
      // The recovery and the loop after it: no marker, to the next breath, which tells its own anew.
      until(m.f, () => !inBeat(m), 'the breath\'s recovery ends');
      toBreath(m);
      expect(markers(m).at).toHaveLength(m.f.kit.call.fliers);
    }
  });

  it('a blow from her back in the inhale: the markers go on the tick of the blow and no Flier enters; the next loop\'s breath tells its markers anew', () => {
    for (const strong of [false, true]) {
      const m = matriarch(strong);
      toBreath(m);
      const fixed = markers(m);
      ridesRound(m, Math.PI);
      tick(m.f);
      stands(m, fixed.at, 0);
      m.f.role.hit!(m.f.state, m.f.ctx, m.f.fight, m.f.body, 1);
      expect(breathOwn(m.f.fight).cut).toBe(true);
      none(m, 'on the tick the inhale was cut');
      // Her opening and the loop after it, to the next breath's first tick: no marker and no Flier.
      const loop = bag(m).loop;
      until(m.f, () => !inBeat(m), 'the cut breath is over');
      toBreath(m);
      expect(bag(m).loop).toBeGreaterThan(loop);
      expect(m.f.calls.helpers).toHaveLength(0);
      expect(fliers(m)).toHaveLength(0);
      expect(markers(m).at).toHaveLength(m.f.kit.call.fliers);
    }
  });

  it('a blow from her back in the breath itself: the markers go on that tick and no Flier enters', () => {
    for (const strong of [false, true]) {
      const m = matriarch(strong);
      toBreath(m);
      const fixed = markers(m);
      until(m.f, () => breath(m)[0]?.phase === 'live', 'the breath is live');
      stands(m, fixed.at, 0);
      ridesRound(m, Math.PI);
      m.f.role.hit!(m.f.state, m.f.ctx, m.f.fight, m.f.body, 1);
      expect(breathOwn(m.f.fight).cut).toBe(true);
      none(m, 'on the tick the breath was cut');
      until(m.f, () => !inBeat(m), 'the cut breath is over');
      toBreath(m);
      expect(m.f.calls.helpers).toHaveLength(0);
      expect(fliers(m)).toHaveLength(0);
    }
  });

  it('a blow from inside the cone cuts nothing: the markers stand on, and the Fliers enter where they stood', () => {
    const m = matriarch();
    toBreath(m);
    const fixed = markers(m);
    ridesRound(m, 0);
    m.f.role.hit!(m.f.state, m.f.ctx, m.f.fight, m.f.body, 1);
    expect(breathOwn(m.f.fight).cut).toBe(false);
    stands(m, fixed.at, 0);
    until(m.f, () => {
      if (breath(m).length > 0) stands(m, fixed.at, 0);
      return breath(m).length === 0;
    }, 'the breath is spent');
    none(m, 'on the tick the Fliers step in');
    const came = m.f.calls.helpers.map((h) => h.mark);
    expect(came.length).toBeGreaterThan(0);
    expect(came).toEqual(fixed.at.slice(0, came.length));
  });

  it('a cone with no way out is not laid (l.106, LR29): no marker stands on any tick of that loop and no Flier enters', () => {
    for (const strong of [false, true]) {
      const m = matriarch(strong);
      const loop = bag(m).loop;
      m.f.answer = (marks) => !marks.some((s) => s.kind === 'sector');
      until(m.f, () => {
        none(m, 'in a loop whose cone was not laid');
        return bag(m).loop > loop;
      }, 'the loop ends');
      expect(m.f.calls.helpers).toHaveLength(0);
    }
  });
});

describe('Interruptible Frost Breath, its moments said (src/sim/boss/beats.ts, rule 3 of the seam)', () => {
  const bag = (m: Matriarch) => skylordOwn(m.f.fight);
  const inBeat = (m: Matriarch) => bag(m).phase === 'beat' && bag(m).attack === FROST_BREATH;
  const breath = (m: Matriarch) => standing(m.f).filter((h) => h.attack === FROST_BREATH);
  /** The moment the data keys to the Matriarch whose cue the plan words so (game-plan/sound/cues.tsv), and the ticks it was said on. */
  const cue = (m: Matriarch, words: RegExp) => momentOf(m.f as unknown as BossFixture, words);
  const saidAt = (m: Matriarch, moment: string) => moments(m.f as unknown as BossFixture, moment).map((e) => e.tick);
  const ROAR = /release or travel of Interruptible Frost Breath/;
  const CHOKE = /the choked hiss only/;
  function atBreath(): Matriarch {
    const m = matriarch();
    until(m.f, () => inBeat(m), 'the breath');
    return m;
  }

  it('the roaring cone: said once on the tick the breath goes live, not in the inhale; undisturbed no choke is said', () => {
    const m = atBreath();
    const roar = cue(m, ROAR);
    until(m.f, () => {
      if (breath(m)[0]?.phase === 'live') return true;
      expect(saidAt(m, roar)).toEqual([]);
      return false;
    }, 'the breath is live');
    const live = m.f.state.clock.tick;
    expect(saidAt(m, roar)).toEqual([live]);
    until(m.f, () => !inBeat(m), 'the breath ends');
    expect(saidAt(m, roar)).toEqual([live]);
    expect(saidAt(m, cue(m, CHOKE))).toEqual([]);
  });

  it('the choked hiss: said on the tick of the blow from her back that cuts the inhale, once; the cone never roars in that loop', () => {
    const m = atBreath();
    const choke = cue(m, CHOKE);
    ridesRound(m, Math.PI);
    tick(m.f);
    expect(saidAt(m, choke)).toEqual([]);
    m.f.role.hit!(m.f.state, m.f.ctx, m.f.fight, m.f.body, 1);
    const cut = m.f.state.clock.tick;
    expect(breathOwn(m.f.fight).cut).toBe(true);
    expect(saidAt(m, choke)).toEqual([cut]);
    // A second blow in the stagger chokes nothing more.
    tick(m.f);
    m.f.role.hit!(m.f.state, m.f.ctx, m.f.fight, m.f.body, 1);
    until(m.f, () => bag(m).attack === 'swoop' || bag(m).loop > 0, 'the loop goes on');
    expect(saidAt(m, choke)).toEqual([cut]);
    expect(saidAt(m, cue(m, ROAR))).toEqual([]);
  });

  it('at the seam: only the breath\'s own beat roars, only in its strike, only on the strike\'s first tick', () => {
    const m = matriarch();
    const roar = cue(m, ROAR);
    const asked = (at: BeatNow) => m.sign.seams.beatTick!(m.f.state, m.f.ctx, m.f.fight, m.f.body, at);
    const t = m.f.state.clock.tick;
    expect(asked(now(m, 'strike', m.f.kit.call.name))).toBeNull();
    expect(asked(now(m, 'tell'))).toBeNull();
    expect(asked(now(m, 'recovery'))).toBeNull();
    expect(asked({ ...now(m, 'strike'), from: t - 1, began: t - 1 })).toBeNull();
    expect(saidAt(m, roar)).toEqual([]);
    expect(asked(now(m, 'strike'))).toBeNull();
    expect(saidAt(m, roar)).toEqual([t]);
  });

  it('a blow in the breath itself chokes it after the roar; a blow from inside the cone chokes nothing', () => {
    const m = atBreath();
    until(m.f, () => breath(m)[0]?.phase === 'live', 'the breath is live');
    const live = m.f.state.clock.tick;
    tick(m.f);
    ridesRound(m, Math.PI);
    m.f.role.hit!(m.f.state, m.f.ctx, m.f.fight, m.f.body, 1);
    expect(saidAt(m, cue(m, ROAR))).toEqual([live]);
    expect(saidAt(m, cue(m, CHOKE))).toEqual([m.f.state.clock.tick]);
    const front = atBreath();
    ridesRound(front, 0);
    front.f.role.hit!(front.f.state, front.f.ctx, front.f.fight, front.f.body, 1);
    expect(breathOwn(front.f.fight).cut).toBe(false);
    until(front.f, () => !inBeat(front), 'the breath ends');
    expect(saidAt(front, cue(front, CHOKE))).toEqual([]);
  });
});
