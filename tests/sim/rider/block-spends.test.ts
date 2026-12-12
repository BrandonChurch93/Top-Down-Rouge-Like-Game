// A HIT THE SHIELD TURNS IS A LANDED HIT OF 0 (rows O2717 and O2720; the lead's rulings of Dec 10, 2026).
//
// THE RULINGS. 9:53 AM MT (O2717): "a shot of one hit that the Iron Bulwark blocks is spent as on a landed
// hit (ENEMIES-behaviours.md l.246: stopped at first wall or rider impact; BALANCE-weapons.md l.572 turns the
// hit into 0 and does not undo the impact). And by l.257 (the fan deals one Hit maximum to the rider, not one
// per ray) a blocked hit is the casts one Hit: the marks of its cast after it are spent as on a landed hit."
// 11:02 AM MT (O2720): "a hit that the shield turns into 0 is a landed hit of 0 and starts
// safety_after_hit_s and contact_damage_interval_s, rider-wide, as the hit it stopped would have. Nothing
// else moves: no wind-up, no share of the push, no gap, no recharge." And (the contract's builder, by the
// lead's ct61): no count of a landed hit and no riderHit event go with a block.
//
// THE PLAN. game-plan/BALANCE-weapons.md l.572: "a charged shield turns the next hit that would remove rider
// health into 0". game-plan/ENEMIES-behaviours.md l.27: "`safety_after_hit_s` gates after any landed hit;
// `contact_damage_interval_s` gates between landed body hits"; l.246: "stopped at first wall or rider
// impact"; l.257: "The fan deals one Hit maximum to the rider, not one per ray". game-plan/BALANCE-feel.md
// l.251: "during post-hit grace (`safety_after_hit_s` = 0.50 s, or `lord_hit_grace_s` = 0.75 s), the knight
// phases freely through enemy bodies". game-plan/ENEMIES-lords.md l.34: "`lord_hit_grace_s` = 0.75 s after a
// hit prevents another damaging source from landing immediately".
//
// WHAT THIS FILE HOLDS, on the rider's own step 10 (rider.takeHits) with a shield laid over the stub, as
// tests/sim/rider/hits.test.ts lays it: the clauses one by one, and THE TWIN: the same hazards and bodies
// under a shield that turns every hit and under no shield are, tick for tick, the same in everything a hit
// leaves behind but his health, his count of landed hits and the riderHit events. The contract's builder
// holds the answer's word and the clocks on `hurt` (tests/sim/contract/revision1.test.ts) and the real loop
// (tests/sim/integration/bulwark-block-ride.test.ts); the cast's marks and the rest are held here.
// No number of the game is typed: the times are the data's names; the counts are of what a test laid.
import { describe, expect, it, vi } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { makeFixture, stubModules, ticksOf } from '../../../src/sim/contract/index';
import type { DamageClass, Enemy, Fixture, Hazard, Modules, RiderHit, Shape, SimEvent } from '../../../src/sim/contract/index';
import { classDamage, phasing, rider } from '../../../src/sim/rider/index';
import { body, hazard } from './helpers';
import { TEST_LIMIT_MS } from './ride-limit';

// The test's time limit is its own named number, never vitest's own (tests/sim/rider/ride-limit.ts).
vi.setConfig({ testTimeout: TEST_LIMIT_MS });

const SAFETY = ticksOf(settingNumber('safety_after_hit_s'));
const CONTACT = ticksOf(settingNumber('contact_damage_interval_s'));
const LORD_GRACE = ticksOf(settingNumber('lord_hit_grace_s'));
const HURT = settingNumber('rider_hurt_radius_L');
/** Counts of the tests, no number of the game. */
const NONE = 0;
const ONE = 1;
/** The ticks a twin is ridden: past every clock a hit of these tests starts, three times over. */
const RIDE = (ONE + ONE + ONE) * (SAFETY + CONTACT + LORD_GRACE);
/** A pool's own time between two hits: longer than every clock of his, so that it is the pool's clock that holds. */
const POOL_EVERY = SAFETY + CONTACT + LORD_GRACE;

interface Shield {
  weapons: Modules['weapons'];
  /** The hits the shield was asked of, in order. */
  asked: RiderHit[];
}
/** A shield over the stub's weapons with so many charges (tests/sim/rider/hits.test.ts l.215); `Infinity`: it turns every hit. */
function shield(charges: number): Shield {
  const asked: RiderHit[] = [];
  let left = charges;
  const weapons: Modules['weapons'] = {
    ...stubModules().weapons,
    block(_state, _ctx, hit) {
      asked.push(hit);
      if (left <= NONE) return false;
      left -= ONE;
      return true;
    },
  };
  return { weapons, asked };
}

/** A rider at the first tick with a pool of health no hit of a test can empty; with a shield, or with none. */
function bed(over: Shield | null): Fixture {
  const f = makeFixture({ modules: over === null ? { rider } : { rider, weapons: over.weapons } });
  f.state.build.derived.maxHp = f.state.rider.maxHp + RIDE * classDamage(f.state, f.ctx, 'Crushing');
  rider.regen(f.state, f.ctx);
  f.state.clock.tick = ONE;
  return f;
}
const over = (f: Fixture): Shape => ({ kind: 'circle', x: f.state.rider.pos.x, y: f.state.rider.pos.y, r: HURT });
/** A shot of one hit that touches him, with its own name. */
const shot = (f: Fixture, cls: DamageClass, attack: string, more: Partial<Hazard> = {}): Hazard => hazard(f, over(f), cls, { attack, ...more });
/** A body that stands on him and hurts by touch. */
const toucher = (f: Fixture, cls: DamageClass): Enemy => body(f, f.state.rider.pos.x, f.state.rider.pos.y, { contactClass: cls });
type Landed = Extract<SimEvent, { type: 'riderHit' }>;
/** Step 10 on this tick: the hits that landed in it. */
function strike(f: Fixture): Landed[] {
  rider.takeHits(f.state, f.ctx);
  return f.ctx.takeEvents().filter((e): e is Landed => e.type === 'riderHit');
}
/** The next tick, and step 10 on it. */
function next(f: Fixture): Landed[] {
  f.state.clock.tick += ONE;
  return strike(f);
}
/** His count of what his timers met of every kind. */
function counts(f: Fixture): { met: number; turned: number; landed: number } {
  const kinds = (f.state.rider.own as unknown as { kinds: Record<string, { met: number; turned: number; landed: number }> }).kinds;
  const sum = (of: 'met' | 'turned' | 'landed'): number => Object.values(kinds).reduce((n, k) => n + k[of], NONE);
  return { met: sum('met'), turned: sum('turned'), landed: sum('landed') };
}

describe('O2717: a shot of one hit that the shield turns is spent, and its cast with it (ENEMIES-behaviours.md l.246, l.257)', () => {
  it('a shot of one hit the shield turns is spent on that tick, as by a landed hit, with no health gone and no riderHit', () => {
    const s = shield(ONE);
    const f = bed(s);
    const hp = f.state.rider.hp;
    const bolt = shot(f, 'Hit', 'the bolt');
    expect(strike(f)).toEqual([]);
    expect(s.asked.map((h) => h.attack)).toEqual(['the bolt']);
    expect(bolt.phase).toBe('spent');
    expect([f.state.rider.hp, f.state.stats.hitsTaken, counts(f).landed]).toEqual([hp, NONE, NONE]);
  });

  it('of a cast of three under one group the shield is asked once: none of the three lands on that tick or after, and all three are spent on that tick', () => {
    const s = shield(ONE);
    const f = bed(s);
    const hp = f.state.rider.hp;
    const rays = ['the first ray', 'the second ray', 'the third ray'].map((attack) => shot(f, 'Hit', attack, { group: ONE }));
    expect(strike(f)).toEqual([]);
    expect(s.asked.map((h) => h.attack)).toEqual(['the first ray']);
    expect(rays.map((r) => r.phase)).toEqual(rays.map(() => 'spent'));
    // Past his safety and the shield's one charge: nothing of the cast is left to land.
    for (let t = NONE; t < RIDE; t++) expect(next(f), `tick ${t} after the block`).toEqual([]);
    expect(s.asked.length).toBe(ONE);
    expect(f.state.rider.hp).toBe(hp);
  });

  it('a mark of the cast that is still in its tell, after the turned hit in the list, is spent on that tick too, as with a landed hit', () => {
    const s = shield(ONE);
    const f = bed(s);
    shot(f, 'Hit', 'the first ray', { group: ONE });
    const told = shot(f, 'Hit', 'the ray not yet live', { group: ONE, phase: 'tell' });
    const other = shot(f, 'Hit', 'a mark of another cast', { group: ONE + ONE, phase: 'tell' });
    expect(strike(f)).toEqual([]);
    expect([told.phase, other.phase]).toEqual(['spent', 'tell']);
  });

  it('a shot its maker laid to be seen to its end (Hazard.seen `hurting`) gets the word `spent` by a turned hit and keeps its phase, as by a landed hit', () => {
    const s = shield(ONE);
    const f = bed(s);
    const seen = shot(f, 'Hit', 'the seen shot', { seen: 'hurting' });
    expect(strike(f)).toEqual([]);
    expect([seen.phase, seen.seen]).toEqual(['live', 'spent']);
  });

  it('a body whose touch the shield turns stands as it stood: a touch is no shot', () => {
    const s = shield(ONE);
    const f = bed(s);
    const foe = toucher(f, 'Hit');
    expect(strike(f)).toEqual([]);
    expect(s.asked.map((h) => [h.attack, h.from, h.contact])).toEqual([['contact', foe.id, true]]);
    expect([foe.gone, foe.contact, foe.hp]).toEqual([false, true, foe.maxHp]);
  });
});

describe('O2720: a hit the shield turns starts the clocks the hit it stopped would have started (ENEMIES-behaviours.md l.27)', () => {
  it('a turned shot starts safety_after_hit_s and not the touch\'s interval: the next shot of the tick is turned by the safety and the shield is not asked of it', () => {
    const s = shield(ONE + ONE);
    const f = bed(s);
    const tick = f.state.clock.tick;
    const interval = f.state.rider.contactUntil;
    shot(f, 'Graze', 'the graze');
    const hit = shot(f, 'Hit', 'the hit');
    shot(f, 'Heavy', 'the heavy');
    expect(strike(f)).toEqual([]);
    // The shield was asked of the Heavy, the highest, and of nothing after it: the charge went on the highest.
    expect(s.asked.map((h) => h.attack)).toEqual(['the heavy']);
    expect([f.state.rider.safetyUntil, f.state.rider.contactUntil]).toEqual([tick + SAFETY, interval]);
    expect(hit.phase).toBe('live');
    expect(counts(f)).toEqual({ met: ['the heavy', 'the hit', 'the graze'].length, turned: ['the hit', 'the graze'].length, landed: NONE });
  });

  it('the shots a turned shot left live are met again on the first tick past the safety and on no tick inside it', () => {
    const s = shield(ONE);
    const f = bed(s);
    shot(f, 'Hit', 'the hit');
    shot(f, 'Heavy', 'the heavy');
    expect(strike(f)).toEqual([]);
    for (let t = ONE; t < SAFETY; t++) expect(next(f), `tick ${t} of the safety`).toEqual([]);
    // The charge is gone: the Hit lands, the first tick past the safety.
    expect(next(f).map((e) => e.attack)).toEqual(['the hit']);
    expect(s.asked.map((h) => h.attack)).toEqual(['the heavy', 'the hit']);
  });

  it('a turned touch starts the safety and the touch\'s interval: the same body\'s touch reaches the shield again on the first tick past both and on no tick before', () => {
    const s = shield(Infinity);
    const f = bed(s);
    const tick = f.state.clock.tick;
    toucher(f, 'Hit');
    expect(strike(f)).toEqual([]);
    expect([f.state.rider.safetyUntil, f.state.rider.contactUntil]).toEqual([tick + SAFETY, tick + CONTACT]);
    const clear = Math.max(SAFETY, CONTACT);
    for (let t = ONE; t < clear; t++) {
      expect(next(f)).toEqual([]);
      expect(s.asked.length, `tick ${t} after the turned touch`).toBe(ONE);
    }
    expect(next(f)).toEqual([]);
    expect(s.asked.length).toBe(ONE + ONE);
    expect(f.state.rider.safetyUntil).toBe(tick + clear + SAFETY);
  });

  it('a lord\'s turned hit holds him safe for lord_hit_grace_s in place of safety_after_hit_s, as its landed hit does (ENEMIES-lords.md l.34)', () => {
    const s = shield(ONE);
    const f = bed(s);
    const tick = f.state.clock.tick;
    const lord = body(f, f.state.rider.pos.x + HURT + HURT, f.state.rider.pos.y, { form: 'boss', hpClass: 'Lord', owner: 'boss', contact: false });
    shot(f, 'Heavy', 'the lord\'s blow', { ownerId: lord.id, owner: 'boss' });
    expect(strike(f)).toEqual([]);
    expect(s.asked.map((h) => h.attack)).toEqual(['the lord\'s blow']);
    expect(f.state.rider.safetyUntil).toBe(tick + LORD_GRACE);
  });

  it('the grace of his motion runs with the safety a turned hit started, tick for tick (BALANCE-feel.md l.251): on at every tick no hit can land yet, off at the first he can be hurt again', () => {
    const s = shield(ONE);
    const f = bed(s);
    expect(phasing(f.state)).toBe(false);
    shot(f, 'Hit', 'the bolt');
    expect(strike(f)).toEqual([]);
    for (let t = NONE; t < SAFETY; t++) {
      expect([t, phasing(f.state), f.state.clock.tick < f.state.rider.safetyUntil]).toEqual([t, true, true]);
      f.state.clock.tick += ONE;
    }
    expect([phasing(f.state), f.state.clock.tick < f.state.rider.safetyUntil]).toEqual([false, false]);
  });

  it('a pool that stays and hurts again every so often keeps its own clock from a turned hit: the shield is asked of it again on the first tick of its `again` and on no tick before', () => {
    const s = shield(Infinity);
    const f = bed(s);
    shot(f, 'Graze', 'the pool', { once: false, again: { every: POOL_EVERY } });
    expect(strike(f)).toEqual([]);
    for (let t = ONE; t < POOL_EVERY; t++) {
      expect(next(f)).toEqual([]);
      expect(s.asked.length, `tick ${t} of the pool's clock`).toBe(ONE);
    }
    expect(next(f)).toEqual([]);
    expect(s.asked.length).toBe(ONE + ONE);
  });
});

/** What a hit leaves behind, but his health, his count of landed hits and the events: read after step 10 of a tick. */
function left(f: Fixture): unknown {
  const r = f.state.rider;
  return {
    hazards: f.state.hazards.map((h) => [h.attack, h.phase, h.seen ?? null]),
    safetyUntil: r.safetyUntil,
    contactUntil: r.contactUntil,
    phasing: phasing(f.state),
    words: (r.own as unknown as { words?: unknown }).words ?? null,
    met: counts(f).met,
  };
}

/** The things of a twin: laid alike on both beds. */
const TWINS: readonly { name: string; lay: (f: Fixture) => void }[] = [
  { name: 'three shots of three classes and no cast', lay: (f) => { shot(f, 'Graze', 'the graze'); shot(f, 'Hit', 'the hit'); shot(f, 'Heavy', 'the heavy'); } },
  {
    name: 'a cast of three rays, one of them in its tell, and a shot of another cast',
    lay: (f) => {
      shot(f, 'Hit', 'the first ray', { group: ONE });
      shot(f, 'Hit', 'the second ray', { group: ONE });
      shot(f, 'Hit', 'the ray in its tell', { group: ONE, phase: 'tell' });
      shot(f, 'Graze', 'the other cast', { group: ONE + ONE });
    },
  },
  { name: 'a pool that hurts again every so often', lay: (f) => { shot(f, 'Graze', 'the pool', { once: false, again: { every: POOL_EVERY } }); } },
  { name: 'a pool that hurts once an overlap, and a shot', lay: (f) => { shot(f, 'Graze', 'the overlap', { once: false, again: 'overlap' }); shot(f, 'Hit', 'the hit'); } },
  { name: 'a body that touches him, a second body, and a shot', lay: (f) => { toucher(f, 'Hit'); toucher(f, 'Graze'); shot(f, 'Graze', 'the graze'); } },
  {
    name: 'a lord\'s blow and a shot of the wave',
    lay: (f) => {
      const lord = body(f, f.state.rider.pos.x + HURT + HURT, f.state.rider.pos.y, { form: 'boss', hpClass: 'Lord', owner: 'boss', contact: false });
      shot(f, 'Heavy', 'the lord\'s blow', { ownerId: lord.id, owner: 'boss' });
      shot(f, 'Hit', 'the hit');
    },
  },
  { name: 'a shot seen to its end and a pool seen to its end', lay: (f) => { shot(f, 'Hit', 'the seen shot', { seen: 'hurting' }); shot(f, 'Graze', 'the seen pool', { once: false, again: { every: POOL_EVERY }, seen: 'hurting' }); } },
];

describe('THE TWIN: under a shield that turns every hit the ride is the ride with no shield, in all a hit leaves behind but his health, his count of landed hits and the riderHit events', () => {
  it.each(TWINS)('$name', ({ lay }) => {
    const s = shield(Infinity);
    const turned = bed(s);
    const plain = bed(null);
    lay(turned);
    lay(plain);
    const hp = turned.state.rider.hp;
    const landed: string[] = [];
    for (let t = NONE; t < RIDE; t++) {
      const hits = t === NONE ? strike(plain) : next(plain);
      for (const e of hits) landed.push(e.attack);
      expect(t === NONE ? strike(turned) : next(turned), `tick ${t}: no riderHit under the shield`).toEqual([]);
      expect(left(turned), `tick ${t}`).toEqual(left(plain));
    }
    // Every hit that landed on the plain ride is one the shield was asked of and turned, in that order; no other.
    expect(landed.length).toBeGreaterThan(NONE);
    expect(s.asked.map((h) => h.attack)).toEqual(landed);
    expect([turned.state.rider.hp, turned.state.stats.hitsTaken, counts(turned).landed]).toEqual([hp, NONE, NONE]);
    expect([plain.state.stats.hitsTaken, counts(plain).landed]).toEqual([landed.length, landed.length]);
  });
});
