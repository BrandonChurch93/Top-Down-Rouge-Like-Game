// False Moorings, the signature of the Marsh-Gas Ferryman (game-plan/boss-cards/LA3-blighted-mire.md l.84 to
// l.90, and its helpers' line l.66): one describe a line of its card, Sees, Happens, Can do, Never and the
// stronger form. Every expected number is read from the data by its name, never from the signature's file.
//
// Two ways: the signature's seams asked as the role asks them, to prove each answer; and the Ferryman's
// loop run through the role's maker itself (`bombardier(frame, [falseMoorings()])`: alone, not the list of
// roles.ts), to prove the pockets warn, vent and open the rack.
//
// The partner's warning is ground the signature hands at `lays`, the roles' owner's door (bombardier.ts,
// `lays`: asked once on every tick the Bombardier is moved, after its clocks). The role asks it and lays
// its answer, and the test holds that it did (`trenched`). `byHand` lays ground as the role lays it where
// the test asks a seam itself.
import { describe, expect, it, vi } from 'vitest';
import { TAU } from '../../../src/core/math';
import { Stream } from '../../../src/core/rng';
import { addHazard, solidGap, solidsOf } from '../../../src/sim/contract/index';
import { buildModules, createSim, firstRideStart, STEER_GRID } from '../../../src/sim/index';
import type { AnyShape, Enemy, Hazard, Shape, Vec } from '../../../src/sim/contract/index';
import type { Ground } from '../../../src/sim/boss/beat';
import { bombardier, bombardierOwn } from '../../../src/sim/boss/bombardier';
import type { BombardierAttack, BombardierKit, Keg } from '../../../src/sim/boss/bombardier';
import { FALSE_MOORINGS, FALSE_MOORINGS_KEY, falseMoorings, mooringsOwn } from '../../../src/sim/boss/bombardier-la3';
import { spend, tellSeconds } from '../../../src/sim/boss/role';
import { NEAR, at, rawOfClass, rideTo, roleFixture, tick, until } from './role-helpers';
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

type F = RoleFixture<BombardierKit>;
type Circle = Shape & { kind: 'circle' };
const n = (f: F, name: Parameters<F['data']['number']>[0]) => f.data.number(name);
const far = (a: Vec, b: Vec) => Math.hypot(a.x - b.x, a.y - b.y);
/** The Mire. */
const LAND = falseMoorings().land;
/** No ride and no stun: the Ferryman stands where a test puts him (the role's ride is the role's own test's). */
const STILL = { keepFromL: null, keepToL: null, fleeL: null, stunS: null };
/** The pockets by their place in the set: the two the trench joins and the one it does not. */
const FIRST = 0;
const PARTNER = 1;
const LONE = 2;

/** The Ferryman: the Bombardier's role with the Mire's signature. */
function ferryman(strong = false) {
  const sign = falseMoorings();
  const f: F = roleFixture((frame) => bombardier(frame, [sign]), 'Bombardier', strong, LAND);
  Object.assign(f.kit, STILL);
  const seams = sign.seams;
  return {
    f,
    sign,
    burst: (attack: BombardierAttack, nth: number, keg: Keg) => seams.burst!(f.state, f.ctx, f.fight, f.body, { ...keg, attack, nth, hit: false, self: false, fell: [] }),
    tick: () => seams.tick!(f.state, f.ctx, f.fight, f.body),
    lays: () => seams.lays(f.state, f.ctx, f.fight, f.body),
    staggers: () => seams.staggers!(f.state, f.ctx, f.fight, f.body),
  };
}
type Ferryman = ReturnType<typeof ferryman>;

const own = (f: F) => bombardierOwn(f.fight);
const mine = (f: F) => mooringsOwn(f.fight);
const pocket = (f: F, k: number) => mine(f).pockets[k]!;
const middle = (f: F): Vec => ({ x: f.fight.ring!.x, y: f.fight.ring!.y });
const radius = (f: F) => n(f, 'ferryman.pocket_radius_L');
const extra = (f: F) => n(f, 'boss_first_loop_extra_tell_s');
const warnings = (f: F): Hazard[] => f.state.hazards.filter((h) => h.attack === FALSE_MOORINGS);
const warningAt = (f: F, k: number): Hazard | undefined => warnings(f).find((h) => (h.shape as Circle).x === pocket(f, k).x && (h.shape as Circle).y === pocket(f, k).y);
const helpersOf = (f: F): Enemy[] => f.state.enemies.filter((e) => e.form === 'helper' && !e.gone);
/** A keg of the kit's lob on a pocket. */
const kegOn = (f: F, k: number): Keg => ({ x: pocket(f, k).x, y: pocket(f, k).y, r: f.kit.lob.radiusL });
/** The moment the data keys to the Ferryman whose cue the plan words so (game-plan/sound/cues.tsv), and the ticks it was said on. */
const VENT = /signature False Moorings: a pocket vents/;
const cue = (f: F) => momentOf(f as unknown as BossFixture, VENT);
const vents = (f: F) => moments(f as unknown as BossFixture, cue(f)).map((e) => e.tick);

/** Ground laid as the role lays it (beat.ts, `ground`): the test's hand where it asks a seam itself. */
function byHand(f: F, ground: Ground): Hazard[] {
  const now = f.state.clock.tick;
  const liveAt = now + f.ctx.ticks(tellSeconds(f.data, own(f), ground.tellS));
  const endAt = liveAt + Math.max(1, f.ctx.ticks(ground.lifeS));
  return ground.marks.map((shape) => {
    const h = addHazard(f.state, { ownerId: f.body.id, owner: 'boss', attack: ground.name, class: ground.class, phase: 'tell', shape, liveAt, endAt, once: ground.once, raw: rawOfClass(f, ground.class), own: {} });
    own(f).ground.push({ id: h.id, liveAt, endAt });
    return h;
  });
}

/** Through the role: the rider waits on a pocket until one of the Ferryman's jars has burst on it and its warning stands; then he rides to the ring's middle. */
function struck(m: Ferryman, k: number): Hazard {
  const f = m.f;
  until(f, () => {
    if (warningAt(f, k)) return true;
    rideTo(f, pocket(f, k));
    return false;
  }, `the warning of pocket ${k}`);
  rideTo(f, middle(f));
  return warningAt(f, k)!;
}

/** Run the role to a tick. */
function runTo(f: F, when: number): void {
  until(f, () => f.state.clock.tick >= when, `tick ${when}`);
}

/**
 * Through the role: the first of the linked pair struck by a jar and vented; on that tick the partner's
 * warning, asked of `lays` and laid by the role: held here, with no hand of the test's.
 */
function trenched(m: Ferryman): { first: Hazard; partner: Hazard } {
  const f = m.f;
  const first = struck(m, FIRST);
  runTo(f, first.liveAt);
  expect(pocket(f, PARTNER).state, 'the role asks `lays` on the tick the first vents').not.toBe('fresh');
  return { first, partner: warningAt(f, PARTNER)! };
}

describe('False Moorings: the signature of the Marsh-Gas Ferryman (LA3-blighted-mire.md l.84)', () => {
  it('is the Bombardier\'s signature of the Mire, under its own key and the card\'s name', () => {
    const sign = falseMoorings();
    expect(sign.role).toBe('Bombardier');
    expect(sign.name).toBe('False Moorings');
    expect(sign.key).toBe(FALSE_MOORINGS_KEY);
    expect(FALSE_MOORINGS).toBe(sign.name);
    const m = ferryman();
    expect(m.f.state.meta.level.land).toBe(LAND);
    expect(mine(m.f)).toMatchObject({ link: [FIRST, PARTNER], puff: -1, earned: false });
  });
});

describe('Sees (l.85): the pockets stand inside the ring from entry; a blast that touches one begins its warning', () => {
  it('keeps the pocket centres rideable when the moving warning locks beside a Mire wall', () => {
    const sim = createSim({ ...firstRideStart(), level: 'LA3.1', firstRun: false }, 20261204, 'computer', buildModules());
    const { state, ctx } = sim;
    const fights = ctx.data.level('LA3.1').fights;
    state.fightsDone = fights.slice(0, -1).map((_, i) => i);
    state.due.bossWarning = fights.length - 1;
    for (let i = 0; i < 400 && !state.boss?.ring?.locked; i++) {
      const a = Math.atan2(1.58 - state.rider.pos.y, 6.61 - state.rider.pos.x);
      sim.step([{ type: 'steer', x: Math.round(STEER_GRID * Math.cos(a)), y: Math.round(STEER_GRID * Math.sin(a)) }]);
    }
    const ring = state.boss!.ring!;
    const { pockets } = mooringsOwn(state.boss!);
    const away = ctx.data.number('ferryman.pocket_ring_L');
    const room = ctx.data.number('way_out_clear_L') / 2;
    const solids = solidsOf(state);
    const raw = new Stream(state.meta.seed, 'boss.loop').next() * TAU + LONE * TAU / pockets.length;
    expect(solids.some(s => solidGap(s.shape, ring.x + away * Math.cos(raw), ring.y + away * Math.sin(raw)) < 0)).toBe(true);
    for (const p of pockets) {
      expect(far(p, ring)).toBeCloseTo(away);
      expect(solids.every(s => solidGap(s.shape, p.x, p.y, room) >= 0)).toBe(true);
    }
    expect(ctx.stream('boss.loop').draws).toBe(1);
  });

  it('ferryman.pocket_count pockets, each ferryman.pocket_ring_L from the ring\'s centre, a whole turn shared evenly among them, each whole inside the ring, all inert', () => {
    const m = ferryman();
    const f = m.f;
    const count = n(f, 'ferryman.pocket_count');
    expect(mine(f).pockets).toHaveLength(count);
    const angles = mine(f).pockets.map((p) => Math.atan2(p.y - middle(f).y, p.x - middle(f).x));
    for (let k = 0; k < count; k++) {
      const p = pocket(f, k);
      expect(far(p, middle(f))).toBeCloseTo(n(f, 'ferryman.pocket_ring_L'));
      expect(far(p, middle(f)) + radius(f)).toBeLessThan(f.fight.ring!.r);
      expect(p).toMatchObject({ state: 'fresh', by: '', id: -1 });
      const step = (((angles[(k + 1) % count]! - angles[k]!) % TAU) + TAU) % TAU;
      expect(step).toBeCloseTo(TAU / count);
    }
  });

  it('the set is turned at random each fight: one number of the boss\'s own stream is the turn', () => {
    const m = ferryman();
    const f = m.f;
    const drawn = new Stream(f.state.meta.seed, 'boss.loop').next();
    expect(f.ctx.stream('boss.loop').draws).toBe(1);
    const first = pocket(f, FIRST);
    expect(first.x).toBeCloseTo(middle(f).x + Math.cos(drawn * TAU) * n(f, 'ferryman.pocket_ring_L'));
    expect(first.y).toBeCloseTo(middle(f).y + Math.sin(drawn * TAU) * n(f, 'ferryman.pocket_ring_L'));
  });

  it('through the role: a jar bursts on a pocket; when its strike is over the pocket shows one fixed Landing ring of ferryman.pocket_radius_L, Heavy, for ferryman.pocket_tell_s and the first loop\'s extra, then ferryman.pocket_beat_s; the later jars on it begin no second warning', () => {
    const m = ferryman();
    const f = m.f;
    const h = struck(m, LONE);
    const laid = f.state.clock.tick;
    expect(h.shape).toEqual({ kind: 'circle', x: pocket(f, LONE).x, y: pocket(f, LONE).y, r: radius(f) });
    expect(h).toMatchObject({ class: 'Heavy', once: true, raw: rawOfClass(f, 'Heavy'), owner: 'boss', ownerId: f.body.id, phase: 'tell' });
    // Laid on the tick the first jar's strike was over: the tick before this one, or this one.
    const burst = own(f).ground.find((g) => g.id === h.id)!;
    expect(burst.liveAt).toBe(h.liveAt);
    expect(h.liveAt - laid).toBe(f.ctx.ticks(n(f, 'ferryman.pocket_tell_s') + extra(f)));
    expect(h.endAt - h.liveAt).toBe(f.ctx.ticks(n(f, 'ferryman.pocket_beat_s')));
    tick(f);
    expect(pocket(f, LONE)).toMatchObject({ state: 'told', by: 'blast', id: h.id, liveAt: h.liveAt, endAt: h.endAt });
    // The lob's other jars fall on the same pocket (the rider back on it): one warning, the other pockets inert.
    until(f, () => {
      if (own(f).phase === 'recovery' && own(f).attack === 'lob') return true;
      if (f.state.clock.tick < h.liveAt - 1) rideTo(f, pocket(f, LONE));
      else rideTo(f, middle(f));
      return false;
    }, 'the lob\'s recovery');
    expect(warnings(f)).toHaveLength(1);
    expect(pocket(f, FIRST).state).toBe('fresh');
    expect(pocket(f, PARTNER).state).toBe('fresh');
  });

  it('touches: a blast whose ring reaches the pocket\'s ring warns it; one a hair short warns none; any of his blasts does', () => {
    const m = ferryman();
    const f = m.f;
    const p = pocket(f, LONE);
    const r = f.kit.lob.radiusL;
    const out = at(p, Math.atan2(p.y - middle(f).y, p.x - middle(f).x), r + radius(f) + NEAR);
    expect(m.burst('lob', 0, { ...out, r })).toBeNull();
    expect(p.state).toBe('fresh');
    const just = at(p, Math.atan2(p.y - middle(f).y, p.x - middle(f).x), r + radius(f) - NEAR);
    const ground = m.burst('roll', 0, { ...just, r })!;
    expect(ground).toEqual({
      name: FALSE_MOORINGS, class: 'Heavy', once: true, tellS: n(f, 'ferryman.pocket_tell_s'), lifeS: n(f, 'ferryman.pocket_beat_s'),
      marks: [{ kind: 'circle', x: p.x, y: p.y, r: radius(f) }],
    });
    expect(p).toMatchObject({ state: 'asked', by: 'blast' });
    for (const [k, attack] of ([[FIRST, 'ring'], [PARTNER, 'barrel']] as const)) {
      const other = ferryman();
      expect(other.burst(attack, 0, kegOn(other.f, k))!.marks).toEqual([{ kind: 'circle', x: pocket(other.f, k).x, y: pocket(other.f, k).y, r: radius(other.f) }]);
    }
  });
});

describe('Happens (l.86): a warned pocket vents once; a linked first pocket sends the puff to its fresh partner', () => {
  it('through the role: on the tick its ring goes live the pocket vents, the vent is said once; a lone pocket sends no puff and earns nothing', () => {
    const m = ferryman();
    const f = m.f;
    const h = struck(m, LONE);
    runTo(f, h.liveAt - 1);
    expect(pocket(f, LONE).state).toBe('told');
    expect(vents(f)).toEqual([]);
    tick(f);
    expect(f.state.clock.tick).toBe(h.liveAt);
    expect(pocket(f, LONE).state).toBe('vented');
    expect(vents(f)).toEqual([h.liveAt]);
    expect(mine(f).puff).toBe(-1);
    expect(m.lays()).toBeNull();
    runTo(f, h.endAt + 1);
    expect(vents(f)).toEqual([h.liveAt]);
    expect(mine(f).earned).toBe(false);
    expect(m.staggers()).toBeNull();
    expect(pocket(f, FIRST).state).toBe('fresh');
    expect(pocket(f, PARTNER).state).toBe('fresh');
  });

  it('each spot vents once per fight: a blast on a pocket that vented, or on one that warns, begins nothing', () => {
    const m = ferryman();
    const f = m.f;
    const h = struck(m, LONE);
    tick(f);
    expect(pocket(f, LONE).state).toBe('told');
    expect(m.burst('lob', 1, kegOn(f, LONE))).toBeNull();
    runTo(f, h.liveAt);
    expect(pocket(f, LONE).state).toBe('vented');
    expect(m.burst('lob', 0, kegOn(f, LONE))).toBeNull();
    expect(warnings(f)).toHaveLength(1);
  });

  it('pocket blasts kill helpers under the kit rule (l.66): a helper whose hurt circle the venting ring reaches dies on that tick; one a hair beyond lives; none dies before the vent', () => {
    const m = ferryman();
    const f = m.f;
    const h = struck(m, LONE);
    const p = pocket(f, LONE);
    const [a, b] = helpersOf(f);
    expect(a).toBeDefined();
    expect(b).toBeDefined();
    // The size of a helper here is the test's own (the stub's helpers have none).
    a!.hurtRadius = 1 / 4;
    b!.hurtRadius = 1 / 4;
    // Out of his jars' way (the kit's own blasts kill helpers too) until the tick before the vent.
    const aside = pocket(f, FIRST);
    until(f, () => {
      a!.pos = { ...aside };
      b!.pos = { ...aside };
      return f.state.clock.tick >= h.liveAt - 1;
    }, 'the tick before the vent');
    expect(own(f).blasts).toEqual([]);
    a!.pos = at(p, 1, radius(f) + a!.hurtRadius - NEAR);
    b!.pos = at(p, 2, radius(f) + b!.hurtRadius + NEAR);
    m.tick();
    expect(a!.gone).toBe(false);
    tick(f);
    expect(f.state.clock.tick).toBe(h.liveAt);
    expect(a!.gone).toBe(true);
    expect(b!.gone).toBe(false);
  });

  it('the first pocket of the linked pair vents and its partner is fresh: the puff runs to the partner on that tick, and the partner\'s own warning is handed with the card\'s whole tell and its own beat', () => {
    const m = ferryman();
    const f = m.f;
    const first = struck(m, FIRST);
    runTo(f, first.liveAt - 1);
    expect(mine(f).puff).toBe(-1);
    expect(m.lays()).toBeNull();
    // The vent's tick, by the signature's own seam (the role's clocks are not moved here).
    f.state.clock.tick += 1;
    m.tick();
    expect(pocket(f, FIRST).state).toBe('vented');
    expect(mine(f).puff).toBe(PARTNER);
    const grounds = m.lays()!;
    expect(grounds).toEqual([{
      name: FALSE_MOORINGS, class: 'Heavy', once: true, tellS: n(f, 'ferryman.pocket_tell_s'), lifeS: n(f, 'ferryman.pocket_beat_s'),
      marks: [{ kind: 'circle', x: pocket(f, PARTNER).x, y: pocket(f, PARTNER).y, r: radius(f) }],
    }]);
    expect(pocket(f, PARTNER)).toMatchObject({ state: 'asked', by: 'trench' });
    // Handed once.
    expect(mine(f).puff).toBe(-1);
    expect(m.lays()).toBeNull();
  });

  it('a puff the role does not take on the vent\'s own tick is over: no warning begins later than the vent', () => {
    const m = ferryman();
    const f = m.f;
    const first = struck(m, FIRST);
    runTo(f, first.liveAt - 1);
    f.state.clock.tick += 1;
    m.tick();
    expect(mine(f).puff).toBe(PARTNER);
    f.state.clock.tick += 1;
    m.tick();
    expect(mine(f).puff).toBe(-1);
    expect(m.lays()).toBeNull();
    expect(pocket(f, PARTNER).state).toBe('fresh');
  });

  it('a partner that is not fresh gets no puff: both pockets of the pair struck by blasts, each warns and vents by its own', () => {
    const m = ferryman();
    const f = m.f;
    const [a] = byHand(f, m.burst('lob', 0, kegOn(f, FIRST))!);
    f.state.clock.tick += 1;
    m.tick();
    const [b] = byHand(f, m.burst('lob', 1, kegOn(f, PARTNER))!);
    f.state.clock.tick = a!.liveAt;
    m.tick();
    expect(pocket(f, FIRST).state).toBe('vented');
    expect(pocket(f, PARTNER)).toMatchObject({ state: 'told', by: 'blast' });
    expect(mine(f).puff).toBe(-1);
    f.state.clock.tick = b!.liveAt;
    m.tick();
    expect(pocket(f, PARTNER).state).toBe('vented');
    expect(mine(f).puff).toBe(-1);
  });
});

describe('Can do (l.87): the second lid bursts by the trench and the rack opens; a single pocket or two directly struck do not', () => {
  it('through the role: the first struck by a jar, the partner warned at the first\'s vent with its own whole tell, vents by its own beat; after that blast he stands open ferryman.pocket_open_s, away from both rings, the earned moment said', () => {
    const m = ferryman();
    const f = m.f;
    const hp = f.body.hp;
    const { first, partner } = trenched(m);
    expect(partner).toBeDefined();
    // The partner's own full warning, from the first's vent: the tell and, in the fight's first loop, its extra.
    expect(partner.liveAt - first.liveAt).toBe(f.ctx.ticks(tellSeconds(f.data, own(f), n(f, 'ferryman.pocket_tell_s'))));
    expect(partner.endAt - partner.liveAt).toBe(f.ctx.ticks(n(f, 'ferryman.pocket_beat_s')));
    // He stands outside both rings.
    expect(far(f.body.pos, pocket(f, FIRST))).toBeGreaterThan(radius(f) + f.body.hurtRadius);
    expect(far(f.body.pos, pocket(f, PARTNER))).toBeGreaterThan(radius(f) + f.body.hurtRadius);
    runTo(f, partner.liveAt);
    expect(pocket(f, PARTNER)).toMatchObject({ state: 'vented', by: 'trench' });
    expect(vents(f)).toEqual([first.liveAt, partner.liveAt]);
    runTo(f, partner.endAt - 1);
    expect(mine(f).earned).toBe(false);
    const openBefore = f.fight.open;
    expect(openBefore).toBe(false);
    tick(f);
    // After the second blast: open on that tick, the moment said, the earning spent.
    expect(f.state.clock.tick).toBe(partner.endAt);
    expect(f.fight.open).toBe(true);
    expect(vents(f)).toEqual([first.liveAt, partner.liveAt, partner.endAt]);
    expect(mine(f).earned).toBe(false);
    const stood = until(f, () => !f.fight.open, 'the opening\'s end');
    expect(stood).toBe(f.ctx.ticks(n(f, 'ferryman.pocket_open_s')));
    // The pocket blast does not deal damage to him.
    expect(f.body.hp).toBe(hp);
    expect(own(f).blasted).toBe(0);
  });

  it('the opening is the card\'s seconds and no share of a blast of his own, asked once', () => {
    const m = ferryman();
    const f = m.f;
    expect(m.staggers()).toBeNull();
    mine(f).earned = true;
    expect(m.staggers()).toEqual({ openS: n(f, 'ferryman.pocket_open_s') });
    expect(m.staggers()).toBeNull();
    expect(vents(f)).toHaveLength(1);
  });

  it('two directly struck pockets do not open the rack: one blast that reaches both of the pair warns both, both vent, no puff runs and nothing is earned', () => {
    const m = ferryman();
    const f = m.f;
    const a = pocket(f, FIRST);
    const b = pocket(f, PARTNER);
    const mid = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
    const ground = m.burst('barrel', 0, { ...mid, r: far(a, b) / 2 - radius(f) + NEAR })!;
    expect(ground.marks).toHaveLength(2);
    const [ha] = byHand(f, ground);
    f.state.clock.tick = ha!.liveAt;
    m.tick();
    expect(a.state).toBe('vented');
    expect(b.state).toBe('vented');
    expect(mine(f).puff).toBe(-1);
    f.state.clock.tick = ha!.endAt;
    m.tick();
    expect(mine(f).earned).toBe(false);
    expect(m.staggers()).toBeNull();
  });
});

describe('Never (l.88): harmless bubbles and trench, no chain, no longer opening, no warning without a way out', () => {
  it('inert bubbles and the trench are harmless: no hazard of the signature from entry, and every one it ever lays is a pocket\'s own ring', () => {
    const m = ferryman();
    const f = m.f;
    expect(warnings(f)).toEqual([]);
    const { partner } = trenched(m);
    runTo(f, partner.endAt);
    const rings = [FIRST, PARTNER].map((k) => ({ kind: 'circle', x: pocket(f, k).x, y: pocket(f, k).y, r: radius(f) }));
    expect(warnings(f).map((h) => h.shape)).toEqual(rings);
  });

  it('cannot extend an opening already earned: where he stands open when the trench\'s blast is over, nothing is earned; where he does not, it is', () => {
    for (const open of [true, false]) {
      const m = ferryman();
      const f = m.f;
      const { partner } = trenched(m);
      runTo(f, partner.endAt - 1);
      f.state.clock.tick += 1;
      f.fight.open = open;
      m.tick();
      expect(mine(f).earned).toBe(!open);
      // Judged once: the next tick earns nothing more.
      mine(f).earned = false;
      f.fight.open = false;
      f.state.clock.tick += 1;
      m.tick();
      expect(mine(f).earned).toBe(false);
    }
  });

  it('no way out of a pocket\'s warning: it is not laid, the pocket stays inert, and a later blast can warn it', () => {
    const m = ferryman();
    const f = m.f;
    const p = pocket(f, LONE);
    const ofPocket = (marks: AnyShape[]) => marks.some((s) => s.kind === 'circle' && s.x === p.x && s.y === p.y && s.r === radius(f));
    f.answer = (marks) => (ofPocket(marks) ? false : undefined);
    // The rider a little off the pocket's middle: the jar's own ring is not the pocket's.
    const off = at(p, 0, radius(f) / 2);
    until(f, () => {
      if (own(f).phase === 'recovery' && own(f).attack === 'lob') return true;
      rideTo(f, off);
      return false;
    }, 'the lob\'s recovery');
    expect(f.calls.wayOut.filter((c) => ofPocket(c.marks) && !c.answer).length).toBeGreaterThan(0);
    expect(warnings(f)).toEqual([]);
    tick(f);
    expect(p).toMatchObject({ state: 'fresh', by: '', id: -1 });
    f.answer = () => undefined;
    const ground = m.burst('lob', 0, kegOn(f, LONE))!;
    expect(ground.marks).toHaveLength(1);
  });

  it('no way out of the partner\'s warning: the partner stays inert and the trench earns nothing', () => {
    const m = ferryman();
    const f = m.f;
    const first = struck(m, FIRST);
    runTo(f, first.liveAt - 1);
    f.state.clock.tick += 1;
    m.tick();
    // Handed and not laid (the role's check found no way out).
    expect(m.lays()).toHaveLength(1);
    f.state.clock.tick += 1;
    m.tick();
    expect(pocket(f, PARTNER)).toMatchObject({ state: 'fresh', by: '', id: -1 });
    expect(mine(f).earned).toBe(false);
  });

  it('a warning taken off before it vents (a Rise again) leaves its pocket inert, as one that never warned', () => {
    const m = ferryman();
    const f = m.f;
    const h = struck(m, LONE);
    tick(f);
    expect(pocket(f, LONE).state).toBe('told');
    spend(f.state, h.id);
    tick(f);
    expect(pocket(f, LONE)).toMatchObject({ state: 'fresh', by: '', id: -1 });
    expect(vents(f)).toEqual([]);
    expect(m.burst('lob', 0, kegOn(f, LONE))!.marks).toHaveLength(1);
  });
});

describe('The stronger form (l.89): each live pocket still gets its own tell', () => {
  it('the Dread Ferryman\'s pockets stand, warn and vent as the plain one\'s', () => {
    const m = ferryman(true);
    const f = m.f;
    expect(mine(f).pockets).toHaveLength(n(f, 'ferryman.pocket_count'));
    const h = struck(m, LONE);
    expect(h.liveAt - f.state.clock.tick).toBe(f.ctx.ticks(n(f, 'ferryman.pocket_tell_s') + extra(f)));
    runTo(f, h.liveAt);
    expect(pocket(f, LONE).state).toBe('vented');
  });
});
