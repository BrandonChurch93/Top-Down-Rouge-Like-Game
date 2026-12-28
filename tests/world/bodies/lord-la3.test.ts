import { expect, it } from 'vitest';
import { lordBendLA3 } from '../../../src/world/bodies/lord-la3';
import { FLAG } from '../../../src/world/sheets/words';
import { enter, hazards, lordFixture, tick, toPhase, untilStep } from '../../sim/boss/lords/helpers';
import { inRange, toTell } from '../../sim/boss/lords/lord-suite';
import { item, recorder } from '../marks/raster';

it.each([['B2', 2], ['B3', 1], ['B3', 2], ['B3', 3], ['B4', 2], ['B6', 3]] as const)(
  '%s follows the Baron clock in phase %i without carrying into recovery', (card, picture) => {
    const f = lordFixture({ land: 3 });
    const boss = enter(f);
    toPhase(f, picture);
    toTell(f, card, () => inRange(f));
    const base = 'field-la3/enemy_la3_the_drowned_baron' + (picture === 1 ? '' : '_phase' + picture);
    const draw = (flags = 0, face = 1) => {
      const a = boss.act!;
      const body = item('enemy', { picture, flags, card: a.card, state: a.state, stateSince: a.since, until: a.until });
      return lordBendLA3(body, recorder(0, f.state.clock.tick).sink, base + '_' + a.state, 0, 0, 320 * face, 223, 0);
    };
    expect(draw(FLAG.reduceMotion)).toBeUndefined();
    expect(draw(FLAG.open)).toBeUndefined();
    while (f.state.clock.tick < boss.act!.until - 1) tick(f);
    const loaded = draw()!;
    untilStep(f, 'strike', card);
    const first = draw()!;
    expect(draw(0, -1)!.dx).toBeCloseTo(-first.dx);
    if (card === 'B2') expect(first.dx).toBeGreaterThan(loaded.dx);
    if (card === 'B4' || card === 'B6') expect(first.dy).toBeLessThan(loaded.dy);
    let last = first, far = false, lull = false;
    while (boss.act?.state === 'strike') {
      const now = draw()!;
      if (card === 'B3') {
        const jet = hazards(f).find(h => h.phase === 'live');
        if (!jet) {
          expect(now.dy).toBeGreaterThan(0);
          lull = true;
        } else if (jet.own['part'] === 'near') expect(now.dy).toBeLessThan(0);
        else if (!far) {
          expect(lull).toBe(true);
          expect(now.dx).toBeGreaterThan(last.dx);
          far = true;
        }
      }
      last = now;
      tick(f);
    }
    if (card === 'B3') expect(far).toBe(true);
    if (card === 'B2') expect(last.dx).toBeLessThan(0);
    if (card === 'B4') expect(last.dy).toBeLessThan(first.dy);
    if (card === 'B6') expect(last.dy).toBeGreaterThan(first.dy);
    expect(draw()).toBeUndefined();
  });
