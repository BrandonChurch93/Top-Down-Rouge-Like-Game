// The pennant of a body the War Banner's rally stands on (game-plan/ENEMIES-behaviours.md l.417: "a small
// ragged pennant above it"; l.428: "one harmless bone pulse ... on each live link"), as the lead ruled it on
// Dec 4, 2026, 9:58 PM MT: a new look of the kind `status`, painted beside the other overhead marks; a lighter
// staff and a paler cloth; the pulse over the cloth with larger lozenges and nothing on the floor.
// Every part the painter asks of the sink is read back here: no picture of a pack, shapes of the scene alone.
import { describe, expect, it } from 'vitest';
import type { WorldItem, WorldSink } from '../../../src/contracts/world';
import { behaviourAttackNumber, proseNumber, settingNumber, settingWord } from '../../../src/data/index';
import { ticksOf } from '../../../src/sim/contract/ticks';
import { MARCH_CARD, PACK, installEffects, pennantFacts } from '../../../src/world/effects/index';
import { BONE } from '../../../src/world/effects/banner';
import { PENNANT, PENNANT_CLOTH, PENNANT_STAFF, RALLIED_LOOK, STATUS_KIND, iconSizeL, pulseOf, rallyPennant } from '../../../src/world/effects/status';
import type { PennantFacts } from '../../../src/world/effects/status';
import { paintNumbers } from '../../../src/world/marks/numbers';
import { widths } from '../../../src/world/marks/paint';

type Part = { shape: string; x: number; y: number; sx: number; sy: number; rot: number; colour: number; alpha: number };

/** Numbers of the test's own, in L and ticks: none of the game (the painter takes what it is handed). */
const FACTS: PennantFacts = { iconL: 0.5, iconMinPt: 10, beatTicks: 30, waveRadiusL: 1, untargetableShare: 0.4, bigRadiusL: 0, pulseTicks: 12 };
const R = 0.4;
const AT = { x: 3, y: -2 };
const UNTARGETABLE = 8;

function run(over: Partial<WorldItem> = {}, now = 0, pointL?: number, facts: PennantFacts = FACTS): Part[] {
  const parts: Part[] = [];
  const sink = {
    now, pointL,
    add: (shape: string, x: number, y: number, sx: number, sy: number, rot: number, colour: number, alpha: number) => { parts.push({ shape, x, y, sx, sy, rot, colour, alpha }); },
    picture: () => { throw new Error('the pennant lays no picture of a pack'); },
  };
  rallyPennant(facts)({ kind: STATUS_KIND, id: 7, x: AT.x, y: AT.y, x2: 0, y2: 0, size: R, size2: 0, angle: 0, arc: 0, facing: 1, look: RALLIED_LOOK, form: '', t: 0, value: 0, flags: 0, ...over } as unknown as WorldItem, sink as unknown as WorldSink);
  return parts;
}

const GRAPHITE = parseInt(settingWord('neutral_cue_outer_rgb').replace('#', ''), 16);
const BONE_WHITE = parseInt(settingWord('veteran_ring_light_rgb').replace('#', ''), 16);
const GOLD = parseInt(settingWord('elite_rim_gold_rgb').replace('#', ''), 16);
/** A colour's light, by the sum of its channels: enough to say which of two is the paler. */
const light = (c: number): number => ((c >> 16) & 255) + ((c >> 8) & 255) + (c & 255);
const staff = (parts: Part[]): Part => parts.find((p) => p.shape === 'box')!;
const cloths = (parts: Part[]): Part[] => parts.filter((p) => p.shape === 'tri');
const motes = (parts: Part[]): Part[] => parts.filter((p) => p.shape === 'diamond');
/** The cloth's body: the boxes after the staff's, the graphite and then the cloth within. */
const bodies = (parts: Part[]): Part[] => parts.filter((p) => p.shape === 'box').slice(1);

/** Is a place inside a part? A box about its middle; a tongue with its point half its length ahead of its middle and its foot as far behind (src/contracts/world.ts, WorldShape). */
function holds(p: Part, x: number, y: number): boolean {
  const dx = x - p.x, dy = y - p.y;
  const lx = dx * Math.cos(p.rot) + dy * Math.sin(p.rot), ly = -dx * Math.sin(p.rot) + dy * Math.cos(p.rot);
  if (p.shape === 'box') return Math.abs(lx) <= p.sx / 2 && Math.abs(ly) <= p.sy / 2;
  if (p.shape === 'tri') return lx >= -p.sx / 2 && lx <= p.sx / 2 && Math.abs(ly) <= (p.sy / 2) * (p.sx / 2 - lx) / p.sx;
  throw new Error(`the test reads boxes and tongues alone, got "${p.shape}"`);
}
/** THE PAINT SHOWN, read as the picture shows it: the parts laid in their order on a grid of `fine` places a side, the last part over a place is the one seen there. In places: the cloth's colour, the staff, the graphite round the cloth. */
function shown(parts: Part[], fine = 400): { cloth: number; staff: number; edge: number } {
  const reach = (p: Part): number => Math.hypot(p.sx, p.sy) / 2;
  const x0 = Math.min(...parts.map((p) => p.x - reach(p))), x1 = Math.max(...parts.map((p) => p.x + reach(p)));
  const y0 = Math.min(...parts.map((p) => p.y - reach(p))), y1 = Math.max(...parts.map((p) => p.y + reach(p)));
  const step = Math.max(x1 - x0, y1 - y0) / fine;
  const out = { cloth: 0, staff: 0, edge: 0 };
  for (let y = y0 + step / 2; y < y1; y += step) {
    for (let x = x0 + step / 2; x < x1; x += step) {
      let seen = -1;
      for (let i = 0; i < parts.length; i++) if (holds(parts[i]!, x, y)) seen = i;
      if (seen < 0) continue;
      if (parts[seen]!.colour === PENNANT_CLOTH) out.cloth++;
      else if (seen === 0) out.staff++;
      else out.edge++;
    }
  }
  return out;
}

describe('the pennant and the data', () => {
  it('is named by installEffects for the kind status and its own look, in every form, the last line but the shot\'s', () => {
    const lines: string[] = [];
    const n = installEffects({ paint: (pack, kind, look, form) => { lines.push([pack, kind, look, form].join('|')); }, frameInfo: () => null, ANY: '*' });
    expect(n).toBe(lines.length);
    expect(lines.at(-2)).toBe(`${PACK}|${STATUS_KIND}|${RALLIED_LOOK}|*`);
    expect(lines.filter((l) => l.includes(`|${RALLIED_LOOK}|`))).toHaveLength(1);
  });
  it('reads its size and the pulse\'s time by name: an overhead status mark\'s size and the elite Banner\'s card', () => {
    const f = pennantFacts();
    expect(f.iconL).toBe(proseNumber('status_icon_L'));
    expect(f.iconMinPt).toBe(settingNumber('status_icon_min_pt'));
    expect(f.pulseTicks).toBe(ticksOf(behaviourAttackNumber(MARCH_CARD, 'strike_s')));
    expect(f.pulseTicks).toBeGreaterThan(0);
  });
});

describe('the pennant at rest', () => {
  it('is a staff and ONE cloth, shapes of the scene alone: the staff in the cue\'s graphite, a cloth half way from the plan\'s bone-white to its gold, the cue\'s graphite round the cloth', () => {
    const parts = run();
    // THE CLOTH IS A BODY AND TWO TAILS (O1683's sheet of Dec 9, 2026, fault 1; RED before the build: it was two tongues from the staff, four parts)
    expect(parts.map((p) => p.shape).sort()).toEqual(['box', 'box', 'box', 'tri', 'tri', 'tri', 'tri']);
    expect(staff(parts).colour).toBe(PENNANT_STAFF);
    // the graphite of the body and of both tails first, then the cloth of all three: one cloth with a torn end
    expect(parts.slice(1).map((p) => `${p.shape} ${p.colour === GRAPHITE ? 'graphite' : p.colour === PENNANT_CLOTH ? 'cloth' : 'other'}`)).toEqual(['box graphite', 'tri graphite', 'tri graphite', 'box cloth', 'tri cloth', 'tri cloth']);
    expect(cloths(parts).map((p) => p.colour)).toEqual([GRAPHITE, GRAPHITE, PENNANT_CLOTH, PENNANT_CLOTH]);
    // THE FLAG (O1416; the lead's ruling of Dec 5, 2026, 4:33 AM MT): the staff is the cue's graphite itself, read by name
    expect(PENNANT_STAFF).toBe(GRAPHITE);
    expect(PENNANT.staffLight).toBe(0);
    expect(light(PENNANT_STAFF)).toBeLessThan(light(PENNANT_CLOTH));
    // THE CLOTH (the lead's ruling of Dec 6, 2026, 12:21 AM MT on the sheet of T51: "HALF, the cloth half way from the plans bone-white
    // to its gold ... the word named for what it does, the pulse as it is"): half way, a channel at a time, so deeper than the outline's
    // warm bone (a third of that way: banner.ts, BONE) and still the palest part of the mark. RED before the build: the word was
    // `clothPale` and the cloth stood 14 percent of the way.
    expect((PENNANT as Record<string, number>)['clothPale']).toBeUndefined();
    expect((PENNANT as Record<string, number>)['clothGold']).toBe(1 / 2);
    for (const shift of [16, 8, 0]) {
      const ch = (c: number): number => (c >> shift) & 255;
      expect(Math.abs(ch(PENNANT_CLOTH) - (ch(BONE_WHITE) + ch(GOLD)) / 2)).toBeLessThanOrEqual(0.5);
    }
    expect(light(PENNANT_CLOTH)).toBeLessThan(light(BONE));
    expect(light(PENNANT_CLOTH)).toBeGreaterThan(light(GOLD));
    for (const p of parts) expect(p.alpha).toBe(1);
    // THE FLAG's words as ruled on its sheet ("no smaller than this in any window"): three quarters of the 0.8, 0.9 and 0.42 they were
    expect([PENNANT.cloth, PENNANT.staff, PENNANT.mote]).toEqual([0.6, 0.675, 0.315]);
    // the cloth inside its graphite: each inner tail is shorter and lower than its outer
    const [o1, o2, i1, i2] = cloths(parts);
    expect(i1!.sx).toBeLessThan(o1!.sx); expect(i1!.sy).toBeLessThan(o1!.sy);
    expect(i2!.sx).toBeLessThan(o2!.sx); expect(i2!.sy).toBeLessThan(o2!.sy);
    // ragged: the lower tail is the shorter
    expect(o2!.sx).toBeLessThan(o1!.sx);
  });
  it('is as large as an overhead status mark: the plan\'s size, and never under its floor on the screen', () => {
    const plain = iconSizeL({}, FACTS), floored = iconSizeL({ pointL: 0.2 }, FACTS);
    expect(floored).toBeGreaterThan(plain);
    expect(staff(run()).sy).toBeCloseTo(plain * PENNANT.staff, 9);
    expect(staff(run({}, 0, 0.2)).sy).toBeCloseTo(floored * PENNANT.staff, 9);
    // the cloth's whole length, from the staff to the point of its longer tail: its body and that tail
    expect(bodies(run())[0]!.sx + cloths(run())[0]!.sx).toBeCloseTo(plain * PENNANT.cloth, 9);
  });
  it('stands over the body and BEHIND its head the way it looks, the cloth flying backward: the middle over the head is left to the other marks', () => {
    const right = run({ facing: 1 }), left = run({ facing: -1 });
    const foot = AT.y - R * PENNANT.above;
    for (const p of right) {
      expect(p.x).toBeLessThanOrEqual(AT.x - R * PENNANT.behind + 1e-9);
      expect(p.y).toBeLessThan(foot);
    }
    // the staff's foot stands on the line over the body, and the staff rises from it
    expect(staff(right).y + staff(right).sy / 2).toBeCloseTo(foot, 9);
    expect(staff(right).x).toBeCloseTo(AT.x - R * PENNANT.behind, 9);
    // a body that looks left wears the same pennant mirrored about its own middle
    expect(left).toHaveLength(right.length);
    for (let i = 0; i < right.length; i++) {
      expect(left[i]!.x - AT.x).toBeCloseTo(-(right[i]!.x - AT.x), 9);
      expect(left[i]!.y).toBeCloseTo(right[i]!.y, 9);
    }
  });
  it('swings by the rules\' ticks alone, each body by its own share of a turn; the same tick gives the same pennant', () => {
    expect(run({}, 5)).toEqual(run({}, 5));
    const a = cloths(run({}, 5))[0]!.rot, b = cloths(run({}, 5 + FACTS.beatTicks / 4))[0]!.rot;
    expect(a).not.toBe(b);
    expect(cloths(run({}, 5 + FACTS.beatTicks * PENNANT.beats))[0]!.rot).toBeCloseTo(a, 9);
    expect(cloths(run({ id: 8 }, 5))[0]!.rot).not.toBe(a);
    // the swing is small: within the pick's share of a turn each way
    for (let t = 0; t < FACTS.beatTicks; t++) expect(Math.abs(cloths(run({}, t))[0]!.rot - Math.PI)).toBeLessThanOrEqual(PENNANT.swing * Math.PI * 2 + 1e-9);
  });
  it('goes fainter with a body the rider cannot hit now, by the data\'s share, and lays nothing for a body of no size', () => {
    for (const p of run({ flags: UNTARGETABLE })) expect(p.alpha).toBe(FACTS.untargetableShare);
    expect(run({ size: 0 })).toHaveLength(0);
  });
});

describe('the cloth carries the mark', () => {
  // THE FAULT (O1683's sheet of the game's own page, Dec 9, 2026, `assets-src/fx-banner/pennant_game_faults.txt`, fault 1): at true size on
  // the computer the pennant read as a small dark tick, near to a letter; the staff and the dark edge carried the mark and the plan's
  // bone-gold was hardly seen (MEASURED on the stills: 31 pixels of the cloth's colour a pennant in the mean). The lead's RULED 5 of Dec 4,
  // 2026 asked that "it reads as cloth and not as a letter". Kept as ruled: the cloth's colour (HALF), the staff's colour (the graphite),
  // and the sizes ("no smaller than this in any window").
  // The game's own sizes, read by name (index.ts, pennantFacts; the dark edge by the marks' own numbers): on the computer the mark stands at
  // the plan's size in L and no floor holds it; on a phone the mark and the dark edge both stand on their floors in points, and a point of
  // twice the mark's size over its floor is such a screen. No size of a window is typed here.
  const REAL = pennantFacts();
  const SIZES: { name: string; pointL?: number }[] = [
    { name: 'the plan\'s size in L (the computer)' },
    { name: 'the mark and its dark edge on their floors in points (a phone)', pointL: (2 * REAL.iconL) / REAL.iconMinPt },
  ];
  it.each(SIZES)('shows more of the cloth\'s colour than of the staff, and more than of the graphite round the cloth: $name', ({ pointL }) => {
    if (pointL !== undefined) expect(iconSizeL({ pointL }, REAL)).toBeGreaterThan(REAL.iconL);
    // at rest and at the swing's two ends
    for (const now of [0, REAL.beatTicks / 4, (REAL.beatTicks * 3) / 4]) {
      const paint = shown(run({}, now, pointL, REAL));
      expect(paint.cloth).toBeGreaterThan(paint.staff);
      expect(paint.cloth).toBeGreaterThan(paint.edge);
    }
  });
  it('is a body the whole height of the cloth at the staff, torn at its far end into two tails: the upper to the cloth\'s whole length, the lower shorter', () => {
    const parts = run();
    const size = iconSizeL({}, FACTS), long = size * PENNANT.cloth, high = long * PENNANT.high;
    const [outer, inner] = bodies(parts);
    expect(outer!.sy).toBeCloseTo(high, 9);
    expect(outer!.sx).toBeGreaterThan(0);
    expect(outer!.sx).toBeLessThan(long);
    // the cloth of the body: its dark edge short of the top and the foot, and joined to its tails with no edge between
    expect(inner!.sy).toBeLessThan(outer!.sy);
    expect(inner!.sy).toBeGreaterThan(outer!.sy / 2);
    const [upper, lower] = cloths(parts);
    expect(outer!.sx + upper!.sx).toBeCloseTo(long, 9);
    expect(outer!.sx + lower!.sx).toBeLessThan(long);
    // the two tails' feet fill the body's far end between them: neither is higher than the body, together no lower than it
    expect(upper!.sy).toBeLessThan(high); expect(lower!.sy).toBeLessThan(high);
    expect(upper!.sy + lower!.sy).toBeGreaterThanOrEqual(high - 1e-9);
  });
  it('is no smaller than ruled: the cloth as long and as high as it was, the staff as tall', () => {
    const parts = run();
    const size = iconSizeL({}, FACTS);
    expect(staff(parts).sy).toBeCloseTo(size * 0.675, 9);
    expect(bodies(parts)[0]!.sx + cloths(parts)[0]!.sx).toBeCloseTo(size * 0.6, 9);
    expect(bodies(parts)[0]!.sy).toBeCloseTo(size * 0.6 * 0.6, 9);
  });
  // O2505 (the keeper's row of Dec 9, 2026, 10:17 PM MT; my own fault 4 of FX36's sheet, `assets-src/fx-banner/pennant_cure_faults.txt`:
  // "small dark barbs at the tails' points"). THE CAUSE: each tail's cloth was its outline shrunk toward the foot, so past the cloth's point
  // the outline ran on by the whole mitre of its sharp point: 3.5 dark edges of the cloth on the upper tail, 2.1 on the lower, all graphite.
  it('O2505, no dark barb at a tail\'s point: the outline\'s point stands PENNANT.tip of the cloth\'s dark edge past the cloth\'s point and no farther, on both tails, at rest and at the swing\'s ends; the cloth\'s foot is as wide as it was', () => {
    expect((PENNANT as Record<string, number>)['tip']).toBe(1);
    const tip = (PENNANT as Record<string, number>)['tip']!;
    const end = (p: Part, way: 1 | -1): { x: number; y: number } => ({ x: p.x + (way * Math.cos(p.rot) * p.sx) / 2, y: p.y + (way * Math.sin(p.rot) * p.sx) / 2 });
    for (const { pointL } of SIZES) {
      const edge = widths(paintNumbers(undefined, undefined), pointL, false, undefined).dark * PENNANT.clothEdge;
      for (const now of [0, REAL.beatTicks / 4, (REAL.beatTicks * 3) / 4]) {
        const [o1, o2, i1, i2] = cloths(run({}, now, pointL, REAL));
        for (const [o, i] of [[o1!, i1!], [o2!, i2!]] as const) {
          // the same foot, the same way
          expect(i.rot).toBe(o.rot);
          expect(Math.hypot(end(i, -1).x - end(o, -1).x, end(i, -1).y - end(o, -1).y)).toBeLessThan(1e-9);
          // the point: one edge of graphite past the cloth's, as along its sides, where the mitre was longer
          const mitre = (2 * edge * Math.hypot(o.sx, o.sy / 2)) / o.sy;
          expect(mitre).toBeGreaterThan(edge * tip);
          expect(Math.hypot(end(i, 1).x - end(o, 1).x, end(i, 1).y - end(o, 1).y)).toBeCloseTo(edge * tip, 9);
          // the foot as it was: its two free sides in by the edge
          expect(i.sy).toBeCloseTo(o.sy - (2 * edge * Math.hypot(o.sx, o.sy / 2)) / o.sx, 9);
          expect(i.sy).toBeGreaterThan(0);
        }
      }
    }
  });
});

describe('the refresh\'s pulse', () => {
  it('runs from the tick the seam names for the pulse\'s time and no longer; with no such tick there is none', () => {
    expect(pulseOf({}, 100, 12)).toBe(-1);
    expect(pulseOf({ stateSince: 100 }, 99, 12)).toBe(-1);
    expect(pulseOf({ stateSince: 100 }, 100, 12)).toBe(0);
    expect(pulseOf({ stateSince: 100 }, 106, 12)).toBe(0.5);
    expect(pulseOf({ stateSince: 100 }, 112, 12)).toBe(-1);
    expect(pulseOf({ stateSince: 100 }, 106, 0)).toBe(-1);
    expect(motes(run({}, 106))).toHaveLength(0);
    expect(motes(run({ stateSince: 100 }, 99))).toHaveLength(0);
    expect(motes(run({ stateSince: 100 }, 112))).toHaveLength(0);
  });
  it('is lozenges over the cloth, climbing and going out, the cloth longer and whiter while it runs; nothing of it on the floor', () => {
    const early = run({ stateSince: 100 }, 101), late = run({ stateSince: 100 }, 110), rest = run({}, 101);
    for (const parts of [early, late]) {
      const m = motes(parts);
      // each lozenge: its graphite, then its bone within
      expect(m).toHaveLength(PENNANT.motes * 2);
      for (let i = 0; i < m.length; i += 2) {
        expect(m[i]!.colour).toBe(GRAPHITE);
        expect(m[i + 1]!.sx).toBeLessThan(m[i]!.sx);
        expect(m[i + 1]!.x).toBe(m[i]!.x); expect(m[i + 1]!.y).toBe(m[i]!.y);
      }
      // over the staff's top, and so over the body: nothing on the floor
      const top = staff(parts).y - staff(parts).sy / 2;
      for (const p of m) expect(p.y + p.sy / 2).toBeLessThanOrEqual(top + 1e-9);
      for (const p of parts) expect(p.y).toBeLessThan(AT.y - R);
    }
    const y = (parts: Part[]): number => Math.min(...motes(parts).map((p) => p.y));
    expect(y(late)).toBeLessThan(y(early));
    expect(motes(late)[1]!.alpha).toBeLessThan(motes(early)[1]!.alpha);
    // larger lozenges (RULED 6): each is larger than the first sheet's, which carried 0.28 of the mark's size (status.ts, PENNANT.mote's
    // note). THE FLAG (O1416, the lead's ruling of Dec 5, 2026, 4:33 AM MT) lays them at three quarters of the 0.42 they were: still over 0.28
    expect(motes(early)[1]!.sx).toBeGreaterThan(iconSizeL({}, FACTS) * 0.28);
    // the cloth: longer than at rest and whiter, and back toward rest as the pulse goes
    const len = (parts: Part[]): number => cloths(parts)[0]!.sx, col = (parts: Part[]): number => cloths(parts)[2]!.colour;
    expect(len(early)).toBeGreaterThan(len(late));
    expect(len(late)).toBeGreaterThan(len(rest));
    expect(light(col(early))).toBeGreaterThan(light(col(late)));
    expect(light(col(late))).toBeGreaterThan(light(col(rest)));
    // the staff does not move
    expect(staff(early)).toEqual(staff(rest));
  });
});
