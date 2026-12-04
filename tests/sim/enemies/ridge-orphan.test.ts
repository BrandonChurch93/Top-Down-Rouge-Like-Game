// Sand Ridges 5 (O771): a ridge that is spent is lowered in the module's clean-up of that tick, whoever spent
// it (LandRule.spent, src/sim/enemies/frame.ts; ridges.ts `spent`). A land rule's hazard that another hand
// spends AFTER enemies.move of a tick (a boss's step) leaves state.hazards in enemies.cleanUp of the same
// tick, so the rule's own tick never saw it spent and the barrier that stood for it stayed to its `until`
// with no hazard (MEASURED red on agent/lords 535c3317, before LandRule.spent: one barrier of the enemies'
// stood on). game-plan/ENEMIES-behaviours.md l.565: "At solid expiry collision drops immediately".
import { describe, expect, it, vi } from 'vitest';
import { makeFixture, stubModules } from '../../../src/sim/contract/index';
import type { Barrier, Hazard, LevelId, State, Vec } from '../../../src/sim/contract/index';
import { barriersStep, lowerBarrier, raiseBarrier } from '../../../src/sim/field/barriers';
import { bodyId, enemies, hostOf } from '../../../src/sim/enemies/index';
import { RIDGE, RIDGE_CARRIERS, ridgeMeasures, ridges } from '../../../src/sim/enemies/ridges';

/**
 * The limit of one test of this file on the machine's own clock, named (the lead's rule of Dec 4, 2026, 1:22 AM
 * MT; O1000). Of the test alone: no rule of the game reads it.
 */
const FILE_LIMIT_MS = 240_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

const LAND = 'LA4';
const m = ridgeMeasures();
const ridgesIn = (state: State): Hazard[] => state.hazards.filter((h) => h.own['hand'] === RIDGE);
const crests = (state: State): Barrier[] => (state.field.barriers ?? []).filter((b) => b.owner === 'enemies');

/** A live ridge with its crest raised, on the real enemies' module and the field's own barriers. */
function live() {
  const stubs = stubModules();
  const f = makeFixture({
    modules: { enemies, field: { ...stubs.field, raise: raiseBarrier, lower: (s, _c, id) => lowerBarrier(s, id), cleanUp: (s, c) => barriersStep(s, c) } },
    start: { level: `${LAND}.1` as LevelId },
  });
  /** One tick in the loop's order; `between` is another module's step after the enemies' (boss.move). */
  const tick = (before?: () => void, between?: () => void): void => {
    f.state.clock.tick += 1;
    before?.();
    enemies.move(f.state, f.ctx);
    between?.();
    enemies.cleanUp(f.state, f.ctx);
    f.modules.field.cleanUp(f.state, f.ctx);
  };
  tick();
  const far: Vec = { x: f.state.rider.pos.x - f.state.view.w * 4, y: f.state.rider.pos.y };
  const e = enemies.spawn(f.state, f.ctx, { body: bodyId(f.data, LAND, RIDGE_CARRIERS[0]!), form: 'regular', pos: far, hpMult: 1, hp: null, slot: -1 });
  ridges.ended!(f.state, f.ctx, hostOf(f.state, f.ctx), e, { at: { x: f.state.rider.pos.x + m.across * 2, y: f.state.rider.pos.y }, dir: { x: 1, y: 0 }, card: 'Cut-in, Pack Flanker', blocked: false });
  const h = ridgesIn(f.state)[0]!;
  expect(h).toBeDefined();
  while (crests(f.state).length === 0 && f.state.clock.tick < h.endAt) tick();
  expect([h.phase, crests(f.state).length]).toEqual(['live', 1]);
  expect(h.endAt - f.state.clock.tick).toBeGreaterThan(2);
  return { f, h, tick };
}

describe('a Sand Ridge that another hand spends before its time', () => {
  it('spent before the enemies\' step of a tick: the rule lowers its crest on that tick', () => {
    const { f, h, tick } = live();
    tick(() => { h.phase = 'spent'; });
    expect([ridgesIn(f.state), crests(f.state)]).toEqual([[], []]);
  });

  it('spent before the enemies\' step: its crest is off the ground when that step ends, before any later step of the tick', () => {
    const { f, h, tick } = live();
    let after: number | undefined;
    tick(() => { h.phase = 'spent'; }, () => { after = crests(f.state).length; });
    expect(after).toBe(0);
  });

  it('spent after the enemies\' step of a tick (another module\'s step): its crest is lowered with it', () => {
    const { f, h, tick } = live();
    tick(undefined, () => { h.phase = 'spent'; });
    // On that very tick: the clean-up names the spent ridge to its rule before it leaves the list.
    expect([ridgesIn(f.state), crests(f.state)]).toEqual([[], []]);
    tick();
    expect([ridgesIn(f.state), crests(f.state)]).toEqual([[], []]);
  });

  it('a ridge that ends at its own time is lowered by the field alone: the rule lowers nothing at its `endAt`', () => {
    const { f, h, tick } = live();
    const lowered: number[] = [];
    const lower = f.modules.field.lower!;
    f.modules.field.lower = (s, c, id) => { lowered.push(id); return lower(s, c, id); };
    while (ridgesIn(f.state).length > 0) tick();
    expect(f.state.clock.tick).toBeGreaterThanOrEqual(h.endAt);
    expect([lowered, crests(f.state)]).toEqual([[], []]);
  });

  it('a rest of a site, a claim and a hazard under another hand that are spent lower nothing', () => {
    const { f, h, tick } = live();
    const lowered: number[] = [];
    const lower = f.modules.field.lower!;
    f.modules.field.lower = (s, c, id) => { lowered.push(id); return lower(s, c, id); };
    const solid = h.own['solid'] as number;
    // A rest and a claim of the rule's that name the crest by mistake, and a hazard of the rule's under
    // another hand: none of them is a ridge, each is passed by on its own word.
    const rest = { ...h, id: h.id + 1000, phase: 'spent' as const, own: { ...h.own, rest: true, solid } };
    const claim = { ...h, id: h.id + 1001, phase: 'spent' as const, own: { ...h.own, claim: true, solid } };
    const other = { ...h, id: h.id + 1002, phase: 'spent' as const, own: { ...h.own, hand: 'other', solid } };
    f.state.hazards.push(rest, claim, other);
    tick();
    expect(lowered).toEqual([]);
    expect([h.phase, crests(f.state).length]).toEqual(['live', 1]);
  });
});
