import { readFileSync } from 'node:fs';
import { expect, it, onTestFinished } from 'vitest';
import { SceneModel } from '../../src/scenes/level/model';
import type { PictureSink } from '../../src/scenes/level/table';
import { fieldPainter } from '../../src/world/bodies/field-motion';
import { drop, hold, type PackJson } from '../../src/world/sheets/pack';
import { strikesNow } from '../../src/world/marks/paint';
import { at, enter, hazards, lordFixture, rideTo, tick, toPhase, untilStep, view } from '../sim/boss/lords/helpers';
import { recorder } from './marks/raster';

it.each([1, 2])('shows each of %i legal Pharaoh glasses until its own impact', count => {
  const pack = JSON.parse(readFileSync('public/assets/la4/pack.json', 'utf8')) as PackJson;
  hold(pack);
  onTestFinished(() => drop(pack));
  const look = 'enemy_la4_pharaoh_of_dust';
  const paint = fieldPainter(look)!;
  const f = lordFixture({ land: 4, rider: true });
  enter(f);
  toPhase(f, 2);
  untilStep(f, 'recovery', 'D3');
  const { state, ctx } = f;
  const ring = state.boss!.ring!;
  rideTo(f, at(ring, view(f).gate + Math.PI / 2, ring.r - (count === 1 ? 1 : 3.5)));
  untilStep(f, 'tell', 'D6');
  const scene = new SceneModel();
  const hp = state.rider.hp;
  expect(hp).toBeGreaterThan(0);
  const disks = hazards(f).filter(h => h.card === 'D6');
  expect(disks).toHaveLength(count);
  const fired = new Set<number>();
  for (let t = 0; t < ctx.ticks(1.4 + .65); t++, tick(f)) {
    const now = state.clock.tick;
    state.run.gateTick = now;
    scene.tick(state, ctx.takeEvents());
    const rows = scene.list(state, 0);
    const marks = rows.filter(i => i.kind === 'hazard' && i.card === 'D6' && !i.edges && !i.line);
    const body = rows.find(i => i.kind === 'enemy' && i.look === look)!;
    const { sink, parts } = recorder(0, now);
    sink.picture = () => {};
    paint(body, sink);
    const plain = parts.splice(0);
    const drops = plain.filter(p => p.shape === 'diamond' && p.colour === 0xffe4a1);
    let grains = 0;
    const out: typeof sink & Pick<PictureSink, 'part'> = { ...sink,
      part(name, x, y, sx, sy, rot, _tint, alpha, ax, ay, _add, x0, y0, x1, y1) {
        if (name !== 'floor-la4/grit_2') return;
        expect([x0, x1].map(u => Math.round(94 * (ax! + (u-x)/sx)))).toEqual([32, 44]);
        expect([y0, y1].map(v => Math.round(63 * (ay! + (v-y)/sy)))).toEqual([0, 9]);
        expect(drops[grains++]).toMatchObject({ x, y, rot, alpha });
      },
    };
    paint(body, out);
    expect(grains).toBe(6 * marks.filter(m => m.form === 'live').length);
    expect(grains).toBe(drops.length);
    for (const h of hazards(f).filter(h => h.card === 'D6')) {
      const mark = marks.find(i => i.id === h.id)!;
      expect(mark.form).toBe(h.phase);
      if (h.phase === 'tell') expect(mark.t).toBeLessThan(1);
      else if (!fired.has(h.id)) {
        fired.add(h.id);
        expect(t).toBe(ctx.ticks(1.4) + (mark.strikeBeat === 2 ? ctx.ticks(.35) : 0));
        expect(strikesNow(mark, recorder(0, now).sink)).toBe(true);
      }
    }
  }
  expect(fired.size).toBe(count);
  expect(state.rider.hp).toBe(hp);
});
