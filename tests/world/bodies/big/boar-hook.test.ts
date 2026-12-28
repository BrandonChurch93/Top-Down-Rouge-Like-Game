import { expect, it } from 'vitest';
import { SceneModel } from '../../../../src/scenes/level/model';
import { hazard as paint } from '../../../../src/world/marks/paint';
import { recorder } from '../../marks/raster';
import { bigPainter, giantBody, GIANT_BOAR_PART } from '../../../../src/world/bodies/big/index';
import { bossFixture, enter, hazard, own, rideRound, tick, untilPhase } from '../../../sim/boss/helpers';

it('the first Boar Hook keeps its cleaver on the marked side when the rider circles behind', () => {
  const f = bossFixture();
  const boar = enter(f, 0);
  rideRound(f, 1.9, Math.PI - .55);
  untilPhase(f, 'tell', 'hook');
  const fan = hazard(f).shape;
  if (fan.kind !== 'sector') throw Error('Expected the Hook cone');
  const side = Math.sign(Math.cos(fan.dir));
  const draw = bigPainter(giantBody(), () => ({ wL: 1, hL: 2, ax: .5, ay: .9 }));
  let model = new SceneModel();
  const keys = new Set<string>();
  const blade: number[] = [];
  const from = f.state.clock.tick;
  const duration = own(f).until - from;
  let first = true;
  while (['tell', 'strike', 'recovery'].includes(own(f).phase)) {
    const now = f.state.clock.tick;
    rideRound(f, 1.9, fan.dir - Math.min(1, (now - from) / duration) * 1.9);
    const strike = own(f).phase === 'strike';
    if (strike && first) {
      first = false;
      expect(Math.sign(f.state.rider.pos.x - boar.pos.x)).toBe(-side);
      model = new SceneModel();
    }
    model.tick(f.state, []);
    const items = model.list(f.state, 0);
    const item = items.find(i => i.kind === 'enemy' && i.id === boar.id)!;
    if (strike) {
      const arc = items.find(i => i.kind === 'hazard' && i.id === hazard(f).id && !i.line && !i.edges);
      if (!arc || arc.contactLand !== 'LA1') throw Error('Missing live Hook');
      expect(arc.angle).toBeCloseTo(fan.dir);
      const { sink, parts } = recorder(1 / 48, now);
      paint(arc, sink);
      const bevel = parts.find(p => p.colour === 0xefe8da);
      if (!bevel) throw Error('Missing cleaver contact');
      blade.push(bevel.y);
    }
    draw(item, { now, add() {}, picture(frame, _x, _y, width) {
      if (!frame.startsWith(GIANT_BOAR_PART + '/hook-')) return;
      keys.add(frame.split('/')[1]!);
      if (strike || own(f).phase === 'tell') expect(Math.sign(width), frame).toBe(side);
    } });
    tick(f);
  }
  expect([...keys]).toEqual(['tell', 'strike', 'recovery'].flatMap(phase => [1, 2, 3].map(n => 'hook-' + phase + '-' + n)));
  expect(blade.at(-1)!).toBeGreaterThan(blade[0]!);
});
