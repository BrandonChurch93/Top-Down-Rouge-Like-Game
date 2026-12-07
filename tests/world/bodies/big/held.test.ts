// A giant held by the rules (a Freeze: game-plan/GAME-PLAN-systems.md l.175, "it cannot move or attack";
// src/sim/boss/index.ts, `frozen`: the clock of a walk, a rest, a recovery or an opening stands for the tick) holds
// his key as a regular does (src/world/bodies/clip.ts: a held body "stands in one key with no motion of the
// code's until it thaws or dies"). RULED by the lead on Dec 6, 2026, 7:48 AM MT: "A HELD GIANT HOLDS HIS KEY as a
// regular does: YES, red first". SEEN BEFORE IT, counted over the judged and stored rides of main fe55e8f6: the
// Giant Boar Raider named a flinch key in 10 held steps of his walk, the Ogre in 82 held steps of his rest.
// Every number here is read from the clips themselves; a tick is a tick of the rules.
import { describe, expect, it } from 'vitest';
import type { WorldItem, WorldSink } from '../../../../src/contracts/world';
import { FLAG } from '../../../../src/world/index';
import type { FrameBook } from '../../../../src/world/bodies/regular';
import { GIANT_BOAR_PART, bigPainter, giantBody } from '../../../../src/world/bodies/big/index';
import { bigMomentOf, bigPoseAt } from '../../../../src/world/bodies/big/big';
import type { BigClips, BigMoment, BigPose } from '../../../../src/world/bodies/big/big';
import { foxBody } from '../../../../src/world/bodies/big/fox';
import { ogreBody } from '../../../../src/world/bodies/big/ogre';
import { gaitLs } from '../../../../src/world/bodies/big/plan';

const giant = giantBody(), ogre = ogreBody();
const at = (over: Partial<BigMoment> = {}): BigMoment => ({ id: 0, open: false, ...over });
/** The shares of a tick a picture may be drawn at: the painter's `now` is the tick and the share between two. */
const SHARES = [0, 1 / 4, 1 / 2, 3 / 4];
/** A tick late in a ride, and a hold as long as a few flinches. */
const FROM = 1000;
const holdOf = (clips: BigClips): number => 3 * Math.ceil(clips.flinch.ticks);
const walk = gaitLs('Walk');

/**
 * The poses drawn through a hold as the rules play it: on each held tick the state's end moves on by one
 * (holdClocks), the speed told is 0, and a hit lands on every `hitEvery`-th tick (0: none).
 */
function through(clips: BigClips, state: string | undefined, left: number | undefined, hitEvery: number, more: Partial<BigMoment> = {}): BigPose[] {
  const out: BigPose[] = [];
  let hitAt: number | undefined;
  for (let k = 0; k < holdOf(clips); k++) {
    if (hitEvery > 0 && k % hitEvery === 0) hitAt = FROM + k;
    for (const share of SHARES) out.push(bigPoseAt(clips, at({ state, until: left === undefined ? undefined : FROM + k + left, speed: 0, hitAt, held: true, ...more }), FROM + k + share));
  }
  return out;
}
const same = (poses: readonly BigPose[]): BigPose[] => poses.filter((p) => p.frame !== poses[0]!.frame || p.squash !== poses[0]!.squash || p.tilt !== poses[0]!.tilt);

describe('a held giant holds his key', () => {
  const stands: readonly (readonly [string, BigClips, string | undefined, number | undefined])[] = [
    ['the giant in his walk', giant.clips, 'approach', undefined],
    ['the giant at rest', giant.clips, 'rest', 37],
    ['the giant in a recovery', giant.clips, 'recovery', 11],
    ['the giant in his opening', giant.clips, 'opening', 90],
    ['the giant with no word', giant.clips, undefined, undefined],
    ['the Ogre at rest', ogre.clips, 'rest', 37],
    ['the Ogre in his Wall Stun', ogre.clips, 'wallStun', 50],
    ['the Ogre on the wrong foot', ogre.clips, 'wrongFoot', 20],
  ];

  it('stands in one key with no motion of the code\'s through the hold, at every share of a tick', () => {
    for (const [what, clips, state, left] of stands) {
      const poses = through(clips, state, left, 0);
      expect(same(poses), what).toEqual([]);
      expect(poses[0]!.alpha, what).toBe(1);
    }
  });

  it('names no flinch key and takes no recoil from a hit, on the hold\'s first tick or on any after it', () => {
    for (const [what, clips, state, left] of stands) {
      const calm = through(clips, state, left, 0);
      for (const every of [1, 2, Math.ceil(clips.flinch.ticks)]) {
        const struck = through(clips, state, left, every);
        expect(struck.filter((p) => p.clip === 'flinch'), `${what}, a hit every ${every}`).toEqual([]);
        expect(struck, `${what}, a hit every ${every}`).toEqual(calm);
      }
    }
  });

  it('stands in a key of the clip his state plays: the walk\'s first where he walked, the rest\'s and the recovery\'s by their own clock, the opening\'s first', () => {
    expect(through(giant.clips, 'approach', undefined, 1)[0]!.frame).toBe('move-1');
    expect(through(giant.clips, undefined, undefined, 1)[0]!.frame).toBe('rest-1');
    expect(through(giant.clips, 'opening', 90, 1)[0]!.frame).toBe('open-1');
    expect(through(giant.clips, 'rest', 37, 1)[0]!.clip).toBe('rest');
    expect(through(giant.clips, 'recovery', 11, 1)[0]!.clip).toBe(`${giant.clips.attacks[0]!.prefix}-recovery`);
    expect(through(ogre.clips, 'wallStun', 50, 1)[0]!.clip).toBe('wallstun');
    // the key of a clock of the rules is the key he had on the tick before the hold: nothing snaps as the ice closes
    for (const [state, left, clips] of [['rest', 37, giant.clips], ['recovery', 11, giant.clips], ['wallStun', 50, ogre.clips], ['wrongFoot', 20, ogre.clips]] as const) {
      const before = bigPoseAt(clips, at({ state, until: FROM + left, speed: 0 }), FROM);
      expect(through(clips, state, left, 0)[0]!.frame, state).toBe(before.frame);
    }
  });
});

describe('the Fox held (src/sim/boss/role.ts, `held`: a Freeze holds its run, its rest, its recovery and its opening; the state\'s first tick and its end move on by one each held tick)', () => {
  const fox = foxBody(), poseAt = fox.poseAt!;
  /** The poses through a hold of the Fox, as `through` above; his state's first tick moves on with its end. */
  function ridden(state: string, left: number | undefined, hitEvery: number): BigPose[] {
    const out: BigPose[] = [];
    let hitAt: number | undefined;
    for (let k = 0; k < holdOf(fox.clips); k++) {
      if (hitEvery > 0 && k % hitEvery === 0) hitAt = FROM + k;
      for (const share of SHARES) out.push(poseAt(at({ state, stateSince: FROM + k - 40, until: left === undefined ? undefined : FROM + k + left, speed: 0, hitAt, held: true }), FROM + k + share));
    }
    return out;
  }
  const one = (poses: readonly BigPose[]): string[] => [...new Set(poses.map((p) => `${p.frame} ${p.over?.frame ?? ''} ${p.squash} ${p.tilt}`))];

  it('stands in one key of the boar and one of the rider through the hold, in his run and in his rest, and the gallop does not run on in place', () => {
    for (const [state, left] of [['run', undefined], ['rest', 37], ['spilled', 37]] as const) {
      expect(one(ridden(state, left, 0)), state).toHaveLength(1);
      expect(ridden(state, left, 0)[0]!.over, state).toBeDefined();
    }
  });

  it('names no flinch key and takes no recoil from a hit while he is held', () => {
    for (const [state, left] of [['run', undefined], ['rest', 37], ['spilled', 37], ['opening', 90]] as const) for (const every of [1, Math.ceil(fox.clips.flinch.ticks)]) {
      const struck = ridden(state, left, every);
      expect(struck.filter((p) => p.clip === 'flinch'), `${state}, a hit every ${every}`).toEqual([]);
      expect(struck, `${state}, a hit every ${every}`).toEqual(ridden(state, left, 0));
    }
  });

  it('rides on where the rules still move him, and plays a tell on', () => {
    for (let now = 0; now < 20; now += 1 / 2) {
      const riding = at({ state: 'run', stateSince: 0, speed: walk, hitAt: 0 });
      expect(poseAt({ ...riding, held: true }, now)).toEqual(poseAt(riding, now));
      const tells = at({ state: 'tell', stateSince: 0, until: 60, card: fox.clips.attacks[0]!.names[0], speed: 0, hitAt: 0 });
      expect(poseAt({ ...tells, held: true }, now)).toEqual(poseAt(tells, now));
    }
  });
});

describe('where the rules hold nothing the body plays on (src/sim/boss/index.ts, `frozen`: "During a tell or a strike ... the attack\'s timing does not change"; the entry walk is not held)', () => {
  it('a tell, a strike and the entry show the same picture with the hold\'s word as without it, the hit\'s recoil too', () => {
    const a = giant.clips.attacks[0]!;
    const free: readonly (readonly [string, number])[] = [['tell', a.tell.ticks], ['strike', a.strike.ticks], ['entry', giant.clips.entry.ticks]];
    for (const [state, ticks] of free) for (let now = 0; now <= ticks; now += 1 / 2) {
      const plain = at({ state, until: ticks, speed: 0, hitAt: 0 });
      expect(bigPoseAt(giant.clips, { ...plain, held: true }, now), `${state} at ${now}`).toEqual(bigPoseAt(giant.clips, plain, now));
    }
  });

  it('a body the rules still move (the speed told is above 0) walks on: no key is pinned under a body that travels', () => {
    for (let now = 0; now < Math.ceil(giant.clips.move.ticks); now++) {
      const plain = at({ state: 'approach', speed: walk, hitAt: 0 });
      expect(bigPoseAt(giant.clips, { ...plain, held: true }, now)).toEqual(bigPoseAt(giant.clips, plain, now));
    }
  });
});

describe('a giant that dies held', () => {
  it('holds through the death\'s hitstop the key he stood in, and no flinch key, though the killing hit is on that tick', () => {
    const died = FROM + 5;
    const stood = bigPoseAt(giant.clips, at({ state: 'rest', until: FROM + 37, speed: 0, held: true }), died);
    for (let t = 0; t < giant.clips.times.deathHitstop; t++) {
      const p = bigPoseAt(giant.clips, at({ state: 'rest', until: FROM + 37, speed: 0, held: true, hitAt: died, deadAt: died }), died + t);
      expect(p.clip).toBe('hitstop');
      expect(p.frame).toBe(stood.frame);
    }
    // one that dies free and standing names the flinch's first key there, as before
    expect(bigPoseAt(giant.clips, at({ state: 'rest', until: FROM + 37, speed: 0, hitAt: died, deadAt: died }), died).frame).toBe('flinch-1');
  });
});

describe('the hold\'s word', () => {
  const item = (over: Partial<WorldItem> & Record<string, unknown> = {}): WorldItem => ({ kind: 'enemy', id: 0, x: 3, y: 4, x2: 0, y2: 0, size: 0, size2: 0, angle: 0, arc: 0, facing: 1, look: giant.id, flags: 0, ...over }) as unknown as WorldItem;

  it('is read from the item\'s bit of a stun, where the caller names the bit', () => {
    expect(bigMomentOf(item({ flags: FLAG.stunned }), FLAG.open, FLAG.stunned).held).toBe(true);
    expect(bigMomentOf(item({ flags: FLAG.open }), FLAG.open, FLAG.stunned).held).toBe(false);
    expect(bigMomentOf(item({ flags: FLAG.stunned }), FLAG.open).held).toBe(false);
  });

  it('reaches the painter: a held giant struck at rest is laid in his rest\'s key, a free one in the flinch\'s', () => {
    const every: FrameBook = () => ({ wL: 1, hL: 2, ax: 0.5, ay: 0.9 });
    const laid = (flags: number): string[] => {
      const frames: string[] = [];
      const sink = { now: FROM, add: () => { throw new Error('a painted body lays no stand-in shape'); }, picture: (frame: string) => { frames.push(frame); } } as unknown as WorldSink;
      bigPainter(giant, every)(item({ flags, state: 'rest', until: FROM + 37, speed: 0, hitAt: FROM }), sink);
      return frames;
    };
    expect(laid(0)).toContain(`${GIANT_BOAR_PART}/flinch-1`);
    expect(laid(FLAG.stunned)).not.toContain(`${GIANT_BOAR_PART}/flinch-1`);
    expect(laid(FLAG.stunned).some((f) => f.startsWith(`${GIANT_BOAR_PART}/rest-`))).toBe(true);
  });
});
