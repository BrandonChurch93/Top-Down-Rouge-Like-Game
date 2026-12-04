// Host.small (../../../src/sim/enemies/frame.ts): the frame's word for a Small Child (ENEMIES-behaviours.md
// l.343), so that a hand of another file need not guess it from a body's class. No number of the game is typed.
import { describe, expect, it } from 'vitest';
import { bodyDef, bodyId, hostOf } from '../../../src/sim/enemies/index';
import { makeBed } from './driver';

describe('Host.small: a Small Child by the frame\'s word (l.343)', () => {
  it('a child made small is one; a child born as its roster has it, its parent and a body of the waves are none', () => {
    const bed = makeBed();
    const host = hostOf(bed.state, bed.ctx);
    const far = bed.state.view.w * 4;
    const at = (n: number) => ({ x: bed.state.rider.pos.x + far, y: bed.state.rider.pos.y + n * far });
    const body = bodyId(bed.data, 'LA4', 'Sand Wraith');
    const parent = bed.put(body, 'regular', at(0));
    // A class that is not the body's own, read from the data: the small child's class is the caller's to name.
    const own = bodyDef(bed.data, body, 'regular').hpClass;
    const other = bodyDef(bed.data, bodyId(bed.data, 'LA1', 'Ogre-Knight'), 'regular').hpClass;
    expect(other).not.toBe(own);
    const small = host.spawnChild(body, at(1), parent, { hpClass: other, of: parent.id })!;
    const plain = host.spawnChild(body, at(2), parent)!;
    // A Small Child of the body's own class: the class alone does not tell it from a plain child.
    const same = host.spawnChild(body, at(3), parent, { hpClass: own, of: parent.id })!;
    expect(small.parent).toBe(parent.id);
    expect(plain.parent).toBe(parent.id);
    expect(same.hpClass).toBe(plain.hpClass);
    expect(host.small!(small)).toBe(true);
    expect(host.small!(same)).toBe(true);
    expect(host.small!(plain)).toBe(false);
    expect(host.small!(parent)).toBe(false);
  });
});
