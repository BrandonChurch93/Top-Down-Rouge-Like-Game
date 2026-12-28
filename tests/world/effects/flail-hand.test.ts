import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import type { WorldSink } from '../../../src/contracts/world';
import { blankItem } from '../../../src/scenes/level/kinds';
import { flailBall } from '../../../src/world/effects/starters';
import { riderPainter } from '../../../src/world/rider/index';

it('joins the first link to the painted ring, not the orbit centre, on either facing', () => {
  const { frames } = JSON.parse(readFileSync('public/assets/common/pack.json', 'utf8'));
  const book = (key: string) => frames[key];
  const paint = flailBall(book, () => ({ brightness: 1, blood: true }), 0.35);
  const knight = riderPainter(book);
  for (const facing of [-1, 1] as const) {
    const ball = { ...blankItem(), x: -1.44424, y: 1.14008, size: 0.4025 };
    const rider = { ...blankItem(), kind: 'rider' as const, starterId: 'spiked_flail', facing, speed: 4,
      flailOrbit: Math.atan2(ball.y, ball.x) };
    const layers: Parameters<WorldSink['picture']>[] = [];
    const sink: WorldSink = { now: 431, picture: (...args) => layers.push(args), add() {} };
    paint({ ...ball, flailRider: rider }, sink);
    knight(rider, sink);
    const [, x, y, w, h, a, , , ax, ay] = layers.find(([key]) => key === 'rider/knight-spiked_flail')!;
    const u = (111 / 114 - ax!) * w, v = (55 / 126 - ay!) * h;
    const [, cx, cy, length, , tilt] = layers.find(([key]) => key === 'fx-flail/chain')!;
    expect(cx - length / 2 * Math.cos(tilt)).toBeCloseTo(x + u * Math.cos(a) - v * Math.sin(a), 6);
    expect(cy - length / 2 * Math.sin(tilt)).toBeCloseTo(y + u * Math.sin(a) + v * Math.cos(a), 6);
    const orbit = () => layers.filter(([key]) => key === 'fx-flail/ball');
    const before = orbit();
    layers.length = 0;
    paint(ball, sink);
    expect(orbit()).toEqual(before);
    layers.length = 0;
    knight({ ...rider, flailOrbit: rider.flailOrbit - Math.PI }, sink);
    const opposite = layers.find(([key]) => key === 'rider/knight-spiked_flail')!;
    expect((a - opposite[5]) * facing).toBeGreaterThan(0.1);
    expect(opposite.slice(1, 3)).toEqual([x, y]);
  }
});
