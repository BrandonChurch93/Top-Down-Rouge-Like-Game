// ROW O3361 of the keeper's list (his lot 1649, its second row), its first half, ON THE STAGE: the line of the
// rise that row's ride (./rise-pool-ride.test.ts) holds on the real loop is held here hazard by hazard, with
// the rider's module alone and stubs about it, so that a word of a mark a later round lays is read at once.
//
// THE PLAN. game-plan/GAME-PLAN-exact-rules.md l.95 (G2): "Clear every enemy projectile in flight and all
// active tells or marks; existing pools keep their remaining lives and are harmless to the rider during
// `revive_safety_s`. Reinstate a surviving pool's edge marker before it can harm again."
// game-plan/ENEMIES-bosses.md l.196: "Lingering pools, clouds and caltrop patches stay but cannot hurt during
// the safety window." game-plan/ENEMIES-behaviours.md l.553: "Graze once on the first eligible overlap".
// The lead's word rf122 of Dec 12, 2026, 9:09 PM MT: "A live pool that grazes once and is taken off the
// field at a rise is A FAULT ... a live thing whose mark is lingering ground is kept; one still in its tell
// is cleared as now".
//
// WHAT TELLS A POOL FROM A SHOT: both are `once`. The contract's word of the footprint (types.ts at
// DANGER_MARK_KINDS, 'patch': "lingering ground, printed as a disc"; 'patch.cross': "a patch laid as a
// crossed X", a pointed word of the same family). The words are read here from the contract's own list
// (HAZARD_MARK_KINDS), and which of them are lingering ground is read from the word itself (the word 'patch'
// or a pointed word of it), not from the routine the rise asks (markFamilyOf), so that the test is no copy
// of the code.
//
// CLAUSES, one a test, each for each source of a rise (STORES.md l.184: "one routine that takes its source"):
//   (1) a live hazard that lands once, for every word of a mark the contract holds: it lies on through the
//       rise exactly where the word is lingering ground, and is cleared under every other word; the words
//       kept are 'patch' and 'patch.cross' by name, and no other;
//   (2) a live hazard that lands once and carries no mark (a shot in flight) is cleared;
//   (3) a hazard still in its tell is cleared, a pool that lands once and one that stays among them, under
//       each word of lingering ground;
//   (4) a pool that stays (`once` false) lies on, with a word of lingering ground and with no mark, as
//       before this row;
//   (5) a pool that lands once and lies on under him lands nothing while the safety of his rise stands and
//       is not spent by the hit turned away; on the first tick past the safety it lands its one hit and
//       hurts no more ("before it can harm again"; "Graze once").
//
// No expected number is typed: the safety is read from the rider's own state, the words from the contract.
import { describe, expect, it, vi } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { HAZARD_MARK_KINDS, makeFixture, stubModules } from '../../../src/sim/contract/index';
import type { Fixture, Hazard, HazardMarkKind, RiseSource, RunStart } from '../../../src/sim/contract/index';
import { rider } from '../../../src/sim/rider/index';
import { isSpent } from '../../../src/sim/rider/words';
import { hazard } from './helpers';
import { TEST_LIMIT_MS } from './ride-limit';

// The test's time limit is its own named number, never vitest's own (tests/sim/rider/ride-limit.ts).
vi.setConfig({ testTimeout: TEST_LIMIT_MS });

/** The count of nothing, and one more of a thing: no number of the game. */
const NONE = 0;
const ONE = 1;

/** The sources of a rise (STORES.md l.620), as ./rise.test.ts reads them. */
const SOURCES = ['revive', 'extraTry'] as const satisfies readonly RiseSource[];

const BOUGHT: Partial<RunStart> = { purchases: { extraReroll: false, chestRedraw: false, revive: true } };

/** The contract's word of lingering ground, and the point that parts a pointed word from its family. */
const GROUND = 'patch' satisfies HazardMarkKind;
const CROSS = 'patch.cross' satisfies HazardMarkKind;
const POINT = '.';
/** True for a word of lingering ground: the word itself or a pointed word of it, read from the word alone. */
const isGround = (kind: HazardMarkKind): boolean => kind === GROUND || kind.startsWith(`${GROUND}${POINT}`);
const GROUNDS = HAZARD_MARK_KINDS.filter(isGround);

/** A knight at zero health, with the rider's module and stubs about it; the prompt is not opened. */
function fallen(): Fixture {
  const f = makeFixture({ start: BOUGHT, modules: { ...stubModules(), rider } });
  f.state.clock.tick += ONE;
  hazard(f, { kind: 'circle', x: f.state.rider.pos.x, y: f.state.rider.pos.y, r: NONE }, 'Heavy', { own: { raw: f.state.rider.maxHp } });
  rider.takeHits(f.state, f.ctx);
  expect(f.state.rider.hp, 'the knight of the stage did not fall').toBe(NONE);
  f.ctx.takeEvents();
  return f;
}

/** A disc about his place, as wide as the push of his rise reaches: a size of the plan, not one of the test's. */
function disc(f: Fixture): { kind: 'circle'; x: number; y: number; r: number } {
  return { kind: 'circle', x: f.state.rider.pos.x, y: f.state.rider.pos.y, r: settingNumber('revive_push_radius_l') };
}

/** A hazard about him with the word of a mark, or with none. */
function laid(f: Fixture, kind: HazardMarkKind | null, over: Partial<Hazard> = {}): Hazard {
  const shape = disc(f);
  return hazard(f, shape, 'Graze', kind === null ? over : { mark: { kind, shape: { ...shape }, from: f.state.clock.tick }, ...over });
}

describe.each(SOURCES)('O3361 on the stage: what a rise by %s clears and what it keeps (GAME-PLAN-exact-rules.md l.95, G2)', (source) => {
  it('(1) a live hazard that lands once lies on through the rise exactly where its mark\'s word is lingering ground, for every word of the contract; the words kept are patch and patch.cross and no other', () => {
    const f = fallen();
    const each = HAZARD_MARK_KINDS.map((kind) => ({ kind, h: laid(f, kind) }));
    for (const { h } of each) expect([h.phase, h.once]).toEqual(['live', true]);
    rider.rise(f.state, f.ctx, source);
    const kept = each.filter(({ h }) => h.phase === 'live').map(({ kind }) => kind);
    const cleared = each.filter(({ h }) => h.phase === 'spent').map(({ kind }) => kind);
    expect(kept).toEqual(GROUNDS);
    expect(cleared).toEqual(HAZARD_MARK_KINDS.filter((kind) => !isGround(kind)));
    // By name, so that the list read from the contract cannot go empty or lose a word unseen.
    expect([...kept].sort()).toEqual([GROUND, CROSS].sort());
    expect(cleared.length).toBeGreaterThan(NONE);
  });

  it('(2) a live hazard that lands once and carries no mark, a shot in flight, is cleared', () => {
    const f = fallen();
    const shot = laid(f, null);
    expect(shot.mark).toBeUndefined();
    rider.rise(f.state, f.ctx, source);
    expect(shot.phase).toBe('spent');
  });

  it('(3) a hazard still in its tell is cleared: a pool that lands once and one that stays, under each word of lingering ground', () => {
    const f = fallen();
    const told = GROUNDS.flatMap((kind) => [true, false].map((once) => ({ kind, once, h: laid(f, kind, { phase: 'tell', once }) })));
    expect(told.length).toBeGreaterThan(NONE);
    rider.rise(f.state, f.ctx, source);
    expect(told.filter(({ h }) => h.phase !== 'spent').map(({ kind, once }) => `${kind}, once ${once}`)).toEqual([]);
  });

  it('(4) a pool that stays lies on, with each word of lingering ground and with no mark, as before this row', () => {
    const f = fallen();
    const staying = [...GROUNDS, null].map((kind) => ({ kind, h: laid(f, kind, { once: false }) }));
    rider.rise(f.state, f.ctx, source);
    expect(staying.filter(({ h }) => h.phase !== 'live').map(({ kind }) => String(kind))).toEqual([]);
  });

  it('(5) a pool that lands once and lies on under him lands nothing while the safety of his rise stands and is not spent by it; on the first tick past the safety it lands its one hit and hurts no more', () => {
    const f = fallen();
    const pool = laid(f, GROUND);
    rider.rise(f.state, f.ctx, source);
    const r = f.state.rider;
    const risen = r.hp;
    const until = r.safetyUntil;
    expect(risen).toBeGreaterThan(NONE);
    expect(until).toBeGreaterThan(f.state.clock.tick);
    // Every tick of the safety, its last among them: he stands in the pool and nothing lands.
    const hits = f.state.stats.hitsTaken;
    for (f.state.clock.tick += ONE; f.state.clock.tick < until; f.state.clock.tick += ONE) rider.takeHits(f.state, f.ctx);
    expect(f.state.clock.tick).toBe(until);
    expect([r.hp, f.state.stats.hitsTaken, pool.phase, isSpent(pool)]).toEqual([risen, hits, 'live', false]);
    // The first tick past it: its one hit lands, and it is spent.
    rider.takeHits(f.state, f.ctx);
    expect(r.hp).toBeLessThan(risen);
    expect(f.state.stats.hitsTaken).toBe(hits + ONE);
    expect(isSpent(pool)).toBe(true);
    // It harms no more: a tick past his own safety after the hit, in the same place, nothing lands.
    const after = r.hp;
    f.state.clock.tick = r.safetyUntil;
    rider.takeHits(f.state, f.ctx);
    expect([r.hp, f.state.stats.hitsTaken]).toEqual([after, hits + ONE]);
  });
});
