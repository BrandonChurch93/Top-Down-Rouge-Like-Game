// A GIANT KILLED AS ITS OPENING CLOSES (src/world/bodies/big/big.ts, bigPoseAt, `blowOf`).
// THE FAULT, named as the known limit of the recovery into the opening (BigClips.openInto; ./into-opening.test.ts):
// the keys a body leaves out of its added attack's recovery show as the opening closes, and it comes up through
// them into its walk. A dead item said the scene's bit `open` and no clock, so a body killed in those keys was
// drawn back in the opening's key for the freeze, one switch of a key at the blow, and then fell from the low key
// its body names for a fall out of an opening (BigClips.openFall), though it had come up.
// THE WORD (the contract builder's clause, 3047436555e092eda5aadf94f369f9bb2702323e on agent/door-cover,
// src/contracts/world.ts l.415 to l.423, as he wrote it to me on Dec 10, 2026, 2:29 AM MT): "on a dead item that
// says the bit `open`, `stateSince` and `until` as its living item said them at the last tick the scene saw it
// alive ... each absent where the living item said none and on every dead body without the bit; no `state` but
// 'aloft', no key's name, no `card`. The scene has not written them yet ...: until his sha an item says neither,
// so read them as absent-safe." The bit is laid for a death in the word `opening` alone (the lead's ruling of
// Dec 8, 2026, 4:45 AM MT; ./death-in-opening.test.ts), so the bit with an end is the opening's own clock.
// THE ORDER (the lead, Dec 10, 2026, 2:38 AM MT): "then road C on the contract builders clause once the scene
// writes it." This file is the painter's half, red first, and changes no picture of the game until an item says
// the two words: every test of an item that says neither holds what was drawn before.
// WHAT IS HELD:
//   the freeze holds the key the living body showed on that tick, pose and all, and no opening's key;
//   PICK, mine (a question inside my own piece; no line of the plan names a fall begun in a recovery's last
//   keys; the cards write those keys as the body come up: game-plan/boss-cards/LA6-ashen-citadel.md l.194,
//   "3. Scrambles back onto all four claws into prowling rest", l.208, "3. Squares back into wide hunched rest
//   stance"): from those keys it falls as a body killed standing falls, from the first key of its death, with no
//   ease. The low key and the ease are for a body that lies (the lead's ruling of Dec 8, 2026, 3:31 AM MT, "the
//   fall begun on the kneeling key reads right"). To undo: `blowOf` gives the moment back as it is.
//   killed while the opening's key is held, with the two words or without: every pose as before.
// Every number is read by name from the body's clips; a tick typed here is a tick of the test's own asking.
import { describe, expect, it } from 'vitest';
import { FLAG } from '../../../../src/world/index';
import type { WorldItem } from '../../../../src/contracts/world';
import { bigMomentOf, bigPoseAt, deathTicks } from '../../../../src/world/bodies/big/big';
import type { BigAttack, BigMoment, BigPose } from '../../../../src/world/bodies/big/big';
import type { BigBody } from '../../../../src/world/bodies/big/painter';
import { giantBody, GIANT_BOAR_PART, GIANT_SKITTERER_PART, GIANT_DRAUGR_PART, GIANT_REDCAP_PART, GIANT_ACOLYTE_PART, GIANT_ASH_PART } from '../../../../src/world/bodies/big/giant';
import { flankerGiantBody, GIANT_HOUND_PART, GIANT_JACKAL_PART, GIANT_STALKER_PART, GIANT_GLOAM_PART, GIANT_WHEEL_PART, GIANT_HELLHOUND_PART } from '../../../../src/world/bodies/big/flanker';
import { heavyGiantBody, GIANT_GOLEM_PART, GIANT_KNIGHT_PART } from '../../../../src/world/bodies/big/heavy';
import { chargerGiantBody, GIANT_RAMMER_PART, GIANT_RAM_PART, GIANT_LANCER_PART, GIANT_JUGGERNAUT_PART } from '../../../../src/world/bodies/big/charger';

/** The giants whose packs stand (./into-opening.test.ts names which lay keys before the opening and which do not). */
const GIANTS: readonly BigBody[] = [
  ...[GIANT_BOAR_PART, GIANT_SKITTERER_PART, GIANT_DRAUGR_PART, GIANT_REDCAP_PART, GIANT_ACOLYTE_PART, GIANT_ASH_PART].map((p) => giantBody(p)),
  ...[GIANT_HOUND_PART, GIANT_JACKAL_PART, GIANT_STALKER_PART, GIANT_GLOAM_PART, GIANT_WHEEL_PART, GIANT_HELLHOUND_PART].map((p) => flankerGiantBody(p)),
  ...[GIANT_GOLEM_PART, GIANT_KNIGHT_PART].map((p) => heavyGiantBody(p)),
  ...[GIANT_RAMMER_PART, GIANT_RAM_PART, GIANT_LANCER_PART, GIANT_JUGGERNAUT_PART].map((p) => chargerGiantBody(p)),
];
const closes = GIANTS.filter((b) => b.clips.openInto !== undefined).map((b) => [b.part, b] as const);
const holds = GIANTS.filter((b) => b.clips.openInto === undefined).map((b) => [b.part, b] as const);

/** A tick far from 0 at which the tests begin the opening. The test's own, no number of the game. */
const T0 = 5000;
const at = (over: Partial<BigMoment> = {}): BigMoment => ({ id: 0, open: false, ...over });
const added = (b: BigBody): BigAttack => b.clips.attacks[b.clips.attacks.length - 1]!;
/** The ticks the keys left out stand as the opening closes. */
const tailOf = (b: BigBody): number => added(b).recovery.ticks - added(b).recovery.starts[b.clips.openInto!]!;
const until = (b: BigBody): number => T0 + b.clips.times.opening;
/** The living body in its opening, hit on the tick `hitAt`, as the scene's item says it. */
const living = (b: BigBody, hitAt: number): BigMoment => at({ state: 'opening', stateSince: T0, until: until(b), open: true, speed: 0, hitAt });
/** The dead item of a body killed in its opening on the tick `died`, as the clause has the scene say it: the bit and the two words, no state. */
const dead = (b: BigBody, died: number): BigMoment => at({ stateSince: T0, until: until(b), open: true, speed: 0, hitAt: died, deadAt: died });
/** The dead item as the scene says it today: the bit alone. */
const deadBare = (died: number): BigMoment => at({ open: true, speed: 0, hitAt: died, deadAt: died });
/** A body killed standing: no bit, no word. */
const deadStanding = (died: number): BigMoment => at({ speed: 0, hitAt: died, deadAt: died });
const through = (b: BigBody, m: BigMoment, died: number): BigPose[] => Array.from({ length: deathTicks(b.clips) + 2 }, (_, k) => bigPoseAt(b.clips, m, died + k));
/** Every tick the keys left out show: the ticks left of the opening, from the first of them to the last. */
const closing = (b: BigBody): number[] => Array.from({ length: tailOf(b) }, (_, k) => until(b) - tailOf(b) + k);

describe('the giants asked', () => {
  it('are the eighteen whose packs stand: thirteen lay keys as the opening closes, five hold its key to the end', () => {
    expect(GIANTS.length).toBe(closes.length + holds.length);
    expect([closes.length, holds.length]).toEqual([13, 5]);
    for (const [, b] of closes) expect(tailOf(b), b.part).toBeGreaterThan(0);
  });

  it('the two words are read off a dead item by bigMomentOf, and no state', () => {
    const item = { kind: 'enemy', id: 7, x: 3, y: 4, x2: 0, y2: 0, size: 0, size2: 0, angle: 0, arc: 0, facing: 1, look: GIANT_HELLHOUND_PART, form: 'giant', t: 0, value: 1, flags: FLAG.open, speed: 0, since: 0, hitAt: T0 + 9, deadAt: T0 + 9, stateSince: T0, until: T0 + 40 } as unknown as WorldItem;
    const m = bigMomentOf(item, FLAG.open, FLAG.stunned);
    expect([m.open, m.state, m.stateSince, m.until, m.deadAt]).toEqual([true, undefined, T0, T0 + 40, T0 + 9]);
  });
});

describe('a giant killed while the keys left out show, its dead item saying the opening\'s clock', () => {
  it.each(closes)('%s holds through the freeze the key it showed alive on that tick, pose and all, and no key of the opening', (_part, b) => {
    for (const died of closing(b)) {
      const alive = bigPoseAt(b.clips, living(b, died), died);
      expect(alive.frame, `tick ${died}`).toContain('-recovery-');
      for (let now = died; now < died + b.clips.times.deathHitstop; now++) {
        const p = bigPoseAt(b.clips, dead(b, died), now);
        expect(p.frame, `died ${died}, tick ${now}`).toBe(alive.frame);
        expect([p.squash, p.tilt, p.alpha], `died ${died}, tick ${now}`).toEqual([alive.squash, alive.tilt, alive.alpha]);
        expect(p.clip).toBe('hitstop');
      }
    }
  });

  it.each(closes)('%s then falls as a body killed standing falls: from the first key of its death, every key, no ease', (_part, b) => {
    for (const died of closing(b)) {
      const fell = through(b, dead(b, died), died).slice(b.clips.times.deathHitstop);
      const standing = through(b, deadStanding(died), died).slice(b.clips.times.deathHitstop);
      expect(fell, `died ${died}`).toEqual(standing);
      expect(fell[0]!.frame).toBe('death-1');
      for (const p of fell) expect(p.ease).toBeUndefined();
    }
  });

  it.each(closes)('%s red control: the dead item that says the bit alone is drawn as before, the opening\'s key through the freeze', (_part, b) => {
    const died = closing(b)[0]!;
    for (let now = died; now < died + b.clips.times.deathHitstop; now++) expect(bigPoseAt(b.clips, deadBare(died), now).frame).toMatch(/^open-/);
  });
});

describe('what stands as before', () => {
  it.each(closes)('%s killed while the opening\'s key is held: every pose with the two words is the pose without them', (_part, b) => {
    const held = b.clips.times.opening - tailOf(b);
    for (const died of [T0, T0 + Math.floor(held / 2), T0 + held - 1]) {
      expect(bigPoseAt(b.clips, living(b, died), died).frame, `tick ${died}`).toMatch(/^open-/);
      expect(through(b, dead(b, died), died), `died ${died}`).toEqual(through(b, deadBare(died), died));
    }
  });

  it.each(holds)('%s, which lays no key as its opening closes: every pose with the two words is the pose without them, to the opening\'s last tick', (_part, b) => {
    for (const died of [T0, until(b) - Math.ceil(b.clips.times.opening / 2), until(b) - 1]) expect(through(b, dead(b, died), died), `died ${died}`).toEqual(through(b, deadBare(died), died));
  });

  it.each(closes)('%s killed standing with a clock on its item and no bit: the clock is not read', (_part, b) => {
    const died = closing(b)[0]!;
    expect(through(b, { ...deadStanding(died), stateSince: T0, until: until(b) }, died)).toEqual(through(b, deadStanding(died), died));
  });
});
