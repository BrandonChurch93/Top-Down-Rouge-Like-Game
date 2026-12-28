import { expect, it } from 'vitest';
import type { WorldItem } from '../../../src/contracts/world';
import { bendWeight } from '../../../src/scenes/level/bend';
import { blankItem } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { vulnerableLA5 } from '../../../src/world/bodies/vulnerable-la5';
import { platformPose } from '../../../src/world/platform-crew';
import { FLAG } from '../../../src/world/sheets/words';
import { at, bossFixture, enter, hit, rideTo, ticks, until } from '../../sim/boss/helpers';
import { fightOf } from '../../sim/boss/role-helpers';
import { recorder } from '../marks/raster';

it('rattles the Mammoth pennants on a flank counter and rights them before the real stand expires', () => {
  for (const dread of [false, true]) {
    const where = fightOf('Warlord', dread, 5);
    const f = bossFixture({ level: where.level }), scene = new SceneModel();
    const body = enter(f, where.fight), fight = f.state.boss!;
    until(f, () => platformPose(fight) === 'exposed', 'platform recovery');
    const dir = body.act!.dir;
    rideTo(f, at(body.pos, Math.atan2(dir.y, dir.x) + Math.PI, 2));
    hit(f, 1);
    expect(fight.open).toBe(true);
    const draw = (advance: number) => {
      ticks(f, advance);
      scene.tick(f.state, f.ctx.takeEvents());
      const row = scene.list(f.state, 1).find(r => r.kind === 'enemy' && r.id === body.id)!;
      const key = (dread ? 'field-la5-dread/' : 'field-la5/') + row.look + '_open';
      return vulnerableLA5(row, recorder(0, f.state.clock.tick).sink, key, 0, 0, 320, 247, 0);
    };
    const first = draw(0)!;
    expect(first).toBeDefined();
    expect(bendWeight(first, 66-247)).toBe(0);
    expect(bendWeight(first, 68-247)).toBe(0);
    expect(bendWeight(first, -10)).toBe(0);
    const middle = draw(Math.floor((fight.openUntil - f.state.clock.tick)/2))!;
    expect(middle.dx).not.toBeCloseTo(first.dx);
    const last = draw(fight.openUntil - f.state.clock.tick - 1)!;
    expect(last.dy).toBeLessThan(middle.dy);
    expect(draw(1)).toBeUndefined();
  }
});

it('recovers the club, broken bow and jammed barrel without sliding the feet or borrowing a normal opening', () => {
  for (const name of ['avalanche_ettin', 'frostbow_draugr', 'icebound_mortarman']) {
    const look = 'enemy_la5_' + name;
    const state = name === 'avalanche_ettin' ? 'quarrel' : 'beat';
    const actor = { ...blankItem(), look, form: 'boss', flags: FLAG.open, state, stateSince: 40, until: 140 };
    const draw = (now: number, w = 284, item: WorldItem = actor) =>
      vulnerableLA5(item, recorder(0, now).sink, 'field-la5/' + look + '_open', 0, 0, w, 320, 0);
    const stagger = draw(90)!;
    expect(bendWeight(stagger, -32)).toBe(0);
    expect(draw(90, -284)!.dx).toBeCloseTo(-stagger.dx);
    expect(draw(139)!.dy).toBeLessThan(stagger.dy);
    expect(draw(140)).toBeUndefined();
    expect(draw(90, 284, { ...actor, state: 'opening' })).toBeUndefined();
    for (const flag of [FLAG.stunned, FLAG.reduceMotion]) {
      expect(draw(90, 284, { ...actor, flags: FLAG.open | flag })).toBeUndefined();
    }
  }
});
