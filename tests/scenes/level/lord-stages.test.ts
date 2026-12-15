// The scene's reading of a lord's stages 'break' and 'dying' (the lead's order of Dec 4, 2026, 8:04 PM MT;
// src/sim/contract/types.ts, BossStage: "'break' is a lord's phase break ... 'dying' runs for lord_death_s
// after victory locks"; the lords' switch LORD_WRITES_BREAK_AND_DYING_STAGES of src/sim/boss/lords/seam.ts,
// which is on, behind which the lords' frame writes them): "a lord in a break or dying must draw as the fight
// draws: the ring kept at its place, the arena item in the fight's form."
// No scene test rides a lord's break, so each stage is laid into a snapshot by hand: the same ticks are shown
// to two scenes, one told `fight` and one told the stage, and the two lists are one list.
// Every number is read from the data; a place is the test's own.
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import type { BossStage, State } from '../../../src/sim/contract/index';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { FLAG, drawnStage } from '../../../src/scenes/level/kinds';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { casesOf } from '../../../src/scenes/level/table';
import { PHASE_1_WINDOWS, aspectOf, copy } from './run';

/** The limit of a test of this file, in milliseconds: it reads no pack and rides no loop (the lead's rule of Dec 4, 2026, 1:22 AM MT). */
const TEST_MS = 60_000;
const ALPHAS = [0, 0.5, 1];
/** The two stages a lord's frame writes behind its switch, and every stage of the contract. */
const LORD_STAGES: readonly BossStage[] = ['break', 'dying'];
const EVERY_STAGE: readonly BossStage[] = ['warning', 'fight', 'break', 'dying', 'dead'];
/** How many ticks a snapshot is held in a stage: a count of the test's own. */
const HELD = 3;

type Event = Parameters<SceneModel['tick']>[1][number];

/**
 * The demo's fight locked at a place off the knight, shown to a scene for one tick of the fight; then `HELD`
 * ticks in `stage`, the ring's shown spot gliding on; then the death. Gives the lists of every picture.
 */
function ridden(window: string, stage: BossStage, lord: boolean): { lists: DrawItem[][]; state: State } {
  const dev = demoScene(aspectOf(window));
  const state = dev.state;
  const fight = state.boss;
  if (!fight || !fight.ring) throw new Error('the demo state holds no fight with a ring');
  const r = settingNumber('boss_arena_radius_L');
  const knight = state.rider.pos;
  const centre = { x: knight.x - r / 4, y: knight.y + r / 4 };
  if (lord) fight.role = 'lord';
  fight.warningUntil = state.clock.tick;
  fight.ring = { ...centre, r, locked: true };
  const lists: DrawItem[][] = [];
  const model = new SceneModel();
  const show = (events: Event[]): void => {
    model.tick(state, events);
    for (const alpha of ALPHAS) lists.push(copy(model.list(state, alpha)));
  };
  // The fight under way: the shown spot has not closed on the locked centre yet.
  fight.stage = 'fight';
  fight.ringShown = { x: centre.x + r / 2, y: centre.y };
  show(dev.events);
  for (let n = 1; n <= HELD; n++) {
    state.clock.tick++;
    fight.stage = stage;
    fight.ringShown = { x: centre.x + r / (2 + n), y: centre.y };
    show([]);
  }
  // The death: the band alone, where the ring was drawn last.
  state.clock.tick++;
  fight.stage = 'dead';
  show([{ type: 'bossKilled', tick: state.clock.tick, fight: fight.fight } as Event]);
  state.clock.tick++;
  show([]);
  return { lists, state };
}

const arenas = (list: DrawItem[]): DrawItem[] => list.filter((it) => it.kind === 'arena');

describe('a lord\'s break and dying draw as the fight draws', () => {
  it('says the fight\'s word for both, and every other stage as it is', () => {
    // The three other stages are said as they are; the lords' two, which the rules write, are said as the fight.
    for (const stage of EVERY_STAGE) expect(drawnStage(stage)).toBe(LORD_STAGES.includes(stage) ? 'fight' : stage);
    // The arena's item says no form the table does not name.
    const named = casesOf('arena').map(([, form]) => form);
    for (const stage of EVERY_STAGE) expect(named).toContain(drawnStage(stage));
  }, TEST_MS);

  for (const stage of LORD_STAGES) {
    for (const lord of [true, false]) {
      it(`a fight held in '${stage}' (${lord ? 'the role a lord\'s' : 'no role said'}): every picture is the picture of the same ticks held in 'fight', the ring kept at its place and the band left where it was drawn last`, () => {
        for (const window of PHASE_1_WINDOWS) {
          const want = ridden(window, 'fight', lord);
          const got = ridden(window, stage, lord);
          expect(got.lists.length, window).toBe(want.lists.length);
          for (let n = 0; n < want.lists.length; n++) {
            expect(arenas(got.lists[n]!), `${window}, picture ${n}`).toEqual(arenas(want.lists[n]!));
            expect(got.lists[n], `${window}, picture ${n}`).toEqual(want.lists[n]);
          }
          // What is held: through the stage one arena item in the fight's form, locked; at the death the band
          // at the spot the ring was drawn on in the stage's last tick, not where the fight's first tick drew it.
          const held = got.lists.slice(ALPHAS.length, ALPHAS.length * (1 + HELD));
          for (const list of held) {
            const ring = arenas(list);
            expect(ring.length, window).toBe(1);
            expect(ring[0]!.form, window).toBe('fight');
            expect(ring[0]!.flags & FLAG.set, window).toBe(FLAG.set);
          }
          const lastHeld = arenas(held[held.length - 1]!)[0]!;
          const dead = arenas(got.lists[ALPHAS.length * (1 + HELD)]!);
          expect(dead.length, window).toBe(1);
          expect(dead[0]!.form, window).toBe('dead');
          expect({ x: dead[0]!.x, y: dead[0]!.y }, window).toEqual({ x: lastHeld.x, y: lastHeld.y });
          const first = arenas(got.lists[ALPHAS.length - 1]!)[0]!;
          expect(Math.hypot(dead[0]!.x - first.x, dead[0]!.y - first.y), window).toBeGreaterThan(0);
        }
      }, TEST_MS);
    }
  }
});
