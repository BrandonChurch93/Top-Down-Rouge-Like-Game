import { expect, it } from 'vitest';
import { huntEntry } from '../../../src/world/bodies/hunt-entry';
import { item } from '../marks/raster';

it.each(['enemy_la2_dire_wolf', 'enemy_la7_gloam_hound'])('%s plants low and rises once, even without an on-screen tick', look => {
  const beast = item('enemy', { form: 'helper', look });
  const pose = (huntEntryShare: number) => {
    const row = { ...beast, huntEntry: huntEntryShare };
    return huntEntry(row);
  };
  const low = pose(0)!;
  expect(low.stretch).toBeGreaterThan(.4);
  expect(low.stretch).toBeLessThan(.75);
  expect(pose(.5)!.stretch).toBeGreaterThan(low.stretch);
  expect(pose(.99)!.stretch).toBeCloseTo(1);
  expect(pose(.99)!.lean).toBeCloseTo(0);
  expect(pose(1)).toBeNull();
  expect(huntEntry(beast)).toBeNull();
});

it('leaves ordinary wolves, false figures, other helpers and fallen bodies alone', () => {
  const beast = { ...item('enemy', { form: 'helper', look: 'enemy_la2_dire_wolf' }), huntEntry: 0 };
  for (const row of [
    { ...beast, form: 'regular' }, { ...beast, kind: 'prop' as const },
    { ...beast, look: 'enemy_la2_giant_dire_wolf' }, { ...beast, deadAt: 0 },
    { ...beast, pale: .5 }, { ...beast, state: 'tell' },
  ]) expect(huntEntry(row)).toBeNull();
});
