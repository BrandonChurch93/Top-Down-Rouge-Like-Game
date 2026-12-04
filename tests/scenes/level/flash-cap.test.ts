// The cap of a body's flash by the word of the player's `flashing` (the manager's BUILD-55, by the lead's
// mail of Dec 4, 2026, 9:56 AM MT: "WITH FLASHING ON A BODY BEGINS A FLASH AT MOST THREE TIMES IN ANY ONE
// SECOND; with Flashing reduced once a second, as picked; with Flashing off never"; no special case of the
// Smite). The two caps are the plan's own cells, read here apart from the scene: "avoid >3 flashes/s"
// (game-plan/GAME-PLAN-settings.md l.353) and "(up to 1/s)" (l.96). No number of the game is typed.
import { describe, expect, it } from 'vitest';
import { planTable } from '../../../src/data/index';
import { ticksOf } from '../../../src/sim/contract/index';
import type { SimEvent, State } from '../../../src/sim/contract/index';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { FLAG, FLASHING, hitFlashMostPerS, hitFlashS } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { PHASE_1_WINDOWS, aspectOf, copy } from './run';

/** A made-up run of some seconds of the rules in one model: the machine's time for it (the lead's rule of Dec 4, 2026, 1:22 AM MT). No number of the game. */
const TEST_MS = 60_000;
const CELLS = planTable('GAME-PLAN-settings').tables.flatMap((t) => t.rows.flat());
/** The plan's two caps: the most flashes a second the plan lets a thing show, and the one its capped pulse has. */
const MOST_ON = Number(/>(\d+) flashes\/s/.exec(CELLS.find((c) => c.includes('flashes/s'))!)![1]);
const MOST_REDUCED = Number(/\(up to (\d+(?:\.\d+)?)\/s\)/.exec(CELLS.find((c) => c.includes('hit pulse'))!)![1]);
const SECOND = ticksOf(1);
const FLASH = ticksOf(hitFlashS());
/** How many seconds a run lasts: one more than the greater cap, so a window of a second lies inside it many times. */
const SECONDS = MOST_ON + 1;

/** A body hit on every tick (a Smite among the hits where `smite`): whether it carries the flash at each tick. */
function run(word: string | null | undefined, smite: boolean, pick: (state: State) => State['enemies'][number]): boolean[] {
  const model = new SceneModel();
  if (word !== undefined) model.setFlashing(word);
  const state = demoScene(aspectOf(PHASE_1_WINDOWS[0])).state;
  const body = pick(state);
  const weapon = state.meta.start.loadout.starter;
  const out: boolean[] = [];
  for (let n = 0; n < SECONDS * SECOND; n++) {
    state.clock.tick++;
    const e: SimEvent = { type: 'enemyHit', tick: state.clock.tick, id: body.id, weapon, amount: 1, crit: false, pos: { ...body.pos } };
    if (smite) e.smite = true;
    model.tick(state, [e]);
    out.push((copy(model.list(state, 0)).find((it) => it.kind === 'enemy' && it.id === body.id)!.flags & FLAG.flash) !== 0);
  }
  return out;
}
/** The ticks a flash begins at: the flag up where it was down the tick before. */
const begins = (seen: boolean[]): number[] => seen.flatMap((on, i) => (on && (i === 0 || !seen[i - 1]) ? [i] : []));
/** The most begins inside any one second of the run: every window of a second's ticks, a tick apart. */
function mostInASecond(at: number[], ticks: number): number {
  let most = 0;
  for (let from = 0; from + SECOND <= ticks; from++) most = Math.max(most, at.filter((t) => t >= from && t < from + SECOND).length);
  return most;
}
const regular = (state: State): State['enemies'][number] => state.enemies.find((e) => e.form === 'regular' && !e.gone && e.hp > 0)!;
const lord = (state: State): State['enemies'][number] => state.enemies.find((e) => e.form === 'boss')!;

describe('the cap of a body\'s flash by the word of flashing (BUILD-55)', () => {
  it('reads the two caps as the plan has them, the greater for on', () => {
    expect(hitFlashMostPerS(FLASHING.on)).toBe(MOST_ON);
    expect(hitFlashMostPerS(FLASHING.reduced)).toBe(MOST_REDUCED);
    expect(MOST_ON).toBeGreaterThan(MOST_REDUCED);
    expect(MOST_REDUCED).toBeGreaterThan(0);
    // A flash and the rest after it fit a second's share, so two flashes of one body never run into one.
    expect(Math.ceil(SECOND / MOST_ON)).toBeGreaterThan(FLASH);
  });

  for (const [name, pick] of [['a regular', regular], ['a lord', lord]] as const) {
    for (const smite of [false, true]) {
      const hits = smite ? 'a Smite on every tick' : 'a hit on every tick';
      it(`${name}, ${hits}, flashing on (and no word handed): a flash begins the plan's most times in every whole second and never more in any one second`, () => {
        for (const word of [FLASHING.on, undefined, null]) {
          const seen = run(word, smite, pick);
          const at = begins(seen);
          expect(mostInASecond(at, seen.length), String(word)).toBe(MOST_ON);
          expect(at.length, String(word)).toBe(MOST_ON * SECONDS);
          // Each flash lasts its own length and no hit holds it.
          expect(seen.filter(Boolean).length, String(word)).toBe(at.length * FLASH);
        }
      }, TEST_MS);

      it(`${name}, ${hits}, flashing reduced: once a second, as picked (RED CONTROL of the cap: the same hits, the lesser count)`, () => {
        const seen = run(FLASHING.reduced, smite, pick);
        const at = begins(seen);
        expect(mostInASecond(at, seen.length)).toBe(MOST_REDUCED);
        expect(at.length).toBe(MOST_REDUCED * SECONDS);
        expect(seen.filter(Boolean).length).toBe(at.length * FLASH);
      }, TEST_MS);

      it(`${name}, ${hits}, flashing off: never`, () => {
        expect(run(FLASHING.off, smite, pick).some(Boolean)).toBe(false);
      }, TEST_MS);
    }
  }

  it('the word is read at the hit: on after reduced, the body flashes the greater count from the next second on', () => {
    const model = new SceneModel();
    model.setFlashing(FLASHING.reduced);
    const state = demoScene(aspectOf(PHASE_1_WINDOWS[0])).state;
    const body = regular(state);
    const weapon = state.meta.start.loadout.starter;
    const seen: boolean[] = [];
    for (let n = 0; n < 2 * SECONDS * SECOND; n++) {
      if (n === SECONDS * SECOND) model.setFlashing(FLASHING.on);
      state.clock.tick++;
      model.tick(state, [{ type: 'enemyHit', tick: state.clock.tick, id: body.id, weapon, amount: 1, crit: false, pos: { ...body.pos } }]);
      seen.push((copy(model.list(state, 0)).find((it) => it.kind === 'enemy' && it.id === body.id)!.flags & FLAG.flash) !== 0);
    }
    const first = begins(seen.slice(0, SECONDS * SECOND));
    const second = begins(seen.slice(SECONDS * SECOND));
    expect(first.length).toBe(MOST_REDUCED * SECONDS);
    expect(second.length).toBe(MOST_ON * SECONDS);
    expect(mostInASecond(begins(seen), seen.length)).toBe(MOST_ON);
  }, TEST_MS);
});
