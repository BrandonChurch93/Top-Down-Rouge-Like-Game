import { expect, it } from 'vitest';
import { bendWeight } from '../../../src/scenes/level/bend';
import { recoilChart } from '../../../src/scenes/level/recoil';
import { SceneModel } from '../../../src/scenes/level/model';
import { counterLA3 } from '../../../src/world/bodies/counter-la3';
import { FLAG } from '../../../src/world/sheets/words';
import { enter, lordFixture, tick, toPhase, until } from '../../sim/boss/lords/helpers';
import { inRange } from '../../sim/boss/lords/lord-suite';
import { recorder } from '../marks/raster';

it.each([[1, 'B1', .28], [2, 'B2', .08], [3, 'B5', .35]] as const)(
  'phase %i: %s breathes over its footing and picks up before the actual open bonus ends', (phase, card, foot) => {
    const f = lordFixture({ land: 3 }), scene = new SceneModel();
    const boss = enter(f);
    toPhase(f, phase);
    until(f, () => { inRange(f); return f.state.boss!.open; }, 'loop-ending opening');
    const key = 'field-la3/enemy_la3_the_drowned_baron' + (phase === 1 ? '' : '_phase' + phase) + '_open';
    const frame = () => {
      scene.tick(f.state, []);
      return scene.list(f.state, 0).find(q => q.kind === 'enemy' && q.id === boss.id)!;
    };
    let body = frame();
    expect(body.card).toBe(card);
    const draw = (changes: Partial<typeof body> = {}, face = 1) =>
      counterLA3({ ...body, ...changes }, recorder(0, f.state.clock.tick).sink, key, 0, 0, face, 1, 0);
    expect(draw({ flags: body.flags & ~FLAG.open })).toBeUndefined();
    expect(draw({ flags: body.flags | FLAG.reduceMotion })).toBeUndefined();
    expect(draw({ heldSince: f.state.clock.tick })).toBeUndefined();
    expect(draw({ deadAt: f.state.clock.tick })).toBeUndefined();
    const beats = [];
    while (f.state.boss!.open) {
      const bend = draw()!;
      expect(bendWeight(bend, -foot)).toBe(0);
      expect(draw({}, -1)!.dx).toBeCloseTo(-bend.dx);
      beats.push(bend);
      tick(f);
      body = frame();
    }
    expect(draw()).toBeUndefined();
    const first = beats[0]!, breath = beats[Math.round(.55 * beats.length)]!;
    const guard = beats[Math.round(.9 * beats.length)]!, last = beats[beats.length - 1]!;
    if (card === 'B5') {
      // The iron stays buried through the heave, then clears the floor
      // on the same painted row as the planted forward boot.
      expect(breath.pins).toBeUndefined();
      const { uvs, positions } = recoilChart(last, 320 / 223, 1, 0, .5, 1);
      const height = (x: number) => {
        const index = uvs.findIndex((u, i) => i % 2 === 0 && u === x / 320 && uvs[i + 1] === 1);
        expect(index).toBeGreaterThanOrEqual(0);
        return positions[index + 1]!;
      };
      expect(height(110)).toBeLessThan(-.05);
      expect(height(225)).toBeCloseTo(0);
    }
    expect(breath.dy).toBeLessThan(first.dy - .07);
    expect(guard.dy).toBeGreaterThan(breath.dy);
    expect(last.dy).toBeLessThan(guard.dy - .1);
    expect((last.dx - guard.dx) * (phase === 2 ? 1 : -1)).toBeGreaterThan(.08);
  });
