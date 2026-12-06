// THE DEAD FUSE'S POP (game-plan/ENEMIES-behaviours.md l.303: "Show a neutral broken spark at the death point and
// play a short muffled pop, not the hiss."; l.305: "S1 centre flashes warm white, S2 spills a low burst of smoke and
// grit in separated puffs, S3 crumples into the killing element's remnant. Never leave red danger fill on this
// branch."; l.307: "0.35 s visual only, same residue art as Lit Fuse, no body.").
// THE LEAD'S RULING of Dec 6, 2026, 5:39 AM MT on the sheets of 4:29 and 5:00 AM MT (assets-src/fx-keg/pop_sheet.py):
// "build it, red first, no take, with THREE CHANGES BY CODE to your draft ...: (1) the puffs are born at 0.6 of their
// size at the flash and grow to their full size by the strike's end while they travel, so they read as smoke going
// out and not as bodies set down; (2) their sizes are unequal (0.7 to 1.1 of the drawn size) and their angles uneven
// (no two gaps alike, none under 40 degrees), both from the pop's own count as the turn already is; (3) their peak
// strength is 0.8, never whole, so the ground reads through from the first step. The flash, the grit, the radius,
// the 6 and 21 steps, no red fill: as drawn. THE ORDER ...: the flash and the grit under the bodies' feet, the puffs
// over the bodies (smoke is in the air) ... Lands 2 to 8: the flash and the grit alone until the puff rides the
// common pack".
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import axis from '../../../assets-src/fx-keg/pieces/grit-axis.json';
import { ROOT, buildPart, readPart, sharpest } from '../../../pipeline/art/pack.mjs';
import type { WorldSink } from '../../../src/contracts/world';
import { behaviourAttackNumber, enemyCardNumber, settingNumber } from '../../../src/data/index';
import { ticksOf } from '../../../src/sim/contract/ticks';
import { DEAD_FUSE, DEAD_FUSE_CARD, DEAD_FUSE_CUT, DEAD_FUSE_GRIT, DEAD_FUSE_KIND, DEAD_FUSE_LOOKS, DEAD_FUSE_PUFF, deadFuseLife, deadFusePainter, popGrits, popPuffs } from '../../../src/world/effects/deadfuse';
import { PACK, deadFuseFacts, deadFuseLifeTicks, installEffects } from '../../../src/world/effects/index';
import { KEG_PUFFS } from '../../../src/world/effects/kegs';
import type { FrameBook } from '../../../src/world/effects/steel';

// The time limit of this file's tests is a named number of its own (the lead's rule of Dec 4, 2026, 1:22 AM MT: none stands on vitest's own).
const OWN_LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: OWN_LIMIT_MS });

type Pic = { frame: string; x: number; y: number; sx: number; sy: number; rot: number; tint: number; alpha: number; ax: number | undefined; ay: number | undefined; add: boolean };
type Part = { shape: string; x: number; y: number; sx: number; sy: number; rot: number; colour: number; alpha: number };
function sinkOf(flashing?: string, brightnessPct?: number): { sink: WorldSink; pics: Pic[]; parts: Part[] } {
  const pics: Pic[] = [], parts: Part[] = [];
  const sink = {
    now: 77, flashing, brightnessPct,
    add: (shape: string, x: number, y: number, sx: number, sy: number, rot: number, colour: number, alpha: number) => { parts.push({ shape, x, y, sx, sy, rot, colour, alpha }); },
    picture: (frame: string, x: number, y: number, sx: number, sy: number, rot: number, tint: number, alpha: number, ax?: number, ay?: number, add?: boolean) => { pics.push({ frame, x, y, sx, sy, rot, tint, alpha, ax, ay, add: add === true }); },
  };
  return { sink: sink as unknown as WorldSink, pics, parts };
}

// The two pictures as the pack's own script makes them of their parts (pipeline/art/pack.mjs), not as this file thinks they are.
type Made = { wL: number; hL: number; ax: number; ay: number; wPx: number; hPx: number };
function framesOf(part: string): Map<string, Made> {
  const read = readPart(join(ROOT, 'assets-src', part)) as { part: unknown; faults: string[] };
  if (read.faults.length) throw new Error(read.faults.join('; '));
  const frames = (buildPart(read.part, sharpest().pxPerL) as { frames: { key: string; wL: number; hL: number; ax: number; ay: number; img: { width: number; height: number } }[] }).frames;
  return new Map(frames.map((f) => [f.key, { wL: f.wL, hL: f.hL, ax: f.ax, ay: f.ay, wPx: f.img.width, hPx: f.img.height }]));
}
const PUFF = framesOf('fx-keg').get(DEAD_FUSE_PUFF)!;
const GRIT = framesOf('fx-steel').get(DEAD_FUSE_GRIT)!;
const land1: FrameBook = (name) => (name === DEAD_FUSE_PUFF ? PUFF : name === DEAD_FUSE_GRIT ? GRIT : null);
/** A land whose pack holds no puff (lands 2 to 8 until the puff rides the common pack). */
const otherLand: FrameBook = (name) => (name === DEAD_FUSE_GRIT ? GRIT : null);

const STRIKE = ticksOf(behaviourAttackNumber(DEAD_FUSE_CARD, 'strike_s'));
const RECOVER = ticksOf(enemyCardNumber(DEAD_FUSE_CARD, 'Recovery', 'time_s'));
const LIFE = STRIKE + RECOVER;
const FACTS = { strikeTicks: STRIKE, recoverTicks: RECOVER };
const R = behaviourAttackNumber(DEAD_FUSE_CARD, 'radius_L');
const R_ELITE = behaviourAttackNumber(DEAD_FUSE_CARD, 'eliteRadius_L');
const AT = { x: 3, y: -2 };
const TURN = Math.PI * 2;
const DEG = Math.PI / 180;
const item = (ago: number, o: Record<string, number> = {}): never => ({ id: 7, x: AT.x, y: AT.y, x2: 0, y2: 0, size: R, angle: 0, t: ago / LIFE, ...o }) as never;
type Look = (typeof DEAD_FUSE_LOOKS)[number];
function lay(look: Look, ago: number, o: Record<string, number> = {}, book: FrameBook = land1, flashing?: string, pct?: number): { pics: Pic[]; parts: Part[] } {
  const s = sinkOf(flashing, pct);
  deadFusePainter(look, book, () => FACTS, pct === undefined ? undefined : (sink) => ({ blood: true, brightness: ((sink as { brightnessPct?: number } | undefined)?.brightnessPct ?? 100) / 100 }) as never)(item(ago, o), s.sink);
  return { pics: s.pics, parts: s.parts };
}
const GROUND: Look = 'dead_fuse', SMOKE: Look = 'dead_fuse_smoke';
/** The paint of the discs laid over each other, together. */
const together = (parts: Part[]): number => 1 - parts.reduce((left, p) => left * (1 - p.alpha), 1);
const gaps = (ways: number[]): number[] => {
  const s = ways.map((w) => ((w % TURN) + TURN) % TURN).sort((a, b) => a - b);
  return s.map((w, i) => (i + 1 < s.length ? s[i + 1]! - w : s[0]! + TURN - w));
};

describe('the Dead Fuse\'s pop: what it is and how long it lives', () => {
  it('is two looks on the kind burst: the flash and the grit on the ground, the smoke over the bodies; installEffects names one line each, in every form, for the shared pack', () => {
    const lines: string[] = [];
    installEffects({ paint: (pack, kind, look, form) => { lines.push([pack, kind, look, form].join('|')); }, frameInfo: () => null, ANY: '*' });
    expect(DEAD_FUSE_KIND).toBe('burst');
    expect([...DEAD_FUSE_LOOKS]).toEqual(['dead_fuse', 'dead_fuse_smoke']);
    expect(lines.filter((l) => l.includes('|dead_fuse'))).toEqual(DEAD_FUSE_LOOKS.map((l) => `${PACK}|${DEAD_FUSE_KIND}|${l}|*`));
  });

  it('reads its two times by name from the card: the strike (ENEMIES-behaviours.md l.305) and the recovery (l.307), and lives both', () => {
    const f = deadFuseFacts();
    expect(f.strikeTicks).toBe(STRIKE);
    expect(f.recoverTicks).toBe(RECOVER);
    expect(deadFuseLife(f)).toBe(LIFE);
    expect(deadFuseLifeTicks()).toBe(LIFE);
    expect(RECOVER).toBeGreaterThan(STRIKE);
  });

  it('lays nothing once its life is spent, on either look; the same item at the same tick is the same picture', () => {
    for (const look of DEAD_FUSE_LOOKS) {
      expect(lay(look, LIFE)).toEqual({ pics: [], parts: [] });
      expect(lay(look, LIFE + 5)).toEqual({ pics: [], parts: [] });
      for (const ago of [0, 1, STRIKE, LIFE - 1]) expect(lay(look, ago)).toEqual(lay(look, ago));
    }
  });

  it('the grit\'s axis in the painter is the one the script read off the kept piece, and the piece is the one the script read', () => {
    expect(DEAD_FUSE_CUT.gritRot).toBe(axis.rot);
    expect([...DEAD_FUSE_CUT.gritMid]).toEqual(axis.mid);
    expect(DEAD_FUSE_CUT.gritLong).toBe(axis.longOfWide);
    expect(createHash('sha256').update(readFileSync(join(ROOT, 'assets-src', 'fx-steel', 'pieces', 'grit.png'))).digest('hex')).toBe(axis.fromSha256);
    // the pack cuts the piece as the script did: the same breadth to height
    expect(Math.abs(GRIT.wPx / GRIT.hPx - axis.cutPx[0]! / axis.cutPx[1]!)).toBeLessThan(0.02);
  });
});

describe('S1, the flash (l.305: "centre flashes warm white"), on the ground look', () => {
  it('is the code\'s own discs in one warm white at the death point, flat on the ground, for the pick\'s ticks alone, and no picture; the smoke look lays none', () => {
    for (let ago = 0; ago < LIFE; ago++) {
      const g = lay(GROUND, ago);
      expect(lay(SMOKE, ago).parts).toEqual([]);
      if (ago >= DEAD_FUSE.flashTicks) { expect(g.parts).toEqual([]); continue; }
      expect(g.parts).toHaveLength(DEAD_FUSE.flashDiscs);
      for (const p of g.parts) {
        expect(p.shape).toBe('disc');
        expect(p.colour).toBe(DEAD_FUSE.warmWhite);
        expect([p.x, p.y]).toEqual([AT.x, AT.y]);
        expect(p.sy / p.sx).toBeCloseTo(DEAD_FUSE.flashFlat, 12);
        expect(p.sx).toBeLessThanOrEqual(R * DEAD_FUSE.flashShare + 1e-12);
      }
      expect(together(g.parts)).toBeCloseTo(DEAD_FUSE.flashPaint[ago]!, 12);
    }
    expect(DEAD_FUSE.flashTicks).toBeLessThanOrEqual(STRIKE);
    expect(DEAD_FUSE.flashPaint).toHaveLength(DEAD_FUSE.flashTicks);
    expect(DEAD_FUSE.flashGrow).toHaveLength(DEAD_FUSE.flashTicks);
    expect(Math.max(...DEAD_FUSE.flashGrow)).toBe(1);
  });

  it('is warm white and no red: every channel high, red over green over blue (l.305: "Never leave red danger fill on this branch")', () => {
    const [r, g, b] = [(DEAD_FUSE.warmWhite >> 16) & 255, (DEAD_FUSE.warmWhite >> 8) & 255, DEAD_FUSE.warmWhite & 255];
    expect(Math.min(r, g, b)).toBeGreaterThanOrEqual(200);
    expect(r).toBeGreaterThanOrEqual(g);
    expect(g).toBeGreaterThan(b);
    // and nothing else of the pop is a shape of a colour: the grit and the smoke are the kept pieces, untinted
    for (let ago = 0; ago < LIFE; ago++) for (const look of DEAD_FUSE_LOOKS) {
      const l = lay(look, ago);
      for (const p of l.parts) expect(p.colour).toBe(DEAD_FUSE.warmWhite);
      for (const p of l.pics) { expect(p.tint).toBe(0xffffff); expect(p.add).toBe(false); }
    }
  });

  it('obeys the player\'s flashing (GAME-PLAN-settings.md l.36): off lays none; reduced lays the pick\'s share of its paint; and Effect brightness (l.34) dims the whole pop', () => {
    for (let ago = 0; ago < DEAD_FUSE.flashTicks; ago++) {
      expect(lay(GROUND, ago, {}, land1, 'off').parts).toEqual([]);
      expect(together(lay(GROUND, ago, {}, land1, 'reduced').parts)).toBeCloseTo(DEAD_FUSE.flashPaint[ago]! * DEAD_FUSE.flashReduced, 12);
      expect(together(lay(GROUND, ago, {}, land1, undefined, 40).parts)).toBeCloseTo(DEAD_FUSE.flashPaint[ago]! * 0.4, 12);
    }
    // the grit and the smoke stand under every word of flashing, and are dimmed by the brightness as an explosion's layer is
    const whole = lay(SMOKE, STRIKE).pics, dim = lay(SMOKE, STRIKE, {}, land1, 'off', 40).pics;
    expect(dim.map((p) => p.alpha / 0.4)).toEqual(whole.map((p) => expect.closeTo(p.alpha, 12)));
    const grit = lay(GROUND, STRIKE).pics, gritDim = lay(GROUND, STRIKE, {}, land1, 'off', 40).pics;
    expect(gritDim.map((p) => p.alpha / 0.4)).toEqual(grit.map((p) => expect.closeTo(p.alpha, 12)));
  });
});

describe('S2, the grit (l.305: "smoke and grit in separated puffs"), on the ground look', () => {
  it('is the steel part\'s kept grit, the pick\'s count of streaks from the tick after the flash is born, each lying along its own way, and nothing else as a picture; the smoke look lays none', () => {
    expect(lay(GROUND, 0).pics).toEqual([]);
    for (let ago = 1; ago < LIFE; ago++) {
      const g = lay(GROUND, ago).pics;
      expect(g.map((p) => p.frame)).toEqual(Array(DEAD_FUSE.grits).fill(DEAD_FUSE_GRIT));
      expect(lay(SMOKE, ago).pics.some((p) => p.frame === DEAD_FUSE_GRIT)).toBe(false);
      const thrown = popGrits(7);
      g.forEach((p, i) => {
        // the picture's anchor is the streak's own middle and that middle lies on the streak's way from the death point
        expect([p.ax, p.ay]).toEqual([...DEAD_FUSE_CUT.gritMid]);
        const way = Math.atan2((p.y - AT.y) / DEAD_FUSE.flashFlat, p.x - AT.x);
        const off = Math.abs(((way - thrown[i]!.way) % TURN + TURN + Math.PI) % TURN - Math.PI);
        expect(off).toBeLessThan(1e-9);
        // its long axis lies along that way: mirrored top to bottom the axis is turned the other way about
        const own = p.sy < 0 ? -DEAD_FUSE_CUT.gritRot : DEAD_FUSE_CUT.gritRot;
        const lies = Math.abs(((p.rot + own - thrown[i]!.way) % TURN + TURN + Math.PI) % TURN - Math.PI);
        expect(lies).toBeLessThan(1e-9);
        // its length is the pick's share of the radius
        expect(Math.abs(p.sx) * DEAD_FUSE_CUT.gritLong).toBeCloseTo(R * DEAD_FUSE.gritSize, 12);
        expect(Math.abs(p.sy / p.sx)).toBeCloseTo(GRIT.hL / GRIT.wL, 12);
      });
    }
  });

  it('flies out through the strike, its middle never past the pop\'s radius, and lies where it fell through the recovery', () => {
    const far = (ago: number): number[] => lay(GROUND, ago).pics.map((p) => Math.hypot(p.x - AT.x, (p.y - AT.y) / DEAD_FUSE.flashFlat));
    for (let ago = 2; ago <= STRIKE; ago++) far(ago).forEach((d, i) => expect(d).toBeGreaterThan(far(ago - 1)[i]!));
    for (let ago = STRIKE; ago < LIFE; ago++) far(ago).forEach((d, i) => { expect(d).toBeCloseTo(far(STRIKE)[i]!, 12); expect(d).toBeLessThan(R); });
  });

  // THE LEAD'S ORDER of Dec 6, 2026, 8:37 AM MT on the lone pop's sheets (assets-src/fx-keg/lone_sheet.py; "from the thirteenth tick the grit's
  // speckled streaks are the strongest thing left and read as insects or scratches"): "the grit fades with the smoke: no streak is drawn after
  // the smoke's last drawn tick, and from the thirteenth tick on no streak is stronger than the smoke at the same tick (a test on the drawn
  // strength by tick, no picture taken anew)". The thirteenth tick is the sheet's own count: 13 ticks after the pop went off.
  const THIRTEENTH = 13;
  const gritAt = (ago: number, book: FrameBook = land1, pct?: number): number[] => lay(GROUND, ago, {}, book, undefined, pct).pics.filter((p) => p.frame === DEAD_FUSE_GRIT).map((p) => p.alpha);
  const smokeAt = (ago: number, pct?: number): number[] => lay(SMOKE, ago, {}, land1, undefined, pct).pics.map((p) => p.alpha);

  it('THE GRIT FADES WITH THE SMOKE: no streak is drawn after the smoke\'s last drawn tick', () => {
    const drawn = (a: number[]): boolean => a.some((v) => v > 0);
    const lastSmoke = Math.max(...Array.from({ length: LIFE + 8 }, (_, ago) => ago).filter((ago) => drawn(smokeAt(ago))));
    expect(lastSmoke).toBeLessThan(LIFE);
    expect(drawn(gritAt(lastSmoke))).toBe(true);
    for (let ago = lastSmoke + 1; ago < LIFE + 8; ago++) expect(drawn(gritAt(ago))).toBe(false);
  });

  it('THE GRIT FADES WITH THE SMOKE: from the thirteenth tick on no streak is stronger than the smoke at the same tick, at every brightness, and no streak ever grows', () => {
    expect(THIRTEENTH).toBeGreaterThan(STRIKE);
    expect(THIRTEENTH).toBeLessThan(LIFE);
    for (const pct of [undefined, 100, 40]) {
      for (let ago = THIRTEENTH; ago < LIFE; ago++) {
        const smoke = Math.min(...smokeAt(ago, pct));
        for (const g of gritAt(ago, land1, pct)) expect(g).toBeLessThanOrEqual(smoke + 1e-12);
      }
      for (let ago = 2; ago < LIFE; ago++) gritAt(ago, land1, pct).forEach((g, i) => expect(g).toBeLessThanOrEqual(gritAt(ago - 1, land1, pct)[i]! + 1e-12));
    }
  });

  it('the grit is whole through the strike, falls evenly to the smoke\'s strength by the pick\'s share of the recovery, and from there on is as strong as the smoke', () => {
    for (let ago = 1; ago <= STRIKE; ago++) for (const g of gritAt(ago)) expect(g).toBe(1);
    const smokeOf = (rec: number): number => DEAD_FUSE.puffPeak * Math.pow(1 - rec, DEAD_FUSE.puffThins);
    for (let ago = STRIKE; ago < LIFE; ago++) {
      const rec = (ago - STRIKE) / RECOVER;
      const want = rec >= DEAD_FUSE.gritMeets ? smokeOf(rec) : 1 + (smokeOf(DEAD_FUSE.gritMeets) - 1) * (rec / DEAD_FUSE.gritMeets);
      for (const g of gritAt(ago)) expect(g).toBeCloseTo(want, 12);
      if (rec >= DEAD_FUSE.gritMeets) for (const g of gritAt(ago)) expect(g).toBeCloseTo(Math.min(...smokeAt(ago)), 12);
    }
    // the pick meets the ruling's tick on the card's own two times
    expect(STRIKE + DEAD_FUSE.gritMeets * RECOVER).toBeLessThanOrEqual(THIRTEENTH + 1e-9);
    expect(Math.max(...gritAt(LIFE - 1))).toBeLessThan(0.15);
  });

  it('lands 2 to 8 (no puff in the pack): the grit fades as it does where the smoke is drawn, tick for tick', () => {
    for (let ago = 0; ago < LIFE + 2; ago++) expect(gritAt(ago, otherLand)).toEqual(gritAt(ago));
  });
});

describe('S2, the smoke, on the smoke look: the lead\'s three changes of Dec 6, 2026, 5:39 AM MT', () => {
  const puffs = (ago: number, o: Record<string, number> = {}): Pic[] => lay(SMOKE, ago, o).pics;

  // THE LEAD'S RULING of Dec 6, 2026, 8:14 AM MT on the sheet of 8:13 AM MT (assets-src/fx-keg/puff_sheet.py, proof/puff-measures.json): "The
  // keg's older puff (fx-keg/puff-2) as wide as the built one (1.0), at 0.6, red first, for T53: of the four it alone reads as smoke lying low and
  // not as a pile of stones ... The fifth wider is refused ... The width stays one named pick".
  it('is the keg\'s kept OLDER puff (fx-keg/puff-2), the pick\'s count of them, and nothing else; the ground look lays none', () => {
    expect(DEAD_FUSE_PUFF).toBe(KEG_PUFFS[1]);
    expect(DEAD_FUSE_PUFF).toBe('fx-keg/puff-2');
    for (let ago = 0; ago < LIFE; ago++) {
      expect(puffs(ago).map((p) => p.frame).sort()).toEqual(Array(DEAD_FUSE.puffs).fill(DEAD_FUSE_PUFF));
      expect(lay(GROUND, ago).pics.some((p) => p.frame === DEAD_FUSE_PUFF)).toBe(false);
    }
    expect(DEAD_FUSE.puffs).toBe(5);
  });

  it('CHANGE 1: the puffs are born with the flash at 0.6 of their size, grow every tick of the strike to their full size at its end, and travel outward all the while', () => {
    expect(DEAD_FUSE.puffBorn).toBe(0.6);
    const byWay = (ago: number): Pic[] => [...puffs(ago)].sort((a, b) => Math.atan2(a.y - AT.y, a.x - AT.x) - Math.atan2(b.y - AT.y, b.x - AT.x));
    // the same puff by its own turn (the order they are laid in is far ones first and moves with nothing but the pop's count)
    const born = puffs(0), full = puffs(STRIKE);
    expect(born).toHaveLength(DEAD_FUSE.puffs);
    born.forEach((p, i) => expect(Math.abs(p.sx) / Math.abs(full[i]!.sx)).toBeCloseTo(DEAD_FUSE.puffBorn, 12));
    for (let ago = 1; ago <= STRIKE; ago++) {
      const now = puffs(ago), before = puffs(ago - 1);
      now.forEach((p, i) => {
        expect(Math.abs(p.sx)).toBeGreaterThan(Math.abs(before[i]!.sx));
        expect(Math.hypot(p.x - AT.x, p.y - AT.y)).toBeGreaterThan(Math.hypot(before[i]!.x - AT.x, before[i]!.y - AT.y));
        expect(Math.abs(p.sy / p.sx)).toBeCloseTo(PUFF.hL / PUFF.wL, 12);
      });
    }
    expect(byWay(0)).toHaveLength(DEAD_FUSE.puffs);
  });

  it('CHANGE 2: their sizes are unequal, 0.7 to 1.1 of the drawn size (the pick\'s share of the radius at the strike\'s end), and no two of a pop are alike, on every count', () => {
    expect([DEAD_FUSE.puffLeast, DEAD_FUSE.puffMost]).toEqual([0.7, 1.1]);
    for (let id = 0; id < 400; id++) {
      const sizes = popPuffs(id).map((p) => p.size).sort((a, b) => a - b);
      expect(sizes[0]).toBeCloseTo(DEAD_FUSE.puffLeast, 12);
      expect(sizes[sizes.length - 1]).toBeCloseTo(DEAD_FUSE.puffMost, 12);
      for (let i = 1; i < sizes.length; i++) expect(sizes[i]! - sizes[i - 1]!).toBeGreaterThan(0.05);
      const drawn = lay(SMOKE, STRIKE, { id }).pics.map((p) => Math.abs(p.sx) / (R * DEAD_FUSE.puffSize * DEAD_FUSE.puffWide)).sort((a, b) => a - b);
      drawn.forEach((s, i) => expect(s).toBeCloseTo(sizes[i]!, 12));
    }
    // the ruling of 8:14 AM MT: the older puff is laid as WIDE as the young one was (the width one named pick, 1.0), its height by its own shape
    expect(DEAD_FUSE.puffWide).toBe(1);
    for (const p of lay(SMOKE, STRIKE).pics) expect(Math.abs(p.sy / p.sx)).toBeCloseTo(PUFF.hL / PUFF.wL, 12);
    expect(PUFF.hL / PUFF.wL).toBeCloseTo(PUFF.hPx / PUFF.wPx, 2);
    // not every pop gives the largest puff the same place in the round
    expect(new Set(Array.from({ length: 60 }, (_, id) => popPuffs(id).findIndex((p) => p.size > 1.05))).size).toBe(DEAD_FUSE.puffs);
  });

  it('CHANGE 2: their angles are uneven: no two gaps of a pop alike (five degrees apart at the least) and none under 40 degrees, on every count, as thrown and as drawn', () => {
    const orders = new Set<string>();
    for (let id = 0; id < 400; id++) {
      const thrown = gaps(popPuffs(id).map((p) => p.way)).sort((a, b) => a - b);
      expect(thrown).toHaveLength(DEAD_FUSE.puffs);
      expect(thrown[0]!).toBeGreaterThanOrEqual(40 * DEG);
      for (let i = 1; i < thrown.length; i++) expect(thrown[i]! - thrown[i - 1]!).toBeGreaterThanOrEqual(5 * DEG);
      // as drawn at the strike's end, the ground's flatness taken back out
      const drawn = gaps(lay(SMOKE, STRIKE, { id }).pics.map((p) => Math.atan2((p.y - AT.y + R * DEAD_FUSE.puffRise / 2) / DEAD_FUSE.flashFlat, p.x - AT.x))).sort((a, b) => a - b);
      drawn.forEach((g, i) => expect(g).toBeCloseTo(thrown[i]!, 9));
      orders.add(gaps(popPuffs(id).map((p) => p.way)).map((g) => Math.round(g / DEG)).join(','));
    }
    // the gaps do not stand in one order on every pop
    expect(orders.size).toBeGreaterThan(20);
  });

  // THE LEAD'S RULING of Dec 6, 2026, 7:53 AM MT, on the heap's sheets of 7:28 AM MT (assets-src/fx-keg/heap_sheet.py: under a chain of
  // nineteen pops a warning's edge lay two fifths to a half covered): "The puffs' peak 0.6: YES, red first, a named pick in your look".
  // It takes the place of change 3's 0.8 ("their peak strength is 0.8, never whole").
  it('CHANGE 3, RULED AGAIN on the heap of a long chain: their strength is the look\'s named pick of 0.6 at the most, on every tick and every count: the peak through the strike from the first step, thinning to nothing over the recovery', () => {
    expect(DEAD_FUSE.puffPeak).toBe(0.6);
    for (const id of [0, 7, 8, 311]) for (let ago = 0; ago < LIFE; ago++) {
      for (const p of puffs(ago, { id })) {
        expect(p.alpha).toBeLessThanOrEqual(DEAD_FUSE.puffPeak);
        if (ago <= STRIKE) expect(p.alpha).toBe(DEAD_FUSE.puffPeak);
        else expect(p.alpha).toBeLessThan(puffs(ago - 1, { id })[0]!.alpha);
      }
    }
    expect(Math.max(...puffs(LIFE - 1).map((p) => p.alpha))).toBeLessThan(0.02);
  });

  it('stays low and inside the pop: no puff\'s middle leaves the radius, and it rises the pick\'s small share of it (l.305: "a low burst")', () => {
    for (let ago = 0; ago < LIFE; ago++) for (const p of puffs(ago)) expect(Math.hypot(p.x - AT.x, p.y - AT.y)).toBeLessThan(R);
    expect(DEAD_FUSE.puffRise).toBeLessThan(0.1);
  });

  it('two pops side by side are never the same picture: no two of sixty counts that follow each other lay the same smoke or the same grit', () => {
    const key = (p: Pic[]): string => JSON.stringify(p.map((x) => [Math.round(x.x * 1e4), Math.round(x.y * 1e4), Math.round(x.sx * 1e4), Math.round(x.rot * 1e4)]));
    const smoke = new Set<string>(), grit = new Set<string>();
    for (let id = 100; id < 160; id++) { smoke.add(key(lay(SMOKE, STRIKE, { id }).pics)); grit.add(key(lay(GROUND, STRIKE, { id }).pics)); }
    expect(smoke.size).toBe(60);
    expect(grit.size).toBe(60);
    // a count as large as a count can be is a count like another
    expect(lay(SMOKE, 3, { id: Number.MAX_SAFE_INTEGER - 9 }).pics).toHaveLength(DEAD_FUSE.puffs);
  });
});

describe('the bounds', () => {
  it('lands 2 to 8 (a pack that holds no puff): the flash and the grit alone, the smoke look lays nothing (the lead, Dec 6, 2026, 4:37 AM MT)', () => {
    for (let ago = 0; ago < LIFE; ago++) {
      expect(lay(SMOKE, ago, {}, otherLand)).toEqual({ pics: [], parts: [] });
      expect(lay(GROUND, ago, {}, otherLand)).toEqual(lay(GROUND, ago));
    }
    expect(lay(GROUND, 1, {}, () => null).pics).toEqual([]);
    expect(lay(GROUND, 1, {}, () => null).parts).toHaveLength(DEAD_FUSE.flashDiscs);
  });

  // THE LEAD'S BOUND of Dec 6, 2026, 2:37 AM MT: "a picture is never drawn larger than its file"; held at the level's start view (5:29 AM MT).
  it('no picture of it is drawn larger than its file: the elite\'s pop (the largest radius the card names) at the level\'s start view in the sharpest window, on every tick', () => {
    const px = sharpest().pxPerL / settingNumber('field_zoom_start');
    expect(R_ELITE).toBeGreaterThan(R);
    for (let ago = 0; ago < LIFE; ago++) {
      for (const p of lay(SMOKE, ago, { size: R_ELITE }).pics) { expect(Math.abs(p.sx) * px).toBeLessThanOrEqual(PUFF.wPx); expect(Math.abs(p.sy) * px).toBeLessThanOrEqual(PUFF.hPx); }
      for (const p of lay(GROUND, ago, { size: R_ELITE }).pics) { expect(Math.abs(p.sx) * px).toBeLessThanOrEqual(GRIT.wPx); expect(Math.abs(p.sy) * px).toBeLessThanOrEqual(GRIT.hPx); }
    }
  });
});
