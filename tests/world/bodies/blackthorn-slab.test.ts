import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { bigPainter } from '../../../src/world/bodies/big/painter';
import { GIANT_KNIGHT_PART, heavyGiantBody } from '../../../src/world/bodies/big/heavy';
import { drop, frameInfo, hold } from '../../../src/world/sheets/pack';
import { bossFixture, enter, own, rideTo, tick, until } from '../../sim/boss/helpers';
import { recorder } from '../marks/raster';

it('keeps the Blackthorn slab planted as the rider crosses behind a vertical Slam', ({ onTestFinished }) => {
  const f = bossFixture({ level: 'LA7.4', rider: true });
  const knight = enter(f, 0), scene = new SceneModel();
  const ring = f.state.boss!.ring!;
  until(f, () => {
    if (own(f).attack === 'bulwark' && own(f).phase === 'tell') return true;
    const p = knight.pos;
    rideTo(f, { x: p.x, y: p.y + (p.y > ring.y ? -2 : 2) });
    return false;
  }, 'vertical Bulwark Slam');
  const aim = own(f).aim;
  expect(Math.cos(aim)).toBeCloseTo(0);
  const pack = JSON.parse(readFileSync('public/assets/la7/pack.json', 'utf8'));
  hold(pack);
  onTestFinished(() => drop(pack));
  const paint = bigPainter(heavyGiantBody(GIANT_KNIGHT_PART), frameInfo);
  const sides = new Set<number>();
  let strike = 0, open = 0;
  for (let n = 0; n < f.ctx.ticks(5) && own(f).attack === 'bulwark'; n++) {
    const s = f.state;
    scene.tick(s, []);
    const row = scene.list(s, 1).find(o => o.kind === 'enemy' && o.id === knight.id)!;
    const { sink } = recorder(.01, s.clock.tick);
    sink.picture = (key, _x, _y, w) => {
      if (!key.startsWith(GIANT_KNIGHT_PART + '/') || key.includes('/edge-')) return;
      if (own(f).phase === 'strike') strike++;
      else if (s.boss?.open) open++;
      else return;
      sides.add(Math.sign(w));
    };
    paint(row, sink);
    const a = aim + Math.PI + .48*Math.sin(n*.11);
    rideTo(f, { x: knight.pos.x + 2*Math.cos(a), y: knight.pos.y + 2*Math.sin(a) });
    tick(f);
  }
  expect(strike).toBeGreaterThan(0);
  expect(open).toBeGreaterThan(0);
  expect(sides.size).toBe(1);
}, 30000);
