import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import type { WorldSink } from '../../../src/contracts/world';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { SceneModel } from '../../../src/scenes/level/model';
import { LIFE_S } from '../../../src/scenes/level/standin-style';
import { ticksOf } from '../../../src/sim/contract/ticks';
import { ANY, register, unregister } from '../../../src/world/index';
import { weaponLines } from '../../../src/world/effects/index';
import type { FrameFacts } from '../../../src/world/effects/steel';
import { STORMWARD_SNARES } from '../../../src/world/effects/weapons';
import { PHASE_1_WINDOWS, aspectOf, copy } from '../../scenes/level/run';

it('shows a Bell crackle at each Stormward jump and return without a trap or another sky bolt', () => {
  const { frames } = JSON.parse(readFileSync('public/assets/common/pack.json', 'utf8')) as { frames: Record<string, FrameFacts> };
  const { painter } = weaponLines(key => frames[key]).find(line => line.look === STORMWARD_SNARES)!;
  const { state, events } = demoScene(aspectOf(PHASE_1_WINDOWS[0]));
  state.shapes = [];
  const model = new SceneModel();
  model.tick(state, events);
  const pos = { ...state.enemies.find(e => !e.gone && e.hp > 0)!.pos };
  const tick = ++state.clock.tick;
  const jump = { type: 'weaponFired', tick, slot: 1, weapon: STORMWARD_SNARES, form: 'fusion', beat: 'jump', pos } as const;
  const impacts = () => copy(model.list(state, 0)).filter(i => i.kind === 'shape' && i.look === STORMWARD_SNARES);
  register('shape', STORMWARD_SNARES, ANY, painter);
  try {
    model.tick(state, [jump, { ...jump, weapon: 'thunder_bell' }]);
    expect(impacts()).toHaveLength(1);
    model.tick(state, [{ ...jump, tick: ++state.clock.tick }]);
    const hits = impacts();
    expect(hits).toHaveLength(2);
    const pictures: Parameters<WorldSink['picture']>[] = [];
    const sink: WorldSink = {
      now: state.clock.tick, flashing: 'off',
      picture: (...args) => pictures.push(args),
      add: () => { throw new Error('Unexpected placeholder geometry'); },
    };
    for (const hit of hits) painter(hit, sink);
    expect(pictures).toHaveLength(2);
    for (const [key, x, y, , , , , alpha, , , add] of pictures) {
      expect([key, x, y, add]).toEqual(['fx-bell/strike', pos.x, pos.y, false]);
      expect(alpha).toBeGreaterThan(0);
    }
    expect(pictures[0]![5]).not.toBe(pictures[1]![5]);
    for (let i = 0; i < ticksOf(LIFE_S.spark) - 1; i++) {
      state.clock.tick++;
      model.tick(state, []);
    }
    const last = impacts();
    expect(last).toHaveLength(1);
    painter(last[0]!, sink);
    expect(pictures[2]![7]).toBeLessThan(pictures[1]![7]);
    state.clock.tick++;
    model.tick(state, []);
    expect(impacts()).toHaveLength(0);
  } finally {
    unregister('shape', STORMWARD_SNARES, ANY);
  }
});
