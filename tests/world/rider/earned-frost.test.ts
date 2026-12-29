import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import type { WorldSink } from '../../../src/contracts/world';
import { earnedFrost } from '../../../src/world/rider/earned-frost';
import { beastMarks } from '../../../src/world/rider/beast-marks';
import type { PictureSink } from '../../../src/scenes/level/table';

const { frames } = JSON.parse(readFileSync('public/assets/common/pack.json', 'utf8'));
const sink: WorldSink = {
  add() { throw new Error('unexpected primitive'); },
  picture() { throw new Error('bypassed the shared mount transform'); },
};

// Trimmed nose tips from ride-mounts.webp. Only the first and last
// pairs matter here: brow in the crop, breath point in the source.
it.each([
  ['gryphon', 'halt-1', [112,16,111,79,29,84,39,38,285,191], 124, 19],
  ['war_wolf', 'gallop-2', [109,23,127,63,40,79,39,33,291,221], 130, 30],
  ['wingless_drake', 'rear-2', [67,12,106,48,49,141,42,98,216,54], 83, 6],
] as const)('fits MU6 to the %s %s without moving its nostril between ranks', (mount, key, marks, tipX, tipY) => {
  for (const rank of [1, 2, 3]) {
    const stamps: Parameters<Parameters<typeof earnedFrost>[6]>[] = [];
    const ok = earnedFrost(sink, name => frames[name] ?? null, 'ride-mount_' + mount, key, rank, marks,
      (...args) => stamps.push(args));
    expect(ok).toBe(true);
    expect(stamps).toHaveLength(1);
    const [name, u, v, width, height, angle, ax, ay] = stamps[0]!;
    expect(name).toBe('mount-destrier/frost-' + rank + '-horse-halt-1');
    expect(Math.hypot(u - tipX, v - tipY)).toBeLessThan(4);
    expect(u).toBeLessThan(tipX);
    expect(width / height).toBeCloseTo(frames[name].wL / frames[name].hL);
    if (rank === 1) continue;
    // Project the painted horn/crown base back into the trimmed beast.
    const dx = ((rank === 2 ? 6 / 23 : 12 / 34) - ax) * width;
    const dy = ((rank === 2 ? 14 / 55 : 16 / 56) - ay) * height;
    const x = u + dx * Math.cos(angle) - dy * Math.sin(angle);
    const y = v + dx * Math.sin(angle) + dy * Math.cos(angle);
    expect(x).toBeLessThan(marks[0]);
    expect(Math.hypot(x - marks[0], y - marks[1])).toBeLessThan(9);
    if (key !== 'rear-2') expect(y).toBeLessThan(marks[1] - 4);
  }
});

it('leaves the fallback available if the requested ice cut is absent', () => {
  expect(earnedFrost(sink, name => name.startsWith('ride-') ? frames[name] : null,
    'ride-mount_gryphon', 'halt-1', 3, [112,16,111,79,29,84,39,38,285,191],
    () => { throw new Error('missing picture stamped'); })).toBe(false);
});

it('keeps the Hart crown forward of the rack and the beard under the jaw through the stride and rear', () => {
  const part = 'ride-mount_ninth', px = 98.534446;
  const tips = [[293,216],[291,213],[296,233],[293,219],[296,207],[292,203],
    [286,185],[288,202],[234,111],[210,54]] as const;
  for (const [i, nose] of tips.entries()) {
    const key = i < 6 ? 'gallop-' + (i + 1) : i < 8 ? 'halt-' + (i - 5) : 'rear-' + (i - 7);
    const body = frames[part + '/' + key];
    for (const side of [1, -1]) {
      const clips: Parameters<NonNullable<PictureSink['part']>>[] = [];
      const row: PictureSink = { ...sink, part: (...args) => clips.push(args) };
      beastMarks(row, part, key, 'frost3', body, 0, 0, side, 0, id => frames[id], nose);
      expect(clips).toHaveLength(3);
      const crown = clips[0]!, beard = clips[1]!, muzzle = clips[2]!;
      expect(Math.hypot(muzzle[1] * side - (nose[0] - 192) / 192,
        muzzle[2] - (nose[1] - 320) / 192) * px).toBeCloseTo(3);
      const pitch = side * muzzle[5] + .2;
      function offset(piece: typeof muzzle) {
        const x = (piece[1] - muzzle[1]) * px * side, y = (piece[2] - muzzle[2]) * px;
        return [x * Math.cos(pitch) + y * Math.sin(pitch), y * Math.cos(pitch) - x * Math.sin(pitch)] as const;
      }
      const [back, above] = offset(crown);
      expect(back).toBeLessThan(-6);
      expect(back).toBeGreaterThan(-14);
      expect(above).toBeLessThan(-12);
      const [jaw, below] = offset(beard);
      expect(jaw).toBeLessThan(-4);
      expect(jaw).toBeGreaterThan(-10);
      expect(below).toBeGreaterThan(2);
      expect(Math.cos(beard[5] - crown[5])).toBeLessThan(-.95);
      for (const clip of clips) {
        expect(clip[0]).toBe('mount-destrier/frost-3-horse-halt-1');
        expect((clip[13] - clip[11]) * px).toBeGreaterThan(13);
        expect(clip[14] - clip[12]).toBeLessThan(clip[4] * .6);
      }
    }
  }
});
