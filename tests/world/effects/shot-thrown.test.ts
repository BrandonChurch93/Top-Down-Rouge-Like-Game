// THE ENEMY MISSILES THAT ARE NO QUARREL, EACH ITS OWN PIECE IN ITS LANE: THREE, THEN FOUR MORE (src/world/effects/shots.ts: THROWN,
// FIGURES, shotPainter; the lead's fx141 of Dec 11, 2026, 10:20 PM MT: "YOUR THREE PICKS STAND as working looks under
// the guard: the thorn take 1 (the arrow), the hex bolt take 2 (the shard), the spit take 1 (the bile). Cut and build
// them"). Until this build each flew as the Crossbowman's quarrel (kit/FAULTS.md, "one thing reads as another").
// What the item says since the contract's ct86 (src/contracts/world.ts, WorldItem.by): "on kind `shot` the item says
// which missile it is ... the id of the data of the body that loosed the missile".
// The plan: game-plan/BALANCE-feel.md l.196 to l.207, "The shot in flight" (the shadow, the two lines outside the
// missile's own outline, the tail, the fit, "a painted missile is at most `shot_body_max_len_L` long", "The painted
// missile itself carries no danger colour").
// The numbers of the items are the test's own or read by name from the data; none of the game is typed here. The
// outlines are read from what the cut measured on the kept pieces (assets-src/<part>/pieces/index.json).
// AND FOUR MORE, the regular Skirmishers' of Lands 5 to 8 (the lead's fx146 of Dec 12, 2026, 12:29 AM MT: "Your four
// picks stand as working looks under the guard: the javelin take 2, the icicle spear; the cinder take 1, the coal; the
// lantern bolt take 1, the flame; the Cantors bolt take 2, the banded lozenge ... Cut them and build them"): the Rime
// Javelineer's javelin, the Cinder Acolyte's cinder, the Will-o'-Wisp's lantern bolt, the Choir Cantor's bolt
// (game-plan/ENEMIES-rosters.md l.515, l.627, l.741, l.855; each a Skirmisher by ENEMIES-behaviours.md l.692 to
// l.695, so its disk is the Single Bolt's). Every clause below is asked of the seven alike.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import type { WorldItem, WorldSink } from '../../../src/contracts/world';
import { behaviourAttackNumber, eliteAttackNumber, enemyCardNumber, settingNumber } from '../../../src/data/index';
import catalogue from '../../../src/data/catalogue.json';
import { CHIME, CINDER, FIGURES, HEXBOLT, JAVELIN, PAINTED, QUARREL, SPIT, THORN, THROWN, WISPBOLT, shotPainter } from '../../../src/world/effects/shots';
import { LEG_KNIFE } from '../../../src/world/effects/strays';
import type { FrameBook } from '../../../src/world/effects/steel';
import { paintNumbers } from '../../../src/world/marks/numbers';

type Part = { shape: string; x: number; y: number; sx: number; sy: number; rot: number; colour: number; alpha: number };
type Pic = { frame: string; x: number; y: number; sx: number; sy: number; rot: number; tint: number; alpha: number };
type Cut = { lengthPx: number; breadthPx: number; pieceSize: [number, number]; slices: number; outline: [number, number][]; point: { offTheMiddleLineOfBreadth: number } };

const cutOf = (part: string): Cut => JSON.parse(readFileSync(new URL(`../../../assets-src/${part}/pieces/index.json`, import.meta.url), 'utf8')) as Cut;
const most = settingNumber('shot_body_max_len_L');
/** A frame as the packer would hold the cut piece: its painted length the plan's most, the clear margin round it kept, laid by its centre (part.json: size.px the painted length, anchor centre). */
const frameOf = (c: Cut): { wL: number; hL: number; ax: number; ay: number } => ({ wL: (c.pieceSize[0] / c.lengthPx) * most, hL: (c.pieceSize[1] / c.lengthPx) * most, ax: 0.5, ay: 0.5 });

/** The seven: the body of the data that looses it, its frame, its part, and its disk as the rules lay it (half the card's breadth of a shot). */
const MISSILES = [
  { what: 'the Thorn Archer\'s thorn', by: 'enemy_la2_thorn_archer', frame: THORN, part: 'fx-thorn', r: behaviourAttackNumber('Single Bolt, Skirmisher', 'shotDiameter_L') / 2 },
  { what: 'the Elder Briar Witch\'s hex bolt', by: 'enemy_la2_elder_briar_witch', frame: HEXBOLT, part: 'fx-hexbolt', r: eliteAttackNumber('Crossed Hex-Wands, Elder Briar Witch', 'shot_L') / 2 },
  { what: 'the Venom Toad\'s spit', by: 'enemy_la3_venom_toad', frame: SPIT, part: 'fx-spit', r: enemyCardNumber('Acid Glob and Puddle, LA3 Venom Toad', 'Strike', 'wide_L') / 2 },
  { what: 'the Rime Javelineer\'s javelin', by: 'enemy_la5_rime_javelineer', frame: JAVELIN, part: 'fx-javelin', r: behaviourAttackNumber('Single Bolt, Skirmisher', 'shotDiameter_L') / 2 },
  { what: 'the Cinder Acolyte\'s cinder', by: 'enemy_la6_cinder_acolyte', frame: CINDER, part: 'fx-cinder', r: behaviourAttackNumber('Single Bolt, Skirmisher', 'shotDiameter_L') / 2 },
  { what: 'the Will-o\'-Wisp\'s lantern bolt', by: 'enemy_la7_will_o_wisp', frame: WISPBOLT, part: 'fx-wispbolt', r: behaviourAttackNumber('Single Bolt, Skirmisher', 'shotDiameter_L') / 2 },
  { what: 'the Choir Cantor\'s bolt', by: 'enemy_la8_choir_cantor', frame: CHIME, part: 'fx-chime', r: behaviourAttackNumber('Single Bolt, Skirmisher', 'shotDiameter_L') / 2 },
].map((m) => ({ ...m, cut: cutOf(m.part), size: frameOf(cutOf(m.part)) }));
const FOX = 'enemy_la1_fox_plunder_rider';

/** The test's own: a ground place, a way neither along x nor along y, a way flown past the tail's whole length. */
const AT = { x: 4, y: -3 };
const WAY = 0.6;
const FLOWN = 3;
const QUARREL_FRAME = { wL: 0.5005, hL: 0.086543, ax: 0.5, ay: 0.5 };

function shot(r: number, over: Partial<WorldItem> = {}, way: number = WAY): WorldItem {
  return {
    kind: 'shot', id: 9, x: AT.x, y: AT.y, x2: AT.x - Math.cos(way) * 0.15, y2: AT.y - Math.sin(way) * 0.15, size: r, size2: 0, angle: way, arc: 0, facing: 1,
    look: 'capsule.Hit', form: 'live', t: 0, value: 0, flags: 0, liveAt: 100, from: { x: AT.x - Math.cos(way) * FLOWN, y: AT.y - Math.sin(way) * FLOWN }, flown: FLOWN, ...over,
  } as unknown as WorldItem;
}

function sinkOf(pixelL?: number): { sink: WorldSink; parts: Part[]; pics: Pic[]; order: string[] } {
  const parts: Part[] = [], pics: Pic[] = [], order: string[] = [];
  const sink = {
    now: 105, pixelL,
    add: (shape: string, x: number, y: number, sx: number, sy: number, rot: number, colour: number, alpha: number) => { parts.push({ shape, x, y, sx, sy, rot, colour, alpha }); order.push('part'); },
    picture: (frame: string, x: number, y: number, sx: number, sy: number, rot: number, tint: number, alpha: number) => { pics.push({ frame, x, y, sx, sy, rot, tint, alpha }); order.push('picture'); },
  };
  return { sink: sink as unknown as WorldSink, parts, pics, order };
}

/** A pack that holds the seven pieces and the quarrel, and one that holds the quarrel alone (the game's of today: the seven are in no pack yet). */
const all: FrameBook = (name) => (name === PAINTED ? QUARREL_FRAME : MISSILES.find((m) => m.frame === name)?.size ?? null) as ReturnType<FrameBook>;
const quarrelOnly: FrameBook = (name) => (name === PAINTED ? QUARREL_FRAME : null) as ReturnType<FrameBook>;

const palette = paintNumbers().palette;
const LINES = [palette.rim, palette.bright] as number[];
const lift = settingNumber('shot_flight_height_L');

/** Where a place lies from the lifted disk's middle, along the shot's way and across it. */
function axes(way: number): { along: (x: number, y: number) => number; across: (x: number, y: number) => number } {
  const cx = AT.x, cy = AT.y - lift;
  return {
    along: (x, y) => (x - cx) * Math.cos(way) + (y - cy) * Math.sin(way),
    across: (x, y) => -(x - cx) * Math.sin(way) + (y - cy) * Math.cos(way),
  };
}

/**
 * How far a place lies from a laid part, 0 inside it (src/scenes/level/shapes.ts: `box` the unit square about its
 * middle; `tri` the unit triangle with its point at half a length before its middle and its base at half a length
 * behind it, a whole breadth broad; `disc` the unit round, its two sizes its two radii), each scaled by its two
 * sizes and turned by its `rot` about its own place. A round of two radii is read by places on its rim (the
 * test's own count), so what it answers is at most a hair over the truth.
 */
function farFrom(p: Part, x: number, y: number): number {
  const cos = Math.cos(p.rot), sin = Math.sin(p.rot);
  const u = (x - p.x) * cos + (y - p.y) * sin, v = -(x - p.x) * sin + (y - p.y) * cos;
  if (p.shape === 'box') return Math.hypot(Math.max(0, Math.abs(u) - p.sx / 2), Math.max(0, Math.abs(v) - p.sy / 2));
  if (p.shape === 'disc') {
    if (!(p.sx > 0) || !(p.sy > 0)) return Number.POSITIVE_INFINITY;
    if ((u / p.sx) ** 2 + (v / p.sy) ** 2 <= 1) return 0;
    let least = Number.POSITIVE_INFINITY;
    for (let i = 0; i < 720; i++) { const a = (i / 720) * Math.PI * 2; least = Math.min(least, Math.hypot(u - Math.cos(a) * p.sx, v - Math.sin(a) * p.sy)); }
    return least;
  }
  if (p.shape !== 'tri') return Number.POSITIVE_INFINITY;
  const pts: [number, number][] = [[p.sx / 2, 0], [-p.sx / 2, -p.sy / 2], [-p.sx / 2, p.sy / 2]];
  let inside = true, least = Number.POSITIVE_INFINITY;
  for (let i = 0; i < pts.length; i++) {
    const [ax, ay] = pts[i]!, [bx, by] = pts[(i + 1) % pts.length]!;
    if ((bx - ax) * (v - ay) - (by - ay) * (u - ax) > 0) inside = false;
    const t = Math.max(0, Math.min(1, ((u - ax) * (bx - ax) + (v - ay) * (by - ay)) / ((bx - ax) ** 2 + (by - ay) ** 2)));
    least = Math.min(least, Math.hypot(u - ax - t * (bx - ax), v - ay - t * (by - ay)));
  }
  return inside ? 0 : least;
}
/** A part's reach along the shot's way, before its own place and behind it: a round's is its radius, a box's and a point's half its length. */
const half = (p: Part): number => (p.shape === 'disc' ? p.sx : p.sx / 2);
/** A part's whole breadth across the shot's way. */
const broad = (p: Part): number => (p.shape === 'disc' ? p.sy * 2 : p.sy);

const SHARED = [
  ['enemy_la5_frost_giant_jarl', JAVELIN],
  ['enemy_la5_blizzard_caller', JAVELIN],
  ['enemy_la6_brimstone_warlock', CINDER],
  ['enemy_la7_armillary_countess', WISPBOLT],
  ['enemy_la8_arbiter_of_rays', CHIME],
] as const;

describe('whose missile a shot is (WorldItem.by)', () => {
  it('keeps the original cuts distinct and names only known shooters for shared cuts', () => {
    const ids = JSON.stringify(catalogue);
    expect(Object.keys(THROWN).sort()).toEqual([FOX, ...MISSILES.map((m) => m.by), ...SHARED.map(([by]) => by)].sort());
    for (const [by] of SHARED) expect(ids).toContain(`"${by}"`);
    expect(THROWN[FOX]).toBe(LEG_KNIFE);
    for (const m of MISSILES) {
      expect(THROWN[m.by]).toBe(m.frame);
      expect(ids).toContain(`"${m.by}"`);
      expect(m.frame.startsWith(`${m.part}/`)).toBe(true);
    }
    expect(new Set([THROWN[FOX], ...MISSILES.map(m => THROWN[m.by])]).size).toBe(MISSILES.length + 1);
    expect(Object.values(THROWN)).not.toContain(PAINTED);
  });

  it.each([
    ...SHARED,
    ['enemy_la5_frostbow_draugr', PAINTED],
    ['enemy_la6_ruin_arbalester', PAINTED],
    ['enemy_la7_lantern_courtier', PAINTED],
  ] as const)('paints the in-flight missile from %s without changing bow shots', (by, expected) => {
    const { sink, pics } = sinkOf();
    shotPainter(all)(shot(0.125, { by }), sink);
    expect(pics.map(p => p.frame)).toEqual([expected]);
  });

  for (const m of MISSILES) {
    it(`${m.what.toUpperCase()} IS ITS OWN PIECE: the painted piece once, at its own size, untinted, turned along its way, at the flight height over its ground point, and no quarrel (RED before the build: the quarrel of the Crossbowman)`, () => {
      const { sink, pics } = sinkOf();
      shotPainter(all)(shot(m.r, { by: m.by } as Partial<WorldItem>), sink);
      expect(pics.map((p) => p.frame)).toEqual([m.frame]);
      const pic = pics[0]!;
      expect([pic.sx, pic.sy]).toEqual([m.size.wL, m.size.hL]);
      expect(pic.tint).toBe(0xffffff);
      expect(pic.alpha).toBe(1);
      expect(pic.rot).toBeCloseTo(WAY, 12);
      expect(pic.x).toBeCloseTo(AT.x, 12);
      expect(pic.y).toBeCloseTo(AT.y - lift, 12);
    });

    it(`where the pack holds no piece of ${m.what}, its shot is the arrow with the quarrel, as before the word (a stand-in, said): never a missile with no picture`, () => {
      const plain = sinkOf(), own = sinkOf();
      shotPainter(quarrelOnly)(shot(m.r), plain.sink);
      shotPainter(quarrelOnly)(shot(m.r, { by: m.by } as Partial<WorldItem>), own.sink);
      expect(own.parts).toEqual(plain.parts);
      expect(own.pics).toEqual(plain.pics);
    });
  }
});

for (const m of MISSILES) {
  describe(`${m.what} as a shot in flight (game-plan/BALANCE-feel.md l.196 to l.207)`, () => {
    const laid = (way: number = WAY, pixelL?: number): ReturnType<typeof sinkOf> => {
      const s = sinkOf(pixelL);
      shotPainter(all)(shot(m.r, { by: m.by } as Partial<WorldItem>, way), s.sink);
      return s;
    };
    const fig = FIGURES[m.frame];
    const own = (parts: Part[]): Part[] => parts.filter((p) => p.colour === fig?.dark && p.alpha === 1);
    const len = Math.min(m.size.wL, most);

    it('has a figure of its own, and its dark paint under the picture is no colour of danger in any palette of the marks (l.201 "The painted missile itself carries no danger colour")', () => {
      expect(fig).toBeDefined();
      // the sink's silence (the setting's own start) and the game's three danger palettes by their words (game-plan/GAME-PLAN-settings.md l.43; the table's rows l.197 to l.199), each read with no catch, and its wash asked with its three lines (row O4096; as row O4097's cure of hunt-mark.test.ts)
      for (const name of [undefined, 'default', 'red_green', 'blue_yellow'] as (string | undefined)[]) {
        const p = paintNumbers(false, name).palette;
        expect([p.rim, p.bright, p.core]).not.toContain(fig!.dark);
        expect(p.fill).not.toBe(fig!.dark);
      }
      expect(own(laid().parts).length).toBe(fig!.parts.length);
    });

    it('keeps a shot\'s shadow, its tail in the palette\'s core and its two lines, the dark rim under the bright line, both under the missile\'s own paint and the picture last of all (l.200 to l.202)', () => {
      const { parts, order } = laid();
      const shadow = parts.filter((p) => p.shape === 'disc' && p.x === AT.x && p.y === AT.y);
      expect(shadow.length).toBe(QUARREL.shadowDiscs);
      const tail = parts.filter((p) => p.colour === palette.core);
      expect(tail.length).toBe(QUARREL.tailPieces);
      expect(tail.reduce((sum, p) => sum + p.sx, 0)).toBeCloseTo(settingNumber('shot_tail_len_L'), 9);
      // the tail is as broad at its start as the missile's own butt, and never broader than the piece (l.202 "as wide as the missile at its start")
      const f = axes(WAY);
      const butt = own(parts).sort((p, q) => f.along(p.x, p.y) - half(p) - (f.along(q.x, q.y) - half(q)))[0]!;
      expect(Math.max(...tail.map((p) => p.sy))).toBeLessThanOrEqual(broad(butt) + 1e-12);
      const last = (c: number): number => Math.max(...parts.map((p, i) => (p.colour === c ? i : -1)));
      const first = (c: number): number => parts.findIndex((p) => p.colour === c);
      expect(first(palette.rim)).toBeGreaterThan(last(palette.core));
      expect(first(palette.bright)).toBeGreaterThan(last(palette.rim));
      expect(parts.findIndex((p) => p.colour === fig!.dark && p.alpha === 1)).toBeGreaterThan(last(palette.bright));
      expect(order[order.length - 1]).toBe('picture');
      expect(order.filter((o) => o === 'picture').length).toBe(1);
    });

    it('is no longer than the plan\'s most, lies on its own axis turned along its way, and the disk sits under its middle: its point and its butt as far before and behind the lifted disk\'s middle (l.203)', () => {
      for (const way of [0, WAY, Math.PI, -2.2]) {
        const f = axes(way);
        const o = own(laid(way).parts);
        for (const p of o) {
          expect(f.across(p.x, p.y)).toBeCloseTo(0, 12);
          if (p.shape !== 'disc' || p.sx !== p.sy) expect(p.rot).toBeCloseTo(way, 12);
        }
        const point = Math.max(...o.map((p) => f.along(p.x, p.y) + half(p))), butt = Math.min(...o.map((p) => f.along(p.x, p.y) - half(p)));
        expect(point - butt).toBeLessThanOrEqual(most + 1e-12);
        expect(point).toBeCloseTo(len / 2, 9);
        expect(butt).toBeCloseTo(-len / 2, 9);
      }
    });

    it('THE LINES STAND ROUND THIS MISSILE AND NOT ROUND AN ARROW OF ANOTHER SIZE: the figure they are laid about is the outline the cut measured on the kept piece. Slice by slice of its length the painted piece reaches outside the figure by no more than a tenth of its half breadth, and the figure stands off the paint by no more than the fit asks (RED before the build: the code arrow\'s parts by the disk alone)', () => {
      const o = own(laid(0).parts);
      const halfBreadth = (m.cut.breadthPx / m.cut.lengthPx) * len / 2;
      /** The figure's half breadth at a place along the missile, 0 its middle. */
      const figureAt = (s: number): number => {
        let w = 0;
        for (let k = 0; k <= 40; k++) {
          const v = (k / 40) * halfBreadth * 3;
          if (o.some((p) => farFrom(p, AT.x + s, AT.y - lift + v) === 0)) w = v;
        }
        return w;
      };
      let outside = 0, slack = 0;
      for (let i = 0; i < m.cut.slices; i++) {
        // the paint's greatest reach in this stretch, up or down, against the figure's greatest there
        const paint = Math.max(...m.cut.outline[i]!) * halfBreadth;
        let figure = 0;
        for (let k = 0; k <= 8; k++) figure = Math.max(figure, figureAt((-0.5 + (i + k / 8) / m.cut.slices) * len));
        outside = Math.max(outside, paint - figure);
        slack = Math.max(slack, figure - paint);
      }
      expect(outside).toBeLessThanOrEqual(0.1 * halfBreadth + (halfBreadth * 3) / 40);
      // the figure is never a blanket (row O4096): beyond the paint by HALF THE SHAFT'S BREADTH at the most, the shaft by the disk that carries the fit (src/world/effects/shots.ts, FigurePart.byDisk and FIGURES T2: QUARREL.shaftWide of the disk's radius); the disk's whole radius was asked here before
      expect(slack).toBeLessThanOrEqual((m.r * QUARREL.shaftWide) / 2);
    });

    it('THE FIT (l.203: every point of the disk lies within `shot_fit_tolerance_L` of the shot, missile or lines): on sixteen ways, in L and at the four windows\' pixels, no place of the lifted disk lies farther from the missile\'s figure and its two lines', () => {
      const allowed = settingNumber('shot_fit_tolerance_L');
      // the test's own: pixels a L about the four windows' (as tests/world/effects/shot-knife.test.ts), and none
      for (const pixelL of [undefined, 1 / 106.67, 1 / 64, 1 / 97, 1 / 131]) {
        let worst = 0;
        for (let w = 0; w < 16; w++) {
          const way = (w / 16) * Math.PI * 2;
          const { parts } = laid(way, pixelL);
          const shotParts = parts.filter((p) => (LINES.includes(p.colour) || p.colour === fig!.dark) && !(p.x === AT.x && p.y === AT.y));
          for (let ring = 0; ring <= 6; ring++) for (let a = 0; a < 48; a++) {
            const d = (m.r * ring) / 6, ang = (a / 48) * Math.PI * 2;
            const x = AT.x + Math.cos(ang) * d, y = AT.y - lift + Math.sin(ang) * d;
            worst = Math.max(worst, Math.min(...shotParts.map((p) => farFrom(p, x, y))));
          }
        }
        // a still is read by its pixels' middles: half a pixel is lost at each end (shots.ts, the ring of `fitted`), so a whole pixel is held back here
        expect(worst).toBeLessThanOrEqual(allowed - (pixelL ?? 0));
      }
    });

    it('holds its lines to whole device pixels as every shot does: the dark never under two, the bright never fewer than the plain dark', () => {
      for (const pixelL of [1 / 60, 1 / 97, 1 / 131]) {
        const { parts } = laid(WAY, pixelL);
        const broadest = (c: number): Part => parts.filter((p) => p.shape === 'box' && p.colour === c && p.alpha === 1).sort((p, q) => q.sy - p.sy)[0]!;
        const o = broadest(fig!.dark), bright = broadest(palette.bright), rim = broadest(palette.rim);
        const brightPx = (bright.sy - o.sy) / 2 / pixelL, darkPx = (rim.sy - bright.sy) / 2 / pixelL;
        expect(brightPx).toBeCloseTo(Math.round(brightPx), 9);
        expect(darkPx).toBeCloseTo(Math.round(darkPx), 9);
        expect(Math.round(darkPx)).toBeGreaterThanOrEqual(2);
        expect(Math.round(brightPx)).toBeGreaterThanOrEqual(Math.max(2, Math.round(settingNumber('shot_rim_dark_L') / pixelL)));
      }
    });

    it('does not spin, pulse or flash (l.202 "Nothing in the shot pulses or flashes"): the same parts at any moment of the scene\'s clock, twice over and from a fresh painter; and nothing for a shot of no size', () => {
      const at = (now: number, painter = shotPainter(all)): { parts: Part[]; pics: Pic[] } => {
        const s = sinkOf();
        (s.sink as unknown as { now: number }).now = now;
        painter(shot(m.r, { by: m.by } as Partial<WorldItem>), s.sink);
        return { parts: s.parts, pics: s.pics };
      };
      const one = shotPainter(all);
      expect(at(105, one)).toEqual(at(105, one));
      expect(at(105)).toEqual(at(999));
      const none = sinkOf();
      shotPainter(all)(shot(m.r, { by: m.by, size: 0 } as Partial<WorldItem>), none.sink);
      expect(none.parts.length + none.pics.length).toBe(0);
    });
  });
}

describe('the arrow\'s point (the lead\'s fx141: "the arrow with its head straight if the cut can do it without a new take")', () => {
  it('flies beside its way by less than a twentieth of the breadth drawn: the cut measured it on the kept piece and bent nothing', () => {
    for (const m of MISSILES) expect(Math.abs(m.cut.point.offTheMiddleLineOfBreadth)).toBeLessThan(1 / 20);
  });
});
