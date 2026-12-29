import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { asWorldItem, type DrawItem } from '../../../src/scenes/level/kinds';
import { mireEdge } from '../../../src/scenes/level/mire-edge';
import type { PictureSink } from '../../../src/scenes/level/table';
import { weaponLines } from '../../../src/world/effects';
import { recorder } from './run';

const { frames } = JSON.parse(readFileSync('public/assets/common/pack.json', 'utf8'));

it.each(['base', 'evolved'])('keeps the %s Mire inside a wall and locked ring through the fade', form => {
  const { state } = demoScene(16 / 9);
  const ring = { x: 0, y: 0, r: 6, locked: true };
  state.boss!.ring = ring;
  state.field.bounds = { x0: null, x1: 4.5, y0: null, y1: null };
  const pool = { kind: 'shape', look: 'plague_mire', shape: 'circle', id: 5, form,
    x: 4, y: 4, size: 2, state: 'live', stateSince: 0 } as DrawItem;
  const paint = weaponLines(k => frames[k]).find(line => line.look === pool.look)!.painter;
  const check = (x: number, y: number) => {
    if (x > 4.5 + 1e-8 || Math.hypot(x, y) > ring.r + 1e-8) throw Error('outside at ' + x + ',' + y);
  };
  for (const now of [21, 38, 54]) {
    if (now === 54) { pool.endAt = 52; pool.keptUntil = 65; }
    const rec = recorder();
    let pieces = 0;
    const sink: PictureSink = { ...rec.sink, now,
      part(_key, x, y, _w, _h, angle, _tint, _alpha, _ax, _ay, _add, l, t, r, b) {
        pieces++;
        const c = Math.cos(angle), s = Math.sin(angle);
        for (const u of [l - x, r - x]) for (const v of [t - y, b - y]) {
          check(x + c * u - s * v, y + s * u + c * v);
        }
      },
    };
    paint(asWorldItem(pool), mireEdge(sink, pool, state));
    expect(pieces).toBeGreaterThan(0);
    expect(rec.pictures).toHaveLength(0);
    for (const p of rec.parts) {
      if (p.shape === 'disc') {
        expect(p.x + p.sx).toBeLessThanOrEqual(4.5);
        expect(Math.hypot(p.x, p.y) + p.sx).toBeLessThanOrEqual(ring.r);
      } else check(p.x + p.sx / 2, p.y + p.sy / 2);
    }
    expect(mireEdge(sink, { ...pool, x: 0, y: 0 }, state)).toBe(sink);
  }
});
