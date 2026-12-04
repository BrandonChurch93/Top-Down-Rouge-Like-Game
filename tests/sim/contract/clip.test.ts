// The walls' clip (the elites' line and the lead's ruling of Dec 3, 2026, 5:27 and 5:31 PM MT;
// game-plan/ENEMIES-elites.md l.20 "danger marks and projectiles clip strictly at solid boundary walls ...
// never at field pillars", l.188 "fixed 2.00 L radius disk clipped at walls", l.390, l.479): `Hazard.clip`,
// the one word 'walls', its guard and the one reading of it (src/sim/contract/clip.ts). Absent = as before.
// No number of the game is typed: every length is a setting or a sum of settings; the whole numbers count
// steps of a grid.
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import {
  HAZARD_CLIPS, SOLID_STOPS, addHazard, clipCentre, clipCuts, clipStrays, clipWalls, clippedAt, hashState, isHazardClip, makeFixture, shapeBox,
  shapeHoled, solidCapsule, solidCircle,
} from '../../../src/sim/contract/index';
import type { AnyShape, Fixture, Hazard, HazardClip, Solid, SolidClass, Vec } from '../../../src/sim/contract/index';
import { rider } from '../../../src/sim/rider/index';
import { readLimit } from '../integration/limits';

readLimit();

/** The unit of this file: the rider's body. */
const U = settingNumber('rider_body_radius_L');
/** A share that is no whole, for a hit and a time. */
const SHARE = settingNumber('revive_health');
/** A hair: a place nearer a wall's rim than this is not held. */
const HAIR = U / (1 << 20);

/** Every class of a solid; tsc holds the list whole. */
const CLASSES = Object.keys({ small: true, medium: true, long: true, wall: true, pillar: true, gate: true, barrier: true } satisfies Record<SolidClass, true>) as SolidClass[];

let nextSolid = 0;
const solid = (cls: SolidClass, shape: Solid['shape']): Solid => ({ id: nextSolid++, class: cls, shape });

/** A hazard of a shape, live, with the key or without it. */
function lay(f: Fixture, shape: AnyShape, clip?: HazardClip): Hazard {
  const h = addHazard(f.state, {
    ownerId: -1, owner: 'enemies', attack: 'clip', class: 'Hit', phase: 'live', shape,
    liveAt: f.state.clock.tick, endAt: f.state.clock.tick + f.ctx.ticks(SHARE), once: true, own: {},
  });
  if (clip !== undefined) h.clip = clip;
  return h;
}

/** The ground of the cases: a centre, a place three bodies' width from it, and a solid across the line between. */
function ground(cls: SolidClass, clip?: HazardClip, shapeOf?: (c: Vec, reach: number) => AnyShape): { f: Fixture; h: Hazard; c: Vec; p: Vec; across: Solid } {
  const f = makeFixture();
  const c = { x: f.state.rider.pos.x, y: f.state.rider.pos.y };
  const far = U * 6;
  const p = { x: c.x + far, y: c.y };
  // A bar across the line, at its middle, a body long each way and a quarter body thick.
  const across = solid(cls, { kind: 'capsule', x: c.x + far / 2, y: c.y, hx: 0, hy: U, r: U / 4 });
  f.state.field.solids = [across];
  const h = lay(f, shapeOf ? shapeOf(c, far + U) : { kind: 'circle', x: c.x, y: c.y, r: far + U }, clip);
  return { f, h, c, p, across };
}

describe('the key: one word', () => {
  it('the list is the one word walls, and the guard of a word takes it and no other', () => {
    expect([...HAZARD_CLIPS]).toEqual(['walls']);
    expect(isHazardClip('walls')).toBe(true);
    for (const other of ['wall', 'pillars', 'Walls', '', undefined, null, true, 0, {}, ['walls']]) expect(isHazardClip(other)).toBe(false);
  });

  it('the type of Hazard.clip takes the word and refuses another (held by tsc)', () => {
    const f = makeFixture();
    const h = lay(f, { kind: 'circle', x: 0, y: 0, r: U });
    h.clip = 'walls';
    // @ts-expect-error a word that is not of HAZARD_CLIPS
    h.clip = 'pillars';
    expect(clipStrays(h)).toBe(true);
    delete h.clip;
    expect(clipStrays(h)).toBe(false);
  });
});

describe('absent = as before', () => {
  it('a hazard with no key is cut nowhere, with a wall across the line or without one', () => {
    for (const cls of CLASSES) {
      const { f, h, p, c } = ground(cls);
      expect(clippedAt(f.state, h, p.x, p.y), cls).toBe(false);
      expect(clippedAt(f.state, h, c.x, c.y), cls).toBe(false);
      expect(clipCuts(clipWalls(f.state), h, p.x, p.y), cls).toBe(false);
      expect(clipStrays(h)).toBe(false);
    }
  });

  it('a state whose hazard has no key hashes as it did, the key is hashed where it is written, and the reading writes nothing', () => {
    const bare = ground('wall');
    const keyed = ground('wall', 'walls');
    // The two grounds differ in the solids' ids alone (this file's counter): one id for both.
    keyed.across.id = bare.across.id;
    const before = hashState(bare.f.state);
    expect(hashState(keyed.f.state)).not.toBe(before);
    delete keyed.h.clip;
    expect(hashState(keyed.f.state)).toBe(before);
    keyed.h.clip = 'walls';
    const with_ = hashState(keyed.f.state);
    expect(clippedAt(keyed.f.state, keyed.h, keyed.p.x, keyed.p.y)).toBe(true);
    expect(clipStrays(keyed.h)).toBe(false);
    expect(hashState(keyed.f.state)).toBe(with_);
  });

  it('the real rider behind a wall, inside a disk with no key, is hurt as before', () => {
    const f = makeFixture({ modules: { rider } });
    const at = f.state.rider.pos;
    const far = U * 6;
    const c = { x: at.x - far, y: at.y };
    f.state.field.solids = [solid('wall', { kind: 'capsule', x: at.x - far / 2, y: at.y, hx: 0, hy: U, r: U / 4 })];
    const h = lay(f, { kind: 'circle', x: c.x, y: c.y, r: far + U });
    h.raw = f.state.rider.maxHp * SHARE;
    f.state.clock.tick += 1;
    f.ctx.takeEvents();
    // The wall is across the line from the disk's centre to him, and the reading with the key would cut it.
    expect(clippedAt(f.state, { ...h, clip: 'walls' }, at.x, at.y)).toBe(true);
    const before = f.state.rider.hp;
    rider.takeHits(f.state, f.ctx);
    expect(f.ctx.takeEvents().filter((e) => e.type === 'riderHit').length).toBe(1);
    expect(f.state.rider.hp).toBeLessThan(before);
  });
});

describe('the reading: a line of no width from the shape\'s centre, cut by a wall alone', () => {
  it('a wall across the line cuts the place behind it, and a gate as the wall (the gate\'s rev); no other class of solid does (never a pillar, a prop or a barrier)', () => {
    for (const cls of CLASSES) {
      const { f, h, p } = ground(cls, 'walls');
      expect(clippedAt(f.state, h, p.x, p.y), cls).toBe(SOLID_STOPS[cls].clips);
      expect(clipWalls(f.state).length, cls).toBe(SOLID_STOPS[cls].clips ? 1 : 0);
    }
    expect(SOLID_STOPS.wall.clips).toBe(true);
    expect(CLASSES.filter((cls) => !SOLID_STOPS[cls].clips).length).toBeGreaterThan(0);
  });

  it('a live barrier of the field is no wall, and a wall among other solids is found', () => {
    const { f, h, p, across } = ground('pillar', 'walls');
    f.state.field.barriers = [{ id: across.id + 1, class: 'barrier', shape: across.shape, until: f.state.clock.tick + f.ctx.ticks(SHARE), owner: 'enemies' }];
    expect(clippedAt(f.state, h, p.x, p.y)).toBe(false);
    f.state.field.solids = [across, solid('wall', across.shape)];
    expect(clippedAt(f.state, h, p.x, p.y)).toBe(true);
  });

  it('the place on the centre\'s side of the wall, beside it, and the centre itself are not cut; a wall past the place cuts nothing', () => {
    const { f, h, c, p, across } = ground('wall', 'walls');
    const mid = across.shape.x;
    // Short of the wall, on the line.
    expect(clippedAt(f.state, h, mid - U, c.y)).toBe(false);
    expect(clippedAt(f.state, h, c.x, c.y)).toBe(false);
    // The other way from the centre, and to the side, where the line passes clear of the bar's end.
    expect(clippedAt(f.state, h, c.x - (p.x - c.x), c.y)).toBe(false);
    expect(clippedAt(f.state, h, c.x, c.y + (p.x - c.x))).toBe(false);
    expect(clippedAt(f.state, h, p.x, c.y + (p.x - c.x))).toBe(false);
    // Behind the wall: on the line, and off it while the line still crosses the bar.
    expect(clippedAt(f.state, h, p.x, p.y)).toBe(true);
    expect(clippedAt(f.state, h, p.x, p.y + U)).toBe(true);
    expect(clippedAt(f.state, h, p.x, p.y - U)).toBe(true);
    // A place inside the wall's own body is cut: the line meets the wall on its way there.
    expect(clippedAt(f.state, h, mid, c.y)).toBe(true);
  });

  it('a ring is read from its own middle, as a circle is', () => {
    const { f, h, p, c } = ground('wall', 'walls', (at, reach) => ({ kind: 'ring', x: at.x, y: at.y, rInner: reach - U, rOuter: reach }));
    expect(clipCentre(h.shape)).toEqual(c);
    expect(clippedAt(f.state, h, p.x, p.y)).toBe(true);
    expect(clippedAt(f.state, h, c.x - (p.x - c.x), c.y)).toBe(false);
  });

  it('a sector is read from its own origin, the planted staff\'s place (ENEMIES-elites.md l.541 to l.543; the manager\'s BUILD-36A): one point for every place of the arc', () => {
    // An arc that opens toward the wall, and one that opens away from it: the point is the same.
    for (const dir of [0, Math.PI]) {
      const { f, h, p, c, across } = ground('wall', 'walls', (at, reach) => ({ kind: 'sector', x: at.x, y: at.y, rInner: U, rOuter: reach, dir, halfAngle: SHARE }));
      expect(clipCentre(h.shape)).toEqual(c);
      expect(clipStrays(h)).toBe(false);
      // Behind the wall, on the line and off it while the line still crosses the bar; short of the wall; the far side.
      expect(clippedAt(f.state, h, p.x, p.y)).toBe(true);
      expect(clippedAt(f.state, h, p.x, p.y + U)).toBe(true);
      expect(clippedAt(f.state, h, across.shape.x - U, c.y)).toBe(false);
      expect(clippedAt(f.state, h, c.x - (p.x - c.x), c.y)).toBe(false);
      // A pillar in the wall's place cuts nothing.
      f.state.field.solids = [solid('pillar', across.shape)];
      expect(clippedAt(f.state, h, p.x, p.y)).toBe(false);
      // With no key: as before.
      f.state.field.solids = [across];
      delete h.clip;
      expect(clippedAt(f.state, h, p.x, p.y)).toBe(false);
    }
  });

  it('a centre that stands inside a wall: every place is cut', () => {
    const { f, h, c, p } = ground('wall', 'walls');
    f.state.field.solids = [solid('wall', solidCircle(c.x, c.y, U))];
    expect(clippedAt(f.state, h, p.x, p.y)).toBe(true);
    expect(clippedAt(f.state, h, c.x, c.y)).toBe(true);
  });

  it('the line has no width: it passes a round wall a thousandth of a body clear of it, and is cut a thousandth inside it', () => {
    const { f, h, c, p } = ground('wall', 'walls');
    const near = U / (1 << 10);
    const mid = (c.x + p.x) / 2;
    f.state.field.solids = [solid('wall', solidCircle(mid, c.y + U + near, U))];
    expect(clippedAt(f.state, h, p.x, p.y)).toBe(false);
    f.state.field.solids = [solid('wall', solidCircle(mid, c.y + U - near, U))];
    expect(clippedAt(f.state, h, p.x, p.y)).toBe(true);
  });

  it('over a grid, against the distance from a round wall to the line worked here: the same answer at every place off the rim', () => {
    const f = makeFixture();
    const c = { x: f.state.rider.pos.x + U / 3, y: f.state.rider.pos.y - U / 7 };
    const R = U + U / 2;
    const walls = [[4, 0], [0, -5], [3, 3], [-6, 2]].map(([i, k]) => solid('wall', solidCircle(c.x + i! * U, c.y + k! * U, R)));
    // A pillar of the same size that no line is cut by.
    f.state.field.solids = [...walls, solid('pillar', solidCircle(c.x - 3 * U, c.y - 4 * U, R))];
    const h = lay(f, { kind: 'circle', x: c.x, y: c.y, r: U * 12 }, 'walls');
    /** The distance from a point to the line of no width from the centre to a place. */
    const away = (w: { x: number; y: number }, p: Vec): number => {
      const dx = p.x - c.x;
      const dy = p.y - c.y;
      const len2 = dx * dx + dy * dy;
      const t = len2 === 0 ? 0 : Math.min(1, Math.max(0, ((w.x - c.x) * dx + (w.y - c.y) * dy) / len2));
      return Math.hypot(c.x + dx * t - w.x, c.y + dy * t - w.y);
    };
    let cut = 0;
    let clear = 0;
    let rim = 0;
    const n = 24;
    for (let i = 0 - n; i <= n; i++) for (let k = 0 - n; k <= n; k++) {
      const p = { x: c.x + (i * U) / 2, y: c.y + (k * U) / 2 };
      const gaps = walls.map((w) => away(w.shape, p) - R);
      if (gaps.some((g) => Math.abs(g) < HAIR)) { rim++; continue; }
      const want = gaps.some((g) => g < 0);
      expect(clippedAt(f.state, h, p.x, p.y), `${i},${k}`).toBe(want);
      if (want) cut++;
      else clear++;
    }
    expect(cut).toBeGreaterThan(n);
    expect(clear).toBeGreaterThan(n);
    expect(rim).toBeLessThan(n);
  });
});

describe('the guard: clipStrays', () => {
  const shapes = (c: Vec): AnyShape[] => [
    { kind: 'circle', x: c.x, y: c.y, r: U },
    { kind: 'ring', x: c.x, y: c.y, rInner: U, rOuter: U + U },
    { kind: 'sector', x: c.x, y: c.y, rInner: 0, rOuter: U, dir: 0, halfAngle: SHARE },
    { kind: 'capsule', x0: c.x, y0: c.y, x1: c.x + U, y1: c.y, r: U },
    shapeBox(c.x, c.y, c.x + U, c.y, U),
  ];

  it('the key on a circle, a ring or a sector keeps the rule; on a capsule or a box, which have no centre named, it strays and is read as no key', () => {
    const f = makeFixture();
    const c = f.state.rider.pos;
    const kinds = new Set<string>();
    for (const shape of shapes(c)) {
      kinds.add(shape.kind);
      const centred = shape.kind === 'circle' || shape.kind === 'ring' || shape.kind === 'sector';
      const h = lay(f, shape, 'walls');
      expect(clipCentre(shape) !== null, shape.kind).toBe(centred);
      expect(clipStrays(h), shape.kind).toBe(!centred);
      // A wall on the shape's own first point: a centred shape is cut everywhere, a stray one nowhere.
      f.state.field.solids = [solid('wall', solidCircle(c.x, c.y, U / 4))];
      expect(clippedAt(f.state, h, c.x + U * 3, c.y), shape.kind).toBe(centred);
      // With no key no shape strays.
      delete h.clip;
      expect(clipStrays(h), shape.kind).toBe(false);
    }
    // Every kind of an AnyShape was asked; tsc holds the list whole.
    const all = Object.keys({ circle: true, ring: true, sector: true, capsule: true, box: true } satisfies Record<AnyShape['kind'], true>);
    expect([...kinds].sort()).toEqual(all.sort());
  });

  // The flip of Hazard.shape to HazardShape (the elites' finding of Dec 4, 2026, 2:41 AM MT: their test hands
  // a hazard's shape to clipCentre): the reader takes a holed shape before the field carries one.
  it('a shape with a hole is shadowed from its whole\'s point: the hole moves no centre and gives none', () => {
    const c = makeFixture().state.rider.pos;
    for (const shape of shapes(c)) {
      const holed = shapeHoled(shape, shapeBox(c.x, c.y, c.x + U, c.y, U / 2));
      expect(clipCentre(holed), shape.kind).toEqual(clipCentre(shape));
    }
  });

  it('a word that is not of the list strays on any shape, and cuts nothing', () => {
    const { f, h, p } = ground('wall');
    (h as { clip?: string }).clip = 'pillars';
    expect(clipStrays(h)).toBe(true);
    expect(clippedAt(f.state, h, p.x, p.y)).toBe(false);
  });

  it('solidCapsule\'s wall cuts as the bar written out does', () => {
    const { f, h, p, across } = ground('wall', 'walls');
    const s = across.shape as Extract<Solid['shape'], { kind: 'capsule' }>;
    const len = Math.hypot(s.hx, s.hy);
    f.state.field.solids = [solid('wall', solidCapsule(s.x, s.y, len + len + s.r + s.r, s.r + s.r, Math.atan2(s.hy, s.hx)))];
    expect(clippedAt(f.state, h, p.x, p.y)).toBe(true);
    expect(clippedAt(f.state, h, p.x, p.y + U * 6)).toBe(false);
  });
});
