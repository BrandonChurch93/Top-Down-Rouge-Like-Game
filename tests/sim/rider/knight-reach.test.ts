// The helper that reads the painted knight's reach (tests/sim/rider/knight-reach.ts) counts the painted
// knight and leaves out what his painter names as laid about him (the lead's ruling of Dec 4, 2026, 8:19 AM
// MT: "what lies on the ground about him is not the knight's reach ... The first count of BUILD-39 1 (j) is
// of the painted knight: his body, his mount, the outline, the gold light on his body"; widened at 8:23 AM MT:
// "What the painter lays ABOUT him (the shadow, the ring's segment, the flecks) is left out"). No frame's name
// and no reach is typed: the names are the painter's exports and the frames the painter itself lays.
// THE GUARD (the same mail: "the helper's own test holds that the list names no frame of his body or his
// mount, and that the plain reach and the count of moments stand as before"): the describe of that name.
// ROW O3728 (the keeper's, rev 326: "THE MEASURE OF THE PAINTED KNIGHT RIDES NO HOLY STAGE ... the three frames
// the painter lays from a holy stage on are counted by no measure either way"): the last describe. Every frame
// the painter lays for a Holy stage its rig names is laid in a moment of the measure; and the outline the draw
// makes of his layers after a hit (src/contracts/world.ts, WorldSink.shapeOf) is counted, the lead's ruling of
// Dec 4, 2026, 8:19 AM MT naming "the outline" as his. No stage and no frame's name is typed.
import { describe, expect, it, vi } from 'vitest';
import type { WorldItem, WorldSink } from '../../../src/contracts/world';
import { settingNumber } from '../../../src/data/index';
import { ticksOf } from '../../../src/sim/contract/index';
import { FLAG } from '../../../src/world/index';
import { HOLY, SHADOW_FRAME, riderPainter, riderPlan } from '../../../src/world/rider/index';
import rig from '../../../src/world/rider/rig.json';
import { HOLY_STAGES, aboutHim, knightReach, outlineReach, packFrames, reachOf, reachSink } from './knight-reach';
import { TEST_LIMIT_MS } from './ride-limit';

vi.setConfig({ testTimeout: TEST_LIMIT_MS });

const ITEM: WorldItem = { kind: 'rider', id: 0, x: 0, y: 0, x2: 0, y2: 0, size: 0, size2: 0, angle: 0, arc: 0, facing: 1, look: '', form: '', t: 0, value: 1, flags: 0, speed: 0 };
/** Far above him: further than the hold at a top wall keeps (camera_wall_overscan_L and his body), twice over. */
const FAR = (settingNumber('camera_wall_overscan_L') + settingNumber('rider_body_radius_L')) * (1 + 1);

/** The frames the painter lays for one moment of him, by name, as the painter itself calls them. */
function laidNames(over: Partial<WorldItem> = {}, now = 0, sinceEnd?: number): string[] {
  const names: string[] = [];
  const sink: WorldSink = {
    now,
    ...(sinceEnd === undefined ? {} : { sinceEnd }),
    add: () => { throw new Error('the painted rider lays no stand-in shape'); },
    picture: (frame) => { names.push(frame); },
  };
  riderPainter(packFrames)({ ...ITEM, ...over }, sink);
  return names;
}

/** One picture of `frame` laid at its own size, upright, `up` L above him: what the helper's sink makes of it. */
function oneLaid(frame: string, up: number): { top: number; laid: number; about: number } {
  const f = packFrames(frame);
  if (f === null) throw new Error(`the pack holds no frame ${frame}`);
  const { sink, tally } = reachSink(0);
  sink.picture(frame, 0, -up, f.wL, f.hL, 0, 0, 1, f.ax, f.ay);
  return tally;
}

describe('the helper of the painted knight\'s reach leaves out what his painter names as laid about him', () => {
  it('the names left out are the painter\'s, and the shadow is one of them', () => {
    expect(aboutHim.size).toBeGreaterThan(0);
    expect(aboutHim.has(SHADOW_FRAME)).toBe(true);
  });

  it('a picture of a frame laid about him, however far above him, is no reach and is told as left out', () => {
    let seen = 0;
    for (const frame of aboutHim) {
      if (packFrames(frame) === null) continue;
      seen += 1;
      const t = oneLaid(frame, FAR);
      expect(t.laid).toBe(0);
      expect(t.about).toBe(1);
      expect(t.top).toBe(Infinity);
    }
    expect(seen).toBeGreaterThan(0);
  });

  it('a picture of the painted knight himself laid there is his reach: nothing of him is left out', () => {
    const own = laidNames().filter((frame) => !aboutHim.has(frame));
    expect(own.length).toBeGreaterThan(0);
    for (const frame of own) {
      const t = oneLaid(frame, FAR);
      expect(t.laid).toBe(1);
      expect(t.about).toBe(0);
      expect(-t.top).toBeGreaterThanOrEqual(FAR);
    }
  });

  it('standing, the painter lays his shadow and the helper leaves it out; his reach is that of his own pictures', () => {
    const names = laidNames();
    const shadows = names.filter((frame) => frame === SHADOW_FRAME).length;
    expect(shadows).toBeGreaterThan(0);
    const r = reachOf({ speed: 0 }, 0);
    expect(r.about).toBe(names.filter((frame) => aboutHim.has(frame)).length);
    expect(r.laid).toBe(names.length - r.about);
    expect(r.up).toBeGreaterThan(0);
  });

  it('over every moment the shadow of each is left out, and the reaches stand in their order', () => {
    expect(WITH_LIST.about).toBeGreaterThanOrEqual(WITH_LIST.moments);
    expect(WITH_LIST.live).toBeGreaterThanOrEqual(WITH_LIST.plain);
    expect(WITH_LIST.most).toBeGreaterThanOrEqual(WITH_LIST.live);
  });
});

/**
 * A set of frames left out that notes every frame the measure asks it of: the helper's sink asks its `out` of
 * each picture of a frame the pack holds (./knight-reach.ts, reachSink), so `asked` is every frame laid in any
 * moment of the measure. It answers as the set it is, so the measure reads as with the plain set.
 */
class Asked extends Set<string> {
  readonly asked = new Set<string>();
  override has(frame: string): boolean {
    this.asked.add(frame);
    return super.has(frame);
  }
}
const ASKED = new Asked(aboutHim);

// Read once, as the file is read (tests/sim/rider/camera-knight-clear.test.ts reads its REACH so): the reach
// with the painter's list left out, and the reach as the helper read it before the list, the shadow alone.
const WITH_LIST = knightReach(ASKED);
const SHADOW_ALONE = knightReach(new Set([SHADOW_FRAME]));

describe('THE GUARD: the painter\'s list never swallows the painted knight', () => {
  const plan = riderPlan();
  const hitTicks = ticksOf(settingNumber('safety_after_hit_s'));
  const riseTicks = ticksOf(settingNumber('revive_safety_s'));
  const calm = FLAG.reduceMotion ?? 0;
  // The moments in which the painter lays him and nothing of the rise about him: riding and standing, after
  // a hit through its safety, the fall of the death moment through its length; and risen under Reduce Motion
  // through its safety (work/manager/BUILD-43.md, 5, point 3: "no fleck flies"; the ring is the scene's
  // second item, not his own): there his body, his mount, the outline and the gold light on his body are
  // laid, and of what lies about him the shadow alone.
  const moments: { what: string; over: Partial<WorldItem>; ticks: number; ended: boolean }[] = [
    { what: 'riding', over: { speed: plan.rideSpeed }, ticks: hitTicks, ended: false },
    { what: 'standing', over: { speed: 0 }, ticks: hitTicks, ended: false },
    { what: 'after a hit', over: { speed: plan.rideSpeed, hitAt: 0, endAt: hitTicks }, ticks: hitTicks, ended: false },
    { what: 'the fall', over: { speed: 0, state: 'down', flags: FLAG.down }, ticks: plan.deathTicks, ended: true },
    { what: 'risen, under Reduce Motion', over: { speed: 0, state: 'risen', stateSince: 0, until: riseTicks, flags: calm }, ticks: riseTicks, ended: false },
  ];

  for (const m of moments) {
    it(`${m.what}: of the frames the painter lays, the list names the shadow and no other`, () => {
      let laid = 0;
      for (let now = 0; now < m.ticks; now++) {
        for (const facing of [1, -1] as const) {
          const names = laidNames({ ...m.over, facing }, now, m.ended ? now : undefined);
          laid += names.length;
          for (const frame of names) if (aboutHim.has(frame)) expect(frame).toBe(SHADOW_FRAME);
        }
      }
      expect(laid).toBeGreaterThan(0);
    });
  }

  it('the plain reach, the hit\'s, the fall\'s and the count of moments stand as with the shadow alone left out', () => {
    expect(WITH_LIST.plain).toBe(SHADOW_ALONE.plain);
    expect(WITH_LIST.hit).toBe(SHADOW_ALONE.hit);
    expect(WITH_LIST.fall).toBe(SHADOW_ALONE.fall);
    expect(WITH_LIST.moments).toBe(SHADOW_ALONE.moments);
    expect(WITH_LIST.moments).toBeGreaterThan(0);
    expect(WITH_LIST.empty).toBe(0);
    expect(SHADOW_ALONE.empty).toBe(0);
  });

  it('risen, he is still counted: the aura\'s reach is his plain reach or more, and no more than with the shadow alone left out', () => {
    expect(WITH_LIST.aura).toBeGreaterThanOrEqual(WITH_LIST.plain);
    expect(WITH_LIST.aura).toBeLessThanOrEqual(SHADOW_ALONE.aura);
  });
});

describe('ROW O3728: the measure of the painted knight rides the Holy stages the painter\'s rig names, and counts the outline the draw makes', () => {
  const plan = riderPlan();
  const hitTicks = ticksOf(settingNumber('safety_after_hit_s'));
  /** The Holy stages whose pictures the rig names: the stage of the wing, and the stage after it (rig.json, `wing`). */
  const STAGES = [...new Set([rig.wing.fromStage, rig.wing.raised.fromStage])];
  /** The length of the sweep's cue in whole ticks (rig.json, `wing.cueS`). */
  const CUE = Math.ceil(rig.wing.cueS * ticksOf(1));
  /**
   * The frames the painter lays for him at a look: riding and standing through a sweep of the wings, from its
   * tick to the end of its cue, and the fall of the death moment through its length; both facings.
   */
  function framesAt(look: string): Set<string> {
    const names = new Set<string>();
    for (const facing of [1, -1] as const) {
      for (const speed of [plan.rideSpeed, 0]) {
        for (let now = 0; now <= CUE; now++) for (const frame of laidNames({ look, speed, facing, sweepAt: 0 }, now)) names.add(frame);
      }
      for (let now = 0; now <= plan.deathTicks; now++) for (const frame of laidNames({ look, facing, state: 'down', flags: FLAG.down }, now, now)) names.add(frame);
    }
    return names;
  }
  const PLAIN = framesAt('');

  it('the rig names a Holy stage', () => {
    expect(STAGES.length).toBeGreaterThan(0);
    for (const stage of STAGES) expect(stage).toBeGreaterThan(0);
  });

  for (const stage of STAGES) {
    it(`the Holy stage ${stage}: every frame the painter lays for that look and for no plain one is laid in a moment of the measure`, () => {
      const own = [...framesAt(`${HOLY}${stage}`)].filter((frame) => !PLAIN.has(frame) && packFrames(frame) !== null);
      expect(own.length).toBeGreaterThan(0);
      const unlaid = own.filter((frame) => !ASKED.asked.has(frame));
      expect(unlaid).toEqual([]);
    });
  }

  it('the plain look\'s frames are all laid in a moment of the measure too: the watch of the row reads what it says', () => {
    const own = [...PLAIN].filter((frame) => packFrames(frame) !== null);
    expect(own.length).toBeGreaterThan(0);
    expect(own.filter((frame) => !ASKED.asked.has(frame))).toEqual([]);
  });

  it('after a hit the white shapes the draw makes of his layers are counted with his pictures, and the outline stands above his own edge', () => {
    // What the painter lays on the tick of a hit under a sink that can make the shapes: its pictures and its shapes.
    let pictures = 0;
    let shapes = 0;
    const counted = (frame: string): boolean => packFrames(frame) !== null && !aboutHim.has(frame);
    const sink: WorldSink = {
      now: 0,
      add: () => { throw new Error('the painted rider lays no stand-in shape'); },
      picture: (frame) => { if (counted(frame)) pictures += 1; },
      shapeOf: (frame) => { if (counted(frame)) shapes += 1; },
    };
    riderPainter(packFrames)({ ...ITEM, hitAt: 0, endAt: hitTicks }, sink);
    expect(pictures).toBeGreaterThan(0);
    expect(shapes).toBeGreaterThan(0);
    const hit = reachOf({ speed: 0, hitAt: 0, endAt: hitTicks }, 0);
    expect(hit.laid).toBe(pictures + shapes);
    expect(hit.up).toBeGreaterThan(reachOf({ speed: 0 }, 0).up);
  });

  it('the outline\'s own reach is what the white shapes add to his pictures on the tick of a hit, and the reach after a hit holds it', () => {
    const hit: Partial<WorldItem> = { speed: 0, hitAt: 0, endAt: hitTicks };
    const bare = reachOf(hit, 0, undefined, aboutHim, false);
    const whole = reachOf(hit, 0);
    // Under a sink that makes no shape the painter lays his pictures alone: as many as with no hit told.
    expect(bare.laid).toBe(reachOf({ speed: 0 }, 0).laid);
    expect(whole.laid).toBeGreaterThan(bare.laid);
    expect(outlineReach()).toBeGreaterThan(0);
    expect(outlineReach()).toBeGreaterThanOrEqual(whole.up - bare.up);
    // The reach after a hit stands above his plain reach by the outline or more (the throw beside it).
    expect(WITH_LIST.hit - WITH_LIST.plain).toBeGreaterThanOrEqual(outlineReach());
  });

  it('with the Holy looks and the outline the reaches still stand in their order, and no moment is empty', () => {
    expect(WITH_LIST.live).toBeGreaterThanOrEqual(WITH_LIST.hit);
    expect(WITH_LIST.most).toBeGreaterThanOrEqual(WITH_LIST.fall);
    expect(WITH_LIST.empty).toBe(0);
  });

  it('the measure tells the looks it painted and their reach: every stage of the rig, his plain reach or more, and under the greatest', () => {
    expect(HOLY_STAGES).toEqual([...STAGES].sort((a, b) => a - b));
    expect(WITH_LIST.looks).toBe(STAGES.length);
    expect(WITH_LIST.holy).toBeGreaterThanOrEqual(WITH_LIST.plain);
    expect(WITH_LIST.holyFall).toBeGreaterThanOrEqual(WITH_LIST.fall);
    expect(WITH_LIST.live).toBeGreaterThanOrEqual(WITH_LIST.holy);
    expect(WITH_LIST.most).toBeGreaterThanOrEqual(WITH_LIST.holyFall);
    expect(SHADOW_ALONE.looks).toBe(WITH_LIST.looks);
  });
});
