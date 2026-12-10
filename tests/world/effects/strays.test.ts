// THE RUNNER'S KNIVES ON THEIR LEG FROM THE HAND TO THE ROOT, AND THE CAMP LOOTER'S STRAY COINS, IN THE GAME
// (src/world/effects/strays.ts). The lead's rulings of Dec 5, 2026, 3:14 PM MT on the two draft sheets: "(1) YES,
// the legs length is the cards Strike time, 15 ticks, spent as the last ticks of the tell. (2) YES, the look both
// (the piece with its streak) ... (3) YES, the hand is his place on the legs first tick. (4) THE QUARREL STANDS IN
// for the build ... (5) THE STRAY COINS: YES as drawn, no take, four a burst, the size and the life as they are".
// The bodies' builder, 2:41 PM MT: "the coins fall behind him (he flees to his facing), never before his feet".
// The boss roles' builder, 2:43 PM MT: "the leg ENDS BY THE RELEASE (liveAt)"; "it hurts nothing; no hazard".
//
// Every part the painters ask of the sink is read back here. The numbers of the things are the test's own, none of
// the game; what the game reads by name is read here by the same name and never typed.
//
// NOT HELD HERE, OWED: that a stray coin is never laid over a pickup of the rules or a gem. The order of a picture's
// list is the scene's (src/scenes/level/model.ts); no list holds an item of the look `coin_stray` before the scene
// hands it, so the test is written on the scene's list when it does.
import { describe, expect, it } from 'vitest';
import type { WorldSink } from '../../../src/contracts/world';
import { kitCardDurationS, kitCardNumber, kitNumber, settingNumber } from '../../../src/data/index';
import { ticksOf } from '../../../src/sim/contract/ticks';
import { PACK, flickLegTicks, installEffects, strayCoinDropTicks, strayCoinLifeTicks, strayFacts } from '../../../src/world/effects/index';
import { COIN, LEG_KNIFE, LEG_PIECE, STRAY_KIND, STRAY_LOOKS, coinAt, coinStray, flickLeg, legAt, legPieceOf, strayPainter } from '../../../src/world/effects/strays';
import type { StrayItem } from '../../../src/world/effects/strays';
import type { FrameBook } from '../../../src/world/effects/steel';

type Part = { shape: string; x: number; y: number; sx: number; sy: number; rot: number; colour: number; alpha: number };
type Pic = { frame: string; x: number; y: number; sx: number; sy: number; rot: number; tint: number; alpha: number; add: boolean };

function sinkOf(now = 0): { sink: WorldSink; parts: Part[]; pics: Pic[] } {
  const parts: Part[] = [], pics: Pic[] = [];
  const sink = {
    now,
    add: (shape: string, x: number, y: number, sx: number, sy: number, rot: number, colour: number, alpha: number) => { parts.push({ shape, x, y, sx, sy, rot, colour, alpha }); },
    picture: (frame: string, x: number, y: number, sx: number, sy: number, rot: number, tint: number, alpha: number, _ax?: number, _ay?: number, add?: boolean) => { pics.push({ frame, x, y, sx, sy, rot, tint, alpha, add: add === true }); },
  };
  return { sink: sink as unknown as WorldSink, parts, pics };
}

/** The test's own size of the painted missile, in L. */
const PIECE = { wL: 0.5, hL: 0.12, ax: 0.5, ay: 0.5 };
const held: FrameBook = (name) => (name === LEG_PIECE ? PIECE : undefined);
const none: FrameBook = () => undefined;
/** The test's own things: a body's radius, a way, places, shares; none of the game. */
const R = 0.3;
const WAYS = [0, 0.7, 2.1, -1.2, Math.PI] as const;
const SHARES = [0, 0.05, 0.2, 0.28, 0.4, 0.46, 0.6, 0.72, 0.9, 1] as const;
const IDS = [1, 2, 3, 7, 41, 42, 1000, 99991] as const;
const SLACK = 1e-9;

const item = (o: Partial<StrayItem>): StrayItem => ({ id: 1, x: 0, y: 0, x2: 0, y2: 0, size: R, angle: 0, t: 0.5, ...o });

describe('the stray looks in the game: the lines of index.ts and what is read by name', () => {
  it('installEffects names one line a look on the kind burst, in every form, for the shared pack, and the shot\'s line is still the last (RED before the build: no line named a stray look)', () => {
    const lines: string[] = [];
    const n = installEffects({ paint: (pack, kind, look, form) => { lines.push([pack, kind, look, form].join('|')); }, frameInfo: none, ANY: '*' });
    expect(n).toBe(lines.length);
    expect(STRAY_KIND).toBe('burst');
    expect([...STRAY_LOOKS]).toEqual(['coin_stray', 'flick_leg']);
    expect(lines.filter((l) => l.includes('|coin_stray|') || l.includes('|flick_leg|'))).toEqual(STRAY_LOOKS.map((l) => `${PACK}|${STRAY_KIND}|${l}|*`));
    expect(lines.at(-1)).toBe(`${PACK}|shot|*|*`);
  });
  it('the leg\'s ticks are the Strike time of kit card R2 by its name (RULED 1), and the leg is never longer than the tell it ends', () => {
    expect(flickLegTicks()).toBe(Math.max(1, ticksOf(kitCardDurationS('R2', 'Strike'))));
    expect(flickLegTicks()).toBeLessThanOrEqual(ticksOf(kitCardNumber('R2', 'Tell', 'time_s')));
  });
  it('the coins of a burst and a coin\'s life come of the data\'s plunderer_burst_s by its name: four a burst (RULED 5), the first on its first tick, each drop inside the burst', () => {
    const burst = ticksOf(settingNumber('plunderer_burst_s'));
    const drops = strayCoinDropTicks();
    expect(drops).toHaveLength(COIN.aBurst);
    expect(COIN.aBurst).toBe(4);
    expect(drops[0]).toBe(0);
    for (let i = 1; i < drops.length; i++) expect(drops[i]!).toBeGreaterThan(drops[i - 1]!);
    expect(drops.at(-1)!).toBeLessThan(burst);
    expect(strayCoinLifeTicks()).toBe(Math.max(1, Math.round(burst * COIN.lifeOfBurst)));
  });
  it('the facts of the leg are the card\'s and the data\'s by name: how many knives, the height a shot flies at', () => {
    const f = strayFacts();
    expect(f.knives).toBe(kitNumber('R2', 'Tell', 'count'));
    expect(f.flightL).toBe(settingNumber('shot_flight_height_L'));
  });
});

describe('a stray coin', () => {
  it('never lies before his feet: at every share of its life, for every id and way, its ground point is behind his ground point along his way', () => {
    for (const way of WAYS) for (const id of IDS) for (const t of SHARES) {
      const d = coinAt({ id, x: 3, y: -2, size: R, angle: way, t });
      const along = (d.x - 3) * Math.cos(way) + (d.y + 2) * Math.sin(way);
      expect(along).toBeLessThan(0);
    }
  });
  it('falls, skips once and lies: in the air before `rest`, on the ground from it on, and its place no longer moves', () => {
    for (const id of IDS) {
      expect(coinAt({ id, x: 0, y: 0, size: R, angle: 0, t: 0 }).height).toBeGreaterThan(0);
      const lain = coinAt({ id, x: 0, y: 0, size: R, angle: 0, t: COIN.rest });
      expect(lain.height).toBe(0);
      expect(lain.lying).toBe(true);
      const later = coinAt({ id, x: 0, y: 0, size: R, angle: 0, t: 0.95 });
      expect(later.x).toBeCloseTo(lain.x, 12);
      expect(later.y).toBeCloseTo(lain.y, 12);
      expect(later.h / later.w).toBeCloseTo(COIN.flat, 12);
    }
  });
  it('is whole until `fade` and gone at its life\'s end: nothing is laid at share 1, nor before 0, nor after 1, nor of a body of no size', () => {
    for (const t of [1, -0.01, 1.01, Number.NaN]) {
      const s = sinkOf();
      coinStray(s.sink, { id: 3, x: 0, y: 0, size: R, angle: 0, t });
      expect(s.parts).toHaveLength(0);
    }
    const s = sinkOf();
    coinStray(s.sink, { id: 3, x: 0, y: 0, size: 0, angle: 0, t: 0.5 });
    expect(s.parts).toHaveLength(0);
    expect(coinAt({ id: 3, x: 0, y: 0, size: R, angle: 0, t: COIN.fade }).alpha).toBe(1);
    expect(coinAt({ id: 3, x: 0, y: 0, size: R, angle: 0, t: 0.9 }).alpha).toBeLessThan(1);
  });
  it('is discs of the code alone, no picture of a pack and none laid added: the dark line first under its gold, a shadow on the ground only while it is in the air', () => {
    const air = sinkOf(), ground = sinkOf();
    coinStray(air.sink, { id: 7, x: 0, y: 0, size: R, angle: 0, t: 0.1 });
    coinStray(ground.sink, { id: 7, x: 0, y: 0, size: R, angle: 0, t: 0.6 });
    for (const s of [air, ground]) {
      expect(s.pics).toHaveLength(0);
      expect(s.parts.every((p) => p.shape === 'disc')).toBe(true);
      expect(s.parts.map((p) => p.colour).slice(-3)).toEqual([COIN.shade, COIN.gold, COIN.pale]);
    }
    expect(air.parts).toHaveLength(ground.parts.length + 1);
    // the dark line is broader than the coin it lies under
    const [dark, shade] = ground.parts;
    expect(dark!.sx).toBeGreaterThan(shade!.sx);
    expect(dark!.x).toBe(shade!.x);
    expect(dark!.y).toBe(shade!.y);
  });
  it('is smaller than his body and no brighter than plain paint: its breadth is `across` of his radius', () => {
    const d = coinAt({ id: 5, x: 0, y: 0, size: R, angle: 0, t: 0.6 });
    expect(d.w).toBeCloseTo(R * COIN.across, 12);
    expect(d.w).toBeLessThan(R);
  });
  it('two coins of two ids are two pictures, and one coin asked twice is the same picture (no clock, no random number)', () => {
    const a = sinkOf(), b = sinkOf(), c = sinkOf(999);
    coinStray(a.sink, { id: 41, x: 0, y: 0, size: R, angle: 0.4, t: 0.3 });
    coinStray(b.sink, { id: 42, x: 0, y: 0, size: R, angle: 0.4, t: 0.3 });
    coinStray(c.sink, { id: 41, x: 0, y: 0, size: R, angle: 0.4, t: 0.3 });
    expect(a.parts).not.toEqual(b.parts);
    expect(a.parts).toEqual(c.parts);
  });
});

describe('the leg of the knives from the hand to the root', () => {
  const leg = (t: number, count = 3) => ({ id: 9, x: 1, y: 2, x2: 5, y2: -1, t, size: 0.1, count, flightL: 0.4 });
  it('starts as one in the hand and ends as one on the root: at share 1 every knife stands on the root (RULED 3; the leg ends by the release)', () => {
    for (const d of legAt(leg(1))) {
      expect(d.x).toBeCloseTo(5, 9);
      expect(d.y).toBeCloseTo(-1, 9);
    }
    for (const d of legAt(leg(0))) {
      expect(d.x).toBeCloseTo(1, 9);
      expect(d.y).toBeCloseTo(2, 9);
    }
  });
  it('flies an even pace on the straight way and fans no wider than its lanes at the middle: the middle knife is on the line, the outer two to either side', () => {
    const [a, m, b] = legAt(leg(0.5));
    const way = Math.atan2(-3, 4);
    expect(m!.x).toBeCloseTo(3, 9);
    expect(m!.y).toBeCloseTo(0.5, 9);
    const off = (d: { x: number; y: number }): number => -(d.x - 3) * Math.sin(way) + (d.y - 0.5) * Math.cos(way);
    expect(off(a!)).toBeCloseTo(-off(b!), 9);
    expect(Math.abs(off(a!))).toBeGreaterThan(0);
    for (const d of [a!, m!, b!]) expect(d.way).toBeCloseTo(way, 12);
  });
  it('lays one painted missile a knife at the height a shot flies, its shadow on the ground under it, a pale streak behind it (RULED 2: both), and no line of a shot', () => {
    const s = sinkOf();
    flickLeg(s.sink, held, leg(0.6), 'both');
    expect(s.pics).toHaveLength(3);
    const at = legAt(leg(0.6));
    s.pics.forEach((p, i) => {
      expect(p.frame).toBe(LEG_PIECE);
      expect(p.x).toBeCloseTo(at[i]!.x, 12);
      expect(p.y).toBeCloseTo(at[i]!.y - 0.4, 12);
      expect(p.add).toBe(false);
      expect(p.alpha).toBe(1);
    });
    const shadows = s.parts.filter((p) => p.shape === 'disc');
    expect(shadows).toHaveLength(3);
    shadows.forEach((p, i) => { expect(p.x).toBeCloseTo(at[i]!.x, 12); expect(p.y).toBeCloseTo(at[i]!.y, 12); });
    const streak = s.parts.filter((p) => p.shape === 'box');
    expect(streak.length).toBeGreaterThan(0);
    // the streak lies BEHIND each knife (against its way) and thins out to nothing
    const way = at[0]!.way;
    for (const p of streak) expect(Math.min(...at.map((d) => (p.x - d.x) * Math.cos(way) + (p.y - (d.y - 0.4)) * Math.sin(way)))).toBeLessThan(0);
    expect(new Set(s.parts.map((p) => p.shape))).toEqual(new Set(['disc', 'box']));
  });
  it('lays nothing before the leg begins, after the release, or of a knife of no breadth', () => {
    for (const l of [leg(0), leg(1 + SLACK * 1e3), leg(-0.2), { ...leg(0.5), size: 0 }]) {
      const s = sinkOf();
      flickLeg(s.sink, held, l, 'both');
      expect(s.parts).toHaveLength(0);
      expect(s.pics).toHaveLength(0);
    }
  });
  it('lays another frame of the pack where one is named (a take\'s trial on a sheet), by that frame\'s own size, and the game\'s piece where none is', () => {
    const OTHER = 'fx-trial/other';
    const other: FrameBook = (name) => (name === OTHER ? { ...PIECE, wL: PIECE.wL * 0.9, hL: PIECE.hL * 2 } : name === LEG_PIECE ? PIECE : undefined);
    const a = sinkOf(), b = sinkOf();
    flickLeg(a.sink, other, leg(0.6), 'both', OTHER);
    flickLeg(b.sink, other, leg(0.6), 'both');
    expect(a.pics).toHaveLength(3);
    for (const p of a.pics) { expect(p.frame).toBe(OTHER); expect(p.sx).toBeCloseTo(PIECE.wL * 0.9, 12); expect(p.sy).toBeCloseTo(PIECE.hL * 2, 12); }
    for (const p of b.pics) { expect(p.frame).toBe(LEG_PIECE); expect(p.sx).toBeCloseTo(PIECE.wL, 12); }
    // the same places: the piece changes the picture, never where the leg is
    a.pics.forEach((p, i) => { expect(p.x).toBe(b.pics[i]!.x); expect(p.y).toBe(b.pics[i]!.y); });
    // a named frame the pack does not hold: the code's dark box, never nothing
    const c = sinkOf();
    flickLeg(c.sink, held, leg(0.6), 'pieces', OTHER);
    expect(c.pics).toHaveLength(0);
    expect(c.parts.filter((p) => p.shape === 'box')).toHaveLength(3);
  });
  it('THE KNIFE OF ITS OWN: where the pack holds the Runner\'s knife the leg lays it by its own size; where it holds none, the quarrel stands in; the painter of the look does the same', () => {
    const KNIFE = { wL: 0.5, hL: 0.1, ax: 0.5, ay: 0.5 };
    const both: FrameBook = (name) => (name === LEG_KNIFE ? KNIFE : name === LEG_PIECE ? PIECE : undefined);
    expect(LEG_KNIFE).not.toBe(LEG_PIECE);
    expect(legPieceOf(both)).toBe(LEG_KNIFE);
    expect(legPieceOf(held)).toBe(LEG_PIECE);
    expect(legPieceOf(none)).toBe(LEG_PIECE);
    const a = sinkOf(), b = sinkOf();
    flickLeg(a.sink, both, leg(0.6), 'both');
    flickLeg(b.sink, held, leg(0.6), 'both');
    expect(a.pics).toHaveLength(3);
    for (const p of a.pics) { expect(p.frame).toBe(LEG_KNIFE); expect(p.sx).toBe(KNIFE.wL); expect(p.sy).toBe(KNIFE.hL); }
    for (const p of b.pics) expect(p.frame).toBe(LEG_PIECE);
    // the same places and the same shadows: the piece changes the picture, never where the leg is
    a.pics.forEach((p, i) => { expect(p.x).toBe(b.pics[i]!.x); expect(p.y).toBe(b.pics[i]!.y); expect(p.rot).toBe(b.pics[i]!.rot); });
    expect(a.parts.filter((p) => p.shape === 'disc')).toEqual(b.parts.filter((p) => p.shape === 'disc'));
    // the quarrel can still be named (a sheet's still of the stand-in)
    const c = sinkOf();
    flickLeg(c.sink, both, leg(0.6), 'both', LEG_PIECE);
    for (const p of c.pics) expect(p.frame).toBe(LEG_PIECE);
    // the look's own painter: the scene's item, the knife where the pack holds it
    const it0 = { id: 9, x: 0, y: 0, x2: 3, y2: 1, size: 0.125, angle: 0, t: 0.5 };
    const d = sinkOf(), e = sinkOf();
    strayPainter('flick_leg', both, () => ({ knives: 3, flightL: 0.4 }))(it0, d.sink);
    strayPainter('flick_leg', held, () => ({ knives: 3, flightL: 0.4 }))(it0, e.sink);
    expect(d.pics).toHaveLength(3);
    for (const p of d.pics) expect(p.frame).toBe(LEG_KNIFE);
    for (const p of e.pics) expect(p.frame).toBe(LEG_PIECE);
  });
  it('where the pack holds no missile a knife is a dark box of the code, never nothing (a leg is seen in every land)', () => {
    const s = sinkOf();
    flickLeg(s.sink, none, leg(0.5), 'pieces');
    expect(s.pics).toHaveLength(0);
    expect(s.parts.filter((p) => p.shape === 'box')).toHaveLength(3);
  });
});

describe('each look\'s painter on the scene\'s item', () => {
  it('coin_stray: id, x, y his ground point at the drop, size his radius, angle his way, t the share of its life: the same parts as coinStray', () => {
    const it0 = item({ id: 77, x: 2, y: 3, size: R, angle: 1.1, t: 0.33 });
    const a = sinkOf(), b = sinkOf();
    strayPainter('coin_stray', held, () => ({ knives: 3, flightL: 0.4 }))(it0, a.sink);
    coinStray(b.sink, { id: 77, x: 2, y: 3, size: R, angle: 1.1, t: 0.33 });
    expect(a.parts.length).toBeGreaterThan(0);
    expect(a.parts).toEqual(b.parts);
  });
  it('flick_leg: x, y the hand, x2, y2 the root, size the knife\'s half breadth, t the share of the leg: the look both, the facts\' knives and height', () => {
    const it0 = item({ id: 5, x: 1, y: 2, x2: 5, y2: -1, size: 0.1, t: 0.6 });
    const a = sinkOf(), b = sinkOf();
    strayPainter('flick_leg', held, () => ({ knives: 3, flightL: 0.4 }))(it0, a.sink);
    flickLeg(b.sink, held, { id: 5, x: 1, y: 2, x2: 5, y2: -1, t: 0.6, size: 0.1, count: 3, flightL: 0.4 }, 'both');
    expect(a.pics).toHaveLength(3);
    expect(a.pics).toEqual(b.pics);
    expect(a.parts).toEqual(b.parts);
  });
});
