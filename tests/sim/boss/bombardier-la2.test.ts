// Backdraft Bloom, the signature of the Rotcap Sporemother (game-plan/boss-cards/LA2-blackwood-weald.md l.85
// to l.91): one describe a line of its card, Sees, Happens, Can do, Never and the stronger form. Every
// expected number is read from the data by its name, never from the signature's file.
//
// Two ways: the signature's seams asked as the role asks them, to prove each answer; and the Sporemother's
// loop run through the role's maker itself (`bombardier(frame, [backdraftBloom()])`: alone, not the list of
// roles.ts), to prove the rim, the cloud and the opening are played.
import { describe, expect, it, vi } from 'vitest';
import { kitCard, kitCardDurationS, kitCardNumber } from '../../../src/data/index';
import { addHazard } from '../../../src/sim/contract/index';
import type { Enemy, Hazard, Shape, SimEvent, Vec } from '../../../src/sim/contract/index';
import { bombardier, bombardierOwn } from '../../../src/sim/boss/bombardier';
import type { BombardierAttack, BombardierKit, Keg } from '../../../src/sim/boss/bombardier';
import { BACKDRAFT_BLOOM, BACKDRAFT_BLOOM_KEY, backdraftBloom, bloomClouds, bloomOwn } from '../../../src/sim/boss/bombardier-la2';
import { NEAR, at, fightOf, hazardById, rawOfClass, rideTo, roleFixture, standing, tick, ticks, until, untilPhase } from './role-helpers';
import type { RoleFixture } from './role-helpers';
import { bossFixture, enter, momentOf, moments, tick as frameTick } from './helpers';
import type { BossFixture } from './helpers';

/**
 * The time limit of every test of this file, in the machine's milliseconds: a named number of its own (the
 * lead's rule 1 of Dec 4, 2026, 1:22 AM MT, and his word of 3:17 AM MT, by J2's mail of 4:35 AM MT: no test
 * file stands on vitest's own 5,000). These tests ride the role's fixture, not the real loop, and read no
 * carried file; a loaded whole run has made such files many times slower. No number of the game.
 */
const ROLE_FIXTURE_MS = 60_000;
vi.setConfig({ testTimeout: ROLE_FIXTURE_MS });

type F = RoleFixture<BombardierKit>;
type Circle = Shape & { kind: 'circle' };
const n = (f: F, name: Parameters<F['data']['number']>[0]) => f.data.number(name);
const bearing = (from: Vec, to: Vec) => Math.atan2(to.y - from.y, to.x - from.x);
/** The Weald. */
const LAND = backdraftBloom().land;
/** No ride and no stun: the Sporemother stands where a test puts her (the role's ride is the role's own test's). */
const STILL = { keepFromL: null, keepToL: null, fleeL: null, stunS: null };

/** The Sporemother: the Bombardier's role with the Weald's signature; `plain` is the role with none, on the same ground. */
function sporemother(strong = false) {
  const sign = backdraftBloom();
  const f: F = roleFixture((frame) => bombardier(frame, [sign]), 'Bombardier', strong, LAND);
  Object.assign(f.kit, STILL);
  const seams = sign.seams;
  return {
    f,
    sign,
    rings: (attack: BombardierAttack, nth: number, rings: Keg[]) => seams.rings!(f.state, f.ctx, f.fight, f.body, attack, nth, rings),
    burst: (attack: BombardierAttack, nth: number, keg: Keg) => seams.burst!(f.state, f.ctx, f.fight, f.body, { ...keg, attack, nth, hit: false, self: false, fell: [] }),
    tick: () => seams.tick!(f.state, f.ctx, f.fight, f.body),
    lays: () => seams.lays!(f.state, f.ctx, f.fight, f.body),
    recovers: (attack: BombardierAttack) => seams.recovers!(f.state, f.ctx, f.fight, f.body, attack),
  };
}
type Sporemother = ReturnType<typeof sporemother>;
function plain(strong = false): F {
  const f: F = roleFixture((frame) => bombardier(frame, []), 'Bombardier', strong, LAND);
  Object.assign(f.kit, STILL);
  return f;
}

const own = (f: F) => bombardierOwn(f.fight);
const middle = (f: F): Vec => ({ x: f.fight.ring!.x, y: f.fight.ring!.y });
const extra = (f: F) => n(f, 'boss_first_loop_extra_tell_s');
const clouds = (f: F): Hazard[] => f.state.hazards.filter((h) => h.attack === BACKDRAFT_BLOOM);
const helpersOf = (f: F): Enemy[] => f.state.enemies.filter((e) => e.form === 'helper' && !e.gone);
const ringsOf = (f: F, attack: BombardierAttack) => own(f).blasts.filter((b) => b.attack === attack).map((b) => ({ fuse: b, hazard: hazardById(f, b.id), shape: hazardById(f, b.id).shape as Circle }));
/** The card's count of bulbs, as the role's kit read it from the card. */
const count = (f: F) => f.kit.lob.count;
/** The moment the data keys to the Sporemother whose cue the plan words so (game-plan/sound/cues.tsv), and the ticks it was said on. */
const DEFLATE = /Backdraft Bloom earned/;
const cue = (f: F) => momentOf(f as unknown as BossFixture, DEFLATE);
const deflates = (f: F) => moments(f as unknown as BossFixture, cue(f)).map((e) => e.tick);
/** The same of the blast's sigh ("Hear a two-note sigh at blast", l.86; cues.tsv: the last Bo1's strike, only with the second rim). */
const SIGH = /second striped rim of Backdraft Bloom/;
const sigh = (f: F) => momentOf(f as unknown as BossFixture, SIGH);
const sighs = (f: F) => moments(f as unknown as BossFixture, sigh(f)).map((e) => e.tick);
type Said = Extract<SimEvent, { type: 'attackBeat' }>;

/** The rider stands in the ring's middle: the Sporemother, as the frame lays her, stands by the wall. */
function park(f: F): void {
  rideTo(f, middle(f));
}
/** The lob's last bulb thrown, the rider in the middle: its ring, as it locked. */
function lastThrown(f: F) {
  park(f);
  until(f, () => own(f).attack === 'lob' && own(f).lob.thrown === count(f), 'the last throw');
  return ringsOf(f, 'lob').find((r) => r.fuse.nth === count(f) - 1)!;
}
/** The lob flown, the rider aside of its rings: the last ring as it was, the tick of its impact and of its strike's end (now). */
function flown(f: F): { ring: Circle; impact: number; end: number } {
  const last = lastThrown(f);
  const ring = structuredClone(last.shape);
  const impact = last.fuse.liveAt;
  const end = last.fuse.endAt;
  // Out of the rings, to the side of the lane to come.
  rideTo(f, at(ring, bearing(f.body.pos, ring) + Math.PI / 2, ring.r + f.kit.roll.radiusL));
  until(f, () => f.state.clock.tick >= end, 'the last ring\'s strike over');
  return { ring, impact, end };
}
/** The same, of the Sporemother: the cloud lies. */
function clouded(s: Sporemother): { cloud: Hazard; ring: Circle; impact: number; end: number } {
  const was = flown(s.f);
  expect(clouds(s.f)).toHaveLength(1);
  return { cloud: clouds(s.f)[0]!, ...was };
}
/** A cloud laid by the test at a place, live in so many ticks for the card's life: the ground the signature reads, with no lob played. */
function cloudAt(f: F, where: Vec, liveIn = 0): Hazard {
  const now = f.state.clock.tick;
  return addHazard(f.state, {
    ownerId: f.body.id, owner: 'boss', attack: BACKDRAFT_BLOOM, class: 'Graze', phase: liveIn > 0 ? 'tell' : 'live',
    shape: { kind: 'circle', x: where.x, y: where.y, r: f.kit.lob.radiusL }, liveAt: now + liveIn, endAt: now + liveIn + f.ctx.ticks(n(f, 'sporemother.cloud_life_s')),
    once: false, raw: rawOfClass(f, 'Graze'), own: {},
  });
}

describe('Backdraft Bloom: the signature of the Rotcap Sporemother (LA2-blackwood-weald.md l.85)', () => {
  it('is the Bombardier\'s signature of the Weald, under its own key and the card\'s name', () => {
    const sign = backdraftBloom();
    expect(sign.role).toBe('Bombardier');
    expect(sign.name).toBe('Backdraft Bloom');
    expect(sign.key).toBe(BACKDRAFT_BLOOM_KEY);
    expect(BACKDRAFT_BLOOM).toBe(sign.name);
    const s = sporemother();
    expect(s.f.state.meta.level.land).toBe(LAND);
    expect(bloomOwn(s.f.fight)).toEqual({ earned: false });
  });
});

describe('Sees (l.86): the last Bo1 ring has a second rim from its lock', () => {
  it('no rim while the earlier bulbs fly; at the last ring\'s lock one neutral mark of that ring\'s place and size, no hazard, kept to the lob\'s recovery', () => {
    const s = sporemother();
    const f = s.f;
    park(f);
    for (let thrown = 1; thrown < count(f); thrown++) {
      until(f, () => own(f).attack === 'lob' && own(f).lob.thrown === thrown, `throw ${thrown}`);
      expect(own(f).neutral).toEqual([]);
    }
    const last = lastThrown(f);
    expect(own(f).neutral).toEqual([last.shape]);
    expect(last.shape.r).toBe(kitCardNumber('Bo1', 'Tell', 'radius_L'));
    // No hazard but the kit's rings.
    expect(clouds(f)).toEqual([]);
    for (const h of standing(f)) expect(h.attack).toBe(kitCard('Bo1').name);
    // From its lock for the ring's whole tell, the first loop's extra with it.
    expect(last.fuse.liveAt - f.state.clock.tick).toBe(f.ctx.ticks(n(f, 'bombardier.lob.tell_s') + extra(f)));
    until(f, () => f.state.clock.tick >= last.fuse.liveAt, 'the impact');
    expect(own(f).neutral).toEqual([last.shape]);
    untilPhase(f, 'recovery', 'lob');
    expect(own(f).neutral).toEqual([]);
  });

  it('the lob\'s rings are the kit\'s own, each one, at its own tick: the rim changes no ring', () => {
    const s = sporemother();
    const p = plain();
    const seen = (f: F) => {
      lastThrown(f);
      return ringsOf(f, 'lob').map((r) => ({ shape: r.shape, nth: r.fuse.nth, liveAt: r.fuse.liveAt, endAt: r.fuse.endAt, class: r.hazard.class }));
    };
    expect(seen(s.f)).toEqual(seen(p));
  });

  it('only the card\'s last ring of a Spore Lob: no rim for an earlier bulb, the bowl\'s end ring, the plot\'s rings or the bellows\' (the plain kit)', () => {
    const s = sporemother(true);
    const keg: Keg = { x: 1, y: 2, r: s.f.kit.lob.radiusL };
    for (let nth = 0; nth < count(s.f) - 1; nth++) expect(s.rings('lob', nth, [keg])).toBeNull();
    for (const attack of ['roll', 'ring', 'barrel'] as const) expect(s.rings(attack, count(s.f) - 1, [keg])).toBeNull();
    expect(s.rings('lob', count(s.f) - 1, [keg])).toEqual({ rings: [keg], also: [{ shape: { kind: 'circle', ...keg }, class: null }] });
  });
});

describe('Sees (l.86) \"Hear a two-note sigh at blast\": the moment said (src/sim/boss/beats.ts, rule 3 of the seam)', () => {
  it('through the role: said once a lob, on the tick the last ring\'s strike begins, at no earlier ring\'s strike, and not while the ring is told', () => {
    const s = sporemother();
    const f = s.f;
    const last = lastThrown(f);
    const fuse = { id: last.fuse.id, liveAt: last.fuse.liveAt, endAt: last.fuse.endAt };
    const earlier = ringsOf(f, 'lob').filter((r) => r.fuse.nth < count(f) - 1).map((r) => r.fuse.liveAt);
    expect(sighs(f)).toEqual([]);
    // Out of the rings, to the side (as `flown` rides).
    rideTo(f, at(last.shape, bearing(f.body.pos, last.shape) + Math.PI / 2, last.shape.r + f.kit.roll.radiusL));
    until(f, () => f.state.clock.tick >= fuse.liveAt - 1, 'the tick before the last ring\'s strike');
    expect(f.state.clock.tick).toBe(fuse.liveAt - 1);
    expect(sighs(f)).toEqual([]);
    tick(f);
    expect(sighs(f)).toEqual([fuse.liveAt]);
    for (const before of earlier) expect(before).toBeLessThan(fuse.liveAt);
    until(f, () => f.state.clock.tick >= fuse.endAt + 1, 'the last ring\'s strike over');
    expect(sighs(f)).toEqual([fuse.liveAt]);
  });

  // "at the blast, laid over `cap pop`" (cues.tsv, B093; `cap pop` is the "landing or hit of Bo1", the
  // strike the frame's own sender says by looking, src/sim/boss/beats.ts rule 1). Through the whole frame.
  it('through the frame: in a loop the sigh is said once, on the tick the sender says the last bulb\'s strike', () => {
    const where = fightOf('Bombardier', false, LAND);
    const f = bossFixture({ level: where.level });
    enter(f, where.fight);
    const lob = kitCard('Bo1').name;
    const word = momentOf(f, SIGH);
    const strikes: Said[] = [];
    const said: number[] = [];
    const limit = f.ctx.ticks(f.data.number('level_length_s'));
    for (let i = 0; i < limit && bombardierOwn(f.state.boss!).loop < 1; i++) {
      const from = f.ctx.events.length;
      frameTick(f);
      for (const e of f.ctx.events.slice(from)) {
        if (e.type === 'attackBeat' && e.attack === lob && e.beat === 'strike') strikes.push(e);
        if (e.type === 'bossBeat' && e.moment === word) said.push(e.tick);
      }
    }
    expect(bombardierOwn(f.state.boss!).loop, 'the first loop was played').toBe(1);
    expect(said).toHaveLength(1);
    expect(strikes.length).toBeGreaterThan(0);
    expect(said[0]).toBe(strikes[strikes.length - 1]!.tick);
  });

  it('each loop\'s lob says it once, at its own last ring; the role with no signature says none', () => {
    const s = sporemother();
    const f = s.f;
    const want: number[] = [];
    for (const loop of [0, 1]) {
      until(f, () => own(f).loop >= loop, `loop ${loop}`);
      want.push(flown(f).impact);
    }
    expect(sighs(f)).toEqual(want);
    const p = plain();
    flown(p);
    until(p, () => own(p).loop >= 1, 'a loop of the plain role');
    expect(sighs(p)).toEqual([]);
  });

  it('the seam itself: a ring says it only on the tick it bursts, the lob\'s last alone, and only where the second rim stands on it', () => {
    const s = sporemother();
    const f = s.f;
    const last = lastThrown(f);
    const fuse = last.fuse;
    const said = () => { const before = sighs(f).length; expect(s.lays()).toBeNull(); return sighs(f).length - before; };
    // Told, not burst: nothing.
    expect(said()).toBe(0);
    const was = { lit: fuse.lit, liveAt: fuse.liveAt, nth: fuse.nth, attack: fuse.attack };
    // Burst on this tick: said.
    Object.assign(fuse, { lit: true, liveAt: f.state.clock.tick });
    expect(said()).toBe(1);
    // Its tick come and the ring not burst (a ring a stun cleared on its tick bursts no more): nothing.
    Object.assign(fuse, { lit: false });
    expect(said()).toBe(0);
    Object.assign(fuse, { lit: true });
    // Burst on an earlier tick: nothing more.
    Object.assign(fuse, { liveAt: f.state.clock.tick - 1 });
    expect(said()).toBe(0);
    Object.assign(fuse, { liveAt: f.state.clock.tick });
    // An earlier ring of the lob, and a ring of another attack: nothing.
    Object.assign(fuse, { nth: was.nth - 1 });
    expect(said()).toBe(0);
    Object.assign(fuse, { nth: was.nth, attack: 'roll' satisfies BombardierAttack });
    expect(said()).toBe(0);
    Object.assign(fuse, { attack: was.attack });
    // The rim gone from the ring (a lob cut short keeps none): nothing.
    const rim = own(f).neutral;
    own(f).neutral = [];
    expect(said()).toBe(0);
    // A rim that stands on another place than the ring's (a ring's breadth aside): nothing.
    for (const along of ['x', 'y'] as const) {
      own(f).neutral = rim.map((m) => (m.kind === 'circle' ? { ...m, [along]: m[along] + m.r } : m));
      expect(said()).toBe(0);
    }
    own(f).neutral = rim;
    expect(said()).toBe(1);
  });
});

describe('Happens (l.87): the last ring remains a cloud; the cloud kills her Thralls', () => {
  it('the cloud: the last ring\'s own place and size, Graze, staying, laid when its blast is over and ending sporemother.cloud_life_s after the impact', () => {
    const s = sporemother();
    const f = s.f;
    const { cloud, ring, impact, end } = clouded(s);
    expect(cloud.shape).toEqual(ring);
    // "Graze at most once per sec": ground that stays, not spent by a touch.
    expect(cloud).toMatchObject({ class: 'Graze', once: false, raw: rawOfClass(f, 'Graze'), owner: 'boss', ownerId: f.body.id });
    // Ground told already (beat.ts, Ground.told): live on the tick the blast's strike is over, in the fight's
    // first loop as in any other, with no tell of its own.
    expect(cloud.liveAt).toBe(end);
    expect(cloud.phase).toBe('live');
    expect(cloud.endAt - impact).toBe(f.ctx.ticks(n(f, 'sporemother.cloud_life_s')));
    expect(bloomClouds(f.state, f.body)).toEqual([cloud]);
  });

  it('no cloud of an earlier bulb: one cloud a lob, of its last ring', () => {
    const s = sporemother();
    const f = s.f;
    park(f);
    until(f, () => own(f).attack === 'lob' && own(f).lob.thrown === count(f), 'the last throw');
    const last = ringsOf(f, 'lob').find((r) => r.fuse.nth === count(f) - 1)!;
    until(f, () => {
      if (f.state.clock.tick >= last.fuse.endAt - 1) return true;
      expect(clouds(f)).toEqual([]);
      return false;
    }, 'the tick before the last ring\'s strike is over');
    const keg: Keg = { x: 1, y: 2, r: f.kit.lob.radiusL };
    for (let nth = 0; nth < count(f) - 1; nth++) expect(s.burst('lob', nth, keg)).toBeNull();
    for (const attack of ['roll', 'ring', 'barrel'] as const) expect(s.burst(attack, count(f) - 1, keg)).toBeNull();
    const ground = s.burst('lob', count(f) - 1, keg)!;
    expect(ground).toMatchObject({ name: BACKDRAFT_BLOOM, class: 'Graze', once: false, tellS: 0 });
    expect(ground.marks).toEqual([{ kind: 'circle', ...keg }]);
    expect(f.ctx.ticks(ground.lifeS) + f.ctx.ticks(kitCardNumber('Bo1', 'Strike', 'time_s'))).toBe(f.ctx.ticks(n(f, 'sporemother.cloud_life_s')));
  });

  it('a lob cut short lays no cloud: the bulb whose ring has no way out and those after it are cancelled, the last ring never locks', () => {
    const s = sporemother();
    const f = s.f;
    park(f);
    until(f, () => own(f).attack === 'lob' && own(f).lob.thrown === 1, 'the first throw');
    f.answer = () => false;
    untilPhase(f, 'recovery', 'lob');
    f.answer = () => undefined;
    expect(own(f).lob.thrown).toBeLessThan(count(f));
    expect(clouds(f)).toEqual([]);
  });

  it('the cloud kills her Thralls on contact: a helper whose hurt circle the cloud reaches dies on the cloud\'s first tick; one a hair beyond lives', () => {
    const s = sporemother();
    const f = s.f;
    const last = lastThrown(f);
    const c = last.shape;
    const [a, b] = helpersOf(f);
    // The size of a helper here is the test's own (the stub's helpers have none).
    a!.hurtRadius = 1 / 4;
    b!.hurtRadius = 1 / 4;
    // Out of the blast's own reach to its strike's end (a blast kills a helper it catches: the kit's), then
    // in the cloud's on the tick it is laid: the cloud is live from that tick (ground told already).
    const out = at(c, 1, c.r + a!.hurtRadius + NEAR);
    rideTo(f, at(c, bearing(f.body.pos, c) + Math.PI / 2, c.r + f.kit.roll.radiusL));
    until(f, () => {
      a!.pos = { ...out };
      b!.pos = at(c, 2, c.r + b!.hurtRadius + NEAR);
      return f.state.clock.tick >= last.fuse.endAt - 1;
    }, 'the tick before the last ring\'s strike is over');
    expect(clouds(f)).toEqual([]);
    expect(a!.gone).toBe(false);
    a!.pos = at(c, 1, c.r + a!.hurtRadius - NEAR);
    ticks(f, 1);
    const cloud = clouds(f)[0]!;
    expect(cloud.liveAt).toBe(f.state.clock.tick);
    until(f, () => a!.gone, 'the Thrall in the cloud dies');
    // On the cloud's first tick, or the one after (the signature's clock is asked before the role's).
    expect(f.state.clock.tick - cloud.liveAt).toBeLessThanOrEqual(1);
    expect(b!.gone).toBe(false);
  });

  it('Bo2 stays in its slot and the cloud is not refreshed: the bowl\'s tell begins on the kit\'s own tick, and the cloud\'s clock stands as laid', () => {
    const s = sporemother();
    const p = plain();
    const { cloud } = clouded(s);
    const was = { shape: structuredClone(cloud.shape), liveAt: cloud.liveAt, endAt: cloud.endAt };
    flown(p);
    expect(clouds(p)).toEqual([]);
    const bowlAt = (f: F) => {
      untilPhase(f, 'tell', 'roll');
      return f.state.clock.tick;
    };
    expect(bowlAt(s.f)).toBe(bowlAt(p));
    expect({ shape: cloud.shape, liveAt: cloud.liveAt, endAt: cloud.endAt }).toEqual(was);
  });
});

describe('Can do (l.88): the rolling ball into a live cloud earns the opening in Bo2\'s recovery\'s place', () => {
  it('the ball\'s leading part reaches a live cloud: that cloud ends on that tick and the opening is earned; a cloud the ball has not reached yet stands', () => {
    const s = sporemother();
    const f = s.f;
    park(f);
    untilPhase(f, 'tell', 'roll');
    const roll = own(f).roll;
    const u = { x: (roll.x1 - roll.x0) / roll.length, y: (roll.y1 - roll.y0) / roll.length };
    const r = f.kit.lob.radiusL;
    // A cloud on the lane, farther along than the ball's leading part is long and the cloud is wide.
    const along = f.kit.roll.leadingL + 2 * r;
    expect(along).toBeLessThan(roll.length);
    const cloud = cloudAt(f, { x: roll.x0 + u.x * along, y: roll.y0 + u.y * along });
    rideTo(f, at(middle(f), bearing(f.body.pos, middle(f)) + Math.PI / 2, f.fight.ring!.r / 2));
    until(f, () => {
      if (f.state.clock.tick >= roll.liveAt) return true;
      rideTo(f, at(middle(f), bearing(f.body.pos, middle(f)) + Math.PI / 2, f.fight.ring!.r / 2));
      return false;
    }, 'the ball rolls');
    // Not taken up before the ball rolls, nor while its front is short of the cloud.
    expect(cloud.phase).not.toBe('spent');
    expect(bloomOwn(f.fight).earned).toBe(false);
    const reached = until(f, () => cloud.phase === 'spent', 'the cloud taken up');
    expect(reached).toBeGreaterThan(0);
    expect(bloomOwn(f.fight).earned).toBe(true);
    // The front of the ball on that tick is at the cloud's near rim, by its own half width at most.
    const front = roll.length * Math.min(1, (f.state.clock.tick - roll.liveAt + 1) / (roll.endAt - roll.liveAt));
    expect(front).toBeGreaterThanOrEqual(along - r - f.kit.roll.wideL / 2);
    expect(front - roll.length / (roll.endAt - roll.liveAt)).toBeLessThan(along - r - f.kit.roll.wideL / 2 + NEAR);
    expect(f.state.clock.tick).toBeLessThan(roll.endAt);
  });

  it('through the role: the bowl aimed through a live cloud; at the end blast she stands open sporemother.backdraft_open_s in the recovery\'s place, the sack\'s pop said once on that tick, and the loop goes on', () => {
    const s = sporemother();
    const f = s.f;
    park(f);
    untilPhase(f, 'tell', 'roll');
    const roll = own(f).roll;
    const u = { x: (roll.x1 - roll.x0) / roll.length, y: (roll.y1 - roll.y0) / roll.length };
    const cloud = cloudAt(f, { x: roll.x0 + u.x * roll.length / 2, y: roll.y0 + u.y * roll.length / 2 });
    const aside = () => rideTo(f, at(middle(f), bearing(f.body.pos, middle(f)) + Math.PI / 2, f.fight.ring!.r / 2));
    const end = ringsOf(f, 'roll')[0]!;
    const endRing = structuredClone(end.shape);
    const endAt = end.fuse.endAt;
    expect(deflates(f)).toEqual([]);
    until(f, () => {
      if (own(f).phase !== 'tell' && own(f).phase !== 'strike') return true;
      aside();
      return false;
    }, 'the bowl\'s end');
    const up = f.state.clock.tick;
    expect(cloud.phase).toBe('spent');
    // "at the existing end blast": the end ring burst as the kit's, where it locked, and no other blast was laid.
    expect(up).toBe(endAt);
    expect(endRing.r).toBe(kitCardNumber('Bo2', 'Tell', 'radius_L'));
    expect(own(f)).toMatchObject({ phase: 'beat', attack: '' });
    expect(f.fight.open).toBe(true);
    expect(f.fight.openUntil - up).toBe(f.ctx.ticks(n(f, 'sporemother.backdraft_open_s')));
    expect(deflates(f)).toEqual([up]);
    expect(bloomOwn(f.fight).earned).toBe(false);
    until(f, () => {
      if (own(f).phase !== 'beat') return true;
      aside();
      return false;
    }, 'the opening\'s end');
    expect(f.state.clock.tick - up).toBe(f.ctx.ticks(n(f, 'sporemother.backdraft_open_s')));
    expect(f.fight.open).toBe(false);
    // What follows the bowl follows: the land's rest, then the plot.
    expect(own(f)).toMatchObject({ phase: 'rest', attack: '' });
    expect(deflates(f)).toEqual([up]);
  });

  it('through the role, the lob\'s own cloud: the last bulb lands near her, the rider keeps the cloud between him and her, the bowl\'s ball takes it up while it lives, and the opening follows the end blast', () => {
    const s = sporemother();
    const f = s.f;
    park(f);
    until(f, () => own(f).attack === 'lob' && own(f).lob.thrown === count(f) - 1, 'the throw before the last');
    // The last bulb lands before her: its ring's rim, the ball's half width with it, at her front edge, clear of her own hurt circle.
    const near = f.body.hurtRadius + f.kit.lob.radiusL + f.kit.roll.wideL / 2;
    rideTo(f, at(f.body.pos, bearing(f.body.pos, middle(f)), near));
    until(f, () => own(f).lob.thrown === count(f), 'the last throw');
    const last = ringsOf(f, 'lob').find((r) => r.fuse.nth === count(f) - 1)!;
    const ring = structuredClone(last.shape);
    const out = () => rideTo(f, at(ring, bearing(f.body.pos, ring), ring.r + f.kit.roll.radiusL));
    until(f, () => {
      if (f.state.clock.tick >= last.fuse.endAt) return true;
      out();
      return false;
    }, 'the last ring\'s strike over');
    expect(own(f).blasted).toBe(0);
    expect(clouds(f)).toHaveLength(1);
    const cloud = clouds(f)[0]!;
    // Beyond the cloud, on her line through its middle; he steps out of the lane once it has locked.
    until(f, () => {
      if (own(f).phase === 'tell' && own(f).attack === 'roll') return true;
      out();
      return false;
    }, 'the bowl\'s tell');
    const roll = own(f).roll;
    const aside = () => rideTo(f, at(ring, bearing(f.body.pos, ring) + Math.PI / 2, ring.r + f.kit.roll.radiusL + f.kit.roll.wideL));
    until(f, () => {
      if (cloud.phase === 'spent') return true;
      aside();
      return false;
    }, 'the cloud\'s end');
    // Taken up by the ball, while it lived: before its own end, the ball rolling.
    expect(f.state.clock.tick).toBeLessThan(cloud.endAt);
    expect(f.state.clock.tick).toBeGreaterThanOrEqual(roll.liveAt);
    expect(bloomOwn(f.fight).earned).toBe(true);
    until(f, () => {
      if (own(f).phase !== 'tell' && own(f).phase !== 'strike') return true;
      aside();
      return false;
    }, 'the bowl\'s end');
    expect(own(f)).toMatchObject({ phase: 'beat', attack: '' });
    expect(f.fight.open).toBe(true);
    expect(deflates(f)).toEqual([f.state.clock.tick]);
  });

  it('through the role: a bowl that reaches no cloud: the card\'s own recovery, not open, no pop; and the cloud off its lane lives its life out', () => {
    const s = sporemother();
    const f = s.f;
    park(f);
    untilPhase(f, 'tell', 'roll');
    const roll = own(f).roll;
    const u = { x: (roll.x1 - roll.x0) / roll.length, y: (roll.y1 - roll.y0) / roll.length };
    const r = f.kit.lob.radiusL;
    // Beside the lane, a hair beyond the ball's half width.
    const off = r + f.kit.roll.wideL / 2 + NEAR;
    const cloud = cloudAt(f, { x: roll.x0 + u.x * roll.length / 2 - u.y * off, y: roll.y0 + u.y * roll.length / 2 + u.x * off });
    const aside = () => rideTo(f, at(middle(f), bearing(f.body.pos, middle(f)) - Math.PI / 2, f.fight.ring!.r / 2));
    until(f, () => {
      if (own(f).phase === 'recovery') return true;
      aside();
      return false;
    }, 'the bowl\'s recovery');
    expect(own(f)).toMatchObject({ phase: 'recovery', attack: 'roll' });
    expect(own(f).until - f.state.clock.tick).toBe(f.ctx.ticks(kitCardDurationS('Bo2', 'Recovery')));
    expect(f.fight.open).toBe(false);
    expect(deflates(f)).toEqual([]);
    expect(cloud.phase).not.toBe('spent');
    expect(bloomOwn(f.fight).earned).toBe(false);
  });

  it('only a live cloud, only the ball\'s leading part: a cloud that goes live behind the rolling ball, its leading part past it, is not taken up, and earns nothing', () => {
    const s = sporemother();
    const f = s.f;
    park(f);
    untilPhase(f, 'tell', 'roll');
    const roll = own(f).roll;
    // The cloud at the lane's start; the ball's leading part is clear of it once its front has come this far.
    const clear = f.kit.lob.radiusL + f.kit.roll.wideL / 2 + f.kit.roll.leadingL;
    expect(clear).toBeLessThan(roll.length);
    const travel = roll.endAt - roll.liveAt;
    const passedAt = roll.liveAt + Math.ceil((clear / roll.length) * travel) + 1;
    expect(passedAt).toBeLessThan(roll.endAt);
    const cloud = cloudAt(f, { x: roll.x0, y: roll.y0 }, passedAt - f.state.clock.tick);
    const aside = () => rideTo(f, at(middle(f), bearing(f.body.pos, middle(f)) + Math.PI / 2, f.fight.ring!.r / 2));
    until(f, () => {
      if (own(f).phase === 'recovery') return true;
      aside();
      return false;
    }, 'the bowl\'s recovery');
    expect(f.state.clock.tick).toBeGreaterThan(cloud.liveAt);
    expect(cloud.phase).not.toBe('spent');
    expect(deflates(f)).toEqual([]);
  });

  it('the ball that waits takes up nothing: a live cloud at the lane\'s start stands through the bowl\'s tell and ends on the tick the ball rolls', () => {
    const s = sporemother();
    const f = s.f;
    park(f);
    untilPhase(f, 'tell', 'roll');
    const roll = own(f).roll;
    const cloud = cloudAt(f, { x: roll.x0, y: roll.y0 });
    const aside = () => rideTo(f, at(middle(f), bearing(f.body.pos, middle(f)) + Math.PI / 2, f.fight.ring!.r / 2));
    until(f, () => {
      if (f.state.clock.tick >= roll.liveAt - 1) return true;
      expect(cloud.phase).not.toBe('spent');
      aside();
      return false;
    }, 'the tick before the ball rolls');
    expect(cloud.phase).not.toBe('spent');
    expect(bloomOwn(f.fight).earned).toBe(false);
    until(f, () => cloud.phase === 'spent', 'the cloud taken up');
    expect(f.state.clock.tick - roll.liveAt).toBeLessThanOrEqual(1);
    expect(bloomOwn(f.fight).earned).toBe(true);
  });

  it('only the cloud the ball crossed ends early: another live cloud off the lane stands', () => {
    const s = sporemother();
    const f = s.f;
    park(f);
    untilPhase(f, 'tell', 'roll');
    const roll = own(f).roll;
    const u = { x: (roll.x1 - roll.x0) / roll.length, y: (roll.y1 - roll.y0) / roll.length };
    const r = f.kit.lob.radiusL;
    const on = cloudAt(f, { x: roll.x0 + u.x * roll.length / 2, y: roll.y0 + u.y * roll.length / 2 });
    const offL = r + f.kit.roll.wideL / 2 + NEAR;
    const off = cloudAt(f, { x: roll.x0 + u.x * roll.length / 2 - u.y * offL, y: roll.y0 + u.y * roll.length / 2 + u.x * offL });
    const aside = () => rideTo(f, at(middle(f), bearing(f.body.pos, middle(f)) - Math.PI / 2, f.fight.ring!.r / 2));
    until(f, () => {
      if (f.state.clock.tick >= roll.endAt) return true;
      aside();
      return false;
    }, 'the ball at its lane\'s end');
    expect(on.phase).toBe('spent');
    expect(off.phase).not.toBe('spent');
  });

  it('the opening is once a bowl and only in the bowl\'s recovery\'s place; a new bowl\'s lock begins unearned', () => {
    const s = sporemother();
    const f = s.f;
    bloomOwn(f.fight).earned = true;
    for (const attack of ['lob', 'ring', 'barrel'] as const) expect(s.recovers(attack)).toBeNull();
    expect(deflates(f)).toEqual([]);
    expect(s.recovers('roll')).toEqual({ openS: n(f, 'sporemother.backdraft_open_s') });
    expect(deflates(f)).toEqual([f.state.clock.tick]);
    expect(s.recovers('roll')).toBeNull();
    expect(deflates(f)).toEqual([f.state.clock.tick]);
    // A bowl broken off after the ball took up a cloud leaves nothing earned for the next.
    bloomOwn(f.fight).earned = true;
    expect(s.rings('roll', 0, [{ x: 0, y: 0, r: f.kit.roll.radiusL }])).toBeNull();
    expect(bloomOwn(f.fight).earned).toBe(false);
  });
});

describe('Never (l.89): no extra blast, no cloud outside the warned rings, no stacked damage', () => {
  it('no stacked damage on the shared impact: the cloud is not live on any tick the last ring\'s blast is', () => {
    const s = sporemother();
    const { cloud, end } = clouded(s);
    expect(cloud.liveAt).toBeGreaterThanOrEqual(end);
  });

  it('the cloud asks no check of its own: its place was counted in the last ring\'s lock (the ring\'s `also` mark), and it is laid whatever a check would answer then', () => {
    const s = sporemother();
    const f = s.f;
    const last = lastThrown(f);
    // The last ring's own lock asked the way out with the ring among its marks: the cloud's own place and size.
    const asked = f.calls.wayOut.at(-1)!;
    expect(asked.marks.filter((m) => m.kind === 'circle' && m.x === last.shape.x && m.y === last.shape.y && m.r === last.shape.r).length).toBeGreaterThanOrEqual(1);
    // Out of the rings, as the rider of the cloud's own test stands.
    rideTo(f, at(last.shape, bearing(f.body.pos, last.shape) + Math.PI / 2, last.shape.r + f.kit.roll.radiusL));
    f.answer = (marks) => (marks.length === 1 && own(f).blasts.length === 0 ? false : undefined);
    until(f, () => f.state.clock.tick >= last.fuse.endAt, 'the last ring\'s strike over');
    const checks = f.calls.wayOut.length;
    ticks(f, 1);
    expect(f.calls.wayOut.filter((c) => !c.answer)).toEqual([]);
    expect(f.calls.wayOut).toHaveLength(checks);
    expect(clouds(f)).toHaveLength(1);
    expect(own(f)).toMatchObject({ phase: 'recovery', attack: 'lob' });
  });

  it('no mark but the kit\'s and the cloud, through a whole loop', () => {
    const s = sporemother();
    const f = s.f;
    const names = new Set<string>();
    const seen = (holds: () => boolean) => () => {
      for (const h of standing(f)) names.add(h.attack);
      return holds();
    };
    park(f);
    until(f, seen(() => own(f).attack === 'lob' && own(f).lob.thrown === count(f)), 'the last throw');
    // Out of the last ring: a rider who stands in it has no way out of a cloud with no tell (the role's check).
    rideTo(f, at(middle(f), bearing(f.body.pos, middle(f)) + Math.PI / 2, f.kit.lob.radiusL + f.kit.roll.radiusL));
    until(f, seen(() => clouds(f).length > 0), 'the cloud');
    park(f);
    until(f, seen(() => own(f).phase === 'opening'), 'the loop\'s opening');
    expect([...names].sort()).toEqual([BACKDRAFT_BLOOM, kitCard('Bo1').name, kitCard('Bo2').name, kitCard('Bo3').name].sort());
  });
});

describe('The stronger form (l.90): Bo4 keeps its slot', () => {
  it('the stronger form\'s loop comes to the Bellows Sack after the plot, as the kit\'s, with the kit\'s own ring', () => {
    const s = sporemother(true);
    const p = plain(true);
    const seen = (f: F) => {
      park(f);
      untilPhase(f, 'tell', 'barrel');
      return { tick: f.state.clock.tick, rings: ringsOf(f, 'barrel').map((r) => r.shape) };
    };
    const mine = seen(s.f);
    expect(mine).toEqual(seen(p));
    expect(mine.rings).toHaveLength(1);
  });
});
