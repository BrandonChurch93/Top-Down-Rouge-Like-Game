import { expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { eliteNumber } from '../../../src/sim/enemies/elites/index';
import { jarlCore } from '../../../src/world/marks/jarl-core';
import { cardOf } from '../../../src/world/marks/paint';
import { makeEliteBed, runOut, start } from '../../sim/enemies/elites/bed';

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
