import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import type { WorldSink } from '../../../src/contracts/world';
import { asWorldItem, blankItem } from '../../../src/scenes/level/kinds';
import { paintBlackwood } from '../../../src/world/floors/blackwood';
import { hold, drop, type PackJson } from '../../../src/world/sheets/pack';
import { FLAG } from '../../../src/world/sheets/words';

it('keeps the Warden shrine outside the playable circle and the route flat across a phase break', () => {
  const pack: PackJson = JSON.parse(readFileSync('public/assets/la2/pack.json', 'utf8'));
  const ring = { x: -3, y: 5, r: 8 };
  const item = { ...blankItem(), x: ring.x, y: ring.y, x2: 30, y2: 24, picture: 2,
    state: 'break', stateSince: 100, until: 160, lordRing: ring };
  function floor(now: number, flags = 0, locked = true) {
    const calls: Parameters<WorldSink['picture']>[] = [];
    paintBlackwood(asWorldItem({ ...item, flags, lordRing: locked ? ring : undefined }), {
      now, add() {}, picture(...args) { calls.push(args); },
    });
    return calls;
  }
  hold(pack);
  try {
    const scene = floor(130);
    expect(scene.filter(([k]) => k === 'props-la2/pillar').length).toBeGreaterThan(3);
    expect(scene.some(([k]) => k === 'props-la2/long')).toBe(true);
    expect(scene.some(([k]) => k.startsWith('floor-la2/slab_'))).toBe(true);
    for (const [name,x,y,w,h,a] of scene) {
      expect(pack.frames[name], name).toBeDefined();
      if (!name.startsWith('props-') && !name.includes('/growth_')) continue;
      const dx = x - ring.x, dy = y - ring.y;
      const u = Math.abs(dx*Math.cos(a) + dy*Math.sin(a)) - Math.abs(w)/2;
      const v = Math.abs(dy*Math.cos(a) - dx*Math.sin(a)) - h/2;
      expect(Math.hypot(Math.max(0,u), Math.max(0,v)), name).toBeGreaterThan(ring.r);
    }
    expect(floor(100)).not.toEqual(floor(160));
    expect(floor(100, FLAG.reduceMotion)).toEqual(floor(160, FLAG.reduceMotion));
    expect(floor(130, 0, false).some(([k]) => k.startsWith('props-'))).toBe(false);
  } finally {
    drop(pack);
  }
});
