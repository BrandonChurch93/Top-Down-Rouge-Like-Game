import { readFileSync } from 'node:fs';
import { expect, it, onTestFinished } from 'vitest';
import type { WorldSink } from '../../../src/contracts/world';
import { asWorldItem } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { buildModules, createSim, firstRideStart, resumeRide } from '../../../src/sim';
import { loanAt } from '../../../src/sim/cards';
import { weaponLines } from '../../../src/world/effects';
import { STONE_FRAMES, STONES } from '../../../src/world/effects/stones';
import { drop, dropGroup, frameInfo, hold, holdGroup, type PackJson } from '../../../src/world/sheets/pack';

it.each([false, true])('keeps the restored LA1.8 loan airborne until its sheet returns (evolved: %s)', evolved => {
  const level = 'LA1.8', loan = loanAt(level, []);
  expect(loan).toBe('rune_stones');
  const ride = createSim({ ...firstRideStart(), level, loan, firstRun: false, poolUnlocks: [] }, 42, 'computer', buildModules());
  const { modules, state, ctx } = ride;
  modules.field.place(state, ctx, { kind: 'gem', pos: { ...state.rider.pos }, xp: modules.cards.xpForNextLevel(state, ctx) });
  ride.step([]);
  const hand = state.run.overlay;
  if (hand?.kind !== 'hand') throw Error('No loan hand');
  const position = hand.cards.findIndex(c => c.item === loan);
  expect(position).toBeGreaterThanOrEqual(0);
  while (state.run.gateTick < hand.inputFrom) ride.step([]);
  ride.step([{ type: 'pick', position }]);
  if (evolved) {
    for (let i = 1; i < ride.data.number('rank_cap'); i++) modules.cards.grant(state, ctx, loan!);
    modules.cards.grant(state, ctx, 'relic_fletching');
    const recipe = modules.weapons.readyRecipes(state, ctx).find(r => r.into === 'evolved_wyrd_stones')!;
    modules.weapons.applyRecipe(state, ctx, recipe);
  }
  ride.step([{ type: 'pause' }]);
  const sim = resumeRide(ride.saved(), buildModules());
  sim.step([{ type: 'resume' }]);
  const pack = JSON.parse(readFileSync('public/assets/common/pack.json', 'utf8')) as PackJson;
  hold(pack, ['fx-stone']);
  onTestFinished(() => drop(pack));
  const scene = new SceneModel(), paint = weaponLines(frameInfo).find(line => line.look === loan)!.painter;
  for (let i = 0; i < ctx.ticks(4); i++) {
    scene.tick(sim.state, sim.step([]).events);
    const rows = scene.list(sim.state, 1).filter(it => it.kind === 'shape' && it.look === loan && it.endAt === undefined);
    if (rows.length !== (evolved ? 3 : 1)) continue;
    const pics: Parameters<WorldSink['picture']>[] = [];
    const sink: WorldSink = { now: sim.state.clock.tick, flashing: 'off', add() {}, picture(...p) { pics.push(p); } };
    const draw = () => {
      pics.length = 0;
      for (const row of rows) paint(asWorldItem(row), sink);
      for (const row of rows) {
        const y = row.y - sim.data.number('shot_flight_height_L') * STONES.low;
        expect(pics.some(([key,x,cy,,,,,alpha,,,light]) =>
          frameInfo(key) && x === row.x && cy === y && alpha === 1 && !light)).toBe(true);
      }
    };
    draw();
    const original = pics.slice();
    dropGroup(pack, 'fx-stone');
    expect(frameInfo(STONE_FRAMES[0]!)).toBeNull();
    draw();
    holdGroup(pack, 'fx-stone');
    draw();
    expect(pics).toEqual(original);
    expect(pics.filter(([key]) => STONE_FRAMES.includes(key))).toHaveLength(rows.length);
    return;
  }
  throw Error('No restored volley');
});
