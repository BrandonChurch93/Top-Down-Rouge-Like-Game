// B HITS: two hits on one tick are taken by class (the manager's mail BUILD-26, Dec 3, 2026, 5:55 AM MT,
// point 5; game-plan/ENEMIES-behaviours.md l.27: "At the same instant, apply the highest eligible damage
// class, then attack before body on a tie, then the older attack or earlier arrival; never stack"). A
// test for each of the three orders, each with a Graze laid earlier than a Hit and a Heavy of the same
// tick; what "eligible" is; never stack. No expected number is typed: a class's damage is classDamage of
// the data, the times are the two timers' settings, and the order of the classes is read from the data.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { makeFixture, stubModules, ticksOf } from '../../../src/sim/contract/index';
import type { DamageClass, Enemy, Fixture, Hazard, Modules, RunStart, Shape, SimEvent } from '../../../src/sim/contract/index';
import { classDamage, rider } from '../../../src/sim/rider/index';
import { ROOT, body, hazard } from './helpers';
import { TEST_LIMIT_MS } from './ride-limit';

// The test's time limit is its own named number, never vitest's own (tests/sim/rider/ride-limit.ts).
vi.setConfig({ testTimeout: TEST_LIMIT_MS });

const SAFETY = ticksOf(settingNumber('safety_after_hit_s'));
const CONTACT = ticksOf(settingNumber('contact_damage_interval_s'));
const HURT = settingNumber('rider_hurt_radius_L');
/** The four classes, lowest first by their damage in the data. */
const CLASSES: readonly DamageClass[] = (['Graze', 'Hit', 'Heavy', 'Crushing'] as const)
  .slice()
  .sort((a, b) => settingNumber(a.toLowerCase() as 'graze') - settingNumber(b.toLowerCase() as 'graze'));

/** A rider at tick 1 with a pool no hit of a test can empty. */
function bed(modules: Partial<Modules> = {}, start: Partial<RunStart> = {}): Fixture {
  const f = makeFixture({ modules: { rider, ...modules }, start });
  f.state.build.derived.maxHp = f.state.rider.maxHp + (SAFETY + CONTACT) * classDamage(f.state, f.ctx, 'Crushing');
  rider.regen(f.state, f.ctx);
  f.state.clock.tick = 1;
  return f;
}
const over = (f: Fixture): Shape => ({ kind: 'circle', x: f.state.rider.pos.x, y: f.state.rider.pos.y, r: HURT });
/** A shot that touches him, with its own name. */
const shot = (f: Fixture, cls: DamageClass, attack: string, more: Partial<Hazard> = {}): Hazard => hazard(f, over(f), cls, { attack, ...more });
/** A body that stands on him and hurts by touch. */
const toucher = (f: Fixture, cls: DamageClass): Enemy => body(f, f.state.rider.pos.x, f.state.rider.pos.y, { contactClass: cls });
type Landed = Extract<SimEvent, { type: 'riderHit' }>;
/** Step 10 on this tick: the hits that landed in it. */
function strike(f: Fixture): Landed[] {
  rider.takeHits(f.state, f.ctx);
  return f.ctx.takeEvents().filter((e): e is Landed => e.type === 'riderHit');
}

describe('the plan and the data', () => {
  it('the plan\'s line is as this file reads it', () => {
    const line = readFileSync(join(ROOT, 'game-plan', 'ENEMIES-behaviours.md'), 'utf8').split('\n').find((l) => l.startsWith('- **Touch**'))!;
    expect(line).toContain('At the same instant, apply the highest eligible damage class, then attack before body on a tie, then the older attack or earlier arrival; never stack.');
  });

  it('the data orders the classes Graze, Hit, Heavy, Crushing, each over the one before', () => {
    expect(CLASSES).toEqual(['Graze', 'Hit', 'Heavy', 'Crushing']);
    for (let i = 1; i < CLASSES.length; i++) {
      expect(settingNumber(CLASSES[i]!.toLowerCase() as 'graze')).toBeGreaterThan(settingNumber(CLASSES[i - 1]!.toLowerCase() as 'graze'));
    }
  });
});

describe('the first order: the highest damage class lands', () => {
  it('a Graze laid earlier than a Hit and a Heavy of the same tick: the Heavy lands, alone', () => {
    const f = bed();
    const graze = shot(f, 'Graze', 'the graze');
    const hit = shot(f, 'Hit', 'the hit');
    const heavy = shot(f, 'Heavy', 'the heavy');
    const full = f.state.rider.hp;
    const landed = strike(f);
    expect(landed.map((e) => [e.class, e.attack, e.taken])).toEqual([['Heavy', 'the heavy', classDamage(f.state, f.ctx, 'Heavy')]]);
    expect(f.state.rider.hp).toBe(full - classDamage(f.state, f.ctx, 'Heavy'));
    expect(f.state.stats.hitsTaken).toBe(landed.length);
    // The shot that landed is spent; the two his safety turned away are not.
    expect([graze.phase, hit.phase, heavy.phase]).toEqual(['live', 'live', 'spent']);
  });

  it('in every order the three are laid in, the Heavy lands', () => {
    const three: DamageClass[] = ['Graze', 'Hit', 'Heavy'];
    for (const a of three) {
      for (const b of three) {
        for (const c of three) {
          if (a === b || b === c || a === c) continue;
          const f = bed();
          for (const cls of [a, b, c]) shot(f, cls, cls);
          expect(strike(f).map((e) => e.class), `${a}, ${b}, ${c}`).toEqual(['Heavy']);
        }
      }
    }
  });

  it('every pair of classes, the lower laid first: the higher lands, as a shot and as a body', () => {
    for (let lo = 0; lo < CLASSES.length; lo++) {
      for (let hi = lo + 1; hi < CLASSES.length; hi++) {
        const shots = bed();
        shot(shots, CLASSES[lo]!, 'low');
        shot(shots, CLASSES[hi]!, 'high');
        expect(strike(shots).map((e) => e.attack), `${CLASSES[lo]} then ${CLASSES[hi]}`).toEqual(['high']);
        const bodies = bed();
        toucher(bodies, CLASSES[lo]!);
        const high = toucher(bodies, CLASSES[hi]!);
        expect(strike(bodies).map((e) => e.from), `${CLASSES[lo]} then ${CLASSES[hi]}`).toEqual([high.id]);
      }
    }
  });

  it('the class goes before "attack before body": a Graze shot laid earlier and a Hit shot lose to a Heavy body', () => {
    const f = bed();
    shot(f, 'Graze', 'the graze');
    shot(f, 'Hit', 'the hit');
    const heavy = toucher(f, 'Heavy');
    expect(strike(f).map((e) => [e.class, e.attack, e.from])).toEqual([['Heavy', 'contact', heavy.id]]);
  });

  it('a shot\'s own raw does not move its class: a Graze that carries a Heavy\'s damage still loses to a Hit', () => {
    const f = bed();
    shot(f, 'Graze', 'the graze', { raw: classDamage(f.state, f.ctx, 'Heavy') });
    shot(f, 'Hit', 'the hit');
    expect(strike(f).map((e) => e.attack)).toEqual(['the hit']);
  });
});

describe('the second order: an attack before a body on a tie', () => {
  it('a Graze laid earlier, a Hit, and a Heavy body beside a Heavy shot: the shot lands, not the body', () => {
    const f = bed();
    shot(f, 'Graze', 'the graze');
    toucher(f, 'Heavy');
    shot(f, 'Hit', 'the hit');
    shot(f, 'Heavy', 'the heavy');
    expect(strike(f).map((e) => [e.class, e.attack])).toEqual([['Heavy', 'the heavy']]);
  });

  it('every class: a body and a shot of the one class, the shot lands', () => {
    for (const cls of CLASSES) {
      const f = bed();
      toucher(f, cls);
      shot(f, cls, 'the shot');
      expect(strike(f).map((e) => e.attack), cls).toEqual(['the shot']);
    }
  });
});

describe('the third order: the older attack, the earlier arrival', () => {
  it('a Graze laid earlier, a Hit, and two Heavy shots: the Heavy laid first lands', () => {
    const f = bed();
    shot(f, 'Graze', 'the graze');
    shot(f, 'Heavy', 'the older heavy');
    shot(f, 'Hit', 'the hit');
    shot(f, 'Heavy', 'the younger heavy');
    expect(strike(f).map((e) => e.attack)).toEqual(['the older heavy']);
  });

  it('a Graze body earlier, a Hit body, and two Heavy bodies: the Heavy body that came first lands', () => {
    const f = bed();
    toucher(f, 'Graze');
    const first = toucher(f, 'Heavy');
    toucher(f, 'Hit');
    toucher(f, 'Heavy');
    expect(strike(f).map((e) => [e.class, e.from])).toEqual([['Heavy', first.id]]);
  });
});

describe('eligible: a hit the timers or its own words turn away gives way to the next', () => {
  it('in his safety nothing lands, whatever its class', () => {
    const f = bed();
    f.state.rider.safetyUntil = f.state.clock.tick + 1;
    shot(f, 'Graze', 'the graze');
    shot(f, 'Heavy', 'the heavy');
    toucher(f, 'Hit');
    expect(strike(f)).toEqual([]);
  });

  it('a Heavy body within the contact interval is not eligible: of a Graze laid earlier and a Hit, the Hit lands', () => {
    const f = bed();
    f.state.rider.contactUntil = f.state.clock.tick + 1;
    shot(f, 'Graze', 'the graze');
    shot(f, 'Hit', 'the hit');
    toucher(f, 'Heavy');
    expect(strike(f).map((e) => e.attack)).toEqual(['the hit']);
  });

  it('a Heavy in its tell, a Heavy that is spent and a Heavy that does not touch him are not of the tick', () => {
    const f = bed();
    shot(f, 'Graze', 'the graze');
    shot(f, 'Hit', 'the hit');
    shot(f, 'Heavy', 'in its tell', { phase: 'tell' });
    shot(f, 'Heavy', 'spent', { phase: 'spent' });
    hazard(f, { kind: 'circle', x: f.state.rider.pos.x + HURT + HURT + HURT, y: f.state.rider.pos.y, r: HURT }, 'Heavy', { attack: 'far' });
    expect(strike(f).map((e) => e.attack)).toEqual(['the hit']);
  });

  it('a Heavy pool whose clock of `again` has not run is not eligible: the Hit lands', () => {
    const f = bed();
    const pool = shot(f, 'Heavy', 'the pool', { once: false, again: { every: SAFETY + SAFETY } });
    expect(strike(f).map((e) => e.attack)).toEqual(['the pool']);
    f.state.clock.tick += SAFETY;
    shot(f, 'Graze', 'the graze');
    shot(f, 'Hit', 'the hit');
    expect(strike(f).map((e) => e.attack)).toEqual(['the hit']);
    expect(pool.phase).toBe('live');
  });

  it('two shots of one cast on one tick, the Graze laid first: the Heavy lands, the Graze is spent with it and never reaches his timers', () => {
    const f = bed();
    const graze = shot(f, 'Graze', 'the graze', { group: 1 });
    const heavy = shot(f, 'Heavy', 'the heavy', { group: 1 });
    expect(strike(f).map((e) => e.attack)).toEqual(['the heavy']);
    expect([graze.phase, heavy.phase]).toEqual(['spent', 'spent']);
    // What his timers met of every kind: the one that landed, and no second that was turned away.
    const kinds = (f.state.rider.own as unknown as { kinds: Record<string, { met: number; turned: number; landed: number }> }).kinds;
    const sum = (of: 'met' | 'turned' | 'landed'): number => Object.values(kinds).reduce((n, k) => n + k[of], 0);
    expect([sum('met'), sum('turned'), sum('landed')]).toEqual([f.state.stats.hitsTaken, 0, f.state.stats.hitsTaken]);
    expect(f.state.stats.hitsTaken).toBe([heavy].length);
  });

  // TURNED on Dec 10, 2026 by the lead's ruling of 11:02 AM MT (row O2720): "a hit that the shield turns into
  // 0 is a landed hit of 0 and starts safety_after_hit_s and contact_damage_interval_s, rider-wide, as the
  // hit it stopped would have". Till then this test held the reading of revision 1, "no timer": the Hit
  // after the blocked Heavy landed on the same tick. The clauses of the ruling: ./block-spends.test.ts.
  it('a Heavy the shield blocks takes nothing and starts the safety, as the hit it stopped would have: the Hit after it in the order is turned by it, and the shield is not asked of it', () => {
    let charges = 1;
    const asked: string[] = [];
    const weapons: Modules['weapons'] = {
      ...stubModules().weapons,
      block(_state, _ctx, hit) {
        asked.push(hit.attack);
        if (charges === 0) return false;
        charges -= 1;
        return true;
      },
    };
    const f = bed({ weapons });
    shot(f, 'Graze', 'the graze');
    shot(f, 'Hit', 'the hit');
    shot(f, 'Heavy', 'the heavy');
    const tick = f.state.clock.tick;
    expect(strike(f).map((e) => e.attack)).toEqual([]);
    // The shield was asked of the Heavy, the highest, and of nothing after it: the charge went on the highest.
    expect(asked).toEqual(['the heavy']);
    expect(f.state.rider.safetyUntil).toBe(tick + SAFETY);
    expect(f.state.stats.hitsTaken).toBe(0);
  });
});

describe('never stack', () => {
  it('one hit a tick and none in the safety; after it the highest of what still touches him, one by one', () => {
    const f = bed();
    shot(f, 'Graze', 'the graze');
    const heavy = toucher(f, 'Heavy');
    shot(f, 'Hit', 'the hit');
    shot(f, 'Heavy', 'the heavy');
    shot(f, 'Crushing', 'the crushing');
    const order: string[] = [];
    const from = f.state.clock.tick;
    for (let t = 0; t <= CLASSES.length * SAFETY; t++) {
      f.state.clock.tick = from + t;
      const landed = strike(f);
      expect(landed.length).toBeLessThanOrEqual(1);
      // A hit lands on the first tick past a safety, and on no tick within one.
      expect(landed.length, `tick ${t}`).toBe(t % SAFETY === 0 ? 1 : 0);
      for (const e of landed) {
        order.push(e.attack);
        // A shot is spent by its hit; the body would touch on, so it leaves when its touch has landed.
        if (e.from === heavy.id) heavy.gone = true;
      }
    }
    // By class, the Heavy shot before the Heavy body.
    expect(order).toEqual(['the crushing', 'the heavy', 'contact', 'the hit', 'the graze']);
  });
});
