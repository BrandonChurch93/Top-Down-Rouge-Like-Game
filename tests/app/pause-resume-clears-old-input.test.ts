// A RIDE TAKEN UP AGAIN FROM ITS PAUSE CARRIES NO INPUT TOLD BEFORE THE PAUSE.
//
// THE PLAN: game-plan/GAME-PLAN-exact-rules.md l.147 (I4): "Escape, controller B, the visible Back arrow and
// Android Back use the same route below"; the table's row l.167: "Pause | Same live ride | Resumes; clears old
// input". The lead's word of Dec 11, 2026, 3:50 PM MT (fr3q7), on the measure below: "IT IS A ROW ... against
// that letter"; kin of the keeper's row O3188 (a decision taken up again after a Pause has no fresh input
// guard), whose owner is the contract builder (src/sim/loop/sim.ts); the page's side is the screens app
// builder's (src/app/game.ts `letGo`).
//
// WHAT MAIN DOES (MEASURED by a probe not kept on main c8fa7029, then by this file): a steer told before the
// Pause stands through it, and when the ride is taken up the rider goes on by it though no device has told a
// steer since (wide: x 0.163 at the Pause, 0.714 thirty-three steps after Resume). READ: src/sim/loop/sim.ts,
// the inputs `steer` and `face` are "stored at once even under a closed gate, so that the stick's last place
// stands when the world goes on" (a PICK of that file), and `resume` opens the gate and clears nothing;
// src/app/core.ts keeps `steering` and `facing` over `run.pause.resume`, where the Controller lost prompt's
// RESUME puts both to rest (exact rule I5, "Consume that action, flush steering"); work/INTEGRATION.md l.225,
// l.270, l.463 name "Pause clears old input" as "still open".
//
// Asked here under Node, in the four windows, on a quiet field (no foe moves the rider), by the three roads
// out of a Pause, each "the same route" by I4: the press of RESUME, the Pause's word (Esc, P, Menu, B on a
// ride) and Back:
//   THE CONTROLS (green on main): a steer told carries the rider on, step after step, with no Pause; under
//     the Pause the rider stands; a steer told AFTER the ride is taken up moves the rider (new input is
//     taken).
//   THE CLAUSE, THE STEER: the steer told before the Pause, and none told since: thirty steps after the ride
//     is taken up the rider stands within one step's travel of where the Pause found it, and stands there
//     still thirty steps later (it is at rest, as a rider no one steers).
//   THE CLAUSE, THE FACING SIDE (the input `face`, R101; state.rider.faceTold): a side told before the Pause,
//     and none told since: after the ride is taken up no told side stands. A PICK OF MINE TO ASK IT BY THE
//     SAME LETTER ("old input"; the Controller lost prompt's RESUME takes both away): if the lead or the
//     owner rules that the told side is no "old input", the three `face` cases of each window go out and the
//     rest stands.
// One step's travel is allowed so that the cure may lie in the core or in the rules: the count is steps of
// the core, not seconds.
//   THE CLAUSE, THE SAME STEER TOLD ANEW (added by the contract builder, Dec 11, 2026, on the app builder's
//     yes of 10:30 PM MT, row O3187): the steer told before the Pause, the ride taken up, and then the SAME
//     steer told again by a device: the rider goes by it. Green on main before the cure and a guard of the
//     cure's place: MEASURED by a probe not kept, a cure laid in the rules alone (src/sim/loop/sim.ts, the
//     input `resume` putting the stick to rest) left the core's last sent steer standing, so the core, which
//     sends a steer only where it differs from the last one sent, swallowed the new one: 12 failed of 12.
// RED AT ITS MAKING on main c8fa7029: a FAILING TEST, tests alone, no file of src.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import type { Core } from '../../src/app/core';
import { Focus, takeIntent } from '../../src/app/inputs/intents';
import type { Intent } from '../../src/app/inputs/intents';
import { WINDOWS } from '../ui/binders/screens3_helpers';
import { RIDES_LOOP_MS } from '../ui/fit/patience';
import { composed, handLimit, makeCore, quietField } from './helpers';

const RIDE = 'menu.title.ride';
const HUD = 'hud';
const PAUSE = 'pause';
const RESUME = 'run.pause.resume';
/** Steps of the core a steer is held before the Pause; a test's count, not a number of the game. */
const HELD_STEPS = 10;
/** Steps of the core watched under the Pause, after the ride is taken up, and once more after that. */
const WATCHED_STEPS = 30;
/** The steer told: full to the right, on the grid of the contract. */
const STEER = { x: 1, y: 0 } as const;
/** The facing side told: the left, against the steer. */
const SIDE = -1;

type Place = { x: number; y: number };
const place = (core: Core): Place => ({ ...core.state()!.rider.pos });
const far = (a: Place, b: Place): number => Math.hypot(a.x - b.x, a.y - b.y);
const steps = (core: Core, count: number): void => { for (let n = 0; n < count; n += 1) core.step(); };
const word = (core: Core, intent: Intent): string => takeIntent(core, new Focus(), composed(core).controls, intent);

/** A live ride of the first level on a quiet field, one step in. */
function riding(window: string): Core {
  const core = makeCore(window, undefined, quietField);
  expect(core.act(RIDE), 'RIDE on the Title').toBe('screen');
  for (let n = 0; n < handLimit() && core.screen().id !== HUD; n += 1) core.step();
  expect(core.screen().id).toBe(HUD);
  core.step();
  return core;
}

/** The roads out of a Pause, each the same route by I4. */
const ROADS: readonly { name: string; take: (core: Core) => string }[] = [
  { name: 'the press of RESUME', take: (core) => core.act(RESUME) },
  { name: 'the Pause\'s word (the intent `pause`)', take: (core) => word(core, { kind: 'pause' }) },
  { name: 'Back (the intent `back`)', take: (core) => word(core, { kind: 'back' }) },
];

/** The ride paused by the Pause's word, the screen of the Pause standing. */
function paused(core: Core): void {
  expect(word(core, { kind: 'pause' }), 'the Pause\'s word on the ride').not.toBe('none');
  core.step();
  expect(core.screen().id).toBe(PAUSE);
  expect(core.state()!.run.pause, 'the ride is paused').not.toBeNull();
}

/** The ride taken up by one road, the HUD standing again. */
function takenUp(core: Core, road: (typeof ROADS)[number]): void {
  expect(road.take(core), road.name).not.toBe('none');
  core.step();
  expect(core.screen().id).toBe(HUD);
  expect(core.state()!.run.pause, 'the ride goes on').toBeNull();
}

describe('a ride taken up from its Pause carries no input told before the Pause (exact rules I4, l.167: "Resumes; clears old input")', () => {
  for (const window of WINDOWS) {
    it(`${window}: THE CONTROL: a steer told carries the rider on with no Pause, and under the Pause the rider stands`, () => {
      const core = riding(window);
      const start = place(core);
      core.steer(STEER.x, STEER.y);
      steps(core, HELD_STEPS);
      const held = place(core);
      expect(held.x, 'the steer moves the rider').toBeGreaterThan(start.x);
      steps(core, WATCHED_STEPS);
      const on = place(core);
      expect(on.x, 'the steer told once carries on').toBeGreaterThan(held.x);
      paused(core);
      const found = place(core);
      steps(core, WATCHED_STEPS);
      expect(place(core), 'under the Pause the rider stands').toEqual(found);
    }, RIDES_LOOP_MS);

    for (const road of ROADS) {
      it(`${window}, ${road.name}: THE CONTROL: a steer told after the ride is taken up moves the rider`, () => {
        const core = riding(window);
        paused(core);
        steps(core, WATCHED_STEPS);
        takenUp(core, road);
        const before = place(core);
        core.steer(STEER.x, STEER.y);
        steps(core, HELD_STEPS);
        expect(place(core).x, 'the new steer is taken').toBeGreaterThan(before.x);
      }, RIDES_LOOP_MS);

      it(`${window}, ${road.name}: the steer told before the Pause, and none since: the rider is not carried on by it`, () => {
        const core = riding(window);
        core.steer(STEER.x, STEER.y);
        steps(core, HELD_STEPS - 1);
        const before = place(core);
        core.step();
        const one = far(place(core), before);
        expect(one, 'one step\'s travel under the steer').toBeGreaterThan(0);
        paused(core);
        const found = place(core);
        steps(core, WATCHED_STEPS);
        expect(place(core), 'under the Pause the rider stands').toEqual(found);
        takenUp(core, road);
        steps(core, WATCHED_STEPS);
        const after = place(core);
        steps(core, WATCHED_STEPS);
        const later = place(core);
        const said = `found at ${JSON.stringify(found)}, ${WATCHED_STEPS} steps after Resume at ${JSON.stringify(after)}, ${WATCHED_STEPS} more at ${JSON.stringify(later)}; one step's travel ${one}`;
        expect(far(after, found), `the rider stands within one step's travel of where the Pause found it (${said})`).toBeLessThanOrEqual(one);
        expect(later, `the rider is at rest (${said})`).toEqual(after);
      }, RIDES_LOOP_MS);

      it(`${window}, ${road.name}: the same steer told ANEW after the ride is taken up moves the rider (the core holds no steer as sent that the rules have let go)`, () => {
        const core = riding(window);
        core.steer(STEER.x, STEER.y);
        steps(core, HELD_STEPS);
        paused(core);
        steps(core, WATCHED_STEPS);
        takenUp(core, road);
        steps(core, WATCHED_STEPS);
        const before = place(core);
        core.steer(STEER.x, STEER.y);
        steps(core, HELD_STEPS);
        expect(place(core).x, 'the same steer told anew is taken').toBeGreaterThan(before.x);
      }, RIDES_LOOP_MS);

      it(`${window}, ${road.name}: the facing side told before the Pause, and none since: no told side stands (the input \`face\`; a pick to ask it)`, () => {
        const core = riding(window);
        core.face(SIDE);
        steps(core, HELD_STEPS);
        expect(core.state()!.rider.faceTold, 'the told side stands on the ride').toBe(SIDE);
        paused(core);
        steps(core, WATCHED_STEPS);
        takenUp(core, road);
        steps(core, WATCHED_STEPS);
        expect(core.state()!.rider.faceTold, 'the side told before the Pause is taken away').toBeUndefined();
      }, RIDES_LOOP_MS);
    }
  }
});
