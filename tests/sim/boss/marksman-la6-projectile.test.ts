import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { kitCard } from '../../../src/data/index';
import { ShotBy } from '../../../src/scenes/level/shot-by';
import { marksman } from '../../../src/sim/boss/marksman';
import { slagFusedGroove } from '../../../src/sim/boss/marksman-la6';
import { shotPainter } from '../../../src/world/effects/shots';
import type { FrameFacts } from '../../../src/world/effects/steel';
import { paintNumbers } from '../../../src/world/marks/numbers';
import { at, rideTo, roleFixture, until } from './role-helpers';

it('Ruin Arbalester releases an outlined molten bolt on M1, M2 and M4', () => {
  const f = roleFixture(frame => marksman(frame, [slagFusedGroove()]), 'Marksman', true, 6);
  const source = new ShotBy();
  const { frames }: { frames: Record<string, FrameFacts> } = JSON.parse(readFileSync('public/assets/common/pack.json', 'utf8'));
  const paint = shotPainter(name => frames[name]);
  const pending = new Set([kitCard('M1').name, kitCard('M2').name, kitCard('M4').name]);
  const { rim, bright } = paintNumbers().palette;

  until(f, () => {
    // Hold the rider at bow range so the Dread loop reaches all three releases.
    const pos = f.body.pos, ring = f.fight.ring!;
    rideTo(f, at(pos, Math.atan2(ring.y - pos.y, ring.x - pos.x), f.data.number('marksman.keep_L')));
    source.tick(f.state, () => undefined);
    for (const h of f.state.hazards) {
      const s = h.shape;
      if (h.phase !== 'live' || h.flown !== 0 || s.kind !== 'capsule' || !pending.delete(h.attack)) continue;
      const by = source.of(h.id);
      expect(by, h.attack).toBe('enemy_la6_ruin_arbalester');
      const pictures: string[] = [], colours: number[] = [];
      paint({
        kind: 'shot', id: h.id, by, look: 'capsule.' + h.class, form: h.phase,
        x: s.x0, y: s.y0, x2: s.x0, y2: s.y0, size: s.r, from: h.mouth, flown: h.flown,
        angle: Math.atan2(s.y1 - s.y0, s.x1 - s.x0), size2: 0, arc: 0, facing: 1, flags: 0, t: 0, value: 0,
      }, {
        picture(name) { pictures.push(name); },
        add(_shape, _x, _y, _w, _h, _angle, colour) { colours.push(colour); },
      });
      expect(pictures, h.attack).toEqual(['fx-cinder/cinder']);
      expect(colours, h.attack).toEqual(expect.arrayContaining([rim, bright]));
    }
    return pending.size === 0;
  }, 'first live molten bolt of each Arbalester attack');
}, 30_000);
