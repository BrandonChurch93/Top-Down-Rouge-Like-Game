import { expect, it } from 'vitest';
import { bendWeight } from '../../../src/scenes/level/bend';
import { lordBendLA8 } from '../../../src/world/bodies/lord-la8';
import { FLAG } from '../../../src/world/sheets/words';
import { enter, hazards, lordFixture, own, rideTo, tick, toPhase, untilStep } from '../../sim/boss/lords/helpers';
import { item, recorder } from '../marks/raster';

it('lifts between the actual Marble Sentence pairs and each live Edict of the Phase II fight', () => {
  const f = lordFixture({ land: 8 });
  const actor = enter(f);
  const ring = f.state.boss!.ring!;
  rideTo(f, { x: ring.x+ring.r/3, y: ring.y });
  toPhase(f, 2);
  const look = 'enemy_la8_the_dawn_archon';
  function draw(flags = 0) {
    const act = actor.act!;
    const body = item('enemy', { look, form: 'boss', picture: own(f).phase, flags,
      state: own(f).step, card: act.card, stateSince: act.since, until: act.until });
    const key = 'field-la8/'+look+'_phase2_'+(act.state === 'tell' ? 'tell' : 'strike');
    return lordBendLA8(body, recorder(0, f.state.clock.tick).sink, key, 0, 0, 1, 1, 0);
  }
  for (const card of ['R4', 'R5']) {
    untilStep(f, 'tell', card);
    expect(draw()).toBeDefined();
    expect(draw(FLAG.reduceMotion)).toBeUndefined();
    untilStep(f, 'strike', card);
    expect(draw(FLAG.open)).toBeUndefined();
    const transitions: number[] = [];
    const end = actor.act!.until;
    while (f.state.clock.tick < end) {
      const live = hazards(f).filter(h => h.phase === 'live');
      const bend = draw()!;
      expect(bendWeight(bend, 0)).toBe(0);
      expect(bend.dy > 0).toBe(live.length !== 0);
      const side = live.length ? Math.sign(bend.dx) : 2;
      if (side !== transitions.at(-1)) transitions.push(side);
      tick(f);
    }
    expect(transitions).toEqual(card === 'R4' ? [-1, 2, 1] : [-1, 2, 1, 2, 0, 2]);
    expect(draw()).toBeUndefined();
  }
});
