import { expect, it } from 'vitest';
import { bendWeight } from '../../../src/scenes/level/bend';
import { SceneModel } from '../../../src/scenes/level/model';
import { ticksOf } from '../../../src/sim/contract/ticks';
import { lordBendLA8 } from '../../../src/world/bodies/lord-la8';
import { FLAG } from '../../../src/world/sheets/words';
import { enter, hazards, kit, lordFixture, own, rideTo, tick, ticks, toGate, toPhase, untilStep, warn } from '../../sim/boss/lords/helpers';
import { item, recorder } from '../marks/raster';

it('marches only the harmless gate distance, then squares and kneels on the two protected breaks', () => {
  const f = lordFixture({ land: 8 }), scene = new SceneModel();
  warn(f);
  function draw() {
    scene.tick(f.state, []);
    const body = scene.list(f.state, 1).find(o => o.kind === 'enemy' && o.id === f.state.boss!.enemyId)!;
    const key = 'field-la8/'+body.look+(body.picture ? '_phase'+body.picture : '');
    const sink = recorder(0, f.state.clock.tick).sink;
    const bend = (w: number, flags = body.flags) => lordBendLA8({ ...body, flags }, sink, key, 0, 0, w, 1, 0);
    expect(bend(1, body.flags | FLAG.reduceMotion)).toBeUndefined();
    expect(bend(1, body.flags & ~FLAG.untargetable)).toBeUndefined();
    const right = bend(1)!;
    expect(bendWeight(right, -.1)).toBe(0);
    expect(bend(-1)!.dx).toBeCloseTo(-right.dx);
    return right;
  }
  const k = kit(f);
  expect(draw().dx).toBeGreaterThan(0);
  ticks(f, Math.round(f.state.boss!.warningUntil*k.marchStepL/(k.ringR-k.bodyR-k.standL)));
  expect(draw().dx).toBeLessThan(0);
  untilStep(f, 'tell', 'R1');
  for (const phase of [2, 3]) {
    toGate(f);
    const start = draw();
    ticks(f, ticksOf(.85));
    const mid = draw();
    ticks(f, ticksOf(.85));
    const set = draw();
    ticks(f, ticksOf(.3)-1);
    const last = draw();
    if (phase === 2) {
      expect(start.dy).toBeGreaterThan(mid.dy);
      expect(Math.abs(set.dx)).toBeLessThan(Math.abs(mid.dx));
    } else {
      expect(mid.dx).toBeLessThan(start.dx);
      expect(set.dy).toBeGreaterThan(mid.dy);
      expect(mid.dy).toBeGreaterThan(start.dy);
    }
    expect(Math.abs(last.dy)).toBeLessThan(Math.abs(set.dy));
    tick(f);
    expect(own(f).step).toBe('tell');
  }
});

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
