// THE TICK A WHOLE SWING OF THE RIDER'S WINGS TO THE GAIT HE IS IN WOULD HAVE BEGUN: `gaitFrom` on the rider's
// item (the lead's ruling R54, his order sc51 of Dec 9, 2026, 4:37 PM MT; the knight's painter's count of
// 4:39 PM MT; src/contracts/world.ts, WorldItem.gaitFrom, the contract builder's 3bffeddb; the keeper's row
// O2427). The sentence, held here step by step against a count made by hand beside the scene:
// - he stands where his item's `speed` is 0, else he rides;
// - on a step of the rules `now` where that differs from the step before, with `N` the swing's ticks read
//   from the rider's rig (nought where the rig names none): `p` is `N` where none was told before, else the
//   lesser of `N` and `now - gaitFrom`; then `gaitFrom = now - (N - p)`;
// - absent until he first sets off; absent on every other kind;
// - earlier by the gate's ticks the world has stood since, as `sweepAt` is;
// - the same under every word of Flashing and of Reduce Motion.
// THE RIG'S KEY (the knight's painter's words of 4:39 PM MT: `wing.raised.swingS`, seconds, read as
// `swingS ?? 0`; it comes in his own sha): where the rig under this head names none, the count is held twice,
// as the rig stands (N nought: the plain tick of each change) and with the rig's own cue length
// (`wing.cueS`) laid as the swing for the test alone and taken off after it. No number of the game is typed.
import { afterEach, describe, expect, it } from 'vitest';
import { ZOOM_NONE, stepHz } from '../../../src/sim/contract/index';
import type { State } from '../../../src/sim/contract/index';
import type { WorldItem } from '../../../src/contracts/world';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { FLASHING_WORDS } from '../../../src/scenes/level/kinds';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import riderRig from '../../../src/world/rider/rig.json';
import { PHASE_1_WINDOWS, aspectOf } from './run';

/** The limit of a test of this file, in milliseconds (the lead's rule of Dec 4, 2026, 1:22 AM MT). */
const TEST_MS = 60_000;
/** Counts of the test, no number of the game. */
const NONE = 0;
const ONCE = 1;
const THIRDS = 3;
/** How near two counts of ticks must lie to be the same count (the two are summed in another order). */
const NEAR = 6;

type Gait = Pick<WorldItem, 'kind' | 'speed' | 'gaitFrom'>;
/** The rig's raised wing, with the key of the swing where the rig names it. */
const raised = riderRig.wing.raised as { swingS?: number };
/** The swing as the rig under this head names it; undefined: it names none. */
const NAMED = raised.swingS;
/** The swing's ticks as the scene is to read them at a change of gait. */
const swing = (): number => (raised.swingS ?? NONE) * stepHz();

/** The rigs the count is held under: as it stands, and, where it names no swing, with its cue length laid as one. */
const RIGS: [string, () => void][] = [
  ['the rig as it stands', () => undefined],
  ...(NAMED === undefined ? [['the rig with its cue length laid as the swing', () => { raised.swingS = riderRig.wing.cueS; }] as [string, () => void]] : []),
];

afterEach(() => {
  if (NAMED === undefined) delete raised.swingS;
  else raised.swingS = NAMED;
});

const itemsOf = (list: readonly DrawItem[]): Gait[] => list.map((it) => ({ kind: it.kind, speed: it.speed, gaitFrom: (it as unknown as Gait).gaitFrom }));
const riderOf = (list: Gait[]): Gait => {
  const found = list.filter((it) => it.kind === 'rider');
  expect(found.length).toBe(ONCE);
  return found[NONE]!;
};

function begin(): { model: SceneModel; state: State } {
  // Not about the view: the bed's body is laid at no view, by name.
  return { model: new SceneModel(), state: demoScene(aspectOf(PHASE_1_WINDOWS[NONE]), undefined, ZOOM_NONE).state };
}
/** One more step of the rules in which he rides or stands, and the list of a picture of it. */
function step(model: SceneModel, state: State, rides: boolean): Gait[] {
  state.clock.tick++;
  state.run.gateTick++;
  state.rider.vel = rides ? { x: ONCE, y: NONE } : { x: NONE, y: NONE };
  model.tick(state, []);
  return itemsOf(model.list(state, NONE));
}
/** One more step of the game with the world held: the gate's tick goes on, the world's stands. */
function held(model: SceneModel, state: State): Gait[] {
  state.run.gateTick++;
  model.tick(state, []);
  return itemsOf(model.list(state, NONE));
}

/** The count by hand, as the contract's sentence gives it. */
class ByHand {
  from: number | undefined = undefined;
  private rides = false;
  /** The changes of gait that were counted, and those of them whose count was another than the plain tick. */
  changes = NONE;
  takenUp = NONE;
  step(now: number, rides: boolean, n: number): void {
    if (rides === this.rides) return;
    const p = this.from === undefined ? n : Math.min(n, now - this.from);
    this.from = now - (n - p);
    this.rides = rides;
    this.changes++;
    if (this.from !== now) this.takenUp++;
  }
  /** The world stood one of the gate's ticks. */
  stood(): void {
    if (this.from !== undefined) this.from -= ONCE;
  }
}

/** A row of the ride: he rides or stands for a count of steps, or the world is held for one. */
type Row = ['ride' | 'stand' | 'hold', number];
/**
 * The ride of the test, from the swing's own ticks: a stand before any setting off; a setting off; a stop and
 * a setting off again inside an unfinished swing, twice; a ride longer than a swing; a stop; the world held
 * while he stands inside the swing and again while he rides; a stop after it.
 */
function ride(n: number): Row[] {
  const part = Math.max(ONCE, Math.ceil(n / THIRDS));
  const whole = Math.ceil(n) + ONCE;
  return [
    ['stand', part], ['ride', part], ['stand', part], ['ride', ONCE], ['stand', ONCE], ['ride', whole], ['stand', part],
    ['hold', part], ['ride', part], ['hold', whole], ['ride', ONCE], ['stand', part],
  ];
}

/** Plays the ride on a model and holds each picture's word against the count by hand. */
function play(model: SceneModel, state: State, said: string): ByHand {
  const hand = new ByHand();
  let rides = false;
  let n = NONE;
  // Bound: the rows of the ride and their own counts.
  for (const [what, steps] of ride(swing())) {
    for (let k = NONE; k < steps; k++) {
      n++;
      let list: Gait[];
      if (what === 'hold') {
        list = held(model, state);
        hand.stood();
      } else {
        rides = what === 'ride';
        list = step(model, state, rides);
        hand.step(state.clock.tick, rides, swing());
      }
      const r = riderOf(list);
      const at = `${said}, ${what} ${k} (step ${n})`;
      // He stands where his item's speed is 0, else he rides.
      expect(r.speed === NONE, at).toBe(!rides);
      if (hand.from === undefined) expect(r.gaitFrom, at).toBeUndefined();
      else expect(r.gaitFrom, at).toBeCloseTo(hand.from, NEAR);
      // On every other kind it is absent.
      for (const it of list) if (it.kind !== 'rider') expect(it.gaitFrom, `${at}, kind ${it.kind}`).toBeUndefined();
    }
  }
  return hand;
}

describe('the rider\'s item says where a whole swing of his wings to his gait would have begun', () => {
  for (const [name, lay] of RIGS) {
    it(`${name}: absent until he first sets off, then counted at each change of gait and earlier by what the world stood`, () => {
      lay();
      const { model, state } = begin();
      const hand = play(model, state, name);
      // RED CONTROL: the ride changed his gait, and the word was told.
      expect(hand.changes).toBeGreaterThan(ONCE);
      expect(hand.from).not.toBeUndefined();
      // Where the rig names a swing, a change inside an unfinished swing was taken up where that swing stood.
      if (swing() > NONE) expect(hand.takenUp).toBeGreaterThan(NONE);
      else expect(hand.takenUp).toBe(NONE);
      // A new run: absent again until he sets off.
      model.reset();
      const again = begin();
      expect(riderOf(step(model, again.state, false)).gaitFrom).toBeUndefined();
      expect(riderOf(step(model, again.state, true)).gaitFrom).toBe(again.state.clock.tick);
    }, TEST_MS);

    it(`${name}: the same under every word of Flashing and under Reduce Motion`, () => {
      lay();
      for (const word of FLASHING_WORDS) {
        for (const reduce of [false, true]) {
          const { model, state } = begin();
          model.setFlashing(word);
          model.setReduceMotion(reduce);
          // The count by hand reads no option: the model's word is held against it under each.
          const hand = play(model, state, `${name}, flashing ${word}, reduce motion ${reduce}`);
          expect(hand.from).not.toBeUndefined();
        }
      }
    }, TEST_MS);
  }
});
