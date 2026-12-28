import { expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { ticksOf } from '../../../src/sim/contract/ticks';
import { vulnerableLA6 } from '../../../src/world/bodies/vulnerable-la6';
import { FLAG } from '../../../src/world/sheets/words';
import { bossFixture, enter, tick } from '../../sim/boss/helpers';
import { item, recorder } from '../marks/raster';

it('uses the struck Hammer id and clock while Cannon continues the Lob', () => {
  const f = bossFixture({ level: 'LA6.1' });
  const cannon = enter(f, 1), model = new SceneModel();
  const fight = f.state.boss!;
  for (let i = 0; i < f.ctx.ticks(15); i++) {
    tick(f);
    model.tick(f.state, f.ctx.takeEvents());
    if (!fight.openIds?.length) continue;
    const rows = model.list(f.state, .5).filter(r => r.kind === 'enemy');
    const a = rows.find(r => r.id === cannon.id)!;
    const b = rows.find(r => r.id === fight.openIds![0])!;
    expect(b.form).toBe('part');
    expect(b.until! - b.stateSince!).toBe(f.ctx.ticks(1.5));
    const { sink } = recorder(0, f.state.clock.tick + .5);
    const key = 'field-la6/' + a.look;
    const bend = (actor: typeof a, role: string) =>
      vulnerableLA6(actor, sink, key + role + '_open', 0, 0, 320, 247, 0);
    expect(bend(b, '_hammer')).toBeDefined();
    expect(bend(b, '_cannon')).toBeUndefined();
    expect(bend(a, '_cannon')).toBeUndefined();
    return;
  }
  throw new Error('No Crossfire on Hammer');
});

it('settles into each exposed painting then lifts out on its own deadline, never past it', () => {
  for (const [name, role, state, seconds] of [
    ['basalt_behemoth', '', 'recovery', 2], ['ruin_arbalester', '', 'beat', 1.8],
    ['twin_forge_wardens', '_hammer', 'opening', 1.5], ['twin_forge_wardens', '_cannon', 'opening', 1.5],
    ['marshal_of_ruin', '', 'beat', 1.8], ['ashen_tithe_rider', '', 'shied', 1.5],
  ] as const) {
    const look = 'enemy_la6_' + name, stateSince = 101, until = stateSince + ticksOf(seconds);
    const form = role === '_hammer' ? 'part' : 'boss';
    const actor = item('enemy', { look, state, form, stateSince, until, flags: FLAG.open });
    function bend(now: number, row = actor, w = 320, angle = 0) {
      const key = (row.picture === 2 ? 'field-la6-dread/' : 'field-la6/') + row.look + role + '_open';
      return vulnerableLA6(row, recorder(0, now).sink, key, 0, 0, w, 247, angle);
    }
    const held = bend(stateSince + ticksOf(.4))!;
    expect(held.from).toBeLessThan(0);
    expect(held.to).toBeLessThan(held.from);
    expect(bend(stateSince)!.dy).toBeLessThan(held.dy);
    expect(bend(stateSince + ticksOf(.45))).not.toEqual(held);
    const last = bend(until - 1)!;
    expect(last.dy).toBeLessThan(held.dy - 10);
    expect(bend(until - 1, { ...actor, picture: 2 }, -320)).toEqual({ ...last, dx: -last.dx });
    expect(bend(until - 1, actor, 320, Math.PI/2)!.dx).toBeCloseTo(-last.dy);
    expect(bend(until)).toBeUndefined();
    expect(bend(stateSince - 1)).toBeUndefined();
    for (const flags of [0, FLAG.open | FLAG.stunned, FLAG.open | FLAG.reduceMotion]) {
      expect(bend(stateSince, { ...actor, flags })).toBeUndefined();
    }
    expect(bend(stateSince, { ...actor, deadAt: stateSince })).toBeUndefined();
    expect(bend(stateSince, { ...actor, look: 'enemy_la6_ember_wyrm' })).toBeUndefined();
  }
});
