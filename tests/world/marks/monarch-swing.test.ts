import { expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { monarchSwing } from '../../../src/world/marks/monarch-swing';
import { paintNumbers } from '../../../src/world/marks/numbers';
import { cardOf, widths } from '../../../src/world/marks/paint';
import { ironStrike } from '../../../src/world/marks/strike-iron';
import { at, enter, hazards, lordFixture, rideTo, tick, toPhase, untilStep } from '../../sim/boss/lords/helpers';
import { toTell } from '../../sim/boss/lords/lord-suite';
import { recorder } from './raster';

it('joins the painted cage to the actual live A2 wedge from first contact to cutoff in both phases', () => {
  const f = lordFixture({ land: 6, rider: false }), scene = new SceneModel();
  const boss = enter(f), n = paintNumbers();
  for (const phase of [1, 2]) {
    toPhase(f, phase);
    toTell(f, 'A2', () => rideTo(f, at(boss.pos, phase === 1 ? 0 : Math.PI, 2)));
    untilStep(f, 'strike', 'A2');
    const id = hazards(f)[0]!.id;
    const angles = [];
    while (boss.act!.state === 'strike') {
      const shape = hazards(f).find(h => h.id === id)!.shape;
      if (shape.kind !== 'sector') throw new Error('missing live sector');
      scene.tick(f.state, []);
      const row = scene.list(f.state, .5).find(r => r.kind === 'hazard' && r.id === id && !r.line && !r.edges)!;
      const card = cardOf(row);
      if (card.kind !== 'wedge') throw new Error('missing printed fan');
      const fallback = recorder(1/64, f.state.clock.tick);
      ironStrike(row, card, fallback.sink, n, widths(n, fallback.sink.pointL));
      const bowl = fallback.parts[0]!;
      const d = Math.hypot(bowl.x-card.x, bowl.y-card.y);
      const { sink, parts } = recorder(1/64, f.state.clock.tick);
      let cages = 0;
      const inside = (x: number, y: number) => {
        const dx = x - shape.x, dy = y - shape.y;
        expect(Math.hypot(dx, dy)).toBeLessThan(shape.rOuter);
        const diff = Math.atan2(dy, dx) - shape.dir;
        expect(Math.abs(Math.atan2(Math.sin(diff), Math.cos(diff)))).toBeLessThan(shape.halfAngle);
      };
      const cut: Parameters<typeof monarchSwing>[2] = { ...sink,
        part(key, x, y, _w, _h, _rot, _tint, _alpha, _ax, _ay, _add, x0, y0, x1, y1) {
          cages++;
          expect(key).toContain('the_ashen_monarch_phase3_open');
          expect(x).toBeCloseTo(bowl.x);
          expect(y).toBeCloseTo(bowl.y);
          for (const px of [x0, x1]) for (const py of [y0, y1]) inside(px, py);
        },
      };
      expect(monarchSwing(row, card, cut, d, bowl.sx)).toBe(true);
      expect(parts.length).toBeGreaterThan(3);
      for (const p of parts) {
        const c = Math.cos(p.rot), s = Math.sin(p.rot);
        for (const u of [-.5,.5]) for (const v of [-.5,.5])
          inside(p.x + c*u*p.sx - s*v*p.sy, p.y + s*u*p.sx + c*v*p.sy);
      }
      expect(monarchSwing({ ...row, seen: 'spent' }, card, cut, d, bowl.sx)).toBe(false);
      expect(monarchSwing({ ...row, line: true }, card, cut, d, bowl.sx)).toBe(false);
      expect(cages).toBe(1);
      angles.push(shape.dir);
      tick(f);
    }
    expect(angles).toHaveLength(f.ctx.ticks(.4));
    expect(angles.at(-1)! - angles[0]!).toBeGreaterThan(1.8);
    scene.tick(f.state, []);
    expect(scene.list(f.state, .5).some(r => r.kind === 'hazard' && r.id === id && r.form === 'live' && r.seen !== 'spent')).toBe(false);
  }
});
