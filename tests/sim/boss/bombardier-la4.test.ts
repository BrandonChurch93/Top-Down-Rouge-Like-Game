// Chain Blast, the signature of the Cinder Dung-Roller (game-plan/boss-cards/LA4-scorched-wastes.md l.98 to
// l.104): one describe a line of its card, Sees, Happens, Can do, Never and the stronger form. Every
// expected number is read from the data by its name, never from the signature's file.
//
// Two ways: the signature's seams asked as the role asks them, to prove each answer; and the Dung-Roller's
// loop run through the role's maker itself (`bombardier(frame, [chainBlast()])`: alone, not the list of
// roles.ts), to prove a blast of his takes a Skitterer for a husk, the husk's ring is laid, and its burst flips
// him.
import { describe, expect, it, vi } from 'vitest';
import { addHazard } from '../../../src/sim/contract/index';
import type { Enemy, Hazard, Shape, Vec } from '../../../src/sim/contract/index';
import { bombardier, bombardierOwn } from '../../../src/sim/boss/bombardier';
import type { BombardierAttack, BombardierKit } from '../../../src/sim/boss/bombardier';
import { CHAIN_BLAST, CHAIN_BLAST_KEY, chainBlast, chainOwn } from '../../../src/sim/boss/bombardier-la4';
import type { Husk } from '../../../src/sim/boss/bombardier-la4';
import { tellSeconds } from '../../../src/sim/boss/role';
import { HEALTH, NEAR, at, hazardById, phaseLog, rawOfClass, rideTo, roleFixture, tick, until, untilPhase } from './role-helpers';
import type { RoleFixture } from './role-helpers';
import { bodyOfBehaviour, momentOf, moments } from './helpers';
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
/** The Wastes. */
const LAND = chainBlast().land;
/** No ride and no stun of the kit's: the Dung-Roller stands where a test puts him (the role's ride is the role's own test's). */
const STILL = { keepFromL: null, keepToL: null, fleeL: null };

/** The Dung-Roller: the Bombardier's role with the Wastes' signature; `plain` is the role with none, on the same ground. */
function roller(strong = false) {
  const sign = chainBlast();
  const f: F = roleFixture((frame) => bombardier(frame, [sign]), 'Bombardier', strong, LAND);
  Object.assign(f.kit, STILL);
  const seams = sign.seams;
  return {
    f,
    sign,
    catches: (helper: Enemy, attack: BombardierAttack, nth: number) => seams.catches!(f.state, f.ctx, f.fight, f.body, helper, { attack, nth, x: helper.pos.x, y: helper.pos.y, r: f.kit.lob.radiusL }),
    burst: (attack: BombardierAttack, nth: number) => seams.burst!(f.state, f.ctx, f.fight, f.body, { attack, nth, x: 0, y: 0, r: f.kit.lob.radiusL, hit: false, self: false, fell: [] }),
    tick: () => seams.tick!(f.state, f.ctx, f.fight, f.body),
    staggers: () => seams.staggers!(f.state, f.ctx, f.fight, f.body),
    staggersInStand: () => seams.staggersInStand!(f.state, f.ctx, f.fight, f.body),
  };
}
type Roller = ReturnType<typeof roller>;
function plain(strong = false): F {
  const f: F = roleFixture((frame) => bombardier(frame, []), 'Bombardier', strong, LAND);
  Object.assign(f.kit, STILL);
  return f;
}

const own = (f: F) => bombardierOwn(f.fight);
const mine = (f: F) => chainOwn(f.fight);
const middle = (f: F): Vec => ({ x: f.fight.ring!.x, y: f.fight.ring!.y });
const helpersOf = (f: F): Enemy[] => f.state.enemies.filter((e) => e.form === 'helper' && !e.gone);
const radius = (f: F) => n(f, 'dungroller.chain_radius_L');
const tellTicks = (f: F) => f.ctx.ticks(tellSeconds(f.data, own(f), n(f, 'dungroller.chain_tell_s')));
const beatTicks = (f: F) => f.ctx.ticks(n(f, 'dungroller.chain_beat_s'));
const ringsOf = (f: F, attack: BombardierAttack) => own(f).blasts.filter((b) => b.attack === attack).map((b) => ({ fuse: b, hazard: hazardById(f, b.id), shape: hazardById(f, b.id).shape as Circle }));
/** The husks' rings that stand, as the role laid them. */
const chains = (f: F): Hazard[] => f.state.hazards.filter((h) => h.attack === CHAIN_BLAST && h.phase !== 'spent');
/** The moments the data keys to the Dung-Roller whose cues the plan words so (game-plan/sound/cues.tsv), and the ticks each was said on. */
const POP = /Cinder Husk bursts/;
const FLIP = /signature or counter moment: Chain Blast/;
const said = (f: F, words: RegExp) => moments(f as unknown as BossFixture, momentOf(f as unknown as BossFixture, words)).map((e) => e.tick);
/** The size of a helper here is the test's own (the stub's helpers have none). */
const SIZE = 1 / 4;

/** The rider stands in the ring's middle: far from him. */
function park(f: F): void {
  rideTo(f, middle(f));
}

/** The way from him to the ring's middle: he stands by the wall, as the frame lays him. */
const inward = (f: F) => bearing(f.body.pos, middle(f));

/**
 * Through the role: the lob's first keg is locked where the rider stands, `away` from his middle on the
 * way to the ring's middle, and a Skitterer is set `off` from that keg's middle toward him; the rider then
 * rides away. The others are sent far from every keg.
 */
function lobbed(r: Roller, away: number, off: number) {
  const f = r.f;
  rideTo(f, at(f.body.pos, inward(f), away));
  untilPhase(f, 'tell', 'lob');
  const ring = ringsOf(f, 'lob')[0]!;
  const all = helpersOf(f);
  for (const e of all) e.hurtRadius = SIZE;
  const [a, ...rest] = all;
  const place = at(ring.shape, inward(f) + Math.PI, off);
  a!.pos = { ...place };
  rest.forEach((e, k) => (e.pos = at(middle(f), inward(f) + ((k + 1) * Math.PI) / 4, f.kit.ringR - f.kit.lob.radiusL)));
  park(f);
  return { ring, husk: a!, place, rest };
}

/** Play on, the rider in the ring's middle, to a tick; the helpers stay where they are (the stub moves none). */
function to(f: F, when: number): void {
  until(f, () => {
    if (f.state.clock.tick >= when) return true;
    park(f);
    return false;
  }, `the tick ${when}`);
}

/** By hand: a husk of a helper where it stands, its ring laid as the role lays it, and told to the signature. */
function ignite(r: Roller, helper: Enemy, attack: BombardierAttack = 'lob', nth = 0): { husk: Husk; ring: Hazard } {
  const f = r.f;
  expect(r.catches(helper, attack, nth)).toBe(true);
  const ground = r.burst(attack, nth)!;
  const now = f.state.clock.tick;
  const liveAt = now + tellTicks(f);
  const endAt = liveAt + beatTicks(f);
  let ring: Hazard | null = null;
  for (const shape of ground.marks) {
    const h = addHazard(f.state, { ownerId: f.body.id, owner: 'boss', attack: ground.name, class: ground.class, phase: 'tell', shape, liveAt, endAt, once: ground.once, raw: rawOfClass(f, ground.class), own: {} });
    const c = shape as Circle;
    if (c.x === helper.pos.x && c.y === helper.pos.y) ring = h;
  }
  r.tick();
  return { husk: mine(f).husks.find((k) => k.id === helper.id)!, ring: ring! };
}

/** By hand: a helper of the fight, at a place. */
function skitterer(f: F, where: Vec): Enemy {
  const body = f.ctx.modules.enemies.spawn(f.state, f.ctx, { body: helperBody(f), form: 'helper', pos: { ...where }, hpMult: 1, hp: null, slot: -1 });
  body.hurtRadius = SIZE;
  return body;
}
const helperBody = (f: F) => bodyOfBehaviour(LAND, f.kit.helper);

describe('Chain Blast: the signature of the Cinder Dung-Roller (LA4-scorched-wastes.md l.98)', () => {
  it('is the Bombardier\'s signature of the Wastes, under its own key and the card\'s name', () => {
    const sign = chainBlast();
    expect(sign.role).toBe('Bombardier');
    expect(sign.name).toBe('Chain Blast');
    expect(sign.key).toBe(CHAIN_BLAST_KEY);
    expect(CHAIN_BLAST).toBe(sign.name);
    const r = roller();
    expect(r.f.state.meta.level.land).toBe(LAND);
    expect(mine(r.f)).toEqual({ husks: [], flipBy: 0 });
  });
});

describe('Sees (l.99): a Skitterer one of his blasts hits does not burst; it curls into a husk and a ring fills round it', () => {
  it('through the role: the Skitterer the lob\'s ring reaches lives on as a husk where it stood, held still at least the tell; one a hair beyond the ring is none; the kit\'s ring is told nobody fell', () => {
    for (const [off, caught] of [[-NEAR, true], [NEAR, false]] as const) {
      const r = roller();
      const f = r.f;
      const s = lobbed(r, f.kit.ringR, 0);
      s.husk.pos = at(s.ring.shape, 1, s.ring.shape.r + SIZE + off);
      const place = { ...s.husk.pos };
      to(f, s.ring.hazard.liveAt - 1);
      expect(mine(f).husks).toEqual([]);
      tick(f);
      expect(s.husk.gone).toBe(false);
      expect(s.ring.fuse.fell).toEqual([]);
      if (!caught) {
        expect(mine(f).husks).toEqual([]);
        expect(s.husk.stunUntil).toBe(0);
        continue;
      }
      expect(mine(f).husks).toEqual([{ id: s.husk.id, x: place.x, y: place.y, state: 'caught', attack: 'lob', nth: 0, hazard: -1, liveAt: 0, endAt: 0 }]);
      expect(s.husk.stunUntil).toBe(s.ring.hazard.liveAt + f.ctx.ticks(n(f, 'dungroller.chain_tell_s')));
      // No ring of the husk's yet: the lob's strike is not over (WAITS).
      expect(chains(f)).toEqual([]);
    }
  });

  it('through the role: on the tick the blast\'s strike is over the husk\'s ring is laid, a circle of dungroller.chain_radius_L round it, Hit, once, for the role\'s tell of dungroller.chain_tell_s and a beat of dungroller.chain_beat_s; the husk holds still to its burst', () => {
    const r = roller();
    const f = r.f;
    const s = lobbed(r, f.kit.ringR, 0);
    to(f, s.ring.hazard.endAt - 1);
    expect(chains(f)).toEqual([]);
    const tell = tellTicks(f);
    tick(f);
    const laid = chains(f);
    expect(laid).toHaveLength(1);
    const h = laid[0]!;
    expect(h.shape).toEqual({ kind: 'circle', x: s.place.x, y: s.place.y, r: radius(f) });
    expect(h).toMatchObject({ class: 'Hit', once: true, raw: rawOfClass(f, 'Hit'), owner: 'boss', ownerId: f.body.id, phase: 'tell' });
    expect(h.liveAt - f.state.clock.tick).toBe(tell);
    expect(h.endAt - h.liveAt).toBe(beatTicks(f));
    // The first loop's tell is the longer (the role's own sum): never under the card's.
    expect(tell).toBeGreaterThan(f.ctx.ticks(n(f, 'dungroller.chain_tell_s')));
    tick(f);
    expect(mine(f).husks).toEqual([{ id: s.husk.id, x: s.place.x, y: s.place.y, state: 'told', attack: 'lob', nth: 0, hazard: h.id, liveAt: h.liveAt, endAt: h.endAt }]);
    expect(s.husk.stunUntil).toBe(h.liveAt);
    expect(s.husk.gone).toBe(false);
    // Its hiss is the tell of that ring: the frame's senders say a hazard's tell by looking, under the name on
    // the hazard (beats.test.ts holds that), and the name is the card's.
    expect(h.attack).toBe('Chain Blast');
  });

  it('every blast of his takes a Skitterer: the lob, the bowl, the mine ring and the boulder each; the rings of two blasts are asked for apart, each on its own blast\'s end', () => {
    const attacks: BombardierAttack[] = ['lob', 'roll', 'ring', 'barrel'];
    for (const attack of attacks) {
      const r = roller();
      const f = r.f;
      const a = skitterer(f, at(middle(f), 1, 2));
      const b = skitterer(f, at(middle(f), 2, 3));
      expect(r.catches(a, attack, 0)).toBe(true);
      expect(r.catches(b, attack, 1)).toBe(true);
      expect(mine(f).husks.map((k) => [k.id, k.attack, k.nth, k.state])).toEqual([[a.id, attack, 0, 'caught'], [b.id, attack, 1, 'caught']]);
      // Another blast's end asks for none.
      expect(r.burst(attack === 'lob' ? 'ring' : 'lob', 0)).toBeNull();
      expect(r.burst(attack, 2)).toBeNull();
      const first = r.burst(attack, 0)!;
      expect(first).toEqual({ name: CHAIN_BLAST, class: 'Hit', tellS: n(f, 'dungroller.chain_tell_s'), lifeS: n(f, 'dungroller.chain_beat_s'), once: true, marks: [{ kind: 'circle', x: a.pos.x, y: a.pos.y, r: radius(f) }] });
      expect(mine(f).husks.map((k) => k.state)).toEqual(['asked', 'caught']);
      // Asked once.
      expect(r.burst(attack, 0)).toBeNull();
    }
  });

  it('two Skitterers one blast catches get their rings together, one ground of two circles', () => {
    const r = roller();
    const f = r.f;
    const a = skitterer(f, at(middle(f), 1, 2));
    const b = skitterer(f, at(middle(f), 2, 3));
    r.catches(a, 'ring', 2);
    r.catches(b, 'ring', 2);
    const ground = r.burst('ring', 2)!;
    expect(ground.marks).toEqual([{ kind: 'circle', x: a.pos.x, y: a.pos.y, r: radius(f) }, { kind: 'circle', x: b.pos.x, y: b.pos.y, r: radius(f) }]);
  });

  it('each husk knows its own ring by its place: of husks in one line down the ring and in one line across it, each a tick behind the last', () => {
    const r = roller();
    const f = r.f;
    const a = skitterer(f, at(middle(f), 1, 2));
    const b = skitterer(f, { x: a.pos.x, y: a.pos.y + 3 * radius(f) });
    const c = skitterer(f, { x: a.pos.x + 3 * radius(f), y: a.pos.y });
    const first = ignite(r, b, 'lob', 0);
    f.state.clock.tick += 1;
    const second = ignite(r, c, 'lob', 1);
    f.state.clock.tick += 1;
    const third = ignite(r, a, 'lob', 2);
    expect(mine(f).husks.map((k) => [k.id, k.hazard, k.liveAt])).toEqual([[b.id, first.ring.id, first.ring.liveAt], [c.id, second.ring.id, second.ring.liveAt], [a.id, third.ring.id, third.ring.liveAt]]);
    expect([second.ring.liveAt, third.ring.liveAt]).toEqual([first.ring.liveAt + 1, first.ring.liveAt + 2]);
  });

  it('a Skitterer the weapons hold still longer than the tell stays held as long', () => {
    const r = roller();
    const f = r.f;
    const a = skitterer(f, at(middle(f), 1, 2));
    const long = f.state.clock.tick + 2 * f.ctx.ticks(n(f, 'dungroller.chain_tell_s'));
    a.stunUntil = long;
    r.catches(a, 'lob', 0);
    expect(a.stunUntil).toBe(long);
  });
});

describe('Happens (l.100): at the tell\'s end the husk bursts; with him in its ring he takes the share and flips, open', () => {
  it('through the role: the husk dies on the tick its ring goes live, its pop said on that tick and once; the ring hurts as a Hit for its beat and is gone', () => {
    const r = roller();
    const f = r.f;
    const s = lobbed(r, f.kit.ringR, 0);
    to(f, s.ring.hazard.endAt);
    const h = chains(f)[0]!;
    to(f, h.liveAt - 1);
    expect(s.husk.gone).toBe(false);
    expect(h.phase).toBe('tell');
    expect(said(f, POP)).toEqual([]);
    tick(f);
    expect(s.husk.gone).toBe(true);
    expect(h.phase).toBe('live');
    expect(said(f, POP)).toEqual([h.liveAt]);
    expect(mine(f).husks.map((k) => k.state)).toEqual(['burst']);
    // He is far from it: no flip.
    expect(mine(f).flipBy).toBe(0);
    to(f, h.endAt);
    expect(chains(f)).toEqual([]);
    expect(mine(f).husks).toEqual([]);
    expect(said(f, POP)).toEqual([h.liveAt]);
    expect(said(f, FLIP)).toEqual([]);
    expect(f.body.hp).toBe(HEALTH);
  });

  it('through the role: a husk whose ring reaches his hurt circle flips him on the tick it bursts: he stands open dungroller.overturn_open_s, has taken bombardier.self_blast_share of his whole health once, and the flip is said once; a ring a hair short flips nobody', () => {
    for (const [off, caught] of [[-NEAR, true], [NEAR, false]] as const) {
      const r = roller();
      const f = r.f;
      // The keg lands where its ring is a hair short of him; the Skitterer in it stands by him.
      const lob = f.kit.lob.radiusL;
      const s = lobbed(r, lob + f.body.hurtRadius + NEAR, 0);
      s.husk.pos = at(f.body.pos, inward(f), radius(f) + f.body.hurtRadius + off);
      // In the keg's ring, and the keg has not caught him.
      expect(Math.hypot(s.husk.pos.x - s.ring.shape.x, s.husk.pos.y - s.ring.shape.y)).toBeLessThan(lob + SIZE);
      to(f, s.ring.hazard.endAt);
      expect(own(f).blasted).toBe(0);
      const h = chains(f)[0]!;
      to(f, h.liveAt - 1);
      expect(f.fight.open).toBe(false);
      expect(f.body.hp).toBe(HEALTH);
      const was = { phase: own(f).phase, attack: own(f).attack };
      tick(f);
      expect(said(f, POP)).toEqual([h.liveAt]);
      if (!caught) {
        expect(f.fight.open).toBe(false);
        expect(own(f)).toMatchObject(was);
        expect(f.body.hp).toBe(HEALTH);
        expect(said(f, FLIP)).toEqual([]);
        to(f, h.endAt + 1);
        expect(said(f, FLIP)).toEqual([]);
        expect(own(f).blasted).toBe(0);
        continue;
      }
      expect(f.fight.open).toBe(true);
      expect(f.fight.openUntil - f.state.clock.tick).toBe(f.ctx.ticks(n(f, 'dungroller.overturn_open_s')));
      expect(f.body.hp).toBeCloseTo(HEALTH * (1 - n(f, 'bombardier.self_blast_share')), 9);
      expect(own(f).blasted).toBe(1);
      expect(said(f, FLIP)).toEqual([h.liveAt]);
      expect(mine(f).flipBy).toBe(0);
      // Open to the end of those seconds and no longer; flipped once.
      const end = f.fight.openUntil;
      to(f, end - 1);
      expect(f.fight.open).toBe(true);
      to(f, end + 1);
      expect(f.fight.open).toBe(false);
      expect(said(f, FLIP)).toEqual([h.liveAt]);
      expect(own(f).blasted).toBe(1);
    }
  });

  it('the flip is the role\'s to ask for while the burst is live, and is given once: after the beat it is lost', () => {
    const r = roller();
    const f = r.f;
    const a = skitterer(f, at(f.body.pos, inward(f), radius(f)));
    const { ring } = ignite(r, a);
    f.state.clock.tick = ring.liveAt - 1;
    r.tick();
    expect(r.staggers()).toBeNull();
    f.state.clock.tick = ring.liveAt;
    r.tick();
    expect(mine(f).flipBy).toBe(ring.endAt);
    expect(r.staggers()).toEqual({ openS: n(f, 'dungroller.overturn_open_s'), blast: true });
    expect(r.staggers()).toBeNull();
    expect(said(f, FLIP)).toEqual([ring.liveAt]);
    // Not asked while the burst was live (the kit's opening, a beat of the walk in): no flip after it.
    const g = roller();
    const b = skitterer(g.f, at(g.f.body.pos, inward(g.f), radius(g.f)));
    const second = ignite(g, b);
    g.f.state.clock.tick = second.ring.liveAt;
    g.tick();
    g.f.state.clock.tick = second.ring.endAt - 1;
    g.tick();
    expect(mine(g.f).flipBy).toBe(second.ring.endAt);
    g.f.state.clock.tick = second.ring.endAt;
    g.tick();
    expect(g.staggers()).toBeNull();
    expect(said(g.f, FLIP)).toEqual([]);
  });

  it('"overriding the kit\'s 1.5 s self-blast stun" (l.100), through the role, the card\'s own case (l.101): the keg that lights the Skitterer under him catches him too; the husk bursts while he stands in the kit\'s stun: he takes the share a second time, the flip is said, and he stands open dungroller.overturn_open_s from the burst, never shorter than the stand he stood in', () => {
    const r = roller();
    const f = r.f;
    const lob = f.kit.lob.radiusL;
    // The keg lands where its ring reaches him by a hair; the Skitterer in it stands by him.
    const s = lobbed(r, lob + f.body.hurtRadius - NEAR, 0);
    s.husk.pos = at(f.body.pos, inward(f), radius(f) + f.body.hurtRadius - NEAR);
    expect(Math.hypot(s.husk.pos.x - s.ring.shape.x, s.husk.pos.y - s.ring.shape.y)).toBeLessThan(lob + SIZE);
    to(f, s.ring.hazard.endAt);
    // The kit's own rule: the share once, and its stun, open.
    expect(own(f).blasted).toBe(1);
    expect(f.fight.open).toBe(true);
    const kitEnd = f.fight.openUntil;
    const h = chains(f)[0]!;
    // The husk bursts within the kit's stun.
    expect(h.liveAt).toBeLessThan(kitEnd);
    to(f, h.liveAt - 1);
    expect(f.fight.open).toBe(true);
    expect(own(f).blasted).toBe(1);
    expect(said(f, FLIP)).toEqual([]);
    const before = f.body.hp;
    tick(f);
    expect(said(f, POP)).toEqual([h.liveAt]);
    expect(said(f, FLIP)).toEqual([h.liveAt]);
    expect(own(f).blasted).toBe(2);
    expect(f.body.hp).toBeCloseTo(before - f.body.maxHp * n(f, 'bombardier.self_blast_share'), 9);
    expect(mine(f).flipBy).toBe(0);
    const flipEnd = h.liveAt + f.ctx.ticks(n(f, 'dungroller.overturn_open_s'));
    // The overturn is the longer here, so the card's seconds run from the burst.
    expect(flipEnd).toBeGreaterThan(kitEnd);
    expect(f.fight.open).toBe(true);
    expect(f.fight.openUntil).toBe(flipEnd);
    to(f, flipEnd - 1);
    expect(f.fight.open).toBe(true);
    to(f, flipEnd + 1);
    expect(f.fight.open).toBe(false);
    // Flipped once, the share twice: the keg's and the husk's.
    expect(said(f, FLIP)).toEqual([h.liveAt]);
    expect(own(f).blasted).toBe(2);
  });

  it('asked in a stand as out of one, the one reckoning: the flip with the share while the burst is live, once; whichever of the two is asked first has it', () => {
    for (const first of ['staggersInStand', 'staggers'] as const) {
      const r = roller();
      const f = r.f;
      const a = skitterer(f, at(f.body.pos, inward(f), radius(f)));
      const { ring } = ignite(r, a);
      f.state.clock.tick = ring.liveAt - 1;
      r.tick();
      expect(r.staggersInStand()).toBeNull();
      f.state.clock.tick = ring.liveAt;
      r.tick();
      expect(r[first]()).toEqual({ openS: n(f, 'dungroller.overturn_open_s'), blast: true });
      expect(r.staggersInStand()).toBeNull();
      expect(r.staggers()).toBeNull();
      expect(said(f, FLIP)).toEqual([ring.liveAt]);
    }
  });

  it('one hop: a Skitterer the husk\'s burst reaches dies as ash on that tick and is no husk, with no ring of its own; one a hair beyond lives; another husk in the ring keeps its own ring and clock', () => {
    const r = roller();
    const f = r.f;
    const a = skitterer(f, at(middle(f), 0, 0));
    const near = skitterer(f, at(a.pos, 1, radius(f) + SIZE - NEAR));
    const beyond = skitterer(f, at(a.pos, 2, radius(f) + SIZE + NEAR));
    // The other husk: in the first's ring, on the far side of the Skitterer beyond it.
    const other = skitterer(f, at(a.pos, 2 + Math.PI, radius(f) / 2));
    const first = ignite(r, a, 'lob', 0);
    // The other husk: of a later blast, its ring a tick behind.
    f.state.clock.tick += 1;
    const second = ignite(r, other, 'lob', 1);
    expect(second.ring.liveAt).toBe(first.ring.liveAt + 1);
    f.state.clock.tick = first.ring.liveAt - 1;
    r.tick();
    expect([a.gone, near.gone, beyond.gone, other.gone]).toEqual([false, false, false, false]);
    f.state.clock.tick = first.ring.liveAt;
    r.tick();
    expect([a.gone, near.gone, beyond.gone, other.gone]).toEqual([true, true, false, false]);
    expect(mine(f).husks.map((k) => [k.id, k.state])).toEqual([[a.id, 'burst'], [other.id, 'told']]);
    // No ring but the two husks'.
    expect(chains(f).map((h) => h.id)).toEqual([first.ring.id, second.ring.id]);
    expect(said(f, POP)).toEqual([first.ring.liveAt]);
    f.state.clock.tick = second.ring.liveAt;
    r.tick();
    expect(other.gone).toBe(true);
    expect(said(f, POP)).toEqual([first.ring.liveAt, second.ring.liveAt]);
    expect(beyond.gone).toBe(false);
  });
});

describe('Happens, his death: a husk that bursts when he is dead flips nobody', () => {
  it('the burst is said and he is not flipped', () => {
    const r = roller();
    const f = r.f;
    const a = skitterer(f, at(f.body.pos, inward(f), radius(f)));
    const { ring } = ignite(r, a);
    f.body.gone = true;
    f.state.clock.tick = ring.liveAt;
    r.tick();
    expect(said(f, POP)).toEqual([ring.liveAt]);
    expect(mine(f).flipBy).toBe(0);
  });
});

describe('Can do (l.101): herd a Skitterer by him, let his own keg light it, ride out of its ring and punish the flip', () => {
  it('through the role, beside the plain role on the same ground: the plain role\'s keg kills the Skitterer and he fights on; with the signature the same keg, at the same ticks, leaves a husk that flips him', () => {
    const p = plain();
    const r = roller();
    const stage = (f: F) => {
      rideTo(f, at(f.body.pos, inward(f), f.kit.lob.radiusL + f.body.hurtRadius + NEAR));
      untilPhase(f, 'tell', 'lob');
      const ring = ringsOf(f, 'lob')[0]!;
      const all = helpersOf(f);
      for (const e of all) e.hurtRadius = SIZE;
      all[0]!.pos = at(f.body.pos, inward(f), radius(f));
      all.slice(1).forEach((e, k) => (e.pos = at(middle(f), inward(f) + ((k + 1) * Math.PI) / 4, f.kit.ringR - f.kit.lob.radiusL)));
      park(f);
      return { ring, helper: all[0]! };
    };
    const a = stage(p);
    const b = stage(r.f);
    expect({ ...b.ring.shape, liveAt: b.ring.hazard.liveAt, endAt: b.ring.hazard.endAt }).toEqual({ ...a.ring.shape, liveAt: a.ring.hazard.liveAt, endAt: a.ring.hazard.endAt });
    to(p, a.ring.hazard.liveAt);
    to(r.f, b.ring.hazard.liveAt);
    expect(a.helper.gone).toBe(true);
    expect(b.helper.gone).toBe(false);
    to(r.f, b.ring.hazard.endAt);
    const h = chains(r.f)[0]!;
    const c = h.shape as Circle;
    // The knight is outside the husk's ring through its tell and its burst: it never hurts him there.
    expect(Math.hypot(r.f.state.rider.pos.x - c.x, r.f.state.rider.pos.y - c.y)).toBeGreaterThan(radius(r.f));
    to(p, h.liveAt);
    to(r.f, h.liveAt);
    expect(p.fight.open).toBe(false);
    expect(r.f.fight.open).toBe(true);
    expect(r.f.fight.openUntil - h.liveAt).toBe(r.f.ctx.ticks(n(r.f, 'dungroller.overturn_open_s')));
    expect(chains(p)).toEqual([]);
  });

  it('with no Skitterer in a blast the fight is the kit\'s own, tick for tick, through a whole loop', () => {
    const r = roller();
    const p = plain();
    const seen = (f: F) => {
      park(f);
      const rings: Record<number, unknown> = {};
      const log = phaseLog(f, () => {
        for (const b of own(f).blasts) rings[b.id] = { attack: b.attack, nth: b.nth, x: b.x, y: b.y, r: b.r, liveAt: b.liveAt, endAt: b.endAt };
        return own(f).phase === 'opening';
      });
      return { log, rings: Object.values(rings) };
    };
    const with_ = seen(r.f);
    expect(with_).toEqual(seen(p));
    expect(with_.rings.length).toBeGreaterThan(r.f.kit.lob.count);
    expect(mine(r.f).husks).toEqual([]);
    expect(chains(r.f)).toEqual([]);
  });
});

describe('Never (l.102): no burst under the tell, no chain blast without a full ring, no endless chain', () => {
  it('a husk a later blast of his catches stays the husk it is, on its own ring\'s clock: taken again, no second husk, no second ring, its burst no sooner', () => {
    const r = roller();
    const f = r.f;
    const a = skitterer(f, at(middle(f), 1, 2));
    const first = ignite(r, a, 'lob', 0);
    f.state.clock.tick += 1;
    expect(r.catches(a, 'ring', 1)).toBe(true);
    expect(mine(f).husks).toHaveLength(1);
    expect(mine(f).husks[0]).toMatchObject({ attack: 'lob', nth: 0, state: 'told', liveAt: first.ring.liveAt });
    expect(r.burst('ring', 1)).toBeNull();
    // Nor to a later blast of the same attack and place in it (the next loop's).
    expect(r.burst('lob', 0)).toBeNull();
    expect(chains(f)).toHaveLength(1);
    f.state.clock.tick = first.ring.liveAt - 1;
    r.tick();
    expect(a.gone).toBe(false);
    expect(said(f, POP)).toEqual([]);
  });

  it('a ring the role does not lay (the knight would have no way out) is no chain blast: that Skitterer dies as the kit has a caught helper die, with no pop and no flip', () => {
    const r = roller();
    const f = r.f;
    const a = skitterer(f, at(f.body.pos, inward(f), radius(f)));
    expect(r.catches(a, 'lob', 0)).toBe(true);
    expect(r.burst('lob', 0)).not.toBeNull();
    // The role laid none.
    r.tick();
    expect(a.gone).toBe(true);
    expect(mine(f)).toEqual({ husks: [], flipBy: 0 });
    expect(said(f, POP)).toEqual([]);
    expect(r.staggers()).toBeNull();
  });

  it('a ring taken off before it bursts (a Rise again spends his marks) bursts nothing: the Skitterer dies with no pop, and he is not flipped', () => {
    const r = roller();
    const f = r.f;
    const a = skitterer(f, at(f.body.pos, inward(f), radius(f)));
    const { ring } = ignite(r, a);
    f.state.clock.tick = ring.liveAt - 1;
    r.tick();
    expect(a.gone).toBe(false);
    ring.phase = 'spent';
    r.tick();
    expect(a.gone).toBe(true);
    expect(mine(f)).toEqual({ husks: [], flipBy: 0 });
    f.state.clock.tick = ring.liveAt;
    r.tick();
    expect(said(f, POP)).toEqual([]);
    expect(r.staggers()).toBeNull();
  });

  it('a husk the knight kills first: its ring stands and bursts as it was told, and flips him if he is in it', () => {
    const r = roller();
    const f = r.f;
    const a = skitterer(f, at(f.body.pos, inward(f), radius(f)));
    const { ring } = ignite(r, a);
    a.gone = true;
    // The dead die no second time: what the enemies are told to kill is counted.
    const killed: number[] = [];
    const enemies = f.ctx.modules.enemies;
    const kill = enemies.kill;
    enemies.kill = (state, ctx, id, by) => {
      killed.push(id);
      return kill(state, ctx, id, by);
    };
    f.state.clock.tick = ring.liveAt;
    r.tick();
    enemies.kill = kill;
    expect(killed).toEqual([]);
    expect(said(f, POP)).toEqual([ring.liveAt]);
    expect(r.staggers()).toEqual({ openS: n(f, 'dungroller.overturn_open_s'), blast: true });
  });

  it('through the role, a whole fight of two loops with the Skitterers herded into every keg: no husk\'s ring is live under the card\'s tell after its blast, every pop has its ring, and no pop follows a pop\'s kill', () => {
    const r = roller();
    const f = r.f;
    const least = f.ctx.ticks(n(f, 'dungroller.chain_tell_s'));
    const caughtAt = new Map<number, number>();
    const laidAt = new Map<number, { tick: number; liveAt: number }>();
    const ash = new Set<number>();
    let pops = 0;
    until(f, () => {
      const o = own(f);
      if (o.loop >= 2) return true;
      // Each Skitterer stands in a ring of his that is told, when there is one.
      const told = o.blasts.filter((b) => !b.lit);
      helpersOf(f).forEach((e, k) => {
        e.hurtRadius = SIZE;
        const b = told[k % Math.max(1, told.length)];
        if (b && !mine(f).husks.some((x) => x.id === e.id)) e.pos = { x: b.x, y: b.y };
      });
      for (const k of mine(f).husks) if (!caughtAt.has(k.id)) caughtAt.set(k.id, f.state.clock.tick);
      for (const h of chains(f)) if (!laidAt.has(h.id)) laidAt.set(h.id, { tick: f.state.clock.tick, liveAt: h.liveAt });
      const before = new Set(mine(f).husks.map((k) => k.id));
      const alive = new Set(helpersOf(f).map((e) => e.id));
      park(f);
      tick(f);
      const now = said(f, POP).length;
      if (now > pops) {
        // What died on a pop's tick and was no husk is ash: it is never a husk after.
        for (const id of alive) if (!before.has(id) && !helpersOf(f).some((e) => e.id === id)) ash.add(id);
        pops = now;
      }
      return false;
    }, 'two loops');
    expect(caughtAt.size).toBeGreaterThan(0);
    expect(laidAt.size).toBeGreaterThan(0);
    for (const { tick: t, liveAt } of laidAt.values()) expect(liveAt - t).toBeGreaterThanOrEqual(least - 1);
    // Every pop is the live tick of a ring that was laid.
    const lives = [...laidAt.values()].map((x) => x.liveAt);
    for (const t of said(f, POP)) expect(lives).toContain(t);
    for (const id of ash) expect(caughtAt.has(id)).toBe(false);
  });
});

describe('The stronger form (l.104): the boulder (Bo4) ignites a Skitterer as his other blasts do', () => {
  it('through the role: a Skitterer in the boulder\'s ring lives on as a husk when it bursts, and its ring is laid when the boulder\'s strike is over', () => {
    const r = roller(true);
    const f = r.f;
    park(f);
    untilPhase(f, 'tell', 'barrel');
    const ring = ringsOf(f, 'barrel')[0]!;
    const all = helpersOf(f);
    expect(all.length).toBeGreaterThan(0);
    for (const e of all) e.hurtRadius = SIZE;
    const a = all[0]!;
    // In the boulder's ring, out of the reach of him.
    a.pos = at(ring.shape, bearing(f.body.pos, ring.shape), ring.shape.r);
    all.slice(1).forEach((e, k) => (e.pos = at(ring.shape, bearing(ring.shape, middle(f)) + k, ring.shape.r + SIZE + 1)));
    const place = { ...a.pos };
    until(f, () => f.state.clock.tick >= ring.hazard.liveAt, 'the boulder bursts');
    expect(a.gone).toBe(false);
    expect(mine(f).husks.map((k) => [k.id, k.attack, k.state])).toEqual([[a.id, 'barrel', 'caught']]);
    until(f, () => chains(f).length > 0, 'the husk\'s ring');
    expect(f.state.clock.tick).toBe(ring.hazard.endAt);
    expect(chains(f)[0]!.shape).toEqual({ kind: 'circle', x: place.x, y: place.y, r: radius(f) });
  });
});
