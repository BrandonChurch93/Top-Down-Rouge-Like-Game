// THE DEATHSHEAD'S DUST CLOUD IN THE GAME (the keeper's row O3531; the plan, game-plan/boss-cards/LA7-gloaming-glade.md l.132: "a soft grey dust cloud hangs
// where the ring was, drawn as drifting haze with a ragged edge, no ring line, not striped and not the danger colour"; l.137: "for `deathshead.cloud_life_s`
// = 3.0 s"; l.140: "the cloud never moves"; l.141: "it beats its wings hard and the cloud blows apart"). THE LEAD'S RULINGS (sm113, Dec 12, 2026, 11:50 PM MT):
// R1 "many separate soft puffs drifting in place, the ground seen between them, as thick in the middle as near the rim, ragged at the rim, no layer of one
// grey under them"; R3 "at the end of its life it thins to nothing where it hangs, the puffs parting, no edge that shrinks inward or travels"; R4 "under
// Reduce Motion still puffs, a soft coming and going, the fan a soft going; the same picture under every setting of Flashing"; C5 of the sample: the fan
// throws the dust away from the Moth, in the beats of its sound. What the scene hands is worded in src/world/effects/cloud.ts (asked of the scene builder for
// his row O338). Where the scene lists it (R2) is the scene's and is held by no clause here.
// No number of the game is typed: the radius is the Dust Ball's own ring (kit card S2), the life is `deathshead.cloud_life_s`, both read by name from
// src/data; the shares are the look's own (DUST_CLOUD).
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import type { WorldItem, WorldPainter, WorldSink } from '../../../src/contracts/world';
import { ROOT, buildPart, readPart, sharpest } from '../../../pipeline/art/pack.mjs';
import { kitCardNumber, settingNumber } from '../../../src/data/index';
import { ticksOf } from '../../../src/sim/contract/ticks';
import { installEffects } from '../../../src/world/effects/index';
import { DUST_CLOUD, DUST_CLOUD_FANNED, DUST_CLOUD_FRAMES, DUST_CLOUD_HANGS, DUST_CLOUD_LOOK, DUST_CLOUD_PUFFS, dustCloud, dustCloudPuffs } from '../../../src/world/effects/cloud';
import type { Puff } from '../../../src/world/effects/cloud';
import { REDUCE_MOTION } from '../../../src/world/effects/rings';
import { PART } from '../../../src/world/effects/steel';
import type { FrameBook } from '../../../src/world/effects/steel';

// The time limit of this file's tests is a named number of its own (the lead's rule: a reader of the pack no less than this).
const OWN_LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: OWN_LIMIT_MS });

type Pic = { how: 'picture' | 'shape' | 'add' | 'wash'; frame: string; x: number; y: number; sx: number; sy: number; rot: number; tint: number; alpha: number; add: boolean };
function sink(now: number, shapes = true): { laid: Pic[]; sink: WorldSink } {
  const laid: Pic[] = [];
  const pic = (how: Pic['how']) => (frame: string, x: number, y: number, sx: number, sy: number, rot: number, tint: number, alpha: number, _ax?: number, _ay?: number, add?: boolean): void => { laid.push({ how, frame, x, y, sx, sy, rot, tint, alpha, add: add === true }); };
  const s = { now, brightnessPct: 100, add: () => { laid.push({ how: 'add', frame: '', x: 0, y: 0, sx: 0, sy: 0, rot: 0, tint: 0, alpha: 1, add: true }); }, wash: () => { laid.push({ how: 'wash', frame: '', x: 0, y: 0, sx: 0, sy: 0, rot: 0, tint: 0, alpha: 1, add: true }); }, picture: pic('picture'), ...(shapes ? { shapeOf: pic('shape') } : {}) };
  return { laid, sink: s as unknown as WorldSink };
}
// The frames as the pack's own script makes them of the steel part (pipeline/art/pack.mjs), not as this file thinks they are.
const FRAMES = (() => {
  const out = new Map<string, { wL: number; hL: number; ax: number; ay: number }>();
  const read = readPart(join(ROOT, 'assets-src', PART)) as { part: unknown; faults: string[] };
  if (read.faults.length) throw new Error(read.faults.join('; '));
  for (const f of (buildPart(read.part, sharpest().pxPerL) as { frames: { key: string; wL: number; hL: number; ax: number; ay: number }[] }).frames) out.set(f.key, { wL: f.wL, hL: f.hL, ax: f.ax, ay: f.ay });
  return out;
})();
/** The pack as the part's own manifest makes it today: the cloud's own puffs with it (the take of Dec 13, 2026). */
const whole: FrameBook = (name) => FRAMES.get(name) ?? null;
/** A pack made before that take: every frame of the part but the cloud's own puffs. The clauses of the first take (the two kept pieces of dust) are asked of it. */
const book: FrameBook = (name) => (DUST_CLOUD_PUFFS.includes(name) ? null : whole(name));
const none: FrameBook = () => null;

/** The cloud's radius, the Dust Ball's own ring (src/sim/boss/skylord-la7.ts l.157); its life in ticks. */
const R = kitCardNumber('S2', 'Tell', 'radius_L');
const LIFE = ticksOf(settingNumber('deathshead.cloud_life_s'));
const AT = { x: 40, y: 22 };
const BORN = 900;
const cloud = (over: Partial<WorldItem> = {}): WorldItem => ({ kind: 'ring', id: 7, x: AT.x, y: AT.y, x2: 0, y2: 0, size: R, size2: 0, angle: 0, arc: 0, facing: 1, look: DUST_CLOUD_LOOK, form: '', t: 0, value: 0, flags: 0, state: DUST_CLOUD_HANGS, stateSince: BORN, until: BORN + LIFE, ...over } as WorldItem);
/** The cloud `age` ticks into its life, as the scene says it. */
const at = (age: number, over: Partial<WorldItem> = {}, now = BORN + age): Puff[] => dustCloudPuffs(cloud({ t: age / LIFE, ...over }), book, LIFE, now);
const AGES = Array.from({ length: LIFE + 1 }, (_, k) => k);
const MID = Math.round(LIFE * (DUST_CLOUD.inOver + DUST_CLOUD.inLen + DUST_CLOUD.outFrom) / 2);
const sum = (ps: Puff[]): number => ps.reduce((s, p) => s + p.strength, 0);
const far = (p: { x: number; y: number }): number => Math.hypot(p.x - AT.x, p.y - AT.y);
const theLine = (b: FrameBook = book): WorldPainter => {
  let named: WorldPainter | null = null;
  installEffects({ paint: (_pack, kind, look, _form, painter) => { if (kind === 'ring' && look === DUST_CLOUD_LOOK) named = painter; }, frameInfo: b, ANY: '*' });
  if (!named) throw new Error('no line for the dust cloud');
  return named;
};

describe('the Deathshead\'s dust cloud: many separate puffs, no wash (R1)', () => {
  it('is named to the scene by one line, the ring of its own look, and lays nothing where the pack holds no dust', () => {
    const lines: string[] = [];
    installEffects({ paint: (_pack, kind, look) => { if (look === DUST_CLOUD_LOOK) lines.push(kind); }, frameInfo: none, ANY: '*' });
    expect(lines).toEqual(['ring']);
    const s = sink(BORN + MID);
    theLine(none)(cloud({ t: MID / LIFE }), s.sink);
    expect(s.laid).toEqual([]);
  });
  it('is the two kept pieces of dust, each between the look\'s least and most of its own size and of its own proportions, many of them', () => {
    const ps = at(MID);
    expect(ps.length).toBeGreaterThan(DUST_CLOUD_FRAMES.length * 4);
    for (const p of ps) {
      const f = FRAMES.get(p.name)!;
      expect(DUST_CLOUD_FRAMES).toContain(p.name);
      expect(Math.abs(p.sx)).toBeGreaterThanOrEqual(f.wL * DUST_CLOUD.small - 1e-9);
      expect(Math.abs(p.sx)).toBeLessThanOrEqual(f.wL * DUST_CLOUD.large + 1e-9);
      // of its own proportions: no puff stretched
      expect(p.h / Math.abs(p.sx)).toBeCloseTo(f.hL / f.wL, 9);
    }
    expect(new Set(ps.map((p) => p.name)).size).toBe(DUST_CLOUD_FRAMES.length);
  });
  it('lies as thick in the middle as near the rim: of three rounds of equal ground, none holds under a half of its even share nor over three halves of it, and no middle lies outside the ring', () => {
    const ps = at(MID);
    expect(Math.max(...ps.map(far))).toBeLessThanOrEqual(R);
    // asked of the ground the puffs' middles are laid on: in from the ring by the rim's own share of a piece's breadth (a ragged one pushed past it counts with the outer round)
    const reach = R - DUST_CLOUD.rimIn * ((DUST_CLOUD.small + DUST_CLOUD.large) / 2) * DUST_CLOUD_FRAMES.reduce((w, name) => w + FRAMES.get(name)!.wL, 0) / DUST_CLOUD_FRAMES.length;
    const bands = [0, 0, 0];
    for (const p of ps) bands[Math.min(2, Math.floor(((far(p) / reach) ** 2) * 3))]!++;
    const even = ps.length / 3;
    for (const b of bands) expect(b).toBeGreaterThanOrEqual(even / 2);
    for (const b of bands) expect(b).toBeLessThanOrEqual(even * 3 / 2);
  });
  it('is ragged and thinner at the rim: the outer puffs are weaker than the inner, and stand at many distances', () => {
    const ps = at(MID);
    const outer = ps.filter((p) => far(p) > R * DUST_CLOUD.rimFrom), inner = ps.filter((p) => far(p) < R * DUST_CLOUD.rimFrom * 0.8);
    expect(outer.length).toBeGreaterThan(2);
    expect(sum(outer) / outer.length).toBeLessThan(sum(inner) / inner.length);
    expect(new Set(outer.map((p) => far(p).toFixed(2))).size).toBeGreaterThan(outer.length / 2);
  });
  it('is paint in a soft grey: a shape and its piece a puff, no light added, no wash, no disc, neither colour a colour of anything but grey', () => {
    const s = sink(BORN + MID);
    theLine()(cloud({ t: MID / LIFE }), s.sink);
    const ps = at(MID);
    expect(s.laid.filter((p) => p.how === 'shape').length).toBe(ps.length);
    expect(s.laid.filter((p) => p.how === 'picture').length).toBe(ps.length);
    expect(s.laid.filter((p) => p.how === 'add' || p.how === 'wash' || p.add)).toEqual([]);
    for (const p of s.laid) {
      const ch = [(p.tint >> 16) & 255, (p.tint >> 8) & 255, p.tint & 255];
      expect(Math.max(...ch) - Math.min(...ch)).toBeLessThanOrEqual(8);
      expect(p.alpha).toBeGreaterThan(0);
      expect(p.alpha).toBeLessThan(1);
    }
    // a sink that makes no shape is laid the piece alone
    const bare = sink(BORN + MID, false);
    theLine()(cloud({ t: MID / LIFE }), bare.sink);
    expect(bare.laid.length).toBe(ps.length);
    expect(bare.laid.every((p) => p.how === 'picture' && !p.add)).toBe(true);
  });
  it('is the same cloud for the same item, another for another cloud, by nothing but its id', () => {
    expect(at(MID)).toEqual(at(MID));
    const other = at(MID, { id: 8 });
    expect(other.map((p) => [p.x, p.y])).not.toEqual(at(MID).map((p) => [p.x, p.y]));
  });
});

describe('the dust cloud hangs where the ring was and drifts in place (l.140, R1)', () => {
  it('each puff sways about one place and never leaves it by more than its sway; the cloud as a whole does not move', () => {
    const first = at(MID);
    let moved = 0;
    for (const age of AGES.filter((a) => a / LIFE > DUST_CLOUD.inOver + DUST_CLOUD.inLen && a / LIFE < DUST_CLOUD.outFrom)) {
      const ps = at(age);
      expect(ps.length).toBe(first.length);
      ps.forEach((p, k) => {
        const d = Math.hypot(p.x - first[k]!.x, p.y - first[k]!.y);
        expect(d).toBeLessThanOrEqual(Math.abs(p.sx) * DUST_CLOUD.sway * 2 * Math.SQRT2 + 1e-9);
        moved = Math.max(moved, d);
      });
    }
    expect(moved).toBeGreaterThan(0);
  });
  it('under Reduce Motion the puffs stand still (R4)', () => {
    const first = at(MID, { flags: REDUCE_MOTION });
    for (const age of AGES.filter((a) => a / LIFE < 1)) for (const [k, p] of at(age, { flags: REDUCE_MOTION }).entries()) {
      const was = first.find((q) => q.name === p.name && q.sx === p.sx && q.rot === p.rot)!;
      expect([k >= 0, p.x, p.y]).toEqual([true, was.x, was.y]);
    }
  });
});

describe('the dust cloud comes softly and goes by its life inside its life (R3; LEAD-RULINGS.md l.219)', () => {
  it('nothing on its first tick, whole by the end of its coming, whole until the going begins, nothing at its life\'s end', () => {
    expect(at(0)).toEqual([]);
    const whole = sum(at(MID));
    for (const age of AGES) {
      const t = age / LIFE, s = sum(at(age));
      if (t >= DUST_CLOUD.inOver + DUST_CLOUD.inLen && t <= DUST_CLOUD.outFrom) expect(s).toBeCloseTo(whole, 9);
      else expect(s).toBeLessThanOrEqual(whole + 1e-9);
    }
    expect(sum(at(1))).toBeLessThan(whole);
    expect(sum(at(Math.round(LIFE * (DUST_CLOUD.outFrom + 1) / 2)))).toBeLessThan(whole);
    expect(at(LIFE)).toEqual([]);
  });
  it('no pop: from one tick to the next no puff gains or loses more than a fifth of its strength, coming or going', () => {
    const whole = new Map(at(MID).map((p) => [`${p.name}|${p.sx}|${p.rot}`, p.strength]));
    let last = new Map<string, number>();
    for (const age of AGES) {
      const now = new Map(at(age).map((p) => [`${p.name}|${p.sx}|${p.rot}`, p.strength]));
      for (const [key, full] of whole) expect(Math.abs((now.get(key) ?? 0) - (last.get(key) ?? 0)) / full).toBeLessThanOrEqual(0.2);
      last = now;
    }
  });
  it('the puffs part: they go one after another in no order of place, so that no edge shrinks inward or travels', () => {
    const whole = at(MID), reach = Math.max(...whole.map(far));
    const keyOf = (p: Puff): string => `${p.name}|${p.sx}|${p.rot}`;
    const farOf = new Map(whole.map((p) => [keyOf(p), far(p)]));
    let seen = 0;
    for (const age of AGES.filter((a) => a / LIFE > DUST_CLOUD.outFrom)) {
      const ps = at(age);
      if (ps.length < whole.length / 3 || ps.length === whole.length) continue;
      seen++;
      // while a third of them hang, dust still hangs near the rim and near the middle alike
      expect(Math.max(...ps.map((p) => farOf.get(keyOf(p))!))).toBeGreaterThanOrEqual(reach * 0.8);
      expect(Math.min(...ps.map((p) => farOf.get(keyOf(p))!))).toBeLessThanOrEqual(reach * 0.5);
      // and what has gone by then has gone from the inner half and the outer half alike
      const gone = whole.filter((p) => !ps.some((q) => keyOf(q) === keyOf(p)));
      if (gone.length >= 6) { expect(gone.some((p) => far(p) > reach * 0.7)).toBe(true); expect(gone.some((p) => far(p) < reach * 0.7)).toBe(true); }
    }
    expect(seen).toBeGreaterThan(3);
    // a going puff leaves its place on a way of its own
    const going = at(Math.round(LIFE * (DUST_CLOUD.outFrom + 1) / 2));
    expect(going.some((p) => p.strength < whole.find((q) => keyOf(q) === keyOf(p))!.strength)).toBe(true);
  });
  it('under Reduce Motion it comes and goes evenly, every puff by the same share (R4)', () => {
    const whole = at(MID, { flags: REDUCE_MOTION });
    for (const t of [DUST_CLOUD.inOver / 2, (DUST_CLOUD.outFrom + 1) / 2]) {
      const ps = at(Math.round(t * LIFE), { flags: REDUCE_MOTION });
      expect(ps.length).toBe(whole.length);
      const shares = ps.map((p, k) => p.strength / whole[k]!.strength);
      expect(Math.max(...shares) - Math.min(...shares)).toBeLessThan(1e-9);
      expect(shares[0]).toBeGreaterThan(0);
      expect(shares[0]).toBeLessThan(1);
    }
  });
});

describe('the cloud the Moth is lost at hangs past its life (src/sim/boss/skylord-la7.ts l.101), and the fan blows it apart away from the Moth (l.141, C5)', () => {
  const LATE = Math.round(LIFE * (DUST_CLOUD.outFrom + 1) / 2);
  it('with no `until` (the Moth is lost at it) it stands whole, thinning or past its time; told the search\'s first tick it comes back softly from where it stood', () => {
    const whole = at(MID);
    for (const age of [LATE, LIFE]) {
      const held = at(age, { until: undefined }, BORN + MID);
      expect(held.map((p) => [p.x, p.y, p.strength])).toEqual(whole.map((p) => [p.x, p.y, p.strength]));
    }
    const just = at(LATE, { until: undefined, value: BORN + LATE });
    expect(just.map((p) => p.strength)).toEqual(at(LATE).map((p) => p.strength));
    const later = at(LATE, { until: undefined, value: BORN + LATE }, BORN + LATE + LIFE);
    expect(sum(later)).toBeCloseTo(sum(whole), 9);
    expect(later.length).toBe(whole.length);
  });
  const BEARING = 0.9;
  const fan = (share: number, over: Partial<WorldItem> = {}): Puff[] => dustCloudPuffs(cloud({ state: DUST_CLOUD_FANNED, t: share, angle: BEARING, size2: 1, stateSince: BORN + LIFE * 2, until: undefined, ...over }), book, LIFE, BORN + MID);
  it('the fan begins on the whole cloud and ends on nothing', () => {
    const whole = dustCloudPuffs(cloud({ t: MID / LIFE }), book, LIFE, BORN + MID);
    expect(fan(0).map((p) => [p.x, p.y, p.strength])).toEqual(whole.map((p) => [p.x, p.y, p.strength]));
    expect(fan(1)).toEqual([]);
  });
  it('the dust is thrown away from the Moth, never toward it, in the beats of the sound, and thins as it flies', () => {
    const whole = fan(0), keyOf = (p: Puff): string => `${p.name}|${p.sx}|${p.rot}`;
    const was = new Map(whole.map((p) => [keyOf(p), p]));
    const along = (p: Puff): number => { const q = was.get(keyOf(p))!; return (p.x - q.x) * Math.cos(BEARING) + (p.y - q.y) * Math.sin(BEARING); };
    const flown: number[] = [];
    for (let b = 0; b < DUST_CLOUD.beats; b++) {
      const ps = fan((b + 0.5) / DUST_CLOUD.beats);
      for (const p of ps) expect(along(p)).toBeGreaterThanOrEqual(-1e-9);
      flown.push(whole.length - ps.filter((p) => along(p) === 0).length);
    }
    // each beat throws puffs the beat before it left standing
    expect(flown[0]).toBeGreaterThan(0);
    for (let b = 1; b < flown.length; b++) expect(flown[b]).toBeGreaterThan(flown[b - 1]!);
    expect(flown[flown.length - 1]).toBe(whole.length);
    const mid = fan(0.5).filter((p) => along(p) > 0);
    for (const p of mid) expect(p.strength).toBeLessThan(was.get(keyOf(p))!.strength);
    // the Moth's side goes first
    const first = fan(0.5 / DUST_CLOUD.beats).filter((p) => along(p) > 0).map((p) => was.get(keyOf(p))!);
    const side = (p: Puff): number => (p.x - AT.x) * Math.cos(BEARING) + (p.y - AT.y) * Math.sin(BEARING);
    expect(first.reduce((s, p) => s + side(p), 0) / first.length).toBeLessThan(whole.reduce((s, p) => s + side(p), 0) / whole.length);
  });
  it('where the scene tells no way, the puffs part each on a way of its own, to every side, in the same beats, and end on nothing', () => {
    const whole = fan(0, { size2: 0, angle: 0 }), keyOf = (p: Puff): string => `${p.name}|${p.sx}|${p.rot}`;
    const was = new Map(whole.map((p) => [keyOf(p), p]));
    const ways = fan(0.5, { size2: 0, angle: 0 }).map((p) => ({ dx: p.x - was.get(keyOf(p))!.x, dy: p.y - was.get(keyOf(p))!.y })).filter((d) => d.dx !== 0 || d.dy !== 0);
    expect(ways.some((d) => d.dx > 0)).toBe(true);
    expect(ways.some((d) => d.dx < 0)).toBe(true);
    expect(ways.some((d) => d.dy > 0)).toBe(true);
    expect(ways.some((d) => d.dy < 0)).toBe(true);
    expect(fan(1, { size2: 0, angle: 0 })).toEqual([]);
  });
  it('under Reduce Motion the fan is a soft going where the dust hangs (R4)', () => {
    const whole = fan(0, { flags: REDUCE_MOTION }), half = fan(0.5, { flags: REDUCE_MOTION });
    expect(half.map((p) => [p.x, p.y])).toEqual(whole.map((p) => [p.x, p.y]));
    half.forEach((p, k) => expect(p.strength).toBeCloseTo(whole[k]!.strength / 2, 9));
    expect(fan(1, { flags: REDUCE_MOTION })).toEqual([]);
  });
});

describe('the cloud\'s own puffs, where the pack holds them (the lead\'s pr269 of Dec 13, 2026, 2:42 AM MT: "ONE take for a grey puff of the clouds own")', () => {
  const own = (age: number, over: Partial<WorldItem> = {}, now = BORN + age): Puff[] => dustCloudPuffs(cloud({ t: age / LIFE, ...over }), whole, LIFE, now);
  const TATTERED = DUST_CLOUD_PUFFS.slice(DUST_CLOUD.ownWhole);
  it('the part\'s own manifest names every one of them and the pack\'s script makes a frame of each; some are whole puffs and some tattered', () => {
    for (const name of DUST_CLOUD_PUFFS) expect(FRAMES.has(name)).toBe(true);
    expect(DUST_CLOUD.ownWhole).toBeGreaterThan(0);
    expect(TATTERED.length).toBeGreaterThan(0);
  });
  it('every puff laid is one of the cloud\'s own, between the look\'s least and most of its own size and of its own proportions, many of them, no piece of dust with them', () => {
    const ps = own(MID);
    expect(ps.length).toBeGreaterThan(DUST_CLOUD_PUFFS.length * 2);
    for (const p of ps) {
      expect(DUST_CLOUD_PUFFS).toContain(p.name);
      expect(p.own).toBe(true);
      const f = FRAMES.get(p.name) ?? { wL: 0, hL: 0 };
      expect(Math.abs(p.sx)).toBeGreaterThanOrEqual(f.wL * DUST_CLOUD.ownSmall - 1e-9);
      expect(Math.abs(p.sx)).toBeLessThanOrEqual(f.wL * DUST_CLOUD.ownLarge + 1e-9);
      expect(p.h / Math.abs(p.sx)).toBeCloseTo(f.hL / f.wL, 9);
    }
  });
  it('the tattered puffs lie at the rim alone and the rim holds some of them: ragged by the pieces\' own shape (R1)', () => {
    // asked where the puffs stand still (Reduce Motion), of several clouds: a tattered puff's middle lies no nearer the cloud's middle than the rim's inner
    // line (`rimFrom` of the ground the middles are laid on), less what a rim puff may be pushed in and what any puff strays from its even place
    const breadth = ((DUST_CLOUD.ownSmall + DUST_CLOUD.ownLarge) / 2) * DUST_CLOUD_PUFFS.reduce((w, name) => w + (FRAMES.get(name)?.wL ?? 0), 0) / DUST_CLOUD_PUFFS.length;
    const reach = R - DUST_CLOUD.rimIn * breadth;
    let tattered = 0, inner = 0;
    for (let id = 1; id <= 12; id++) {
      const ps = own(MID, { id, flags: REDUCE_MOTION });
      const least = Math.min(DUST_CLOUD.rimFrom * reach, reach - DUST_CLOUD.ragged * breadth) - DUST_CLOUD.jitter * reach / Math.sqrt(ps.length);
      expect(least).toBeGreaterThan(0);
      for (const p of ps) {
        if (far(p) < least) inner++;
        if (!TATTERED.includes(p.name)) continue;
        tattered++;
        expect(far(p)).toBeGreaterThanOrEqual(least - 1e-9);
      }
    }
    expect(tattered).toBeGreaterThan(0);
    // and the clause can fail: puffs do lie nearer the middle than that line, whole ones
    expect(inner).toBeGreaterThan(0);
  });
  it('an own puff is its picture alone in its own grey: no shape under it, no light added, no wash, its colour unchanged, never stronger than the look says', () => {
    const s = sink(BORN + MID);
    theLine(whole)(cloud({ t: MID / LIFE }), s.sink);
    expect(s.laid.length).toBe(own(MID).length);
    expect(s.laid.length).toBeGreaterThan(0);
    for (const p of s.laid) {
      expect(p.how).toBe('picture');
      expect(DUST_CLOUD_PUFFS).toContain(p.frame);
      expect(p.add).toBe(false);
      expect(p.tint).toBe(DUST_CLOUD.ownTint);
      expect(p.alpha).toBeGreaterThan(0);
      expect(p.alpha).toBeLessThanOrEqual(DUST_CLOUD.ownAlpha);
    }
    expect(DUST_CLOUD.ownTint).toBe(0xffffff);
  });
  it('a pack that holds a part of them alone lays the two kept pieces of dust as before, never the two mixed', () => {
    const part: FrameBook = (name) => (name === DUST_CLOUD_PUFFS[DUST_CLOUD_PUFFS.length - 1] ? null : whole(name));
    const ps = dustCloudPuffs(cloud({ t: MID / LIFE }), part, LIFE, BORN + MID);
    expect(ps.length).toBeGreaterThan(0);
    expect(ps).toEqual(at(MID));
    for (const p of ps) expect(p.own).toBe(false);
  });
  it('comes, hangs, goes and is fanned as the first take is: nothing on its first tick and at its life\'s end, nothing at the fan\'s end, and still under Reduce Motion', () => {
    expect(own(0)).toEqual([]);
    expect(own(LIFE)).toEqual([]);
    expect(dustCloudPuffs(cloud({ state: DUST_CLOUD_FANNED, t: 1, size2: 1, until: undefined }), whole, LIFE, BORN + LIFE * 2)).toEqual([]);
    const calm = own(MID, { flags: REDUCE_MOTION });
    expect(calm.length).toBeGreaterThan(0);
    expect(own(MID, { flags: REDUCE_MOTION }, BORN + MID + Math.round(LIFE / 3))).toEqual(calm);
    expect(own(MID, {}, BORN + MID + Math.round(LIFE / 3))).not.toEqual(own(MID));
  });
});

describe('the dust cloud file types no number of the game and reads no clock', () => {
  it('holds no random number, no wall clock and no reading of the state', () => {
    const text = readFileSync(join(ROOT, 'src', 'world', 'effects', 'cloud.ts'), 'utf8').split('\n').filter((l) => !l.trimStart().startsWith('//') && !l.trimStart().startsWith('*') && !l.trimStart().startsWith('/**')).join('\n');
    expect(text).not.toMatch(/Math\.random|Date\.|performance\.|sim\/state|deathshead|cloud_life/);
  });
  it('the painter laid by the line is the file\'s own, with the life the data names', () => {
    const a = sink(BORN + MID), b = sink(BORN + MID);
    theLine()(cloud({ t: MID / LIFE }), a.sink);
    dustCloud(book, LIFE)(cloud({ t: MID / LIFE }), b.sink);
    expect(a.laid).toEqual(b.laid);
    expect(a.laid.length).toBeGreaterThan(0);
  });
});
