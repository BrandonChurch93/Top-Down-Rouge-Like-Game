// Row O2113 (the mapper's; the marks' painter's MARKS 167, seen on the way): "the knight is drawn as a whole
// white shape at tick 6219 of the second ride ...; whether that is the hit flash or the keep-alive switch
// is UNKNOWN". The lead's mp225, mp226 (Dec 12, 2026): the row closes on a test, not on a read alone.
//
// What stands here, on the scene's own list (SceneModel.list), the state the scene's demo state:
//  - the knight's item carries the flash (FLAG.flash) on the tick of a hit on him and on the ticks after it
//    that the pulse lasts (flash_hit_pulse_s, read by its name), and on no tick before the hit or after
//    the pulse: so a knight drawn whole in the pulse's colour at a tick says a hit on him at that tick or
//    at one of the pulse's ticks less one before it;
//  - the rules' test switch that keeps him alive (RunStart.keptAlive: his health never falls under 1,
//    src/sim/rider/index.ts) moves no item of the list: with it and without it the lists are equal tick
//    by tick, at his whole health and at the least the switch leaves him, hit or not.
// The length of the pulse itself is held by tests/scenes/level/flashing.test.ts (its first RED CONTROL);
// the colour of every part of him under the flag by tests/scenes/level/rider-flash-colour.test.ts.
import { describe, expect, it } from 'vitest';
import { proseNumber } from '../../../src/data/index';
import { ticksOf } from '../../../src/sim/contract/index';
import type { SimEvent, State } from '../../../src/sim/contract/index';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { FLAG, FLASHING, isKnight } from '../../../src/scenes/level/kinds';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { PHASE_1_WINDOWS, aspectOf, copy } from './run';

const PULSE = ticksOf(proseNumber('flash_hit_pulse_s'));
/** Ticks before the hit, and ticks from the hit on: each outlasts the pulse. */
const BEFORE = PULSE * 3;
const FROM = PULSE * 3;
/** The least health the switch leaves him (src/sim/rider/index.ts, KEPT_ALIVE_HP: the rules' own, not exported). */
const LEAST = 1;

interface Ride { flash: boolean[]; lists: DrawItem[][] }

/** `BEFORE` ticks with no event, then (where `hit`) a hit on the knight, then the rest of `FROM` ticks. */
function ride(kept: boolean, hp: 'whole' | 'least', hit: boolean): Ride {
  const model = new SceneModel();
  model.setFlashing(FLASHING.on);
  const state: State = demoScene(aspectOf(PHASE_1_WINDOWS[0])).state;
  if (kept) state.meta.start.keptAlive = true;
  if (hp === 'least') state.rider.hp = LEAST;
  const out: Ride = { flash: [], lists: [] };
  for (let n = 0; n < BEFORE + FROM; n++) {
    state.clock.tick++;
    const events: SimEvent[] = hit && n === BEFORE
      ? [{ type: 'riderHit', tick: state.clock.tick, class: 'Hit', raw: state.rider.maxHp, taken: 0, attack: 'a test', from: -1 }]
      : [];
    model.tick(state, events);
    const list = copy(model.list(state, 0));
    out.flash.push((list.find(isKnight)!.flags & FLAG.flash) !== 0);
    out.lists.push(list);
  }
  return out;
}

describe('the knight drawn whole in the pulse\'s colour: a hit on him, never the switch that keeps him alive (O2113)', () => {
  it('he carries the flash from the tick of a hit for flash_hit_pulse_s and on no tick before it or after, kept alive or not, at his whole health and at the least', () => {
    expect(PULSE).toBeGreaterThan(0);
    const want = Array.from({ length: BEFORE + FROM }, (_, n) => n >= BEFORE && n < BEFORE + PULSE);
    for (const kept of [false, true]) for (const hp of ['whole', 'least'] as const) {
      expect(ride(kept, hp, true).flash, `${kept} ${hp}`).toEqual(want);
      // No hit: no flash on any tick, whatever the switch and his health.
      expect(ride(kept, hp, false).flash.some(Boolean), `${kept} ${hp}`).toBe(false);
    }
  });

  it('the switch moves no item of the list: with it and without it the lists are equal tick by tick, hit or not (RED CONTROL: the hit moves the list, and so does his health)', () => {
    for (const hp of ['whole', 'least'] as const) for (const hit of [false, true]) {
      expect(ride(true, hp, hit).lists, `${hp} ${hit}`).toEqual(ride(false, hp, hit).lists);
    }
    // RED CONTROL: the comparison can see a difference.
    expect(ride(false, 'whole', true).lists).not.toEqual(ride(false, 'whole', false).lists);
    expect(ride(false, 'least', false).lists).not.toEqual(ride(false, 'whole', false).lists);
  });
});
