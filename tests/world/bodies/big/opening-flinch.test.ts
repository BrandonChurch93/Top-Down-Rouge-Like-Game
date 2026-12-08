// THE QUARRELMASTER HIT AND KILLED IN HIS OPENING (src/world/bodies/big/quarrelmaster.ts).
// HIT IN IT: the game as it is, RULED by the lead on Dec 8, 2026, 3:31 AM MT on the look's sheets: "THE FLINCH IN
// THE OPENING: THE GAME AS IT IS ... the winded key recoiled by code keeps him down. FLINCH_IN_THE_OPENING and
// its lines come OUT of your file: a refused look does not sleep in the code of the game." Measured here: he
// keeps the winded key and no bow through every tick of an opening he is hit in.
// KILLED IN IT: a look that sleeps (DEATH_FROM_THE_KNEE, deathFromTheKnee; the same mail: "THE WAY OF THE LOOK,
// YES, TO BE BUILT ... the lines of the death sleep on your branch until the word of the scene stands").
// Measured here: that the game is as it was while the word is false (the upright flinch key through the hitstop,
// the fall from its first key), and what the look's own function names where it is asked.
// Every number is read by name from the body's clips; a tick typed here is a tick of the test's own asking.
import { describe, expect, it } from 'vitest';
import { bigPoseAt } from '../../../../src/world/bodies/big/big';
import type { BigMoment } from '../../../../src/world/bodies/big/big';
import { layeredPoseAt } from '../../../../src/world/bodies/big/layered';
import * as quarrelmaster from '../../../../src/world/bodies/big/quarrelmaster';
import { DEATH_FROM_THE_KNEE, deathFromTheKnee, quarrelmasterBody } from '../../../../src/world/bodies/big/quarrelmaster';

const body = quarrelmasterBody();
const clips = body.clips;
const LONG = clips.times.opening, FLINCH = clips.flinch.ticks;
const at = (over: Partial<BigMoment> = {}): BigMoment => ({ id: 0, open: false, speed: 0, ...over });
const opening = (over: Partial<BigMoment> = {}): BigMoment => at({ state: 'opening', stateSince: 0, until: LONG, open: true, ...over });
/** The ticks of the opening the test hits him at: its first, one in its middle, and the last a whole flinch fits after. */
const HITS = [0, Math.floor(LONG / 2), LONG - FLINCH];
const shows = (m: BigMoment, now: number) => body.lay(layeredPoseAt(body, m, now), body.momentOf ? body.momentOf(m) : m, 0, now);

describe('the Quarrelmaster hit in his opening, as the game is', () => {
  it('holds no look of a flinch in the opening: the refused look is out of his file', () => {
    expect(Object.keys(quarrelmaster).filter((name) => /flinch/i.test(name))).toEqual([]);
  });

  it('keeps the winded key and no bow through every tick of an opening he is hit in', () => {
    expect(FLINCH).toBeGreaterThan(0);
    expect(LONG).toBeGreaterThan(FLINCH);
    for (const hitAt of HITS) {
      for (let now = 0; now < LONG; now++) {
        const m = opening({ hitAt });
        expect(body.ownPose?.(m, now), `hit at ${hitAt}, tick ${now}`).toBeUndefined();
        const pose = layeredPoseAt(body, m, now), s = shows(m, now);
        expect(pose.clip, `hit at ${hitAt}, tick ${now}`).toBe('open');
        expect(s.body.startsWith('open-'), `hit at ${hitAt}, tick ${now}: ${s.body}`).toBe(true);
        expect(s.bow).toBeUndefined();
      }
    }
  });
});

/** The tick the tests kill him at, in the middle of an opening, and a dead moment as the scene hands one today: it stands, and says its last hit and its death and no state. */
const DIED = Math.floor(LONG / 2), HITSTOP = clips.times.deathHitstop, FALL = clips.times.deathFall;
const dead = (over: Partial<BigMoment> = {}): BigMoment => at({ hitAt: DIED, deadAt: DIED, ...over });
/** The body keys laid tick by tick from his death to the end of his fall, each once in the order it first shows. */
function fallOf(lay: (m: BigMoment, now: number) => string, m: BigMoment): string[] {
  const seen: string[] = [];
  for (let now = DIED; now < DIED + HITSTOP + FALL; now++) { const b = lay(m, now); if (seen[seen.length - 1] !== b) seen.push(b); }
  return seen;
}

describe('the Quarrelmaster killed in his opening, as the game is', () => {
  it('is the game of before: the word of the look is false', () => {
    expect(DEATH_FROM_THE_KNEE).toBe(false);
  });

  it('shows the upright flinch key through the hitstop and falls through its three keys from the first, though the body was asked winded on every tick before', () => {
    expect(HITSTOP).toBeGreaterThan(0);
    expect(clips.deathKeys).toBe(3);
    for (let now = 0; now < DIED; now++) expect(shows(opening(), now).body.startsWith('open-')).toBe(true);
    for (let now = DIED; now < DIED + HITSTOP; now++) expect(shows(dead(), now).body, `tick ${now}`).toBe('flinch-1');
    expect(fallOf((m, now) => shows(m, now).body, dead())).toEqual(['flinch-1', 'death-1', 'death-2', 'death-3']);
  });
});

describe('the look of his death from the winded pose (deathFromTheKnee), asked by no body of the game', () => {
  /** What the look shows of a moment: its own pose where it names one, else the clips'; laid as the body lays it, the look's lay over it. */
  const lookOf = (knee: ReturnType<typeof deathFromTheKnee>) => (m: BigMoment, now: number): string => {
    const hitstop = m.deadAt !== undefined && now - m.deadAt < HITSTOP;
    const pose = (hitstop ? knee.own({ ...m, deadAt: undefined }, m.deadAt!) : undefined) ?? layeredPoseAt(body, m, now);
    return knee.lay(pose, m, body.lay(pose, m, 0, now)).body;
  };
  /** A look that saw him winded on every tick of the opening before DIED. */
  const sawHimWinded = (): ReturnType<typeof deathFromTheKnee> => {
    const knee = deathFromTheKnee(clips);
    for (let now = 0; now < DIED; now++) expect(knee.own(opening(), now)).toBeUndefined();
    return knee;
  };

  it('keeps through the hitstop the winded key of the tick he died, recoiled as the opening recoils it', () => {
    const knee = sawHimWinded(), pose = knee.own(dead({ deadAt: undefined }), DIED);
    expect(pose?.clip).toBe('open');
    expect(pose).toEqual(bigPoseAt(clips, opening({ hitAt: DIED, until: undefined }), DIED));
    // the recoil is there: the same key with no hit is another pose
    expect(pose).not.toEqual(bigPoseAt(clips, opening({ until: undefined }), DIED));
    expect(body.lay(pose!, dead(), 0, DIED).body.startsWith('open-')).toBe(true);
    expect(body.lay(pose!, dead(), 0, DIED).bow).toBeUndefined();
  });

  it('begins the fall on the key in which he kneels and shows no upright key from his death to the fall\'s end', () => {
    expect(fallOf(lookOf(sawHimWinded()), dead())).toEqual([shows(opening({ hitAt: DIED, until: undefined }), DIED).body, 'death-2', 'death-3']);
  });

  it('holds each key of the fall the ticks the game holds it, the second through the first\'s too', () => {
    const look = lookOf(sawHimWinded());
    for (let now = DIED + HITSTOP; now < DIED + HITSTOP + FALL; now++) {
      const game = shows(dead(), now).body;
      expect(look(dead(), now), `tick ${now}`).toBe(game === 'death-1' ? 'death-2' : game);
    }
  });

  it('leaves a death it did not see him winded before as the game shows it: another body, a death long after, a body that moves', () => {
    const knee = sawHimWinded();
    expect(knee.own(dead({ id: 1, deadAt: undefined }), DIED)).toBeUndefined();
    expect(fallOf(lookOf(knee), dead({ id: 1 }))).toEqual(['flinch-1', 'death-1', 'death-2', 'death-3']);
    expect(knee.own(dead({ deadAt: undefined, hitAt: DIED + LONG }), DIED + LONG)).toBeUndefined();
    expect(knee.own(dead({ deadAt: undefined, speed: 1 }), DIED)).toBeUndefined();
    for (const state of ['rest', 'tell', 'strike', 'recovery', 'entry', 'start', 'beat', 'jam']) expect(knee.own(at({ state, stateSince: 0, until: LONG, hitAt: DIED }), DIED), state).toBeUndefined();
  });

  it('needs no memory where a dead moment itself says the opening (no scene says it today)', () => {
    const knee = deathFromTheKnee(clips), m = dead({ state: 'opening' });
    const first = bigPoseAt(clips, m, DIED + HITSTOP);
    expect(first.frame).toBe('death-1');
    expect(knee.lay(first, m, body.lay(first, m, 0, DIED + HITSTOP)).body).toBe('death-2');
  });
});
