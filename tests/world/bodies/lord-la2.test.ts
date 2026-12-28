import { expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { lordBendLA2 } from '../../../src/world/bodies/lord-la2';
import { FLAG } from '../../../src/world/sheets/words';
import { enter, hazards, lordFixture, rideRound, tick, untilStep } from '../../sim/boss/lords/helpers';
import { toTell } from '../../sim/boss/lords/lord-suite';
import { recorder } from '../marks/raster';

it('snaps the Warden’s wrist on the sole live Root Snare tick, not at strike entry', () => {
  const f = lordFixture({ land: 2 });
  const lord = enter(f);
  toTell(f, 'W3', () => rideRound(f, 4, 0));
  untilStep(f, 'strike', 'W3');
  const model = new SceneModel();
  let snapped = false;
  do {
    model.tick(f.state, []);
    const row = model.list(f.state, 0).find(i => i.kind === 'enemy' && i.id === lord.id)!;
    const key = 'field-la2/' + row.look + '_strike';
    const sink = recorder(0, f.state.clock.tick).sink;
    const bend = (flags: number) => lordBendLA2({ ...row, flags }, sink, key, 0, 0, 320, 234, 0);
    const wrist = bend(row.flags)!;
    if (hazards(f).some(h => h.phase === 'live')) {
      expect(wrist.dy).toBeLessThan(-10);
      expect(bend(row.flags | FLAG.open)).toBeUndefined();
      expect(bend(row.flags | FLAG.reduceMotion)).toBeUndefined();
      snapped = true;
    } else if (!snapped) {
      expect(wrist.dy).toBeGreaterThan(10);
    }
    tick(f);
  } while (!snapped && lord.act?.state === 'strike');
  expect(snapped).toBe(true);
});
