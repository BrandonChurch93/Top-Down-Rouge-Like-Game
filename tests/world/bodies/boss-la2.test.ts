import { expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/settings';
import { ticksOf } from '../../../src/sim/contract/ticks';
import { bossBendLA2 } from '../../../src/world/bodies/boss-la2';
import { item, recorder } from '../marks/raster';

it('times overlapping bow releases, the fresh second lane and the hook crossing on their own clocks', () => {
  const gap = ticksOf(settingNumber('marksman.burst.gap_s'));
  function pose(name: string, card: string, elapsed: number, run?: number, state = 'strike') {
    const look = 'enemy_la2_' + name;
    const row = item('enemy', { form: 'boss', look, card, state, stateSince: 87, until: 87+2*gap+5, run });
    return bossBendLA2(row, recorder(0, 87+elapsed).sink, 'field-la2-dread/'+look+'_'+state, 0, 0, 1, 1, 0);
  }
  const bow = (at: number) => pose('briar_huntmistress', 'M2', at);
  for (const release of [0, gap, 2*gap]) {
    expect(bow(release)!.dx).toBeLessThan(-.10);
    if (release) expect(bow(release-1)!.dx).toBeGreaterThan(0);
  }
  expect(bow(2*gap+5)).toBeUndefined();
  expect(pose('hollow_sentinel', 'B4', gap, 1, 'tell')!.dy)
    .toBeLessThan(pose('hollow_sentinel', 'B4', gap, 0, 'tell')!.dy);
  expect(pose('hollow_sentinel', 'B4', 0, 1, 'wallStun')).toBeUndefined();
  expect(pose('wolfmother_thane', 'W3', 0)!.dy).toBeLessThan(0);
  expect(pose('wolfmother_thane', 'W3', 2*gap)!.dy).toBeGreaterThan(0);
});
