// Ice-Spike Box-In, the signature of the Icebound Mortarman (game-plan/boss-cards/LA5-frostpeak-pass.md l.79
// to l.85): one describe a line of its card, Sees, Happens, Can do, Never and the stronger form. Every
// expected number is read from the data by its name, never from the signature's file.
//
// Two ways: the signature's seams asked as the role asks them, to prove each answer; and the Mortarman's
// loop run through the role's maker itself (`bombardier(frame, [iceSpikeBoxIn()])`: alone, not the list of
// roles.ts), to prove the clusters rise and the box-in opens him.
import { describe, expect, it, vi } from 'vitest';
import type { Barrier, Shape, Vec } from '../../../src/sim/contract/index';
import { bombardier, bombardierKit, bombardierOwn } from '../../../src/sim/boss/bombardier';
import type { BombardierAttack, BombardierKit, Burst, Keg } from '../../../src/sim/boss/bombardier';
import { ICE_SPIKE_BOX_IN, ICE_SPIKE_BOX_IN_KEY, boxInOwn, iceSpikeBoxIn } from '../../../src/sim/boss/bombardier-la5';
import { NEAR, at, fightOf, hazardById, phaseLog, rideTo, roleFixture, standing, tick, until, untilPhase } from './role-helpers';
import type { RoleFixture } from './role-helpers';
import { bossBody, bossFixture, enter, fieldStep, momentOf, moments, rideTo as frameRideTo, tick as frameTick } from './helpers';
import type { BossFixture } from './helpers';

/**
 * The time limit of every test of this file, in the machine's milliseconds: a named number of its own (the
 * lead's rule 1 of Dec 4, 2026, 1:22 AM MT, and his word of 3:17 AM MT, by J2's mail of 4:35 AM MT: no test
 * file stands on vitest's own 5,000). These tests ride the role's fixture, not the real loop, and read no
 * carried file; a loaded whole run has made such files many times slower. No number of the game.
 */
const ROLE_FIXTURE_MS = 60_000;
vi.setConfig({ testTimeout: ROLE_FIXTURE_MS });
/**
 * The time limit of a test of this file that rides the real loop (the frame itself, src/sim/boss/index.ts,
 * with roles.ts's hand): the lead's rule 1, at least 240,000. No number of the game.
 */
const REAL_LOOP_MS = 240_000;

type F = RoleFixture<BombardierKit>;
type Circle = Shape & { kind: 'circle' };
const n = (f: F, name: Parameters<F['data']['number']>[0]) => f.data.number(name);
const far = (a: Vec, b: Vec) => Math.hypot(a.x - b.x, a.y - b.y);
const bearing = (from: Vec, to: Vec) => Math.atan2(to.y - from.y, to.x - from.x);
/** The Pass. */
const LAND = iceSpikeBoxIn().land;
/** No ride and no stun: the Mortarman stands where a test puts him (the role's ride is the role's own test's). */
const STILL = { keepFromL: null, keepToL: null, fleeL: null, stunS: null };

/**
 * The Mortarman: the Bombardier's role with the Pass's signature; `plain` is the role with none, on the same ground.
 * The role asks the frame's way-out check before a ring's burst is told (bombardier.ts, `clearWith`; THE
 * LEAD'S RULING of Dec 4, 2026, 8:19 AM MT on l.83: "A cluster is withheld only where it is the cluster that
 * takes his way out, that is where there is a counted way without the solids and none with them"): of the
 * marks alone, then with the cluster named as raised (`raises`). The roles' test frame counts no solid
 * (role-helpers.ts), so a test of the card answers those checks itself, by the ring, from the tick `raises`
 * is asked to the burst told. `way`: the answer with the cluster raised. `alone`: the answer of the marks
 * alone. Left out: a way out is found, of the marks and with every cluster. The role's other checks are the
 * test frame's.
 */
function mortarman(strong = false, way: (blast: Burst) => boolean = () => true, alone: (blast: Burst) => boolean = () => true) {
  const made = iceSpikeBoxIn();
  const seams = made.seams;
  const hold: { f: F | null } = { f: null };
  const sign: typeof made = {
    ...made,
    seams: {
      ...seams,
      raises(state, ctx, fight, body, blast) {
        const answers = { with: way(blast), alone: alone(blast) };
        hold.f!.answer = (_marks, raised) => ((raised ?? []).length > 0 ? answers.with : answers.alone);
        return seams.raises?.(state, ctx, fight, body, blast) ?? null;
      },
      burst(state, ctx, fight, body, blast) {
        hold.f!.answer = () => undefined;
        return seams.burst!(state, ctx, fight, body, blast);
      },
    },
  };
  const f: F = roleFixture((frame) => bombardier(frame, [sign]), 'Bombardier', strong, LAND);
  hold.f = f;
  Object.assign(f.kit, STILL);
  return {
    f,
    sign,
    raises: (attack: BombardierAttack, nth: number, keg: Keg) => seams.raises!(f.state, f.ctx, f.fight, f.body, { ...keg, attack, nth, hit: false, self: false, fell: [] }),
    burst: (attack: BombardierAttack, nth: number, keg: Keg, shut = false) => seams.burst!(f.state, f.ctx, f.fight, f.body, { ...keg, attack, nth, hit: false, self: false, fell: [], ...(shut ? { shut: true as const } : {}) }),
    tick: () => seams.tick!(f.state, f.ctx, f.fight, f.body),
    staggers: () => seams.staggers!(f.state, f.ctx, f.fight, f.body),
  };
}
type Mortarman = ReturnType<typeof mortarman>;
function plain(strong = false): F {
  const f: F = roleFixture((frame) => bombardier(frame, []), 'Bombardier', strong, LAND);
  Object.assign(f.kit, STILL);
  return f;
}

const own = (f: F) => bombardierOwn(f.fight);
const mine = (f: F) => boxInOwn(f.fight);
const middle = (f: F): Vec => ({ x: f.fight.ring!.x, y: f.fight.ring!.y });
const barriers = (f: F): Barrier[] => f.state.field.barriers ?? [];
const count = (f: F) => f.kit.lob.count;
const box = (f: F) => n(f, 'mortarman.box_radius_L');
/** A hair inside the box's radius: a place at the radius itself is a hair off it either way, by its sums. */
const within = (f: F) => box(f) - NEAR;
const life = (f: F) => f.ctx.ticks(n(f, 'mortarman.spike_life_s'));
const ringsOf = (f: F, attack: BombardierAttack) => own(f).blasts.filter((b) => b.attack === attack).map((b) => ({ fuse: b, hazard: hazardById(f, b.id), shape: hazardById(f, b.id).shape as Circle }));
/** The moments the data keys to the Mortarman whose cues the plan words so (game-plan/sound/cues.tsv), and the ticks each was said on. */
const RISE = /each time a spike cluster rises/;
const JAM = /signature Ice-Spike Box-In, the moment it triggers/;
const said = (f: F, words: RegExp) => moments(f as unknown as BossFixture, momentOf(f as unknown as BossFixture, words)).map((e) => e.tick);

/** A shell of the kit's lob at a place. */
const shell = (f: F, where: Vec): Keg => ({ x: where.x, y: where.y, r: f.kit.lob.radiusL });
/** The way from him to the ring's middle: he stands by the wall, as the frame lays him. */
const inward = (f: F) => bearing(f.body.pos, middle(f));
/** As many places as the lob has shells, spread before him, each so far from his middle. */
const round = (f: F, away: number): Vec[] => Array.from({ length: count(f) }, (_, k) => at(f.body.pos, inward(f) + ((k - (count(f) - 1) / 2) * Math.PI) / 3, away));
/** By hand: a whole lob's shells burst at places, in their order. */
function lobAt(m: Mortarman, places: Vec[]): void {
  places.forEach((p, k) => m.burst('lob', k, shell(m.f, p)));
}
/** The rider stands in the ring's middle: far from him. */
function park(f: F): void {
  rideTo(f, middle(f));
}

/**
 * He stands where a Powder Ring may be told from, on his own line from the ring's middle: a hair nearer it
 * than the ring's radius less the card's length to its kegs (the fixture's ring and kit, none typed), so that
 * the middle of every keg of the plus lies inside the wall and he walks in before no ring (bombardier.ts,
 * `walksIn` and `tooFarOut`, where the ruling is worded). A test that holds the signature against the plain
 * kit stands him here in both runs: on a walk in, a cluster on his way is a solid he rides round, so the
 * plus is laid a little later from another place, and that is the role's walk (held in
 * tests/sim/boss/bombardier-ring-wall.test.ts), no change the signature makes to a ring or a phase.
 */
function drawnIn(f: F): void {
  const mid = middle(f);
  f.body.pos = at(mid, bearing(mid, f.body.pos), Math.max(0, f.fight.ring!.r - f.kit.ring.awayL - NEAR));
}

/** Through the role: the rider at a place before him at each throw, then off to the ring's middle; gives the lob's rings. */
function circled(f: F, away: number) {
  const places = round(f, away);
  places.forEach((p, k) => {
    until(f, () => {
      if (own(f).attack === 'lob' && own(f).lob.thrown === k + 1) return true;
      rideTo(f, p);
      return false;
    }, `throw ${k + 1}`);
  });
  park(f);
  return ringsOf(f, 'lob');
}
/** Beyond the reach of a shell's blast on him, within the box's radius: half way between the two. */
const tight = (f: F) => (f.kit.lob.radiusL + f.body.hurtRadius + box(f)) / 2;

/** Play on, the rider far off, to the first tick after the walk in. */
function begun(f: F): void {
  until(f, () => {
    if (own(f).phase !== 'start') return true;
    park(f);
    return false;
  }, 'the walk in\'s end');
}

describe('Ice-Spike Box-In: the signature of the Icebound Mortarman (LA5-frostpeak-pass.md l.79)', () => {
  it('is the Bombardier\'s signature of the Pass, under its own key and the card\'s name', () => {
    const sign = iceSpikeBoxIn();
    expect(sign.role).toBe('Bombardier');
    expect(sign.name).toBe('Ice-Spike Box-In');
    expect(sign.key).toBe(ICE_SPIKE_BOX_IN_KEY);
    expect(ICE_SPIKE_BOX_IN).toBe(sign.name);
    const m = mortarman();
    expect(m.f.state.meta.level.land).toBe(LAND);
    expect(mine(m.f)).toEqual({ spikes: [], lobs: 0, shut: 0, boxed: false, gave: -1, glint: -1 });
  });
});

describe('Sees (l.80): every blast of Bo1, Bo2 and Bo3 leaves a solid cluster at its ring\'s middle', () => {
  it('told of a ring whose strike is over: one solid of mortarman.spike_across_L at the ring\'s middle for mortarman.spike_life_s, of the lob, the bowl and the mine ring each; its rise said on that tick', () => {
    const attacks: BombardierAttack[] = ['lob', 'roll', 'ring'];
    for (const attack of attacks) {
      const m = mortarman();
      const f = m.f;
      const where = at(middle(f), 1, 1);
      expect(m.burst(attack, 0, shell(f, where))).toBeNull();
      const laid = barriers(f);
      expect(laid).toHaveLength(1);
      expect(laid[0]!.shape).toEqual({ kind: 'circle', x: where.x, y: where.y, r: n(f, 'mortarman.spike_across_L') / 2 });
      // A solid that blocks and never hurts; a body it rises under passes until it is clear (no body pinned).
      expect(laid[0]).toMatchObject({ class: 'barrier', owner: 'boss', ownerId: f.body.id, passUntilClear: true });
      expect(laid[0]!.until - f.state.clock.tick).toBe(life(f));
      expect(mine(f).spikes).toEqual([{ x: where.x, y: where.y, attack, nth: 0, lob: attack === 'lob' ? 1 : -1, solid: laid[0]!.id, until: laid[0]!.until, lit: false }]);
      expect(said(f, RISE)).toEqual([f.state.clock.tick]);
      // Nothing that hurts is laid.
      expect(f.state.hazards.filter((h) => h.attack === ICE_SPIKE_BOX_IN)).toEqual([]);
    }
  });

  it('a cluster that rises within mortarman.box_radius_L of his middle is lit; one a hair beyond is not', () => {
    const m = mortarman();
    const f = m.f;
    m.burst('ring', 0, shell(f, at(f.body.pos, inward(f), box(f))));
    m.burst('ring', 1, shell(f, at(f.body.pos, inward(f), box(f) + NEAR)));
    expect(mine(f).spikes.map((s) => s.lit)).toEqual([true, false]);
  });

  it('through the role, the rider far off: each ring of the lob, the bowl\'s end ring and the four of the mine ring leave a cluster at their middle on the tick their strike is over, none before', () => {
    const m = mortarman();
    const f = m.f;
    park(f);
    const rose = new Map<number, number>();
    const rings = new Map<number, { x: number; y: number; end: number; attack: BombardierAttack }>();
    until(f, () => {
      for (const b of own(f).blasts) rings.set(b.id, { x: b.x, y: b.y, end: b.endAt, attack: b.attack });
      for (const b of barriers(f)) if (!rose.has(b.id)) rose.set(b.id, f.state.clock.tick);
      return own(f).phase === 'opening';
    }, 'the loop\'s opening');
    const all = [...rings.values()];
    expect(all.filter((r) => r.attack === 'lob')).toHaveLength(count(f));
    expect(all.filter((r) => r.attack === 'roll')).toHaveLength(1);
    expect(all.filter((r) => r.attack === 'ring')).toHaveLength(f.kit.ring.count);
    // One cluster a ring, at its middle, risen on the tick the ring's strike was over.
    expect(rose.size).toBe(all.length);
    const clusters = mine(f).spikes;
    for (const r of all) {
      const mineOf = [...rose.entries()].filter(([, when]) => when === r.end);
      expect(mineOf.length).toBeGreaterThan(0);
      expect(said(f, RISE).filter((t) => t === r.end)).toHaveLength(all.filter((x) => x.end === r.end).length);
    }
    for (const s of clusters) expect(all.some((r) => r.x === s.x && r.y === s.y && r.attack === s.attack && r.end + life(f) === s.until)).toBe(true);
    expect(said(f, RISE)).toHaveLength(all.length);
  });

  it('the rings are the kit\'s own, each one, at its own tick, through a whole loop: the clusters change no ring and no phase', () => {
    const m = mortarman();
    const p = plain();
    const seen = (f: F) => {
      park(f);
      drawnIn(f);
      const rings: Record<number, unknown> = {};
      const log = phaseLog(f, () => {
        for (const b of own(f).blasts) rings[b.id] = { attack: b.attack, nth: b.nth, x: b.x, y: b.y, r: b.r, liveAt: b.liveAt, endAt: b.endAt };
        return own(f).phase === 'opening';
      });
      return { log, rings: Object.values(rings) };
    };
    const with_ = seen(m.f);
    expect(with_).toEqual(seen(p));
    expect(with_.rings.length).toBeGreaterThan(count(m.f));
    expect(barriers(p)).toEqual([]);
  });

  it('a cluster says what it is: the contract\'s word for the Bombardier\'s land\'s spikes (T49, BARRIER_WHATS)', () => {
    const m = mortarman();
    const f = m.f;
    m.burst('ring', 0, shell(f, at(middle(f), 0, 1)));
    expect(barriers(f).map((b) => b.what)).toEqual(['cluster']);
  });

  it('a cluster stands its life and is forgotten when it melts; nothing is laid and nothing is said at its end', () => {
    const m = mortarman();
    const f = m.f;
    m.burst('ring', 0, shell(f, at(middle(f), 0, 1)));
    const until_ = mine(f).spikes[0]!.until;
    f.state.clock.tick = until_ - 1;
    m.tick();
    fieldStep(f as unknown as BossFixture);
    expect(mine(f).spikes).toHaveLength(1);
    expect(barriers(f)).toHaveLength(1);
    const events = f.ctx.events.length;
    f.state.clock.tick = until_;
    m.tick();
    // The field takes its barriers off at their end (the fixture's stand-in of the field's own step).
    fieldStep(f as unknown as BossFixture);
    expect(mine(f).spikes).toEqual([]);
    expect(barriers(f)).toEqual([]);
    expect(f.state.hazards).toEqual([]);
    expect(f.ctx.events.slice(events).map((e) => (e.type === 'barrierEnded' ? e.how : e.type))).toEqual(['spent']); // T49: the field's own one word of that barrier's end; the boss says none
  });
});

describe('Happens (l.81): hemmed in by all three fresh Bo1 clusters he staggers, open, once a loop', () => {
  it('the lob\'s last cluster rises with the lob\'s others standing, each within the box\'s radius of him: boxed in, the shards glint on that tick; the stagger is mortarman.boxed_open_s, the jam said once', () => {
    const m = mortarman();
    const f = m.f;
    const places = round(f, within(f));
    lobAt(m, places.slice(0, -1));
    expect(mine(f)).toMatchObject({ boxed: false, glint: -1 });
    expect(m.staggers()).toBeNull();
    m.burst('lob', count(f) - 1, shell(f, places.at(-1)!));
    expect(mine(f)).toMatchObject({ boxed: true, glint: f.state.clock.tick, lobs: 1 });
    expect(mine(f).spikes.map((s) => s.lit)).toEqual(places.map(() => true));
    expect(said(f, JAM)).toEqual([]);
    expect(m.staggers()).toEqual({ openS: n(f, 'mortarman.boxed_open_s') });
    expect(said(f, JAM)).toEqual([f.state.clock.tick]);
    expect(mine(f)).toMatchObject({ boxed: false, gave: own(f).loop });
    // Once: the next asking has nothing.
    expect(m.staggers()).toBeNull();
    expect(said(f, JAM)).toHaveLength(1);
  });

  it('one of the three a hair beyond the box\'s radius, whichever: not boxed in, no glint, no stagger', () => {
    for (let k = 0; k < mortarman().f.kit.lob.count; k++) {
      const m = mortarman();
      const f = m.f;
      const places = round(f, within(f));
      places[k] = at(f.body.pos, bearing(f.body.pos, places[k]!), box(f) + NEAR);
      lobAt(m, places);
      expect(mine(f)).toMatchObject({ boxed: false, glint: -1 });
      expect(mine(f).spikes.map((s) => s.lit)).toEqual(places.map((_, j) => j !== k));
      expect(m.staggers()).toBeNull();
      expect(said(f, JAM)).toEqual([]);
    }
  });

  it('only the three of one lob: a lob cut short boxes nothing, and the clusters of the lob before are none of this lob\'s', () => {
    const m = mortarman();
    const f = m.f;
    const places = round(f, within(f));
    // A lob cut short: its last shell never burst.
    lobAt(m, places.slice(0, -1));
    expect(mine(f).boxed).toBe(false);
    // The next lob: its first and its last near him, its others far; the lob before stands round him still.
    m.burst('lob', 0, shell(f, places[0]!));
    for (let k = 1; k < count(f) - 1; k++) m.burst('lob', k, shell(f, middle(f)));
    m.burst('lob', count(f) - 1, shell(f, places.at(-1)!));
    expect(mine(f)).toMatchObject({ boxed: false, lobs: 2, glint: -1 });
    expect(mine(f).spikes.filter((s) => s.lit).length).toBeGreaterThanOrEqual(count(f));
    expect(m.staggers()).toBeNull();
  });

  it('only Bo1\'s clusters box him: as many of the mine ring\'s or the bowl\'s round him do not', () => {
    const attacks: BombardierAttack[] = ['ring', 'roll'];
    for (const attack of attacks) {
      const m = mortarman();
      const f = m.f;
      round(f, within(f)).forEach((p, k) => m.burst(attack, k, shell(f, p)));
      expect(mine(f).spikes).toHaveLength(count(f));
      expect(mine(f)).toMatchObject({ boxed: false, lobs: 0, glint: -1 });
      expect(m.staggers()).toBeNull();
    }
  });

  it('at most once a loop: a second lob round him in the loop the stagger was given in boxes nothing; in the next loop it does', () => {
    const m = mortarman();
    const f = m.f;
    lobAt(m, round(f, within(f)));
    expect(m.staggers()).not.toBeNull();
    const glint = mine(f).glint;
    f.state.clock.tick += 1;
    lobAt(m, round(f, within(f)));
    expect(mine(f)).toMatchObject({ boxed: false, glint, lobs: 2 });
    expect(m.staggers()).toBeNull();
    own(f).loop += 1;
    f.state.clock.tick += 1;
    lobAt(m, round(f, within(f)));
    expect(mine(f)).toMatchObject({ boxed: true, glint: f.state.clock.tick, lobs: 3 });
    expect(m.staggers()).toEqual({ openS: n(f, 'mortarman.boxed_open_s') });
    expect(said(f, JAM)).toHaveLength(2);
  });

  it('the stagger is given on the role\'s next asking only while the three stand round him: lost once one has melted, and lost once he is beyond the box\'s radius of one', () => {
    // One melted.
    const m = mortarman();
    const f = m.f;
    lobAt(m, round(f, within(f)));
    const first = mine(f).spikes[0]!.until;
    f.state.clock.tick = first - 1;
    m.tick();
    const still = mortarman();
    lobAt(still, round(still.f, within(still.f)));
    still.f.state.clock.tick = first - 1;
    expect(still.staggers()).not.toBeNull();
    f.state.clock.tick = first;
    expect(m.staggers()).toBeNull();
    expect(mine(f)).toMatchObject({ boxed: false, gave: -1 });
    expect(said(f, JAM)).toEqual([]);
    // He is a hair beyond one of them.
    const w = mortarman();
    const g = w.f;
    const places = round(g, within(g));
    lobAt(w, places);
    const from = places[0]!;
    g.body.pos = at(from, bearing(from, g.body.pos), box(g) + NEAR);
    expect(w.staggers()).toBeNull();
    expect(mine(g)).toMatchObject({ boxed: false, gave: -1 });
    // And the next asking has nothing, he back in his place or not.
    expect(w.staggers()).toBeNull();
    // Back among the three: a blast of the bowl's or the mine ring's beside him does not box him in anew.
    g.body.pos = at(from, bearing(from, g.body.pos), within(g));
    w.burst('roll', 0, shell(g, middle(g)));
    w.burst('ring', 0, shell(g, middle(g)));
    expect(mine(g)).toMatchObject({ boxed: false, glint: g.state.clock.tick });
    expect(w.staggers()).toBeNull();
  });
});

describe('The fight\'s end and a Rise again (bombardier.ts, `ended`): "When a boss dies, everything it made is cleared at once" (ENEMIES-bosses.md l.161)', () => {
  it('told of his death, or of a Rise again, with him boxed in and the stagger not yet given: every cluster is lowered on that tick and forgotten, he is boxed in no more, and the role\'s next asking gives no stagger; nothing is said', () => {
    for (const why of ['died', 'rose'] as const) {
      const m = mortarman();
      const f = m.f;
      // Past the walk in: the role tells of no Rise again before the fight has begun.
      begun(f);
      lobAt(m, round(f, within(f)));
      // One of the bowl's too: not the lob's alone are his.
      m.burst('roll', 0, shell(f, at(middle(f), 1, 1)));
      expect(barriers(f), why).toHaveLength(count(f) + 1);
      expect(mine(f).boxed, why).toBe(true);
      const rises = said(f, RISE).length;
      if (why === 'died') f.role.died!(f.state, f.ctx, f.fight, f.body);
      else f.role.rest(f.state, f.ctx, f.fight, f.body, f.kit.restS);
      expect(barriers(f), why).toEqual([]);
      expect(mine(f), why).toMatchObject({ spikes: [], boxed: false });
      expect(m.staggers(), why).toBeNull();
      expect(said(f, JAM), why).toEqual([]);
      expect(said(f, RISE), why).toHaveLength(rises);
    }
  });

  it('after a Rise again the fight goes on as it began: the next lob\'s clusters rise and stand their own life, and three round him box him in', () => {
    const m = mortarman();
    const f = m.f;
    begun(f);
    lobAt(m, round(f, box(f) + NEAR));
    f.role.rest(f.state, f.ctx, f.fight, f.body, f.kit.restS);
    lobAt(m, round(f, within(f)));
    expect(barriers(f)).toHaveLength(count(f));
    for (const b of barriers(f)) expect(b.until - f.state.clock.tick).toBe(life(f));
    expect(mine(f).boxed).toBe(true);
    expect(m.staggers()).toEqual({ openS: n(f, 'mortarman.boxed_open_s') });
  });
});

describe('Can do (l.82): circle tight round him so all three shells land within the box\'s radius', () => {

  it('through the role: the three shells land round him, clear of him; when the last cluster rises he stands open mortarman.boxed_open_s in the lob\'s recovery\'s place, the jam said once, no share of a blast taken; the bowl follows', () => {
    const m = mortarman();
    const f = m.f;
    const hp = f.body.hp;
    const rings = circled(f, tight(f));
    expect(rings).toHaveLength(count(f));
    for (const r of rings) expect(far(r.shape, f.body.pos)).toBeGreaterThan(r.shape.r + f.body.hurtRadius);
    const last = Math.max(...rings.map((r) => r.fuse.endAt));
    until(f, () => f.state.clock.tick >= last, 'the last shell\'s strike over');
    expect(barriers(f)).toHaveLength(count(f));
    expect(mine(f).spikes.map((s) => s.lit)).toEqual(rings.map(() => true));
    expect(mine(f).glint).toBe(last);
    const opened = until(f, () => f.fight.open, 'the stagger');
    expect(opened).toBeLessThanOrEqual(1);
    const from = f.state.clock.tick;
    expect(said(f, JAM)).toEqual([from]);
    expect(own(f).blasted).toBe(0);
    expect(f.body.hp).toBe(hp);
    until(f, () => !f.fight.open, 'the stagger\'s end');
    expect(f.state.clock.tick - from).toBe(f.ctx.ticks(n(f, 'mortarman.boxed_open_s')));
    // What follows the lob follows the stand: the bowl, by the land's rest or at once, never a second lob.
    until(f, () => own(f).phase === 'tell', 'the next tell');
    expect(own(f).attack).toBe('roll');
    expect(said(f, JAM)).toHaveLength(1);
    expect(mine(f).gave).toBe(own(f).loop);
  });

  it('through the role: the shells land a hair beyond the box\'s radius: no cluster lit, no glint, no stagger; the lob\'s own recovery', () => {
    const m = mortarman();
    const p = plain();
    const seen = (f: F) => {
      const rings = circled(f, box(f) + NEAR);
      const last = Math.max(...rings.map((r) => r.fuse.endAt));
      until(f, () => f.state.clock.tick >= last, 'the last shell\'s strike over');
      return phaseLog(f, () => own(f).phase === 'tell' && own(f).attack === 'roll');
    };
    const with_ = seen(m.f);
    expect(with_).toEqual(seen(p));
    expect(with_.some((x) => x.phase === 'recovery')).toBe(true);
    expect(mine(m.f)).toMatchObject({ boxed: false, glint: -1, gave: -1 });
    expect(mine(m.f).spikes.map((s) => s.lit)).toEqual(mine(m.f).spikes.map(() => false));
    expect(said(m.f, JAM)).toEqual([]);
  });
});

describe('Never (l.83)', () => {
  it('no cluster before the ring\'s whole fill and strike: while the lob\'s first ring fills and strikes no solid stands', () => {
    const m = mortarman();
    const f = m.f;
    park(f);
    until(f, () => own(f).attack === 'lob' && own(f).lob.thrown === 1, 'the first throw');
    const first = ringsOf(f, 'lob')[0]!;
    expect(first.fuse.liveAt - f.state.clock.tick).toBe(f.ctx.ticks(n(f, 'bombardier.lob.tell_s') + n(f, 'boss_first_loop_extra_tell_s')));
    until(f, () => {
      if (f.state.clock.tick >= first.fuse.endAt - 1) return true;
      expect(barriers(f)).toEqual([]);
      return false;
    }, 'the tick before the strike\'s end');
    expect(barriers(f)).toEqual([]);
    tick(f);
    expect(barriers(f)).toHaveLength(1);
  });

  it('no hazard and no mark of the signature\'s, through a whole loop with the box-in in it: every hazard is the kit\'s', () => {
    const m = mortarman();
    const f = m.f;
    const names = new Set<string>();
    const tight = (f.kit.lob.radiusL + f.body.hurtRadius + box(f)) / 2;
    const places = round(f, tight);
    let k = 0;
    until(f, () => {
      for (const h of standing(f)) names.add(h.attack);
      if (own(f).attack === 'lob' && own(f).lob.thrown > k) k = own(f).lob.thrown;
      rideTo(f, k < places.length && own(f).loop === 0 && own(f).attack !== 'roll' && own(f).attack !== 'ring' ? places[k]! : middle(f));
      return own(f).phase === 'opening';
    }, 'the loop\'s opening');
    expect(said(f, JAM)).toHaveLength(1);
    expect([...names].sort()).toEqual([f.kit.lob.name, f.kit.roll.name, f.kit.ring.name].sort());
    expect(own(f).neutral).toEqual([]);
  });

  it('asked what a ring\'s burst would raise (bombardier.ts, `raises`): of the lob, the bowl and the mine ring the one solid its burst then raises, the same; of the barrel\'s ring none', () => {
    const attacks: BombardierAttack[] = ['lob', 'roll', 'ring'];
    for (const attack of attacks) {
      const m = mortarman();
      const f = m.f;
      const keg = shell(f, at(middle(f), 1, 1));
      const named = m.raises(attack, 0, keg);
      expect(named).toHaveLength(1);
      // Naming it raises nothing.
      expect(barriers(f)).toEqual([]);
      m.burst(attack, 0, keg);
      expect(barriers(f).map((b) => b.shape)).toEqual(named);
    }
    const strong = mortarman(true);
    expect(strong.raises('barrel', 0, { x: strong.f.body.pos.x, y: strong.f.body.pos.y, r: strong.f.kit.barrel.radiusL })).toBeNull();
  });

  it('told `shut` (the frame found the knight no counted way out with this cluster raised): that blast leaves none: no solid, no cluster, nothing said; it is counted, and so is its lob, whose other two box nothing', () => {
    const m = mortarman();
    const f = m.f;
    const places = round(f, within(f));
    expect(m.burst('lob', 0, shell(f, places[0]!), true)).toBeNull();
    expect(barriers(f)).toEqual([]);
    expect(mine(f).spikes).toEqual([]);
    expect(said(f, RISE)).toEqual([]);
    expect(mine(f).shut).toBe(1);
    expect(mine(f).lobs).toBe(1);
    // The lob's other shells burst round him, each within the box's radius: a cluster each, and no box-in.
    places.slice(1).forEach((p, k) => m.burst('lob', k + 1, shell(f, p)));
    expect(barriers(f)).toHaveLength(count(f) - 1);
    expect(mine(f).spikes.map((s) => [s.lob, s.lit])).toEqual(places.slice(1).map(() => [1, true]));
    expect(mine(f).boxed).toBe(false);
    expect(mine(f).glint).toBe(-1);
    expect(m.staggers()).toBeNull();
    expect(said(f, JAM)).toEqual([]);
    // The bowl's and the mine ring's leave none either, told so.
    const before = barriers(f).length;
    expect(m.burst('roll', 0, shell(f, at(middle(f), 1, 1)), true)).toBeNull();
    expect(m.burst('ring', 0, shell(f, at(middle(f), 2, 1)), true)).toBeNull();
    expect(barriers(f)).toHaveLength(before);
    expect(mine(f).shut).toBe(count(f));
    // The next lob is a lob of its own: its three round him box him in.
    lobAt(m, places);
    expect(mine(f).lobs).toBe(2);
    expect(mine(f).boxed).toBe(true);
  });

  it('through the role: before a ring\'s burst is told the frame\'s way-out check is asked of the marks alone and then with that ring\'s cluster named as raised; a way out of the marks and none with the cluster: that blast leaves none, and the lob\'s other blasts leave theirs', () => {
    const m = mortarman(false, (blast) => !(blast.attack === 'lob' && blast.nth === 0));
    const f = m.f;
    const rings = circled(f, tight(f));
    expect(rings).toHaveLength(count(f));
    const last = Math.max(...rings.map((r) => r.fuse.endAt));
    until(f, () => f.state.clock.tick >= last, 'the last shell\'s strike over');
    const half = n(f, 'mortarman.spike_across_L') / 2;
    const cluster = (r: (typeof rings)[number]) => ({ kind: 'circle', x: r.shape.x, y: r.shape.y, r: half });
    // Every check that names a solid to be raised names one cluster, a ring's own.
    const asked = f.calls.wayOut.filter((c) => (c.raised ?? []).length > 0);
    for (const c of asked) expect(rings.map(cluster)).toContainEqual(c.raised![0]);
    for (const c of asked) expect(c.raised).toHaveLength(1);
    // The first ring's was asked while the others were told: a way out of them, and none with it raised: it leaves none.
    const first = rings[0]!;
    const withFirst = f.calls.wayOut.findIndex((c) => (c.raised ?? []).length > 0 && c.raised![0]!.x === first.shape.x && c.raised![0]!.y === first.shape.y);
    expect(asked.filter((c) => c.raised![0]!.x === first.shape.x && c.raised![0]!.y === first.shape.y).map((c) => c.answer)).toEqual([false]);
    // The asking just before it is of the same marks alone, from the same place, and found a way out.
    const before = f.calls.wayOut[withFirst - 1]!;
    expect(before.raised).toEqual([]);
    expect(before.answer).toBe(true);
    expect(before.marks).toEqual(f.calls.wayOut[withFirst]!.marks);
    expect(before.rider).toEqual(f.calls.wayOut[withFirst]!.rider);
    expect(mine(f).shut).toBe(1);
    expect(barriers(f).map((b) => b.shape)).toEqual(rings.slice(1).map(cluster));
    expect(said(f, RISE)).toEqual(rings.slice(1).map((r) => r.fuse.endAt));
    // Fewer than the card's count stand: no box-in, though each rose within the box's radius of him.
    expect(mine(f).spikes.map((s) => s.lit)).toEqual(rings.slice(1).map(() => true));
    expect(mine(f).boxed).toBe(false);
    expect(mine(f).glint).toBe(-1);
    until(f, () => own(f).phase === 'tell', 'the next tell');
    expect(said(f, JAM)).toEqual([]);
  });

  it('through the role: where the marks alone leave the knight no counted way out, the cluster is not what takes it: every blast leaves its cluster (l.80), none is shut, and no check names a cluster; the three box him in', () => {
    // Every asking between `raises` and the burst told is answered no: of the marks alone, and with a cluster if one were asked.
    const m = mortarman(false, () => false, () => false);
    const f = m.f;
    const rings = circled(f, tight(f));
    expect(rings).toHaveLength(count(f));
    const last = Math.max(...rings.map((r) => r.fuse.endAt));
    until(f, () => f.state.clock.tick >= last, 'the last shell\'s strike over');
    const half = n(f, 'mortarman.spike_across_L') / 2;
    expect(f.calls.wayOut.filter((c) => (c.raised ?? []).length > 0)).toEqual([]);
    // The marks alone were asked of while a later ring was told, and the answer was no.
    expect(f.calls.wayOut.filter((c) => !c.answer).length).toBeGreaterThan(0);
    expect(mine(f).shut).toBe(0);
    expect(barriers(f).map((b) => b.shape)).toEqual(rings.map((r) => ({ kind: 'circle', x: r.shape.x, y: r.shape.y, r: half })));
    expect(said(f, RISE)).toEqual(rings.map((r) => r.fuse.endAt));
    expect(mine(f).spikes.map((s) => s.lit)).toEqual(rings.map(() => true));
    expect(mine(f).glint).toBe(last);
    until(f, () => own(f).phase === 'tell', 'the next tell');
    expect(said(f, JAM)).toHaveLength(1);
  });

  it('the box-in asks for no share of a blast: its answer names the seconds alone', () => {
    const m = mortarman();
    lobAt(m, round(m.f, within(m.f)));
    expect(Object.keys(m.staggers()!)).toEqual(['openS']);
  });
});

describe('The stronger form (l.84): Bo4 keeps its slot, and its blast leaves no cluster', () => {
  it('told of the barrel\'s ring: no solid, no cluster, nothing said', () => {
    const m = mortarman(true);
    const f = m.f;
    expect(m.burst('barrel', 0, { x: f.body.pos.x, y: f.body.pos.y, r: f.kit.barrel.radiusL })).toBeNull();
    expect(barriers(f)).toEqual([]);
    expect(mine(f).spikes).toEqual([]);
    expect(said(f, RISE)).toEqual([]);
  });

  it('the stronger form\'s loop comes to the barrel after the mine ring, as the kit\'s, with the kit\'s own ring', () => {
    const m = mortarman(true);
    const p = plain(true);
    const seen = (f: F) => {
      park(f);
      drawnIn(f);
      untilPhase(f, 'tell', 'barrel');
      return { tick: f.state.clock.tick, rings: ringsOf(f, 'barrel').map((r) => r.shape) };
    };
    const with_ = seen(m.f);
    expect(with_).toEqual(seen(p));
    expect(with_.rings).toHaveLength(1);
  });
});

describe('On the real frame (src/sim/boss/index.ts with roles.ts\'s hand): its own way-out check counts the cluster as raised (l.83, LR29)', () => {
  /** The Mortarman's fight on the frame itself, and what a test reads of it. */
  function fought() {
    const where = fightOf('Bombardier', false, LAND);
    const g = bossFixture({ level: where.level });
    enter(g, where.fight);
    const fight = g.state.boss!;
    const kit = bombardierKit(g.data, LAND);
    const box = g.data.number('mortarman.box_radius_L');
    return {
      g,
      fight,
      kit,
      box,
      mine: () => boxInOwn(fight),
      own: () => bombardierOwn(fight),
      /** His middle, and the way from him to the ring's middle. */
      him: () => bossBody(g).pos,
      inward: () => bearing(bossBody(g).pos, { x: fight.ring!.x, y: fight.ring!.y }),
      /** Beyond the reach of a shell's blast on him, within the box's radius: half way between the two. */
      tight: (kit.lob.radiusL + bossBody(g).hurtRadius + box) / 2,
      said: (words: RegExp) => moments(g, momentOf(g, words)).map((e) => e.tick),
      solids: (): Barrier[] => g.state.field.barriers ?? [],
    };
  }
  /** The lob's rings by their id, as they lock: where, and the tick the strike is over. */
  type Rings = Map<number, { x: number; y: number; end: number }>;
  const note = (rings: Rings, r: ReturnType<typeof fought>) => {
    for (const b of r.own().blasts) if (b.attack === 'lob' && !rings.has(b.id)) rings.set(b.id, { x: b.x, y: b.y, end: b.endAt });
  };

  it('a cluster that would rise on the knight, who stands clear of the rings still told: the frame finds him no way out with it raised, and that blast leaves none; the lob\'s other two rise', () => {
    const r = fought();
    const g = r.g;
    const rings: Rings = new Map();
    const shells = r.kit.lob.count;
    const limit = g.ctx.ticks(g.data.number('level_length_s'));
    let over = false;
    for (let i = 0; i < limit && !over; i++) {
      // At each throw he stands at a place of his own before the Mortarman; then back where the first shell lands, and there he stays.
      const first = [...rings.values()][0];
      const k = rings.size;
      frameRideTo(g, k < shells ? at(r.him(), r.inward() + ((k - (shells - 1) / 2) * Math.PI) / 3, r.tight) : { x: first!.x, y: first!.y });
      frameTick(g);
      note(rings, r);
      over = rings.size === shells && g.state.clock.tick >= Math.max(...[...rings.values()].map((x) => x.end));
    }
    expect(over, 'the lob was played').toBe(true);
    const all = [...rings.values()];
    // The first ring's middle is where he stands, and he is clear of the other two.
    expect(far(all[0]!, g.state.rider.pos)).toBe(0);
    for (const x of all.slice(1)) expect(far(x, g.state.rider.pos)).toBeGreaterThan(r.kit.lob.radiusL + g.data.number('rider_body_radius_L'));
    expect(r.mine().shut).toBe(1);
    expect(r.mine().spikes.map((s) => [s.attack, s.nth])).toEqual(all.slice(1).map((_, k) => ['lob', k + 1]));
    expect(r.solids().map((b) => [b.shape.kind, (b.shape as Circle).x, (b.shape as Circle).y])).toEqual(all.slice(1).map((x) => ['circle', x.x, x.y]));
    expect(r.said(RISE)).toEqual(all.slice(1).map((x) => x.end));
    expect(r.mine().boxed).toBe(false);
    expect(r.said(JAM)).toEqual([]);
  }, REAL_LOOP_MS);

  it('Can do (l.82) on the frame: the knight rides to and fro, tight, on the arc before him that the floor leaves, at knight_ride_speed_L_s: no blast is shut, the three clusters rise lit, the shards glint and he stands open, the jam said once', () => {
    const r = fought();
    const g = r.g;
    const rings: Rings = new Map();
    const shells = r.kit.lob.count;
    const stride = g.data.number('knight_ride_speed_L_s') / g.data.stepHz;
    const body = g.data.number('rider_body_radius_L');
    const ring = r.fight.ring!;
    const limit = g.ctx.ticks(g.data.number('level_length_s'));
    let angle: number | null = null;
    let turn = 1;
    let jammed = false;
    for (let i = 0; i < limit && !jammed && r.own().loop === 0; i++) {
      // The arc's half: as far to each side of the way inward as his circle stays on the ring's floor.
      const d = far(r.him(), ring);
      const half = Math.acos(Math.min(1, Math.max(-1, (d * d + r.tight * r.tight - (ring.r - body) * (ring.r - body)) / (2 * d * r.tight))));
      angle = angle === null ? -half : angle + (turn * stride) / r.tight;
      if (angle > half) [angle, turn] = [half, -1];
      if (angle < -half) [angle, turn] = [-half, 1];
      frameRideTo(g, at(r.him(), r.inward() + angle, r.tight));
      frameTick(g);
      note(rings, r);
      jammed = r.said(JAM).length > 0;
    }
    const all = [...rings.values()];
    expect(all).toHaveLength(shells);
    expect(r.mine().shut).toBe(0);
    const last = Math.max(...all.map((x) => x.end));
    expect(r.mine().spikes.filter((s) => s.attack === 'lob').map((s) => s.lit)).toEqual(all.map(() => true));
    expect(r.mine().glint).toBe(last);
    expect(r.said(JAM)).toHaveLength(1);
    expect(r.fight.open).toBe(true);
    expect(r.mine().gave).toBe(0);
  }, REAL_LOOP_MS);
});
