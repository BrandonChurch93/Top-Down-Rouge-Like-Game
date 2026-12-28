import { expect, it } from 'vitest';
import { bendWeight } from '../../../src/scenes/level/bend';
import { SceneModel } from '../../../src/scenes/level/model';
import { bodyId } from '../../../src/sim/enemies/index';
import { meleeBendLA2 } from '../../../src/world/bodies/melee-la2';
import { FLAG } from '../../../src/world/sheets/words';
import { cardOf, makeBed, nearOf, toItsSide } from '../../sim/enemies/driver';
import { recorder } from '../marks/raster';

it.each([['Dire Wolf', 'Cut-in'], ['Briar Thrall', 'Hook']] as const)(
  '%s loads and releases on the unmarked act, not the rider’s new position', (name, attack) => {
    const bed = makeBed();
    const { state } = bed;
    const { x, y } = state.rider.pos;
    const at = { x: x + nearOf(cardOf(attack)), y };
    const e = toItsSide(bed, bed.put(bodyId(bed.data, 'LA2', name), 'regular', at));
    e.slowMult = 0;
    for (let i = 0; i < 400 && e.act?.state !== 'tell'; i++) bed.step();
    expect(e.act?.card).toBe(cardOf(attack).heading);
    const { x: ax, y: ay } = e.act!.dir;
    const model = new SceneModel();
    function pose(tough = false, quiet = false) {
      model.tick(state, []);
      const row = model.list(state, 0).find(i => i.kind === 'enemy' && i.id === e.id)!;
      const key = (tough ? 'field-la2-tough/' : 'field-la2/') + row.look +
        (row.state === 'tell' || row.state === 'strike' ? '_' + row.state : '');
      return meleeBendLA2(quiet ? { ...row, flags: row.flags | FLAG.reduceMotion } : row,
        recorder(0, state.clock.tick).sink, key, 0, 0, -1, 1, 0);
    }
    const advance = (share = 1) => bed.step(Math.floor((e.act!.until-state.clock.tick)*share));
    advance(.75);
    const load = pose()!;
    expect(load.dx*ax + load.dy*ay).toBeLessThan(-.06);
    expect(pose(true, true)).toBeUndefined();
    e.stunUntil = state.clock.tick + 3;
    bed.step();
    expect(pose()).toBeUndefined();
    bed.step(3);
    state.rider.pos.x -= 3*ay;
    state.rider.pos.y += 3*ax;
    advance();
    expect(e.act!.state).toBe('strike');
    advance(.45);
    const hit = pose(true)!;
    expect(hit.dx*ax + hit.dy*ay).toBeGreaterThan(.085);
    expect(bendWeight(hit, -.14)).toBe(0);
    advance();
    expect(e.act!.state).toBe('recover');
    const skid = pose()!;
    expect(Math.sign(skid.dx*ax + skid.dy*ay)).toBe(attack === 'Hook' ? 1 : -1);
    advance();
    expect(pose()).toBeUndefined();
  });
