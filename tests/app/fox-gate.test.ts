import { expect, it } from 'vitest';
import { asWorldItem } from '../../src/scenes/level/kinds';
import { SceneModel } from '../../src/scenes/level/model';
import { ticksOf } from '../../src/sim/contract/index';
import { runnerKit, runnerOwn } from '../../src/sim/boss/runner';
import { FOX_PART, foxBody, foxMomentOf } from '../../src/world/bodies/big/fox';
import { bigPainter } from '../../src/world/bodies/big/painter';
import { makeCore } from './helpers';

it('points the Fox at the open Keep gate even when his boar starts the detour the other way', () => {
  const core = makeCore();
  core.rideAt('LA1.6');
  const state = core.state()!;
  core.steer(0, 1000);
  for (let i = 0; i < 258; i++) core.step();
  core.steer(0, 0);
  state.clock.wave = ticksOf(core.data.level('LA1.6').fights[0]!.atS) - 1;
  const scene = new SceneModel();
  core.onStep = (s, events) => scene.tick(s, events);
  for (let i = 0; i < ticksOf(10); i++) {
    core.step();
    const fight = state.boss;
    if (fight?.stage !== 'fight') continue;
    const ring = fight.ring!;
    const fox = state.enemies.find(e => e.id === fight.enemyId)!;
    const own = runnerOwn(fight);
    core.steer(0, -1000);
    if (own.phase === 'run' && state.rider.pos.y < ring.y) {
      // The far gate backs onto the south wall. His last stride ends
      // between the east rim and the southeast pillar.
      own.lived = ticksOf(runnerKit(core.data, 1).escapeS) - 1;
      fox.pos = { x: 8.61, y: 7.82 };
    }
    if (own.phase !== 'gate') continue;
    const item = asWorldItem(scene.list(state, 1).find(i => i.kind === 'enemy' && i.id === fox.id)!);
    expect(own.gate!.y).toBeCloseTo(ring.y - ring.r);
    expect(own.gate!.x).toBeLessThan(item.x);
    expect(fox.pos.x).toBeGreaterThan(fox.prev.x);
    const widths: number[] = [];
    const paint = bigPainter(foxBody(), () => ({ wL: 1, hL: 2, ax: .5, ay: .9 }), foxMomentOf);
    paint(item, { now: state.clock.tick, add() {}, picture(key, _x, _y, w) {
      if (key === FOX_PART + '/escape-1') widths.push(w);
    } });
    expect(widths).toHaveLength(1);
    expect(widths[0]!).toBeLessThan(0);
    return;
  }
  throw Error('The Fox never left for the gate');
});
