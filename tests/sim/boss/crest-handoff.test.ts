import { expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { bossFixture, enter, hookMeasure, rideRound, tick, untilPhase } from './helpers';
import { fightOf } from './role-helpers';

for (const attack of ['warcry', 'quake'] as const) {
  it(`hands only the live ${attack} band fills to the land crest painter`, () => {
    const cry = attack === 'warcry';
    const { level, fight } = cry ? { level: 'LA6.2' as const, fight: 0 } : fightOf('Breaker', false, 8);
    const f = bossFixture({ level });
    enter(f, fight);
    if (cry) rideRound(f, hookMeasure('When', 'L') / 2, Math.PI);
    const scene = new SceneModel();
    const list = () => {
      scene.tick(f.state, []);
      return scene.list(f.state, 0);
    };
    untilPhase(f, 'tell', attack);
    const card = cry ? 'G1' : 'B3';
    const preview = list();
    expect(preview.some(it => it.card === card && it.form === 'tell')).toBe(true);
    expect(preview.filter(it => it.crestLand !== undefined)).toHaveLength(0);

    untilPhase(f, 'strike', attack);
    const bands = f.state.hazards.filter(h => h.owner === 'boss' && h.card === card && h.phase === 'live');
    expect(bands).toHaveLength(cry ? 1 : 4);
    const live = list();
    const fills = live.filter(it => it.kind === 'hazard' && it.form === 'live' && !it.line && !it.edges &&
      !it.seen && bands.some(h => h.id === it.id));
    expect(fills.map(it => it.id).sort()).toEqual(bands.map(h => h.id).sort());
    const tagged = live.filter(it => it.crestLand !== undefined);
    expect.soft(tagged.map(it => [it.id, it.crestLand])).toEqual(
      fills.map(it => [it.id, cry ? 'LA6' : 'LA8']));
    for (const item of tagged) expect(fills).toContain(item);

    const end = bands[0]!.endAt;
    while (f.state.clock.tick < end) tick(f);
    expect(list().filter(it => it.crestLand !== undefined)).toHaveLength(0);
  }, 30_000);
}
