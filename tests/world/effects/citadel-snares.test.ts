import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { cinderMeasures } from '../../../src/sim/enemies/landrule';
import { weaponLines } from '../../../src/world/effects/index';
import { SNARE_FRAME } from '../../../src/world/effects/snares';
import { STORMWARD_SNARES } from '../../../src/world/effects/weapons';
import { item, recorder } from '../marks/raster';

it('picks out the armed Stormward jaws under Cinder Fall only until the snap', () => {
  const { frames } = JSON.parse(readFileSync('public/assets/common/pack.json', 'utf8'));
  const paint = weaponLines(key => frames[key]).find(l => l.look === STORMWARD_SNARES)!.painter;
  const radius = settingNumber('w_snares_trigger_radius_L');
  const lay = (state: string, distance: number) => {
    const trap = item('shape', { look: STORMWARD_SNARES, shape: 'circle', state, form: 'fusion',
      x: distance, y: 0, size: radius, stateSince: 0, until: 20 });
    const { sink, parts } = recorder(0, 20);
    const pictures: string[] = [];
    paint(trap, { ...sink, picture(key) { pictures.push(key); },
      markOver: x0 => x0 <= cinderMeasures().radius });
    expect(pictures).toContain(SNARE_FRAME);
    return parts;
  };
  const covered = lay('armed', 0);
  const teeth = covered.filter(p => p.shape === 'tri');
  expect(teeth.some(p => p.y < 0)).toBe(true);
  expect(teeth.some(p => p.y > 0)).toBe(true);
  for (const p of covered) {
    expect(p.alpha).toBeGreaterThan(0);
    expect(p.alpha).toBeLessThanOrEqual(settingNumber('weapon_ground_alpha_max'));
    expect(Math.hypot(p.x, p.y)).toBeLessThan(radius);
  }
  expect(lay('armed', 2)).toHaveLength(0);
  expect(lay('live', 0).some(p => p.shape === 'tri')).toBe(false);
});
