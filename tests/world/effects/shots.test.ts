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

  it('THE DISK SITS UNDER THE MIDDLE OF THE MISSILE, whatever its breadth and its way: the point leads the lifted disk by half the missile\'s length less the disk\'s radius and no more (BALANCE-feel.md l.203 "The disk sits under the middle of the missile, and a painted missile is at most `shot_body_max_len_L` long, so its tip leads the disk"; the boss roles\' builder\'s row of Dec 10, 2026, 12:52 AM MT: a knife\'s point seen beyond its mark\'s end at a wall)', () => {
    const lift = settingNumber('shot_flight_height_L'), most = settingNumber('shot_body_max_len_L');
    for (const r of [R, R * 1.25, R * 2]) for (const way of [0, Math.PI / 2, -Math.PI / 2, Math.PI, WAY]) {
      const { sink, parts } = sinkOf(RELEASE + 5);
      shotPainter(none)(shot({ size: r, angle: way, from: { x: AT.x - Math.cos(way) * 3, y: AT.y - Math.sin(way) * 3 }, flown: 3 } as Partial<WorldItem>), sink);
      const own = parts.filter((p) => OWN.includes(p.colour));
      const head = own.find((p) => p.shape === 'tri' && p.colour === QUARREL.head)!, shaft = own.find((p) => p.shape === 'box')!, vane = own.find((p) => p.shape === 'tri' && p.colour === QUARREL.vane)!;
      const along = (x: number, y: number): number => (x - AT.x) * Math.cos(way) + (y - (AT.y - lift)) * Math.sin(way);
      const across = (x: number, y: number): number => -(x - AT.x) * Math.sin(way) + (y - (AT.y - lift)) * Math.cos(way);
      // every part lies on the missile's axis through the lifted disk's middle
      for (const p of own) expect(across(p.x, p.y)).toBeCloseTo(0, 12);
      // the point and the nock stand as far before and behind the disk's middle: half the missile each way
      const point = along(head.x, head.y) + head.sx / 2, nock = Math.min(along(vane.x, vane.y) - vane.sx / 2, along(shaft.x, shaft.y) - shaft.sx / 2);
      expect(point).toBeCloseTo(-nock, 12);
      expect(point - nock).toBeLessThanOrEqual(most + 1e-12);
      // so the point leads the disk's own front by half the length less the radius: the same for a knife as for a bolt of one breadth
      expect(point - r).toBeCloseTo(most * QUARREL.len / 2 - r, 12);
    }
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

describe('the tail of a bolt of several pieces (WorldItem.boltPath of the contract\'s 1a9e8d12: the middle line of the one drawn thing, x then y in L, the mouth, each joint once, the far tip; the scene\'s 2533cafe: ONE shot, `flown` along that line; the lead\'s ruling of Dec 6, 2026, 1:00 PM MT, point 5)', () => {
  type Laid = Part & { p0: number | undefined; p1: number | undefined };
  const HEIGHT = settingNumber('shot_flight_height_L');
  const LEN = settingNumber('shot_body_max_len_L') * QUARREL.len;
  const MOST = settingNumber('shot_tail_len_L');
  /** A bolt of three pieces by hand: the ways and the lengths are the test's own (a soft bend, then a hard one the other way). */
  const WAYS = [0.2, 0.8, -0.9];
  const LONG = [3, 2, 2.5];
  const MOUTH = { x: 1, y: 2 };
  const PLACES = [MOUTH];
  for (let k = 0; k < WAYS.length; k++) PLACES.push({ x: PLACES[k]!.x + Math.cos(WAYS[k]!) * LONG[k]!, y: PLACES[k]!.y + Math.sin(WAYS[k]!) * LONG[k]! });
  const STARTS = [0, LONG[0]!, LONG[0]! + LONG[1]!];
  const PATH = PLACES.flatMap((p) => [p.x, p.y]);
  const pieceAt = (s: number): number => (s < STARTS[1]! ? 0 : s < STARTS[2]! ? 1 : 2);
  /** The place on the line `s` L from the mouth, and the piece it lies on. */
  const along = (s: number, k = pieceAt(s)): { x: number; y: number; k: number } => ({ x: PLACES[k]!.x + Math.cos(WAYS[k]!) * (s - STARTS[k]!), y: PLACES[k]!.y + Math.sin(WAYS[k]!) * (s - STARTS[k]!), k });
  /** The word of this test for an item that carries no list at all (an `undefined` handed here would be taken for the list left out, and the bent one laid). */
  const NO_LIST = Symbol('no list');
  const bolt = (flown: number, list: unknown = PATH): WorldItem => {
    const head = along(flown), was = along(Math.max(0, flown - STEP));
    const it = shot({ x: head.x, y: head.y, x2: was.x, y2: was.y, angle: WAYS[head.k]!, from: MOUTH, flown });
    return (list === NO_LIST ? it : { ...it, boltPath: list }) as WorldItem;
  };
  const laid = (item: WorldItem): Laid[] => {
    const parts: Laid[] = [];
    const sink = {
      now: RELEASE + 30,
      add: (shape: string, x: number, y: number, sx: number, sy: number, rot: number, colour: number, alpha: number, p0?: number, p1?: number) => { parts.push({ shape, x, y, sx, sy, rot, colour, alpha, p0, p1 }); },
      picture: () => undefined,
    };
    shotPainter(none)(item, sink as unknown as WorldSink);
    return parts;
  };
  const boxes = (p: Laid[]): Laid[] => p.filter((x) => x.shape === 'box' && x.colour === palette.core);
  const turns = (p: Laid[]): Laid[] => p.filter((x) => x.shape === 'sector');
  /** Where a drawn place lies by the line: lowered to the ground, its length from the mouth along the piece `k` and how far beside it. */
  const byPiece = (x: number, y: number, k: number): { s: number; off: number } => {
    const dx = x - PLACES[k]!.x, dy = y + HEIGHT - PLACES[k]!.y, c = Math.cos(WAYS[k]!), s = Math.sin(WAYS[k]!);
    return { s: STARTS[k]! + dx * c + dy * s, off: -dx * s + dy * c };
  };
  /** The piece a box lies on: the one it is turned along (the three ways differ). */
  const pieceOf = (b: Laid): number => WAYS.findIndex((w) => Math.abs(Math.sin(b.rot - w)) < 1e-9 && Math.cos(b.rot - w) > 0);
  const ends = (b: Laid): { k: number; far: number; near: number; off: number } => {
    const k = pieceOf(b);
    const m = byPiece(b.x, b.y, Math.max(0, k));
    return { k, far: m.s - b.sx / 2, near: m.s + b.sx / 2, off: m.off };
  };
  const close = (a: Laid[], b: Laid[]): void => {
    expect(a.length).toBe(b.length);
    for (let i = 0; i < a.length; i++) {
      expect(a[i]!.shape).toBe(b[i]!.shape);
      expect(a[i]!.colour).toBe(b[i]!.colour);
      for (const f of ['x', 'y', 'sx', 'sy', 'alpha'] as const) expect(a[i]![f]).toBeCloseTo(b[i]![f], 9);
      expect(Math.cos(a[i]!.rot - b[i]!.rot)).toBeCloseTo(1, 12);
    }
  };
  /** Where the tail begins, by the build's own rule: at the nock, or at the last joint the missile stands across. */
  const startOf = (flown: number): number => {
    const joint = STARTS.filter((s, k) => k > 0 && s < flown).at(-1);
    return joint !== undefined && joint > flown - LEN / 2 ? joint : flown - LEN / 2;
  };

  it('is laid as with no list, part for part, while its whole reach lies on one piece: a list of one piece, a bent list before its first joint, and well past a joint', () => {
    close(laid(bolt(1.2, PATH.slice(0, 4))), laid(bolt(1.2, NO_LIST)));
    close(laid(bolt(1.2)), laid(bolt(1.2, NO_LIST)));
    close(laid(bolt(STARTS[1]! + 1)), laid(bolt(STARTS[1]! + 1, NO_LIST)));
    close(laid(bolt(0.1)), laid(bolt(0.1, NO_LIST)));
  });

  it('BENDS WITH THE LINE: past a joint by less than it reaches, every part of it lies on the line, turned along the piece it lies on, and none crosses the joint (RED before the build: straight behind the missile, it left the line at the joint)', () => {
    for (const joint of [1, 2]) {
      const flown = STARTS[joint]! + 0.4;
      const t = boxes(laid(bolt(flown)));
      const on = new Set<number>();
      for (const b of t) {
        const e = ends(b);
        expect(e.k, `a part turned ${b.rot} lies along no piece`).toBeGreaterThanOrEqual(0);
        on.add(e.k);
        expect(Math.abs(e.off)).toBeLessThan(1e-9);
        expect(e.far).toBeGreaterThanOrEqual(STARTS[e.k]! - 1e-9);
        expect(e.near).toBeLessThanOrEqual(STARTS[e.k]! + LONG[e.k]! + 1e-9);
      }
      expect([...on].sort()).toEqual([joint - 1, joint]);
    }
  });

  it('reaches back along the line the plan\'s length and no more, from the nock, and from the joint while the missile stands across it (RED before the build)', () => {
    for (const flown of [STARTS[1]! + 0.1, STARTS[1]! + 0.4, STARTS[1]! + 0.6, STARTS[2]! + 0.05, STARTS[2]! + 0.3, STARTS[2]! + 0.69]) {
      const t = boxes(laid(bolt(flown))).map(ends);
      const start = startOf(flown);
      expect(Math.min(...t.map((e) => e.far))).toBeCloseTo(start - MOST, 9);
      // no straight part of it before the place it begins (a turn's pull back may leave it short of that place, never past it)
      expect(Math.max(...t.map((e) => e.near))).toBeLessThanOrEqual(start + 1e-9);
      expect(t.reduce((sum, e) => sum + e.near - e.far, 0)).toBeLessThanOrEqual(MOST + 1e-9);
    }
  });

  // RESTATED BEFORE THE BUILD (the first form asked a part of the tail at every place within its breadth beside the line,
  // also round the joint; that shape is no shape straight parts and one round part can lay without painting a corner
  // twice): a bend is turned ABOUT ITS INNER CORNER, so within the turn's own stretch of the line the outer corner is
  // rounded off and the inner side belongs to the neighbour; there the middle line alone is asked for paint, and the
  // next test asks that the round part's two sides are the ends of the straight parts it joins. Nowhere twice, as before.
  it('IS PAINTED ONCE ROUND A BEND AND HAS NO HOLE: every place within its breadth along its reach lies in one part of it, to within one step of its own taper; within a turn\'s own stretch the middle line does (RED before the build)', () => {
    const inBox = (b: Laid, x: number, y: number, grow: number): boolean => {
      const dx = x - b.x, dy = y - b.y, c = Math.cos(b.rot), s = Math.sin(b.rot);
      return Math.abs(dx * c + dy * s) <= b.sx / 2 + grow && Math.abs(-dx * s + dy * c) <= b.sy / 2 + grow;
    };
    const inTurn = (t: Laid, x: number, y: number, grow: number): boolean => {
      const dx = x - t.x, dy = y - t.y, d = Math.hypot(dx, dy);
      if (d > t.sx + grow) return false;
      if (d <= Math.abs(grow)) return grow > 0;
      const a = Math.abs(Math.atan2(Math.sin(Math.atan2(dy, dx) - t.rot), Math.cos(Math.atan2(dy, dx) - t.rot)));
      // the two straight sides, grown or shrunk by the same hair as the round
      return d * Math.sin(Math.max(0, a - (t.p0 ?? 0))) <= grow || (a <= (t.p0 ?? 0) && d * Math.sin((t.p0 ?? 0) - a) >= -grow);
    };
    for (const flown of [STARTS[1]! + 0.02, STARTS[1]! + 0.3, STARTS[1]! + 0.45, STARTS[1]! + 0.62, STARTS[2]! + 0.02, STARTS[2]! + 0.3, STARTS[2]! + 0.5, STARTS[2]! + 0.66]) {
      const parts = laid(bolt(flown));
      const t = boxes(parts), round = turns(parts);
      for (const r of round) expect(r.colour).toBe(palette.core);
      const hair = (t[0]!.sy * (1 - QUARREL.tailEndWide)) / QUARREL.tailPieces;
      const start = startOf(flown), end = start - MOST;
      const measured = t.map((b) => ({ b, e: ends(b) }));
      let asked = 0;
      for (let s = end + 2 * hair; s < start - 2 * hair; s += 0.0037) {
        const k = pieceAt(s);
        // the breadth there: that of the part whose stretch of the line holds the place, or of the nearest one
        let best = measured[0]!, gap = Infinity;
        for (const m of measured) {
          if (m.e.k !== k) continue;
          const g = s < m.e.far ? m.e.far - s : s > m.e.near ? s - m.e.near : 0;
          if (g < gap) { gap = g; best = m; }
        }
        const half = best.b.sy / 2 - hair;
        const p = along(s, k);
        // within the stretch of the line a turn takes (the breadth's half times the tangent of half the bend, each side of the joint)
        const inTurnStretch = [1, 2].some((j) => Math.abs(s - STARTS[j]!) <= (t[0]!.sy / 2 + hair) * Math.tan(Math.abs(WAYS[j]! - WAYS[j - 1]!) / 2) + hair);
        for (const f of [-1, -0.5, 0, 0.5, 1]) {
          const x = p.x - Math.sin(WAYS[k]!) * half * f, y = p.y + Math.cos(WAYS[k]!) * half * f - HEIGHT;
          const cover = t.filter((b) => inBox(b, x, y, hair)).length + round.filter((r) => inTurn(r, x, y, hair)).length;
          const twice = t.filter((b) => inBox(b, x, y, -hair)).length + round.filter((r) => inTurn(r, x, y, -hair)).length;
          if (f === 0 || !inTurnStretch) expect(cover, `flown ${flown}: a hole ${s} L from the mouth, ${f} of the half breadth to the side`).toBeGreaterThanOrEqual(1);
          expect(twice, `flown ${flown}: painted twice ${s} L from the mouth, ${f} of the half breadth to the side`).toBeLessThanOrEqual(1);
          asked++;
        }
      }
      expect(asked).toBeGreaterThan(400);
    }
  });

  it('turns the bend with ONE round part of the tail\'s own colour and paint there, laid under the missile\'s lines, and adds no line of the mark\'s two colours along it or across a joint (the marks painter\'s bound of Dec 6, 2026, 2:48 PM MT) (RED before the build: no part at the bend)', () => {
    const flown = STARTS[1]! + 0.4;
    const parts = laid(bolt(flown)), plain = laid(bolt(flown, NO_LIST));
    const round = turns(parts);
    expect(round.length).toBe(1);
    const r = round[0]!;
    expect(r.colour).toBe(palette.core);
    expect(r.p0).toBeCloseTo(Math.abs(WAYS[1]! - WAYS[0]!) / 2, 9);
    expect(r.p1 ?? 0).toBe(0);
    const t = boxes(parts);
    expect(r.alpha).toBeLessThanOrEqual(Math.max(...t.map((b) => b.alpha)));
    expect(r.alpha).toBeGreaterThanOrEqual(Math.min(...t.map((b) => b.alpha)));
    // as broad as the tail there: its round reaches the tail's two edges and no further
    expect(r.sx).toBeLessThanOrEqual(t[0]!.sy + 1e-9);
    expect(r.sx).toBeGreaterThanOrEqual(t.at(-1)!.sy - 1e-9);
    // IT TURNS ABOUT THE BEND'S INNER CORNER: its point is the inner end corner of the straight part before the joint
    // and of the one after it, its two sides are their end edges, and its round reaches the tail's outer edge
    const bend = WAYS[1]! - WAYS[0]!, inner = Math.sign(bend);
    const pull = (r.sx / 2) * Math.tan(Math.abs(bend) / 2);
    const before = t.map(ends).filter((e) => e.k === 0), after = t.map(ends).filter((e) => e.k === 1);
    expect(Math.max(...before.map((e) => e.near))).toBeCloseTo(STARTS[1]! - pull, 9);
    expect(Math.min(...after.map((e) => e.far))).toBeCloseTo(STARTS[1]! + pull, 9);
    for (const [k, at] of [[0, STARTS[1]! - pull], [1, STARTS[1]! + pull]] as const) {
      const c = byPiece(r.x, r.y, k);
      expect(c.s).toBeCloseTo(at, 9);
      expect(c.off).toBeCloseTo((inner * r.sx) / 2, 9);
    }
    expect(Math.cos(r.rot - (WAYS[0]! + bend / 2 - (inner * Math.PI) / 2))).toBeCloseTo(1, 12);
    const firstRim = parts.findIndex((p) => p.colour === palette.rim);
    expect(parts.indexOf(r)).toBeLessThan(firstRim);
    for (const c of [palette.rim, palette.bright]) expect(parts.filter((p) => p.colour === c).length).toBe(plain.filter((p) => p.colour === c).length);
    // the missile, its lines and its shadow are those of a shot with no list
    close(parts.filter((p) => p.colour !== palette.core), plain.filter((p) => p.colour !== palette.core));
  });

  it('never throws and lays the tail as with no list where the list is no list of places, holds a piece of no length, or is not the line the head stands on', () => {
    const flown = STARTS[1]! + 0.4;
    const plain = laid(bolt(flown, NO_LIST));
    const far = PATH.map((v, i) => (i % 2 === 0 ? v + 40 : v));
    close(laid({ ...bolt(flown, NO_LIST), boltPath: undefined } as unknown as WorldItem), plain);
    for (const list of ['line', 7, null, [], [1, 2], [1, 2, 3], PATH.slice(0, 5), PATH.map((v, i) => (i === 3 ? Number.NaN : v)), PATH.map((v, i) => (i === 2 ? 'x' : v)), [...PATH.slice(0, 4), ...PATH.slice(2)], far]) {
      close(laid(bolt(flown, list)), plain);
    }
  });

  it('never throws on a line that turns back on itself or whose pieces are too short to round: straight parts alone there, every number finite', () => {
    const back = [0, 0, 2, 0, 0.5, 0.0001];
    const short = [0, 0, 2, 0, 2.01, 0.02, 2.02, 0, 4, 0.3];
    for (const [list, flown, x, y, way] of [[back, 2.3, 1.7, 0.0001 * (0.3 / 1.5), Math.PI], [short, 2.3, 2 + 0.26, 0.04, 0.15]] as const) {
      const parts = laid({ ...shot({ x, y, x2: x, y2: y, angle: way, from: { x: 0, y: 0 }, flown }), boltPath: list } as unknown as WorldItem);
      expect(boxes(parts).length).toBeGreaterThan(0);
      for (const p of parts) for (const f of ['x', 'y', 'sx', 'sy', 'rot', 'alpha'] as const) expect(Number.isFinite(p[f])).toBe(true);
    }
    const parts = laid({ ...shot({ x: 1.7, y: 0, x2: 1.8, y2: 0, angle: Math.PI, from: { x: 0, y: 0 }, flown: 2.3 }), boltPath: back } as unknown as WorldItem);
    expect(turns(parts).length).toBe(0);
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
