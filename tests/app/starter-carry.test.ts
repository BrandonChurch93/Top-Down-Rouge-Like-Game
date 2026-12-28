import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import type { WorldSink } from '../../src/contracts/world';
import { asWorldItem, isKnight } from '../../src/scenes/level/kinds';
import { SceneModel } from '../../src/scenes/level/model';
import { buildModules, resumeRide, STEER_GRID } from '../../src/sim/index';
import { CONFIRM } from '../../src/ui/binders/buy_confirm';
import { emptyKept } from '../../src/ui/binders/g2/account';
import { priceOf, RIDE_OUT, tileControl } from '../../src/ui/binders/loadout';
import { riderPainter } from '../../src/world/rider/index';
import { makeCore } from './helpers';

const { frames } = JSON.parse(readFileSync('public/assets/common/pack.json', 'utf8'));
const paint = riderPainter(name => frames[name] ?? null);

it('holds the Longbow at rest and when it fires on the first ride after purchase and equip', () => {
  const core = makeCore('wide', 16897, undefined, { ...emptyKept(), gold: priceOf('longbow')! });
  core.openScreen('title', 'returning_main');
  const bow = tileControl('starter', 'longbow');
  for (const id of ['menu.title.main_menu', 'level_select', 'menu.map.enter', 'menu.land.start',
    bow, CONFIRM, bow, RIDE_OUT]) expect(core.act(id), id).not.toBe('none');
  const sim = resumeRide(structuredClone(core.state()!), buildModules());
  const model = new SceneModel();
  function check(gait: string, side: number) {
    const item = asWorldItem(model.list(sim.state, 1).find(isKnight)!);
    const layers: Parameters<WorldSink['picture']>[] = [];
    paint(item, { now: sim.state.clock.tick, picture: (...args) => layers.push(args), add: () => {} });
    expect(layers.some(([name]) => name.startsWith('mount-destrier/horse-' + gait))).toBe(true);
    const held = layers.filter(([name]) => name.startsWith('rider/knight'));
    expect(held.map(([name]) => name)).toEqual(['rider/knight-longbow']);
    expect(Math.sign(held[0]![3])).toBe(side);
    expect(layers.some(([name]) => name === 'rider/edge-knight-longbow')).toBe(true);
  }
  check('halt', 1);
  for (let tick = 0; tick < 300; tick++) {
    const { events } = sim.step([{ type: 'steer', x: -STEER_GRID, y: 0 }]);
    model.tick(sim.state, events);
    if (events.some(e => e.type === 'weaponFired' && e.weapon === 'longbow')) {
      check('gallop', -1);
      return;
    }
  }
  throw new Error('The equipped Longbow never fired');
});
