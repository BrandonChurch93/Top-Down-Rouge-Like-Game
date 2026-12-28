import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import type { WorldSink } from '../../../src/contracts/world';
import { blankItem } from '../../../src/scenes/level/kinds';
import { flailBall } from '../../../src/world/effects/starters';
import { cometFlail, COMET_BALL, COMET_BLAST_SETTING, COMET_PART_SETTING } from '../../../src/world/effects/comet';
import { cometPartRadiusL } from '../../../src/world/effects/index';
import { settingNumber } from '../../../src/data/index';
import { riderPainter } from '../../../src/world/rider/index';

it.each(['spiked_flail', 'comet_flail'])('%s joins the first link to the painted ring on either facing', look => {
  const { frames } = JSON.parse(readFileSync('public/assets/common/pack.json', 'utf8'));
  const book = (key: string) => frames[key];
  const settings = () => ({ brightness: 1, blood: true });
  const fused = look === 'comet_flail';
  const ballRadiusL = settingNumber(COMET_PART_SETTING);
  const paint = fused ? cometFlail(book, settings, {
    partRadiusL: cometPartRadiusL(), ballRadiusL, blastRadiusL: settingNumber(COMET_BLAST_SETTING),
  }, () => { throw new Error('orbit treated as a fireball'); }) : flailBall(book, settings, 0.35);
  const knight = riderPainter(book);
  for (const facing of [-1, 1] as const) {
    const ball = { ...blankItem(), look, shape: 'circle' as const, x: -1.44424, y: 1.14008, size: fused ? ballRadiusL : 0.4025 };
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
    const orbit = () => layers.filter(([key]) => key === (fused ? COMET_BALL : 'fx-flail/ball'));
    const before = orbit();
    expect(before.at(-1)?.slice(1, 3)).toEqual([ball.x, ball.y]);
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
