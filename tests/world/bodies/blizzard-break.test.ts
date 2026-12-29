import { readFileSync } from 'node:fs';
import { expect, it, onTestFinished } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { layItem } from '../../../src/scenes/level/table';
import { rider } from '../../../src/sim/rider/index';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import { makeBed, VIEW_OF_ONE } from '../../sim/enemies/driver';
import { recorder } from '../marks/raster';

it('shows frost breath after Twin-Wave, not in the pivot before the gap shots', () => {
  for (const land of ['common', 'la5']) {
    const pack: PackJson = JSON.parse(readFileSync('public/assets/' + land + '/pack.json', 'utf8'));
    hold(pack);
    onTestFinished(() => drop(pack));
  }
  const bed = makeBed(0, VIEW_OF_ONE, 'LA5.6');
  const { state, ctx } = bed;
  rider.init(state, ctx);
  const look = 'enemy_la5_blizzard_caller';
  const caller = bed.put(look, 'namedElite', { x: 4, y: 0 });
  const scene = new SceneModel();
  function pictures() {
    const { sink } = recorder(.01, state.clock.tick);
    const keys: string[] = [];
    sink.picture = key => { keys.push(key); };
    for (const row of scene.list(state, 1)) if (row.look === look) layItem(row, sink);
    return keys;
  }
  for (let i = 0; i < 600 && caller.act?.card !== 'Crystal Hail Fan, Blizzard Caller'; i++) bed.step();
  const puff = 'fx-steel/puff-2';
  for (let wave = 1; wave <= 2; wave++) {
    expect(caller.act?.state).toBe('tell');
    bed.step(caller.act!.until - state.clock.tick);
    expect(caller.act?.state).toBe('strike');
    bed.step(caller.act!.until - state.clock.tick);
    expect(caller.act?.state).toBe('recover');
    bed.step(Math.floor((caller.act!.until - state.clock.tick)/2));
    const keys = pictures();
    if (wave === 1) expect(keys).not.toContain(puff);
    else {
      expect(keys).toContain('field-la5-veteran/' + look);
      expect(keys).toContain(puff);
    }
    bed.step(caller.act!.until - state.clock.tick);
  }
  expect(pictures()).not.toContain(puff);
});
