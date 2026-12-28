import { expect, it } from 'vitest';
import type { WorldItem } from '../../../src/contracts/world';
import { SceneModel } from '../../../src/scenes/level/model';
import { hazard } from '../../../src/world/marks/paint';
import { makeBed } from '../../sim/enemies/driver';
import { pairAtItsStart } from '../../sim/enemies/pair-start';
import { recorder } from './raster';

function ink(row: WorldItem, now: number) {
  const { sink, parts } = recorder(.01, now);
  hazard(row, sink);
  return parts.length;
}

it.each([
  ['LA2.4', 'enemy_la2_briar_thrall', 'Raking Pair, elite Swarmer'],
  ['LA1.4', 'enemy_la1_gargoyle_hound', 'Crossing Pair, elite Pack Flanker'],
] as const)('%s draws %s on each actual lock, never on the forecast', (level, body, name) => {
  const bed = makeBed(4, undefined, level);
  const { state } = bed;
  const { x, y } = state.rider.pos;
  const foe = bed.put(body, 'elite', { x: x + .55, y: y + .25 });
  const crossing = name.startsWith('Crossing');
  if (crossing) pairAtItsStart(bed, foe);
  const scene = new SceneModel(), tells = new Set<number>(), strikes = new Set<number>();
  for (let n = 0; n < 240 && strikes.size < 2; n++) {
    bed.step();
    scene.tick(state, bed.events.splice(0));
    const hit = state.hazards.find(h => h.ownerId === foe.id && h.card === name);
    if (!hit || (hit.phase !== 'live' && hit.phase !== 'tell')) continue;
    const seen = hit.phase === 'live' ? strikes : tells;
    if (seen.has(hit.liveAt)) continue;
    seen.add(hit.liveAt);
    const row = scene.list(state, .5).find(q => q.kind === 'hazard' && q.id === hit.id && !q.line && !q.edges)!;
    expect(row.card).toBe(name);
    const now = state.clock.tick + .5;
    const base = ink({ ...row, card: undefined }, now);
    if (hit.phase === 'tell') {
      expect(ink(row, now)).toBe(base);
      continue;
    }
    if (crossing) expect(row.liveBox).toBeDefined();
    else expect(row.contactLand).toBe('LA2');
    expect(ink(row, now)).toBeGreaterThan(base);
  }
  expect(strikes.size).toBe(2);
  expect(strikes).toEqual(tells);
});
