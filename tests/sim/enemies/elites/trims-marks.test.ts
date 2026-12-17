// The veteran trims that change the marks of a card rather than add an act of the body's after it
// (game-plan/ENEMIES-elites.md l.24; the lines of the Changes: l.147, l.224, l.290, l.313, l.345, l.479). The
// trims that add one act are in ./trims.test.ts. One block a trim: it reads (the data names the trim on this
// card, and a veteran's card holds it), a veteran lays it with the trim's own times and it hurts where the
// line says and not beside, and below the level the data names the same ride lays the card's own marks alone.
// Every place and time below is made of the card's and the trim's own numbers, read by their keys.
import { describe, expect, it, vi } from 'vitest';
import { eliteTrimClass, eliteTrimNumber, eliteTrimOfCard } from '../../../../src/data/index';
import { addHazard, HAZARD_CLIPS, wholeOf } from '../../../../src/sim/contract/index';
import type { AnyShape, Vec } from '../../../../src/sim/contract/index';
import { cardsOfElite, eliteClass, eliteNumber, elites } from '../../../../src/sim/enemies/elites/index';
import type { Card } from '../../../../src/sim/enemies/elites/index';
import { restSite } from '../../../../src/sim/enemies/landrule';
import { shapeTouchesRider } from '../../../../src/sim/rider/geometry';
import { half, loopBound, makeEliteBed, NEVER, polar, runOut, start } from './bed';
import type { EliteBed, Seen } from './bed';

/**
 * The time limit of every test of this file that names none beside its own title, in the machine's
 * milliseconds: a named number of its own (the lead's rule 1 of Dec 4, 2026, 1:22 AM MT: none stands on
 * vitest's own; the keeper's row O3634). No test of this file rides the real loop. No number of the game.
 */
const FILE_LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

type N = (key: string) => number;
type Mark = Seen['laid'][number];

const eliteOf = (heading: string): string => heading.slice(heading.indexOf(',') + 1).trim();
const add = (a: Vec, b: Vec): Vec => ({ x: a.x + b.x, y: a.y + b.y });

interface Watch {
  bed: EliteBed;
  seen: Seen;
  /** The marks, in the order laid, that were live over the `i`-th place at some tick. */
  over(i: number): Mark[];
  /** A mark's shape as it was first seen on the ground: what its warning drew. */
  shape(l: Mark): AnyShape;
}

/**
 * A shot's warned line: where its disk's middle leaves, how far it flies, how wide the disk is (the ground the
 * disk sweeps, the manager's BUILD-28, 2d).
 */
function line(s: AnyShape): { from: Vec; len: number; wide: number } {
  if (s.kind !== 'capsule') throw new Error(`A ${s.kind} is no line`);
  return { from: { x: s.x0, y: s.y0 }, len: Math.hypot(s.x1 - s.x0, s.y1 - s.y0), wide: s.r + s.r };
}

/**
 * One run of a card: the elite at the ground's origin, the rider at `rider`. `each` runs after every tick.
 * A place is under a mark when the rider's own circle there would touch the mark's live shape. With `takes`
 * the rider's own module takes the hits of the hazards he stands in.
 */
function watch(heading: string, veteran: boolean, rider: Vec, places: Vec[], each?: (bed: EliteBed) => void, takes = false): Watch {
  const bed = makeEliteBed(eliteOf(heading), takes, veteran);
  const hurt = bed.data.number('rider_hurt_radius_L');
  bed.rider(rider.x, rider.y);
  const touched = new Map<number, boolean[]>();
  const first = new Map<number, AnyShape>();
  const seen = runOut(bed, start(bed, heading), () => {
    for (const h of bed.hazards()) {
      // What the warning drew, the hole filled (wholeOf: the reach alone is kept here).
      if (!first.has(h.id)) first.set(h.id, { ...wholeOf(h.shape) });
      if (h.phase !== 'live') continue;
      const row = touched.get(h.id) ?? places.map(() => false);
      places.forEach((p, i) => { if (shapeTouchesRider(h.shape, p, p, hurt)) row[i] = true; });
      touched.set(h.id, row);
    }
    each?.(bed);
  });
  return { bed, seen, over: (i) => seen.laid.filter((l) => touched.get(l.id)?.[i] === true), shape: (l) => first.get(l.id)! };
}

/** The data names the trim on this card; a veteran's hand holds it there and a plain hand does not. */
function reads(heading: string): { plain: Card; card: Card; ticks: (s: number) => number } {
  const elite = eliteOf(heading);
  const named = eliteTrimOfCard(heading);
  expect(named, 'the data names a trim on this card').not.toBeNull();
  const bed = makeEliteBed(elite, false, true);
  const plains = cardsOfElite((s) => bed.ctx.ticks(s), bed.data.stepHz, elite);
  const at = plains.findIndex((k) => k.heading === heading);
  // The same headings at the same places: the module reads a card's heading by its place.
  expect(bed.cards.map((k) => k.heading)).toEqual(plains.map((k) => k.heading));
  expect(plains[at]!.trim).toBeNull();
  expect(bed.cards[at]!.trim).toBe(named!.trim);
  // The other card of the elite bears no trim (l.24: "never a second behaviour on the elite's other move card").
  for (const other of bed.cards) if (other !== bed.cards[at]) expect(other.trim).toBeNull();
  // The card's own times stand.
  expect(bed.cards[at]!.recovery).toBe(plains[at]!.recovery);
  expect(bed.cards[at]!.cooldown).toBe(plains[at]!.cooldown);
  return { plain: plains[at]!, card: bed.cards[at]!, ticks: (s) => bed.ctx.ticks(s) };
}

// "after R1, if rider stays in 4.80 L and safe route passes, she spreads her wand tips further apart (determinate
// twin origins 0.95 L left and 0.95 L right of her torso perpendicular to her facing ...) and locks both fresh
// straight Bolt lines through the rider's ground centre at Wave 2 onset (fresh 0.82 s tell, 4 Wind-up keys, 4
// Strike keys, Hit once, no second Hex-Cross Root Glyph), then plays her 0.56 s Recovery" (l.147).
describe('Double-X Volley: the veteran trim of Crossed Hex-Wands, Elder Briar Witch (ENEMIES-elites.md l.147)', () => {
  const h = 'Crossed Hex-Wands, Elder Briar Witch';
  const n: N = (key) => eliteNumber(h, key);
  const t: N = (key) => eliteTrimNumber(eliteOf(h), key);
  const d = half(n('rangeFrom_L') + Math.min(n('range_L'), t('trimWithin_L')));
  // He rides a quarter turn round her while the first volley flies: the second X is locked anew, on him there.
  const first: Vec = { x: d, y: 0 };
  const second: Vec = { x: 0, y: d };
  const out: Vec = { x: 0, y: t('trimWithin_L') + d };
  // The crossing; the twin origins, left and right of her torso across her new facing; behind her.
  const places = (): Vec[] => [second, { x: t('trimOriginSide_L'), y: 0 }, { x: -t('trimOriginSide_L'), y: 0 }, { x: 0, y: -d }];
  const moveTo = (to: Vec) => (bed: EliteBed): void => { if (bed.bag().st === 'strike' && bed.bag().act === 0) bed.rider(to.x, to.y); };

  it('it reads: one more act of two shots, the trim\'s tell and recovery, the card\'s own release and flight', () => {
    const { plain, card, ticks } = reads(h);
    expect(card.acts.length).toBe(plain.acts.length + 1);
    const act = card.acts[card.acts.length - 1]!;
    expect(act.tell).toBe(ticks(t('trimTell_s')));
    expect(act.strike).toBe(ticks(n('strike_s')));
    expect(act.recovery).toBe(ticks(t('trimRecovery_s')));
    expect(act.marks.length).toBe(plain.acts[0]!.marks.length);
    for (const m of act.marks) {
      expect(m.form).toBe('shot');
      expect(m.cls).toBe(eliteTrimClass(eliteOf(h)));
      expect(m.live).toBe(ticks(n('travel_s')));
    }
  });

  it('a veteran plays it: two fresh bolts from the wider origins cross on the rider where he is now, one hit between them, then the trim\'s recovery', () => {
    const { bed, seen, over, shape } = watch(h, true, first, places(), moveTo(second));
    const ticks = (s: number): number => bed.ctx.ticks(s);
    // "No second Hex-Cross Root Glyph" (l.147): the first cast's one, and none of the trim's.
    expect(seen.laid.map((l) => l.form)).toEqual(['shot', 'shot', 'patch', 'shot', 'shot']);
    const bolts = seen.laid.filter((l) => l.form === 'shot');
    const own = bolts.slice(0, 2);
    const trim = bolts.slice(2);
    const release = own[0]!.liveAt + ticks(n('strike_s'));
    for (const l of trim) {
      expect(l.cls).toBe(eliteTrimClass(eliteOf(h)));
      expect(l.at, 'asked as the release pose ends').toBe(release);
      expect(l.liveAt - l.at, 'the trim\'s tell').toBe(ticks(t('trimTell_s')));
      expect(l.endAt - l.liveAt, 'the card\'s own flight').toBe(ticks(n('travel_s')));
    }
    // One hit between the two, and not the first volley's.
    expect(trim[0]!.group).toBe(trim[1]!.group);
    expect(trim[0]!.group).toBeGreaterThan(0);
    expect(trim[0]!.group).not.toBe(own[0]!.group);
    // Both cross on him; each leaves its own origin; none goes behind her.
    expect(over(0).filter((l) => trim.includes(l)).length).toBe(2);
    expect(over(1).filter((l) => trim.includes(l)).length).toBe(1);
    expect(over(2).filter((l) => trim.includes(l)).length).toBe(1);
    expect(over(1).filter((l) => trim.includes(l))[0]).not.toBe(over(2).filter((l) => trim.includes(l))[0]);
    expect(over(3).length).toBe(0);
    // The first X leaves the card's own origins across her first facing; the second the trim's wider ones across her new one.
    const ys = own.map((l) => line(shape(l)).from).sort((a, b) => a.y - b.y);
    expect(ys[0]!.y).toBeCloseTo(-n('side_L'));
    expect(ys[1]!.y).toBeCloseTo(n('side_L'));
    for (const o of ys) expect(o.x).toBeCloseTo(0);
    const xs = trim.map((l) => line(shape(l)).from).sort((a, b) => a.x - b.x);
    expect(xs[0]!.x).toBeCloseTo(-t('trimOriginSide_L'));
    expect(xs[1]!.x).toBeCloseTo(t('trimOriginSide_L'));
    for (const o of xs) expect(o.y).toBeCloseTo(0);
    expect(t('trimOriginSide_L')).toBeGreaterThan(n('side_L'));
    expect(seen.end - (trim[0]!.liveAt + ticks(n('strike_s'))), 'the trim\'s recovery').toBe(ticks(t('trimRecovery_s')));
    expect(bed.places.took.length).toBe(1);
    expect(bed.places.gave.length).toBe(1);
  });

  it('a veteran does not play it when the rider is gone past the line\'s reach: the card\'s own recovery', () => {
    const { bed, seen } = watch(h, true, first, places(), moveTo(out));
    expect(seen.laid.filter((l) => l.form === 'shot').length).toBe(2);
    expect(seen.end - (seen.laid[0]!.liveAt + bed.ctx.ticks(n('strike_s')))).toBe(bed.ctx.ticks(n('recovery_s')));
  });

  it('below the level the data names, the same ride lays the card\'s own two bolts and no more', () => {
    const { bed, seen } = watch(h, false, first, places(), moveTo(second));
    expect(bed.state.meta.level.level).toBeLessThan(bed.data.number('elite_veteran_from_level'));
    expect(seen.laid.filter((l) => l.form === 'shot').length).toBe(2);
    expect(seen.end - (seen.laid[0]!.liveAt + bed.ctx.ticks(n('strike_s')))).toBe(bed.ctx.ticks(n('recovery_s')));
  });
});

// "locks a third staggered 1.35 L Landing ring at W1 onset 2.80 L along the same bearing with a 1.55 s tell ...
// and a dedicated third 0.14 s Strike impact beat S3b at 1.55 s (extending total Strike phase by 0.30 s, with
// Recovery starting only after Ring 3 clears)" (l.224).
describe('Three-Ring Snare: the veteran trim of Mire Grasp, Coven Mire-Witch (ENEMIES-elites.md l.224)', () => {
  const h = 'Mire Grasp, Coven Mire-Witch';
  const n: N = (key) => eliteNumber(h, key);
  const t: N = (key) => eliteTrimNumber(eliteOf(h), key);
  const rider: Vec = { x: half(n('rangeFrom_L') + n('range_L')), y: 0 };
  // The rider of the bed looks along +x and stands: the rings lie along that bearing from him.
  const centre = (): Vec => ({ x: rider.x + t('trimAlong_L'), y: 0 });
  const places = (): Vec[] => [
    // The third ring's centre, and half its radius farther along the bearing, past the second ring's reach.
    centre(), add(centre(), { x: half(t('trimRing_L')), y: 0 }),
    // Past the third ring along the bearing, and the sideways way out of it.
    add(centre(), { x: t('trimRing_L') + t('trimRing_L'), y: 0 }), add(centre(), { x: 0, y: t('trimRing_L') + t('trimRing_L') }),
  ];

  it('it reads: a third ring in the same act, and the strike as much longer as the data says', () => {
    const { plain, card, ticks } = reads(h);
    expect(card.acts.length).toBe(plain.acts.length);
    expect(card.acts[0]!.marks.length).toBe(plain.acts[0]!.marks.length + 1);
    expect(card.acts[0]!.tell).toBe(plain.acts[0]!.tell);
    expect(card.acts[0]!.strike - plain.acts[0]!.strike).toBe(ticks(t('trimStrikeLonger_s')));
    const third = card.acts[0]!.marks[card.acts[0]!.marks.length - 1]!;
    expect(third.form).toBe('disk');
    expect(third.tell).toBe(ticks(t('trimTell_s')));
    expect(third.live).toBe(ticks(t('trimStrike_s')));
    // The line names no class for the third ring and the data's is null: the card's own.
    expect(eliteTrimClass(eliteOf(h))).toBeNull();
    expect(third.cls).toBe(plain.acts[0]!.marks[0]!.cls);
  });

  it('a veteran lays three rings at once: the third beats at its own tell, hurts round its own centre, and the recovery begins as it clears', () => {
    const { bed, seen, over, shape } = watch(h, true, rider, places());
    const ticks = (s: number): number => bed.ctx.ticks(s);
    expect(seen.laid.map((l) => l.form)).toEqual(['disk', 'disk', 'disk']);
    const third = seen.laid[2]!;
    // Locked at W1 onset with the other two.
    expect(seen.laid.map((l) => l.at)).toEqual([third.at, third.at, third.at]);
    expect(third.liveAt - third.at).toBe(ticks(t('trimTell_s')));
    expect(third.endAt - third.liveAt).toBe(ticks(t('trimStrike_s')));
    expect(third.cls).toBe(seen.laid[0]!.cls);
    expect(third.liveAt).toBeGreaterThan(seen.laid[1]!.liveAt);
    expect(over(0)).toContain(third);
    expect(over(1)).toEqual([third]);
    expect(shape(third)).toEqual({ kind: 'circle', x: centre().x, y: centre().y, r: t('trimRing_L') });
    expect(over(2).length).toBe(0);
    expect(over(3).length).toBe(0);
    expect(seen.end - third.endAt, 'the recovery starts only after Ring 3 clears').toBe(ticks(n('recovery_s')));
  });

  it('below the level the data names, two rings, and the recovery begins as the second clears', () => {
    const { bed, seen, over } = watch(h, false, rider, places());
    expect(seen.laid.map((l) => l.form)).toEqual(['disk', 'disk']);
    expect(seen.end - seen.laid[1]!.endAt).toBe(bed.ctx.ticks(n('recovery_s')));
    // The place a ring's half past the third ring's centre is under neither of the two.
    expect(over(2).length).toBe(0);
  });
});

// "upgrades a legal Stage 2 stop into a Four-Way Solar Cross (adds 1.80 L forward and backward rays (0.20 L
// disks, as the side pair) alongside the two 2.20 L side rays, 0.76 s cross tell, ... Hit once for the cross,
// leaving all four diagonal corners wide open)" (l.290).
describe('Four-Way Solar Cross: the veteran trim of Sunburst Split-Orb, Sun-Priestess (ENEMIES-elites.md l.290)', () => {
  const h = 'Sunburst Split-Orb, Sun-Priestess';
  const n: N = (key) => eliteNumber(h, key);
  const t: N = (key) => eliteTrimNumber(eliteOf(h), key);
  const rider: Vec = { x: n('range_L'), y: 0 };
  const stop = (): Vec => ({ x: n('travel_L'), y: 0 });
  const places = (): Vec[] => [
    // Forward, backward, and the side pair, each half its ray's length from the stop.
    add(stop(), { x: half(t('trimRay_L')), y: 0 }), add(stop(), { x: -half(t('trimRay_L')), y: 0 }),
    add(stop(), { x: 0, y: half(n('split_L')) }), add(stop(), { x: 0, y: -half(n('split_L')) }),
    // The four diagonal corners.
    add(stop(), { x: half(t('trimRay_L')), y: half(t('trimRay_L')) }), add(stop(), { x: -half(t('trimRay_L')), y: half(t('trimRay_L')) }),
    // Far past the forward ray's length.
    add(stop(), { x: t('trimRay_L') + n('split_L'), y: 0 }),
  ];

  it('it reads: two more rays in the same act, of the trim\'s class and tell', () => {
    const { plain, card, ticks } = reads(h);
    expect(card.acts.length).toBe(plain.acts.length);
    expect(card.acts[0]!.marks.length).toBe(plain.acts[0]!.marks.length + 2);
    const rays = card.acts[0]!.marks.slice(1);
    for (const m of rays) {
      expect(m.form).toBe('shot');
      expect(m.cls).toBe(eliteTrimClass(eliteOf(h)));
      expect(m.tell).toBe(ticks(t('trimTell_s')));
      expect(m.from).toBe('strike');
    }
    // The orb itself is the card's own.
    expect(card.acts[0]!.marks[0]!.cls).toBe(plain.acts[0]!.marks[0]!.cls);
    expect(card.acts[0]!.marks[0]!.tell).toBe(plain.acts[0]!.marks[0]!.tell);
  });

  it('a veteran\'s orb splits four ways where it stops: forward, backward and the side pair, one hit for the cross, the diagonals open', () => {
    const { bed, seen, over, shape } = watch(h, true, rider, places());
    const ticks = (s: number): number => bed.ctx.ticks(s);
    expect(seen.laid.map((l) => l.form)).toEqual(['shot', 'shot', 'shot', 'shot', 'shot']);
    const cross = seen.laid.slice(1);
    for (const l of cross) {
      expect(l.cls).toBe(eliteTrimClass(eliteOf(h)));
      expect(l.at, 'laid as the orb stops').toBe(seen.laid[0]!.endAt);
      expect(l.liveAt - l.at, 'the cross tell').toBe(ticks(t('trimTell_s')));
      expect(l.endAt - l.liveAt).toBe(ticks(n('split_s')));
      expect(l.group).toBe(cross[0]!.group);
    }
    expect(cross[0]!.group).toBeGreaterThan(0);
    expect(cross[0]!.group).not.toBe(seen.laid[0]!.group);
    // Each of the four places is under one ray of the cross, and each under another.
    const by = [0, 1, 2, 3].map((i) => over(i).filter((l) => cross.includes(l)));
    expect(by.map((r) => r.length)).toEqual([1, 1, 1, 1]);
    expect(new Set(by.map((r) => r[0]!.id)).size).toBe(by.length);
    // Every ray leaves the stop; the forward and backward rays are the trim's length and disk, the side pair the card's.
    for (const r of by) {
      expect(line(shape(r[0]!)).from.x).toBeCloseTo(stop().x);
      expect(line(shape(r[0]!)).from.y).toBeCloseTo(stop().y);
    }
    for (const r of by.slice(0, 2)) {
      expect(line(shape(r[0]!)).len).toBeCloseTo(t('trimRay_L'));
      expect(line(shape(r[0]!)).wide).toBeCloseTo(t('trimDisk_L'));
    }
    for (const r of by.slice(2)) {
      expect(line(shape(r[0]!)).len).toBeCloseTo(n('split_L'));
      expect(line(shape(r[0]!)).wide).toBeCloseTo(n('splitShot_L'));
    }
    expect(over(4).filter((l) => cross.includes(l)).length).toBe(0);
    expect(over(5).filter((l) => cross.includes(l)).length).toBe(0);
    expect(over(6).length).toBe(0);
  });

  it('below the level the data names, the pair alone: nothing flies forward of the stop', () => {
    const { seen, over } = watch(h, false, rider, places());
    expect(seen.laid.map((l) => l.form)).toEqual(['shot', 'shot', 'shot']);
    expect(over(0).length).toBe(0);
    expect(over(1).filter((l) => l !== seen.laid[0]).length).toBe(0);
    expect(over(2).length).toBe(1);
    expect(over(3).length).toBe(1);
  });
});

// "widens Jarl Frost-Splinters to five elite-only rays (centre, 35 degrees left/right and 70 degrees left/right,
// 0.78 s tell, 3 / 1 / 3 effect keys, Graze once for the group ...)" (l.313).
describe('Jarl Frost-Splinters: the veteran trim of Glacial Cleave, Frost Giant Jarl (ENEMIES-elites.md l.313)', () => {
  const h = 'Glacial Cleave, Frost Giant Jarl';
  const n: N = (key) => eliteNumber(h, key);
  const t: N = (key) => eliteTrimNumber(eliteOf(h), key);
  const rider: Vec = { x: half(n('range_L')), y: 0 };
  const spot = (): Vec => ({ x: n('ahead_L'), y: 0 });
  const degs = (): number[] => [0, t('trimSpread_deg'), -t('trimSpread_deg'), t('trimSpreadFar_deg'), -t('trimSpreadFar_deg')];
  const places = (): Vec[] => [
    ...degs().map((deg) => add(spot(), polar(half(n('splinter_L')), deg))),
    // Between a near ray and a far one, at the rays' far end, where the gap is widest.
    add(spot(), polar(n('splinter_L'), half(t('trimSpread_deg') + t('trimSpreadFar_deg')))),
  ];
  const splinters = (seen: Seen): Mark[] => seen.laid.filter((l) => l.form === 'shot');

  it('it reads: as many splinters as the data counts, of the trim\'s class and tell', () => {
    const { plain, card, ticks } = reads(h);
    const rays = card.acts[0]!.marks.filter((m) => m.form === 'shot');
    expect(rays.length).toBe(t('trimRays'));
    expect(rays.length).toBeGreaterThan(plain.acts[0]!.marks.filter((m) => m.form === 'shot').length);
    for (const m of rays) {
      expect(m.cls).toBe(eliteTrimClass(eliteOf(h)));
      expect(m.tell).toBe(ticks(t('trimTell_s')));
    }
    // The shockwave is the card's own.
    expect(card.acts[0]!.marks.filter((m) => m.form !== 'shot').map((m) => [m.form, m.cls, m.tell, m.live])).toEqual(plain.acts[0]!.marks.filter((m) => m.form !== 'shot').map((m) => [m.form, m.cls, m.tell, m.live]));
  });

  it('a veteran\'s splinters: the centre and two to each side at the trim\'s angles, one hit for the group, the gaps open', () => {
    const { bed, seen, over } = watch(h, true, rider, places());
    const ticks = (s: number): number => bed.ctx.ticks(s);
    const rays = splinters(seen);
    expect(rays.length).toBe(t('trimRays'));
    for (const l of rays) {
      expect(l.cls).toBe(eliteTrimClass(eliteOf(h)));
      expect(l.at).toBe(rays[0]!.at);
      expect(l.liveAt - l.at).toBe(ticks(t('trimTell_s')));
      expect(l.group).toBe(rays[0]!.group);
    }
    expect(rays[0]!.group).toBeGreaterThan(0);
    const by = degs().map((_, i) => over(i).filter((l) => rays.includes(l)));
    expect(by.map((r) => r.length)).toEqual(degs().map(() => 1));
    expect(new Set(by.map((r) => r[0]!.id)).size).toBe(t('trimRays'));
    expect(over(degs().length).filter((l) => rays.includes(l)).length).toBe(0);
  });

  it('below the level the data names, three splinters on the card\'s own tell: nothing on the far bearings', () => {
    const { bed, seen, over } = watch(h, false, rider, places());
    const rays = splinters(seen);
    expect(rays.length).toBeLessThan(t('trimRays'));
    // "From his buried axe blade facing forward and 35 degrees left and right" (l.309): the card's own bearings, by its key.
    const own = [0, n('splinter_deg'), -n('splinter_deg')];
    expect(rays.length).toBe(own.length);
    for (const l of rays) expect(l.liveAt - l.at).toBe(bed.ctx.ticks(n('splinterTell_s')));
    expect(over(3).filter((l) => rays.includes(l)).length).toBe(0);
    expect(over(4).filter((l) => rays.includes(l)).length).toBe(0);
  });
});

// "Wave 1 locks and fires the 3 alternating rays (-90, 0 and +90 degrees) on a 1.00 s tell (Hit once); 0.20 s
// after Wave 1 release ..., Wave 2 starts its fresh 0.90 s tell (4 Wind-up keys) on the 2 exact complementary
// gap rays (-45 and +45 degrees) ..., releasing 1.10 s post-Wave-1-release (4 Strike keys, Hit once ...)" (l.345).
describe('Staggered Twin-Wave: the veteran trim of Crystal Hail Fan, Blizzard Caller (ENEMIES-elites.md l.345)', () => {
  const h = 'Crystal Hail Fan, Blizzard Caller';
  const n: N = (key) => eliteNumber(h, key);
  const t: N = (key) => eliteTrimNumber(eliteOf(h), key);
  const rider: Vec = { x: half(n('rangeFrom_L') + n('range_L')), y: 0 };
  const turned: Vec = { x: 0, y: half(n('rangeFrom_L') + n('range_L')) };
  const one = (): number[] => [0, t('trimWave1Step_deg'), -t('trimWave1Step_deg')];
  const two = (): number[] => [t('trimWave2Step_deg'), -t('trimWave2Step_deg')];
  const places = (): Vec[] => [...one(), ...two()].map((deg) => polar(half(n('travel_L')), deg));
  // He rides a quarter turn round her once the first wave is away: the second keeps the first's aim.
  const ride = (bed: EliteBed): void => { if (bed.bag().st !== 'tell' || bed.bag().act > 0) bed.rider(turned.x, turned.y); };

  it('it reads: the card\'s own rays in two acts, by the data\'s counts and tells', () => {
    const { plain, card, ticks } = reads(h);
    expect(plain.acts.length).toBe(1);
    expect(card.acts.map((a) => a.marks.length)).toEqual([t('trimWave1Rays'), t('trimWave2Rays')]);
    expect(t('trimWave1Rays') + t('trimWave2Rays')).toBe(plain.acts[0]!.marks.length);
    expect(card.acts.map((a) => a.tell)).toEqual([ticks(t('trimWave1Tell_s')), ticks(t('trimWave2Tell_s'))]);
    expect(card.acts.map((a) => a.strike)).toEqual([plain.acts[0]!.strike, plain.acts[0]!.strike]);
    for (const m of card.acts.flatMap((a) => a.marks)) expect(m.cls).toBe(eliteTrimClass(eliteOf(h)));
  });

  it('a veteran fires the alternating rays, then the gap rays on the same aim at the data\'s times, a hit a wave', () => {
    const { bed, seen, over } = watch(h, true, rider, places(), ride);
    const ticks = (s: number): number => bed.ctx.ticks(s);
    expect(seen.laid.length).toBe(t('trimWave1Rays') + t('trimWave2Rays'));
    const w1 = seen.laid.slice(0, t('trimWave1Rays'));
    const w2 = seen.laid.slice(t('trimWave1Rays'));
    const release = w1[0]!.liveAt;
    for (const l of w1) {
      expect(l.liveAt - l.at).toBe(ticks(t('trimWave1Tell_s')));
      expect(l.group).toBe(w1[0]!.group);
    }
    for (const l of w2) {
      expect(l.at - release, 'the second wave\'s tell begins').toBe(ticks(t('trimWave2After_s')));
      expect(l.liveAt - l.at).toBe(ticks(t('trimWave2Tell_s')));
      expect(l.liveAt - release, 'the second wave\'s release').toBe(ticks(t('trimWave2Release_s')));
      expect(l.endAt - l.liveAt).toBe(ticks(n('travel_s')));
      expect(l.group).toBe(w2[0]!.group);
    }
    expect(w1[0]!.group).toBeGreaterThan(0);
    expect(w2[0]!.group).toBeGreaterThan(0);
    expect(w2[0]!.group).not.toBe(w1[0]!.group);
    // The first wave's three bearings are under the first wave alone, each under its own ray; the gaps under the second.
    one().forEach((_, i) => {
      expect(over(i).length).toBe(1);
      expect(w1).toContain(over(i)[0]);
    });
    two().forEach((_, j) => {
      const i = one().length + j;
      expect(over(i).length).toBe(1);
      expect(w2).toContain(over(i)[0]);
    });
    expect(new Set(places().map((_, i) => over(i)[0]!.id)).size).toBe(places().length);
    expect(seen.end - (w2[0]!.liveAt + ticks(n('strike_s')))).toBe(ticks(n('recovery_s')));
    expect(bed.places.took.length).toBe(1);
    expect(bed.places.gave.length).toBe(1);
  });

  it('below the level the data names, the whole fan at once on the card\'s own tell', () => {
    const { bed, seen, over } = watch(h, false, rider, places(), ride);
    expect(seen.laid.length).toBe(t('trimWave1Rays') + t('trimWave2Rays'));
    for (const l of seen.laid) {
      expect(l.at).toBe(seen.laid[0]!.at);
      expect(l.liveAt - l.at).toBe(bed.ctx.ticks(n('tell_s')));
      expect(l.group).toBe(seen.laid[0]!.group);
    }
    places().forEach((_, i) => expect(over(i).length).toBe(1));
  });
});

// "0.20 s after S1, locks a separately warned hollow outer crimson ring from 1.40 L to 2.10 L radius with a
// 0.85 s tell, 3 effect Wind-up keys ..., 1 impact key (0.14 s active Graze pulse clipped at walls, safe inside
// 1.40 L or outside 2.10 L ...), and 3 fade keys" (l.479).
describe('Closing Rim Echo: the veteran trim of Fairy Ring Snare, Armillary Countess (ENEMIES-elites.md l.479)', () => {
  const h = 'Fairy Ring Snare, Armillary Countess';
  const n: N = (key) => eliteNumber(h, key);
  const t: N = (key) => eliteTrimNumber(eliteOf(h), key);
  const rider: Vec = { x: half(n('rangeFrom_L') + n('range_L')), y: 0 };
  const centre = (): Vec => ({ x: n('ahead_L'), y: 0 });
  const places = (): Vec[] => [
    centre(),
    // In the band, to one side of the disk and behind it.
    add(centre(), { x: 0, y: half(t('trimInner_L') + t('trimOuter_L')) }), add(centre(), { x: -half(t('trimInner_L') + t('trimOuter_L')), y: 0 }),
    // Outside the band.
    add(centre(), { x: 0, y: t('trimOuter_L') + t('trimOuter_L') }),
  ];
  const harms = (seen: Seen): Mark[] => seen.laid.filter((l) => l.harm);

  it('it reads: one more mark in the same act, a ring laid after the pulse with the trim\'s own times and class', () => {
    const { plain, card, ticks } = reads(h);
    expect(card.acts.length).toBe(plain.acts.length);
    expect(card.acts[0]!.marks.length).toBe(plain.acts[0]!.marks.length + 1);
    expect([card.acts[0]!.tell, card.acts[0]!.strike]).toEqual([plain.acts[0]!.tell, plain.acts[0]!.strike]);
    const echo = card.acts[0]!.marks[card.acts[0]!.marks.length - 1]!;
    expect(echo.form).toBe('donut');
    expect(echo.cls).toBe(eliteTrimClass(eliteOf(h)));
    expect(echo.from).toBe('strike');
    expect(echo.lay).toBe(ticks(t('trimAfter_s')));
    expect(echo.tell).toBe(ticks(t('trimTell_s')));
    expect(echo.live).toBe(ticks(t('trimStrike_s')));
  });

  it('a veteran\'s ring pulses, then a hollow ring round it is warned and pulses: the band hurts, inside and outside are safe, and she recovers meanwhile', () => {
    const { bed, seen, over, shape } = watch(h, true, rider, places());
    const ticks = (s: number): number => bed.ctx.ticks(s);
    expect(harms(seen).map((l) => l.form)).toEqual(['disk', 'donut']);
    const [disk, echo] = harms(seen) as [Mark, Mark];
    expect(echo.cls).toBe(eliteTrimClass(eliteOf(h)));
    expect(echo.at - disk.liveAt, 'after the pulse').toBe(ticks(t('trimAfter_s')));
    expect(echo.liveAt - echo.at).toBe(ticks(t('trimTell_s')));
    expect(echo.endAt - echo.liveAt).toBe(ticks(t('trimStrike_s')));
    expect(over(0)).toEqual([disk]);
    expect(shape(echo)).toEqual({ kind: 'ring', x: centre().x, y: centre().y, rInner: t('trimInner_L'), rOuter: t('trimOuter_L') });
    expect(over(1)).toContain(echo);
    expect(over(2)).toContain(echo);
    expect(over(3).length).toBe(0);
    // Her own strike and recovery are the card's: the echo's keys are the effect's.
    expect(seen.end - (disk.liveAt + ticks(n('strike_s')))).toBe(ticks(n('recovery_s')));
    // The children are the card's batch, once.
    expect(bed.children.length).toBe(n('batch'));
    // "on Countess's existing warning place": one place, held until the echo has pulsed.
    expect(bed.places.took.length).toBe(1);
    expect(bed.places.gave.length).toBe(1);
    expect(bed.places.gave[0]!).toBeGreaterThanOrEqual(echo.liveAt);
  });

  it('below the level the data names, the disk alone', () => {
    const { seen, over } = watch(h, false, rider, places());
    expect(harms(seen).map((l) => l.form)).toEqual(['disk']);
    expect(over(1).length).toBe(0);
    expect(over(2).length).toBe(0);
  });
});

// "Level 6 veteran trim adds Cinder Burst (... an explicit elite-only Orb-3 detonation ... using Warlock's
// existing elite `WarningBudget` place): wherever Orb 3 terminates on visible floor (wall or 5.20 L max range
// ...), it locks a separately warned 1.00 L radius radial-spoke crimson Landing ring (0.80 s tell, 3 Wind-up /
// 1 impact / 3 fade effect keys, Graze once over 0.14 s, zero fire pool)" (l.411).
describe('Cinder Burst: the veteran trim of Tri-Orb Barrage, Brimstone Warlock (ENEMIES-elites.md l.411)', () => {
  const h = 'Tri-Orb Barrage, Brimstone Warlock';
  const n: N = (key) => eliteNumber(h, key);
  const t: N = (key) => eliteTrimNumber(eliteOf(h), key);
  const d = half(n('rangeFrom_L') + n('range_L'));
  const rider: Vec = { x: d, y: 0 };
  // Off every orb's line, and off the ring where the third orb ends.
  const aside: Vec = { x: 0, y: d };
  const shots = (seen: Seen): Mark[] => seen.laid.filter((l) => l.form === 'shot');
  const rings = (seen: Seen): Mark[] => seen.laid.filter((l) => l.form === 'disk');
  /** He stands on the third orb's lock and steps off its line while it is warned: the orb flies its length. */
  const stepsOff = (bed: EliteBed): void => { if (bed.bag().act === 2) bed.rider(aside.x, aside.y); };
  /** Where a shot's middle is `far` L along its warned line. */
  const at = (s: AnyShape, far: number): Vec => {
    if (s.kind !== 'capsule') throw new Error(`A ${s.kind} is no line`);
    const { from, len } = line(s);
    return { x: from.x + (s.x1 - s.x0) / len * far, y: from.y + (s.y1 - s.y0) / len * far };
  };
  const places = (): Vec[] => [
    // Where the third orb ends at its length; inside the ring's rim; clear of the rim.
    { x: n('travel_L'), y: 0 },
    { x: n('travel_L'), y: half(t('trimRadius_L')) },
    { x: n('travel_L'), y: t('trimRadius_L') + t('trimRadius_L') },
  ];

  it('it reads: the third orb bears one more mark, a ring that follows the orb to its end with the trim\'s own times and class', () => {
    const { plain, card, ticks } = reads(h);
    expect(card.acts.length).toBe(plain.acts.length);
    expect(card.acts.map((a) => a.marks.length)).toEqual(plain.acts.map((a, i) => a.marks.length + (i === plain.acts.length - 1 ? 1 : 0)));
    expect(card.acts.map((a) => [a.tell, a.strike])).toEqual(plain.acts.map((a) => [a.tell, a.strike]));
    const [orb, burst] = card.acts[card.acts.length - 1]!.marks as [Card['acts'][number]['marks'][number], Card['acts'][number]['marks'][number]];
    expect(orb.form).toBe('shot');
    expect(burst.form).toBe('disk');
    expect(burst.ends).toBe(orb.group);
    expect(orb.group).toBeGreaterThan(0);
    expect(burst.cls).toBe(eliteTrimClass(eliteOf(h)));
    expect(burst.from).toBe('strike');
    expect(burst.lay).toBe(ticks(n('travel_s')));
    expect(burst.tell).toBe(ticks(t('trimTell_s')));
    expect(burst.live).toBe(ticks(t('trimStrike_s')));
  });

  it('a veteran\'s third orb flies its length, and a ring is warned where its middle ended and pulses once: inside hurts, clear of the rim is safe', () => {
    const { bed, seen, over, shape } = watch(h, true, rider, places(), stepsOff);
    const ticks = (s: number): number => bed.ctx.ticks(s);
    expect(shots(seen).length).toBe(reads(h).card.acts.length);
    expect(rings(seen).length).toBe(1);
    const third = shots(seen)[shots(seen).length - 1]!;
    const burst = rings(seen)[0]!;
    expect(line(shape(third)).len).toBeCloseTo(n('travel_L'));
    expect(burst.cls).toBe(eliteTrimClass(eliteOf(h)));
    expect(burst.harm).toBe(true);
    expect(burst.at, 'laid as the orb ends').toBe(third.liveAt + ticks(n('travel_s')));
    expect(burst.liveAt - burst.at).toBe(ticks(t('trimTell_s')));
    expect(burst.endAt - burst.liveAt).toBe(ticks(t('trimStrike_s')));
    const end = at(shape(third), n('travel_L'));
    const ring = shape(burst);
    expect(ring.kind).toBe('circle');
    if (ring.kind !== 'circle') return;
    expect(ring.x).toBeCloseTo(end.x);
    expect(ring.y).toBeCloseTo(end.y);
    expect(ring.r).toBe(t('trimRadius_L'));
    expect(over(0)).toContain(burst);
    expect(over(1)).toContain(burst);
    expect(over(2)).not.toContain(burst);
    // "using Warlock's existing elite `WarningBudget` place": one place, held until the ring has pulsed.
    expect(bed.places.took.length).toBe(1);
    expect(bed.places.gave.length).toBe(1);
    expect(bed.places.gave[0]!).toBeGreaterThanOrEqual(burst.liveAt);
    // His Recovery is the card's, counted from the third orb's launch (l.408): the ring's keys are the effect's.
    expect(seen.end - third.liveAt).toBe(ticks(n('recovery_s')));
  });

  it('a wall on the third orb\'s line: the ring is warned where the orb\'s disk met the wall, on the tick the orb ended', () => {
    // A wall as wide as the orb on the middle of the line the third orb will fly.
    const mid: Vec = { x: half(n('travel_L')), y: 0 };
    // The tick a shot ended: the one tick the list shows it spent (the bed drops it behind this hand).
    const ended = new Map<number, number>();
    const { bed, seen, shape } = watch(h, true, rider, [], (b) => {
      stepsOff(b);
      for (const x of b.hazards()) if (x.phase === 'spent') ended.set(x.id, b.state.clock.tick);
      if (b.bag().act === 2 && (b.state.field.solids ?? []).length === 0) b.state.field.solids = [{ id: 0, class: 'wall', shape: { kind: 'circle', x: mid.x, y: mid.y, r: half(n('shot_L')) } }];
    });
    const third = shots(seen)[shots(seen).length - 1]!;
    const burst = rings(seen)[0]!;
    expect(rings(seen).length).toBe(1);
    // The orb's middle stops a disk short of the wall's middle: its own half and the wall's.
    const far = half(n('travel_L')) - n('shot_L');
    const end = at(shape(third), far);
    const ring = shape(burst);
    if (ring.kind !== 'circle') throw new Error('the burst is a round');
    expect(ring.x).toBeCloseTo(end.x);
    expect(ring.y).toBeCloseTo(end.y);
    expect(ring.r).toBe(t('trimRadius_L'));
    expect(burst.at, 'before the orb\'s own time is out').toBeLessThan(third.liveAt + bed.ctx.ticks(n('travel_s')));
    expect(burst.at).toBeGreaterThan(third.liveAt);
    expect(burst.at, 'on the tick the orb ended').toBe(ended.get(third.id));
    expect(burst.liveAt - burst.at).toBe(bed.ctx.ticks(t('trimTell_s')));
  });

  it('a third orb that lands on the rider bursts nothing, and the place is given back', () => {
    const { bed, seen } = watch(h, true, rider, [], undefined, true);
    expect(shots(seen).length).toBe(reads(h).card.acts.length);
    const third = shots(seen)[shots(seen).length - 1]!;
    expect(bed.hits.some((hit) => hit.tick >= third.liveAt), 'the third orb lands').toBe(true);
    expect(rings(seen).length).toBe(0);
    expect(bed.places.took.length).toBe(1);
    expect(bed.places.gave.length).toBe(1);
  });

  it('below the level the data names, three orbs and no ring', () => {
    const { seen, over } = watch(h, false, rider, places(), stepsOff);
    expect(shots(seen).length).toBe(reads(h).plain.acts.length);
    expect(rings(seen).length).toBe(0);
    // Inside where the ring would lie and off the orb's line: nothing hurts there.
    expect(over(1).length).toBe(0);
  });
});

// "Level 6 veteran trim adds Flank Bile Spill (LR54): after S1, attempts up to `min(2, TrollBilePoolCap -
// live_troll_pools, legal_sites)` elite-only Troll Bile Pools (1.00 L diameter double-rimmed crimson acid-crest
// Landing ring ..., 0.74 s tell, 3 Wind-up / 1 active / 3 fade effect keys, live 2.50 s, Graze once) on
// opposite flanks of the 2.00 L ring edge (90 degrees left and right of rider bearing), obeying
// `LandRule.SiteRest` 1.50 s, no overlap and `EscapeGap` 2.1 L (omitting any pool cleanly if cap or site checks
// fail ...)" (l.192).
describe('Flank Bile Spill: the veteran trim of Belly Belch, Bile-Belly Troll (ENEMIES-elites.md l.192)', () => {
  const h = 'Belly Belch, Bile-Belly Troll';
  const stampede = 'Acid Stampede, Bile-Belly Troll';
  const n: N = (key) => eliteNumber(h, key);
  const t: N = (key) => eliteTrimNumber(eliteOf(h), key);
  const cap: N = (key) => eliteNumber(stampede, key);
  // He stands off the Troll along the ground's y: the flanks of that bearing lie along its x.
  const rider: Vec = { x: 0, y: half(n('near_L')) };
  const flanks = (): Vec[] => [{ x: t('trimRing_L'), y: 0 }, { x: -t('trimRing_L'), y: 0 }];
  const places = (): Vec[] => [...flanks(), { x: t('trimRing_L') + t('poolDiameter_L') + t('poolDiameter_L'), y: 0 }];
  const pools = (seen: Seen): Mark[] => seen.laid.filter((l) => l.form === 'pool');
  const centres = (w: Watch, of: Mark[]): Vec[] => of.map((l) => { const c = w.shape(l); if (c.kind !== 'circle') throw new Error('a pool is a circle'); return { x: c.x, y: c.y }; });
  const near = (got: Vec[], want: Vec[]): void => {
    expect(got.length).toBe(want.length);
    got.forEach((p, i) => { expect(p.x).toBeCloseTo(want[i]!.x); expect(p.y).toBeCloseTo(want[i]!.y); });
  };
  /** A Troll's pool that lies elsewhere, as his Stampede leaves one: of his cap's name, far from the flanks. */
  const elsewhere = (bed: EliteBed): void => {
    addHazard(bed.state, {
      ownerId: NEVER, owner: 'enemies', attack: stampede.slice(0, stampede.indexOf(',')), class: eliteClass(stampede, 1)!, phase: 'live',
      shape: { kind: 'circle', x: NEVER, y: NEVER, r: half(t('poolDiameter_L')) }, liveAt: 0, endAt: NEVER, once: false, own: { stays: true, pool: stampede.slice(0, stampede.indexOf(',')) },
    });
  };

  /** Play the Belch once on a bed: where its pools were laid, in their order. */
  const spots = (bed: EliteBed): Vec[] => {
    const at = new Map<number, Vec>();
    bed.rider(rider.x, rider.y);
    runOut(bed, start(bed, h), () => {
      for (const hz of bed.hazards()) {
        const c = hz.shape;
        if (hz.own['form'] === 'pool' && c.kind === 'circle' && !at.has(hz.id)) at.set(hz.id, { x: c.x, y: c.y });
      }
    });
    return [...at.values()];
  };

  it('it reads: the card spills pools of the trim\'s own size, times and class, no more than the trim\'s count, under the Troll\'s own cap', () => {
    const { plain, card, ticks } = reads(h);
    expect(plain.spill).toBeNull();
    const spill = card.spill!;
    expect(spill).not.toBeNull();
    expect(spill.most).toBe(t('trimPools'));
    expect(spill.pool.cls).toBe(eliteTrimClass(eliteOf(h)));
    expect(spill.pool.r).toBe(half(t('poolDiameter_L')));
    expect(spill.pool.tell).toBe(ticks(t('poolTell_s')));
    expect(spill.pool.live).toBe(ticks(t('poolLive_s')));
    expect(spill.pool.rest).toBe(ticks(t('poolSiteRest_s')));
    expect([spill.pool.cap, spill.pool.capLater, spill.pool.laterFrom]).toEqual([cap('poolCap'), cap('poolCapLater'), cap('poolCapLaterFromLevel')]);
    expect(card.acts.map((a) => a.marks.length)).toEqual(plain.acts.map((a) => a.marks.length));
  });

  it('a veteran\'s belch spills a pool on each flank of the rider\'s bearing, on the ring\'s edge, as the strike begins: warned, then live, and safe beside', () => {
    const w = watch(h, true, rider, places());
    const ticks = (s: number): number => w.bed.ctx.ticks(s);
    const disk = w.seen.laid.find((l) => l.form === 'disk')!;
    const spilt = pools(w.seen);
    expect(spilt.length).toBe(Math.min(t('trimPools'), cap('poolCapLater')));
    near(centres(w, spilt), flanks().slice(0, spilt.length));
    for (const pool of spilt) {
      const c = w.shape(pool);
      if (c.kind !== 'circle') throw new Error('a pool is a circle');
      expect(c.r).toBe(half(t('poolDiameter_L')));
      expect(pool.cls).toBe(eliteTrimClass(eliteOf(h)));
      expect(pool.harm).toBe(true);
      expect(pool.at, 'on the strike\'s first tick').toBe(disk.liveAt);
      expect(pool.liveAt - pool.at).toBe(ticks(t('poolTell_s')));
      expect(pool.endAt - pool.liveAt).toBe(ticks(t('poolLive_s')));
    }
    spilt.forEach((pool, i) => expect(w.over(i)).toContain(pool));
    expect(w.over(places().length - 1).length).toBe(0);
    // One place, held while the pools are warned and given back when they lie (l.174).
    expect(w.bed.places.took.length).toBe(1);
    expect(w.bed.places.gave.length).toBe(1);
    expect(w.bed.places.gave[0]!).toBe(spilt[0]!.liveAt);
    // His strike and recovery are the card's.
    expect(w.seen.end - (disk.liveAt + ticks(n('strike_s')))).toBe(ticks(n('recovery_s')));
  });

  it('the flanks are those of the bearing to the rider as the strike begins, not as the tell began', () => {
    // He rides a quarter turn round the Troll while the ring is warned.
    const moved: Vec = { x: rider.y, y: 0 };
    const w = watch(h, true, rider, [], (bed) => { if (bed.bag().st === 'tell') bed.rider(moved.x, moved.y); });
    near(centres(w, pools(w.seen)), [{ x: 0, y: -t('trimRing_L') }, { x: 0, y: t('trimRing_L') }].slice(0, pools(w.seen).length));
    expect(pools(w.seen).length).toBeGreaterThan(0);
  });

  it('a Troll\'s pool that lies elsewhere counts under the one cap: the spill is one fewer, the left flank first', () => {
    const bed = makeEliteBed(eliteOf(h), false, true);
    elsewhere(bed);
    const spilt = spots(bed);
    expect(spilt.length).toBe(Math.min(t('trimPools'), cap('poolCapLater') - 1));
    near(spilt, flanks().slice(0, spilt.length));
  });

  it('a flank that is not free holds none, and the other flank holds its pool', () => {
    const bed = makeEliteBed(eliteOf(h), false, true);
    const field = bed.ctx.modules.field as { freePlace?: (s: unknown, c: unknown, p: Vec, r: number) => Vec };
    const was = field.freePlace;
    const [left, right] = flanks() as [Vec, Vec];
    field.freePlace = (_s, _c, p) => (Math.hypot(p.x - left.x, p.y - left.y) < half(t('poolDiameter_L')) ? { x: p.x, y: p.y + t('poolDiameter_L') } : p);
    try {
      near(spots(bed), [right]);
    } finally {
      if (was) field.freePlace = was;
      else delete field.freePlace;
    }
  });

  // "Obeying `LandRule.SiteRest` 1.50 s, no overlap ... (omitting any pool cleanly if cap or site checks fail"
  // (l.192); ENEMIES-behaviours.md l.523: "any intersection of shapes counts as the same site". The rest is
  // the module's own mark of a land rule's site (../landrule.ts, restSite).
  it('a rule\'s site at rest that meets a flank\'s footprint beside its centre holds no pool there, and the other flank holds its pool; the rest over, each flank holds its own', () => {
    const r = half(t('poolDiameter_L'));
    const [left, right] = flanks() as [Vec, Vec];
    const rule = makeEliteBed('Alpha Dire Wolf').cards.find((c) => c.patch?.rule)!.patch!.of;
    // A site of the pool's own size beside the left flank, away from the Troll's ring across the bearing's
    // flank line: its centre outside the pool's ring, the two footprints meeting; clear of the other flank.
    const site: AnyShape = { kind: 'circle', x: left.x, y: left.y - (r + half(r)), r };
    const off = (p: Vec): number => Math.hypot(p.x - site.x, p.y - site.y);
    expect(off(left)).toBeGreaterThan(r);
    expect(off(left)).toBeLessThan(r + r);
    expect(off(right)).toBeGreaterThan(r + r);
    const spilt = (over: boolean): Vec[] => {
      const bed = makeEliteBed(eliteOf(h), false, true);
      const tick = bed.state.clock.tick;
      const span = bed.ctx.ticks(n('tell_s')) + bed.ctx.ticks(n('strike_s')) + bed.ctx.ticks(t('poolTell_s')) + bed.ctx.ticks(t('poolLive_s'));
      const mark = restSite(bed.state, bed.ctx, { id: NEVER }, rule, undefined, site, tick + span, NEVER);
      expect(mark.own['rest']).toBe(true);
      if (over) { mark.liveAt = tick; mark.endAt = tick; }
      return spots(bed);
    };
    near(spilt(false), [right]);
    const all = flanks().slice(0, Math.min(t('trimPools'), cap('poolCapLater')));
    expect(all.length).toBeGreaterThan(1);
    near(spilt(true), all);
  });

  it('below the level the data names, the ring alone', () => {
    const w = watch(h, false, rider, places());
    expect(pools(w.seen).length).toBe(0);
    expect(w.seen.laid.filter((l) => l.harm).map((l) => l.form)).toEqual(['disk']);
  });
});

// "Level 6 veteran trim adds Ashen Finality on death (... an explicit elite-only death detonation ...): an
// actual lethal hit on a visible Level 6 Dread Champion warns a 1.10 L radius double-rimmed crimson Landing
// ring (0.90 s tell ...; 3 effect Wind-up keys as magma core swells, 1 impact key pulsing Hit once over 0.14 s
// clipped at walls, and 3 ash-fade keys over 0.40 s with zero fire pool; skipped cleanly on arena clear,
// withdrawal or blocked exit, leaving ordinary death art harmless)" (l.390).
describe('Ashen Finality: the veteran trim of X-Cleave Finish, Dread Champion (ENEMIES-elites.md l.390)', () => {
  const h = 'X-Cleave Finish, Dread Champion';
  const t: N = (key) => eliteTrimNumber(eliteOf(h), key);
  /** A Dread Champion who stands off the ground's origin, the rider a ring's width away. */
  const bedOf = (veteran: boolean): EliteBed => {
    const bed = makeEliteBed(eliteOf(h), false, veteran);
    bed.e.pos = { x: t('finalityRadius_L'), y: t('finalityRadius_L') + t('finalityRadius_L') };
    bed.rider(NEVER, NEVER);
    return bed;
  };
  /** The module's kill (src/sim/enemies/index.ts): the hand's `died`, then its `leave`, and the body is gone. */
  const kill = (bed: EliteBed): void => {
    elites.died!(bed.state, bed.ctx, bed.e, bed.host, null);
    elites.leave(bed.state, bed.ctx, bed.e);
  };

  it('it reads: the card bears a ring of the trim\'s own radius, times and class for the death', () => {
    const { plain, card, ticks } = reads(h);
    expect(plain.death).toBeNull();
    expect(card.death).toEqual({ cls: eliteTrimClass(eliteOf(h)), r: t('finalityRadius_L'), tell: ticks(t('finalityTell_s')), live: ticks(t('finalityStrike_s')), clip: HAZARD_CLIPS[0] });
    expect(card.acts.map((a) => a.marks.length)).toEqual(plain.acts.map((a) => a.marks.length));
  });

  it('a veteran who is killed leaves a ring where he fell: warned for its tell, one pulse, and it outlives his leaving', () => {
    const bed = bedOf(true);
    const fell = { ...bed.e.pos };
    const at = bed.state.clock.tick;
    kill(bed);
    expect(bed.hazards().length).toBe(1);
    const ring = bed.hazards()[0]!;
    expect(ring.shape).toEqual({ kind: 'circle', x: fell.x, y: fell.y, r: t('finalityRadius_L') });
    expect(ring.class).toBe(eliteTrimClass(eliteOf(h)));
    expect(ring.raw).toBe(bed.host.raw(ring.class));
    expect(ring.once).toBe(true);
    expect(ring.phase).toBe('tell');
    expect(ring.tellAt).toBe(at);
    expect(ring.liveAt - at).toBe(bed.ctx.ticks(t('finalityTell_s')));
    expect(ring.endAt - ring.liveAt).toBe(bed.ctx.ticks(t('finalityStrike_s')));
    expect(ring.own['stays']).toBe(true);
    expect(ring.card).toBe(h);
    // Inside the ring is touched while it is live and at no other tick; beside it never.
    const inside = { x: fell.x + half(t('finalityRadius_L')), y: fell.y };
    const beside = { x: fell.x + t('finalityRadius_L') + t('finalityRadius_L'), y: fell.y };
    bed.e.gone = true;
    const lit: number[] = [];
    let off = false;
    const turn = loopBound(bed, 'the ring spent');
    while (bed.state.hazards.includes(ring) && ring.phase !== 'spent') {
      turn();
      const hurt = bed.data.number('rider_hurt_radius_L');
      if (ring.phase === 'live' && shapeTouchesRider(ring.shape, inside, inside, hurt)) lit.push(bed.state.clock.tick);
      if (ring.phase === 'live' && shapeTouchesRider(ring.shape, beside, beside, hurt)) off = true;
      bed.state.clock.tick += 1;
      if (ring.phase === 'tell' && bed.state.clock.tick >= ring.liveAt) ring.phase = 'live';
      if (bed.state.clock.tick >= ring.endAt) ring.phase = 'spent';
    }
    expect(lit[0]).toBe(ring.liveAt);
    expect(lit.length).toBe(bed.ctx.ticks(t('finalityStrike_s')));
    expect(off).toBe(false);
  });

  it('a veteran who leaves without a kill (a withdrawal) leaves none; nor does a plain Dread Champion who is killed', () => {
    const gone = bedOf(true);
    elites.leave(gone.state, gone.ctx, gone.e);
    expect(gone.hazards().length).toBe(0);
    const plain = bedOf(false);
    kill(plain);
    expect(plain.hazards().length).toBe(0);
  });
});
