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
      const visible = marks === drake ? 4 : 3;
      expect(calls.length).toBe(rank === 3 ? 2 * visible : 2 * rank);
      for (const i of [2, 4]) {
        const foot = calls.filter(([, u, v]) => Math.hypot(u - marks[i]!, v - marks[i + 1]!) < 5);
        expect(foot).toHaveLength(rank === 3 ? 2 : rank);
        expect(foot[0]![0]).toBe('fx-trail/soft-ab');
        expect(foot[0]![7]).toBe(pack['fx-trail/soft-ab'].ay);
      }
    }
  }
});

it('lights the tucked War Bear’s exposed inner paws without bridging the space between them', () => {
  const { calls } = draw('ride-mount_war_bear', 'gallop-3', 3, [87,17,64,68,11,67,21,41]);
  const flames = calls.filter(([name]) => name === 'fx-trail/front');
  expect(flames).toHaveLength(4);
  const inside = (x: number, y: number) => flames.some(([, u, v, w, h, turn, ax, ay]) => {
    const dx = x - u, dy = y - v;
    const s = Math.sin(turn), c = Math.cos(turn);
    const a = ax + (dx * c + dy * s) / w, b = ay + (dy * c - dx * s) / h;
    return a >= 0 && a <= 1 && b >= 0 && b <= 1;
  });
  expect(inside(30, 58)).toBe(true);
  expect(inside(53, 62)).toBe(true);
  expect(inside(42, 62)).toBe(false);
});

it('runs Scorched Earth from all four Sabre Cat paws to their own bends at full extension', () => {
  const { calls } = draw('ride-mount_sabre_cat', 'gallop-1', 3, [129,20,142,56,9,60,43,32]);
  const flames = calls.filter(([name]) => name === 'fx-trail/front');
  expect(flames).toHaveLength(4);
  // Project the top of the cut from the hot lip. An upright flame on
  // the leading paw reaches the muzzle instead of the extended foreleg.
  for (const [x, y, kneeX, kneeY] of [[9,60,25,46], [33,72,50,52], [130,72,111,55], [142,56,117,47]] as const) {
    const [, , , , h, angle, , ay] = flames.find(([, u, v]) => u === x && v === y)!;
    expect(x + Math.sin(angle) * h * ay).toBeCloseTo(kneeX);
    expect(y - Math.cos(angle) * h * ay).toBeCloseTo(kneeY);
  }
});

it('keeps Fire III on the War Wolf’s four paws as the far forepaw folds under the near one', () => {
  const wolf = 'ride-mount_war_wolf';
  for (const [key, marks, soles] of [
    ['gallop-5', [109,23,109,83,11,64,48,34], [[14,55],[88,80],[9,64],[109,82]]],
    ['gallop-6', [113,23,75,67,29,63,45,34], [[56,57],[73,75],[27,63],[76,67]]],
  ] as const) {
    const { calls } = draw(wolf, key, 3, [...marks]);
    const flames = calls.filter(([name]) => name === 'fx-trail/front');
    expect(flames.map(([, x, y]) => [x, y])).toEqual(soles);
    const [, x, y, , height, angle, , ay] = flames[1]!;
    // Both dark forelegs run forward from the sole, not straight up.
    expect(x + Math.sin(angle) * height * ay).toBeGreaterThan(x + 10);
    expect(y - Math.cos(angle) * height * ay).toBeLessThan(y);
  }
});

it('covers the two crossing Drake legs without filling the gap between them on gallop five', () => {
  const { calls } = draw('ride-mount_wingless_drake', 'gallop-5', 3, [121,18,124,76,10,83,50,42]);
  const fires = calls.filter(([name]) => name === 'fx-trail/front');
  const covers = (x: number, y: number) => fires.some(([, u, v, w, h, angle, ax, ay]) => {
    const c = Math.cos(angle), s = Math.sin(angle);
    const across = ax + ((x - u) * c + (y - v) * s) / w;
    const along = ay + ((y - v) * c - (x - u) * s) / h;
    return across >= 0 && across <= 1 && along >= 0 && along <= 1;
  });
  expect(fires).toHaveLength(4);
  expect(covers(65, 67)).toBe(true);
  expect(covers(91, 63)).toBe(true);
  expect(covers(78, 61)).toBe(false);
  expect(covers(48, 74)).toBe(false);
});

it('hands the whole mark back to the fallback before any partial drawing', () => {
  for (const name of ['fx-trail/front', 'fx-trail/soft-ab']) {
    expect(draw('ride-mount_war_bear', 'gallop-1', 3, bear, name)).toEqual({ drawn: false, calls: [] });
  }
});
