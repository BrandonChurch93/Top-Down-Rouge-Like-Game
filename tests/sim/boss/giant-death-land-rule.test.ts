// A GIANT KILLED INSIDE THE TELL OF HIS LAND'S RULE LEAVES NONE OF ITS TOLD LANES ON THE FIELD FROM THE TICK OF
// HIS DEATH. A FAILING TEST ALONE (the keeper's ask of Dec 10, 2026, 12:47 PM MT, beside his row O2706; the
// enemies' builder's yes of 12:53 PM MT: "a new file, no file of src, none of my tests touched ... Where the
// lane is a hazard of owner enemies the cure is mine"). No file of src and no other test is touched.
//
// THE WITNESS (the giants' painter's mail of Dec 10, 2026, 1:00 PM MT, his eye on two clips of one ride of his
// own, LA5.2, rider all, seed 20261202, the window wide; the ride's file is committed nowhere): "A FAN OF THREE
// LANES from his feet shows, and stays to his death ... and on ... the three still lie under his sinking body".
// MEASURED by me on main 57b00891, that ride played from its file by the rules: the Giant Snow Stalker's Giant
// Cut-in ends on tick 20534 and the land's rule lays its cast under his id on that tick (three Bolt lines of
// owner 'enemies', src/sim/enemies/shards.ts, `cast`); he is killed on tick 20559, inside their tell; the three
// lines stay told, GO LIVE 20 ticks after his death and fly their whole flight. Over the 23 stored rides of
// replays/ and judged/ on main no boss and no giant dies with a hazard of his left: no stored ride holds it.
//
// THE PLAN: game-plan/ENEMIES-behaviours.md l.37 "Cancel an unlaunched strike when the enemy dies or a required
// warning is hidden; once released, projectiles already seen by the rider persist through shooter death";
// l.576, of Shatter Shards, "the extra projectiles survive its death once released". A cast in its tell is not
// released. game-plan/ENEMIES-bosses.md l.612 (LR74): the Giant Snow Stalker carries Shatter Shards; the boss's
// module spends "every mark and strike of the boss" on the tick he dies (src/sim/boss/index.ts, clearMade),
// and the land's rule, laid by the enemies' module under his id, is not among them.
//
// A PICK OF MINE (rule 24), to undo by striking this file: src/sim/enemies/shards.ts l.123 to l.127 holds its
// owner's pick that the rays stay from their first tick "whatever becomes of the body, for all three carriers
// alike", made for a regular. This test holds the GIANT alone, and the tell alone: a cast already in flight at
// his death is held by no line here (l.576 keeps it; l.517 drops a land's effect "on an arena boundary or stage
// end": the lead's to rule).
//
// Every number is read by its name from the data or from the fixture; no number of the game is typed.
import { describe, expect, it, vi } from 'vitest';
import { makeFixture, stubModules } from '../../../src/sim/contract/index';
import type { Enemy, EnemyHit, Fixture, Hazard, LevelId, SimEvent, State } from '../../../src/sim/contract/index';
import { lords } from '../../../src/sim/boss/lords/index';
import { enemies } from '../../../src/sim/enemies/index';
import { RAY, SHARD_GIANTS } from '../../../src/sim/enemies/shards';
import { TEST_WEAPON } from './helpers';

/**
 * This file's own limit for a test, in the machine's milliseconds (the lead's rule of Dec 4, 2026, 1:22 AM
 * MT: a test's limit is a named number of its own). Of the test alone: no rule of the game reads it.
 */
const FILE_LIMIT_MS = 240_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

const probe = makeFixture({});
/** The giant that carries its land's rule (shards.ts, SHARD_GIANTS): its level and its fight's place in the level's list, as the data's table holds them. */
const GIANT = (() => {
  for (const land of probe.data.tables.levels) for (const l of land.levels) {
    const fight = l.fights.findIndex((x) => x.giantOf !== undefined && SHARD_GIANTS.includes(x.cardName ?? ''));
    if (fight >= 0) return { level: `LA${land.number}.${l.level}` as LevelId, fight, name: l.fights[fight]!.cardName! };
  }
  throw new Error('no level holds a giant that carries Shatter Shards');
})();

interface Real extends Fixture { events: SimEvent[]; tick(): void }

/** The enemies' module and the game's boss module; every other module a stub. One tick in the loop's order: the enemies' step, the boss's, the clean-up (as tests/sim/enemies/shatter-shards-arena.test.ts rides it). */
function real(level: LevelId): Real {
  const f = makeFixture({ modules: { ...stubModules(), enemies, boss: lords }, start: { level } });
  const events: SimEvent[] = [];
  return {
    ...f, events,
    tick() {
      f.state.clock.tick += 1;
      enemies.move(f.state, f.ctx);
      f.modules.boss.move(f.state, f.ctx);
      enemies.cleanUp(f.state, f.ctx);
      events.push(...f.ctx.takeEvents());
    },
  };
}

/** The rays of the land's rule laid under a body's id that are not spent. */
const raysOf = (state: State, id: number): Hazard[] => state.hazards.filter((h) => h.own['hand'] === RAY && h.ownerId === id && h.phase !== 'spent');

/** Ride on until a thing holds: no longer than the level is long, a limit of the test. */
function until(f: Real, holds: () => boolean, what: string): void {
  const limit = f.ctx.ticks(f.data.number('level_length_s'));
  for (let i = 0; i < limit; i++) {
    if (holds()) return;
    f.tick();
  }
  throw new Error(`never: ${what}`);
}

/** The giant in his fight, on the first tick a cast of the land's rule stands told under his id. */
function told(): { f: Real; giant: Enemy; rays: Hazard[] } {
  const f = real(GIANT.level);
  f.tick();
  f.state.due.bossWarning = GIANT.fight;
  f.modules.boss.warning(f.state, f.ctx);
  until(f, () => f.state.boss?.stage === 'fight', 'the giant\'s fight starts');
  const id = f.state.boss!.enemyId;
  until(f, () => raysOf(f.state, id).length > 0, 'the land\'s rule is cast under the giant\'s id');
  const giant = f.state.enemies.find((e) => e.id === id)!;
  return { f, giant, rays: raysOf(f.state, id) };
}

/** A weapon's hit that takes all the health the giant has, as the enemies' module passes it on; then the tick's clean-up. */
function kill(f: Real, giant: Enemy): boolean {
  const hit: EnemyHit = { enemyId: giant.id, amount: giant.hp, weapon: TEST_WEAPON, crit: false };
  const { killed } = f.modules.boss.damage(f.state, f.ctx, giant, hit);
  enemies.cleanUp(f.state, f.ctx);
  f.events.push(...f.ctx.takeEvents());
  return killed;
}

describe(`${GIANT.name} (${GIANT.level}), killed inside the tell of his land's rule (ENEMIES-behaviours.md l.37, l.576; ENEMIES-bosses.md l.612)`, () => {
  it('the cast stands told under his id after his inherited attack ends, and would strike after the tick he is killed on (the case the witness shows)', () => {
    const { f, giant, rays } = told();
    expect(f.state.boss?.stage).toBe('fight');
    expect(giant.gone).toBe(false);
    expect(rays.map((h) => h.phase)).toEqual(rays.map(() => 'tell'));
    for (const h of rays) expect(h.liveAt).toBeGreaterThan(f.state.clock.tick);
  });

  it('"Cancel an unlaunched strike when the enemy dies": on the tick of his death no told lane of the cast stands, and none comes live after it', () => {
    const { f, giant, rays } = told();
    const last = Math.max(...rays.map((h) => h.endAt));
    expect(kill(f, giant)).toBe(true);
    expect(f.events.some((e) => e.type === 'bossKilled')).toBe(true);
    expect(f.state.boss).toBeNull();
    // The tick of his death: every lane of the cast is spent or off the list.
    expect(raysOf(f.state, giant.id).map((h) => `${h.id} ${h.phase}`), `tick ${f.state.clock.tick}, the tick of his death`).toEqual([]);
    // And none stands again or strikes: through every tick the cast would have flown.
    while (f.state.clock.tick <= last) {
      f.tick();
      expect(raysOf(f.state, giant.id).map((h) => `${h.id} ${h.phase}`), `tick ${f.state.clock.tick}`).toEqual([]);
    }
  });
});
