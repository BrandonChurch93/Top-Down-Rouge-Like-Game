// THE HART'S PALE ARROW AT THE INSIDE END OF BRAMBLE CUTOFF (kit/REQUESTS.md R45; src/world/effects/cutoff.ts).
// The card, game-plan/boss-cards/LA2-blackwood-weald.md l.167: "husks unwrap on the last beat. The inside end shows
// a pale arrow and a dry snap." The scene's half (the scene builder's 784f7eb9, src/scenes/level/cutoff-arrow.ts):
// "a burst of the look `cutoff_arrow`; id the fight's; x and y the inside end's middle; x2 and y2 the gap's middle;
// size the radius of the wall's disc ..., so that a painter can begin the arrow at the disc's rim; t the share of
// its life spent, from nought on the tick of the snap and below one on the wall's last tick."
// The neutral cue, game-plan/GAME-PLAN-settings.md l.120: "a neutral graphite `#30343C` outer and off-white
// `#DEDFDD` inner": the wall never hurts (the card, l.168), so its arrow is a cue of that pair and of no danger mark.
//
// Every part the painter asks of the sink is read back here. The numbers of the things are the test's own, none of
// the game; what the game reads by name is read here by the same name and never typed.
//
// NOT HELD HERE, OWED: where the arrow lies among the other things of a picture (the scene's list: "over every
// body"), and that it is listed from the snap to the wall's last tick (tests/scenes/level/cutoff-arrow.test.ts, his).
import { describe, expect, it } from 'vitest';
import type { WorldSink } from '../../../src/contracts/world';
import { PACK, installEffects } from '../../../src/world/effects/index';
import { ARROW, CUTOFF_ARROW_KIND, CUTOFF_ARROW_LOOK, arrowAt, cutoffArrow } from '../../../src/world/effects/cutoff';
import type { CutoffArrowItem } from '../../../src/world/effects/cutoff';
import { REDUCE_MOTION } from '../../../src/world/effects/rings';
import { NEUTRAL, paintNumbers } from '../../../src/world/marks/numbers';
import { widths } from '../../../src/world/marks/paint';

type Part = { shape: string; x: number; y: number; sx: number; sy: number; rot: number; colour: number; alpha: number };

function sinkOf(more: Record<string, unknown> = {}): { sink: WorldSink; parts: Part[]; pics: number } {
  const parts: Part[] = [];
  const got = { sink: null as unknown as WorldSink, parts, pics: 0 };
  got.sink = {
    now: 0,
    add: (shape: string, x: number, y: number, sx: number, sy: number, rot: number, colour: number, alpha: number) => { parts.push({ shape, x, y, sx, sy, rot, colour, alpha }); },
    picture: () => { got.pics++; },
    ...more,
  } as unknown as WorldSink;
  return got;
}

/** The test's own things, in L: a disc's radius, an inside end, a gap far enough for the whole arrow. */
const R = 0.6;
const END = { x: 3, y: -2 };
const WAYS = [0, 0.7, Math.PI / 2, 2.4, Math.PI, -2.1, -Math.PI / 2, -0.3] as const;
const FAR = R * (1 + ARROW.off + ARROW.long + ARROW.nudge) + 2;
const SHARES = [0, 0.01, 0.02, 0.05, 0.2, 0.37, 0.5, 0.61, 0.8, 0.93, 0.97, 0.999] as const;
const SLACK = 1e-9;

const item = (o: Partial<CutoffArrowItem> = {}): CutoffArrowItem => ({ x: END.x, y: END.y, x2: END.x + FAR, y2: END.y, size: R, t: 0.5, flags: 0, ...o });
const toward = (way: number, far = FAR, o: Partial<CutoffArrowItem> = {}): CutoffArrowItem => item({ x2: END.x + Math.cos(way) * far, y2: END.y + Math.sin(way) * far, ...o });
const laid = (it: CutoffArrowItem, more: Record<string, unknown> = {}): Part[] => { const s = sinkOf(more); cutoffArrow()(it, s.sink); expect(s.pics).toBe(0); return s.parts; };
/** How far along the way from the end to the gap a part begins and ends, and how far off that line its middle lies. */
function along(p: Part, it: CutoffArrowItem): { from: number; to: number; off: number } {
  const d = Math.hypot(it.x2 - it.x, it.y2 - it.y), ux = (it.x2 - it.x) / d, uy = (it.y2 - it.y) / d;
  const mid = (p.x - it.x) * ux + (p.y - it.y) * uy;
  return { from: mid - p.sx / 2, to: mid + p.sx / 2, off: Math.abs(-(p.x - it.x) * uy + (p.y - it.y) * ux) };
}

describe('the pale arrow in the game: the line of index.ts', () => {
  it('installEffects names one line for the look cutoff_arrow on the kind burst, in every form, for the shared pack, and the shot\'s line is still the last (RED before the build: no line named the look)', () => {
    const lines: string[] = [];
    const n = installEffects({ paint: (pack, kind, look, form) => { lines.push([pack, kind, look, form].join('|')); }, frameInfo: () => undefined, ANY: '*' });
    expect(n).toBe(lines.length);
    expect(CUTOFF_ARROW_KIND).toBe('burst');
    expect(CUTOFF_ARROW_LOOK).toBe('cutoff_arrow');
    expect(lines.filter((l) => l.includes(`|${CUTOFF_ARROW_LOOK}|`))).toEqual([`${PACK}|${CUTOFF_ARROW_KIND}|${CUTOFF_ARROW_LOOK}|*`]);
    expect(lines.at(-1)).toBe(`${PACK}|shot|*|*`);
  });
});

describe('the pale arrow', () => {
  it('begins outside the disc\'s rim and points at the gap: every part lies on the line from the end to the gap, none of it inside the disc, the head last and turned to the gap', () => {
    for (const way of WAYS) for (const t of SHARES) {
      const it0 = toward(way, FAR, { t });
      const parts = laid(it0);
      if (t === 0) { expect(parts.length, `way ${way} share 0: the first tick shows it begun`).toBeGreaterThan(0); }
      expect(parts.length, `way ${way} share ${t}`).toBeGreaterThan(0);
      for (const p of parts) {
        const a = along(p, it0);
        expect(a.off, `way ${way} share ${t}: ${p.shape} on the line`).toBeLessThan(1e-6);
        expect(a.from, `way ${way} share ${t}: ${p.shape} outside the rim`).toBeGreaterThanOrEqual(R - SLACK);
        expect(Math.cos(p.rot - way), `way ${way} share ${t}: ${p.shape} turned to the gap`).toBeGreaterThan(1 - 1e-9);
      }
      const head = parts.filter((p) => p.shape === 'tri');
      expect(head.length, `way ${way} share ${t}: a head, its dark line and its pale`).toBe(2);
      const tip = Math.max(...parts.map((p) => along(p, it0).to));
      expect(Math.max(...head.map((p) => along(p, it0).to)), `way ${way} share ${t}: the head is the tip`).toBeCloseTo(tip, 9);
    }
  });

  it('never reaches past the gap\'s middle, however near the gap lies, and of a gap on the rim or inside the disc nothing is laid', () => {
    for (const way of WAYS) for (const far of [R * 1.3, R * 1.6, R * 2, R * 2.5, R * 3.4, FAR]) for (const t of SHARES) {
      const it0 = toward(way, far, { t });
      for (const p of laid(it0)) {
        const a = along(p, it0);
        expect(a.to, `way ${way} gap ${far} share ${t}: ${p.shape}`).toBeLessThanOrEqual(far + SLACK);
        expect(a.from, `way ${way} gap ${far} share ${t}: ${p.shape} outside the rim`).toBeGreaterThanOrEqual(R - SLACK);
      }
    }
    expect(ARROW.least).toBeGreaterThan(0);
    for (const far of [0, R * 0.5, R, R * (1 + ARROW.off)]) expect(laid(toward(0.7, far)).length, `a gap ${far} from the end`).toBe(0);
  });

  it('is whole where the gap lies far enough: as long as `long` of the disc\'s radius, its head `headLong` by `headWide`, its shaft `shaft` broad', () => {
    const it0 = toward(0.7, FAR, { t: 0.5, flags: REDUCE_MOTION });
    const at = arrowAt(it0)!;
    expect(at.long).toBeCloseTo(R * ARROW.long, 9);
    expect(at.from).toBeCloseTo(R * (1 + ARROW.off), 9);
    const parts = laid(it0);
    const pale = parts.filter((p) => p.colour === NEUTRAL.inner);
    const head = pale.find((p) => p.shape === 'tri')!, shaft = pale.find((p) => p.shape === 'box')!;
    expect(head.sx).toBeCloseTo(R * ARROW.headLong, 9);
    expect(head.sy).toBeCloseTo(R * ARROW.headWide, 9);
    expect(shaft.sy).toBeCloseTo(R * ARROW.shaft, 9);
    expect(head.sy, 'the head broader than the shaft').toBeGreaterThan(shaft.sy);
    expect(along(head, it0).to - along(shaft, it0).from, 'the whole arrow').toBeCloseTo(R * ARROW.long, 9);
    // the shaft meets the head: no gap between the two, and the shaft never shows past the head's tip
    expect(along(shaft, it0).to).toBeGreaterThanOrEqual(along(head, it0).from - SLACK);
    expect(along(shaft, it0).to).toBeLessThan(along(head, it0).to);
  });

  it('is the neutral cue\'s two colours by their names and nothing else: boxes and triangles of the code, no picture of a pack; the graphite first, under the off-white, and broader by the cue\'s own dark line on every side', () => {
    for (const more of [{}, { pointL: 0.02, pixelL: 0.01 }, { pointL: 0.05, pixelL: 0.02, highlightAttacks: true }, { pointL: 0.09, pixelL: 0.03 }]) {
      const it0 = toward(-2.1, FAR, { t: 0.5, flags: REDUCE_MOTION });
      const parts = laid(it0, more);
      const s = more as { pointL?: number; pixelL?: number; highlightAttacks?: boolean };
      const dark = widths(paintNumbers(s.highlightAttacks, undefined), s.pointL, false, s.pixelL).dark;
      expect(dark).toBeGreaterThan(0);
      expect(parts.map((p) => p.shape).sort()).toEqual(['box', 'box', 'tri', 'tri']);
      expect(new Set(parts.map((p) => p.colour))).toEqual(new Set([NEUTRAL.outer, NEUTRAL.inner]));
      const firstPale = parts.findIndex((p) => p.colour === NEUTRAL.inner);
      expect(parts.slice(0, firstPale).every((p) => p.colour === NEUTRAL.outer)).toBe(true);
      expect(parts.slice(firstPale).every((p) => p.colour === NEUTRAL.inner)).toBe(true);
      for (const shape of ['box', 'tri']) {
        const under = parts.find((p) => p.shape === shape && p.colour === NEUTRAL.outer)!, over = parts.find((p) => p.shape === shape && p.colour === NEUTRAL.inner)!;
        expect(under.sy, `${shape}: broader`).toBeGreaterThanOrEqual(over.sy + 2 * dark - SLACK);
        expect(along(under, it0).from, `${shape}: begins before`).toBeLessThanOrEqual(along(over, it0).from - dark + SLACK);
        expect(along(under, it0).to, `${shape}: ends after`).toBeGreaterThanOrEqual(along(over, it0).to + (shape === 'tri' ? dark : 0) - SLACK);
      }
      // the dark line holds its floor in points of the screen: on a far view (a large point) it is broader in L
      const least = widths(paintNumbers(false, undefined), undefined, false, undefined).dark;
      expect(dark).toBeGreaterThanOrEqual(least);
      if (s.pointL) { const n0 = paintNumbers(false, undefined); expect(dark).toBeCloseTo(Math.max(n0.darkL, n0.darkPt * s.pointL), 12); }
      if (s.pointL === 0.09) expect(dark, 'the far view of this row is past the floor').toBeGreaterThan(least);
    }
  });

  it('lives from the snap to the wall\'s last tick: nothing before 0, at 1 or after it, nor of a disc of no size; whole in strength from `inBy` to `fadeFrom`, fading to its end', () => {
    for (const t of [-0.2, -1e-9, 1, 1.3, Number.NaN]) expect(laid(toward(0.7, FAR, { t })).length, `share ${t}`).toBe(0);
    for (const size of [0, -1, Number.NaN]) expect(laid(toward(0.7, FAR, { size })).length, `size ${size}`).toBe(0);
    const strength = (t: number, flags = 0): number => Math.max(...laid(toward(0.7, FAR, { t, flags })).map((p) => p.alpha));
    for (const flags of [0, REDUCE_MOTION]) {
      for (const t of [ARROW.inBy, 0.2, 0.5, ARROW.fadeFrom]) expect(strength(t, flags), `share ${t}`).toBeCloseTo(1, 9);
      let was = 1;
      for (const t of [0.92, 0.95, 0.98, 0.999].filter((v) => v > ARROW.fadeFrom)) { const a = strength(t, flags); expect(a, `share ${t}`).toBeLessThan(was); expect(a).toBeGreaterThan(0); was = a; }
      for (const p of laid(toward(0.7, FAR, { t: 0.97, flags }))) expect(p.alpha, 'every part fades as one').toBeCloseTo(was > 0 ? strength(0.97, flags) : 0, 9);
    }
  });

  it('grows out of the rim over its first `inBy` and nudges toward the gap `beats` times in its life, never by more than `nudge` of the radius; under Reduce Motion it neither grows nor moves', () => {
    const tipOf = (t: number, flags = 0): number => { const it0 = toward(0.7, FAR, { t, flags }); return Math.max(...laid(it0).map((p) => along(p, it0).to)); };
    const footOf = (t: number, flags = 0): number => { const it0 = toward(0.7, FAR, { t, flags }); return Math.min(...laid(it0).map((p) => along(p, it0).from)); };
    const paleLong = (t: number, flags = 0): number => { const it0 = toward(0.7, FAR, { t, flags }); const pale = laid(it0).filter((p) => p.colour === NEUTRAL.inner); return Math.max(...pale.map((p) => along(p, it0).to)) - Math.min(...pale.map((p) => along(p, it0).from)); };
    // grown: the tip runs out from the rim
    let was = 0;
    for (const t of [0, ARROW.inBy * 0.25, ARROW.inBy * 0.5, ARROW.inBy * 0.75]) { const tip = tipOf(t); expect(tip, `share ${t}`).toBeGreaterThan(was); was = tip; }
    expect(paleLong(ARROW.inBy * 0.75)).toBeLessThan(R * ARROW.long);
    expect(paleLong(ARROW.inBy)).toBeCloseTo(R * ARROW.long, 9);
    // the nudge: the arrow's foot (its dark line's) is at its rest at every whole beat and farthest out half a beat on
    expect(ARROW.beats).toBeGreaterThanOrEqual(1);
    expect(Number.isInteger(ARROW.beats)).toBe(true);
    const rest = R * (1 + ARROW.off);
    for (let b = 1; b < ARROW.beats; b++) {
      expect(footOf(b / ARROW.beats), `beat ${b}`).toBeCloseTo(rest, 9);
      expect(footOf((b + 0.5) / ARROW.beats), `beat ${b} and a half`).toBeCloseTo(rest + R * ARROW.nudge, 9);
    }
    for (let i = 0; i <= 400; i++) { const f = footOf(ARROW.inBy + (i / 400) * (0.999 - ARROW.inBy)); expect(f).toBeGreaterThanOrEqual(rest - SLACK); expect(f).toBeLessThanOrEqual(rest + R * ARROW.nudge + SLACK); }
    // Reduce Motion: one place and one length at every share
    for (const t of SHARES) { expect(footOf(t, REDUCE_MOTION), `still, share ${t}`).toBeCloseTo(rest, 9); expect(tipOf(t, REDUCE_MOTION), `still, share ${t}`).toBeCloseTo(tipOf(0.5, REDUCE_MOTION), 9); expect(paleLong(t, REDUCE_MOTION), `still, share ${t}`).toBeCloseTo(R * ARROW.long, 9); }
  });

  it('reads no clock and no random number: one item asked twice is one picture, on sinks of two ticks; and it scales with the disc', () => {
    for (const t of SHARES) {
      const it0 = toward(2.4, FAR, { t });
      const a = sinkOf({ now: 7 }), b = sinkOf({ now: 90210 });
      cutoffArrow()(it0, a.sink); cutoffArrow()(it0, b.sink);
      expect(a.parts).toEqual(b.parts);
      expect(laid(it0)).toEqual(a.parts);
    }
    const one = laid(item({ x: 0, y: 0, x2: FAR, y2: 0, size: R, t: 0.5, flags: REDUCE_MOTION }), { pointL: 0, pixelL: 0 });
    const two = laid(item({ x: 0, y: 0, x2: FAR * 2, y2: 0, size: R * 2, t: 0.5, flags: REDUCE_MOTION }), { pointL: 0, pixelL: 0 });
    const pale = (ps: Part[]): Part[] => ps.filter((p) => p.colour === NEUTRAL.inner);
    expect(pale(one).length).toBe(2);
    pale(one).forEach((p, i) => { const q = pale(two)[i]!; expect(q.shape).toBe(p.shape); expect(q.sx).toBeCloseTo(p.sx * 2, 9); expect(q.sy).toBeCloseTo(p.sy * 2, 9); });
    expect(arrowAt(item({ x: 0, y: 0, x2: FAR * 2, y2: 0, size: R * 2, t: 0.5, flags: REDUCE_MOTION }))!.from).toBeCloseTo(arrowAt(item({ x: 0, y: 0, x2: FAR, y2: 0, size: R, t: 0.5, flags: REDUCE_MOTION }))!.from * 2, 9);
  });
});
