// The rider and the field in the loop of the rules (src/sim/loop/), every other module a stub: a whole run
// ended by Clear, a death, the revive prompt and Pause, each equal on replay. No expected number is typed.
import { describe, expect, it, vi } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { STEER_GRID, addEnemy, checkReplay, createSim, firstRideStart, stubModules, ticksOf } from '../../../src/sim/index';
import type { Modules, RunStart, Sim } from '../../../src/sim/index';
import { field, receiptOf } from '../../../src/sim/field/index';
import { START_SAFE, classDamage, rider } from '../../../src/sim/rider/index';
import { RIDE_LIMIT_MS } from '../rider/ride-limit';

// A ride's time limit is the test's own and never the code's (tests/sim/rider/ride-limit.ts).
vi.setConfig({ testTimeout: RIDE_LIMIT_MS });

const SEED = 1;
/** The registry: the real rider and field; with `crowd`, a body of the enemies that stands on the rider's start. */
function modules(crowd = false): Modules {
  const stubs = stubModules();
  return {
    ...stubs, rider, field,
    enemies: !crowd ? stubs.enemies : {
      ...stubs.enemies,
      init(state) {
        addEnemy(state, {
          body: 'test-body', role: 'Swarmer', hpClass: 'Fodder', form: 'regular', owner: 'enemies',
          pos: { x: 0, y: 0 }, prev: { x: 0, y: 0 }, vel: { x: 0, y: 0 }, radius: 0, hurtRadius: 0, hp: 1, maxHp: 1,
          spawnTick: 0, onScreenTick: 0, targetable: true, contact: true, contactClass: 'Heavy', slowMult: 1, stunUntil: 0,
          carriesGold: false, gone: false, status: {}, ai: {},
        });
      },
      // The double's push (the contract's revision 1): a body within the radius goes the whole distance
      // straight away from the place, at once; one that stands on the place goes along +x.
      push(state, _ctx, from, radius, distance) {
        for (const e of state.enemies) {
          const dx = e.pos.x - from.x;
          const dy = e.pos.y - from.y;
          const d = Math.sqrt(dx * dx + dy * dy);
          if (d > radius) continue;
          e.pos.x += d > 0 ? (dx / d) * distance : distance;
          e.pos.y += d > 0 ? (dy / d) * distance : 0;
        }
      },
    },
  };
}
const start = (over: Partial<RunStart> = {}): RunStart => ({ ...firstRideStart(), ...over });
/** Step until the run is over or a prompt is open; never past the level's length and its fly-in twice over. */
function ride(sim: Sim, until: (sim: Sim) => boolean = () => false): void {
  const level = sim.ctx.data.level(sim.state.meta.start.level);
  const most = 2 * ticksOf(level.quarterMarksS.at(-1)! + settingNumber('victory_settle_s')) + ticksOf(settingNumber('knight_health'));
  for (let i = 0; i < most && sim.state.run.end === null && !until(sim); i++) sim.step();
}

describe('the rider and the field in the loop', () => {
  it('a whole run, riding in a circle of keys: ended by Clear, every quarter and both bonuses banked, equal on replay', () => {
    const sim = createSim(start(), SEED, 'computer', modules());
    const keys = [[1, 0], [0, 1], [-1, 0], [0, -1]] as const;
    const turn = ticksOf(settingNumber('breakable_every_s'));
    const level = sim.ctx.data.level(sim.state.meta.start.level);
    const most = 2 * ticksOf(level.quarterMarksS.at(-1)! + settingNumber('victory_settle_s'));
    for (let i = 0; i < most && sim.state.run.end === null; i++) {
      if (i % turn === 0) {
        const [x, y] = keys[(i / turn) % keys.length]!;
        sim.step([{ type: 'steer', x: x * STEER_GRID, y: y * STEER_GRID }]);
      } else sim.step();
    }
    expect(sim.state.run.end?.route).toBe('clear');
    expect(sim.state.run.phase).toBe('victory');
    const quarters = level.quarterMarksS.length;
    expect(sim.state.gold.quarters).toBe(quarters);
    const receipt = receiptOf(sim.state)!;
    expect(sim.state.gold.banked).toBe(
      Math.floor(sim.state.gold.collected) + quarters * settingNumber('quarter_bonus') + settingNumber('clear_bonus') + settingNumber('first_clear_bonus'),
    );
    expect(receipt.total).toBe(sim.state.gold.banked);
    expect(sim.state.rider.hp).toBe(sim.state.rider.maxHp);
    // The wave clock made its props: one standard prop each breakable_every_s, the food props besides.
    expect(sim.state.nextId.prop).toBeGreaterThanOrEqual(Math.floor(level.quarterMarksS.at(-1)! / settingNumber('breakable_every_s')) - 1);
    const check = checkReplay(sim.replay(), modules());
    expect(check.equal).toBe(true);
    expect(check.endEqual).toBe(true);
  });

  it('a body standing on the rider kills him by its touch, hit by hit on the two timers: Defeat, the floor banked, equal on replay', () => {
    const sim = createSim(start(), SEED, 'computer', modules(true));
    const raw = classDamage(sim.state, sim.ctx, 'Heavy');
    const hits = Math.ceil(sim.state.rider.maxHp / raw);
    const period = Math.max(ticksOf(settingNumber('safety_after_hit_s')), ticksOf(settingNumber('contact_damage_interval_s')));
    // Addendum 042 (kit/addenda/042-no-hurt-before-the-first-steer.md, rule 1): this knight never steers, so
    // the first touch lands on the step at which teach_ride_caption_s is out; with the switch off, on the
    // level's first step, as before the addendum. From that hit on the two timers are what they were.
    const first = START_SAFE ? ticksOf(settingNumber('teach_ride_caption_s')) : 1;
    ride(sim);
    expect(sim.state.run.end).toMatchObject({ route: 'death', tick: first + (hits - 1) * period });
    expect(sim.state.run.phase).toBe('defeat');
    expect(sim.state.stats.hitsTaken).toBe(hits);
    expect(sim.state.rider.hp).toBe(0);
    expect(sim.state.gold.banked).toBe(settingNumber('defeat_floor'));
    expect(checkReplay(sim.replay(), modules(true)).equal).toBe(true);
  });

  it('with the Revive owned: the prompt holds the world, Rise again rides on inside revive_safety_s, the next death is Defeat', () => {
    const sim = createSim(start({ purchases: { extraReroll: false, chestRedraw: false, revive: true } }), SEED, 'computer', modules(true));
    ride(sim, (s) => s.state.run.overlay !== null);
    expect(sim.state.run.overlay?.kind).toBe('revive');
    const died = sim.state.clock.tick;
    // The world stands under the prompt; an answer inside the guard chooses nothing.
    sim.step([{ type: 'prompt', prompt: 'revive', rise: true }]);
    expect(sim.state.run.overlay?.kind).toBe('revive');
    for (let i = 0; i < ticksOf(settingNumber('card_input_delay_s')); i++) sim.step();
    expect(sim.state.clock.tick).toBe(died);
    sim.step([{ type: 'prompt', prompt: 'revive', rise: true }]);
    expect(sim.state.run.overlay).toBeNull();
    expect(sim.state.rider.reviveLeft).toBe(settingNumber('revive_charges') - 1);
    expect(sim.state.rider.safetyUntil).toBe(died + ticksOf(settingNumber('revive_safety_s')));
    expect(sim.state.run.end).toBeNull();
    // The body was pushed out of touch by revive_push_distance_l, and nothing in this double brings it back.
    expect(sim.state.enemies[0]!.pos.x).toBe(settingNumber('revive_push_distance_l'));
    expect(checkReplay(sim.replay(), modules(true)).equal).toBe(true);
  });

  it('Pause gives no fresh safety (exact-rules J24)', () => {
    const sim = createSim(start(), SEED, 'computer', modules());
    sim.step();
    sim.step([{ type: 'pause' }]);
    const tick = sim.state.clock.tick;
    for (let i = 0; i < ticksOf(settingNumber('overlay_safety_s')); i++) sim.step();
    expect(sim.state.clock.tick).toBe(tick);
    sim.step([{ type: 'resume' }]);
    sim.step();
    expect(sim.state.clock.tick).toBeGreaterThan(tick);
    expect(sim.state.rider.safetyUntil).toBe(0);
  });
});
