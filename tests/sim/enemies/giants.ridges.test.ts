// Sand Ridges on the two giants of LA4 that carry them (the team of Land 4, in the lords builder's file by his
// loan of Dec 9, 2026, 3:25 PM MT: "your failing test first; no expect of my ridge tests moved; the cap, the
// site and the way out stay the frame's; a giant raises a ridge only where its regular's card does").
// game-plan/ENEMIES-bosses.md l.612, LR74: "a giant has no signature. It is a regular made large, so in lands
// 2 to 8 it also carries its land's rule wherever its regular carries it ... These giants carry it: ... Giant
// Jackal Raider and Giant Sandstone Golem (Sand Ridges) ... The others carry none."
// game-plan/boss-cards/LA4-scorched-wastes.md l.233 (the Giant Cut-in) and l.254 (the Giant Shield Shove):
// "carries LA4 **Sand Ridges** per LR74, raising a 0.70 s warned, 2.00 s solid crosswise sand crest at the
// strike endpoint as in `game-plan/ENEMIES-behaviours.md`".
// game-plan/ENEMIES-behaviours.md l.561: "Anchor at the actual stopped feet for a rush or the Cone tip for the
// shove. Centre the near face on that bearing, one source body radius plus 0.05 L forward of the stopped feet,
// or 0.10 L forward of the Cone tip".
// THE CLAUSES HELD, a test each:
//   1. the two giants carry the rule (l.612);
//   2. the land's other giant carries none ("The others carry none");
//   3. after a completed Giant Cut-in the bracket is told for the giant's body, its near face the giant's own
//      body radius and the card's step ahead of the stopped feet (l.233; l.561);
//   4. after a completed Giant Shield Shove its near face is the card's step ahead of the cone's tip (l.254;
//      l.561).
// THE BED (the way of formation.giant.test.ts): the real enemies' module with the watch of the solids to be
// (ridges-bed.ts), a giant made as the boss makes it (the contract's addEnemy, owner 'boss', form 'giant', an
// empty bag), and the end of its inherited attack said as the module's door says it to the list of rules
// (rules.ts, rulesEnded; EnemiesModule.landRuleEnded). The loop's own clause, on the real fight, is
// tests/lands/la4/giants-ridges.test.ts. Every number is read from the data.
import { describe, expect, it, vi } from 'vitest';
import { addEnemy } from '../../../src/sim/contract/index';
import type { Enemy, Hazard, Vec } from '../../../src/sim/contract/index';
import { bodyId } from '../../../src/sim/enemies/bodies';
import { hostOf } from '../../../src/sim/enemies/index';
import { RIDGE, RIDGE_RULE, carriesRidges, ridgeMeasures } from '../../../src/sim/enemies/ridges';
import { rulesEnded } from '../../../src/sim/enemies/rules';
import { makeBed } from './ridges-bed';
import type { Bed } from './driver';

/**
 * The limit of one test of this file on the machine's own clock, named (the lead's rule (1) of Dec 4, 2026: at
 * least 60,000 for a test that reads the data's tables). Of the test alone: no rule of the game reads it.
 */
const FILE_LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

const LAND = 'LA4';
/** The giants the plan names as carriers of Sand Ridges (ENEMIES-bosses.md l.612), by their shown names. */
const RAIDER = 'Giant Jackal Raider';
const GOLEM = 'Giant Sandstone Golem';
/** The land's third giant, of which l.612 says "The others carry none". */
const SKITTERER = 'Giant Sand Skitterer';
/** The inherited cards, by the data's names of them. */
const CUT = 'Giant Cut-in, inherited giant Pack Flanker move';
const SHOVE = 'Giant Shield Shove, inherited giant Heavy Shieldbearer move';
const HOOK = 'Giant Hook, inherited giant Swarmer move';
const RIGHT: Vec = { x: 1, y: 0 };
const NONE = 0;
const HALF = 2;
/** How near two lengths must be to be the same: a share of the sum's rounding, no size of the game. */
const DIGITS = 9;
const m = ridgeMeasures();

/** A giant as the boss makes it (src/sim/boss/index.ts, the body of a fight), far from the rider so that nothing of the bed touches it. */
function giant(bed: Bed, name: string, role: Enemy['role']): Enemy {
  const rider = bed.state.rider.pos;
  const pos = { x: rider.x - bed.state.view.w * HALF * HALF, y: rider.y };
  const hp = bed.state.view.w;
  return addEnemy(bed.state, {
    body: bodyId(bed.data, LAND, name), role, hpClass: 'Boss', form: 'giant', owner: 'boss', pos, prev: { ...pos }, vel: { x: 0, y: 0 },
    radius: bed.data.number('enemy_giant_body_radius_L'), hurtRadius: bed.data.number('enemy_giant_hurt_radius_L'), hp, maxHp: hp,
    spawnTick: bed.state.clock.tick, onScreenTick: bed.state.clock.tick, targetable: true, contact: false, contactClass: 'Hit',
    slowMult: 1, stunUntil: 0, carriesGold: false, gone: false, status: {}, ai: {},
  });
}

/** A place in the view, clear of the rider: a ridge laid across x from it stands whole on open floor. */
const spot = (bed: Bed): Vec => ({ x: bed.state.rider.pos.x + m.across * HALF, y: bed.state.rider.pos.y });

/** The end of a giant's inherited attack, said as the module's door says it: the ridge it laid, or none. */
function end(bed: Bed, e: Enemy, card: string, at: Vec): Hazard | undefined {
  const before = new Set(bed.state.hazards.map((h) => h.id));
  rulesEnded(bed.state, bed.ctx, hostOf(bed.state, bed.ctx), e, { at, dir: RIGHT, card, blocked: false });
  return bed.state.hazards.find((h) => !before.has(h.id) && h.own['hand'] === RIDGE);
}

/** The middle of a ridge's capsule on x. */
function midX(h: Hazard): number {
  if (h.shape.kind !== 'capsule') throw new Error('A ridge is a capsule');
  return (h.shape.x0 + h.shape.x1) / HALF;
}

describe('Sand Ridges on the giants of LA4 (ENEMIES-bosses.md l.612, LR74; boss-cards/LA4-scorched-wastes.md l.233, l.254)', () => {
  it('the Giant Jackal Raider and the Giant Sandstone Golem carry the rule (l.612)', () => {
    const bed = makeBed();
    expect(carriesRidges(bed.ctx, giant(bed, RAIDER, 'Pack Flanker')), RAIDER).toBe(true);
    expect(carriesRidges(bed.ctx, giant(bed, GOLEM, 'Heavy Shieldbearer')), GOLEM).toBe(true);
  });

  it('the land\'s other giant, the Giant Sand Skitterer, carries none: the end of its inherited attack tells no ridge (l.612, "The others carry none")', () => {
    const bed = makeBed();
    const e = giant(bed, SKITTERER, 'Swarmer');
    expect(carriesRidges(bed.ctx, e)).toBe(false);
    expect(end(bed, e, HOOK, spot(bed))).toBeUndefined();
  });

  it('after a completed Giant Cut-in a bracket is told for the giant\'s body, its near face the giant\'s body radius and the card\'s step ahead of the stopped feet (l.233; l.561)', () => {
    const bed = makeBed();
    const e = giant(bed, RAIDER, 'Pack Flanker');
    const at = spot(bed);
    const h = end(bed, e, CUT, at);
    expect(h, 'a ridge is told').toBeDefined();
    expect({ owner: h!.ownerId, rule: h!.attack, phase: h!.phase, effect: h!.effect }).toEqual({ owner: e.id, rule: RIDGE_RULE, phase: 'tell', effect: 'solid' });
    expect(h!.liveAt - bed.state.clock.tick).toBe(bed.ctx.ticks(m.tell));
    expect(h!.endAt - h!.liveAt).toBe(bed.ctx.ticks(m.solid));
    expect(midX(h!) - m.thick / HALF).toBeCloseTo(at.x + e.radius + m.pastFeet, DIGITS);
    expect(e.radius).toBeGreaterThan(NONE);
  });

  it('after a completed Giant Shield Shove the near face stands the card\'s step ahead of the cone\'s tip, the body\'s radius not in it (l.254; l.561)', () => {
    const bed = makeBed();
    const e = giant(bed, GOLEM, 'Heavy Shieldbearer');
    const at = spot(bed);
    const h = end(bed, e, SHOVE, at);
    expect(h, 'a ridge is told').toBeDefined();
    expect(h!.ownerId).toBe(e.id);
    expect(midX(h!) - m.thick / HALF).toBeCloseTo(at.x + m.pastTip, DIGITS);
  });
});
