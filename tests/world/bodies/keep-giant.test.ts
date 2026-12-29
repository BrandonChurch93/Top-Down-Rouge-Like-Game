import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { keepGiantPainter } from '../../../src/world/bodies/keep-giant';
import { bodyRadiusL, drawnLengthL } from '../../../src/world/bodies/plan';
import { dropGroup, frameInfo, holdGroup, type PackJson } from '../../../src/world/sheets/pack';
import { recorder } from '../../scenes/level/run';
import { item } from '../marks/raster';

it('borrows only the matching resident Keep keys at the giant foot and phase', () => {
  const pack = JSON.parse(readFileSync('public/assets/la1/pack.json', 'utf8')) as PackJson;
  for (const [family, size] of [['boar-raider', 'Fodder'], ['gargoyle-hound', 'Light'], ['battering-rammer', 'Heavy']] as const) {
    const look = 'enemy_la1_giant_' + family.replaceAll('-', '_');
    const part = 'body-la1-' + family;
    holdGroup(pack, part);
    try {
      expect(keepGiantPainter(look, 'regular')).toBeNull();
      expect(keepGiantPainter('enemy_la2_giant_briar_thrall', 'giant')).toBeNull();
      const paint = keepGiantPainter(look, 'giant')!;
      for (const [state, key] of [['tell', 'windup-3'], ['strike', 'strike-1'], ['recovery', 'recovery-1']] as const) {
        const row = item('enemy', { look, form: 'giant', x: 2, y: -3, facing: -1, size: bodyRadiusL('Giant'),
          state, stateSince: 10, until: 70 });
        const { sink, pictures } = recorder();
        paint(row, { ...sink, now: state === 'tell' ? 69 : 10 });
        const frame = part + '/' + key, f = frameInfo(frame)!;
        const body = pictures.find(p => p.frame === frame);
        expect(body).toMatchObject({ x: 2, y: -3, ax: f.ax, ay: f.ay });
        expect(body!.sx).toBeCloseTo(-f.wL * drawnLengthL('Giant') / drawnLengthL(size));
      }
    } finally { dropGroup(pack, part); }
    expect(keepGiantPainter(look, 'giant')).toBeNull();
  }
});
