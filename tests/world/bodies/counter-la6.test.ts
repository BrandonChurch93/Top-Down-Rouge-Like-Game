import { expect, it } from 'vitest';
import { bendWeight } from '../../../src/scenes/level/bend';
import { SceneModel } from '../../../src/scenes/level/model';
import { counterLA6 } from '../../../src/world/bodies/counter-la6';
import { FLAG } from '../../../src/world/sheets/words';
import { enter, lordFixture, tick, toPhase, untilStep } from '../../sim/boss/lords/helpers';
import { recorder } from '../marks/raster';

it('breathes and picks up only through actual Monarch openings, including the last bonus tick', () => {
  const f = lordFixture({ land: 6, rider: false }), scene = new SceneModel();
  const boss = enter(f);
  function draw() {
    scene.tick(f.state, []);
    const row = scene.list(f.state, 1).find(r => r.kind === 'enemy' && r.id === boss.id)!;
    const key = 'field-la6/' + row.look + (row.picture ? '_phase' + row.picture : '') + '_open';
    const sink = recorder(0, f.state.clock.tick).sink;
    const bend = (actor = row, width = 320, cut = key) => counterLA6(actor, sink, cut, 0, 0, width, 166, 0);
    const b = bend();
    if (b) {
      expect(bendWeight(b, -20)).toBe(0);
      expect(bend(row, -320)!.dx).toBeCloseTo(-b.dx);
      expect(bend(row, 320, key.slice(0, -5))).toBeUndefined();
      expect(bend({ ...row, flags: row.flags | FLAG.stunned })).toBeUndefined();
      expect(bend({ ...row, flags: row.flags | FLAG.reduceMotion })).toBeUndefined();
      expect(bend({ ...row, deadAt: f.state.clock.tick })).toBeUndefined();
    }
    return b;
  }
  for (const [phase, card] of [[1, 'A4'], [2, 'A3'], [3, 'A7']] as const) {
    toPhase(f, phase);
    if (phase > 1) {
      untilStep(f, 'recovery', 'A4');
      expect(f.state.boss!.open).toBe(false);
      expect(draw()).toBeUndefined();
    }
    untilStep(f, 'recovery', card);
    const frames = [];
    expect(f.state.boss!.open).toBe(true);
    const act = boss.act!;
    while (f.state.boss!.open) {
      const b = draw();
      expect(b, card).toBeDefined();
      frames.push(b!);
      tick(f);
    }
    expect(frames).toHaveLength(act.until - act.since);
    const start = frames[0]!, breath = frames[Math.round(frames.length*.55)]!;
    const guard = frames[Math.round(frames.length*.9)]!;
    expect(Math.sign(start.dx)).toBe(card === 'A3' ? -1 : 1);
    expect(breath.dy).toBeLessThan(start.dy);
    expect(guard.dy).toBeGreaterThan(breath.dy);
    expect(frames.at(-1)!.dy).toBeLessThan(breath.dy);
    expect(draw()).toBeUndefined();
  }
});
