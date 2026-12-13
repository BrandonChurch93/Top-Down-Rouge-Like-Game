// A RECOVERY BEGINS WHERE ITS STRIKE ENDED: AFTER A LEAP UP THE SCREEN THE HEAD IS NOT THROWN DOWN IT. Row O3442
// (Dec 12, 2026). This file comes first, RED BY INTENT; the cure comes in the commit after it.
//
// THE PLAN (game-plan/ENEMIES-behaviours.md l.618): "Use the locked attack vector ... not the last direction
// input" and "A code tilt of up to `enemy_facing_tilt_deg` 8 degrees into travel can sell direction but never
// change the hurt shape."
// WHAT STANDS (src/world/bodies/big/big.ts, attackPose): a strike that goes up the screen keeps of its forward
// tilt the share that does not go up (row O2604, ./strike-way.test.ts); the recovery after it begins at the
// WHOLE limit whatever the strike did. MEASURED from the keys and the plan's lines: after a lunge straight up
// the Giant Hellhound's head goes from upright to the whole limit on the recovery's first step, thrown DOWN the
// screen as he lands; every later step of the recovery moves it by a small part of that.
// WHY THE RECOVERY CANNOT READ THE WAY: in a recovery the body stands and its item says no way (`moveAngle`,
// ./way.ts). It still says its AIM: the item's `angle`, "the aim of the body's act ... It stands in every state
// of an act" (src/contracts/world.ts).
// PICK (the giants' painter's, by rule 24): the recovery of an attack WHOSE STRIKE TRAVELS begins from the share
// of its aim that does not go up (./way.ts, strikeShareOf) and eases to upright as before; the recovery of an
// attack whose strike STANDS is as it was. Which attack travels is the body's own word, `travels` on BigAttack:
// the Pounce Chain, the Cut-in and the Ram, and no other. The moment's word is `aim`. To undo: no
// attack says `travels`.
// NOT HELD HERE, measured at the look at play: whether the item's `angle` in the recovery of a Pounce Chain is
// the LAST lunge's lane.
import { describe, expect, it } from 'vitest';
import { bigPoseAt } from '../../../../src/world/bodies/big/big';
import type { BigAttack, BigMoment, BigPose } from '../../../../src/world/bodies/big/big';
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
/** The aims tried: so many round the whole turn (the test's own), and the four straight ways. */
const AIMS_A_TURN = 16;
const AIMS = [...Array.from({ length: AIMS_A_TURN }, (_, k) => (TURN * k) / AIMS_A_TURN - Math.PI + TURN / AIMS_A_TURN / 2), UP, DOWN, RIGHT, LEFT];
/** The tick a state of the test ends (the test's own). */
const UNTIL = 1000;
const LIMIT = codeMotionOfBig().tiltRad;
/** The share of its strike's forward tilt a body keeps going the way `way` (./strike-way.test.ts). */
const share = (way: number | undefined): number => (way === undefined ? 1 : 1 + Math.min(0, Math.sin(way)));
/** The body's word that the strike of an attack moves it, read by its name whether or not BigAttack types it yet. */
const travels = (a: BigAttack): boolean => (a as BigAttack & { readonly travels?: boolean | undefined }).travels === true;

/** Each body, and the cards of it whose strike travels (by the card's first name). */
const BODIES: [string, BigBody, string[]][] = [
  // a Flanker holds both cards, and both move him
  ['the Giant Hellhound', flankerGiantBody(GIANT_HELLHOUND_PART), ['cutin', 'pounce']],
  ['the Giant Gargoyle Hound', flankerGiantBody(), ['cutin', 'pounce']],
  ['the Giant Battering Rammer', chargerGiantBody(), ['ram']],
  // his Charge travels, but a Breaker in a recovery turns to face the rider (src/sim/boss/index.ts, `earns`): his
  // aim there is not the Charge's lane, and a tilt that followed the rider would sway. He says none.
  ['the Siege-Breaker Ogre', ogreBody(), []],
  ['the Giant Boar Raider', giantBody(), []],
  ['the Giant Barkskin Treant', heavyGiantBody(), []],
];

/** Every pose of the recovery of `a`, first step first, with the aim `aim` said (the item's `angle`). */
function recovery(body: BigBody, a: BigAttack, aim: number | undefined): BigPose[] {
  // `aim` is read by its name whether or not BigMoment types it yet
  const moment = { id: 0, open: false, state: 'recover', card: a.names[0], until: UNTIL, aim } as BigMoment;
  return Array.from({ length: a.recovery.ticks }, (_, k) => bigPoseAt(body.clips, moment, UNTIL - a.recovery.ticks + k));
}
/** The last pose of the strike of `a` going the way `way` (its last run, where it names runs). */
function lastOfStrike(body: BigBody, a: BigAttack, way: number): BigPose {
  const run = a.strikeFrames && a.strikeFrames.length > 0 ? a.strikeFrames.length - 1 : undefined;
  return bigPoseAt(body.clips, { id: 0, open: false, state: 'strike', card: a.names[0], run, until: UNTIL, way }, UNTIL - 1);
}
const but = (p: BigPose): unknown[] => [p.frame, p.clip, p.key, p.t, p.squash, p.alpha];
const goesUp = (aim: number): boolean => Math.sin(aim) < -EPS;

describe.each(BODIES)('O3442: %s recovers from where his strike ended', (_name, body, moving) => {
  const attacks = body.clips.attacks;

  it('says `travels` of the cards whose strike moves him, and of no other', () => {
    expect(attacks.filter(travels).map((a) => a.names[0]).sort()).toEqual([...moving].sort());
  });

  it('after a strike that travels up the screen the recovery\'s first step stands where the strike\'s last stood: no jump', () => {
    const off: string[] = [];
    for (const a of attacks.filter((x) => moving.includes(x.names[0]!))) {
      for (const aim of AIMS.filter(goesUp)) {
        const jump = Math.abs(recovery(body, a, aim)[0]!.tilt - lastOfStrike(body, a, aim).tilt);
        if (jump >= EPS) off.push(`${a.names[0]}, the aim ${aim.toFixed(3)}: a jump of ${jump.toFixed(4)} rad`);
      }
    }
    expect(off).toEqual([]);
  });

  it('on an aim level or down, and with no aim said, every step of every recovery is as before: the whole limit eased to upright', () => {
    for (const a of attacks) {
      const still = recovery(body, a, undefined);
      expect(still.length).toBeGreaterThan(0);
      expect(Math.abs(still[0]!.tilt - LIMIT)).toBeLessThan(EPS);
      for (const aim of AIMS.filter((w) => !goesUp(w))) expect(recovery(body, a, aim), `${a.names[0]}, the aim ${aim}`).toEqual(still);
    }
  });

  it('an attack whose strike stands recovers as before on every aim', () => {
    for (const a of attacks.filter((x) => !moving.includes(x.names[0]!))) {
      const still = recovery(body, a, undefined);
      for (const aim of AIMS) expect(recovery(body, a, aim), `${a.names[0]}, the aim ${aim}`).toEqual(still);
    }
  });

  it('a recovery never lifts the head, never passes the limit and never grows; the aim moves the tilt alone', () => {
    for (const a of attacks) {
      const still = recovery(body, a, undefined);
      for (const aim of AIMS) {
        const poses = recovery(body, a, aim);
        expect(poses.map(but)).toEqual(still.map(but));
        poses.forEach((p, k) => {
          expect(p.tilt).toBeGreaterThan(-EPS);
          expect(p.tilt).toBeLessThan(LIMIT + EPS);
          expect(p.tilt).toBeLessThan(still[k]!.tilt + EPS);
          if (k > 0) expect(p.tilt).toBeLessThan(poses[k - 1]!.tilt + EPS);
        });
        // it begins from the strike's own share where it travels, and from the whole limit where it stands
        expect(Math.abs(poses[0]!.tilt - LIMIT * (moving.includes(a.names[0]!) ? share(aim) : 1)), `${a.names[0]}, the aim ${aim}`).toBeLessThan(EPS);
      }
    }
  });
});
