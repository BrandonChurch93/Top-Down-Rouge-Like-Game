import { expect, it } from 'vitest';
import { marksman } from '../../../src/sim/boss/marksman';
import { mirrorOwn, sunMirrorFlank } from '../../../src/sim/boss/marksman-la4';
import { sunMirror } from '../../../src/world/floors/sun-mirror';
import { roleFixture } from '../../sim/boss/role-helpers';
import { inPart, item, recorder } from '../marks/raster';

it('puts the gold face and sight flare on each real reflection normal, never on the slate back', () => {
  const sign = sunMirrorFlank();
  const f = roleFixture(frame => marksman(frame, [sign]), 'Marksman', false, sign.land);
  const mirrors = mirrorOwn(f.fight).mirrors;
  expect(mirrors).toHaveLength(2);
  for (const m of mirrors) {
    const s = f.state.field.barriers?.find(b => b.id === m.solid)?.shape;
    if (s?.kind !== 'capsule') throw new Error('missing mirror spine');
    const face = (k: number) => ({ x: s.x + k * s.r * m.nx, y: s.y + k * s.r * m.ny });
    const draw = (value: number, brokenAt?: number) => {
      const { sink, parts } = recorder();
      sunMirror(item('solid', { form: 'mirror', x: s.x, y: s.y, x2: s.hx, y2: s.hy, size: s.r, value, brokenAt }), sink);
      return parts;
    };
    const plain = draw(0), lit = draw(1);
    for (const parts of [plain, lit]) {
      const top = (k: number) => parts.filter(p => inPart(p, face(k).x, face(k).y)).at(-1)?.colour;
      expect(top(-0.8)).toBe(0x343447);
      expect(top(0.65)).toBe(parts === plain ? 0xffda55 : 0xffffff);
    }
    expect(plain.some(p => p.colour === 0xffffff)).toBe(false);
    const flare = lit.find(p => p.colour === 0xffffff)!;
    expect(flare.x).toBeCloseTo(face(1).x, 7);
    expect(flare.y).toBeCloseTo(face(1).y, 7);
    expect(draw(1, 0)).toHaveLength(0);
  }
}, 15000);
