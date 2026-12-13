// A STRIKE THAT TRAVELS UP THE SCREEN DOES NOT TURN THE BODY'S HEAD DOWN IT. Row O2604, its share by code
// (Dec 12, 2026). This file came first, RED BY INTENT; the cure came in the commit after it, and the file stays
// as the guard.
//
// THE PLAN (game-plan/ENEMIES-behaviours.md l.618): "Mirror the body for left ... A code tilt of up to
// `enemy_facing_tilt_deg` 8 degrees into travel can sell direction but never change the hurt shape."
// WHAT STOOD: in every strike a big body's head was turned DOWN the screen by the whole tilt limit, whatever way
// the strike went (src/world/bodies/big/big.ts, attackPose: `tilt`, unturned). A strike that stands, or goes
// level or down, reads right so. A lunge that goes UP the screen said the wrong way, by more than the walk ever
// did: the Giant Hellhound's first two leaps of his Pounce Chain go nearly straight up (row O2604; his keys are
// painted in profile, and new keys are takes, which wait). The walk had the same fault and the lead ruled it
// (gp173, Dec 10, 2026, 2:14 PM MT): "you turn the lean of the big bodies by the upward or downward share of
// that way, never past the plans limit" (./way.ts).
// PICK (the giants' painter's, by rule 24, on that ruling and the plan's line above): a strike keeps its whole
// forward tilt where the body says no way and on a way that goes level or down the screen; on a way that goes
// up, the tilt is the share of the way that does not go up: whole on a level way, none straight up. The head is
// never LIFTED by a strike: the tilt is never above what it was and never turned back, so no body's top stands
// higher than before (./top.ts gives a giant's strike both limits whole), and nothing else of the pose moves.
// To undo: the strike's `tilt` whole again in attackPose.
// The way is the item's `moveAngle` (./way.ts, wayOf): 0 to the right, a quarter turn down the screen.
import { describe, expect, it } from 'vitest';
import { bigPoseAt } from '../../../../src/world/bodies/big/big';
import type { BigMoment, BigPose } from '../../../../src/world/bodies/big/big';
import { chargerGiantBody } from '../../../../src/world/bodies/big/charger';
import { GIANT_HELLHOUND_PART, flankerGiantBody } from '../../../../src/world/bodies/big/flanker';
import { giantBody } from '../../../../src/world/bodies/big/giant';
import { heavyGiantBody } from '../../../../src/world/bodies/big/heavy';
import { ogreBody } from '../../../../src/world/bodies/big/ogre';
import type { BigBody } from '../../../../src/world/bodies/big/painter';
import { codeMotionOfBig } from '../../../../src/world/bodies/big/plan';

const EPS = 1e-9;
const TURN = 2 * Math.PI;
const UP = -TURN / 4, DOWN = TURN / 4, RIGHT = 0, LEFT = Math.PI;
/** The ways tried: so many round the whole turn (the test's own), and the four straight ways. */
const WAYS_A_TURN = 16;
const WAYS = [...Array.from({ length: WAYS_A_TURN }, (_, k) => (TURN * k) / WAYS_A_TURN - Math.PI + TURN / WAYS_A_TURN / 2), UP, DOWN, RIGHT, LEFT];
/** The tick a strike of the test ends (the test's own). */
const UNTIL = 1000;
const LIMIT = codeMotionOfBig().tiltRad;
/** The share of its strike's forward tilt a body shows going the way `way`: the pick at the head of this file. */
const share = (way: number | undefined): number => (way === undefined ? 1 : 1 + Math.min(0, Math.sin(way)));

const BODIES: [string, BigBody][] = [
  ['the Giant Hellhound', flankerGiantBody(GIANT_HELLHOUND_PART)],
  ['the Giant Gargoyle Hound', flankerGiantBody()],
  ['the Giant Boar Raider', giantBody()],
  ['the Giant Battering Rammer', chargerGiantBody()],
  ['the Giant Barkskin Treant', heavyGiantBody()],
  ['the Siege-Breaker Ogre', ogreBody()],
];

/** Every pose of every strike of the body, of every run its strike names, going the way `way`. */
function strikes(body: BigBody, way: number | undefined): BigPose[] {
  const out: BigPose[] = [];
  for (const a of body.clips.attacks) {
    const runs: (number | undefined)[] = a.strikeFrames && a.strikeFrames.length > 0 ? a.strikeFrames.map((_, run) => run) : [undefined];
    for (const run of runs) {
      const moment: BigMoment = { id: 0, open: false, state: 'strike', card: a.names[0], run, until: UNTIL, way };
      for (let now = UNTIL - a.strike.ticks; now < UNTIL; now++) out.push(bigPoseAt(body.clips, moment, now));
    }
  }
  return out;
}
const but = (p: BigPose): unknown[] => [p.frame, p.clip, p.key, p.t, p.squash, p.alpha];

describe.each(BODIES)('O2604, the share by code: %s strikes with his head toward the way he goes', (_name, body) => {
  const still = strikes(body, undefined);

  it('strikes at all, and with no way said every pose of a strike is turned forward by the whole limit, as before', () => {
    expect(still.length).toBeGreaterThan(0);
    for (const p of still) expect(p.tilt).toBe(LIMIT);
  });

  it('on a way that goes level or down the screen the strike is turned forward by the whole limit, as before', () => {
    for (const way of WAYS.filter((w) => Math.sin(w) >= -EPS)) {
      const poses = strikes(body, way);
      expect(poses.length).toBe(still.length);
      for (const p of poses) expect(Math.abs(p.tilt - LIMIT), `the way ${way}`).toBeLessThan(EPS);
    }
  });

  it('going straight up the screen no pose of a strike turns the head down it', () => {
    const down = strikes(body, UP).filter((p) => p.tilt > EPS);
    expect(`${down.length} of ${still.length} poses`).toBe(`0 of ${still.length} poses`);
  });

  it('on a way that goes up, the forward tilt is the share of the way that does not go up, never lifted and never above the limit', () => {
    const off: string[] = [];
    for (const way of WAYS.filter((w) => Math.sin(w) < -EPS)) {
      const poses = strikes(body, way), want = LIMIT * share(way);
      const wrong = poses.filter((p) => Math.abs(p.tilt - want) >= EPS || p.tilt < -EPS || p.tilt > LIMIT + EPS).length;
      if (wrong > 0) off.push(`the way ${way.toFixed(3)}: ${wrong} of ${poses.length} poses`);
    }
    expect(off).toEqual([]);
  });

  it('the way moves the tilt alone: the key, its clip, its tick, the squash and the strength are the same on every way', () => {
    for (const way of WAYS) expect(strikes(body, way).map(but)).toEqual(still.map(but));
  });
});
