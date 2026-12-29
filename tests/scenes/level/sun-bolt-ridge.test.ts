import { expect, it } from 'vitest';
import { solidCircle } from '../../../src/sim/contract/index';
import { num } from '../../../src/sim/enemies/reads';
import { skirmisher } from '../../../src/sim/enemies/skirmisher';
import { SceneModel } from '../../../src/scenes/level/model';
import { PAINTED, shotPainter } from '../../../src/world/effects/shots';
import { makeHandBed } from '../../sim/enemies/handbed';
import { VIEW_OF_ONE } from '../../sim/enemies/driver';
import { recorder } from './run';
import pack from '../../../public/assets/common/pack.json';

it('stops the Sun-Cult arrow at a ridge raised during Single Bolt flight', () => {
  const bed = makeHandBed([skirmisher], undefined, VIEW_OF_ONE);
  const { state } = bed;
  const card = 'Single Bolt, Skirmisher';
  const x = (num(card, 'rangeFrom_L') + num(card, 'range_L')) / 2;
  bed.rider({ x: 0, y: 0 });
  const archer = bed.put('LA4', 'Sun-Cult Archer', 'regular', { x, y: 0 });
  const scene = new SceneModel();
  const paint = shotPainter(k => pack.frames[k as keyof typeof pack.frames]);
  const bolt = () => bed.hazardsOf(archer).find(h => h.phase === 'live' && h.attack === 'Single Bolt');
  expect(bed.until(() => !!bolt())).toBe(true);
  scene.tick(state, []);
  const face = archer.pos.x - .43;
  state.field.barriers = [{ id: -1, class: 'barrier', shape: solidCircle(face - .5, 0, .5),
    owner: 'enemies', stopsShots: true, what: 'ridge', until: state.clock.tick + 60 }];
  for (let n = 0; n < 10; n++) {
    bed.step();
    scene.tick(state, []);
    const h = bolt();
    if (h?.shape.kind !== 'capsule') throw Error('Lost bolt');
    const shot = scene.list(state, 1).find(q => q.kind === 'shot' && q.id === h.id)!;
    expect(shot.by).toBe(archer.body);
    expect(shot.x).toBeCloseTo(h.shape.x1);
    const rec = recorder();
    paint(shot, { ...rec.sink, now: state.clock.tick });
    const arrow = rec.pictures.find(p => p.frame === PAINTED)!;
    const tip = arrow.x - arrow.sx * (1 - arrow.ax!);
    expect(tip).toBeGreaterThanOrEqual(face - 1e-6);
    if (Math.abs(h.shape.x1 - h.shape.r - face) > 1e-6) continue;
    expect(tip).toBeCloseTo(face);
    bed.step();
    expect(bolt()).toBeUndefined();
    expect(bed.touches).toHaveLength(0);
    return;
  }
  throw Error('Missing ridge contact');
});
