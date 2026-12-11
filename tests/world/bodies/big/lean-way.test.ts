// THE LEAN OF A BIG BODY THAT WALKS OR RIDES GOES THE WAY IT MOVES (row O2633 of work/OWED.md; src/world/bodies/
// big/way.ts; the lead's ruling gp173 of Dec 10, 2026, 2:14 PM MT: "you turn the lean of the big bodies by the
// upward or downward share of that way, never past the plans limit, the Fox first").
// THE PLAN (game-plan/ENEMIES-behaviours.md l.618): "A code tilt of up to `enemy_facing_tilt_deg` 8 degrees into
// travel can sell direction but never change the hurt shape."
// WHAT IS HELD: the word is read off the item by its name, a way straight to the right told as a way; a walk and
// a ride lean by the walk's own share of the limit times the share of the way that goes down the screen, upright
// on a level way; an item that says no way leans the whole share as before where it moves or says no speed and is
// upright where it stands (the lead's ruling gp176 of Dec 10, 2026, 6:35 PM MT; ./way.ts, leanAt); a hit throws such a pose back no farther than that share, so it
// lies under the row of its key (top.ts); and the painters lay the picture's head lifted where the body goes up
// the screen and dipped where it goes down, on either side. The ways and the ticks walked are the test's own; no
// number of the game is typed.
// NOT HELD: the scene's writing of the word (tests/scenes/level/move-way.test.ts at the scene builder's head);
// the Fox's ride on the real loop (the floor reader's tests/world/bodies/big/fox-lean-rides-up.test.ts).
import { describe, expect, it } from 'vitest';
import type { WorldItem, WorldPainter, WorldSink } from '../../../../src/contracts/world';
import { runnerKit } from '../../../../src/sim/boss/runner';
import { buildData } from '../../../../src/sim/contract/data';
import { FLAG } from '../../../../src/world/index';
import { codeMotionOfRegular } from '../../../../src/world/bodies/plan';
import type { FrameBook } from '../../../../src/world/bodies/regular';
import { badgerBody } from '../../../../src/world/bodies/big/badger';
import { BIG_SHARES, bigMomentOf, bigPoseAt } from '../../../../src/world/bodies/big/big';
import type { BigMoment, BigPose } from '../../../../src/world/bodies/big/big';
import { captainBody } from '../../../../src/world/bodies/big/captain';
import { ELITE_SHARES, eliteMomentOf, elitePainter, elitePoseAt } from '../../../../src/world/bodies/big/elite';
import { flankerGiantBody } from '../../../../src/world/bodies/big/flanker';
import { FOX_PART, foxBody } from '../../../../src/world/bodies/big/fox';
import { giantBody } from '../../../../src/world/bodies/big/giant';
import { bigPainter } from '../../../../src/world/bodies/big/painter';
import { codeMotionOfBig, landOf } from '../../../../src/world/bodies/big/plan';
import { keyMotion } from '../../../../src/world/bodies/big/top';
import { warchiefBody } from '../../../../src/world/bodies/big/warchief';
import { leanAt, leanOf, wayOf } from '../../../../src/world/bodies/big/way';

const EPS = 1e-9;
const TURN = 2 * Math.PI;
/** The ways walked: so many round the whole turn, the four straight ways among them (the test's own). */
const WAYS_A_TURN = 16;
const WAYS = Array.from({ length: WAYS_A_TURN }, (_, k) => (TURN * k) / WAYS_A_TURN - Math.PI + TURN / WAYS_A_TURN);
const UP = -TURN / 4, DOWN = TURN / 4, RIGHT = 0, LEFT = Math.PI;
/** A first tick of a state, and how long the states here are walked (the test's own). */
const T0 = 1000, WALKED = 240;
/** A speed above none, for a body that goes (the test's own: the walk reads no size of it below a gait's limit). */
const GOES = 1e-3;

const big = codeMotionOfBig(), regular = codeMotionOfRegular();
const BIG_LEAN = big.tiltRad * BIG_SHARES.walkLean;
const fox = foxBody(), boar = giantBody(), wolf = flankerGiantBody(), captain = captainBody(), chief = warchiefBody(), badger = badgerBody();
const runLs = runnerKit(buildData(), landOf(fox.id)).runLs;
const moment = (over: Partial<BigMoment> = {}): BigMoment => ({ id: 0, open: false, ...over });

/** A body that walks or rides, the moments in which it does, and the most its walk leans. */
/** `recoils`: a hit shows on its walking key as the code's recoil (where it does not, the flinch's keys take the walk's place, or the pose reads no hit). */
interface Walker { name: string; pose: (m: BigMoment, now: number) => BigPose; moments: BigMoment[]; lean: number; from: number; recoils: boolean }
const gait = wolf.clips.pace;
const WALKERS: Walker[] = [
  { name: 'the Fox, riding', pose: (m, now) => fox.poseAt!(m, now), lean: BIG_LEAN, from: T0, recoils: true, moments: [
    moment({ state: 'run', speed: runLs }), moment({ state: 'start', speed: runLs }), moment({ speed: runLs }),
    moment({ state: 'rest', stateSince: T0, until: T0 + WALKED, speed: runLs }),
    // the ride for a gate, past the hold of its first key
    moment({ state: 'gate', stateSince: T0 - fox.clips.times.hold, speed: runLs }),
  ] },
  { name: 'the Giant Boar Raider, walking', pose: (m, now) => bigPoseAt(boar.clips, m, now), lean: BIG_LEAN, from: T0, recoils: false, moments: [moment({ state: 'approach', until: T0 + WALKED }), moment({ speed: GOES })] },
  { name: 'a giant with a walk and a lope of its own, at each', pose: (m, now) => bigPoseAt(wolf.clips, m, now), lean: BIG_LEAN, from: T0, recoils: true,
    moments: gait ? [moment({ state: 'approach', until: T0 + WALKED, speed: gait.maxLs }), moment({ state: 'approach', until: T0 + WALKED, speed: 2 * gait.maxLs })] : [] },
  { name: 'the Warchief, running to his fallen standard', pose: (m, now) => chief.poseAt!(m, now), lean: BIG_LEAN, from: T0, recoils: false, moments: [moment({ state: 'toBanner', stateSince: T0, until: T0 + WALKED, speed: 0 }), moment({ state: 'toBanner', stateSince: T0, until: T0 + WALKED, speed: runLs }), moment({ state: 'toBanner', stateSince: T0, until: T0 + WALKED })] },
];
/** A moment whose body stands: it says a speed, and none above 0 (./way.ts, leanAt). */
const stands = (m: { readonly speed?: number | undefined }): boolean => m.speed !== undefined && m.speed <= 0;
const sameBut = (p: BigPose): unknown[] => [p.frame, p.clip, p.key, p.squash, p.alpha, p.over?.frame, p.over?.dy, p.away ?? false];

describe('O2633: the word of the way is read off the item by its name', () => {
  const item = (over: Record<string, unknown>): WorldItem => ({ kind: 'enemy', id: 0, x: 3, y: 4, x2: 0, y2: 0, size: 0, size2: 0, angle: 0, arc: 0, facing: 1, look: fox.id, form: 'boss', t: 0, value: 1, flags: 0, ...over } as WorldItem);
  it('a way is a way, straight to the right too; no word, a word that is no number and a dead number are no way', () => {
    for (const way of [...WAYS, RIGHT, UP, DOWN, LEFT]) {
      expect(wayOf(item({ moveAngle: way }))).toBe(way);
      expect(bigMomentOf(item({ moveAngle: way }), FLAG.open).way).toBe(way);
      expect(eliteMomentOf(item({ moveAngle: way })).way).toBe(way);
    }
    for (const none of [{}, { moveAngle: undefined }, { moveAngle: 'up' }, { moveAngle: Number.NaN }, { moveAngle: Number.POSITIVE_INFINITY }]) {
      expect(wayOf(item(none))).toBeUndefined();
      expect(bigMomentOf(item(none), FLAG.open).way).toBeUndefined();
      expect(eliteMomentOf(item(none)).way).toBeUndefined();
    }
  });
  it('the share of the lean is the share of the way that goes down the screen: whole straight down, none level, whole and turned straight up, none for no way', () => {
    expect(leanOf(DOWN)).toBeCloseTo(1, 12);
    expect(leanOf(UP)).toBeCloseTo(-1, 12);
    expect(leanOf(RIGHT)).toBe(0);
    expect(Math.abs(leanOf(LEFT))).toBeLessThan(EPS);
    expect(leanOf(undefined)).toBe(0);
    for (const way of WAYS) {
      expect(Math.sign(leanOf(way)), `way ${way}`).toBe(Math.abs(Math.sin(way)) < EPS ? Math.sign(leanOf(way)) : Math.sign(Math.sin(way)));
      expect(Math.abs(leanOf(way))).toBeLessThanOrEqual(1);
    }
  });
});

describe('O2633: a big body that walks or rides leans by the way it goes, and by no more than its walk leaned before', () => {
  it('names moments of every walker, the giant\'s own gait among them', () => {
    for (const w of WALKERS) expect(w.moments.length, w.name).toBeGreaterThan(0);
    expect(gait, 'the flanker giant has a walk of its own').toBeDefined();
  });
  for (const w of WALKERS) {
    it(`${w.name}: upright on a level way, with no way upright where it stands and at the walk's whole share where it moves or says no speed, the head down by the walk's share going straight down, up by it going straight up, and the same key at every way`, () => {
      let leaned = 0;
      for (const m of w.moments) for (let now = w.from; now < w.from + WALKED; now++) {
        const none = w.pose(m, now);
        if (stands(m)) expect(none.tilt, `${w.name} at ${now}, no way, standing`).toBe(0);
        else expect(none.tilt, `${w.name} at ${now}, no way, moving or of no speed`).toBeCloseTo(w.lean, 12);
        for (const way of [...WAYS, RIGHT, UP, DOWN, LEFT]) {
          const p = w.pose({ ...m, way }, now);
          expect(p.tilt, `${w.name} at ${now}, way ${way}`).toBeCloseTo(w.lean * Math.sin(way), 12);
          expect(sameBut(p)).toEqual(sameBut(none));
          if (Math.abs(p.tilt) > EPS) leaned += 1;
        }
        expect(w.pose({ ...m, way: DOWN }, now).tilt).toBeCloseTo(w.lean, 12);
        expect(w.pose({ ...m, way: UP }, now).tilt).toBeCloseTo(-w.lean, 12);
      }
      expect(leaned).toBeGreaterThan(0);
    });
    it(`${w.name}: a hit on a walking key lifts the head and never dips it, and throws the pose back no farther than its walk leans, under the row of its key`, () => {
      let thrown = 0, kept = 0;
      for (const m of w.moments) for (const way of [undefined, ...WAYS, UP, DOWN]) for (let now = w.from; now < w.from + WALKED; now++) {
        const plain = w.pose({ ...m, way }, now), hit = w.pose({ ...m, way, hitAt: w.from }, now);
        // a hit that shows another key (the flinch's) is that key's own pose, under that key's own row (top.test.ts)
        if (hit.frame !== plain.frame) continue;
        expect(hit.tilt, `${w.name} at ${now}, way ${way}`).toBeLessThanOrEqual(plain.tilt + EPS);
        expect(Math.abs(hit.tilt), `${w.name} at ${now}, way ${way}`).toBeLessThanOrEqual(w.lean + EPS);
        if (hit.tilt < plain.tilt - EPS) thrown += 1;
        if (hit.tilt < plain.tilt - EPS && Math.abs(hit.tilt + w.lean) < EPS) kept += 1;
        // the row of a walk's key (top.ts): its lean, as a share of the tilt limit
        const key = hit.frame.includes('/') ? hit.frame.slice(hit.frame.lastIndexOf('/') + 1) : hit.frame;
        const clip = key.slice(0, key.lastIndexOf('-'));
        if (clip !== 'move' && clip !== 'pace') continue;
        const rows = keyMotion(key, Number.MAX_SAFE_INTEGER);
        expect(rows.some((r) => Math.abs(hit.tilt) <= big.tiltRad * r.lean + EPS), `${key} at ${now}, way ${way}`).toBe(true);
      }
      // the control: the hit is seen, and going up some pose stood at the walk's share, where it would have gone past it
      if (w.recoils) expect(thrown).toBeGreaterThan(0);
      if (w.recoils) expect(kept).toBeGreaterThan(0);
    });
  }

  it('the Powder-Badger running from his barrel leans the same way; with no way he leans the whole share where he moves and is upright where he stands', () => {
    let ran = 0;
    for (const a of badger.clips.attacks) for (let now = T0; now < T0 + WALKED; now++) {
      const m = moment({ state: 'tell', card: a.names[0], stateSince: T0, until: T0 + WALKED, speed: runLs });
      const none = badger.poseAt!(m, now), down = badger.poseAt!({ ...m, way: DOWN }, now), up = badger.poseAt!({ ...m, way: UP }, now);
      if (Math.abs(down.tilt - up.tilt) < EPS) continue;
      // only the run differs by the way: there he leans by the walk's share, the whole of it with no way
      expect(none.tilt).toBeCloseTo(BIG_LEAN, 12);
      expect(badger.poseAt!({ ...m, speed: 0 }, now).tilt).toBe(0);
      expect(down.tilt).toBeCloseTo(BIG_LEAN, 12);
      expect(up.tilt).toBeCloseTo(-BIG_LEAN, 12);
      expect(sameBut(down)).toEqual(sameBut(none));
      ran += 1;
    }
    expect(ran).toBeGreaterThan(0);
  });

  it('an elite walks the same way by the regular\'s limit: the Ironclad Captain', () => {
    const lean = regular.tiltRad * ELITE_SHARES.walkLean;
    for (let now = 0; now < WALKED; now++) {
      const none = elitePoseAt(captain.clips, { id: 0, speed: GOES }, now);
      expect(none.clip).toBe('move');
      // no way and he moves: the whole share, as before the way turned it
      expect(none.tilt).toBeCloseTo(lean, 12);
      for (const way of [...WAYS, RIGHT, UP, DOWN, LEFT]) {
        const p = elitePoseAt(captain.clips, { id: 0, speed: GOES, way }, now);
        expect(p.tilt, `way ${way} at ${now}`).toBeCloseTo(lean * Math.sin(way), 12);
        expect([p.frame, p.squash, p.alpha]).toEqual([none.frame, none.squash, none.alpha]);
      }
    }
    // where he stands he does not lean, whatever way the item says
    expect(elitePoseAt(captain.clips, { id: 0, speed: 0, way: DOWN }, 0).tilt).toBe(0);
  });
});

describe('O2633: the painters lay the head toward the way the body goes, on either side', () => {
  const book: FrameBook = () => ({ wL: 1, hL: 2, ax: 0.5, ay: 0.9 });
  const item = (look: string, form: string, over: Record<string, unknown>): WorldItem => ({ kind: 'enemy', id: 0, x: 3, y: 4, x2: 0, y2: 0, size: 0, size2: 0, angle: 0, arc: 0, facing: 1, look, form, t: 0, value: 1, flags: 0, ...over } as WorldItem);
  /** The turn of the first picture of the part a painter lays, times the side it is laid to: above 0 the head is turned down the screen, below 0 up it. */
  const head = (paint: WorldPainter, part: string, it: WorldItem, now: number): number => {
    const laid: { sx: number; rot: number }[] = [];
    const sink = { now, add: () => undefined, picture: (frame: string, _x: number, _y: number, sx: number, _sy: number, rot: number) => { if (frame.startsWith(`${part}/`) && !frame.startsWith(`${part}/edge-`)) laid.push({ sx, rot }); } } as unknown as WorldSink;
    paint(it, sink);
    expect(laid.length, `${part} at ${now}`).toBeGreaterThan(0);
    return laid[0]!.rot * Math.sign(laid[0]!.sx);
  };
  const PAINTERS: { name: string; part: string; paint: WorldPainter; item: (over: Record<string, unknown>) => WorldItem }[] = [
    { name: 'the Fox on his ride for a gate', part: FOX_PART, paint: bigPainter({ ...fox, behind: undefined }, book), item: (over) => item(fox.id, 'boss', { state: 'gate', stateSince: T0 - fox.clips.times.hold, speed: runLs, ...over }) },
    { name: 'the Fox on his run', part: FOX_PART, paint: bigPainter({ ...fox, behind: undefined }, book), item: (over) => item(fox.id, 'boss', { state: 'run', speed: runLs, ...over }) },
    { name: 'the Giant Boar Raider walking', part: boar.part, paint: bigPainter(boar, book), item: (over) => item(boar.id, 'giant', { state: 'approach', until: T0 + WALKED, ...over }) },
    { name: 'the Ironclad Captain walking', part: captain.part, paint: elitePainter(captain, book), item: (over) => item(captain.id, 'namedElite', { speed: GOES, ...over }) },
  ];
  for (const p of PAINTERS) {
    it(`${p.name}: up the screen the head is lifted, down it the head is dipped, level it is as painted, with no way it is dipped as before where the body moves and as painted where it stands, facing either side`, () => {
      for (const facing of [1, -1]) for (let now = T0; now < T0 + WALKED; now++) {
        for (const way of WAYS) {
          const turned = head(p.paint, p.part, p.item({ facing, moveAngle: way }), now), goes = Math.sin(way);
          if (Math.abs(goes) < EPS) expect(Math.abs(turned), `way ${way}`).toBeLessThan(EPS);
          // the floor reader's rule (fox-lean-rides-up.test.ts, `away`): never turned away from the way it goes
          else expect(turned * goes, `${p.name} facing ${facing}, way ${way} at ${now}`).toBeGreaterThan(0);
        }
        expect(head(p.paint, p.part, p.item({ facing }), now)).toBeGreaterThan(0);
        expect(Math.abs(head(p.paint, p.part, p.item({ facing, speed: 0 }), now))).toBeLessThan(EPS);
        expect(head(p.paint, p.part, p.item({ facing, moveAngle: RIGHT }), now)).toBe(0);
        expect(head(p.paint, p.part, p.item({ facing, moveAngle: UP }), now)).toBeLessThan(0);
        expect(head(p.paint, p.part, p.item({ facing, moveAngle: DOWN }), now)).toBeGreaterThan(0);
      }
    });
  }
  it('the painters asked with the item that says no way, speed nor state (the scene\'s question for the resting top) lay the head dipped on either side, as before the lean', () => {
    for (const facing of [1, -1]) for (let now = T0; now < T0 + WALKED; now++) {
      expect(head(elitePainter(captain, book), captain.part, item(captain.id, 'namedElite', { facing }), now), `the Captain facing ${facing} at ${now}`).toBeGreaterThan(0);
      expect(head(bigPainter(boar, book), boar.part, item(boar.id, 'giant', { facing }), now), `the Boar Raider facing ${facing} at ${now}`).toBeGreaterThan(0);
    }
  });
});

// AN ITEM THAT SAYS NO WAY (./way.ts, leanAt; the lead's ruling gp176 of Dec 10, 2026, 6:35 PM MT: "a body that
// moves and says no way leans as before, a body that stands is upright, a body that says a way leans by its
// share"). WHY IT MATTERS BEYOND A TREE WHOSE SCENE WRITES NO WAY: the scene's question for the top a body rests
// under (src/scenes/level/model.ts, restTopOf, REST_SPEEDS: an item that is no body of the state, its speed "not
// known", "which the bodies' painters draw as a walk") says no way; answered upright it measured lower, and the
// health mark of the Ironclad Captain stood lower over him and rose in the raised tell of his Heavy Cleave
// (FOUND Dec 10, 2026, on clips before and after the lean by the way; ./bar-against-lean.test.ts holds the mark).
describe('O2633: an item that says no way leans the whole share where it moves or says no speed, and is upright where it stands', () => {
  it('the share: whole for no speed and for a speed above none; none for a speed of none or under; the way\'s own where one is said, whatever the speed', () => {
    expect(leanAt({})).toBe(1);
    expect(leanAt({ speed: undefined, way: undefined })).toBe(1);
    expect(leanAt({ speed: GOES })).toBe(1);
    expect(leanAt({ speed: 0 })).toBe(0);
    expect(leanAt({ speed: -GOES })).toBe(0);
    for (const way of [...WAYS, RIGHT, UP, DOWN, LEFT]) for (const over of [{}, { speed: GOES }, { speed: 0 }]) expect(leanAt({ ...over, way })).toBe(leanOf(way));
  });

  it('a giant: the walk of the item that says nothing, and of one that says a speed alone, leans the walk\'s whole share at every tick, the same key as going straight down; standing in a walk\'s state it is upright', () => {
    for (let now = T0; now < T0 + WALKED; now++) {
      const down = bigPoseAt(boar.clips, moment({ speed: GOES, way: DOWN }), now);
      for (const asked of [bigPoseAt(boar.clips, moment({}), now), bigPoseAt(boar.clips, moment({ speed: GOES }), now)]) {
        expect(asked.clip).toBe('move');
        expect(asked.tilt, `at ${now}`).toBeCloseTo(BIG_LEAN, 12);
        expect(sameBut(asked)).toEqual(sameBut(down));
      }
      const stood = bigPoseAt(boar.clips, moment({ state: 'approach', until: T0 + WALKED, speed: 0 }), now);
      expect(stood.clip).toBe('move');
      expect(stood.tilt, `standing at ${now}`).toBe(0);
    }
  });

  it('an elite: the same of the Ironclad Captain, by the regular\'s limit; where he stands he shows his idle, upright', () => {
    const lean = regular.tiltRad * ELITE_SHARES.walkLean;
    expect(lean).toBeGreaterThan(0);
    for (let now = 0; now < WALKED; now++) {
      const down = elitePoseAt(captain.clips, { id: 0, speed: GOES, way: DOWN }, now);
      for (const asked of [elitePoseAt(captain.clips, { id: 0 }, now), elitePoseAt(captain.clips, { id: 0, speed: GOES }, now)]) {
        expect(asked.clip).toBe('move');
        expect(asked.tilt, `at ${now}`).toBeCloseTo(lean, 12);
        expect([asked.frame, asked.squash, asked.alpha]).toEqual([down.frame, down.squash, down.alpha]);
      }
      const stood = elitePoseAt(captain.clips, { id: 0, speed: 0 }, now);
      expect(stood.clip).toBe('idle');
      expect(stood.tilt).toBe(0);
    }
  });
});
