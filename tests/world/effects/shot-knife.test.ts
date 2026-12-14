// THE RUNNER'S KNIFE IN ITS LANE (src/world/effects/shots.ts, shotPainter and KNIFE; the lead's fx87 and fx133:
// "the next weapon or effect of your list that the game still draws as a stand-in"; my row of Dec 5, 2026: "every
// enemy's shot that is no quarrel flies as the Crossbowman's arrow ... the Runner's knives at level 6 are the first
// a player meets that are wrong", kit/FAULTS.md "one thing reads as another").
// What the item says since the contract's ct86 (src/contracts/world.ts, WorldItem.by): "on kind `shot` the item
// says which missile it is ... the id of the data of the body that loosed the missile".
// The plan: game-plan/BALANCE-feel.md l.196 to l.207, "The shot in flight" (the two lines outside the missile's
// own outline, the tail, the shadow, the fit); kit card R2, Knife Flick: "the knives fly. Hit each."; the fox
// "three knives fanned between its fingers".
// The leg before the release lays the pack's painted knife (strays.ts, flickLeg): a knife that becomes a crossbow's
// quarrel on the tick it begins to hurt is a pop and one thing read as another.
// The numbers of the items are the test's own or read by name from the data; none of the game is typed here.
import { describe, expect, it } from 'vitest';
import type { WorldItem, WorldSink } from '../../../src/contracts/world';
import { kitCardNumber, settingNumber } from '../../../src/data/index';
import catalogue from '../../../src/data/catalogue.json';
import { KNIFE, PAINTED, QUARREL, THORN, THROWN, shotPainter } from '../../../src/world/effects/shots';
import { LEG_KNIFE, flickLeg } from '../../../src/world/effects/strays';
import type { FrameBook } from '../../../src/world/effects/steel';
import { paintNumbers } from '../../../src/world/marks/numbers';

type Part = { shape: string; x: number; y: number; sx: number; sy: number; rot: number; colour: number; alpha: number };
type Pic = { frame: string; x: number; y: number; sx: number; sy: number; rot: number; tint: number; alpha: number };

/** The body that throws the knives: the id of the data the scene writes into `by` (kinds.ts, bodyLook). */
const FOX = 'enemy_la1_fox_plunder_rider';
const BOWMAN = 'enemy_la1_brigand_crossbowman';
/** The knife's disk as the rules lay it: half the card's breadth of a line (runner.ts, startFlick, flownPart). */
const R = kitCardNumber('R2', 'Tell', 'wide_L') / 2;
/** The test's own: a ground place, a way neither along x nor along y, a way flown past the tail's whole length. */
const AT = { x: 4, y: -3 };
const WAY = 0.6;
const FLOWN = 3;
/** The frames as the pack holds them today (public/assets/common/pack.json, read Dec 11, 2026): the test's own copy of two sizes in L, each a hair's breadth off; the painter reads the book, never these. */
const KNIFE_FRAME = { wL: 0.500266, hL: 0.097977, ax: 0.5, ay: 0.5 };
const QUARREL_FRAME = { wL: 0.5005, hL: 0.086543, ax: 0.5, ay: 0.5 };

function shot(over: Partial<WorldItem> = {}, way: number = WAY): WorldItem {
  return {
    kind: 'shot', id: 9, x: AT.x, y: AT.y, x2: AT.x - Math.cos(way) * 0.15, y2: AT.y - Math.sin(way) * 0.15, size: R, size2: 0, angle: way, arc: 0, facing: 1,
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

/** A pack that holds both pieces (the game's of today) and one that holds the quarrel alone (a pack before the knife was packed). */
const both: FrameBook = (name) => (name === LEG_KNIFE ? KNIFE_FRAME : name === PAINTED ? QUARREL_FRAME : null) as ReturnType<FrameBook>;
const quarrelOnly: FrameBook = (name) => (name === PAINTED ? QUARREL_FRAME : null) as ReturnType<FrameBook>;

const palette = paintNumbers().palette;
const LINES = [palette.rim, palette.bright] as number[];
const DANGER = [palette.rim, palette.bright, palette.core] as number[];
const lift = settingNumber('shot_flight_height_L');

/** Where a place lies from the lifted disk's middle, along the shot's way and across it. */
function frame(way: number): { along: (x: number, y: number) => number; across: (x: number, y: number) => number } {
  const cx = AT.x, cy = AT.y - lift;
  return {
    along: (x, y) => (x - cx) * Math.cos(way) + (y - cy) * Math.sin(way),
    across: (x, y) => -(x - cx) * Math.sin(way) + (y - cy) * Math.cos(way),
  };
}

/**
 * How far a place lies from a laid part, 0 inside it (src/scenes/level/shapes.ts: `box` the unit square about its
 * middle; `tri` the unit triangle with its point at half a length before its middle and its base at half a length
 * behind it, a whole breadth broad), each scaled by its two sizes and turned by its `rot` about its own place.
 */
function farFrom(p: Part, x: number, y: number): number {
  const cos = Math.cos(p.rot), sin = Math.sin(p.rot);
  const u = (x - p.x) * cos + (y - p.y) * sin, v = -(x - p.x) * sin + (y - p.y) * cos;
  if (p.shape === 'box') return Math.hypot(Math.max(0, Math.abs(u) - p.sx / 2), Math.max(0, Math.abs(v) - p.sy / 2));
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

describe('whose missile a shot is, by the scene\'s word `by` (src/contracts/world.ts, WorldItem.by)', () => {
  it('names the knife for the body that throws knives, a body of the data, and for no other (the three bodies of fx141 name pieces of their own: tests/world/effects/shot-thrown.test.ts)', () => {
    const ids = JSON.stringify(catalogue);
    expect(Object.keys(THROWN).filter((id) => THROWN[id] === LEG_KNIFE)).toEqual([FOX]);
    expect(THROWN[FOX]).toBe(LEG_KNIFE);
    for (const id of Object.keys(THROWN)) expect(ids).toContain(`"${id}"`);
  });

  it('THE RUNNER\'S SHOT IS THE KNIFE: the pack\'s painted knife once, at its own size, untinted, turned along its way, at the flight height over its ground point, and no quarrel (RED before the build: the quarrel of the Crossbowman)', () => {
    const { sink, pics } = sinkOf();
    shotPainter(both)(shot({ by: FOX } as Partial<WorldItem>), sink);
    expect(pics.map((p) => p.frame)).toEqual([LEG_KNIFE]);
    const pic = pics[0]!;
    expect([pic.sx, pic.sy]).toEqual([KNIFE_FRAME.wL, KNIFE_FRAME.hL]);
    expect(pic.tint).toBe(0xffffff);
    expect(pic.alpha).toBe(1);
    expect(pic.rot).toBeCloseTo(WAY, 12);
    expect(pic.x).toBeCloseTo(AT.x, 12);
    expect(pic.y).toBeCloseTo(AT.y - lift, 12);
  });

  it('NO POP AT THE RELEASE: the knife in the lane is the leg\'s knife of the tick before, the same frame at the same size, as high over the ground and turned along its way (RED before the build)', () => {
    const lane = sinkOf(), leg = sinkOf();
    shotPainter(both)(shot({ by: FOX } as Partial<WorldItem>), lane.sink);
    // the leg's last picture: one knife on its root, flown along the same way (strays.ts, flickLeg)
    flickLeg(leg.sink, both, { id: 1, x: AT.x - Math.cos(WAY), y: AT.y - Math.sin(WAY), x2: AT.x, y2: AT.y, t: 1, size: R, count: 1, flightL: lift }, 'both');
    expect(leg.pics.length).toBe(1);
    const a = lane.pics[0]!, b = leg.pics[0]!;
    expect(a.frame).toBe(b.frame);
    expect([a.sx, a.sy]).toEqual([b.sx, b.sy]);
    expect(a.rot).toBeCloseTo(b.rot, 12);
    expect([a.x, a.y].map((v) => Math.round(v * 1e9))).toEqual([b.x, b.y].map((v) => Math.round(v * 1e9)));
  });

  it('every other shot is laid as before the word, part for part: the Crossbowman\'s, one of no shooter, one of a body this painter has no piece for', () => {
    const plain = sinkOf();
    shotPainter(both)(shot(), plain.sink);
    expect(plain.pics.map((p) => p.frame)).toEqual([PAINTED]);
    for (const by of [BOWMAN, 'enemy_la1_ogre_knight', 'a body of no data']) {
      const s = sinkOf();
      shotPainter(both)(shot({ by } as Partial<WorldItem>), s.sink);
      expect(s.parts).toEqual(plain.parts);
      expect(s.pics).toEqual(plain.pics);
    }
  });

  it('where the pack holds no knife the Runner\'s shot is the arrow with the quarrel, as before the word (a stand-in, said): never a missile with no picture', () => {
    const plain = sinkOf(), fox = sinkOf();
    shotPainter(quarrelOnly)(shot(), plain.sink);
    shotPainter(quarrelOnly)(shot({ by: FOX } as Partial<WorldItem>), fox.sink);
    expect(fox.parts).toEqual(plain.parts);
    expect(fox.pics).toEqual(plain.pics);
  });
});

describe('the knife as a shot in flight (game-plan/BALANCE-feel.md l.196 to l.207)', () => {
  const laid = (way: number = WAY, pixelL?: number): ReturnType<typeof sinkOf> => {
    const s = sinkOf(pixelL);
    shotPainter(both)(shot({ by: FOX } as Partial<WorldItem>, way), s.sink);
    return s;
  };
  const own = (parts: Part[]): Part[] => parts.filter((p) => p.colour === KNIFE.steel);

  it('keeps a shot\'s shadow, its tail in the palette\'s core and its two lines, the dark rim under the bright line, both under the knife\'s own paint and the picture last of all (l.199 to l.201)', () => {
    const { parts, order } = laid();
    const shadow = parts.filter((p) => p.shape === 'disc');
    expect(shadow.length).toBe(QUARREL.shadowDiscs);
    for (const d of shadow) expect([d.x, d.y]).toEqual([AT.x, AT.y]);
    const tail = parts.filter((p) => p.colour === palette.core);
    expect(tail.length).toBe(QUARREL.tailPieces);
    expect(tail.reduce((sum, p) => sum + p.sx, 0)).toBeCloseTo(settingNumber('shot_tail_len_L'), 9);
    const last = (c: number): number => Math.max(...parts.map((p, i) => (p.colour === c ? i : -1)));
    const first = (c: number): number => parts.findIndex((p) => p.colour === c);
    expect(first(palette.rim)).toBeGreaterThan(last(palette.core));
    expect(first(palette.bright)).toBeGreaterThan(last(palette.rim));
    expect(first(KNIFE.steel)).toBeGreaterThan(last(palette.bright));
    expect(order[order.length - 1]).toBe('picture');
    expect(order.filter((o) => o === 'picture').length).toBe(1);
  });

  it('carries no danger colour on the knife\'s own paint (l.200 "The painted missile itself carries no danger colour")', () => {
    expect(DANGER).not.toContain(KNIFE.steel);
    const { parts } = laid();
    expect(own(parts).length).toBeGreaterThan(0);
  });

  it('THE LINES STAND ROUND A KNIFE AND NOT ROUND AN ARROW: the outline they are laid about lies on the knife\'s axis, inside the painted piece\'s own length and breadth, a point before and no vanes behind (RED before the build: the arrow\'s head and vanes, broader than the knife)', () => {
    for (const way of [0, WAY, Math.PI / 2, -2.2]) {
      const { parts } = laid(way);
      const f = frame(way);
      const o = own(parts);
      for (const p of o) {
        expect(f.across(p.x, p.y)).toBeCloseTo(0, 12);
        expect(p.rot).toBeCloseTo(way, 12);
        expect(p.sy).toBeLessThanOrEqual(KNIFE_FRAME.hL + 1e-12);
        expect(f.along(p.x, p.y) + p.sx / 2).toBeLessThanOrEqual(KNIFE_FRAME.wL / 2 + 1e-12);
        expect(f.along(p.x, p.y) - p.sx / 2).toBeGreaterThanOrEqual(-KNIFE_FRAME.wL / 2 - 1e-12);
      }
      // one point, and it leads: the blade's; nothing behind the middle comes to a point or spreads as a vane does
      const tris = o.filter((p) => p.shape === 'tri');
      expect(tris.length).toBe(1);
      expect(f.along(tris[0]!.x, tris[0]!.y) + tris[0]!.sx / 2).toBeCloseTo(Math.min(KNIFE_FRAME.wL, settingNumber('shot_body_max_len_L')) / 2, 9);
      // the grip behind the guard is narrower than the blade before it
      const behind = o.filter((p) => f.along(p.x, p.y) + p.sx / 2 < 0), before = o.filter((p) => f.along(p.x, p.y) - p.sx / 2 >= 0);
      expect(behind.length).toBeGreaterThan(0);
      expect(Math.max(...behind.map((p) => p.sy))).toBeLessThan(Math.max(...before.map((p) => p.sy)));
    }
  });

  it('is no longer than the plan\'s most, and the disk sits under its middle: its point and its butt as far before and behind the lifted disk\'s middle (l.203)', () => {
    const most = settingNumber('shot_body_max_len_L');
    for (const way of [0, WAY, Math.PI]) {
      const { parts } = laid(way);
      const f = frame(way);
      const o = own(parts);
      const point = Math.max(...o.map((p) => f.along(p.x, p.y) + p.sx / 2)), butt = Math.min(...o.map((p) => f.along(p.x, p.y) - p.sx / 2));
      expect(point - butt).toBeLessThanOrEqual(most + 1e-12);
      expect(point).toBeCloseTo(-butt, 9);
    }
  });

  it('THE FIT (l.203: every point of the disk lies within `shot_fit_tolerance_L` of the shot, missile or lines): on sixteen ways, in L and at the four windows\' pixels, no place of the lifted disk lies farther from the knife\'s outline and its two lines', () => {
    const allowed = settingNumber('shot_fit_tolerance_L');
    // the test's own: pixels a L about the four windows' (the wide window's 106.67 read from a still's facts; the others near the phones' and the iPad's), and none
    for (const pixelL of [undefined, 1 / 106.67, 1 / 64, 1 / 97, 1 / 131]) {
      let worst = 0;
      for (let w = 0; w < 16; w++) {
        const way = (w / 16) * Math.PI * 2;
        const { parts } = laid(way, pixelL);
        const shotParts = parts.filter((p) => LINES.includes(p.colour) || p.colour === KNIFE.steel);
        for (let ring = 0; ring <= 6; ring++) for (let a = 0; a < 48; a++) {
          const d = (R * ring) / 6, ang = (a / 48) * Math.PI * 2;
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
      // the guard: the broadest box of each colour
      const broadest = (c: number): Part => parts.filter((p) => p.shape === 'box' && p.colour === c).sort((p, q) => q.sy - p.sy)[0]!;
      const o = broadest(KNIFE.steel), bright = broadest(palette.bright), rim = broadest(palette.rim);
      const brightPx = (bright.sy - o.sy) / 2 / pixelL, darkPx = (rim.sy - bright.sy) / 2 / pixelL;
      expect(brightPx).toBeCloseTo(Math.round(brightPx), 9);
      expect(darkPx).toBeCloseTo(Math.round(darkPx), 9);
      expect(Math.round(darkPx)).toBeGreaterThanOrEqual(2);
      expect(Math.round(brightPx)).toBeGreaterThanOrEqual(Math.max(2, Math.round(settingNumber('shot_rim_dark_L') / pixelL)));
    }
  });

  it('does not spin, pulse or flash (l.202 "Nothing in the shot pulses or flashes"): the same parts at any moment of the scene\'s clock, twice over and from a fresh painter', () => {
    const at = (now: number, painter = shotPainter(both)): { parts: Part[]; pics: Pic[] } => {
      const s = sinkOf();
      (s.sink as unknown as { now: number }).now = now;
      painter(shot({ by: FOX } as Partial<WorldItem>), s.sink);
      return { parts: s.parts, pics: s.pics };
    };
    const one = shotPainter(both);
    expect(at(105, one)).toEqual(at(105, one));
    expect(at(105)).toEqual(at(999));
  });

  it('lays nothing for a knife of no size', () => {
    const { sink, parts, pics } = sinkOf();
    shotPainter(both)(shot({ by: FOX, size: 0 } as Partial<WorldItem>), sink);
    expect(parts.length + pics.length).toBe(0);
  });
});

// ROW O2569 (the keeper's deal of Dec 13, 2026; seen by floor reader 7 on the boss roles' sheet, Knife Flick, level 6 of Land 1: "the knife's
// painted point 14 px beyond its mark's end, over the ring wall"). The rules end a knife's line at the first wall and lay nothing of it beyond
// the end (src/sim/boss/runner.ts, startFlick, toFirstWall; role.ts, boltOn: the far cap's rim is the line's end), so on its last tick the
// disk's edge stands on the wall's face and a knife whose middle is on the disk (BALANCE-feel.md l.203) leads it over the wall by the plan's
// own "0.14 L at most". The scene says the end since its word `lineEnd` (src/contracts/world.ts, WorldItem.lineEnd: the lead's scene250 of
// Dec 13, 2026, 5:52 PM MT; the scene's builder's yes of 5:51 PM MT): "the farthest place of the hazard's printed line along the missile's way".
describe('a thrown piece at the end of its line (the keeper\'s row O2569; src/contracts/world.ts, WorldItem.lineEnd)', () => {
  const most = settingNumber('shot_body_max_len_L');
  /** How far the knife's painted point stands before the disk's middle where nothing holds it: the farther of its figure's point and its picture's front. */
  const LEAD = Math.max(Math.min(KNIFE_FRAME.wL, most) / 2, KNIFE_FRAME.wL * (1 - KNIFE_FRAME.ax));
  const WAYS = [0, WAY, Math.PI];
  /** The test's own: ends of the line before the knife's ground point along its way, each short of the unheld point: the disk's edge on the end (the row's still: the last tick), and halfway from there to the point. */
  const SHORT = [R, (R + LEAD) / 2];
  const own = (parts: Part[]): Part[] => parts.filter((p) => p.colour === KNIFE.steel);

  /** The Runner's knife laid with the line's end `end` L before its ground point along its way; `null`: the item says no end. */
  function held(end: number | null, way: number, over: Partial<WorldItem> = {}): ReturnType<typeof sinkOf> {
    const s = sinkOf();
    const lineEnd = end === null ? undefined : { x: AT.x + Math.cos(way) * end, y: AT.y + Math.sin(way) * end };
    shotPainter(both)(shot({ by: FOX, lineEnd, ...over } as Partial<WorldItem>, way), s.sink);
    return s;
  }
  /** The foremost painted place of the knife along its way, from the lifted disk's middle: its figure's point or its picture's front. */
  function front(s: ReturnType<typeof sinkOf>, way: number): number {
    const f = frame(way), pic = s.pics[0]!;
    return Math.max(...own(s.parts).map((p) => f.along(p.x, p.y) + p.sx / 2), f.along(pic.x, pic.y) + pic.sx * (1 - KNIFE_FRAME.ax));
  }

  it('THE POINT STANDS ON THE END OF ITS LINE AND NO FARTHER, and no farther back than that (RED before the cure: the point leads the disk\'s middle by half the knife, over the wall)', () => {
    for (const way of WAYS) {
      expect(front(held(null, way), way)).toBeCloseTo(LEAD, 9);
      for (const end of SHORT) expect(front(held(end, way), way), `way ${way}, the end ${end} L before the ground point`).toBeCloseTo(end, 9);
    }
  });

  it('it is drawn straight back along its way, whole: the picture, the knife\'s own paint, the two lines and the tail by the same length, each part as it was; the shadow stays on the ground point (BALANCE-feel.md l.198, "The shadow marks the ground point"; l.200, "the shadow is what can hit") (RED before the cure: nothing is drawn back)', () => {
    for (const way of WAYS) for (const end of SHORT) {
      const free = held(null, way), now = held(end, way);
      const back = LEAD - end, bx = Math.cos(way) * back, by = Math.sin(way) * back;
      expect(now.order).toEqual(free.order);
      expect(now.parts.length).toBe(free.parts.length);
      now.parts.forEach((p, i) => {
        const q = free.parts[i]!;
        expect([p.shape, p.colour, p.alpha]).toEqual([q.shape, q.colour, q.alpha]);
        expect(p.sx).toBeCloseTo(q.sx, 9);
        expect(p.sy).toBeCloseTo(q.sy, 9);
        expect(p.rot).toBeCloseTo(q.rot, 12);
        const shadow = q.shape === 'disc';
        expect(p.x, `part ${i}, ${q.shape}`).toBeCloseTo(shadow ? q.x : q.x - bx, 9);
        expect(p.y, `part ${i}, ${q.shape}`).toBeCloseTo(shadow ? q.y : q.y - by, 9);
      });
      const a = now.pics[0]!, b = free.pics[0]!;
      expect([a.frame, a.sx, a.sy, a.tint, a.alpha]).toEqual([b.frame, b.sx, b.sy, b.tint, b.alpha]);
      expect(a.rot).toBeCloseTo(b.rot, 12);
      expect(a.x).toBeCloseTo(b.x - bx, 9);
      expect(a.y).toBeCloseTo(b.y - by, 9);
    }
  });

  it('THE TAIL IS NEVER LAID BEHIND THE PLACE THE KNIFE LEFT (the painter\'s own law, src/world/effects/shots.ts, layTail: "never behind the place it left"; l.202 of the plan gives the length of the tail and is silent on it): on a flight shorter than the tail, a held knife\'s tail is shorter by what the knife is drawn back (RED before the cure)', () => {
    const tailLen = settingNumber('shot_tail_len_L');
    // the test's own: a way flown under the tail's whole length and over what the knife is drawn back
    const flown = Math.min(tailLen, LEAD) * 0.9;
    for (const way of WAYS) for (const end of SHORT) {
      const from = { x: AT.x - Math.cos(way) * flown, y: AT.y - Math.sin(way) * flown };
      const s = held(end, way, { from, flown } as Partial<WorldItem>);
      const tail = s.parts.filter((p) => p.colour === palette.core);
      expect(tail.reduce((sum, p) => sum + p.sx, 0), `way ${way}, the end ${end}`).toBeCloseTo(Math.max(0, flown - (LEAD - end)), 9);
    }
  });

  it('AS BEFORE THE WORD, part for part: where the item says no end, where the end lies at the point or before it, and where it lies behind the knife\'s middle (a state the rules do not lay)', () => {
    for (const way of WAYS) {
      const free = held(null, way);
      for (const end of [LEAD, LEAD + R, FLOWN, -R]) {
        const s = held(end, way);
        expect(s.parts, `way ${way}, the end ${end}`).toEqual(free.parts);
        expect(s.pics, `way ${way}, the end ${end}`).toEqual(free.pics);
      }
    }
  });

  it('EVERY THROWN PIECE IS HELD BY THE SAME LAW: the Thorn Archer\'s thorn, its picture\'s front on the end of its line (RED before the cure)', () => {
    // the test's own frame of a thorn, as long as the plan's most and anchored on its middle; the painter reads the book, never this
    const THORN_FRAME = { wL: most, hL: 0.1, ax: 0.5, ay: 0.5 };
    const book: FrameBook = (name) => (name === THORN ? THORN_FRAME : null) as ReturnType<FrameBook>;
    for (const way of WAYS) for (const end of [R, most / 4]) {
      const s = sinkOf();
      shotPainter(book)(shot({ by: 'enemy_la2_thorn_archer', lineEnd: { x: AT.x + Math.cos(way) * end, y: AT.y + Math.sin(way) * end } } as Partial<WorldItem>, way), s.sink);
      expect(s.pics.map((p) => p.frame)).toEqual([THORN]);
      const pic = s.pics[0]!;
      expect(frame(way).along(pic.x, pic.y) + pic.sx * (1 - THORN_FRAME.ax), `way ${way}, the end ${end}`).toBeCloseTo(end, 9);
    }
  });
});
