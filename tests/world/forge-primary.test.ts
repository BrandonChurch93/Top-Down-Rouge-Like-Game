import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { SceneModel } from '../../src/scenes/level/model';
import { layItem } from '../../src/scenes/level/table';
import { ANY, register, unregister } from '../../src/world/index';
import { kegPainter } from '../../src/world/effects/kegs';
import { kegFacts } from '../../src/world/effects';
import { forgePlate, forgePrimary } from '../../src/world/bodies/forge-primary';
import { frameInfo, showSheet, type PackJson } from '../../src/world/sheets/pack';
import { bossFixture, enter, tick } from '../sim/boss/helpers';
import { recorder } from './marks/raster';

it('keeps both Forge weapons on their own paths with only the paired plate, then takes the split cuts', () => {
  const f = bossFixture({ level: 'LA6.7', rider: true });
  enter(f, 0);
  const pack = JSON.parse(readFileSync('public/assets/la6/pack.json', 'utf8')) as PackJson;
  const primary = pack.frames[forgePlate]!.sheet;
  const split = pack.frames[forgePlate + '_hammer']!.sheet;
  const scene = new SceneModel(), seen = new Set<string>();
  const looks = ['keg_lob', 'keg_roll', 'keg_set'] as const;
  for (const look of looks) register('burst', look, ANY, kegPainter(look, frameInfo, kegFacts));
  showSheet(pack, primary, true);
  try {
    for (let i = 0; i < f.ctx.ticks(20) && seen.size < 3; i++) {
      tick(f);
      scene.tick(f.state, []);
      const rows = scene.list(f.state, .5);
      for (const row of rows) {
        if (row.kind !== 'burst' || row.form === 'shadow' || seen.has(row.look)) continue;
        if (row.look !== 'keg_lob' && row.look !== 'keg_roll' && row.look !== 'keg_set') continue;
        if (row.look === 'keg_roll' && !row.flown) continue;
        seen.add(row.look);
        const draw = (key: string) => {
          const { sink } = recorder(.01, f.state.clock.tick);
          const at: number[][] = [];
          sink.picture = (name, x, y, w, h, rot, _tint, alpha, _ax, _ay, _add, _cut, bend) => {
            expect(frameInfo(name)).toBeTruthy();
            expect(name).toBe(key);
            expect(bend?.pins).toBeDefined();
            at.push([x, y, w, h, rot, alpha]);
          };
          expect(layItem(row, sink, undefined, false, f.state)).toBe(true);
          expect(at).toHaveLength(1);
          return at;
        };
        const at = draw(forgePlate);
        if (row.look === 'keg_lob') {
          const forms = new Set<string>();
          for (const body of rows.filter(q => q.kind === 'enemy' && q.look.endsWith('twin_forge_wardens'))) {
            const { sink } = recorder();
            sink.picture = (key, _x, _y, _w, _h, _rot, _tint, _a, _ax, _ay, _add, _cut, bend) => {
              expect(key).toBe(forgePlate);
              const points = bend!.pins!.points;
              // The Hammer must not carry Cannon's muzzle; the Cannon must not carry Hammer's molten head.
              if (body.form === 'part') expect(points.every(p => p.u * 320 < 220)).toBe(true);
              else expect(points.every(p => p.u * 320 < 160 || p.v * 247 < 136 || p.v * 247 > 215)).toBe(true);
              forms.add(body.form);
            };
            expect(forgePrimary(body, sink, forgePlate, body.x, body.y, 3, 2, 0, 0xffffff, 1)).toBe(true);
          }
          expect(forms).toEqual(new Set(['boss', 'part']));
        }
        showSheet(pack, split, true);
        expect(draw(forgePlate + (row.look === 'keg_roll' ? '_hammer' : '_cannon'))).toEqual(at);
        showSheet(pack, split, false);
      }
    }
    expect(seen).toEqual(new Set(['keg_lob', 'keg_roll', 'keg_set']));
  } finally {
    for (const look of looks) unregister('burst', look, ANY);
    showSheet(pack, split, false);
    showSheet(pack, primary, false);
  }
});
