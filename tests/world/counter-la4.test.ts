import { expect, it } from 'vitest';
import { SceneModel } from '../../src/scenes/level/model';
import { counterLA4 } from '../../src/world/bodies/counter-la4';
import { lineNumber } from '../../src/world/bodies/plan';
import { FLAG } from '../../src/world/sheets/words';
import { enter, lordFixture, tick, toPhase, until } from '../sim/boss/lords/helpers';
import { inRange, toTell } from '../sim/boss/lords/lord-suite';
import { recorder } from './marks/raster';

it.each([[1, 'D2'], [2, 'D1'], [3, 'D7']] as const)(
  'breathes on the phase %i open cut after %s and lifts before the bonus ends', (phase, card) => {
    const f = lordFixture({ land: 4 });
    const body = enter(f);
    const { state, ctx } = f;
    const scene = new SceneModel();
    const key = 'field-la4/enemy_la4_pharaoh_of_dust' + (phase === 1 ? '' : '_phase' + phase) + '_open';
    const read = () => {
      state.run.gateTick = state.clock.tick;
      scene.tick(state, ctx.takeEvents());
      return scene.list(state, 0).find(x => x.kind === 'enemy' && x.id === body.id)!;
    };
    if (phase !== 1) toPhase(f, phase);
    toTell(f, card, () => inRange(f));
    until(f, () => body.act?.state === 'recover', 'release ends');
    const start = { ...read() };
    expect(start.flags & FLAG.open).toBeTruthy();
    expect(start.card).toBe(card);
    const at = state.clock.tick, span = state.boss!.openUntil - at;
    const draw = (now: number, row = start, cut = key, w = 1) =>
      counterLA4(row, recorder(0, now).sink, cut, 0, 0, w, 1, 0);
    const exposed = draw(at)!;
    expect(exposed.from).toBeLessThan(0);
    expect(exposed.to).toBeLessThan(exposed.from);
    expect(draw(at, start, key, -1)).toEqual({ ...exposed, dx: -exposed.dx });
    expect(draw(at, start, key.slice(0, -5))).toBeUndefined();
    expect(draw(at, { ...start, flags: start.flags & ~FLAG.open })).toBeUndefined();
    expect(draw(at, { ...start, flags: start.flags | FLAG.reduceMotion })).toBeUndefined();
    expect(draw(at, { ...start, deadAt: at })).toBeUndefined();
    expect(draw(at, { ...start, state: 'strike' })).toBeUndefined();
    const breath = draw(at + span * lineNumber('lord_open_key_2_pct') / 100)!;
    const guard = draw(at + span * lineNumber('lord_open_guard_pct') / 100)!;
    expect(breath.dx * exposed.dx).toBeLessThan(0);
    expect(guard.dy).toBeLessThan(breath.dy);
    expect(draw(at + span - 1)!.dy).toBeLessThan(guard.dy);
    expect(draw(at + span)).toBeUndefined();

    body.stunUntil = at + 4;
    tick(f);
    expect(draw(state.clock.tick, read())).toBeUndefined();
    until(f, () => state.clock.tick === body.stunUntil, 'thaw');
    const resumed = read();
    expect(resumed.until).toBe(at + span + 3);
    expect(draw(state.clock.tick, resumed)).toEqual(draw(at + 1));
    until(f, () => state.clock.tick === at + span + 3, 'bonus ends');
    const closed = read();
    expect(closed.flags & FLAG.open).toBe(0);
    expect(draw(state.clock.tick, closed)).toBeUndefined();
  });
