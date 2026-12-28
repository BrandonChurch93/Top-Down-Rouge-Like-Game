import { expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { travelBendLA6 } from '../../../src/world/bodies/travel-la6';
import { FLAG } from '../../../src/world/sheets/words';
import { bossFixture, enter, rideRound, tick } from '../../sim/boss/helpers';
import { recorder } from '../marks/raster';

it('gives only travelling Citadel cuts a stride, including the separately moving Forge twins', () => {
  const walked = new Set<string>();
  for (const [level, index] of [['LA6.7', 0], ['LA6.2', 1], ['LA6.3', 0], ['LA6.3', 1], ['LA6.3', 2]] as const) {
    const f = bossFixture({ level });
    const boss = enter(f, index);
    const model = new SceneModel();
    const forge = level === 'LA6.7';
    for (let i = 0; i < f.ctx.ticks(15); i++) {
      if (level === 'LA6.3' && index === 0) rideRound(f, 2, 0);
      tick(f);
      model.tick(f.state, f.ctx.takeEvents());
      const { sink } = recorder(0, f.state.clock.tick + .5);
      for (const row of model.list(f.state, .5)) {
        if (row.kind !== 'enemy' || row.look !== boss.body) continue;
        const name = row.look + (forge ? row.form === 'part' ? '_hammer' : '_cannon' : '');
        const key = (row.picture === 2 ? 'field-la6-dread/' : 'field-la6/') + name;
        const bend = (actor = row, width = 1, cut = key) => travelBendLA6(actor, sink, cut, 0, 0, width, 1, 0);
        if (row.card || !row.speed || row.state === 'entry') {
          expect(bend()).toBeUndefined();
          continue;
        }
        if (walked.has(name)) continue;
        const step = bend();
        expect(step, key + ' ' + row.state).toBeDefined();
        const other = row.picture === 2 ? 1 : 2;
        const mirrored = bend({ ...row, picture: other }, -1, (other === 2 ? 'field-la6-dread/' : 'field-la6/') + name);
        expect(mirrored).toEqual({ ...step, dx: -step!.dx });
        expect(bend({ ...row, flags: row.flags | FLAG.reduceMotion })).toBeUndefined();
        expect(bend({ ...row, flags: row.flags | FLAG.stunned })).toBeUndefined();
        expect(bend({ ...row, speed: 0 })).toBeUndefined();
        expect(bend({ ...row, state: 'strike' })).toBeUndefined();
        expect(travelBendLA6(row, recorder(0, sink.now! + 5).sink, key, 0, 0, 1, 1, 0)).not.toEqual(step);
        walked.add(name);
      }
      if (walked.has(boss.body) || (forge && walked.has(boss.body + '_cannon') && walked.has(boss.body + '_hammer'))) break;
    }
  }
  expect(walked.size, [...walked].join(', ')).toBe(6);
});
