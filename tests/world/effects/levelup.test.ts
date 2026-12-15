// THE LEVEL UP MOMENT'S PAINT (kit/addenda/037, rules 11, 14 and 17: "the effects painter: the rays, the sparks,
// the ring, the sweep, the pips' pulse"; the lead's addendum 044, the paint keeps time; the lead's ruling of
// Dec 6, 2026, 11:42 AM MT on the sheet of assets-src/fx-levelup/proof/, quoted clause by clause below).
// Every drawer is a pure function: a share of the schedule (src/app/hand-moment/parts.ts) and the places in
// window pixels in, a list of added lights out. It reads no clock and no setting.
import { describe, expect, it, vi } from 'vitest';
import { LEVEL_UP, LEVEL_UP_GLINT, LEVEL_UP_GOLD, LEVEL_UP_PALEST, levelUpPip, levelUpRays, levelUpRing, levelUpSparks, levelUpSweep, raysLight, ringRadius, sweepShare } from '../../../src/world/effects/levelup';
import type { Lights, PipPlace, RingPlace, WordsPlace } from '../../../src/world/effects/levelup';

// The time limit of this file's tests is a named number of its own (the lead's rule of Dec 4, 2026, 1:22 AM MT: none stands on vitest's own).
const OWN_LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: OWN_LIMIT_MS });

// A window of the test's own (no window of the game is typed): the knight in its middle, his picture's circle, the words, a pip.
const RING: RingPlace = { x: 1000, y: 600, clear: 70, short: 1000 };
const WORDS: WordsPlace = { x: 700, y: 100, w: 600, h: 120 };
const PIP: PipPlace = { x: 400, y: 800, size: 20 };
const STEPS = 200;
const shares = Array.from({ length: STEPS }, (_, i) => i / STEPS);

const most = (l: Lights | null): number => (l === null ? 0 : Math.max(0, ...l.strength));
const far = (l: Lights, at: { x: number; y: number }, i: number): number => Math.hypot(l.positions[2 * i]! - at.x, l.positions[2 * i + 1]! - at.y);
function sound(l: Lights): void {
  expect(l.positions.length).toBe(2 * l.strength.length);
  expect(l.pale.length).toBe(l.strength.length);
  expect(l.indices.length % 3).toBe(0);
  for (const v of l.positions) expect(Number.isFinite(v)).toBe(true);
  for (const s of l.strength) { expect(s).toBeGreaterThanOrEqual(0); expect(s).toBeLessThanOrEqual(1); }
  for (const p of l.pale) { expect(p).toBeGreaterThanOrEqual(0); expect(p).toBeLessThanOrEqual(1); }
  for (const i of l.indices) { expect(Number.isInteger(i)).toBe(true); expect(i).toBeGreaterThanOrEqual(0); expect(i).toBeLessThan(l.strength.length); }
}
/** The ring's rows on one spoke, from outside in: [radius, strength]. */
function spoke(l: Lights, j: number): [number, number][] {
  const rows = l.strength.length / LEVEL_UP.ring.spokes;
  return Array.from({ length: rows }, (_, i) => { const v = j * rows + i; return [far(l, RING, v), l.strength[v]!] as [number, number]; });
}
/** The strongest row of every spoke: the ring's light round the ring. */
const round = (l: Lights): number[] => Array.from({ length: LEVEL_UP.ring.spokes }, (_, j) => Math.max(...spoke(l, j).map((r) => r[1])));

describe('the ring: a wave of light out from the knight', () => {
  const run = shares.map((s) => levelUpRing(s, RING, 'on'));
  const peak = Math.max(...run.map(most));

  it('is nothing where the schedule says no ring, and every list is sound', () => {
    expect(levelUpRing(null, RING, 'on')).toBeNull();
    for (const l of run) if (l !== null) sound(l);
    expect(peak).toBeGreaterThan(0);
  });
  it('"its strength rises from nothing over its first fifth"', () => {
    expect(most(run[0]!)).toBe(0);
    const fifth = shares.filter((s) => s <= 1 / 5);
    for (let i = 1; i < fifth.length; i++) expect(most(run[i]!)).toBeGreaterThan(most(run[i - 1]!));
    // On the schedule's first step after the birth (21 steps a run at 0.35 s) it is still under a quarter of its whole.
    expect(most(levelUpRing(1 / 21, RING, 'on'))).toBeLessThan(peak / 4);
    expect(most(levelUpRing(1 / 5, RING, 'on'))).toBeGreaterThan(0.95 * peak);
  });
  it('"its first drawn step lies clear of the picture of the knight and his horse": no light inside his picture\'s circle on any step', () => {
    for (const l of run) {
      if (l === null) continue;
      for (let v = 0; v < l.strength.length; v++) if (l.strength[v]! > 0) expect(far(l, RING, v)).toBeGreaterThanOrEqual(RING.clear - 1e-6);
    }
  });
  it('runs out: its bright edge grows with the share from just outside his picture to the reach, a share of the window\'s shorter side', () => {
    for (let i = 1; i < shares.length; i++) expect(ringRadius(shares[i]!, RING)).toBeGreaterThan(ringRadius(shares[i - 1]!, RING));
    expect(ringRadius(1, RING)).toBeCloseTo(LEVEL_UP.ring.reach * RING.short, 6);
    expect(ringRadius(0, RING)).toBeGreaterThan(RING.clear);
    expect(ringRadius(0, RING)).toBeLessThan(RING.clear + (LEVEL_UP.ring.reach * RING.short) / 4);
    // The brightest row of the list lies on that radius.
    for (const s of [0.1, 0.3, 0.6]) {
      const rows = spoke(levelUpRing(s, RING, 'on')!, 5);
      const top = rows.reduce((a, r) => (r[1] > a[1] ? r : a));
      expect(top[0]).toBeCloseTo(ringRadius(s, RING), 6);
    }
  });
  it('"the outer edge the brighter, the inside falling off soft over about its own breadth"', () => {
    const l = levelUpRing(0.3, RING, 'on')!;
    for (let j = 0; j < LEVEL_UP.ring.spokes; j += 7) {
      const rows = spoke(l, j);
      const top = Math.max(...rows.map((r) => r[1]));
      if (top === 0) continue;
      const at = rows.findIndex((r) => r[1] === top);
      // Outside the brightest row: a short skirt down to nothing. Inside it: down to nothing, never rising again.
      expect(rows[0]![1]).toBe(0);
      expect(rows[rows.length - 1]![1]).toBe(0);
      for (let i = at + 1; i < rows.length; i++) expect(rows[i]![1]).toBeLessThanOrEqual(rows[i - 1]![1]);
      const skirt = rows[0]![0] - rows[at]![0];
      const fall = rows[at]![0] - rows[rows.length - 1]![0];
      expect(fall).toBeGreaterThan(3 * skirt);
      // Half its light is gone within half the fall: soft, not a hoop of one strength.
      const half = rows.find((r, i) => i > at && r[1] <= top / 2)!;
      expect(rows[at]![0] - half[0]).toBeLessThan(fall / 2);
      // And no row but the brightest stands at its strength: no band of one breadth and one strength.
      expect(rows.filter((r) => r[1] > 0.9 * top).length).toBe(1);
    }
  });
  it('"uneven round the ring": at its whole no spoke is dark, and the light round it differs by a tenth at the least', () => {
    const l = round(levelUpRing(0.3, RING, 'on')!);
    expect(Math.min(...l)).toBeGreaterThan(0);
    expect(Math.min(...l)).toBeLessThan(0.9 * Math.max(...l));
    // Soft round the ring too: from a spoke to its neighbour never more than a fifth of the strongest.
    for (let j = 0; j < l.length; j++) expect(Math.abs(l[j]! - l[(j + 1) % l.length]!)).toBeLessThan(0.2 * Math.max(...l));
  });
  it('"breaking into arcs as it thins": late in its run it stands in pieces with dark between them', () => {
    const l = round(levelUpRing(0.85, RING, 'on')!);
    let arcs = 0;
    for (let j = 0; j < l.length; j++) if (l[j]! > 0 && l[(j + l.length - 1) % l.length]! === 0) arcs += 1;
    expect(arcs).toBeGreaterThanOrEqual(3);
    expect(l.filter((s) => s === 0).length).toBeGreaterThan(l.length / 5);
    expect(l.filter((s) => s > 0).length).toBeGreaterThan(l.length / 5);
  });
  it('"under a fifth of its strength in its last third so that no drawn circle stands over the cards", and it ends at nothing', () => {
    shares.forEach((s, i) => { if (s >= 2 / 3) expect(most(run[i]!)).toBeLessThan(peak / 5); });
    expect(most(levelUpRing(1 - 1e-6, RING, 'on'))).toBeLessThan(peak / 1000);
  });
  it('Flashing reduced or off: its light comes up over two fifths of its run and stands under the moving form\'s (the lead\'s YES to "the Flashing off forms")', () => {
    for (const word of ['reduced', 'off'] as const) {
      const calm = shares.map((s) => levelUpRing(s, RING, word));
      const calmPeak = Math.max(...calm.map(most));
      expect(calmPeak).toBeLessThanOrEqual(LEVEL_UP.ring.calm * peak + 1e-9);
      expect(calmPeak).toBeGreaterThan(0);
      // IT COMES UP OVER TWO FIFTHS OF ITS RUN (row O4136; levelup.ts, LEVEL_UP.ring.calmRise and calm): until then, wherever the moving form has light, it stands under its share of it; from then on at its share, step for step
      shares.forEach((s, i) => { if (s < LEVEL_UP.ring.calmRise && most(run[i]!) > 0) expect(most(calm[i]!)).toBeLessThan(LEVEL_UP.ring.calm * most(run[i]!)); });
      shares.forEach((s, i) => { if (s >= LEVEL_UP.ring.calmRise) expect(most(calm[i]!)).toBeCloseTo(LEVEL_UP.ring.calm * most(run[i]!), 9); });
      // The most it gains in one step of the schedule (21 a run) is under half the moving form's.
      const gain = (form: 'on' | 'reduced' | 'off'): number => Math.max(...Array.from({ length: 21 }, (_, k) => most(levelUpRing((k + 1) / 21, RING, form)) - most(levelUpRing(k / 21, RING, form))));
      expect(gain(word)).toBeLessThan(gain('on') / 2);
    }
  });
  it('a window too small for his picture and the wave lays the wave no nearer than his picture', () => {
    const tight: RingPlace = { ...RING, clear: 290 };
    for (const s of [0.05, 0.3, 0.7]) {
      const l = levelUpRing(s, tight, 'on')!;
      for (let v = 0; v < l.strength.length; v++) if (l.strength[v]! > 0) expect(far(l, tight, v)).toBeGreaterThanOrEqual(tight.clear - 1e-6);
    }
  });
});

describe('the sparks: struck at the strike of the words (addendum 044: "the sparks share 0 is the strike")', () => {
  // The bound of 10:18 AM, kept by the ruling of 11:42 AM: "nothing brighter than the words LEVEL UP". MEASURED on the stills of the films
  // (assets-src/fx-levelup/film_check.py, the computer, step 18): drawn as added light, sparks that cross sum, and the picture there stood at
  // 255, 235, 125 of 255 with the corner at 0.6 (the letters' brightest pixel 181 by its brightness). So the sparks are not added: where they
  // lie the picture takes the lighter of the two and never the sum (tests/app/level-up-show.test.ts), and one spark at its strongest is no
  // brighter than the letters' gold.
  it('"nothing brighter than the words LEVEL UP": a spark at its strongest is no brighter than the letters\' gold', () => {
    const bright = (c: number): number => 0.2126 * ((c >> 16) & 255) + 0.7152 * ((c >> 8) & 255) + 0.0722 * (c & 255);
    expect(LEVEL_UP.sparks.light * bright(LEVEL_UP_PALEST)).toBeLessThanOrEqual(bright(LEVEL_UP_GOLD));
    // and the drawer lays none stronger (row O4136): over their whole life the strongest corner of the sparks, in the palest the paint goes, is no brighter than the letters' gold
    expect(Math.max(...shares.map((s) => most(at(s)))) * bright(LEVEL_UP_PALEST)).toBeLessThanOrEqual(bright(LEVEL_UP_GOLD));
    // and it is the look the lead ruled on the sheet of 11:42 AM: not dimmed under it
    expect(LEVEL_UP.sparks.light).toBeGreaterThanOrEqual(0.9);
  });
  const N = 40;
  const VERTS = 7;
  const heads = (l: Lights): [number, number][] => Array.from({ length: l.strength.length / VERTS }, (_, k) => [l.positions[2 * VERTS * k]!, l.positions[2 * VERTS * k + 1]!] as [number, number]);
  const at = (s: number, word: 'on' | 'reduced' | 'off' = 'on'): Lights | null => levelUpSparks({ share: s, most: N }, WORDS, word);

  it('are nothing where the schedule says none, and never more than the most', () => {
    expect(levelUpSparks(null, WORDS, 'on')).toBeNull();
    for (const s of shares) { const l = at(s); if (l !== null) { sound(l); expect(l.strength.length / VERTS).toBeLessThanOrEqual(N); } }
    for (const n of [0, 1, 7]) { const l = levelUpSparks({ share: 0.1, most: n }, WORDS, 'on'); expect(l === null ? 0 : l.strength.length / VERTS).toBeLessThanOrEqual(n); }
  });
  it('no part of their life is empty: on share 0 most of them burn, and the last is out by the end', () => {
    expect(heads(at(0)!).length).toBeGreaterThanOrEqual(N / 2);
    expect(heads(at(2 / 30)!).length).toBe(N);
    expect(at(1 - 1e-9) === null || most(at(1 - 1e-9)) < 0.02).toBe(true);
  });
  it('"born over the whole height of the letters at the strike, not along their foot"', () => {
    // On the strike's own step, of the sparks that burn (they have flown one step): a sixth of them at the least in the letters' upper quarter, in their lower quarter and between.
    const ys = heads(at(0)!).map((p) => p[1]);
    const mid = WORDS.y + WORDS.h / 2;
    expect(ys.filter((y) => y < mid - WORDS.h / 4).length).toBeGreaterThanOrEqual(ys.length / 6);
    expect(ys.filter((y) => y > mid + WORDS.h / 4).length).toBeGreaterThanOrEqual(ys.length / 6);
    expect(ys.filter((y) => y >= mid - WORDS.h / 4 && y <= mid + WORDS.h / 4).length).toBeGreaterThanOrEqual(ys.length / 6);
    // And along the whole width of the words.
    const xs = heads(at(0)!).map((p) => p[0]);
    expect(Math.min(...xs)).toBeLessThan(WORDS.x + WORDS.w / 4);
    expect(Math.max(...xs)).toBeGreaterThan(WORDS.x + (3 * WORDS.w) / 4);
  });
  it('"thrown sideways and falling": they leave to the sides and end lower than they began', () => {
    const mean = (v: number[]): number => v.reduce((a, b) => a + b, 0) / v.length;
    const early = heads(at(2 / 30)!), late = heads(at(0.5)!), last = heads(at(0.85)!);
    // Thrown a little up, they are no lower at half their life; the ones that burn to the end are under the letters' foot.
    expect(mean(last.map((p) => p[1]))).toBeGreaterThan(mean(early.map((p) => p[1])) + WORDS.h / 2);
    expect(mean(last.map((p) => p[1]))).toBeGreaterThan(WORDS.y + WORDS.h);
    const spread = (h: [number, number][]): number => mean(h.map((p) => Math.abs(p[0] - (WORDS.x + WORDS.w / 2))));
    expect(spread(late)).toBeGreaterThan(spread(early) + WORDS.h / 2);
  });
  // The lead's YES of Dec 6, 2026, 1:47 PM MT to my pick on the films' stills ("the sparks' fall READS CUT SHORT": thin by step 28 of the
  // moment, none seen to fall): "the sparks keep their light longer, one setting, red first". The setting is LEVEL_UP.sparks.hold.
  it('keep their light: at half its life a spark still wears three quarters of its strongest light, and it goes out to nothing', () => {
    // The spark that lives longest is the brightest late: at half of the longest life its light is the most of the picture.
    const half = LEVEL_UP.sparks.life[1] / 2;
    expect(most(at(half))).toBeGreaterThanOrEqual(0.75 * LEVEL_UP.sparks.light);
    // No pop at the end of a life: the light falls step by step to nothing (never up, a step of the schedule a thirtieth).
    let was = most(at(half));
    for (let s = half; s < 1; s += 1 / 30) { const now = most(at(s)); expect(now).toBeLessThanOrEqual(was + 1e-9); was = now; }
    expect(most(at(1 - 1e-9))).toBeLessThan(0.02);
  });
  // As first written this clause asked the late sparks to lie a quarter of the letters' height under where they were STRUCK; they are thrown
  // up first and the fall as ruled brings them back only a fifth under it by then, held light or not. What is seen of a fall is its way:
  // the spark comes down, its streak above it, lower than at the top of its throw. Restated so before the cure was committed.
  it('the fall is seen: at seven tenths of their life a quarter of them still burn at a third of their strongest or more, each coming down, lower than at the top of their throw', () => {
    const TAIL = 4; // the corner at the tail's end (levelup.ts, SPARK_ROUND: the middle, then round it; the fourth is the tail)
    const l = at(0.7)!;
    const lit = Array.from({ length: l.strength.length / VERTS }, (_, k) => k).filter((k) => l.strength[VERTS * k]! >= LEVEL_UP.sparks.light / 3);
    expect(lit.length).toBeGreaterThanOrEqual(N / 4);
    for (const k of lit) expect(l.positions[2 * (VERTS * k + TAIL) + 1]!).toBeLessThan(l.positions[2 * VERTS * k + 1]!);
    const mean = (v: number[]): number => v.reduce((a, b) => a + b, 0) / v.length;
    expect(mean(lit.map((k) => l.positions[2 * VERTS * k + 1]!))).toBeGreaterThan(mean(heads(at(0.3)!).map((p) => p[1])) + WORDS.h / 3);
  });
  it('Flashing reduced or off: struck over a fifth of their life, a rain and not a burst', () => {
    for (const word of ['reduced', 'off'] as const) {
      expect(heads(at(0, word) ?? { positions: [], strength: [], pale: [], indices: [] }).length).toBeLessThan(N / 4);
      expect(heads(at(LEVEL_UP.sparks.spreadCalm + 0.01, word)!).length).toBe(N);
    }
  });
});

describe('the rays behind the words', () => {
  const mid = { x: WORDS.x + WORDS.w / 2, y: WORDS.y + WORDS.h / 2 };
  it('are nothing where the schedule says none and where the words have no light ("never lit before the words")', () => {
    expect(levelUpRays(null, 0, 1, WORDS)).toBeNull();
    expect(levelUpRays('turning', 0.2, 0, WORDS)).toBeNull();
    expect(levelUpRays('still', null, 0, WORDS)).toBeNull();
    sound(levelUpRays('turning', 0.2, 1, WORDS)!);
  });
  it('"reach past the words by at least a quarter of the width of the words on each side and fade to nothing", at every turn', () => {
    for (let k = 0; k < 48; k++) {
      const l = levelUpRays('turning', k / 48, 1, WORDS)!;
      const xs = Array.from({ length: l.strength.length }, (_, v) => l.positions[2 * v]!);
      expect(Math.min(...xs)).toBeLessThanOrEqual(WORDS.x - WORDS.w / 4);
      expect(Math.max(...xs)).toBeGreaterThanOrEqual(WORDS.x + WORDS.w + WORDS.w / 4);
      // The farthest point of the fan is dark: every ray ends at nothing.
      const reach = Math.max(...Array.from({ length: l.strength.length }, (_, v) => far(l, mid, v)));
      for (let v = 0; v < l.strength.length; v++) if (far(l, mid, v) > 0.999 * reach) expect(l.strength[v]).toBe(0);
    }
  });
  it('"one counts rays, not a glow": each ray is lit on its middle line alone and dark at its two sides, and the rays take under a third of the round', () => {
    const l = levelUpRays('still', null, 1, WORDS)!;
    const per = l.strength.length / LEVEL_UP.rays.count;
    expect(Number.isInteger(per)).toBe(true);
    expect(per % 3).toBe(0);
    for (let v = 0; v < l.strength.length; v += 3) { expect(l.strength[v]).toBe(0); expect(l.strength[v + 2]).toBe(0); }
    expect(LEVEL_UP.rays.count * 2 * LEVEL_UP.rays.half[1]).toBeLessThan((2 * Math.PI) / 3);
    expect(LEVEL_UP.rays.count).toBeGreaterThanOrEqual(7);
  });
  // MEASURED BY EYE on the sweep's sheet of Dec 6, 2026 (assets-src/fx-levelup/proof/, every tile): the rays met in a
  // hub of thin lines behind the middle letters, the ruling's "(c) ... a smudge behind the middle letters" in a new
  // form. A ray was lit most at its root. Now it has no light at the words' middle and comes up along its first part.
  it('no hub: at the words\' middle no ray has light, and no ray is at its most nearer the middle than the root\'s share of its length', () => {
    expect(LEVEL_UP.rays.root).toBeGreaterThan(0);
    expect(LEVEL_UP.rays.root).toBeLessThan(0.5);
    for (const turn of [0, 0.13, 0.5]) {
      const l = levelUpRays('turning', turn, 1, WORDS)!;
      const per = l.strength.length / LEVEL_UP.rays.count;
      for (let r = 0; r < LEVEL_UP.rays.count; r++) {
        const line = Array.from({ length: per / 3 }, (_, st) => r * per + 3 * st + 1);   // the ray's middle line, station by station
        const reach = far(l, mid, line[line.length - 1]!);
        expect(far(l, mid, line[0]!)).toBeLessThan(1e-9);
        expect(l.strength[line[0]!]).toBe(0);
        const best = line.reduce((a, b) => (l.strength[b]! > l.strength[a]! ? b : a));
        expect(l.strength[best]).toBeGreaterThan(0);
        expect(far(l, mid, best)).toBeGreaterThanOrEqual(LEVEL_UP.rays.root * reach - 1e-9);
        // within the root nothing is brighter than at the root's end, and it only rises
        const inRoot = line.filter((v) => far(l, mid, v) <= LEVEL_UP.rays.root * reach + 1e-9);
        for (let i = 1; i < inRoot.length; i++) expect(l.strength[inRoot[i]!]).toBeGreaterThanOrEqual(l.strength[inRoot[i - 1]!]!);
      }
    }
  });
  it('turn by the share that goes round, and stand still under Reduce Motion whatever the share', () => {
    expect(levelUpRays('turning', 0.25, 1, WORDS)).not.toEqual(levelUpRays('turning', 0.26, 1, WORDS));
    const a = levelUpRays('turning', 0, 1, WORDS)!, b = levelUpRays('turning', 1, 1, WORDS)!;
    a.positions.forEach((v, i) => expect(Math.abs(v - b.positions[i]!)).toBeLessThan(1e-6));
    expect(levelUpRays('still', 0.7, 1, WORDS)).toEqual(levelUpRays('still', null, 1, WORDS));
  });
  it('take the light given: half the light, half the strength', () => {
    expect(most(levelUpRays('still', null, 0.5, WORDS))).toBeCloseTo(most(levelUpRays('still', null, 1, WORDS)) / 2, 9);
  });
  it('the light the layer gives them: the words\' own light, opening with their fall; nothing where there are no words', () => {
    expect(raysLight(null)).toBe(0);
    expect(raysLight({ light: 1, fall: 0 })).toBe(0);
    expect(raysLight({ light: 1, fall: 1 })).toBe(1);
    expect(raysLight({ light: 1, fall: 0.5 })).toBeGreaterThan(0);
    expect(raysLight({ light: 1, fall: 0.5 })).toBeLessThan(1);
    // Reduce Motion (the stage says the words fallen and their light coming up): the words' light, never more.
    expect(raysLight({ light: 0.4, fall: 1 })).toBe(0.4);
    expect(raysLight({ light: 0, fall: 1 })).toBe(0);
  });
});

describe('the newest pip\'s pulse', () => {
  it('has no halo where the schedule gives no breath (Reduce Motion: "the newest pip keeps its own state and does not pulse")', () => {
    expect(levelUpPip(null, PIP, 'on')).toBeNull();
    expect(levelUpPip(null, PIP, 'off')).toBeNull();
  });
  it('breathes once a round: low at 0 and at 1, high at a half', () => {
    sound(levelUpPip(0.3, PIP, 'on')!);
    expect(most(levelUpPip(0, PIP, 'on'))).toBeCloseTo(most(levelUpPip(1, PIP, 'on')), 9);
    expect(most(levelUpPip(0.5, PIP, 'on'))).toBeGreaterThan(2 * most(levelUpPip(0, PIP, 'on')));
    expect(most(levelUpPip(0, PIP, 'on'))).toBeGreaterThan(0);
  });
  it('Flashing reduced or off: "the pip steady half way", whatever the breath', () => {
    for (const word of ['reduced', 'off'] as const) {
      expect(levelUpPip(0.1, PIP, word)).toEqual(levelUpPip(0.6, PIP, word));
      const steady = most(levelUpPip(0.1, PIP, word));
      expect(steady).toBeCloseTo((most(levelUpPip(0, PIP, 'on')) + most(levelUpPip(0.5, PIP, 'on'))) / 2, 9);
    }
  });
  it('is a soft round light about the pip, dark at its rim', () => {
    const l = levelUpPip(0.5, PIP, 'on')!;
    const reach = Math.max(...Array.from({ length: l.strength.length }, (_, v) => far(l, PIP, v)));
    for (let v = 0; v < l.strength.length; v++) if (far(l, PIP, v) > 0.999 * reach) expect(l.strength[v]).toBe(0);
    expect(reach).toBeGreaterThan(PIP.size / 2);
  });
});

describe('the sweep of light over the letters (037 rule 11: "one sweep of light across the letters"; rule 14: Flashing reduced or off, "no sweep of light ...; a steady highlight in their place")', () => {
  const scales = [0.6, 1.08, 1];
  it('its share runs from the strike of the words to their rest', () => {
    expect(sweepShare(0.2, scales)).toBeNull();
    expect(sweepShare(0.5, scales)).toBe(0);
    expect(sweepShare(0.75, scales)).toBeCloseTo(0.5, 9);
    expect(sweepShare(1, scales)).toBeNull();
  });
  it('one band that crosses the words from their left to their right, dark at its two edges', () => {
    expect(levelUpSweep(null, 1, WORDS, 'on')).toBeNull();
    const mean = (l: Lights): number => { let s = 0, w = 0; for (let v = 0; v < l.strength.length; v++) { s += l.positions[2 * v]! * l.strength[v]!; w += l.strength[v]!; } return s / w; };
    // THE BAND'S TWO EDGES (row O4136): on its top line and on its foot line, the light of the corner farthest left and of the corner farthest right
    const ends = (l: Lights): number[] => { const ys = l.positions.filter((_, i) => i % 2 === 1); const out: number[] = []; for (const y of [Math.min(...ys), Math.max(...ys)]) { const line = l.strength.map((light, v) => [l.positions[2 * v]!, light] as [number, number]).filter((_, v) => l.positions[2 * v + 1] === y).sort((a, b) => a[0] - b[0]); out.push(line[0]![1], line[line.length - 1]![1]); } return out; };
    let last = -Infinity;
    for (const s of [0.1, 0.3, 0.5, 0.7, 0.9]) {
      const l = levelUpSweep(s, 1, WORDS, 'on')!;
      sound(l);
      expect(ends(l)).toEqual([0, 0, 0, 0]);
      expect(mean(l)).toBeGreaterThan(last);
      last = mean(l);
    }
    expect(mean(levelUpSweep(0.1, 1, WORDS, 'on')!)).toBeLessThan(WORDS.x + WORDS.w / 3);
    expect(mean(levelUpSweep(0.9, 1, WORDS, 'on')!)).toBeGreaterThan(WORDS.x + (2 * WORDS.w) / 3);
    expect(most(levelUpSweep(0, 1, WORDS, 'on'))).toBe(0);
  });
  it('Flashing reduced or off: no sweep, a steady highlight that wears the words\' light', () => {
    for (const word of ['reduced', 'off'] as const) {
      expect(levelUpSweep(0.2, 1, WORDS, word)).toEqual(levelUpSweep(0.8, 1, WORDS, word));
      expect(levelUpSweep(null, 1, WORDS, word)).toEqual(levelUpSweep(0.8, 1, WORDS, word));
      expect(levelUpSweep(null, 0, WORDS, word)).toBeNull();
      expect(most(levelUpSweep(null, 1, WORDS, word))).toBeLessThan(most(levelUpSweep(0.5, 1, WORDS, 'on')));
      // THE HIGHLIGHT IS LAID AND WEARS THE WORDS' LIGHT (row O4136; rule 14 as the head of these cases gives it: a steady highlight in the sweep's place): it has light; at half the words' light it has half
      expect(most(levelUpSweep(null, 1, WORDS, word))).toBeGreaterThan(0);
      expect(most(levelUpSweep(null, 0.5, WORDS, word))).toBeCloseTo(most(levelUpSweep(null, 1, WORDS, word)) / 2, 9);
    }
  });
});

// THE SWEEP'S OWN COLOUR. MEASURED on the stills of the dev page, Dec 6, 2026 (assets-src/fx-levelup/sweep_sheet.py, the
// first build): laid in the paint's palest gold the sweep changed a letter's FACE by next to nothing (the face is that
// gold already) and lit its dark rim instead. A sweep of light over gold letters is a glint: paler than the palest the
// rest of the paint goes, toward the pennant's bone, and it is the sweep's alone (the ring, the rays, the sparks and
// the halo keep the ruled palest, "so it stays under the words").
describe('the sweep\'s glint', () => {
  const ch = (c: number): number[] => [(c >> 16) & 255, (c >> 8) & 255, c & 255];
  it('is paler than the palest of the rest of the paint, channel by channel, and no paler than the bone it runs toward', () => {
    expect(LEVEL_UP.sweep.glint).toBeGreaterThan(LEVEL_UP.palest);
    expect(LEVEL_UP.sweep.glint).toBeLessThanOrEqual(1);
    const glint = ch(LEVEL_UP_GLINT), palest = ch(LEVEL_UP_PALEST), gold = ch(LEVEL_UP_GOLD);
    glint.forEach((v, i) => expect(v).toBeGreaterThan(palest[i]!));
    palest.forEach((v, i) => expect(v).toBeGreaterThanOrEqual(gold[i]!));
  });
});

// THE FILE STANDS ALONE. MEASURED on the dev page of Dec 6, 2026 (src/world/effects/dev/levelup.ts): a page that
// loads the Level Up paint BEFORE the world (as a screen of the app may) died with "Cannot access 'GOING_LOOK'
// before initialization": this file took the bone from ./banner, which loads the danger marks, which load in a
// ring. So the bone has a file of its own, and this file loads nothing but the data and that file.
describe('the Level Up paint loads alone', () => {
  it('imports nothing but the data and the bone\'s own file, and its bone is the Banner\'s bone', async () => {
    const { readFileSync } = await import('node:fs');
    const source = readFileSync(new URL('../../../src/world/effects/levelup.ts', import.meta.url), 'utf8');
    const from = [...source.matchAll(/^import[^;]*?from '([^']+)';/gm)].map((m) => m[1]);
    expect(from.length).toBeGreaterThan(0);
    for (const f of from) expect(['../../data/index', './bone']).toContain(f);
    const bone = await import('../../../src/world/effects/bone');
    const banner = await import('../../../src/world/effects/banner');
    expect(bone.BONE).toBe(banner.BONE);
    const boneSource = readFileSync(new URL('../../../src/world/effects/bone.ts', import.meta.url), 'utf8');
    expect([...boneSource.matchAll(/^import[^;]*?from '([^']+)';/gm)].map((m) => m[1])).toEqual(['../../data/index']);
  });
});
