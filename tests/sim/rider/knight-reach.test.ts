// The helper that reads the painted knight's reach (tests/sim/rider/knight-reach.ts) counts the painted
// knight and leaves out what his painter names as laid about him (the lead's ruling of Dec 4, 2026, 8:19 AM
// MT: "what lies on the ground about him is not the knight's reach ... The first count of BUILD-39 1 (j) is
// of the painted knight: his body, his mount, the outline, the gold light on his body"; widened at 8:23 AM MT:
// "What the painter lays ABOUT him (the shadow, the ring's segment, the flecks) is left out"). No frame's name
// and no reach is typed: the names are the painter's exports and the frames the painter itself lays.
// THE GUARD (the same mail: "the helper's own test holds that the list names no frame of his body or his
// mount, and that the plain reach and the count of moments stand as before"): the last describe.
import { describe, expect, it, vi } from 'vitest';
import type { WorldItem, WorldSink } from '../../../src/contracts/world';
import { settingNumber } from '../../../src/data/index';
import { ticksOf } from '../../../src/sim/contract/index';
import { FLAG } from '../../../src/world/index';
import { KNIGHT, SHADOW_FRAME, riderPainter, riderPlan } from '../../../src/world/rider/index';
import { aboutHim, knightReach, packFrames, reachOf, reachSink } from './knight-reach';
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

describe('the reach of a bent picture and its outline', () => {
  it('at halt measures the contact line, live upward peak and held full throw with the widest line', () => {
    const plan = riderPlan();
    const h = plan.hurt;
    for (const facing of [1, -1] as const) for (const phase of ['contact', 'peak', 'held']) {
      const now = phase === 'peak' ? plan.recoilTicks / 2 : 0;
      const up = phase === 'contact' ? 0 : plan.recoilL;
      const width = h.leastL + (h.peakL - h.leastL) * (1 - now / h.safetyTicks) ** 2;
      const held = phase === 'held';
      const pictures: Parameters<WorldSink['picture']>[] = [];
      const shapes: Parameters<NonNullable<WorldSink['shapeOf']>>[] = [];
      riderPainter(packFrames)({ ...ITEM, facing, hitAt: 0, endAt: h.safetyTicks, angle: -Math.PI / 2,
        ...(held ? { state: 'down', stateSince: 0, flags: FLAG.down } : {}) }, {
        now, ...(held ? { sinceEnd: 0, flashing: 'off' as const } : {}),
        add: () => { throw new Error('unexpected stand-in'); },
        picture: (...args) => { pictures.push(args); },
        shapeOf: (...args) => { shapes.push(args); },
      });
      const body = pictures.find((p) => p[0] === KNIGHT + '/knight' && shapes.some((s) => s[0] === p[0] && s[6] === h.dark));
      if (!body) throw new Error('no seated key with a dark outline');
      const [frame, x, y, sx, sy, rot, tint, alpha] = body;
      const f = packFrames(frame)!;
      expect(Math.abs(rot)).toBe(0);
      if (up === 0) expect(body[12]).toBeUndefined();
      else {
        expect(-f.ay * f.hL).toBeLessThan(body[12]!.to);
        expect(body[12]!.dy).toBeCloseTo(-plan.recoilL, 12);
      }
      const top = y - f.ay * f.hL;
      const plain = reachSink(0);
      plain.sink.picture(frame, x, y, sx, sy, rot, tint, alpha);
      expect(plain.tally.top).toBeCloseTo(top, 10);
      const hit = reachSink(0);
      hit.sink.picture(...body);
      expect(hit.tally.top).toBeCloseTo(top - up, 10);
      const line = reachSink(0);
      expect(line.sink.shapeOf).toBeDefined();
      for (const s of shapes) if (s[0] === frame && s[6] === h.dark) {
        expect(s[11]).toEqual(body[12]);
        line.sink.shapeOf!(...s);
      }
      expect(line.tally.top).toBeCloseTo(top - up - h.fromL - width - h.rimL, 10);
      if (held) {
        expect(line.tally.top).toBeCloseTo(top - plan.recoilL - h.fromL - h.peakL - h.rimL, 10);
        expect(WITH_LIST.hit).toBeGreaterThanOrEqual(-line.tally.top);
      }
    }
  });

  it('takes either interior hinge after a turn and mirror; world dx never contributes to height', () => {
    const frame = laidNames().find((name) => !aboutHim.has(name))!;
    // Local rows span [-2, 2]. At 60 degrees their rigid y contribution is v/2.
    // The two ramps below put the minimum at to=1 and from=1 respectively, not at an endpoint.
    for (const sx of [4, -4]) for (const sy of [4, -4]) {
      const side = (sx > 0 ? -1 : -3) * Math.sqrt(3) / 2;
      for (const [from, to, dy, least] of [[0, 1, -3, -2.5], [1, 0, 3, 0.5]] as const) {
        const bend = { dx: 9, dy, from, to };
        const { sink, tally } = reachSink(0);
        sink.picture(frame, 0, 0, sx, sy, Math.PI / 3, 0, 1, 0.25, 0.5, true, 0, bend);
        expect(tally.top).toBeCloseTo(side + least, 10);
        const line = reachSink(0);
        line.sink.shapeOf!(frame, 0, -1, sx, sy, Math.PI / 3, 0, 1, 0.25, 0.5, true, bend);
        expect(line.tally.top).toBeCloseTo(side + least - 1, 10);
      }
    }
  });

  it('interpolates a partial row without extending the frame, and excludes the shadow on both paths', () => {
    const frame = laidNames().find((name) => !aboutHim.has(name))!;
    const bend = { dx: 0, dy: -2, from: 0, to: -4 };
    const { sink, tally } = reachSink(0);
    sink.picture(frame, 0, 0, 1, 4, 0, 0, 1, 0, 0.5, false, undefined, bend);
    expect(tally.top).toBe(-3);
    const before = { ...tally };
    sink.picture(SHADOW_FRAME, 0, -FAR, 1, 4, 0, 0, 1, 0, 0.5, false, undefined, bend);
    sink.shapeOf!(SHADOW_FRAME, 0, -FAR, 1, 4, 0, 0, 1, 0, 0.5, false, bend);
    expect(tally).toEqual({ ...before, about: before.about + 2 });
  });
});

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

// Read once, as the file is read (tests/sim/rider/camera-knight-clear.test.ts reads its REACH so): the reach
// with the painter's list left out, and the reach as the helper read it before the list, the shadow alone.
const WITH_LIST = knightReach();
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
