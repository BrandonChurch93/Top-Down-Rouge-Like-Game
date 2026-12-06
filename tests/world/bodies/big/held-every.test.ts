// EVERY BIG BODY HELD, after the lead's ruling of Dec 6, 2026, 7:48 AM MT ("A HELD GIANT HOLDS HIS KEY as a regular
// does", tests/world/bodies/big/held.test.ts): the bodies that pose by code of their own (the Powder Badger, the
// Skull-Banner Warchief and the standard in his fist, the Brigand Quarrelmaster and his bow) and the elites (the
// Houndmaster, the Ironclad Captain), which the rules hold as they hold a regular (src/sim/enemies/index.ts,
// `standStill`: "ai.until += 1"; game-plan/GAME-PLAN-systems.md l.175, "it cannot move or attack").
// A role's bag is held by src/sim/boss/role.ts, `held`: "own.until += 1; own.from += 1" on every held tick, in
// every phase but its start, a wind-up, a tell and a strike. Every number here is read from the bodies themselves.
import { describe, expect, it } from 'vitest';
import type { WorldItem, WorldSink } from '../../../../src/contracts/world';
import { FLAG } from '../../../../src/world/index';
import type { FrameBook } from '../../../../src/world/bodies/regular';
import type { BigMoment, BigPose } from '../../../../src/world/bodies/big/big';
import { badgerBody, captainBody, eliteMomentOf, elitePainter, elitePoseAt, houndmasterBody, layeredPoseAt, quarrelmasterBody, warchiefBody } from '../../../../src/world/bodies/big/index';
import type { EliteBody, EliteMoment, ElitePose } from '../../../../src/world/bodies/big/index';

/** The shares of a tick a picture may be drawn at: the painter's `now` is the tick and the share between two. */
const SHARES = [0, 1 / 4, 1 / 2, 3 / 4];
const FROM = 1000, TICKS = 24, INTO = 13, LEFT = 37;
const said = (p: BigPose | ElitePose): string => JSON.stringify(p);

/** The poses through a hold as a role's bag plays it: the state's first tick and its end move on by one each held tick; a hit on every `hitEvery`-th tick (0: none). */
function through<M>(pose: (at: M, now: number) => BigPose | ElitePose, moment: (k: number, hitAt: number | undefined) => M, hitEvery: number): string[] {
  const out: string[] = [];
  let hitAt: number | undefined;
  for (let k = 0; k < TICKS; k++) {
    if (hitEvery > 0 && k % hitEvery === 0) hitAt = FROM + k;
    for (const share of SHARES) out.push(said(pose(moment(k, hitAt), FROM + k + share)));
  }
  return out;
}
const big = (state: string, more: Partial<BigMoment> = {}) => (k: number, hitAt: number | undefined): BigMoment =>
  ({ id: 0, open: false, state, stateSince: FROM + k - INTO, until: FROM + k + LEFT, speed: 0, hitAt, held: true, ...more });

describe('a boss that poses by code of its own, held in a state the rules hold', () => {
  const badger = badgerBody(), warchief = warchiefBody(), quarrelmaster = quarrelmasterBody();
  const rows: readonly (readonly [string, (at: BigMoment, now: number) => BigPose, string, Partial<BigMoment>])[] = [
    ['the Badger coughing in its opening', badger.poseAt!, 'opening', { open: true }],
    ['the Badger open', badger.poseAt!, 'open', { open: true }],
    ['the Badger holding still (its beat)', badger.poseAt!, 'beat', {}],
    ['the Badger after a Powder Ring', badger.poseAt!, 'recovery', { card: badger.clips.attacks[2]!.names[0] }],
    ['the Warchief on his way to the standard', warchief.poseAt!, 'toBanner', {}],
    ['the Warchief raising it', warchief.poseAt!, 'raise', { open: true }],
    ['the Quarrelmaster in his jam', (at, now) => layeredPoseAt(quarrelmaster, at, now), 'beat', {}],
    ['the Quarrelmaster at rest', (at, now) => layeredPoseAt(quarrelmaster, at, now), 'rest', {}],
  ];

  it('stands in one pose through the hold, at every share of a tick: no breath runs on between two ticks', () => {
    for (const [what, pose, state, more] of rows) expect([...new Set(through(pose, big(state, more), 0))], what).toHaveLength(1);
  });

  it('takes nothing from a hit while it is held', () => {
    for (const [what, pose, state, more] of rows) for (const every of [1, 5]) expect(through(pose, big(state, more), every), `${what}, a hit every ${every}`).toEqual(through(pose, big(state, more), 0));
  });

  it('plays a tell on as free, the hit\'s recoil too', () => {
    for (const [what, pose, card] of [['the Badger', badger.poseAt!, badger.clips.attacks[0]!.names[0]], ['the Warchief', warchief.poseAt!, warchief.clips.attacks[0]!.names[0]], ['the Quarrelmaster', (at: BigMoment, now: number) => layeredPoseAt(quarrelmaster, at, now), quarrelmaster.clips.attacks[0]!.names[0]]] as const) {
      for (let now = 0; now < 30; now += 1 / 2) {
        const tells: BigMoment = { id: 0, open: false, state: 'tell', stateSince: 0, until: 60, card, speed: 0, hitAt: 0 };
        expect(said(pose({ ...tells, held: true }, now)), `${what} at ${now}`).toBe(said(pose(tells, now)));
      }
    }
  });
});

describe('an elite held', () => {
  const elites: readonly (readonly [string, EliteBody])[] = [['the Houndmaster', houndmasterBody()], ['the Ironclad Captain', captainBody()]];
  const elite = (state: string | undefined, card?: string) => (k: number, hitAt: number | undefined): EliteMoment =>
    ({ id: 0, state, until: state === undefined ? undefined : FROM + k + LEFT, card, since: FROM - 2, speed: 0, hitAt, held: true });

  it('stands, where he neither tells, strikes nor recovers, in the first key of his idle with no breath, no lean and his rim whole, as a regular does (src/world/bodies/clip.ts), though he had just arrived', () => {
    for (const [what, body] of elites) {
      const poses = through((at: EliteMoment, now) => elitePoseAt(body.clips, at, now), elite(undefined), 0);
      expect([...new Set(poses)], what).toHaveLength(1);
      expect(JSON.parse(poses[0]!), what).toMatchObject({ frame: 'idle-1', clip: 'idle', key: 0, squash: 0, tilt: 0, alpha: 1, rim: 1 });
    }
  });

  it('stands in the key of the attack he was in, by its own clock (the rules move its end on), at every share of a tick', () => {
    for (const [what, body] of elites) for (const a of body.clips.attacks) for (const state of ['tell', 'strike', 'recover']) {
      const poses = through((at: EliteMoment, now) => elitePoseAt(body.clips, at, now), elite(state, a.names[0]), 0);
      expect([...new Set(poses)], `${what}, ${a.names[0]}, ${state}`).toHaveLength(1);
      expect(JSON.parse(poses[0]!).clip, `${what}, ${a.names[0]}, ${state}`).toBe(`${a.prefix}-${state === 'recover' ? 'recovery' : state}`);
      // the key he had on the tick before the hold: nothing snaps as the ice closes
      expect(JSON.parse(poses[0]!).frame).toBe(elitePoseAt(body.clips, { id: 0, state, until: FROM + LEFT, card: a.names[0], since: FROM - 2, speed: 0 }, FROM).frame);
    }
  });

  it('names no hit key and takes no recoil from a hit while he is held', () => {
    for (const [what, body] of elites) for (const [state, card] of [[undefined, undefined], ['tell', body.clips.attacks[0]!.names[0]], ['recover', body.clips.attacks[0]!.names[0]]] as const) for (const every of [1, 5]) {
      const struck = through((at: EliteMoment, now) => elitePoseAt(body.clips, at, now), elite(state, card), every);
      expect(struck.filter((p) => JSON.parse(p).clip === 'hit'), `${what}, ${state}, a hit every ${every}`).toEqual([]);
      expect(struck, `${what}, ${state}, a hit every ${every}`).toEqual(through((at: EliteMoment, now) => elitePoseAt(body.clips, at, now), elite(state, card), 0));
    }
  });

  it('dies as before: a dead elite is not held', () => {
    const [, body] = elites[0]!;
    const dead: EliteMoment = { id: 0, speed: 0, hitAt: FROM, deadAt: FROM };
    for (let t = 0; t < body.clips.death.ticks; t += 1 / 2) expect(elitePoseAt(body.clips, { ...dead, held: true }, FROM + t)).toEqual(elitePoseAt(body.clips, dead, FROM + t));
  });

  const item = (over: Partial<WorldItem> & Record<string, unknown> = {}): WorldItem => ({ kind: 'enemy', id: 0, x: 3, y: 4, x2: 0, y2: 0, size: 0, size2: 0, angle: 0, arc: 0, facing: 1, look: 'x', flags: 0, ...over }) as unknown as WorldItem;
  const every: FrameBook = () => ({ wL: 1, hL: 2, ax: 0.5, ay: 0.9 });
  const sinkAt = (now: number, frames: string[]): WorldSink => ({ now, add: () => { throw new Error('a painted body lays no stand-in shape'); }, picture: (frame: string) => { frames.push(frame); } }) as unknown as WorldSink;

  it('the hold is read from the item\'s bit of a stun, and not of a dead body (src/world/bodies/regular.ts, frozenOf)', () => {
    expect(eliteMomentOf(item({ flags: FLAG.stunned })).held).toBe(true);
    expect(eliteMomentOf(item({ flags: 0 })).held).toBe(false);
    expect(eliteMomentOf(item({ flags: FLAG.stunned, deadAt: FROM })).held).toBe(false);
  });

  it('reaches the painter: a held elite struck where he stands is laid in his idle\'s first key, a free one in the hit\'s', () => {
    for (const [what, body] of elites) {
      const laid = (flags: number): string[] => { const frames: string[] = []; elitePainter(body, every)(item({ flags, speed: 0, hitAt: FROM, since: FROM - 500 }), sinkAt(FROM, frames)); return frames; };
      expect(laid(0), what).toContain(`${body.part}/hit-1`);
      expect(laid(FLAG.stunned), what).not.toContain(`${body.part}/hit-1`);
      expect(laid(FLAG.stunned), what).toContain(`${body.part}/idle-1`);
    }
  });
});
