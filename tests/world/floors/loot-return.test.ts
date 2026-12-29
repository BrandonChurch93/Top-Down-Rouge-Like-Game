import { readFileSync } from 'node:fs';
import { expect, it, vi } from 'vitest';
import type { WorldItem, WorldPainter, WorldSink } from '../../../src/contracts/world';
import { paintLandThings, THINGS } from '../../../src/world/floors/things';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import { FLAG } from '../../../src/world/sheets/words';

const painters = new Map<string, WorldPainter>();
vi.mock('../../../src/world/index', async () => ({
  ...await import('../../../src/world/sheets/pack'),
  ...await import('../../../src/world/sheets/words'),
  frame: () => null,
  paint(_pack: string, kind: string, look: string, form: string, painter: WorldPainter) {
    painters.set([kind, look, form].join('/'), painter);
  },
}));

it('keeps grounded loot legible between losing field-loot and getting the painted sheet back', () => {
  const pack = (id: string): PackJson => JSON.parse(readFileSync(new URL(
    `../../../public/assets/${id}/pack.json`, import.meta.url), 'utf8'));
  const common = pack('common'), keep = pack('la1');
  paintLandThings('la2');
  const draw = (paint: WorldPainter, flags: number) => {
    const pictures: string[] = [], colours: number[] = [];
    const sink: WorldSink = {
      add(_shape, _x, _y, w, h, _rot, colour, alpha) {
        if (alpha === 1 && w > 0 && h > 0) colours.push(colour);
      },
      picture(name) { pictures.push(name); },
    };
    paint({ id: 7, x: 2, y: 3, flags } as WorldItem, sink);
    return { pictures, colours };
  };
  try {
    for (const t of THINGS.filter(t => t.kind !== 'prop')) {
      const paint = painters.get([t.kind, t.look, t.form].join('/'))!;
      for (const flags of t.open ? [0, FLAG.set] : [0]) {
        const local = flags ? t.open! : t.frame;
        const missing = draw(paint, flags);
        expect(missing.pictures).toEqual([]);
        expect(new Set(missing.colours).size, local).toBeGreaterThan(1);
        hold(keep);
        expect(draw(paint, flags).pictures).toEqual([local]);
        hold(common);
        expect(draw(paint, flags)).toEqual({ pictures: [local.replace('props-la1/', 'field-loot/')], colours: [] });
        drop(common); drop(keep);
      }
    }
  } finally { drop(common); drop(keep); }
});
