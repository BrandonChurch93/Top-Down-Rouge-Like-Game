// An enemy's shot in flight, IN THE GAME (the lead's ruling of Dec 5, 2026, 6:15 AM MT: "YES, build arrowed ...
// Built in your own part with what the scene hands a shot today"; src/world/effects/shots.ts, shotPainter).
// The plan: game-plan/BALANCE-feel.md l.196 to l.207, "The shot in flight". Every part the painter asks of the
// sink is read back here; the item is the scene's of today (src/scenes/level/model.ts, hazard: the head, the
// place it was, the disk's radius, the release). The numbers of the items are the test's own, none of the game.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import type { WorldItem, WorldSink } from '../../../src/contracts/world';
import { settingNumber } from '../../../src/data/index';
import { PACK, installEffects } from '../../../src/world/effects/index';
import { PAINTED, QUARREL, roundShot, shotPainter } from '../../../src/world/effects/shots';
import type { FrameBook } from '../../../src/world/effects/steel';
import { paintNumbers } from '../../../src/world/marks/numbers';

type Part = { shape: string; x: number; y: number; sx: number; sy: number; rot: number; colour: number; alpha: number };
type Pic = { frame: string; x: number; y: number; sx: number; sy: number; rot: number; tint: number; alpha: number };

/** The test's own: a disk's radius in L, a ground place, a step of a tick in L, a release tick. */
const R = 0.11;
const AT = { x: 4, y: -3 };
const STEP = 0.15;
const RELEASE = 100;
/** A way that is neither along x nor along y, in radians. */
const WAY = 0.6;

function shot(over: Partial<WorldItem> = {}): WorldItem {
  return { kind: 'shot', id: 9, x: AT.x, y: AT.y, x2: AT.x - Math.cos(WAY) * STEP, y2: AT.y - Math.sin(WAY) * STEP, size: R, size2: 0, angle: 0, arc: 0, facing: 1, look: 'capsule.Hit', form: 'live', t: 0, value: 0, flags: 0, liveAt: RELEASE, ...over } as unknown as WorldItem;
}

function sinkOf(now: number, pixelL?: number): { sink: WorldSink; parts: Part[]; pics: Pic[] } {
  const parts: Part[] = [], pics: Pic[] = [];
  const sink = {
    now, pixelL,
    add: (shape: string, x: number, y: number, sx: number, sy: number, rot: number, colour: number, alpha: number) => { parts.push({ shape, x, y, sx, sy, rot, colour, alpha }); },
    picture: (frame: string, x: number, y: number, sx: number, sy: number, rot: number, tint: number, alpha: number) => { pics.push({ frame, x, y, sx, sy, rot, tint, alpha }); },
  };
  return { sink: sink as unknown as WorldSink, parts, pics };
}

/** A book that holds no frame (the pack before the sheets' builder packs the quarrel) and one that holds the piece. */
const none: FrameBook = () => null;
const held: FrameBook = (name) => (name === PAINTED ? { wL: 0.3, hL: 0.05, ax: 0.5, ay: 0.5 } : null) as ReturnType<FrameBook>;

const palette = paintNumbers().palette;
const OWN = [QUARREL.shaft, QUARREL.head, QUARREL.vane] as number[];
const DANGER = [palette.rim, palette.bright, palette.core] as number[];
const tris = (p: Part[]): Part[] => p.filter((x) => x.shape === 'tri');
const tail = (p: Part[]): Part[] => p.filter((x) => x.shape === 'box' && x.colour === palette.core);
const tailLen = (p: Part[]): number => tail(p).reduce((sum, x) => sum + x.sx, 0);

describe('an enemy\'s shot in the game', () => {
  it('is named by installEffects for the kind shot, in every look and every form, the last line of all (RED before the build: no line named the kind)', () => {
    const lines: string[] = [];
    const n = installEffects({ paint: (pack, kind, look, form) => { lines.push([pack, kind, look, form].join('|')); }, frameInfo: none, ANY: '*' });
    expect(n).toBe(lines.length);
    expect(lines.filter((l) => l.split('|')[1] === 'shot')).toEqual([`${PACK}|shot|*|*`]);
    expect(lines.at(-1)).toBe(`${PACK}|shot|*|*`);
  });

  it('is the arrow of the sheet: a shadow on the ground point, the missile lifted by the flight height, turned along its way, with the two lines and its own dark paint', () => {
    const { sink, parts, pics } = sinkOf(RELEASE + 5);
    shotPainter(none)(shot(), sink);
    // the shadow: discs on the ground point itself
    const shadow = parts.filter((p) => p.shape === 'disc');
    expect(shadow.length).toBe(QUARREL.shadowDiscs);
    for (const d of shadow) { expect(d.x).toBe(AT.x); expect(d.y).toBe(AT.y); }
    // the arrow: a head and vanes, each laid as both lines and once in its own paint, all turned along the way
    const own = parts.filter((p) => OWN.includes(p.colour));
    expect(own.map((p) => p.shape).sort()).toEqual(['box', 'tri', 'tri']);
    for (const p of own) expect(p.rot).toBeCloseTo(WAY, 12);
    expect(tris(parts).some((p) => p.colour === palette.rim)).toBe(true);
    expect(tris(parts).some((p) => p.colour === palette.bright)).toBe(true);
    // lifted: the shaft's middle lies on the line through the point over the ground place by the flight height
    const shaft = own.find((p) => p.shape === 'box')!;
    const lift = settingNumber('shot_flight_height_L');
    const off = { x: shaft.x - AT.x, y: shaft.y - (AT.y - lift) };
    expect(off.x * Math.sin(WAY) - off.y * Math.cos(WAY)).toBeCloseTo(0, 12);
    // no longer than the plan's most (l.203)
    expect(shaft.sx).toBeLessThanOrEqual(settingNumber('shot_body_max_len_L'));
    // the pack holds no piece: no picture is asked for, the arrow stands by code alone
    expect(pics).toEqual([]);
  });

  it('carries no danger colour on the missile\'s own paint, and its own paint lies over the two lines (l.200)', () => {
    const { sink, parts } = sinkOf(RELEASE + 5);
    shotPainter(none)(shot(), sink);
    for (const c of OWN) expect(DANGER).not.toContain(c);
    const lastLine = Math.max(...parts.map((p, i) => (p.colour === palette.rim || p.colour === palette.bright ? i : -1)));
    const firstOwn = parts.findIndex((p) => OWN.includes(p.colour));
    expect(firstOwn).toBeGreaterThan(lastLine);
    // the dark rim under the bright line
    const firstBright = parts.findIndex((p) => p.colour === palette.bright && p.alpha === 1 && p.shape !== 'disc');
    const lastRim = Math.max(...parts.map((p, i) => (p.colour === palette.rim ? i : -1)));
    expect(firstBright).toBeGreaterThan(lastRim);
  });

  it('lays the painted quarrel once inside the arrow where the pack holds the piece, at its own size, over the arrow\'s paint, untinted', () => {
    const { sink, parts, pics } = sinkOf(RELEASE + 5);
    shotPainter(held)(shot(), sink);
    expect(pics.map((p) => p.frame)).toEqual([PAINTED]);
    const pic = pics[0]!;
    expect(pic.rot).toBeCloseTo(WAY, 12);
    expect([pic.sx, pic.sy]).toEqual([0.3, 0.05]);
    expect(pic.tint).toBe(0xffffff);
    // the arrow's own paint still stands under it: no floor shows between the piece and its lines
    expect(parts.filter((p) => OWN.includes(p.colour)).length).toBe(3);
  });

  it('holds its lines to whole device pixels: the dark never under two, the bright never fewer than the plain dark (the lead\'s rulings of Dec 5, 4:27 AM and 5:11 AM MT)', () => {
    for (const pixelL of [1 / 60, 1 / 97, 1 / 131]) {
      const { sink, parts } = sinkOf(RELEASE + 5, pixelL);
      shotPainter(none)(shot(), sink);
      const box = (c: number): Part => parts.find((p) => p.shape === 'box' && p.colour === c)!;
      const own = box(QUARREL.shaft), bright = box(palette.bright), rim = box(palette.rim);
      const brightPx = (bright.sy - own.sy) / 2 / pixelL, darkPx = (rim.sy - bright.sy) / 2 / pixelL;
      expect(brightPx).toBeCloseTo(Math.round(brightPx), 9);
      expect(darkPx).toBeCloseTo(Math.round(darkPx), 9);
      expect(Math.round(darkPx)).toBeGreaterThanOrEqual(2);
      expect(Math.round(brightPx)).toBeGreaterThanOrEqual(Math.max(2, Math.round(settingNumber('shot_rim_dark_L') / pixelL)));
    }
  });
});

describe('the way of a shot, read from the scene\'s item (src/contracts/world.ts, `from` and `flown`: with them `angle` says the missile\'s way)', () => {
  it('is the scene\'s own word where the scene has seen the missile, also where its two places meet (a picture at the very start of a tick) and for a painter that never drew it before: no pop to a round (RED before the build: the painter kept the way itself and a fresh one drew a round)', () => {
    const other = WAY + 1;
    const { sink, parts } = sinkOf(RELEASE + 6);
    shotPainter(none)(shot({ x2: AT.x, y2: AT.y, angle: other, from: { x: AT.x - 1, y: AT.y - 1 }, flown: 1 }), sink);
    expect(tris(parts).length).toBeGreaterThan(0);
    for (const p of tris(parts)) expect(p.rot).toBeCloseTo(other, 12);
    // and the scene's word is read before the item's two places: a way the places do not give
    const b = sinkOf(RELEASE + 6.5);
    shotPainter(none)(shot({ angle: other, from: { x: AT.x - 1, y: AT.y - 1 }, flown: 1 }), b.sink);
    for (const p of tris(b.parts)) expect(p.rot).toBeCloseTo(other, 12);
  });

  it('is the line from the place it was to its head on an item the scene has seen at no tick (no `from`, no `flown`: a state shown by hand)', () => {
    const a = sinkOf(RELEASE + 5);
    shotPainter(none)(shot(), a.sink);
    expect(tris(a.parts).length).toBeGreaterThan(0);
    for (const p of tris(a.parts)) expect(p.rot).toBeCloseTo(WAY, 12);
    const b = sinkOf(RELEASE + 5);
    shotPainter(none)(shot({ id: 10, x2: AT.x + STEP, y2: AT.y }), b.sink);
    for (const p of tris(b.parts)) expect(Math.abs(p.rot)).toBeCloseTo(Math.PI, 12);
  });

  it('is not told for a shot never seen with a way: it is drawn round, the collision disk itself with the two lines as its edge, lifted, over its shadow', () => {
    const { sink, parts, pics } = sinkOf(RELEASE);
    shotPainter(held)(shot({ x2: AT.x, y2: AT.y }), sink);
    expect(tris(parts)).toEqual([]);
    expect(pics).toEqual([]);
    expect(parts.every((p) => p.shape === 'disc')).toBe(true);
    const lift = settingNumber('shot_flight_height_L');
    const up = parts.filter((p) => p.y === AT.y - lift);
    expect(up.map((p) => p.colour)).toEqual([palette.rim, palette.bright, QUARREL.head]);
    // the fit holds by itself: the rim's outer edge is the disk's
    expect(up[0]!.sx).toBe(R);
    expect(up[1]!.sx).toBeLessThan(up[0]!.sx);
    expect(up[2]!.sx).toBeLessThan(up[1]!.sx);
    expect(parts.filter((p) => p.y === AT.y).length).toBe(QUARREL.shadowDiscs);
    // and the same by the function's own name
    const again = sinkOf(RELEASE);
    roundShot(shot({ x2: AT.x, y2: AT.y }), again.sink);
    expect(again.parts).toEqual(parts);
  });

  it('keeps nothing between two pictures: the same painter, after a shot with a way, draws round a shot with no way and no word of the scene (RED before the build: it remembered the way by the shot\'s id)', () => {
    const painter = shotPainter(none);
    painter(shot(), sinkOf(RELEASE + 5.5).sink);
    const b = sinkOf(RELEASE + 6);
    painter(shot({ x2: AT.x, y2: AT.y }), b.sink);
    expect(tris(b.parts)).toEqual([]);
  });

  it('has no memory in its file: no map, and neither of the two names of the memory it had (RED before the build)', () => {
    const source = readFileSync(fileURLToPath(new URL('../../../src/world/effects/shots.ts', import.meta.url)), 'utf8');
    expect(source).not.toMatch(/new Map|SHOTS_KEPT|shotFactsOf/);
  });
});

describe('the tail of a shot', () => {
  it('is as long as the scene\'s `flown` and never longer, up to the plan\'s length, from a fresh painter at every picture and however late the shot is first drawn (RED before the build: a shot first drawn late was given its whole tail)', () => {
    const most = settingNumber('shot_tail_len_L');
    const from = { x: AT.x, y: AT.y };
    let before = -1;
    for (let tick = 0; tick < 12; tick++) {
      const flown = STEP * (tick + 0.5);
      const head = { x: from.x + Math.cos(WAY) * flown, y: from.y + Math.sin(WAY) * flown };
      const was = { x: from.x + Math.cos(WAY) * STEP * tick, y: from.y + Math.sin(WAY) * STEP * tick };
      const s = sinkOf(RELEASE + 30 + tick + 0.5);
      shotPainter(none)(shot({ x: head.x, y: head.y, x2: was.x, y2: was.y, angle: WAY, from, flown }), s.sink);
      const len = tailLen(s.parts);
      expect(len).toBeLessThanOrEqual(flown + 1e-9);
      expect(len).toBeCloseTo(Math.min(most, flown), 9);
      expect(len).toBeGreaterThanOrEqual(before);
      before = len;
    }
    expect(before).toBeCloseTo(most, 9);
  });

  it('is whole on an item with no `flown` (a state shown by hand); it is the palette\'s core, fading to nothing, with no rim', () => {
    const { sink, parts } = sinkOf(RELEASE + 30);
    shotPainter(none)(shot(), sink);
    const t = tail(parts);
    expect(t.length).toBe(QUARREL.tailPieces);
    expect(tailLen(parts)).toBeCloseTo(settingNumber('shot_tail_len_L'), 9);
    for (let i = 1; i < t.length; i++) expect(t[i]!.alpha).toBeLessThan(t[i - 1]!.alpha);
    expect(t[0]!.alpha).toBeLessThanOrEqual(settingNumber('shot_tail_alpha'));
    // the tail lies under the lines: laid before the first of them
    const firstRim = parts.findIndex((p) => p.colour === palette.rim);
    expect(parts.indexOf(t.at(-1)!)).toBeLessThan(firstRim);
  });
});

describe('the shaft of an arrowed shot (the lead\'s ruling of Dec 5, 2026, 10:07 AM MT: "ONE figure (QUARREL.shaftWide)" for every arrowed shot, "your two scripts as its measure")', () => {
  const shaftOf = (size: number): Part => {
    const { sink, parts } = sinkOf(RELEASE + 5);
    shotPainter(none)(shot({ size }), sink);
    return parts.find((p) => p.shape === 'box' && p.colour === QUARREL.shaft)!;
  };

  it('is as broad as the one share of the disk\'s radius, whatever the disk, and narrower than the head and the vanes (broader, it reads as a bar)', () => {
    for (const size of [R, R * 2, R / 2]) expect(shaftOf(size).sy).toBeCloseTo(size * QUARREL.shaftWide, 12);
    expect(QUARREL.shaftWide).toBeLessThan(QUARREL.headWide);
    expect(QUARREL.shaftWide).toBeLessThan(QUARREL.vaneWide);
  });

  it('is built at a share the measure on sixteen ways passed in every window, for the Crossbowman\'s quarrel and for the Quarrelmaster\'s bolt (RED before the build: at the old share his bolt stood over the fit on one way of the wide window); NO PIXELS HERE: the sheet\'s script assets-src/fx-quarrel/ways16_measure.py is run again whenever the share or the shot\'s paint moves', () => {
    // the measure of the drawn stills (assets-src/fx-quarrel/ways16_measure.py): the rule of game-plan/BALANCE-feel.md,
    // `shot_fit_tolerance_L`, read on the picture; its numbers lie beside the sheet the lead ruled on
    for (const who of ['crossbowman', 'quarrelmaster']) {
      const file = fileURLToPath(new URL(`../../../assets-src/fx-quarrel/proof/ways16-${who}-measured.json`, import.meta.url));
      const measured = JSON.parse(readFileSync(file, 'utf8')) as { toleranceL: number; windows: Record<string, { shafts: Record<string, { passes: boolean; waysOver: number[] }> }> };
      expect(measured.toleranceL).toBe(settingNumber('shot_fit_tolerance_L'));
      const windows = Object.keys(measured.windows).sort();
      expect(windows).toEqual(['ipad', 'phoneSideways', 'phoneUpright', 'wide']);
      for (const w of windows) {
        const at = measured.windows[w].shafts[String(QUARREL.shaftWide)];
        expect(at, `${who}, ${w}: the share built was measured`).toBeDefined();
        expect(at.waysOver, `${who}, ${w}: the ways over the fit`).toEqual([]);
        expect(at.passes, `${who}, ${w}`).toBe(true);
      }
    }
  });
});

describe('the painter and the clock', () => {
  it('lays the same parts for the same item and the same moment, twice over and from a fresh painter: nothing of a clock, nothing random', () => {
    const one = sinkOf(RELEASE + 5.25), two = sinkOf(RELEASE + 5.25), three = sinkOf(RELEASE + 5.25);
    const painter = shotPainter(held);
    painter(shot(), one.sink);
    painter(shot(), two.sink);
    shotPainter(held)(shot(), three.sink);
    expect(two.parts).toEqual(one.parts);
    expect(three.parts).toEqual(one.parts);
    expect(three.pics).toEqual(one.pics);
  });

  it('lays nothing for a shot of no size', () => {
    const { sink, parts, pics } = sinkOf(RELEASE + 5);
    shotPainter(held)(shot({ size: 0 }), sink);
    expect(parts).toEqual([]);
    expect(pics).toEqual([]);
  });
});
