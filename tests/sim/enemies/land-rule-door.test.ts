// THE DOOR OF R89 IN THE ENEMIES' MODULE (the lead's ruling of Dec 4, 2026, 4:50 AM MT: "the land's rule at a
// giant's inherited attack goes through a SEAM OF THE CONTRACT ..., the enemies' side fills it ..., the boss
// agent calls it"; src/sim/contract/modules.ts, EnemiesModule.landRuleAim, landRuleStart, landRuleCarry and
// landRuleEnded: "the enemies' side fills them, each rule answering for the bodies that carry it (a body
// that carries none is answered as if no rule stood)"; game-plan/ENEMIES-behaviours.md l.159).
// This file holds the door alone: that the real module answers the four words, that each hands the boss's
// body on to the list of the land's rules (rules.ts) with what the boss gave it and gives the list's answer
// back, and that a body no rule answers for is answered as if no rule stood. What a rule does at a giant is
// held by the rule's own tests (the land rules' agent's glamour.giant.test.ts and formation.giant.test.ts).
// The list of rules is ridden through a watch on its four readers: each still runs as it is.
//
// THE FIFTH WORD (the keeper's row O2391; src/sim/contract/modules.ts, EnemiesModule.landRuleCalled: "The
// helpers a giant calls, told to the land's rule at their birth ... Of the family of the four calls of R89
// above, and for the same reason: the giant is the boss's body, the rules live with the enemies. Said by
// the boss once a call ... `body` is the giant, `born` the helpers of that call in the order born";
// game-plan/boss-cards/LA8-dawnreach-terrace.md l.219, l.220). Held here in the form of the four: the real
// module answers it, hands the body and those born on to the list once, as given, and a call no rule
// answers for leaves the state as it was. The door is lent by the enemies' builder by name (his mail of
// Dec 10, 2026, 4:56 AM MT); what the rule of LA8 makes of the helpers is held by the rule's own test
// (tests/sim/enemies/formation.giant-call.test.ts).
import { afterEach, describe, expect, it, vi } from 'vitest';
import { LAND_RULE_STARTS, addEnemy, hashState } from '../../../src/sim/contract/index';
import type { Enemy, LaidShape, LandRuleEnd, Vec } from '../../../src/sim/contract/index';
import { rulesAim, rulesCalled, rulesEnded, rulesStart, rulesStep } from '../../../src/sim/enemies/rules';
import { bodiesOf, makeBed } from './driver';
import type { Bed } from './driver';

vi.mock('../../../src/sim/enemies/rules', async (original) => {
  const real = await original<typeof import('../../../src/sim/enemies/rules')>();
  return { ...real, rulesAim: vi.fn(real.rulesAim), rulesStart: vi.fn(real.rulesStart), rulesStep: vi.fn(real.rulesStep), rulesEnded: vi.fn(real.rulesEnded), rulesCalled: vi.fn(real.rulesCalled) };
});

afterEach(() => {
  for (const watch of [rulesAim, rulesStart, rulesStep, rulesEnded, rulesCalled]) vi.mocked(watch).mockClear();
});

/** A heading as a boss's kit names its inherited card (the plan's own, ENEMIES-behaviours.md l.150). */
const CARD = 'Giant Cut-in, inherited giant Pack Flanker move';

/** A giant as the boss makes it (the contract's addEnemy, owner 'boss', form 'giant'), of the first Ride's first body. */
function giant(bed: Bed): Enemy {
  const rider = bed.state.rider.pos;
  const pos = { x: rider.x + bed.state.view.w, y: rider.y };
  const hp = bed.data.number('enemy_giant_body_radius_L') + bed.state.view.w;
  const of = bodiesOf(bed)[0]!;
  return addEnemy(bed.state, {
    body: of.body, role: 'Pack Flanker', hpClass: 'Boss', form: 'giant', owner: 'boss', pos, prev: { ...pos }, vel: { x: 0, y: 0 },
    radius: bed.data.number('enemy_giant_body_radius_L'), hurtRadius: bed.data.number('enemy_giant_hurt_radius_L'), hp, maxHp: hp,
    spawnTick: bed.state.clock.tick, onScreenTick: bed.state.clock.tick, targetable: true, contact: false, contactClass: 'Hit',
    slowMult: 1, stunUntil: 0, carriesGold: false, gone: false, status: {}, ai: {},
  });
}

/** The plain bearing of the giant to the rider: along x, by the place `giant` gives. */
const PLAIN: Vec = { x: -1, y: 0 };

/** The lane a card would lay from where the body stands, and a count of the askings. */
function lane(bed: Bed, e: Enemy): { ready: () => readonly LaidShape[] | null; laid: LaidShape[]; asked: () => number } {
  const from = bed.state.clock.tick + bed.ctx.ticks(bed.data.number('boss_warning_s'));
  const laid: LaidShape[] = [{ shape: { kind: 'circle', x: e.pos.x, y: e.pos.y, r: e.radius }, from, to: from + 1 }];
  let asked = 0;
  return { ready: () => { asked += 1; return laid; }, laid, asked: () => asked };
}

const endOf = (e: Enemy): LandRuleEnd => ({ at: { ...e.pos }, dir: PLAIN, card: CARD, blocked: false });

describe('R89: the enemies\' module answers the seam\'s four words', () => {
  it('each of the four is a call of the real module', () => {
    const mod = makeBed().ctx.modules.enemies;
    expect(typeof mod.landRuleAim).toBe('function');
    expect(typeof mod.landRuleStart).toBe('function');
    expect(typeof mod.landRuleCarry).toBe('function');
    expect(typeof mod.landRuleEnded).toBe('function');
  });

  it('a body no rule answers for is answered as if no rule stood: its plain aim, no start, no carry, and nothing is written', () => {
    const bed = makeBed();
    const e = giant(bed);
    const mod = bed.ctx.modules.enemies;
    const before = hashState(bed.state);
    const l = lane(bed, e);
    expect(mod.landRuleAim!(bed.state, bed.ctx, e, CARD, PLAIN)).toBe(PLAIN);
    expect(mod.landRuleStart!(bed.state, bed.ctx, e, l.ready)).toBe(LAND_RULE_STARTS[0]);
    expect(mod.landRuleCarry!(bed.state, bed.ctx, e)).toBe(false);
    expect(mod.landRuleEnded!(bed.state, bed.ctx, e, endOf(e))).toBeUndefined();
    expect(hashState(bed.state)).toBe(before);
    expect(bed.ctx.takeEvents()).toEqual([]);
  });
});

describe('R89: each word hands the boss\'s body on to the list of the land\'s rules', () => {
  it('the aim: the list is asked once with the body, the card and the plain bearing, and its answer is the door\'s (a bearing, or null)', () => {
    const bed = makeBed();
    const e = giant(bed);
    const mod = bed.ctx.modules.enemies;
    const turned: Vec = { x: 0, y: 1 };
    vi.mocked(rulesAim).mockReturnValueOnce(turned);
    expect(mod.landRuleAim!(bed.state, bed.ctx, e, CARD, PLAIN)).toBe(turned);
    vi.mocked(rulesAim).mockReturnValueOnce(null);
    expect(mod.landRuleAim!(bed.state, bed.ctx, e, CARD, PLAIN)).toBeNull();
    const calls = vi.mocked(rulesAim).mock.calls;
    expect(calls.length).toBe(2);
    for (const call of calls) {
      expect(call[0]).toBe(bed.state);
      expect(call[1]).toBe(bed.ctx);
      expect(call[3]).toBe(e);
      expect(call[4]).toBe(CARD);
      expect(call[5]).toBe(PLAIN);
    }
  });

  it('the start: the list is asked with the body and the boss\'s own `ready`; no rule began is \'none\', a rule that took the tick with no step is \'wait\'', () => {
    const bed = makeBed();
    const e = giant(bed);
    const mod = bed.ctx.modules.enemies;
    const l = lane(bed, e);
    expect(mod.landRuleStart!(bed.state, bed.ctx, e, l.ready)).toBe('none');
    vi.mocked(rulesStart).mockImplementationOnce((_s, _c, _h, _e, ready) => ready() !== null);
    expect(mod.landRuleStart!(bed.state, bed.ctx, e, l.ready)).toBe('wait');
    // The rule read the card's own shapes through the door: the boss's `ready`, asked once.
    expect(l.asked()).toBe(1);
    const calls = vi.mocked(rulesStart).mock.calls;
    expect(calls.length).toBe(2);
    for (const call of calls) {
      expect(call[0]).toBe(bed.state);
      expect(call[1]).toBe(bed.ctx);
      expect(call[3]).toBe(e);
    }
  });

  it('the carry: the list\'s step is asked with the body, and its answer is the door\'s', () => {
    const bed = makeBed();
    const e = giant(bed);
    const mod = bed.ctx.modules.enemies;
    vi.mocked(rulesStep).mockReturnValueOnce(true);
    expect(mod.landRuleCarry!(bed.state, bed.ctx, e)).toBe(true);
    expect(mod.landRuleCarry!(bed.state, bed.ctx, e)).toBe(false);
    const calls = vi.mocked(rulesStep).mock.calls;
    expect(calls.length).toBe(2);
    for (const call of calls) expect(call[3]).toBe(e);
  });

  it('the end: the list is told once of the body\'s ended attack, with the end as the boss said it', () => {
    const bed = makeBed();
    const e = giant(bed);
    const mod = bed.ctx.modules.enemies;
    const end = endOf(e);
    mod.landRuleEnded!(bed.state, bed.ctx, e, end);
    const calls = vi.mocked(rulesEnded).mock.calls;
    expect(calls.length).toBe(1);
    expect(calls[0]![3]).toBe(e);
    expect(calls[0]![4]).toBe(end);
  });
});

/**
 * The time limit of each test of the fifth word, in the machine's milliseconds (the lead's rule of Dec 4,
 * 2026, 1:22 AM MT: "at least 60,000 for one that reads a pack ...; none stands on vitest's own 5,000").
 * PICK (no line of the plan): the least the rule names. A limit of the clock only: no rule of the game
 * reads it.
 */
const CALLED_LIMIT_MS = 60_000;

/** The helpers of one call, as the boss bears them: the real module's own `spawn`, of the first Ride's first body, beside the giant. */
function helpersOf(bed: Bed, e: Enemy): Enemy[] {
  const of = bodiesOf(bed)[0]!;
  const sides = [-1, 1];
  return sides.map((side) => bed.ctx.modules.enemies.spawn(bed.state, bed.ctx, {
    body: of.body, form: 'helper', pos: { x: e.pos.x, y: e.pos.y + side * (e.radius + bed.state.view.h) }, hpMult: 1, hp: null, slot: -1,
  }));
}

describe('O2391: the enemies\' module answers the seam\'s fifth word, the helpers a giant calls', () => {
  it('it is a call of the real module', () => {
    expect(typeof makeBed().ctx.modules.enemies.landRuleCalled).toBe('function');
  }, CALLED_LIMIT_MS);

  it('the list is told once of the call, with the giant and those born as the boss gave them, in their order', () => {
    const bed = makeBed();
    const e = giant(bed);
    const born = helpersOf(bed, e);
    expect(bed.ctx.modules.enemies.landRuleCalled!(bed.state, bed.ctx, e, born)).toBeUndefined();
    const calls = vi.mocked(rulesCalled).mock.calls;
    expect(calls.length).toBe(1);
    expect(calls[0]![0]).toBe(bed.state);
    expect(calls[0]![1]).toBe(bed.ctx);
    expect(calls[0]![3]).toBe(e);
    expect(calls[0]![4]).toBe(born);
    expect(born.map((b) => b.id)).toEqual([...born].sort((a, b) => a.id - b.id).map((b) => b.id));
  }, CALLED_LIMIT_MS);

  it('a call no rule answers for leaves the state as it was: no word in a bag, no body moved, nothing said', () => {
    const bed = makeBed();
    const e = giant(bed);
    const born = helpersOf(bed, e);
    bed.ctx.takeEvents();
    const before = hashState(bed.state);
    bed.ctx.modules.enemies.landRuleCalled!(bed.state, bed.ctx, e, born);
    expect(hashState(bed.state)).toBe(before);
    expect(bed.ctx.takeEvents()).toEqual([]);
  }, CALLED_LIMIT_MS);
});
