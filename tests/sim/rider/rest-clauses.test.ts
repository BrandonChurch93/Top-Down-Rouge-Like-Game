// The rider, the rest: what the sweep of Dec 10, 2026 (the parts of src/sim/rider/index.ts and stand.ts no
// sweep had ridden) found held by no test. One clause, one test; each was seen red on its own change.
//  - game-plan/ENEMIES-bosses.md l.84 (the ring's wall): "Riding into it stops the horse against it ...; the
//    rider slides along it". What the wall takes is his speed INTO it. Found: with his speed away from the
//    wall taken off as well, every test was green: no test had him put on the wall while he rode inward.
//  - game-plan/GAME-PLAN-exact-rules.md l.121 (H2): "Checkpoint ... immediately after a ... revive prompt or
//    choice". Found: with no checkpoint asked at the choice, by Fall or by Rise again, every test was green:
//    the loop's tests of the two checkpoints ride a stand-in rider, and none read what the real one asks.
//  - game-plan/ENEMIES-bosses.md l.128: "One case gives no shove: the Herald of LA7 while its stilts are
//    planted wide". The leave is given by the word that they are wide and by nothing less. Found: with a
//    record of the stilts that holds no word read as wide, every test was green.
//  - the settling after a Clear (GAME-PLAN-exact-rules.md F4; the lead's word of Dec 4, 2026, 12:23 AM MT,
//    as tests/sim/rider/prev-at-rest.test.ts carries it: "a body that does not move has prev equal to pos").
//    Found: with his place before laid across alone and left as it stood up and down, every test was
//    green: the settling's tests ride to the right only.
// No number of the game is typed: every length is a setting's or a sum of settings.
import { describe, expect, it, vi } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { STEER_GRID, makeFixture, stubModules, ticksOf } from '../../../src/sim/contract/index';
import type { BossFight, CheckpointWhy, Fixture, InputEvent, RunStart } from '../../../src/sim/contract/index';
import { rider } from '../../../src/sim/rider/index';
import { SOLID_INSIDE, onWideStilts } from '../../../src/sim/rider/stand';
import { body, hazard } from './helpers';
import { TEST_LIMIT_MS } from './ride-limit';

vi.setConfig({ testTimeout: TEST_LIMIT_MS });

const TWO = 1 + 1;
const RING_R = settingNumber('boss_arena_radius_L');
/** The farthest his centre may be from the ring's centre. */
const MOST = RING_R - settingNumber('rider_body_radius_L');

/** A rider at full speed toward -x, with nothing near him. */
function riding(): Fixture {
  const f = makeFixture({ modules: { rider } });
  rider.steer(f.state, f.ctx, { type: 'steer', x: -STEER_GRID, y: 0, tick: 0 });
  for (let i = 0; i < ticksOf(settingNumber('rider_accel_s')); i++) tick(f);
  return f;
}
function tick(f: Fixture): void {
  f.state.clock.tick += 1;
  rider.move(f.state, f.ctx);
}

describe('the ring\'s wall takes his speed into it and no other (ENEMIES-bosses.md l.84)', () => {
  it('a ring that locks with him outside it while he rides at its middle: he is put on the wall, and his speed is the one of a ride with no ring', () => {
    const ringed = riding();
    const free = riding();
    const { x, y } = ringed.state.rider.pos;
    // The ring's middle lies dead ahead of him, twice its radius off: he is outside it and rides inward.
    const fight: BossFight = {
      fight: 0, last: false, card: 'test-card', enemyId: -1, stage: 'fight', warningUntil: ringed.state.clock.tick,
      ring: { x: x - RING_R * TWO, y, r: RING_R, locked: true }, open: false, openUntil: 0, own: {},
    };
    ringed.state.boss = fight;
    tick(ringed);
    tick(free);
    expect(ringed.state.rider.pos.x).toBeCloseTo(fight.ring!.x + MOST);
    expect(ringed.state.rider.pos.y).toBeCloseTo(y);
    expect(free.state.rider.vel.x).toBeLessThan(0);
    expect(ringed.state.rider.vel).toEqual(free.state.rider.vel);
  });
});

describe('the revive prompt and its choice each ask a checkpoint (GAME-PLAN-exact-rules.md l.121, H2)', () => {
  const OWNED: Partial<RunStart> = { purchases: { extraReroll: false, chestRedraw: false, revive: true } };
  /** A knight who owns the Revive, struck dead in step 10 and asked at the death moment: the prompt stands. */
  function fallen(): Fixture {
    const f = makeFixture({ modules: { rider, field: { ...stubModules().field, endRun: () => {} } }, start: OWNED });
    f.state.clock.tick += 1;
    hazard(f, { kind: 'circle', x: f.state.rider.pos.x, y: f.state.rider.pos.y, r: 0 }, 'Heavy', { own: { raw: f.state.rider.maxHp } });
    rider.takeHits(f.state, f.ctx);
    rider.death(f.state, f.ctx);
    expect(f.state.run.overlay?.kind).toBe('revive');
    return f;
  }
  const answer = (f: Fixture, rise: boolean): InputEvent => ({ type: 'prompt', prompt: 'revive', rise, tick: (f.state.run.overlay as { inputFrom: number }).inputFrom });
  const PROMPT: CheckpointWhy = 'revivePrompt';
  const CHOICE: CheckpointWhy = 'reviveChoice';

  it('the prompt asks `revivePrompt`, once', () => {
    expect(fallen().ctx.asks).toEqual([PROMPT]);
  });

  it('Fall asks `reviveChoice`, once, after the prompt\'s', () => {
    const f = fallen();
    rider.overlayInput(f.state, f.ctx, answer(f, false));
    expect(f.state.run.overlay).toBeNull();
    expect(f.ctx.asks).toEqual([PROMPT, CHOICE]);
  });

  it('Rise again asks `reviveChoice`, once, after the prompt\'s', () => {
    const f = fallen();
    rider.overlayInput(f.state, f.ctx, answer(f, true));
    expect(f.state.run.overlay).toBeNull();
    expect(f.ctx.asks).toEqual([PROMPT, CHOICE]);
  });

  it('an answer inside the guard asks none', () => {
    const f = fallen();
    const early = answer(f, true);
    rider.overlayInput(f.state, f.ctx, { ...early, tick: early.tick - 1 });
    expect(f.state.run.overlay?.kind).toBe('revive');
    expect(f.ctx.asks).toEqual([PROMPT]);
  });
});

describe('the Herald is ridden under by the word that its stilts are wide, and by nothing less (ENEMIES-bosses.md l.128)', () => {
  /** The key of the boss module's state of the stilts (src/sim/boss/warlord-la7.ts): a name. */
  const STILTS = 'warlord.la7';
  /** The fight's own body, with the fight's record of the stilts as given. */
  function herald(stilts: BossFight['own'][string] | undefined): boolean {
    const f = makeFixture({ modules: { rider } });
    const e = body(f, f.state.rider.pos.x, f.state.rider.pos.y, { owner: 'boss', form: 'boss' });
    f.state.boss = {
      fight: 0, last: false, card: 'test-card', enemyId: e.id, stage: 'fight', warningUntil: f.state.clock.tick,
      ring: null, open: false, openUntil: 0, own: stilts === undefined ? {} : { [STILTS]: stilts },
    };
    return onWideStilts(f.state, e);
  }

  it('the word `wide` true is the leave; `wide` false is none', () => {
    expect(herald({ wide: true })).toBe(SOLID_INSIDE);
    expect(herald({ wide: false })).toBe(false);
  });

  it('a record of the stilts with no word of `wide`, no record, and a record that is no table give no leave: its body stays solid', () => {
    expect(herald({})).toBe(false);
    expect(herald(undefined)).toBe(false);
    expect(herald(null)).toBe(false);
    expect(herald([true])).toBe(false);
  });
});

describe('in the settling his place before is his place, across and up and down (exact-rules F4; prev-at-rest.test.ts)', () => {
  it('a ride at a slant, then settleCamera as the loop calls it: prev is laid on pos whole, and his place stands', () => {
    const f = makeFixture({ modules: { rider } });
    const slant = Math.round(STEER_GRID * Math.SQRT1_2);
    rider.steer(f.state, f.ctx, { type: 'steer', x: slant, y: slant, tick: 0 });
    for (let i = 0; i < ticksOf(settingNumber('rider_accel_s')); i++) tick(f);
    const r = f.state.rider;
    // The last stride was a stride across and a stride up or down.
    expect(Math.abs(r.pos.x - r.prev.x)).toBeGreaterThan(0);
    expect(Math.abs(r.pos.y - r.prev.y)).toBeGreaterThan(0);
    const at = { ...r.pos };
    f.state.run.phase = 'settling';
    f.state.clock.tick += 1;
    rider.settleCamera!(f.state, f.ctx);
    expect(r.pos).toEqual(at);
    expect(r.prev).toEqual(at);
  });
});
