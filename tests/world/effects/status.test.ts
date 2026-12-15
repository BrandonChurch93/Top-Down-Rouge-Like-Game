// The three marks of a body the scene laid by its own code (kit/REQUESTS.md R62): a slowed body's ring, a
// stunned body's stars, a gold carrier's glint. Each is a function of its item and of the sink's `now`,
// laid from frames the pack already holds; the book here is made by the pack's own script.
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import type { WorldItem, WorldPainter, WorldSink } from '../../../src/contracts/world';
import { proseNumber, settingNumber } from '../../../src/data/index';
import { ticksOf } from '../../../src/sim/contract/ticks';
import { FLAG } from '../../../src/world/index';
import { PACK, installEffects, statusFacts, statusPainter } from '../../../src/world/effects/index';
import { BULWARK_PART_SETTING } from '../../../src/world/effects/open';
import { STATUS, STATUS_KIND, STATUS_LOOKS, STATUS_PIECES, iconSizeL, slowedBig, statusMark } from '../../../src/world/effects/status';
import type { StatusFacts, StatusLook } from '../../../src/world/effects/status';
import type { FrameBook, FrameFacts } from '../../../src/world/effects/steel';
import { ROOT, buildPart, readPart, sharpest } from '../../../pipeline/art/pack.mjs';

// The time limit of this file's tests is a named number of its own (the lead's rule of Dec 4, 2026, 1:22 AM MT: none stands on vitest's own).
const OWN_LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: OWN_LIMIT_MS });

type Laid = { frame: string; x: number; y: number; sx: number; sy: number; rot: number; tint: number; alpha: number; add: boolean; ax: number; ay: number };
function run(painter: WorldPainter, it: WorldItem, now = 0, pointL?: number): Laid[] {
  const laid: Laid[] = [];
  const sink = {
    now, pointL,
    add: () => { throw new Error('a painted mark lays no stand-in shape'); },
    picture: (frame: string, x: number, y: number, sx: number, sy: number, rot: number, tint: number, alpha: number, ax?: number, ay?: number, add?: boolean) => { laid.push({ frame, x, y, sx, sy, rot, tint, alpha, add: add === true, ax: ax ?? 0.5, ay: ay ?? 0.5 }); },
  };
  painter(it, sink as unknown as WorldSink);
  return laid;
}
const item = (over: Partial<WorldItem>): WorldItem => ({ kind: STATUS_KIND, id: 7, x: 3, y: -2, x2: 0, y2: 0, size: 0, size2: 0, angle: 0, arc: 0, facing: 1, look: '', form: '', t: 0, value: 0, flags: 0, ...over } as unknown as WorldItem);

// the frames as the pack's own script makes them of the parts (trimmed to their paint, anchored as part.json says)
const PACKED = new Map<string, FrameFacts>();
for (const part of new Set(Object.values(STATUS_PIECES).map((p) => p.split('/')[0]!))) {
  const read = readPart(join(ROOT, 'assets-src', part)) as { part: unknown; faults: string[] };
  if (read.faults.length) throw new Error(read.faults.join('; '));
  for (const f of (buildPart(read.part, sharpest().pxPerL) as { frames: { key: string; wL: number; hL: number; ax: number; ay: number }[] }).frames) PACKED.set(f.key, { wL: f.wL, hL: f.hL, ax: f.ax, ay: f.ay });
}
const book: FrameBook = (name) => PACKED.get(name) ?? null;
const FACTS = statusFacts();
const R = settingNumber('enemy_fodder_body_radius_L');
const paint = (look: StatusLook, facts: StatusFacts = FACTS): WorldPainter => statusMark(look, book, facts);

describe('the marks and the data', () => {
  it('reads the overhead mark\'s size, its floor, the beat and the wave\'s radius by name', () => {
    expect(FACTS.iconL).toBe(proseNumber('status_icon_L'));
    expect(FACTS.untargetableShare).toBe(settingNumber('edge_contour_alpha_pct') / 100);
    expect(FACTS.untargetableShare).toBeGreaterThan(0);
    expect(FACTS.untargetableShare).toBeLessThan(1);
    expect(FACTS.iconMinPt).toBe(settingNumber('status_icon_min_pt'));
    expect(FACTS.beatTicks).toBe(ticksOf(settingNumber('status_freeze_s')));
    expect(FACTS.waveRadiusL).toBe(settingNumber(BULWARK_PART_SETTING));
    expect(FACTS.beatTicks).toBeGreaterThan(0);
  });
  it('lays every mark from a frame the pack holds', () => {
    for (const look of STATUS_LOOKS) expect(book(STATUS_PIECES[look]), look).not.toBeNull();
  });
  it('names one line a look on the scene\'s kind, in every form, for the shared pack', () => {
    const lines: string[] = [];
    const n = installEffects({ paint: (pack, kind, look, form) => { lines.push([pack, kind, look, form].join('|')); }, frameInfo: book, ANY: '*' });
    expect(n).toBe(lines.length);
    // no place is asked here (the turn of l.60 to l.66): the register keeps a line by its kind, its look and its form and answers the most exact, in no order (src/world/index.ts, register and lookFor), and the order of all the lines is held by steel.test.ts; what the scene's asking reads is asked: one line a look, in every form, for the shared pack
    for (const l of STATUS_LOOKS) expect(lines.filter((line) => line.split('|')[1] === STATUS_KIND && line.split('|')[2] === l), l).toEqual([`${PACK}|${STATUS_KIND}|${l}|*`]);
    expect([...STATUS_LOOKS]).toEqual(['slowed', 'stunned', 'gold']);
  });
  it('the painter of index.ts is the mark with the data\'s facts', () => {
    for (const look of STATUS_LOOKS) expect(run(statusPainter(look, book), item({ size: R }), 11)).toEqual(run(paint(look), item({ size: R }), 11));
  });
});

describe('a slowed body\'s ring', () => {
  // THE LEAD'S RULING of Dec 5, 2026, 7:43 AM MT (O1445; the sheet of 7:40 AM): on a big form the ring as built read
  // as a bubble or a second ring of his own; "YES, YOUR OFFER, built for big forms (0.42 of the built size, at the
  // heels, with the light), regular foes as built". Until the status item says the body's form (asked for
  // kit/REQUESTS.md) the painter decides by the radius alone: a giant's or a boss's radius of the data, or more.
  it('knows a big body by the radius of the data until the item says its form, and by its form word once it does', () => {
    expect(FACTS.bigRadiusL).toBe(Math.min(settingNumber('enemy_giant_body_radius_L'), settingNumber('enemy_boss_body_radius_L')));
    expect(FACTS.bigRadiusL).toBeGreaterThan(settingNumber('enemy_elite_body_radius_L'));
    expect(settingNumber('enemy_lord_body_radius_L')).toBeGreaterThanOrEqual(FACTS.bigRadiusL);
    expect(slowedBig(item({ size: FACTS.bigRadiusL }), FACTS)).toBe(true);
    expect(slowedBig(item({ size: settingNumber('enemy_elite_body_radius_L'), form: 'namedElite' }), FACTS)).toBe(false);
    expect(slowedBig(item({ size: settingNumber('enemy_heavy_body_radius_L'), form: 'regular' }), FACTS)).toBe(false);
    for (const form of ['giant', 'boss', 'part']) expect(slowedBig(item({ size: R, form }), FACTS)).toBe(true);
    // a form word that says it is no big body rules over the radius
    expect(slowedBig(item({ size: FACTS.bigRadiusL, form: 'regular' }), FACTS)).toBe(false);
  });
  it('on a big form is the same ring with its light at the heels\' share of the built size, about his ground point (RED before the build: at his full girth, over his shins)', () => {
    expect(STATUS.slowed.heels).toBeGreaterThan(0);
    expect(STATUS.slowed.heels).toBeLessThan(1 / STATUS.slowed.line);
    const size = settingNumber('enemy_giant_body_radius_L');
    const big = run(paint('slowed'), item({ size }), 37), was = run(paint('slowed'), item({ size, form: 'regular' }), 37);
    expect(big.length).toBe(2);
    expect(was.length).toBe(2);
    for (let i = 0; i < 2; i++) {
      const b = big[i]!, w = was[i]!;
      expect([b.frame, b.x, b.y, b.rot, b.tint, b.alpha, b.add]).toEqual([w.frame, w.x, w.y, w.rot, w.tint, w.alpha, w.add]);
      expect(b.sx).toBeCloseTo(w.sx * STATUS.slowed.heels, 12);
      expect(b.sy).toBeCloseTo(w.sy * STATUS.slowed.heels, 12);
      // its rim lies inside his own circle: a mark ON him, never a ring round him
      expect(FACTS.waveRadiusL * (b.sx / book(b.frame)!.wL)).toBeLessThan(size);
    }
    expect(big[1]!.add).toBe(true);
  });
  it('on a regular, an elite and a body of no form word under that radius stays as built', () => {
    for (const [size, form] of [[R, ''], [R, 'regular'], [settingNumber('enemy_elite_body_radius_L'), 'namedElite'], [settingNumber('enemy_heavy_body_radius_L'), '']] as const) {
      for (const p of run(paint('slowed'), item({ size, form }))) expect(FACTS.waveRadiusL * (p.sx / book(p.frame)!.wL)).toBeCloseTo(size * STATUS.slowed.line, 9);
    }
  });
  it('lies about the body\'s place with its painted rim at the share of the body\'s radius, as paint and as light, in frost\'s tint', () => {
    for (const size of [R, R * 2.5]) {
      const laid = run(paint('slowed'), item({ size }));
      expect(laid.map((p) => p.add)).toEqual([false, true]);
      for (const p of laid) {
        expect(p.frame).toBe(STATUS_PIECES.slowed);
        expect([p.x, p.y]).toEqual([3, -2]);
        // the rim of the piece lies at the part's radius from its anchor: laid, at `line` of the body's radius
        expect(FACTS.waveRadiusL * (p.sx / book(p.frame)!.wL)).toBeCloseTo(size * STATUS.slowed.line, 9);
        expect(p.sy / p.sx).toBeCloseTo(book(p.frame)!.hL / book(p.frame)!.wL, 9);
        expect(p.tint).toBe(STATUS.slowed.tint);
      }
      expect(laid[0]!.alpha).toBe(STATUS.slowed.body);
      expect(laid[1]!.alpha).toBe(STATUS.slowed.glow);
    }
  });
  it('turns against the clock by the rules\' ticks, a whole turn in its beats, and not as its neighbour', () => {
    const at = (now: number, id = 7): number => run(paint('slowed'), item({ size: R, id }), now)[0]!.rot;
    const turn = FACTS.beatTicks * STATUS.slowed.beatsATurn;
    expect(at(turn / 4) - at(0)).toBeCloseTo(-Math.PI / 2, 9);
    expect(at(turn) - at(0)).toBeCloseTo(-Math.PI * 2, 9);
    expect(at(5, 8)).not.toBe(at(5, 7));
  });
});

describe('a stunned body\'s stars', () => {
  it('are the overhead mark: of the plan\'s status icon\'s size by the shares the src writes of it and never wider, over the body\'s head, light alone', () => {
    const laid = run(paint('stunned'), item({ size: R }), 3);
    expect(laid).toHaveLength(STATUS.stunned.count);
    const icon = FACTS.iconL;
    const f = book(STATUS_PIECES.stunned)!;
    // ROW O4111 (the keeper's): the mark HAS the icon's size, by the shares status.ts l.63 to l.67 write of it; the lines below hold it never wider,
    // and a mark of half the size passed them. The stars' way: `orbit` of half the mark's size, flat by `flat`, about the middle of the mark.
    const wayL = (icon / 2) * STATUS.stunned.orbit, flatL = wayL * STATUS.stunned.flat, cy = -2 - R * STATUS.stunned.above;
    let left = Infinity, right = -Infinity;
    for (const p of laid) {
      expect(p.frame).toBe(STATUS_PIECES.stunned);
      expect(p.add).toBe(true);
      expect(p.sx).toBeLessThanOrEqual(icon * STATUS.stunned.star + 1e-12);
      expect(p.sy / p.sx).toBeCloseTo(f.hL / f.wL, 9);
      // every star's middle stands ON the stars' way, no nearer in
      expect(((p.x - 3) / wayL) ** 2 + ((p.y - cy) / flatL) ** 2).toBeCloseTo(1, 9);
      // one star from tip to tip is `star` of the mark's size, the smaller toward the back of the way by `back` (status.ts l.147, l.148)
      expect(p.sx).toBeCloseTo(icon * STATUS.stunned.star * (STATUS.stunned.back + (1 - STATUS.stunned.back) * ((p.y - cy) / flatL + 1) / 2), 9);
      left = Math.min(left, p.x - p.sx / 2); right = Math.max(right, p.x + p.sx / 2);
      // every star stands over the body's circle
      expect(p.y + p.sy / 2).toBeLessThan(-2 - R);
      expect(Math.abs(p.y - (-2 - R * STATUS.stunned.above))).toBeLessThanOrEqual((icon / 2) * STATUS.stunned.orbit * STATUS.stunned.flat + 1e-12);
    }
    // the whole mark is never wider than the icon about the body's middle
    expect(left).toBeGreaterThanOrEqual(3 - icon / 2 - 1e-9);
    expect(right).toBeLessThanOrEqual(3 + icon / 2 + 1e-9);
  });
  it('go once round in a beat, the far one the fainter and the smaller', () => {
    const a = run(paint('stunned'), item({ size: R }), 0), b = run(paint('stunned'), item({ size: R }), FACTS.beatTicks);
    for (let i = 0; i < a.length; i++) { expect(b[i]!.x).toBeCloseTo(a[i]!.x, 9); expect(b[i]!.y).toBeCloseTo(a[i]!.y, 9); }
    const quarter = run(paint('stunned'), item({ size: R }), FACTS.beatTicks / 4);
    expect(quarter.some((p, i) => Math.abs(p.x - a[i]!.x) > 1e-6)).toBe(true);
    const far = [...a].sort((p, q) => p.y - q.y)[0]!, near = [...a].sort((p, q) => q.y - p.y)[0]!;
    expect(far.alpha).toBeLessThan(near.alpha);
    expect(far.sx).toBeLessThan(near.sx);
    for (const p of a) { expect(p.alpha).toBeGreaterThanOrEqual(STATUS.stunned.back - 1e-12); expect(p.alpha).toBeLessThanOrEqual(1); }
  });
  it('holds the floor of the screen: where a point of the screen is long the mark grows to it, and never shrinks under the plan\'s size', () => {
    const big = (FACTS.iconL / FACTS.iconMinPt) * 2;
    expect(iconSizeL({ pointL: big }, FACTS)).toBeCloseTo(FACTS.iconL * 2, 12);
    expect(iconSizeL({ pointL: big / 4 }, FACTS)).toBe(FACTS.iconL);
    expect(iconSizeL({}, FACTS)).toBe(FACTS.iconL);
    const wide = (ps: Laid[]): number => Math.max(...ps.map((p) => p.sx));
    expect(wide(run(paint('stunned'), item({ size: R }), 0, big))).toBeCloseTo(2 * wide(run(paint('stunned'), item({ size: R }), 0)), 9);
  });
});

describe('a gold carrier\'s glint', () => {
  it('is one light on the body, a little before its middle the way it looks', () => {
    for (const facing of [1, -1] as const) {
      const laid = run(paint('gold'), item({ size: R, facing }), 4);
      expect(laid).toHaveLength(1);
      const p = laid[0]!;
      expect(p.frame).toBe(STATUS_PIECES.gold);
      expect(p.add).toBe(true);
      expect(p.x).toBeCloseTo(3 + facing * R * STATUS.gold.ahead, 12);
      expect(p.y).toBeCloseTo(-2 - R * STATUS.gold.up, 12);
      expect(Math.hypot(p.x - 3, p.y + 2)).toBeLessThan(R);
    }
  });
  it('twinkles by the rules\' ticks between its low and the whole, and is never out', () => {
    const period = FACTS.beatTicks * STATUS.gold.beatsATwinkle;
    const seen = Array.from({ length: 41 }, (_, i) => run(paint('gold'), item({ size: R }), (i / 40) * period)[0]!);
    const alphas = seen.map((p) => p.alpha);
    expect(Math.min(...alphas)).toBeGreaterThanOrEqual(STATUS.gold.low - 1e-9);
    expect(Math.max(...alphas)).toBeLessThanOrEqual(1 + 1e-12);
    expect(Math.max(...alphas) - Math.min(...alphas)).toBeGreaterThan((1 - STATUS.gold.low) * 0.9);
    expect(seen.at(-1)!.alpha).toBeCloseTo(seen[0]!.alpha, 9);
    const widest = Math.max(...seen.map((p) => p.sx));
    expect(widest).toBeLessThanOrEqual(R * STATUS.gold.across + 1e-12);
  });
});

describe('every mark', () => {
  it('is a function of its item and the picture\'s moment alone: the same twice, and it changes nothing of the item', () => {
    for (const look of STATUS_LOOKS) {
      const it0 = item({ size: R, flags: FLAG.slowed | FLAG.stunned | FLAG.carriesGold });
      const before = JSON.stringify(it0);
      expect(run(paint(look), it0, 123.25)).toEqual(run(paint(look), it0, 123.25));
      expect(JSON.stringify(it0)).toBe(before);
    }
  });
  it('goes faint with a body the rider cannot hit now, by the contract\'s own bit', () => {
    for (const look of STATUS_LOOKS) {
      const whole = run(paint(look), item({ size: R }), 9), faint = run(paint(look), item({ size: R, flags: FLAG.untargetable }), 9);
      expect(faint).toHaveLength(whole.length);
      for (let i = 0; i < whole.length; i++) expect(faint[i]!.alpha).toBeCloseTo(whole[i]!.alpha * FACTS.untargetableShare, 12);
    }
  });
  it('lays nothing for a body of no size, where the pack holds no frame, and, the ring, where the wave\'s radius is not known', () => {
    for (const look of STATUS_LOOKS) {
      expect(run(paint(look), item({ size: 0 }))).toEqual([]);
      expect(run(statusMark(look, () => null, FACTS), item({ size: R }))).toEqual([]);
    }
    expect(run(paint('slowed', { ...FACTS, waveRadiusL: 0 }), item({ size: R }))).toEqual([]);
  });
  it('stands still where the beat is not known, and is still drawn', () => {
    for (const look of STATUS_LOOKS) {
      const still = { ...FACTS, beatTicks: 0 };
      expect(run(paint(look, still), item({ size: R }), 5)).toEqual(run(paint(look, still), item({ size: R }), 500));
      expect(run(paint(look, still), item({ size: R }), 5).length).toBeGreaterThan(0);
    }
  });
});
