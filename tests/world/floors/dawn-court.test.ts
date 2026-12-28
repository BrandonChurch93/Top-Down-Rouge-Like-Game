import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import type { WorldSink } from '../../../src/contracts/world';
import { proseNumber } from '../../../src/data/views';
import { paintHighdawn } from '../../../src/world/floors/highdawn';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import { FLAG } from '../../../src/world/sheets/words';
import { item } from '../marks/raster';

it('frames only the Archon outside the wall and keeps the compass fixed through both breaks', () => {
  const pack = JSON.parse(readFileSync('public/assets/la8/pack.json', 'utf8')) as PackJson;
  const ring = { x: -4, y: 2, r: 9 };
  function draw(picture?: number, now = 0, flags = 0) {
    const cuts: Parameters<WorldSink['picture']>[] = [];
    paintHighdawn(item('ground', { x: ring.x, y: ring.y, x2: 18, y2: 18, lordRing: ring,
      picture, state: 'break', stateSince: 10, until: 30, flags }),
    { quality: 'low', now, add() {}, picture(...args) { cuts.push(args); } });
    return {
      props: cuts.filter(([k]) => k.startsWith('props-la8/')),
      stars: cuts.filter(([k]) => k === 'floor-la8/star'),
      links: cuts.filter(([k, x, y]) => k === 'floor-la8/chain' && Math.hypot(x - ring.x, y - ring.y) < 5),
    };
  }
  hold(pack);
  try {
    const watch = draw(), court = draw(1);
    expect(watch.props).toEqual([]);
    expect(watch.stars).toHaveLength(4);
    expect(court.stars.slice(1)).toEqual(watch.stars);
    expect(court.stars[0]!.slice(1, 3)).toEqual([ring.x, ring.y]);
    expect(new Set(court.props.map(([k]) => k))).toEqual(new Set(['props-la8/pillar', 'props-la8/medium']));
    for (const [, x, y, w, h, rot, , , ax = 0, ay = 0] of court.props) {
      expect(rot).toBe(0);
      const dx = Math.max(0, x - ax * w - ring.x, ring.x - x - (1 - ax) * w);
      const dy = Math.max(0, y - ay * h - ring.y, ring.y - y - (1 - ay) * h);
      expect(Math.hypot(dx, dy)).toBeGreaterThan(ring.r + proseNumber('boss_arena_band_L'));
    }
    for (const phase of [2, 3]) {
      const start = draw(phase, 10), mid = draw(phase, 20), end = draw(phase, 30);
      expect(start).toEqual(draw(phase - 1, 30));
      expect(mid.stars).toEqual(court.stars);
      expect(mid.links).not.toEqual(start.links);
      expect(mid.links).not.toEqual(end.links);
      expect(draw(phase, 10, FLAG.reduceMotion)).toEqual(end);
    }
  } finally { drop(pack); }
});
