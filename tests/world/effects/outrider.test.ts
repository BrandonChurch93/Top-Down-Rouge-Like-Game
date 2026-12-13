// THE OUTRIDER'S PENNANT AND THE GOLD RIBBON TO THE STANDARD (Land 4; the keeper's row O3222, LOT JQ, by the lead's
// pm288 (1) and (4): "a drawing by code on stand-ins, allowed now under the guard, its look judged after the look
// sample"). game-plan/boss-cards/LA4-scorched-wastes.md l.157: "a Jackal Raider carrying a small bronze pennant
// linked to the Khan's sun-disc standard by a thin, harmless gold tether-ribbon that sags between them"; l.151, the
// call's recovery: "golden tether ribbons settle taut to the Outriders"; l.160: "never deals damage from the sand
// trails or tether-ribbons"; l.161: "1 snap (gold ribbon shatters in a bright chime ...)". game-plan/BALANCE-feel.md
// l.363, row PR15-2: "tether spans actual standard-to-pennant endpoints ...; ... ribbon width; ... pennant art ...
// Never freeze nominal length after bodies move."
// The painter is in the effects' folder by its owner's yes (the effects' painter, Dec 11, 2026, 6:54 PM MT, the
// files his terms name); the scene lists the two items (the scene's builder's yes of 6:58 PM MT to these words:
// kind burst, looks `outrider_ribbon` and `outrider_snap`, id the Outrider's, x, y its ground point, size its
// radius, x2, y2 the standard's foot, t how taut and the share of the snap's life spent, the Reduce Motion bit).
// Every part the painter asks of the sink is read back here. The places are the test's own, none of the game.
import { describe, expect, it } from 'vitest';
import type { WorldSink } from '../../../src/contracts/world';
import { planTable, settingNumber, settingWord } from '../../../src/data/index';
import { edgeAndShadow } from '../../../src/world/bodies/plan';
import { PACK, installEffects } from '../../../src/world/effects/index';
import { REDUCE_MOTION } from '../../../src/world/effects/rings';
import { dangerPalette } from '../../../src/world/marks/numbers';
import {
  OUTRIDER, OUTRIDER_KIND, OUTRIDER_ROW, RIBBON_LOOK, SNAP_LOOK, SNAP_LIFE_SETTING,
  outriderFacts, outriderRibbon, outriderSnap, outriderSnapS, outriderTies,
} from '../../../src/world/effects/outrider';

type Part = { shape: string; x: number; y: number; sx: number; sy: number; rot: number; colour: number; alpha: number };
type Painter = (item: never, sink: WorldSink) => void;
function lay(painter: Painter, item: Record<string, number | string>, now = 5): { parts: Part[]; other: number } {
  const parts: Part[] = [];
  let other = 0;
  const frozen = Object.freeze({ id: 9, x: 0, y: 0, x2: 0, y2: 0, size: 0, angle: 0, t: 0, flags: 0, ...item });
  painter(frozen as never, {
    now,
    add: (shape: string, x: number, y: number, sx: number, sy: number, rot: number, colour: number, alpha: number) => { parts.push({ shape, x, y, sx, sy, rot, colour, alpha }); },
    picture: () => { other++; },
    wash: () => { other++; },
  } as unknown as WorldSink);
  return { parts, other };
}

const rgb = (word: string): number => parseInt(word.replace('#', ''), 16);
/** The plan's gold (game-plan/LEAD-RULINGS.md l.259, in the data as `elite_rim_gold_rgb`). */
const GOLD = rgb(settingWord('elite_rim_gold_rgb'));
const DARK = edgeAndShadow().darkRgb;
/** The Outrider and the standard's foot of the test, and the body's radius. */
const RIDER = { x: 9, y: 7, size: 0.5 }, STANDARD = { x2: 2, y2: 3 };
const ITEM = { ...RIDER, ...STANDARD };
const FACTS = outriderFacts();
/** The ribbon's own parts: every box of the gold, in the order laid, and the dark that lies under them. */
const gold = (parts: Part[]): Part[] => parts.filter((p) => p.shape === 'box' && p.colour === GOLD);
const under = (parts: Part[]): Part[] => parts.filter((p) => p.shape === 'box' && p.colour === DARK && p.sy > FACTS.ribbonL);
/** The two ends of a box. */
const ends = (p: Part): [{ x: number; y: number }, { x: number; y: number }] => {
  const hx = (Math.cos(p.rot) * p.sx) / 2, hy = (Math.sin(p.rot) * p.sx) / 2;
  return [{ x: p.x - hx, y: p.y - hy }, { x: p.x + hx, y: p.y + hy }];
};
const far = (a: { x: number; y: number }, b: { x: number; y: number }): number => Math.hypot(a.x - b.x, a.y - b.y);
/** How far below the straight line from `a` to `b` a point lies, down the screen (the way a cloth hangs). */
const below = (p: { x: number; y: number }, a: { x: number; y: number }, b: { x: number; y: number }): number => {
  const u = ((p.x - a.x) * (b.x - a.x) + (p.y - a.y) * (b.y - a.y)) / (far(a, b) ** 2);
  return p.y - (a.y + (b.y - a.y) * u);
};
/** The deepest the gold hangs under the straight line between its two ties. */
function sagOf(item: Record<string, number | string>): number {
  const ties = outriderTies(item as never);
  return Math.max(...gold(lay(outriderRibbon(), item).parts).map((p) => below(p, ties.standard, ties.pennant)));
}

describe('the Outrider\'s pennant and the gold ribbon to the standard (O3222)', () => {
  it('THE WORDS OF THE TWO ITEMS: both of the kind burst, the looks `outrider_ribbon` and `outrider_snap`, as the scene\'s builder took them', () => {
    expect(OUTRIDER_KIND).toBe('burst');
    expect(RIBBON_LOOK).toBe('outrider_ribbon');
    expect(SNAP_LOOK).toBe('outrider_snap');
  });

  it('THE MEASURES ARE THE PLAN\'S ROW PR15-2, READ BY NAME: the ribbon\'s width and the pennant\'s two sides stand in the row\'s own cell, in its words', () => {
    const row = planTable('BALANCE-feel').tables.flatMap((t) => t.rows).find((r) => r[0] === OUTRIDER_ROW);
    expect(OUTRIDER_ROW).toBe('PR15-2');
    expect(row).toBeDefined();
    const cell = row!.join(' | ');
    for (const n of [FACTS.ribbonL, FACTS.pennantLongL, FACTS.pennantHighL]) { expect(Number.isFinite(n)).toBe(true); expect(n).toBeGreaterThan(0); }
    expect(cell).toContain(`${FACTS.ribbonL.toFixed(2)} ribbon width`);
    expect(cell).toContain(`${FACTS.pennantLongL.toFixed(2)} × ${FACTS.pennantHighL.toFixed(2)} pennant art`);
  });

  it('TAUT (l.151 "settle taut"): at t 1 the gold is one straight line from the standard\'s tie to the pennant\'s, whole, with no gap and nothing past either end', () => {
    const { parts } = lay(outriderRibbon(), { ...ITEM, t: 1 });
    const ties = outriderTies(ITEM as never);
    const g = gold(parts);
    expect(g.length).toBeGreaterThan(0);
    let at = ties.standard;
    for (const p of g) {
      const [a, b] = ends(p);
      expect(far(a, at)).toBeLessThan(1e-9);
      expect(Math.abs(below(p, ties.standard, ties.pennant))).toBeLessThan(1e-9);
      at = b;
    }
    expect(far(at, ties.pennant)).toBeLessThan(1e-9);
  });

  it('THIN (l.157 "a thin ... ribbon"; PR15-2): every piece of the gold is as broad as the row\'s ribbon width, at every t', () => {
    for (const t of [0, 0.5, 1]) for (const p of gold(lay(outriderRibbon(), { ...ITEM, t }).parts)) expect(p.sy).toBeCloseTo(FACTS.ribbonL, 12);
  });

  it('IT SAGS BETWEEN THEM (l.157): at t 0 the gold runs unbroken from tie to tie, hangs under the straight line, never over it, and is deepest in its middle', () => {
    const { parts } = lay(outriderRibbon(), { ...ITEM, t: 0 });
    const ties = outriderTies(ITEM as never);
    const g = gold(parts);
    let at = ties.standard;
    for (const p of g) { const [a, b] = ends(p); expect(far(a, at)).toBeLessThan(1e-9); at = b; }
    expect(far(at, ties.pennant)).toBeLessThan(1e-9);
    const drops = g.map((p) => below(p, ties.standard, ties.pennant));
    for (const d of drops) expect(d).toBeGreaterThan(0);
    const deepest = drops.indexOf(Math.max(...drops));
    expect(Math.abs(deepest - (g.length - 1) / 2)).toBeLessThanOrEqual(1);
    expect(Math.max(...drops)).toBeGreaterThan(FACTS.ribbonL);
  });

  it('IT SETTLES (l.151): the more of the settle is run, the less it hangs, down to nothing', () => {
    const sags = [0, 0.25, 0.5, 0.75, 1].map((t) => sagOf({ ...ITEM, t }));
    for (let i = 1; i < sags.length; i++) expect(sags[i]!).toBeLessThan(sags[i - 1]!);
    expect(Math.abs(sags[sags.length - 1]!)).toBeLessThan(1e-9);
  });

  it('NEVER A FROZEN LENGTH (PR15-2 "Never freeze nominal length after bodies move"): the two ends stand on the two ties wherever the bodies stand, near or far, to either side', () => {
    for (const item of [{ ...RIDER, x2: 8, y2: 7.5 }, { ...RIDER, x2: -14, y2: 19 }, { ...RIDER, x2: 30, y2: 7 }]) {
      for (const t of [0, 1]) {
        const g = gold(lay(outriderRibbon(), { ...item, t }).parts);
        const ties = outriderTies(item as never);
        expect(far(ends(g[0]!)[0], ties.standard)).toBeLessThan(1e-9);
        expect(far(ends(g[g.length - 1]!)[1], ties.pennant)).toBeLessThan(1e-9);
      }
    }
  });

  it('THE TIES: the pennant\'s stands over the Outrider\'s ground point by the body\'s size, the standard\'s as high over the standard\'s foot, so a taut ribbon runs as the ground between them runs', () => {
    const ties = outriderTies(ITEM as never);
    expect(ties.pennant.x).toBe(RIDER.x);
    expect(ties.pennant.y).toBeCloseTo(RIDER.y - RIDER.size * OUTRIDER.staffTop, 12);
    expect(ties.standard.x).toBe(STANDARD.x2);
    expect(ties.standard.y - STANDARD.y2).toBeCloseTo(ties.pennant.y - RIDER.y, 12);
  });

  it('GOLD, AND NO DANGER\'S COLOUR (l.157 "harmless gold"; l.160): the ribbon is the plan\'s gold; no part of ribbon, pennant or snap is a colour of any danger palette', () => {
    const danger = ['default', 'red_green', 'blue_yellow'].flatMap((name) => Object.values(dangerPalette(name)) as number[]);
    expect(danger).not.toContain(GOLD);
    const all = [...lay(outriderRibbon(), { ...ITEM, t: 0 }).parts, ...lay(outriderRibbon(), { ...ITEM, t: 1 }).parts, ...lay(outriderSnap(), { ...ITEM, t: 0.3 }).parts];
    expect(gold(all).length).toBeGreaterThan(0);
    for (const p of all) expect(danger).not.toContain(p.colour);
  });

  it('THE GOLD IS SEEN ON A PALE FLOOR: under every piece of the gold lies a piece of the plan\'s dark, laid before it, a little broader and no longer', () => {
    const { parts } = lay(outriderRibbon(), { ...ITEM, t: 0 });
    const g = gold(parts), d = under(parts);
    expect(d.length).toBe(g.length);
    expect(parts.indexOf(d[d.length - 1]!)).toBeLessThan(parts.indexOf(g[0]!));
    for (let i = 0; i < g.length; i++) {
      expect(d[i]!.x).toBeCloseTo(g[i]!.x, 12); expect(d[i]!.y).toBeCloseTo(g[i]!.y, 12); expect(d[i]!.rot).toBeCloseTo(g[i]!.rot, 12);
      expect(d[i]!.sx).toBeCloseTo(g[i]!.sx, 12);
      expect(d[i]!.sy).toBeGreaterThan(g[i]!.sy);
    }
  });

  it('A SMALL PENNANT (l.157; PR15-2 "pennant art"): one cloth hung from the staff\'s top, as broad at its foot and as high as the row says, its point down the screen, the same to whichever side the standard stands', () => {
    for (const item of [ITEM, { ...RIDER, x2: 30, y2: 7 }]) {
      const { parts } = lay(outriderRibbon(), { ...item, t: 1 });
      const ties = outriderTies(item as never);
      const cloth = parts.filter((p) => p.shape === 'tri' && p.colour !== DARK);
      expect(cloth.length).toBe(1);
      // a `tri` is as long as its `sx` from its foot to its point and as broad as its `sy` at its foot
      expect(cloth[0]!.sy).toBeCloseTo(FACTS.pennantLongL, 12);
      expect(cloth[0]!.sx).toBeCloseTo(FACTS.pennantHighL, 12);
      expect(Math.sin(cloth[0]!.rot)).toBeCloseTo(1, 12);
      expect(cloth[0]!.x).toBeCloseTo(ties.pennant.x, 12);
      expect(cloth[0]!.y - cloth[0]!.sx / 2).toBeCloseTo(ties.pennant.y, 12);
    }
  });

  it('NO ARROW (kit/FAULTS.md, one thing reads as another): no pointed part lies in the ribbon\'s own line at its end; the cloth\'s point is turned a quarter from a level ribbon', () => {
    const level = { ...RIDER, x2: RIDER.x + 4, y2: RIDER.y };
    const { parts } = lay(outriderRibbon(), { ...level, t: 1 });
    const g = gold(parts);
    for (const p of parts.filter((q) => q.shape === 'tri')) expect(Math.abs(Math.cos(p.rot - g[0]!.rot))).toBeLessThan(1e-9);
  });

  it('THE STAFF STANDS ON THE BODY: one dark staff, upright, from the body\'s upper rim to the pennant\'s tie', () => {
    const { parts } = lay(outriderRibbon(), { ...ITEM, t: 1 });
    const ties = outriderTies(ITEM as never);
    const staff = parts.filter((p) => p.shape === 'box' && p.colour === DARK && Math.abs(Math.cos(p.rot)) < 1e-9);
    expect(staff.length).toBe(1);
    expect(staff[0]!.x).toBe(RIDER.x);
    expect(staff[0]!.y - staff[0]!.sx / 2).toBeCloseTo(ties.pennant.y, 12);
    expect(staff[0]!.y + staff[0]!.sx / 2).toBeCloseTo(RIDER.y - RIDER.size, 12);
  });

  it('THE SHARDS ARE NO RULED ROW (kit/FAULTS.md, one thing reads as another: a hatched mark): half way through, they have not all turned alike nor fallen alike', () => {
    const ties = outriderTies(ITEM as never);
    const g = gold(lay(outriderSnap(), { ...ITEM, t: 0.5 }).parts);
    const way = Math.atan2(ties.pennant.y - ties.standard.y, ties.pennant.x - ties.standard.x);
    const turns = new Set(g.map((p) => Math.abs(p.rot - way).toFixed(6)));
    const falls = new Set(g.map((p) => below(p, ties.standard, ties.pennant).toFixed(6)));
    const longs = new Set(g.map((p) => p.sx.toFixed(6)));
    expect(turns.size).toBeGreaterThan(g.length / 2);
    expect(falls.size).toBeGreaterThan(g.length / 2);
    expect(longs.size).toBeGreaterThan(g.length / 2);
  });

  it('PAINT BY CODE, HARMLESS AND STILL: no picture of a pack and no wash, whole paint, and the same parts at every moment of the rules\' clock (it moves as the bodies move and by nothing else)', () => {
    const a = lay(outriderRibbon(), { ...ITEM, t: 0 }, 5), b = lay(outriderRibbon(), { ...ITEM, t: 0 }, 977.25);
    expect(a.other).toBe(0);
    expect(b.parts).toEqual(a.parts);
    for (const p of a.parts) { expect(p.alpha).toBe(1); for (const n of [p.x, p.y, p.sx, p.sy, p.rot]) expect(Number.isFinite(n)).toBe(true); }
  });

  it('NO LENGTH, NO RIBBON: where the two ties stand on one point no ribbon is laid, the pennant stands, and nothing laid is no number; where a place is no number nothing is laid at all', () => {
    const { parts } = lay(outriderRibbon(), { ...RIDER, x2: RIDER.x, y2: RIDER.y, t: 0 });
    expect(gold(parts).length).toBe(0);
    expect(parts.filter((p) => p.shape === 'tri').length).toBeGreaterThan(0);
    for (const p of parts) for (const n of [p.x, p.y, p.sx, p.sy, p.rot]) expect(Number.isFinite(n)).toBe(true);
    expect(lay(outriderRibbon(), { ...RIDER, x2: Number.NaN, y2: 3, t: 0 }).parts.length).toBe(0);
  });

  it('UNDER REDUCE MOTION THE SETTLE IS A STILL CHANGE: with the bit, a ribbon part settled is laid as it sags, and a taut one taut', () => {
    const slack = gold(lay(outriderRibbon(), { ...ITEM, t: 0 }).parts);
    expect(gold(lay(outriderRibbon(), { ...ITEM, t: 0.6, flags: REDUCE_MOTION }).parts)).toEqual(slack);
    expect(gold(lay(outriderRibbon(), { ...ITEM, t: 1, flags: REDUCE_MOTION }).parts)).toEqual(gold(lay(outriderRibbon(), { ...ITEM, t: 1 }).parts));
  });

  it('THE SNAP (l.161 "gold ribbon shatters"): at its first moment its pieces are gold, lie on the straight line between the two ties, and are parted from one another', () => {
    const { parts, other } = lay(outriderSnap(), { ...ITEM, t: 0 });
    const ties = outriderTies(ITEM as never);
    const g = gold(parts);
    expect(other).toBe(0);
    expect(g.length).toBeGreaterThan(1);
    let reach = 0;
    for (const p of g) {
      expect(Math.abs(below(p, ties.standard, ties.pennant))).toBeLessThan(1e-9);
      const [a, b] = ends(p);
      expect(far(a, ties.standard)).toBeGreaterThan(reach - 1e-9);
      expect(far(b, ties.standard)).toBeLessThanOrEqual(far(ties.standard, ties.pennant) + 1e-9);
      if (reach > 0) expect(far(a, ties.standard) - reach).toBeGreaterThan(0);
      reach = far(b, ties.standard);
      expect(p.sy).toBeCloseTo(FACTS.ribbonL, 12);
    }
  });

  it('THE SNAP FALLS AND GOES OUT: as its life is spent every piece lies lower and fainter, none falls past the ground under the line, and at its end nothing is laid', () => {
    const ties = outriderTies(ITEM as never);
    const lift = RIDER.y - ties.pennant.y;
    let last = gold(lay(outriderSnap(), { ...ITEM, t: 0 }).parts);
    for (const t of [0.25, 0.5, 0.75, 0.99]) {
      const now = gold(lay(outriderSnap(), { ...ITEM, t }).parts);
      expect(now.length).toBe(last.length);
      for (let i = 0; i < now.length; i++) {
        expect(below(now[i]!, ties.standard, ties.pennant)).toBeGreaterThan(below(last[i]!, ties.standard, ties.pennant));
        expect(below(now[i]!, ties.standard, ties.pennant)).toBeLessThanOrEqual(lift + 1e-9);
        expect(now[i]!.alpha).toBeLessThan(last[i]!.alpha);
        expect(now[i]!.alpha).toBeGreaterThan(0);
      }
      last = now;
    }
    expect(lay(outriderSnap(), { ...ITEM, t: 1 }).parts.length).toBe(0);
    expect(lay(outriderSnap(), { ...ITEM, t: 1.5 }).parts.length).toBe(0);
  });

  it('THE SNAP IS NO DICE AND NO WALL CLOCK: the same item lays the same parts twice and at every moment of the rules\' clock; another Outrider\'s pieces turn their own way', () => {
    const a = lay(outriderSnap(), { ...ITEM, t: 0.4 }, 5), b = lay(outriderSnap(), { ...ITEM, t: 0.4 }, 412.5);
    expect(b.parts).toEqual(a.parts);
    const other = lay(outriderSnap(), { ...ITEM, t: 0.4, id: 10 });
    expect(other.parts.length).toBe(a.parts.length);
    expect(other.parts.map((p) => p.rot)).not.toEqual(a.parts.map((p) => p.rot));
  });

  it('THE SNAP UNDER REDUCE MOTION: with the bit its pieces neither fall nor turn; they stand where they parted and go out', () => {
    const first = gold(lay(outriderSnap(), { ...ITEM, t: 0, flags: REDUCE_MOTION }).parts);
    const later = gold(lay(outriderSnap(), { ...ITEM, t: 0.6, flags: REDUCE_MOTION }).parts);
    expect(later.length).toBe(first.length);
    for (let i = 0; i < later.length; i++) {
      expect(later[i]!.x).toBe(first[i]!.x); expect(later[i]!.y).toBe(first[i]!.y); expect(later[i]!.rot).toBe(first[i]!.rot);
      expect(later[i]!.alpha).toBeLessThan(first[i]!.alpha);
    }
  });

  it('THE DOOR (src/world/effects/index.ts, laid by the folder owner\'s yes of Dec 11, 2026, 7:15 and 7:20 PM MT): it answers both looks of the kind burst in the pack every land shares, for every state; and neither lays a part for an item without x2, y2', () => {
    const named: { pack: string; kind: string; look: string; state: string; painter: Painter }[] = [];
    installEffects({
      paint: (pack: unknown, kind: unknown, look: unknown, state: unknown, painter: unknown) => { named.push({ pack: String(pack), kind: String(kind), look: String(look), state: String(state), painter: painter as Painter }); },
      frameInfo: () => null,
      ANY: '*',
    } as never);
    for (const look of [RIBBON_LOOK, SNAP_LOOK]) {
      const lines = named.filter((n) => n.kind === OUTRIDER_KIND && n.look === look);
      expect(lines.length, look).toBe(1);
      expect(lines[0].pack, look).toBe(PACK);
      expect(lines[0].state, look).toBe('*');
      // the door's painter is this file's: a whole item is laid, and one without the standard's foot is not
      expect(lay(lines[0].painter, { ...ITEM, t: 0.5 }).parts.length, look).toBeGreaterThan(0);
      for (const lost of [{ x2: undefined, y2: undefined }, { x2: Number.NaN, y2: Number.NaN }, { x2: undefined, y2: 3 }, { x2: 2, y2: undefined }]) {
        const got = lay(lines[0].painter, { ...RIDER, ...lost, t: 0.5 } as never);
        expect(got.parts.length + got.other, `${look} ${JSON.stringify(lost)}`).toBe(0);
      }
    }
  });

  it('THE SNAP\'S LIFE IS A TIME OF THE CARD, BY NAME: the second the snapped tether holds the opposite flank (l.158), `sandkhan.fork_pause_s`', () => {
    expect(SNAP_LIFE_SETTING).toBe('sandkhan.fork_pause_s');
    expect(outriderSnapS()).toBe(settingNumber(SNAP_LIFE_SETTING));
  });
});
