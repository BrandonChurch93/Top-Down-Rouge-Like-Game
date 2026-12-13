// THE CHAIN OF THE CENSER HAULED BACK (the keeper's row O2857; game-plan/boss-cards/LA8-dawnreach-terrace.md l.112, Snag the
// Chain: "the chain lies along the lane's middle, a thin dark line from his hand to the censer"; l.106, the Mark of the
// Censer Bowl: "the chain lies along its middle as a thin dark line, not the danger colour"; l.115: "the chain never moves
// sideways"). The painter is the effects'; the scene lists the item (asked of the scene builder Dec 10, 2026, 5:22 PM MT,
// this painter's pick of its words: kind burst, look keg_chain, x, y the censer's ground point, x2, y2 his). Every part the
// painter asks of the sink is read back here. The places of the things are the test's own, none of the game.
import { describe, expect, it } from 'vitest';
import type { WorldSink } from '../../../src/contracts/world';
import { edgeAndShadow, lineNumber } from '../../../src/world/bodies/plan';
import { installEffects } from '../../../src/world/effects/index';
import { CHAIN, CHAIN_KIND, CHAIN_LOOK, haulChain } from '../../../src/world/effects/haulchain';
import { KEG_KIND, KEG_LOOKS } from '../../../src/world/effects/kegs';
import { dangerPalette } from '../../../src/world/marks/numbers';

type Part = { shape: string; x: number; y: number; sx: number; sy: number; rot: number; colour: number; alpha: number; p0: number | undefined };
function lay(item: Record<string, number | string>, now = 5, painter = haulChain()): { parts: Part[]; pics: number } {
  const parts: Part[] = [];
  let pics = 0;
  painter({ id: 9, x: 0, y: 0, x2: 0, y2: 0, size: 0, angle: 0, t: 0, ...item } as never, {
    now,
    add: (shape: string, x: number, y: number, sx: number, sy: number, rot: number, colour: number, alpha: number, p0?: number) => { parts.push({ shape, x, y, sx, sy, rot, colour, alpha, p0 }); },
    picture: () => { pics++; },
  } as unknown as WorldSink);
  return { parts, pics };
}
/** The plan's own dark line, by name (game-plan's edge of a body): the chain's breadths are shares of it. */
const EDGE = lineNumber('edge_dark_L');
const HAND = { x2: 2, y2: 3 }, CENSER = { x: 9, y: 7 };
const LONG = Math.hypot(CENSER.x - HAND.x2, CENSER.y - HAND.y2);
const WAY = Math.atan2(CENSER.y - HAND.y2, CENSER.x - HAND.x2);
/** The stretches of bare line (links on their edge) and the flat links, in the order laid. */
const bars = (parts: Part[]): Part[] => parts.filter((p) => p.shape === 'box');
const links = (parts: Part[]): Part[] => parts.filter((p) => p.shape === 'annulus');
/** How far a point lies off the straight line from his hand to the censer, and how far along it from the censer. */
const off = (p: Part): number => Math.abs((p.x - HAND.x2) * Math.sin(WAY) - (p.y - HAND.y2) * Math.cos(WAY));
const fromCenser = (p: Part, c = CENSER): number => Math.hypot(c.x - p.x, c.y - p.y);
/** What a part covers of the line, as distances from the censer: a bar its length, a flat link its outer length. */
const span = (p: Part, c = CENSER): [number, number] => { const h = p.shape === 'box' ? p.sx / 2 : p.sx; return [fromCenser(p, c) - h, fromCenser(p, c) + h]; };
/** The gaps of the line left uncovered between the censer and `long`, and how far any part reaches past either end. */
function cover(parts: Part[], long: number, c = CENSER): { gaps: number; past: number } {
  const ss = parts.map((p) => span(p, c)).sort((a, b) => a[0] - b[0]);
  let at = 0, gaps = 0, past = 0;
  for (const [a, b] of ss) { if (a > at + 1e-9) gaps += a - at; at = Math.max(at, b); past = Math.max(past, -a, b - long); }
  if (at < long - 1e-9) gaps += long - at;
  return { gaps, past };
}

describe('the chain of the censer hauled back (O2857)', () => {
  it('is a look of its own beside the kegs\' four, of the kegs\' kind, and the effects name a painter for it', () => {
    expect(CHAIN_KIND).toBe(KEG_KIND);
    expect(KEG_LOOKS as readonly string[]).not.toContain(CHAIN_LOOK);
    const named: string[] = [];
    installEffects({ paint: (_pack, kind, look) => { named.push(`${String(kind)}/${String(look)}`); }, frameInfo: () => null, ANY: '*' });
    expect(named.filter((n) => n === `${CHAIN_KIND}/${CHAIN_LOOK}`).length).toBe(1);
  });
  it('A THIN DARK LINE FROM HIS HAND TO THE CENSER (l.112): straight, whole from x2, y2 to x, y with no gap and nothing past either end, in the plan\'s own dark, whole paint, a few of the plan\'s edge broad', () => {
    const { parts, pics } = lay({ ...HAND, ...CENSER });
    expect(pics).toBe(0);
    expect(parts.length).toBe(bars(parts).length + links(parts).length);
    for (const p of parts) { expect(off(p)).toBeLessThan(1e-9); expect(p.rot).toBeCloseTo(WAY, 12); expect(p.colour).toBe(edgeAndShadow().darkRgb); expect(p.alpha).toBe(1); }
    const c = cover(parts, LONG);
    expect(c.gaps).toBeLessThan(1e-9);
    expect(c.past).toBeLessThan(1e-9);
    for (const b of bars(parts)) { expect(b.sy).toBeCloseTo(EDGE * CHAIN.line, 12); expect(b.sx).toBeGreaterThan(0); }
    // thin: no broader than three of the plan's edge lines, and no finer than one
    expect(CHAIN.line).toBeGreaterThanOrEqual(1);
    expect(CHAIN.line).toBeLessThanOrEqual(3);
  });
  it('NOT THE DANGER COLOUR (l.106): no part in a colour of any of the three danger palettes', () => {
    const danger = ['default', 'red_green', 'blue_yellow'].flatMap((name) => { const p = dangerPalette(name); return [p.rim, p.core, p.fill, p.bright]; });
    for (const p of lay({ ...HAND, ...CENSER }).parts) expect(danger).not.toContain(p.colour);
  });
  it('READS AS A CHAIN, not a crack and not a dashed line: flat links on the line, each a hollow ring longer than broad, broader than the line and still thin, at even steps, its hole left open by the line', () => {
    const { parts } = lay({ ...HAND, ...CENSER });
    const ls = links(parts);
    expect(ls.length).toBeGreaterThan(3);
    const step = EDGE * CHAIN.linkEvery;
    ls.forEach((p, i) => {
      // the scene's annulus: sx, sy its outer half sizes, p0 the hole's share
      expect(p.sx).toBeCloseTo((EDGE * CHAIN.linkLong) / 2, 12);
      expect(p.sy).toBeCloseTo((EDGE * CHAIN.linkWide) / 2, 12);
      expect(p.p0).toBe(CHAIN.hole);
      expect(fromCenser(p), `link ${i}`).toBeCloseTo(step * (i + 0.5), 9);
      // the hole stays open: no stretch of the bare line reaches inside it, and one ends on its rim at each side
      const hole: [number, number] = [fromCenser(p) - p.sx * CHAIN.hole, fromCenser(p) + p.sx * CHAIN.hole];
      const ends = bars(parts).flatMap((b) => span(b));
      for (const b of bars(parts)) { const [a, z] = span(b); expect(Math.min(z, hole[1]) - Math.max(a, hole[0]), `link ${i}`).toBeLessThan(1e-9); }
      expect(ends.some((v) => Math.abs(v - hole[0]) < 1e-9), `link ${i}, the censer's side`).toBe(true);
      expect(ends.some((v) => Math.abs(v - hole[1]) < 1e-9), `link ${i}, his side`).toBe(true);
    });
    expect(CHAIN.hole).toBeGreaterThanOrEqual(0.3);
    expect(CHAIN.hole).toBeLessThanOrEqual(0.7);
    expect(CHAIN.linkWide).toBeGreaterThan(CHAIN.line);
    // the hole is broader than the line that hooks into it
    expect(CHAIN.linkWide * CHAIN.hole).toBeGreaterThan(CHAIN.line);
    expect(CHAIN.linkLong).toBeGreaterThan(CHAIN.linkWide);
    // a stretch of bare line between two flat links, so that they are links
    expect(CHAIN.linkEvery).toBeGreaterThan(CHAIN.linkLong);
    // as many as fit
    expect(ls.length).toBe(Math.floor((LONG - (EDGE * CHAIN.linkLong) / 2) / step + 0.5));
  });
  it('THE LINKS COME BACK WITH THE CENSER: counted from the censer\'s end, so that as it is hauled in each link keeps its place behind the censer and the chain grows shorter at his hand', () => {
    const far = lay({ ...HAND, ...CENSER });
    // hauled half the way back along the same line
    const mid = { x: (HAND.x2 + CENSER.x) / 2, y: (HAND.y2 + CENSER.y) / 2 };
    const near = lay({ ...HAND, ...mid });
    expect(links(near.parts).length).toBeLessThan(links(far.parts).length);
    links(near.parts).forEach((p, i) => expect(fromCenser(p, mid)).toBeCloseTo(fromCenser(links(far.parts)[i]!), 9));
    const c = cover(near.parts, LONG / 2, mid);
    expect(c.gaps).toBeLessThan(1e-9);
    expect(c.past).toBeLessThan(1e-9);
  });
  it('NEVER MOVES SIDEWAYS (l.115) and reads nothing but the two places: the same with any age, share, size or heading on the item, and at any tick of the sink', () => {
    const plain = JSON.stringify(lay({ ...HAND, ...CENSER }).parts);
    for (const o of [{ stateSince: 40, until: 90 }, { t: 0.7 }, { size: 3 }, { angle: 1.2 }, { flown: 4 }, { arc: 2 }] as Record<string, number>[]) expect(JSON.stringify(lay({ ...HAND, ...CENSER, ...o }).parts), JSON.stringify(o)).toBe(plain);
    for (const now of [0, 1, 7, 400]) expect(JSON.stringify(lay({ ...HAND, ...CENSER }, now).parts), `now ${now}`).toBe(plain);
  });
  it('needs no picture of a pack; a chain of no length lays nothing; a very long one lays no more flat links than its bound and its line whole', () => {
    expect(lay({ x: 4, y: 4, x2: 4, y2: 4 }).parts).toEqual([]);
    const long = lay({ x: 4000, y: 0, x2: 0, y2: 0 });
    expect(links(long.parts).length).toBe(CHAIN.most);
    expect(cover(long.parts, 4000, { x: 4000, y: 0 }).gaps).toBeLessThan(1e-6);
    expect(cover(long.parts, 4000, { x: 4000, y: 0 }).past).toBeLessThan(1e-6);
    for (const p of long.parts) for (const v of [p.x, p.y, p.sx, p.sy, p.rot]) expect(Number.isFinite(v)).toBe(true);
  });
});
