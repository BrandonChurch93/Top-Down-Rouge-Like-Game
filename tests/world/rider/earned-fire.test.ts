import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { earnedFire } from '../../../src/world/rider/earned-fire';
import { recorder } from '../marks/raster';

const pack = JSON.parse(readFileSync('public/assets/common/pack.json', 'utf8')).frames;
const bear = [106, 17, 128, 63, 8, 70, 32, 38];
const drake = [67, 12, 106, 48, 49, 141, 42, 98];

function draw(part: string, key: string, rank: number, marks: number[], missing = '') {
  const { sink, parts } = recorder();
  const calls: Parameters<Parameters<typeof earnedFire>[6]>[] = [];
  const drawn = earnedFire(sink, name => name === missing ? null : pack[name] ?? null,
    part, key, rank, marks, (...args) => calls.push(args));
  expect(parts).toHaveLength(0);
  return { drawn, calls };
}

it('pins three distinct packed fire ranks to both paws on a gallop and both claws on a rear', () => {
  for (const [part, key, marks] of [['ride-mount_war_bear', 'gallop-1', bear],
    ['ride-mount_wingless_drake', 'rear-2', drake]] as const) {
    for (const rank of [1, 2, 3]) {
      const { drawn, calls } = draw(part, key, rank, marks);
      expect(drawn).toBe(true);
      expect(calls.length).toBe(2 * rank);
      for (const i of [2, 4]) {
        const foot = calls.filter(([, u, v]) => Math.hypot(u - marks[i]!, v - marks[i + 1]!) < 5);
        expect(foot).toHaveLength(rank);
        expect(foot[0]![0]).toBe('fx-trail/soft-ab');
        expect(foot[0]![7]).toBe(pack['fx-trail/soft-ab'].ay);
      }
    }
  }
});

it('hands the whole mark back to the fallback before any partial drawing', () => {
  for (const name of ['fx-trail/front', 'fx-trail/soft-ab']) {
    expect(draw('ride-mount_war_bear', 'gallop-1', 3, bear, name)).toEqual({ drawn: false, calls: [] });
  }
});
