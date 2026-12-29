import { expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { eliteNumber } from '../../../src/sim/enemies/elites/index';
import { jarlCore } from '../../../src/world/marks/jarl-core';
import { cardOf, hazard } from '../../../src/world/marks/paint';
import { recorder } from './raster';
import { makeEliteBed, runOut, start } from '../../sim/enemies/elites/bed';

it('double-notches the five veteran rays after the wave and frees the axe as they fly', () => {
  const heading = 'Glacial Cleave, Frost Giant Jarl';
  const bed = makeEliteBed('Frost Giant Jarl', false, true);
  bed.rider(1.4, 0);
  const scene = new SceneModel(), warned = new Set<number>(), cleared = new Set<number>();
  const at = start(bed, heading);
  const seen = runOut(bed, at, () => {
    scene.tick(bed.state, []);
    for (const row of scene.list(bed.state, 1)) {
      if (row.kind !== 'hazard' || row.card !== heading || row.edges || row.line) continue;
      const card = cardOf(row);
      if (card.kind !== 'lane') continue;
      const now = bed.state.clock.tick;
      const { sink, parts } = recorder(.01, now);
      hazard(row, sink);
      const bites = parts.filter(p => p.shape === 'tri' && (p.colour === 0xe1f7ff || p.colour === 0x83bbd4));
      if (row.form === 'tell') {
        expect(bites).toHaveLength(2);
        warned.add(row.id);
      } else if (row.form === 'live') {
        expect(bites).toHaveLength(0);
        if (Math.hypot(card.x - eliteNumber(heading, 'ahead_L'), card.y) > 1) cleared.add(row.id);
      }
    }
  });
  const band = seen.laid.find(m => m.form === 'band')!;
  expect(seen.laid.filter(m => m.form === 'shot').every(m => m.at >= band.endAt)).toBe(true);
  expect(warned.size).toBe(5);
  expect(cleared).toEqual(warned);
});

it('keeps only the ice fracture when the moving rider spends the veteran axe hit on contact', () => {
  const heading = 'Glacial Cleave, Frost Giant Jarl';
  const bed = makeEliteBed('Frost Giant Jarl', true, true);
  bed.rider(-1.6, 1.2);
  const scene = new SceneModel();
  start(bed, heading);
  const core = bed.hazards().find(h => h.shape.kind === 'circle')!;
  if (core.shape.kind !== 'circle') throw new Error('missing axe core');
  const { x, y, r } = core.shape;
  while (bed.state.clock.tick < core.endAt) {
    const prev = bed.state.rider.pos;
    bed.rider(prev.x + .016, prev.y - .012);
    bed.state.rider.prev = prev;
    bed.step();
    scene.tick(bed.state, []);
    const now = bed.state.clock.tick;
    if (now < core.liveAt) continue;
    const actual = recorder(.01, now), expected = recorder(.01, now);
    for (const item of scene.list(bed.state, 1)) {
      if (item.kind === 'hazard' && item.card === heading) hazard(item, actual.sink);
    }
    jarlCore(expected.sink, x, y, r, (now - core.liveAt) / (core.endAt - core.liveAt));
    expect(actual.parts).toEqual(expected.parts);
  }
  expect(bed.hits.map(h => h.class)).toEqual(['Heavy']);
});

it('confines the ice break to the real Glacial Cleave core before the wave and splinters', () => {
  const heading = 'Glacial Cleave, Frost Giant Jarl';
  const bed = makeEliteBed('Frost Giant Jarl');
  bed.rider(eliteNumber(heading, 'range_L') / 2, 0);
  const scene = new SceneModel();
  const at = start(bed, heading);
  const ticks: number[] = [];
  const seen = runOut(bed, at, () => {
    scene.tick(bed.state, []);
    for (const it of scene.list(bed.state, 0)) {
      if (it.kind !== 'hazard' || it.form !== 'live' || it.line || it.edges || it.seen === 'spent' ||
          it.card !== heading) continue;
      const card = cardOf(it);
      if (card.kind !== 'round' || card.hole !== 0) continue;
      const h = bed.hazards().find(h => h.id === it.id)!;
      expect(h.own['form']).toBe('disk');
      expect(h.shape).toEqual({ kind: 'circle', x: card.x, y: card.y, r: card.r });
      const age = bed.state.clock.tick - it.liveAt!;
      let calls = 0;
      jarlCore({
        picture() { throw new Error('unexpected sprite'); },
        add(kind, x, y, w, h) {
          const extent = kind === 'disc' ? Math.max(w, h) : Math.hypot(w, h) / 2;
          expect(Math.hypot(x - card.x, y - card.y) + extent).toBeLessThan(card.r);
          calls++;
        },
      }, card.x, card.y, card.r, age / (it.endAt! - it.liveAt!));
      expect(calls).toBeGreaterThan(0);
      ticks.push(bed.state.clock.tick);
    }
  });
  const [core, wave] = seen.laid;
  expect(ticks).toEqual(Array.from({ length: wave!.liveAt - core!.liveAt }, (_, i) => core!.liveAt + i));
});
