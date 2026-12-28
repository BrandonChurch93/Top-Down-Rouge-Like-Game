import { expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { bodyId } from '../../../src/sim/enemies/index';
import { meleeBendLA4 } from '../../../src/world/bodies/melee-la4';
import { shoveBendLA4 } from '../../../src/world/bodies/shove-la4';
import { cardOf, makeBed, nearOf, toItsSide } from '../../sim/enemies/driver';
import { recorder } from '../marks/raster';

it('keeps the first damaging wind-up on the Khan’s guards and LA4 ring and ambush arrivals', () => {
  for (const [name, attack, form] of [
    ['Sand Skitterer', 'Hook', 'helper'], ['Jackal Raider', 'Cut-in', 'helper'],
    ['Sandstone Golem', 'Shield Shove', 'helper'],
    ['Sand Skitterer', 'Hook', 'event'], ['Jackal Raider', 'Cut-in', 'event'],
  ] as const) {
    const bed = makeBed(undefined, undefined, 'LA4.6');
    const { x, y } = bed.state.rider.pos;
    const card = cardOf(attack);
    const e = toItsSide(bed, bed.put(bodyId(bed.data, 'LA4', name), form, { x: x + nearOf(card), y }));
    for (let n = 0; !e.act && n < bed.ctx.ticks(4); n++) bed.step();
    const row = new SceneModel().list(bed.state, .5).find(r => r.kind === 'enemy' && r.id === e.id)!;
    expect(row, name + ' ' + form).toMatchObject({ form, state: 'tell', card: card.heading });
    const key = 'field-la4-tough/' + row.look + '_tell';
    const bend = attack === 'Shield Shove' ? shoveBendLA4 : meleeBendLA4;
    const pose = (tick: number, body = row) => bend(body, recorder(0, tick).sink, key, 0, 0, -1, 1, 0);
    const start = pose(row.stateSince!);
    expect(start).toBeDefined();
    expect(pose(row.until! - 1)).not.toEqual(start);
    expect(pose(row.stateSince!, { ...row, form: 'elite' })).toBeUndefined();
  }
});
