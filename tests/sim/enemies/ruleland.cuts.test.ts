// The giants' side of the land rules (src/sim/enemies/ruleland.ts; game-plan/ENEMIES-bosses.md l.612, the
// lead's ruling LR74: "a giant ... is a regular made large, so in lands 2 to 8 it also carries its land's
// rule wherever its regular carries it"): the lines a probe of cuts of Dec 11, 2026, 12:52 to 12:56 AM MT
// found held by no test of the 16 files of tests/ it ran every cut against (each cut laid in the working
// tree, the files run, the file put back; nothing of src committed; the heavier files that ride the rules
// were not run through, so a test of theirs may hold a line too). No test of tests/ asked this file's own
// words by name before: each rule's tests reach them through the rule. No fault of the module was found:
// the tests hold what is. These hold:
//  1. giantName: the shown name of a giant's row of the catalogue, and the empty name for an id the
//     catalogue does not hold, at the first asking and at each one after;
//  2. giantCard and giantInCard, the word `since`: a hazard of the boss's told before that tick is not
//     counted; one told on it is; one that carries no tick of its tell is; with no `since` every one is.
// No number of the game stands here: the ticks are the bed's clock, stepped one at a time.
import { describe, expect, it, vi } from 'vitest';
import { addEnemy, addHazard } from '../../../src/sim/contract/index';
import type { DataId, Enemy, Hazard, Vec } from '../../../src/sim/contract/index';
import { FORMATION_GIANTS } from '../../../src/sim/enemies/formation';
import { giantCard, giantInCard, giantName, isGiant } from '../../../src/sim/enemies/ruleland';
import { makeBed } from './driver';
import type { Bed } from './driver';

/**
 * The time limit of one test of this file, in the machine's milliseconds (the lead's rule of Dec 4, 2026,
 * 1:22 AM MT: "at least 240,000 for a test that rides the real loop ...; none stands on vitest's own
 * 5,000"). PICK (no line of the plan): the least the rule names, as tests/sim/enemies/formation.test.ts. A
 * limit of the clock only: no rule of the game reads it and no expect is moved.
 */
const FILE_LIMIT_MS = 240_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

const LAND = 'LA8';
const GIANT_RAM = 'Giant Ram, inherited giant Telegraphed Charger move';

/** The data id of a giant's body by its shown name, as the boss finds it (the catalogue's row). */
function giantId(bed: Bed, name: string): DataId {
  for (const group of Object.values(bed.data.tables.catalogue)) {
    for (const id of group.order) if (group.items[id]!['Land']?.raw === LAND && group.items[id]!['Shown name']?.raw === name) return id as DataId;
  }
  throw new Error(`no body "${name}" of ${LAND}`);
}

/** A giant as the boss makes it (src/sim/boss/index.ts, the body of a fight), of a body's id, at a place. */
function giant(bed: Bed, body: DataId, at: Vec): Enemy {
  const hp = bed.state.view.w;
  return addEnemy(bed.state, {
    body, role: 'Charger', hpClass: 'Boss', form: 'giant', owner: 'boss', pos: { ...at }, prev: { ...at }, vel: { x: 0, y: 0 },
    radius: bed.data.number('enemy_giant_body_radius_L'), hurtRadius: bed.data.number('enemy_giant_hurt_radius_L'), hp, maxHp: hp,
    spawnTick: bed.state.clock.tick, onScreenTick: bed.state.clock.tick, targetable: true, contact: false, contactClass: 'Hit',
    slowMult: 1, stunUntil: 0, carriesGold: false, gone: false, status: {}, ai: {},
  });
}

/** A hazard of the boss's for a body that hurts and stands: a card's tell as the boss lays it. `told`: the tick of its tell, or none. */
function tell(bed: Bed, e: Enemy, told?: number): Hazard {
  const never = Number.MAX_SAFE_INTEGER;
  return addHazard(bed.state, {
    ownerId: e.id, owner: 'boss', attack: 'Giant Ram', card: GIANT_RAM, class: 'Heavy', phase: 'tell',
    shape: { kind: 'circle', x: e.pos.x, y: e.pos.y, r: e.radius }, liveAt: never, endAt: never, once: true, raw: 0, own: {},
    ...(told === undefined ? {} : { tellAt: told }),
  });
}

describe('The giants of the land rules: the name the plan shows for a giant\'s body (ENEMIES-bosses.md l.612; ruleland.ts, giantName)', () => {
  it('a giant of the catalogue is named by its row, at the first asking and at the next', () => {
    const bed = makeBed();
    const e = giant(bed, giantId(bed, FORMATION_GIANTS.ram), bed.state.rider.pos);
    expect(isGiant(e)).toBe(true);
    expect(giantName(bed.ctx, e)).toBe(FORMATION_GIANTS.ram);
    expect(giantName(bed.ctx, e)).toBe(FORMATION_GIANTS.ram);
  });

  it('a body whose id the catalogue does not hold has the empty name, at the first asking and at the next ("The empty name for an id the catalogue does not hold")', () => {
    // ruleland.ts l.62: the name before the catalogue is read. With the line gone the answer was no name
    // at all, and a rule that asks `giantName(...) === FORMATION_GIANTS.ram` still answered the same.
    const bed = makeBed();
    const e = giant(bed, 'a row the catalogue does not hold' as DataId, bed.state.rider.pos);
    expect(giantName(bed.ctx, e)).toBe('');
    expect(giantName(bed.ctx, e)).toBe('');
    // And the kept answer of one id is no answer for another.
    const other = giant(bed, giantId(bed, FORMATION_GIANTS.ram), bed.state.rider.pos);
    expect(giantName(bed.ctx, other)).toBe(FORMATION_GIANTS.ram);
  });
});

describe('The giants of the land rules: a card under way since a tick (ENEMIES-bosses.md l.128; ruleland.ts, giantCard: "told no earlier than `since`")', () => {
  // ruleland.ts l.85, `(h.tellAt ?? since) >= since`: the tick of the hazard's own tell is the one that is
  // read. The rules' tests lay each hazard on the tick the rule gave its axis, or after it.
  it('a hazard told a tick before `since` is not counted; told on that tick, or after it, it is', () => {
    const bed = makeBed();
    const e = giant(bed, giantId(bed, FORMATION_GIANTS.ram), bed.state.rider.pos);
    bed.state.clock.tick += 1;
    const before = bed.state.clock.tick;
    const h = tell(bed, e, before);
    bed.state.clock.tick += 1;
    const since = bed.state.clock.tick;
    expect(before).toBeLessThan(since);
    expect(giantCard(h, e, since)).toBe(false);
    expect(giantInCard(bed.state, e, since)).toBe(false);
    // The same hazard is a card under way for one who asks from its own tick, or from none.
    expect(giantCard(h, e, before)).toBe(true);
    expect(giantInCard(bed.state, e, before)).toBe(true);
    expect(giantCard(h, e)).toBe(true);
    expect(giantInCard(bed.state, e)).toBe(true);
    // A second, told on `since` itself: counted.
    const on = tell(bed, e, since);
    expect(giantCard(on, e, since)).toBe(true);
    expect(giantInCard(bed.state, e, since)).toBe(true);
    // A third, told after it: counted.
    bed.state.clock.tick += 1;
    const after = tell(bed, e, bed.state.clock.tick);
    expect(giantCard(after, e, since)).toBe(true);
    // And the first is still none.
    expect(giantCard(h, e, since)).toBe(false);
  });

  it('a hazard that carries no tick of its tell is counted from any tick (the contract leaves `tellAt` free)', () => {
    const bed = makeBed();
    const e = giant(bed, giantId(bed, FORMATION_GIANTS.ram), bed.state.rider.pos);
    const h = tell(bed, e);
    expect(h.tellAt).toBeUndefined();
    bed.state.clock.tick += 1;
    expect(giantCard(h, e, bed.state.clock.tick)).toBe(true);
    expect(giantInCard(bed.state, e, bed.state.clock.tick)).toBe(true);
    expect(giantCard(h, e)).toBe(true);
  });

  it('a hazard for another body, and one spent, are none', () => {
    const bed = makeBed();
    const e = giant(bed, giantId(bed, FORMATION_GIANTS.ram), bed.state.rider.pos);
    const other = giant(bed, giantId(bed, FORMATION_GIANTS.ram), bed.state.rider.pos);
    const theirs = tell(bed, other, bed.state.clock.tick);
    expect(giantCard(theirs, e)).toBe(false);
    expect(giantInCard(bed.state, e)).toBe(false);
    expect(giantInCard(bed.state, other)).toBe(true);
    const mine = tell(bed, e, bed.state.clock.tick);
    expect(giantInCard(bed.state, e)).toBe(true);
    mine.phase = 'spent';
    expect(giantCard(mine, e)).toBe(false);
    expect(giantInCard(bed.state, e)).toBe(false);
  });
});
