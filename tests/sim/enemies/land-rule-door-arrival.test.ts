// THE SIXTH WORD OF THE DOOR OF R89 IN THE ENEMIES' MODULE (the keeper's row O3141; the lead's ruling of
// Dec 13, 2026, on that row: the boss card "stands as written and is OWED"; src/sim/contract/modules.ts,
// EnemiesModule.landRuleArrival: "The land's rule at a giant's arrival ... Asked by the boss once a tick for
// a giant it owns, first on the tick of its birth, the body in state.enemies already, and on each tick after
// while the answer before was true. TRUE: the land's rule holds the body in its entrance on this tick ...
// The FIRST FALSE ends it for that body for good ... A body that carries no rule is answered false";
// game-plan/boss-cards/LA8-dawnreach-terrace.md l.220).
// Held here in the form of the five of tests/sim/enemies/land-rule-door.test.ts: the real module answers the
// word, hands the boss's body on to the list of the land's rules (rules.ts) once and gives the list's answer
// back, and a body no rule answers for is answered false with the state as it was. The door's three places
// are lent by the enemies' builder by name (his mail of Dec 13, 2026, 8:56 AM MT); what the rule of LA8
// makes of its giant is held by the rule's own test (tests/sim/enemies/formation.giant.test.ts).
// The list of rules is ridden through a watch on its reader: it still runs as it is.
import { afterEach, describe, expect, it, vi } from 'vitest';
import { addEnemy, hashState } from '../../../src/sim/contract/index';
import type { Enemy } from '../../../src/sim/contract/index';
import { rulesArrival } from '../../../src/sim/enemies/rules';
import { bodiesOf, makeBed } from './driver';
import type { Bed } from './driver';

vi.mock('../../../src/sim/enemies/rules', async (original) => {
  const real = await original<typeof import('../../../src/sim/enemies/rules')>();
  return { ...real, rulesArrival: vi.fn(real.rulesArrival) };
});

afterEach(() => {
  vi.mocked(rulesArrival).mockReset();
});

/** The limit of a test of this file, in ms: a bed of the real module is made in each. */
const ARRIVAL_LIMIT_MS = 60_000;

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

describe('O3141: the enemies\' module answers the seam\'s sixth word, a giant\'s arrival', () => {
  it('it is a call of the real module', () => {
    expect(typeof makeBed().ctx.modules.enemies.landRuleArrival).toBe('function');
  }, ARRIVAL_LIMIT_MS);

  it('the list is asked once with the giant as the boss gave it, and its answer is the door\'s: true where a rule holds the body, false where none does', () => {
    const bed = makeBed();
    const e = giant(bed);
    vi.mocked(rulesArrival).mockReturnValueOnce(true).mockReturnValueOnce(false);
    expect(bed.ctx.modules.enemies.landRuleArrival!(bed.state, bed.ctx, e)).toBe(true);
    expect(bed.ctx.modules.enemies.landRuleArrival!(bed.state, bed.ctx, e)).toBe(false);
    const calls = vi.mocked(rulesArrival).mock.calls;
    expect(calls.length).toBe(1 + 1);
    for (const call of calls) {
      expect(call[0]).toBe(bed.state);
      expect(call[1]).toBe(bed.ctx);
      expect(call[3]).toBe(e);
    }
  }, ARRIVAL_LIMIT_MS);

  it('a body no rule answers for is answered false and the state is as it was: no note in its bag, no body moved, nothing said', () => {
    const bed = makeBed();
    const e = giant(bed);
    bed.ctx.takeEvents();
    const before = hashState(bed.state);
    // No answer is laid on the watch in this test (afterEach took the last test's away): the list itself answers,
    // and its answer is a false, not the nothing a watch without its reader would give.
    expect(bed.ctx.modules.enemies.landRuleArrival!(bed.state, bed.ctx, e)).toBe(false);
    expect(vi.mocked(rulesArrival).mock.results.map((r) => r.type)).toEqual(['return']);
    expect(hashState(bed.state)).toBe(before);
    expect(e.ai).toEqual({});
    expect(bed.ctx.takeEvents()).toEqual([]);
  }, ARRIVAL_LIMIT_MS);
});
