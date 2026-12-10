// The swept cone's mark (T52): what Vane's two swept fans print for the picture.
//
// The plan: V1 "Tell: Cone, 1.25 s. A bright edge sweeps through the fill in the blade's direction"
// (game-plan/ENEMIES-lords.md l.64); V5 "Tell: Cone ... A pale stripe sweeps in the opposite direction to V1"
// (l.108). The contract's names (src/sim/contract/types.ts, DANGER_MARK_KINDS; agent/contract-t52 5d0528bb): the
// maker writes Hazard.mark = { kind: sweepWordOf(turn), shape: the WHOLE fan as laid at the lock, from: the
// tell's first tick }, does not move mark.shape in the strike, and the part that hurts on a live tick stays
// Hazard.shape.
//
// W2 Crooked Axe (the Warden's hooked fan, the same maker) prints the same mark (the lead's ruling of Dec 6,
// 2026, 12:56 PM MT: "W2 prints its whole hooked fan under the word sweep by its turn, one flag on the card in
// warden.ts, red first"; l.31 "Every card marks its exact reachable danger"; l.32 "Cone marks V1/V5/W2/F1";
// l.153 "Warn the outer 1.05 L to 2.5 L of a 100-degree sweep, with the unfilled pocket under the haft. A wedge
// moves left to right through the edge"; the ruling of 10:16 AM MT: the told footprint stays the mark to the
// last live tick). Its fan has a near edge: the pocket inside it is no part of the mark.
//
// No number of the game is typed here: the measures are the plan's own lines (plan-lords.ts).
import { describe, expect, it, vi } from 'vitest';
import { sweepStrays, sweepTurnOf, sweepWordOf } from '../../../../src/sim/contract/index';
import type { Hazard, Shape } from '../../../../src/sim/contract/index';
import { NEAR, at, enter, hazards, inside, lordFixture, own, radians, rideRound, tick, toPhase, until, untilStep } from './helpers';
import type { LordFixture } from './helpers';
import { toTell } from './lord-suite';
import { take } from './plan-lords';

/** The limit of one test of this file on the machine's own clock, named. Of the test alone. */
const FILE_LIMIT_MS = 240_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

const V1 = 'V1. Gate Sweep, Castellan Vane';
const V5 = 'V5. Banner Reversal, Castellan Vane';
const W2 = 'W2. Crooked Axe, The Horned Warden';
const SOUTH = Math.PI / 2;
/** The Warden's land (the second lord of the map). */
const WARDEN_LAND = 2;

type Fan = Shape & { kind: 'sector' };

const [v1Within] = take(V1, 'When', '^Rider within NUM L');
const [, v1Angle, v1Reach] = take(V1, 'Strike', '^NUM s, Heavy\\. The blade crosses a NUM-degree fan out to NUM L');
const [v5Within] = take(V5, 'When', '^Rider within NUM L');
const [, v5Angle, v5Reach] = take(V5, 'Strike', '^NUM s, Heavy\\. The hook sweeps back across a NUM-degree fan out to NUM L');
const [w2Within] = take(W2, 'When', '^Within NUM L');
const [w2Near, w2Reach, w2Angle] = take(W2, 'Tell', 'Warn the outer NUM L to NUM L of a NUM-degree sweep');

/** Vane at the first tick of V1's tell, the rider inside its reach to the south. */
function atV1(): { f: LordFixture; h: Hazard } {
  const f = lordFixture();
  enter(f);
  rideRound(f, v1Within! - NEAR, SOUTH);
  untilStep(f, 'tell', 'V1');
  return { f, h: hazards(f)[0]! };
}

/** Vane at the first tick of V5's tell (Phase III, its first slot). */
function atV5(): { f: LordFixture; h: Hazard } {
  const f = lordFixture();
  enter(f);
  toPhase(f, 3);
  until(f, () => { rideRound(f, v5Within! - NEAR, SOUTH); return own(f).step === 'tell'; }, 'the tell of V5');
  expect(own(f)).toMatchObject({ card: 'V5', fallback: false });
  return { f, h: hazards(f)[0]! };
}

/** The Horned Warden at the first tick of W2's tell, the rider inside its range to the south. */
function atW2(): { f: LordFixture; h: Hazard } {
  const f = lordFixture({ land: WARDEN_LAND });
  enter(f);
  toTell(f, 'W2', () => rideRound(f, w2Within! - NEAR, SOUTH));
  expect(hazards(f)).toHaveLength(1);
  return { f, h: hazards(f)[0]! };
}

/** Run to the first tick of the strike of the card under way; gives the ticks the strike lasts. */
function toStrike(f: LordFixture): number {
  until(f, () => own(f).step === 'strike', 'the strike');
  return own(f).until - own(f).from;
}

describe('the swept cone prints its word, its whole fan and the tick of its tell', () => {
  it('V1: the word of a blade that crosses WITH the growing angle', () => {
    const { h } = atV1();
    expect(h.mark?.kind).toBe(sweepWordOf(1));
  });

  it('V5: the word of a blade that crosses AGAINST it, "the opposite direction to V1"', () => {
    const { h } = atV5();
    expect(h.mark?.kind).toBe(sweepWordOf(-1));
  });

  it('V1: the mark\'s shape is the WHOLE fan as laid at the lock, by the plan\'s angle and reach, and no shape shared with the hazard\'s own', () => {
    const { f, h } = atV1();
    const aim = own(f).aim;
    const fan = h.mark?.shape as Fan | undefined;
    expect(fan).toEqual(h.shape);
    expect(fan).not.toBe(h.shape);
    expect(fan!.kind).toBe('sector');
    expect(fan!.dir).toBeCloseTo(aim);
    expect(fan!.halfAngle).toBeCloseTo(radians(v1Angle!) / 2);
    expect(fan!.rOuter).toBe(v1Reach);
  });

  it('V5: the same of its wider fan', () => {
    const { f, h } = atV5();
    const fan = h.mark?.shape as Fan | undefined;
    expect(fan).toEqual(h.shape);
    expect(fan).not.toBe(h.shape);
    expect(fan!.dir).toBeCloseTo(own(f).aim);
    expect(fan!.halfAngle).toBeCloseTo(radians(v5Angle!) / 2);
    expect(fan!.rOuter).toBe(v5Reach);
  });

  it('the mark is from the tell\'s first tick: V1 and V5', () => {
    for (const { f, h } of [atV1(), atV5()]) {
      expect([own(f).card, h.mark?.from]).toEqual([own(f).card, own(f).from]);
      expect(own(f).from).toBe(f.state.clock.tick);
    }
  });
});

describe('through the strike the mark stands and the part that hurts moves', () => {
  it('V1 and V5: mark.shape and mark.from are on every live tick what they were at the lock, while Hazard.shape is rewritten', () => {
    for (const { f, h } of [atV1(), atV5()]) {
      const card = own(f).card;
      const whole = { ...(h.mark?.shape as Fan) };
      const from = h.mark?.from;
      const of = toStrike(f);
      let moved = 0;
      for (let t = 0; t < of; t++) {
        const live = hazards(f)[0]!;
        expect([card, t, live.phase]).toEqual([card, t, 'live']);
        expect([card, t, live.mark?.shape]).toEqual([card, t, whole]);
        expect([card, t, live.mark?.from]).toEqual([card, t, from]);
        if ((live.shape as Fan).halfAngle < whole.halfAngle - NEAR) moved += 1;
        if (t < of - 1) tick(f);
      }
      // Until its last tick the part that hurts is less than the whole fan.
      expect([card, moved]).toEqual([card, of - 1]);
    }
  });

  it('the word\'s turn is the blade\'s: on the first live tick the part that hurts lies at the side the word names, dir less the turn times halfAngle, and not yet at the other', () => {
    for (const { f, h } of [atV1(), atV5()]) {
      const card = own(f).card;
      const whole = h.mark?.shape as Fan | undefined;
      expect([card, whole?.kind]).toEqual([card, 'sector']);
      const turn = sweepTurnOf(h.mark!.kind);
      expect([card, Math.abs(turn)]).toEqual([card, 1]);
      toStrike(f);
      const live = hazards(f)[0]!;
      const foot = { x: whole!.x, y: whole!.y };
      const entered = at(foot, whole!.dir - turn * (whole!.halfAngle - NEAR), whole!.rOuter / 2);
      const ahead = at(foot, whole!.dir + turn * (whole!.halfAngle - NEAR), whole!.rOuter / 2);
      expect([card, inside(live.shape, entered), inside(live.shape, ahead)]).toEqual([card, true, false]);
    }
  });

  it('on the strike\'s last tick the part that hurts is the whole fan of the mark', () => {
    for (const { f, h } of [atV1(), atV5()]) {
      const card = own(f).card;
      const whole = h.mark?.shape as Fan | undefined;
      const of = toStrike(f);
      for (let t = 1; t < of; t++) tick(f);
      const last = hazards(f)[0]!.shape as Fan;
      expect([card, whole?.kind]).toEqual([card, 'sector']);
      expect(last.dir).toBeCloseTo(whole!.dir);
      expect(last.halfAngle).toBeCloseTo(whole!.halfAngle);
      expect([card, last.x, last.y, last.rOuter, last.rInner]).toEqual([card, whole!.x, whole!.y, whole!.rOuter, whole!.rInner]);
    }
  });
});

describe('the contract\'s own rule of a swept fan (sweepStrays) is asked of both fans on every tick', () => {
  it('V1 and V5 break none of it: from the tell\'s first tick to the strike\'s last', () => {
    for (const { f } of [atV1(), atV5()]) {
      const card = own(f).card;
      const faults: string[] = [];
      let asked = 0;
      const ask = (): void => {
        for (const h of hazards(f)) {
          asked += 1;
          for (const fault of sweepStrays(h)) faults.push(`${card} at the tick ${f.state.clock.tick}: ${fault}`);
        }
      };
      while (own(f).step === 'tell') { ask(); tick(f); }
      expect([card, own(f).step]).toEqual([card, 'strike']);
      const of = own(f).until - own(f).from;
      for (let t = 0; t < of; t++) { ask(); if (t < of - 1) tick(f); }
      expect(faults).toEqual([]);
      // One hazard a tick, through the tell and the strike: the rule was asked and not passed by.
      expect([card, asked]).toEqual([card, own(f).until - hazards(f)[0]!.mark!.from]);
    }
  });
});

describe('W2 Crooked Axe, the same maker\'s hooked fan, prints its whole fan under the word of its turn', () => {
  it('the word of a wedge that moves "left to right through the edge": WITH the growing angle', () => {
    const { h } = atW2();
    expect(h.mark?.kind).toBe(sweepWordOf(1));
  });

  it('the mark\'s shape is the WHOLE hooked fan as laid at the lock, by the plan\'s angle, near edge and reach, and no shape shared with the hazard\'s own', () => {
    const { f, h } = atW2();
    const fan = h.mark?.shape as Fan | undefined;
    expect(fan).toEqual(h.shape);
    expect(fan).not.toBe(h.shape);
    expect(fan!.kind).toBe('sector');
    expect(fan!.dir).toBeCloseTo(own(f).aim);
    expect(fan!.halfAngle).toBeCloseTo(radians(w2Angle!) / 2);
    expect([fan!.rInner, fan!.rOuter]).toEqual([w2Near, w2Reach]);
  });

  it('the pocket under the haft is no part of the mark: its near edge stands off the fan\'s point', () => {
    const { h } = atW2();
    const fan = h.mark?.shape as Fan | undefined;
    expect(fan?.rInner).toBeGreaterThan(0);
    const foot = { x: fan!.x, y: fan!.y };
    expect(inside(fan!, at(foot, fan!.dir, fan!.rInner / 2))).toBe(false);
  });

  it('the mark is from the tell\'s first tick', () => {
    const { f, h } = atW2();
    expect(h.mark?.from).toBe(own(f).from);
    expect(own(f).from).toBe(f.state.clock.tick);
  });

  it('through the tell and the strike mark.shape and mark.from are what they were at the lock, while Hazard.shape is rewritten: less than the whole fan until the last tick', () => {
    const { f, h } = atW2();
    const whole = h.mark === undefined ? undefined : { ...(h.mark.shape as Fan) };
    const from = h.mark?.from;
    expect(whole).toBeDefined();
    while (own(f).step === 'tell') {
      expect([f.state.clock.tick, hazards(f)[0]!.mark?.shape, hazards(f)[0]!.mark?.from]).toEqual([f.state.clock.tick, whole, from]);
      tick(f);
    }
    const of = toStrike(f);
    let moved = 0;
    for (let t = 0; t < of; t++) {
      const live = hazards(f)[0]!;
      expect([t, live.phase]).toEqual([t, 'live']);
      expect([t, live.mark?.shape]).toEqual([t, whole]);
      expect([t, live.mark?.from]).toEqual([t, from]);
      if ((live.shape as Fan).halfAngle < whole!.halfAngle - NEAR) moved += 1;
      if (t < of - 1) tick(f);
    }
    expect(moved).toBe(of - 1);
  });

  it('the contract\'s own rule of a swept fan (sweepStrays) is asked of it on every tick, from the tell\'s first to the strike\'s last, and it breaks none of it', () => {
    const { f } = atW2();
    const faults: string[] = [];
    let asked = 0;
    const ask = (): void => {
      for (const h of hazards(f)) {
        if (sweepTurnOf(h.mark?.kind ?? '') !== 0) asked += 1;
        for (const fault of sweepStrays(h)) faults.push(`W2 at the tick ${f.state.clock.tick}: ${fault}`);
      }
    };
    const first = f.state.clock.tick;
    while (own(f).step === 'tell') { ask(); tick(f); }
    expect(own(f).step).toBe('strike');
    const of = own(f).until - own(f).from;
    for (let t = 0; t < of; t++) { ask(); if (t < of - 1) tick(f); }
    expect(faults).toEqual([]);
    // One hazard a tick, through the tell and the strike: the rule was asked and not passed by.
    expect(asked).toBe(own(f).until - first);
  });
});
