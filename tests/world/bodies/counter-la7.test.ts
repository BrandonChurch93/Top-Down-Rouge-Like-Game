import { expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { counterLA7 } from '../../../src/world/bodies/counter-la7';
import { FLAG } from '../../../src/world/sheets/words';
import { enter, lordFixture, tick, toPhase, untilStep } from '../../sim/boss/lords/helpers';
import { inRange, toTell } from '../../sim/boss/lords/lord-suite';
import { recorder } from '../marks/raster';

it.each([[1, 'G3'], [2, 'G5'], [3, 'G8']] as const)(
  'phase %i: only the real %s open recovery breathes and lifts through the bonus cutoff', (phase, card) => {
    const f = lordFixture({ land: 7 });
    const queen = enter(f);
    toPhase(f, phase);
    toTell(f, card, () => inRange(f));
    untilStep(f, 'recovery', card);
    const fight = f.state.boss!;
    const key = 'field-la7/' + queen.body + (phase === 1 ? '' : '_phase' + phase) + '_open';
    const scene = new SceneModel();
    const start = f.state.clock.tick, end = fight.openUntil;
    expect(fight.open).toBe(true);
    const moves: number[] = [];
    let frozen = 0;
    while (f.state.clock.tick <= end + 10) {
      scene.tick(f.state, []);
      const rows = scene.list(f.state, 1).filter(v => v.kind === 'enemy' && v.look === queen.body);
      const q = rows.find(v => v.id === queen.id)!;
      const sink = recorder(0, f.state.clock.tick).sink;
      const draw = (v = q, w = 1) => counterLA7(v, sink, key, v.x, v.y, w, 1, 0);
      for (const copy of rows.filter(v => v.pale !== undefined)) expect(draw(copy)).toBeUndefined();
      if (!fight.open) {
        expect(draw()).toBeUndefined();
        break;
      }
      if (q.flags & FLAG.stunned) {
        frozen++;
        expect(draw()).toBeUndefined();
      } else {
        const bend = draw()!;
        expect(bend, [q.state, q.card, q.picture, q.flags].join('/')).toBeDefined();
        expect(bend.to).toBeLessThan(bend.from);
        expect(bend.from).toBeLessThan(0);
        if (!moves.length) {
          expect(draw(q, -1)!.dx).toBeCloseTo(-bend.dx);
          expect(draw({ ...q, flags: q.flags | FLAG.reduceMotion })).toBeUndefined();
          expect(draw({ ...q, deadAt: start })).toBeUndefined();
          expect(draw({ ...q, flags: 0 })).toBeUndefined();
          expect(draw({ ...q, pale: .6 })).toBeUndefined();
        }
        moves.push(bend.dy);
      }
      if (f.state.clock.tick === start + 5) queen.stunUntil = f.state.clock.tick + 5;
      tick(f);
    }
    expect(frozen).toBeGreaterThan(0);
    expect(f.state.clock.tick).toBe(end + frozen);
    expect(moves).toHaveLength(end - start);
    expect(moves[0]).toBeGreaterThan(0);
    expect(Math.abs(moves[Math.round(moves.length * .55)]!)).toBeLessThan(.01);
    expect(moves.at(-1)).toBeLessThan(-.08);
  });
