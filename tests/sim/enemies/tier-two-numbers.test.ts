// THE TWO NUMBERS OF THE TOUGHER TIER THAT NO RULE READ (the lead's ruling of Dec 7, 2026, 9:37 AM MT, "ONE
// RECORDING FOR BOTH": "you build part (ii) into your own sha ..., red first, so the tougher Swarmer and
// Flanker differ from the plain ones in more than the picture when the tier lands").
//  - game-plan/ENEMIES-behaviours.md l.88, the Hook's Changes: "Tougher tier Fodder to Light, with a 1.85 s
//    recovery-to-next-tell cooldown, geometry unchanged". The data: the card "Hook, Swarmer", the measure
//    `tougher_cooldown_s` (the pipeline builder's a3434cc0).
//  - l.137, the Cut-in's Changes: "Tougher tier Light to Medium, lead time 0.52 s with the same cap". The
//    data: the prose number `flanker_tougher_tier_lead_time_s`, beside `flanker_lead_time_s` (l.125).
// The health class of the two lines ("Fodder to Light", "Light to Medium") is held in ./tier-health.test.ts
// (the lead's ruling of Dec 10, 2026, en36). The tier is a word of the body (./tier-body.test.ts), no number
// of the level.
// No number of the game is typed: every time and length is the data's by its name.
import { describe, expect, it } from 'vitest';
import { proseNumber, settingNumber } from '../../../src/data/index';
import type { Enemy, Vec } from '../../../src/sim/contract/index';
import { markTougher, num } from '../../../src/sim/enemies/reads';
import { VIEW_OF_ONE, attacking, bodiesOf, cardOf, first, makeBed, nearOf } from './driver';
import type { Bed } from './driver';

/** The time limit of a test of this file, in milliseconds: a made bed and a few seconds of steps; no number of the game. */
const LIMIT_MS = 240_000;

const HOOK = 'Hook, Swarmer';
const HALF = 1 / 2;

const probe = makeBed(undefined, VIEW_OF_ONE);
const swarmer = bodiesOf(probe).find((b) => b.name.endsWith('(Swarmer)') && b.form === 'regular')!;
const flanker = bodiesOf(probe).find((b) => b.name.endsWith('(Pack Flanker)') && b.form === 'regular')!;
const TIER = probe.data.number('tier2_from_level');

/** A bed at the view of 1 by name (the test is not about the view), its level the tier's first. */
function bedOnTier(): Bed {
  const bed = makeBed(undefined, VIEW_OF_ONE);
  bed.state.meta.level = { ...bed.state.meta.level, level: TIER };
  return bed;
}

describe('the tougher Swarmer\'s Hook (ENEMIES-behaviours.md l.88): the shorter cooldown from the recovery to the next tell', () => {
  /** One Hook of a Swarmer beside the rider: the ticks from its recovery's end to the end of the card's cooldown. */
  function cooldownOf(tough: boolean): number {
    const bed = bedOnTier();
    const rider = bed.state.rider.pos;
    const e = bed.put(swarmer.body, 'regular', { x: rider.x + nearOf(cardOf('Hook')), y: rider.y });
    if (tough) markTougher(e);
    // It stands where it is put: the Hook's When holds from its first free tick.
    e.slowMult = 0;
    const limit = bed.ctx.ticks(settingNumber('despawn_far_delay_s'));
    for (let i = 0; i < limit && !attacking(e); i++) bed.step();
    expect(attacking(e), 'a Hook began').toBe(true);
    for (let i = 0; i < limit && attacking(e); i++) bed.step();
    expect(attacking(e), 'the Hook ended').toBe(false);
    // The card's cooldown as the module laid it on the tick the recovery ended (its bag: the tick each card's cooldown ends).
    return Math.max(...(e.ai['cds'] as number[])) - bed.state.clock.tick;
  }

  it('the data: the card names the tougher cooldown, shorter than its own', { timeout: LIMIT_MS }, () => {
    expect(num(HOOK, 'tougher_cooldown_s')).toBeGreaterThan(0);
    expect(num(HOOK, 'tougher_cooldown_s')).toBeLessThan(num(HOOK, 'cooldown_s'));
    expect(probe.ctx.ticks(num(HOOK, 'tougher_cooldown_s'))).toBeLessThan(probe.ctx.ticks(num(HOOK, 'cooldown_s')));
  });

  it('a plain Swarmer on a level of the tier waits the card\'s own cooldown', { timeout: LIMIT_MS }, () => {
    expect(cooldownOf(false)).toBe(probe.ctx.ticks(num(HOOK, 'cooldown_s')));
  });

  it('a tougher Swarmer waits the tougher tier\'s cooldown', { timeout: LIMIT_MS }, () => {
    expect(cooldownOf(true)).toBe(probe.ctx.ticks(num(HOOK, 'tougher_cooldown_s')));
  });

  it('"geometry unchanged": the tell, the strike and the recovery of a tougher Swarmer\'s Hook last what a plain one\'s do', { timeout: LIMIT_MS }, () => {
    const spans = (tough: boolean): number => {
      const bed = bedOnTier();
      const rider = bed.state.rider.pos;
      const e = bed.put(swarmer.body, 'regular', { x: rider.x + nearOf(cardOf('Hook')), y: rider.y });
      if (tough) markTougher(e);
      e.slowMult = 0;
      const limit = bed.ctx.ticks(settingNumber('despawn_far_delay_s'));
      for (let i = 0; i < limit && !attacking(e); i++) bed.step();
      const from = bed.state.clock.tick;
      for (let i = 0; i < limit && attacking(e); i++) bed.step();
      return bed.state.clock.tick - from;
    };
    const card = cardOf('Hook');
    const whole = probe.ctx.ticks(first(card, 'Tell', 's')) + probe.ctx.ticks(first(card, 'Strike', 's')) + probe.ctx.ticks(first(card, 'Recovery', 's'));
    expect([spans(false), spans(true)]).toEqual([whole, whole]);
  });
});

describe('the tougher Pack Flanker\'s lead (ENEMIES-behaviours.md l.137): "lead time 0.52 s with the same cap"', () => {
  const PLAIN_S = proseNumber('flanker_lead_time_s');
  const TOUGH_S = proseNumber('flanker_tougher_tier_lead_time_s');
  const CAP = proseNumber('flanker_lead_cap_L');
  const unit = (a: Vec): Vec => {
    const len = Math.sqrt(a.x * a.x + a.y * a.y);
    return { x: a.x / len, y: a.y / len };
  };

  /** A Flanker behind a rider who rides to +x at `speed`: where it heads one tick after it is put, and its side. */
  function heading(tough: boolean, speed: number): { bed: Bed; e: Enemy; from: Vec; dir: Vec } {
    const bed = bedOnTier();
    bed.state.rider.vel = { x: speed, y: 0 };
    const near = proseNumber('flank_near_L');
    const e = bed.put(flanker.body, 'regular', { x: bed.state.rider.pos.x - near - near, y: bed.state.rider.pos.y });
    if (tough) markTougher(e);
    const from = { ...e.pos };
    bed.step();
    return { bed, e, from, dir: unit({ x: e.pos.x - from.x, y: e.pos.y - from.y }) };
  }
  /** True when `dir` points from `from` at the body's side of the point a lead ahead of the rider. */
  function towardLead(r: { bed: Bed; e: Enemy; from: Vec; dir: Vec }, lead: number): boolean {
    const rider = r.bed.state.rider.pos;
    const side = r.e.ai['side'] as number;
    const to = { x: rider.x + lead, y: rider.y + side * proseNumber('flanker_side_offset_L') };
    const u = unit({ x: to.x - r.from.x, y: to.y - r.from.y });
    return Math.abs(u.x * r.dir.y - u.y * r.dir.x) < Number.EPSILON * r.bed.state.view.w && u.x * r.dir.x + u.y * r.dir.y > 0;
  }
  // A rider slow enough that neither lead meets the cap: half the cap in the tougher tier's lead time.
  const SLOW = (CAP * HALF) / TOUGH_S;
  // A rider at the knight's riding speed.
  const RIDE = settingNumber('knight_ride_speed_L_s');

  it('the data: the tougher lead time is the longer, and the slow rider\'s leads are both under the cap and not equal', { timeout: LIMIT_MS }, () => {
    expect(TOUGH_S).toBeGreaterThan(PLAIN_S);
    expect(SLOW * TOUGH_S).toBeLessThan(CAP);
    expect(SLOW * PLAIN_S).toBeLessThan(SLOW * TOUGH_S);
  });

  it('a plain Flanker on a level of the tier heads for its side of the point the plain lead time gives', { timeout: LIMIT_MS }, () => {
    const r = heading(false, SLOW);
    expect(towardLead(r, SLOW * PLAIN_S)).toBe(true);
    expect(towardLead(r, SLOW * TOUGH_S)).toBe(false);
  });

  it('a tougher Flanker heads for its side of the point the tougher lead time gives', { timeout: LIMIT_MS }, () => {
    const r = heading(true, SLOW);
    expect(towardLead(r, SLOW * TOUGH_S)).toBe(true);
    expect(towardLead(r, SLOW * PLAIN_S)).toBe(false);
  });

  it('"with the same cap": where the tougher lead passes the cap the tougher Flanker heads for its side of the capped point', { timeout: LIMIT_MS }, () => {
    // The rider's speed at which the tougher lead is past the cap: the faster of the knight's and the cap's own.
    const fast = Math.max(RIDE, (CAP + CAP) / TOUGH_S);
    const r = heading(true, fast);
    expect(fast * TOUGH_S).toBeGreaterThan(CAP);
    expect(towardLead(r, CAP)).toBe(true);
    expect(towardLead(r, fast * TOUGH_S)).toBe(false);
    // What the knight's own riding speed gives, said so that it is seen (no expect hangs on it).
    console.log(`tier-two-numbers: at the knight's riding speed of ${RIDE} L/s the plain lead is ${Math.min(RIDE * PLAIN_S, CAP)} L and the tougher ${Math.min(RIDE * TOUGH_S, CAP)} L (cap ${CAP} L); the two differ below ${CAP / PLAIN_S} L/s`);
  });
});
