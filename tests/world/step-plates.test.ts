import { readFileSync } from 'node:fs';
import { expect, it, onTestFinished } from 'vitest';
import { SceneModel } from '../../src/scenes/level/model';
import { platesOwn } from '../../src/sim/boss/breaker-la6';
import { ticksOf } from '../../src/sim/contract/ticks';
import { fieldPainter } from '../../src/world/bodies/field-motion';
import { drop, hold, type PackJson } from '../../src/world/sheets/pack';
import { breakersOf, rideFight, STAND, steerRound } from '../sim/boss/can-do-ride';
import { data } from '../sim/integration/bed';
import { recorder } from './marks/raster';
import type { WorldSink } from '../../src/contracts/world';
import type { Crack } from '../../src/sim/boss/breaker-la6';
import { stepPlates } from '../../src/world/step-plates';

it('opens the Behemoth shoulder seam only after Column Crush breaks a cooled plate', () => {
  for (const name of ['common', 'la6']) {
    const pack: PackJson = JSON.parse(readFileSync('public/assets/' + name + '/pack.json', 'utf8'));
    hold(pack);
    onTestFinished(() => drop(pack));
  }
  const scene = new SceneModel();
  let locked = false, open = 0, closed = false;
  rideFight(breakersOf(6)[0]!, 20261202, 3, ({ state, fight, boss, events, marks, clear, p, body }) => {
    const { cracks, broke } = platesOwn(fight);
    scene.tick(state, events);
    if (closed) return null;
    if (cracks.some(c => c.flash)) locked = true;
    if (locked) {
      const row = scene.list(state, 1).find(v => v.kind === 'enemy' && v.id === boss.id)!;
      const { sink, parts } = recorder(0, state.clock.tick);
      sink.picture = () => {};
      fieldPainter(row.look)!(row, sink);
      const seam = parts.some(part => part.colour === 0xffc261);
      expect(seam).toBe(broke && fight.open);
      if (broke && fight.open) open++;
      else if (open) closed = true;
    }
    if (marks.some(m => m.card)) return null;
    const choices = cracks.filter(c => c.cooledAt <= state.clock.tick).flatMap(c =>
      Array.from({ length: 17 }, (_, i) => ({ x: c.x0 + (c.x1-c.x0)*i/16, y: c.y0 + (c.y1-c.y0)*i/16 })));
    const distance = (q: typeof p) => Math.hypot(q.x-p.x, q.y-p.y);
    const target = choices.filter(clear).sort((a, b) => distance(a)-distance(b))[0];
    if (!target) return null;
    return distance(target) < body/10 ? STAND : steerRound(p, target, boss.pos, boss.radius + body*1.5);
  });
  expect(open).toBe(ticksOf(data.number('behemoth.armour_break_open_s')));
  expect(closed).toBe(true);
});

const plate: Crack = {
  x0: 2, y0: 3, x1: 5, y1: 7, r: 0.8, id: 1,
  hazard: -1, hotUntil: 140, cooledAt: 260, flash: false,
};

function draw(tick: number, ...cracks: Crack[]) {
  const parts: Parameters<WorldSink['add']>[] = [];
  stepPlates({ clock: { tick }, boss: { own: { 'breaker.la6': { cracks } } } },
    { add: (...part) => parts.push(part) });
  return parts;
}

it('leaves live magma alone, cools on its own clock and reveals the rim only at bait time', () => {
  expect(draw(139, { ...plate, hazard: 9 })).toHaveLength(0);
  const start = draw(140, plate), midway = draw(200, plate), safe = draw(260, plate);
  expect(start.length).toBeGreaterThan(0);
  expect(midway).not.toEqual(start);
  expect(draw(259, plate)).toHaveLength(start.length);
  expect(safe.length).toBeGreaterThan(start.length);
  expect(draw(500, plate)).toEqual(safe);
});

it('keeps the diagonal lane square-ended, brightens only the locked rim and drops shattered plates', () => {
  const safe = draw(260, plate), lock = draw(260, { ...plate, flash: true });
  expect(lock).toHaveLength(safe.length);
  let brighter = 0;
  for (const [i, part] of lock.entries()) {
    const [, x, y, w, h, angle, ink] = part;
    const original = safe[i]!;
    if (ink !== original[6]) {
      expect(ink).toBeGreaterThan(original[6]);
      expect(Math.min(w, h)).toBeLessThan(0.2);
      brighter++;
    }
    for (const a of [-w / 2, w / 2]) for (const b of [-h / 2, h / 2]) {
      const dx = x - 2 + a * Math.cos(angle) - b * Math.sin(angle);
      const dy = y - 3 + a * Math.sin(angle) + b * Math.cos(angle);
      expect(Math.abs(dx * 0.6 + dy * 0.8 - 2.5)).toBeLessThanOrEqual(2.500001);
      expect(Math.abs(dy * 0.6 - dx * 0.8)).toBeLessThanOrEqual(plate.r + 1e-6);
    }
  }
  expect(brighter).toBeGreaterThan(0);
  expect(draw(261)).toHaveLength(0);
});
