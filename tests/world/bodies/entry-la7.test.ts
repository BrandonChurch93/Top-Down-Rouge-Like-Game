import { expect, it } from 'vitest';
import type { WorldItem } from '../../../src/contracts/world';
import { levels } from '../../../src/data/index';
import { entryBendLA7 } from '../../../src/world/bodies/entry-la7';
import { FLAG } from '../../../src/world/sheets/words';
import { bossFixture, enter, tick } from '../../sim/boss/helpers';
import { item, recorder } from '../marks/raster';

it.each(['Breaker', 'Marksman', 'Bombardier', 'Skylord', 'Warlord', 'Runner'])(
  'keeps the %s entrance on its real Glade entry interval for both cuts', role => {
    for (const strong of [false, true]) {
      const level = levels.find(l => l.number === 7)!.levels.find(l =>
        l.fights.some(v => v.role === role && !!v.strongerForm === strong))!;
      const f = bossFixture({ level: `LA7.${level.level}` });
      const e = enter(f, level.fights.findIndex(v => v.role === role && !!v.strongerForm === strong));
      const key = (strong ? 'field-la7-dread/' : 'field-la7/') + e.body;
      const entry = e.act!;
      function draw(patch: Partial<WorldItem> = {}, face = 1) {
        const act = e.act!;
        const body = item('enemy', { form: e.form, look: e.body, state: f.state.boss!.pose,
          card: act.card, pose: e.pose, since: e.onScreenTick, stateSince: act.since, until: act.until, ...patch });
        return entryBendLA7(body, recorder(0, f.state.clock.tick).sink, key, 0, 0, face, 1, 0);
      }
      expect(f.state.boss!.pose).toBe('entry');
      const first = draw()!;
      expect(first.from).toBeLessThan(0);
      expect(draw({}, -1)!.dx).toBeCloseTo(-first.dx);
      for (const flags of [FLAG.stunned, FLAG.reduceMotion, FLAG.untargetable, FLAG.leaving])
        expect(draw({ flags })).toBeUndefined();
      expect(draw({ pale: .4 })).toBeUndefined();
      expect(draw({ pose: 'out' })).toBeUndefined();
      expect(draw({ deadAt: f.state.clock.tick })).toBeUndefined();
      const beats = new Set<number>();
      while (f.state.clock.tick < entry.until) {
        const pose = draw()!;
        expect(pose.to).toBeLessThan(pose.from);
        if (f.state.clock.tick > entry.since) expect(draw({ since: f.state.clock.tick })).toBeUndefined();
        beats.add(Math.sign(pose.dx));
        tick(f);
      }
      expect(beats.size).toBeGreaterThan(1);
      expect(draw()).toBeUndefined();
      expect(draw({ state: 'entry', stateSince: entry.since, until: entry.until })).toBeUndefined();
    }
  });
