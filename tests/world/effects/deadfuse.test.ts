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
// THE LEAD'S RULING of Dec 6, 2026, 9:58 AM MT on the sheet of 9:40 AM MT (assets-src/fx-keg/trial_sheet.py; the order of 9:11 AM MT: "a. the
// rim off or feathered; b. ... each puff laid twice (the second later, larger, weaker) and turning a little, so the lump opens as it thins, and
// the puffs rising from under the flash over the first two steps; c. the grit as three to five small solid specks that fly and fade, no dashed
// line"): "ALL THREE cures together (the rim feathered; each puff drawn twice and turning from under the flash; the grit as specks): YES, built
// once, red first, T53 ... (ii): one frame more in land 1's pack, the keg untouched".
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import soft from '../../../assets-src/fx-keg/smoke/soft.json';
import { ROOT, buildPart, readPart, sharpest } from '../../../pipeline/art/pack.mjs';
import type { WorldSink } from '../../../src/contracts/world';
import { behaviourAttackNumber, enemyCardNumber, settingNumber } from '../../../src/data/index';
import { ticksOf } from '../../../src/sim/contract/ticks';
import { DEAD_FUSE, DEAD_FUSE_CARD, DEAD_FUSE_KIND, DEAD_FUSE_LOOKS, DEAD_FUSE_PUFF, DEAD_FUSE_PUFF_SOFT, deadFuseLife, deadFusePainter, popPuffs, popSpecks } from '../../../src/world/effects/deadfuse';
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
const KEG = framesOf('fx-keg');
/** The keg's older puff, and the same with its rim feathered (the frame more of the ruling of 9:58 AM MT). */
const PUFF = KEG.get(DEAD_FUSE_PUFF)!;
const SOFT = KEG.get(DEAD_FUSE_PUFF_SOFT)!;
/** Land 1's pack with the soft puff in it. */
const land1: FrameBook = (name) => (name === DEAD_FUSE_PUFF_SOFT ? SOFT : name === DEAD_FUSE_PUFF ? PUFF : null);
/** Land 1's pack as it stands until the sheets builder packs the soft puff: the keg's own puffs alone. */
const land1Before: FrameBook = (name) => (name === DEAD_FUSE_PUFF ? PUFF : null);
/** A land whose pack holds no puff (lands 2 to 8 until the puff rides the common pack). */
const otherLand: FrameBook = () => null;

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
/** The ground look's two kinds of disc: the flash's and the specks of grit. */
const flashOf = (parts: Part[]): Part[] => parts.filter((p) => p.colour === DEAD_FUSE.warmWhite);
const specksOf = (parts: Part[]): Part[] => parts.filter((p) => p.colour === DEAD_FUSE.speckColour);
/** The smoke look lays each puff twice: the five seconds (later, larger, weaker) first, then the five firsts over them, each five in the puffs' own order. */
const secondsOf = (pics: Pic[]): Pic[] => pics.slice(0, pics.length / 2);
const firstsOf = (pics: Pic[]): Pic[] => pics.slice(pics.length / 2);
/** The strength of a first and its second laid over each other. */
const pairOf = (pics: Pic[]): number[] => firstsOf(pics).map((f, i) => 1 - (1 - f.alpha) * (1 - secondsOf(pics)[i]!.alpha));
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

  it('the soft puff is the file the script wrote of the keg\'s older puff (assets-src/fx-keg/soft.py, no take): the pack cuts it to its paint, a little inside the older puff\'s box, at the same pixels a L', () => {
    const sha = (file: string): string => createHash('sha256').update(readFileSync(join(ROOT, 'assets-src', 'fx-keg', file))).digest('hex');
    expect(DEAD_FUSE_PUFF_SOFT).toBe('fx-keg/puff-soft');
    expect(sha(soft.file)).toBe(soft.sha256);
    expect(sha(soft.from)).toBe(soft.fromSha256);
    expect(soft.coloursMoved).toBe(0);
    expect(soft.pixelsWhoseAlphaFell).toBeGreaterThan(0);
    for (const [mine, older] of [[SOFT.wPx, PUFF.wPx], [SOFT.hPx, PUFF.hPx]] as const) { expect(mine).toBeLessThanOrEqual(older); expect(mine).toBeGreaterThan(older * 0.95); }
    expect((SOFT.wL / SOFT.wPx) / (PUFF.wL / PUFF.wPx)).toBeCloseTo(1, 2);
    expect((SOFT.hL / SOFT.hPx) / (PUFF.hL / PUFF.hPx)).toBeCloseTo(1, 2);
    expect([SOFT.ax, SOFT.ay]).toEqual([PUFF.ax, PUFF.ay]);
  });
});

describe('S1, the flash (l.305: "centre flashes warm white"), on the ground look', () => {
  it('is the code\'s own discs in one warm white at the death point, flat on the ground, for the pick\'s ticks alone, and no picture; the smoke look lays none', () => {
    for (let ago = 0; ago < LIFE; ago++) {
      const g = lay(GROUND, ago);
      expect(lay(SMOKE, ago).parts).toEqual([]);
      expect(g.pics).toEqual([]);
      if (ago >= DEAD_FUSE.flashTicks) { expect(flashOf(g.parts)).toEqual([]); continue; }
      expect(flashOf(g.parts)).toHaveLength(DEAD_FUSE.flashDiscs);
      for (const p of flashOf(g.parts)) {
        expect(p.shape).toBe('disc');
        expect(p.colour).toBe(DEAD_FUSE.warmWhite);
        expect([p.x, p.y]).toEqual([AT.x, AT.y]);
        expect(p.sy / p.sx).toBeCloseTo(DEAD_FUSE.flashFlat, 12);
        expect(p.sx).toBeLessThanOrEqual(R * DEAD_FUSE.flashShare + 1e-12);
      }
      expect(together(flashOf(g.parts))).toBeCloseTo(DEAD_FUSE.flashPaint[ago]!, 12);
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
    // the one other colour of the pop is the specks' dark earth (the grit piece's own, MEASURED by the sheet: 65, 52, 43): every channel low, no red in it
    const [sr, sg, sb] = [(DEAD_FUSE.speckColour >> 16) & 255, (DEAD_FUSE.speckColour >> 8) & 255, DEAD_FUSE.speckColour & 255];
    expect([sr, sg, sb]).toEqual([65, 52, 43]);
    expect(Math.max(sr, sg, sb)).toBeLessThan(96);
    expect(sr - Math.min(sg, sb)).toBeLessThan(32);
    // and nothing else of the pop is a shape of a colour: the smoke is the kept piece, untinted
    for (let ago = 0; ago < LIFE; ago++) for (const look of DEAD_FUSE_LOOKS) {
      const l = lay(look, ago);
      for (const p of l.parts) expect([DEAD_FUSE.warmWhite, DEAD_FUSE.speckColour]).toContain(p.colour);
      for (const p of l.pics) { expect(p.tint).toBe(0xffffff); expect(p.add).toBe(false); }
    }
  });

  it('obeys the player\'s flashing (GAME-PLAN-settings.md l.36): off lays none; reduced lays the pick\'s share of its paint; and Effect brightness (l.34) dims the whole pop', () => {
    for (let ago = 0; ago < DEAD_FUSE.flashTicks; ago++) {
      expect(flashOf(lay(GROUND, ago, {}, land1, 'off').parts)).toEqual([]);
      expect(together(flashOf(lay(GROUND, ago, {}, land1, 'reduced').parts))).toBeCloseTo(DEAD_FUSE.flashPaint[ago]! * DEAD_FUSE.flashReduced, 12);
      expect(together(flashOf(lay(GROUND, ago, {}, land1, undefined, 40).parts))).toBeCloseTo(DEAD_FUSE.flashPaint[ago]! * 0.4, 12);
    }
    // the grit and the smoke stand under every word of flashing, and are dimmed by the brightness as an explosion's layer is
    const whole = lay(SMOKE, STRIKE).pics, dim = lay(SMOKE, STRIKE, {}, land1, 'off', 40).pics;
    // (a pair's strength is dimmed as one puff's would be; the first of each by the share itself)
    expect(pairOf(dim).map((v) => v / 0.4)).toEqual(pairOf(whole).map((v) => expect.closeTo(v, 12)));
    expect(firstsOf(dim).map((p) => p.alpha / 0.4)).toEqual(firstsOf(whole).map((p) => expect.closeTo(p.alpha, 12)));
    expect(whole).toHaveLength(2 * DEAD_FUSE.puffs);
    const grit = specksOf(lay(GROUND, STRIKE).parts), gritDim = specksOf(lay(GROUND, STRIKE, {}, land1, 'off', 40).parts);
    expect(grit.length).toBeGreaterThanOrEqual(DEAD_FUSE.specksLeast);
    expect(gritDim.map((p) => p.alpha / 0.4)).toEqual(grit.map((p) => expect.closeTo(p.alpha, 12)));
  });
});

describe('S2, the grit (l.305: "smoke and grit in separated puffs"), on the ground look: the ruling of 9:58 AM MT, "the grit as three to five small solid specks that fly and fade, no dashed line"', () => {
  it('is three to five specks a pop by the pop\'s own count, the same for its whole life, the code\'s own solid discs in the one dark earth, from the tick after the flash is born; no picture at all, on either land; the smoke look lays none', () => {
    expect([DEAD_FUSE.specksLeast, DEAD_FUSE.specksMost]).toEqual([3, 5]);
    expect(specksOf(lay(GROUND, 0).parts)).toEqual([]);
    const counts = new Set<number>();
    for (let id = 0; id < 200; id++) {
      const n = popSpecks(id).length;
      counts.add(n);
      for (const ago of [1, 2, STRIKE, STRIKE + 1, LIFE - 1]) {
        const g = lay(GROUND, ago, { id });
        expect(specksOf(g.parts)).toHaveLength(n);
        expect(g.pics).toEqual([]);
        for (const p of specksOf(g.parts)) expect(p.shape).toBe('disc');
        expect(specksOf(lay(SMOKE, ago, { id }).parts)).toEqual([]);
      }
    }
    expect([...counts].sort()).toEqual([3, 4, 5]);
  });

  it('each speck lies on its own way from the death point, between two puffs, as flat as the flash; it is small (the pick\'s share of the radius, to the pick\'s most), drawn out along its way while it flies and round where it lies', () => {
    for (const id of [0, 7, 8, 311]) {
      const thrown = popSpecks(id);
      for (let ago = 1; ago < LIFE; ago++) {
        const g = specksOf(lay(GROUND, ago, { id }).parts);
        const flying = ago < STRIKE;
        g.forEach((p, i) => {
          const t = thrown[i]!;
          // its place: along its way, the ground's flatness on the way's upright part, lifted by its hop while it flies
          const d = Math.abs(Math.cos(t.way)) > 0.3 ? (p.x - AT.x) / Math.cos(t.way) : NaN;
          const hop = AT.y + Math.sin(t.way) * (Number.isNaN(d) ? 0 : d) * DEAD_FUSE.flashFlat - p.y;
          if (!Number.isNaN(d)) {
            expect(d).toBeGreaterThan(0);
            expect(d).toBeLessThan(R);
            expect(hop).toBeGreaterThanOrEqual(-1e-12);
            expect(hop).toBeLessThanOrEqual(R * DEAD_FUSE.speckHop + 1e-12);
            if (!flying) expect(hop).toBeCloseTo(0, 12);
          }
          // its size: the pick's share of the radius to the pick's most, as flat as the flash
          expect(p.sy / DEAD_FUSE.flashFlat).toBeGreaterThanOrEqual(R * DEAD_FUSE.speckSize - 1e-12);
          expect(p.sy / DEAD_FUSE.flashFlat).toBeLessThanOrEqual(R * DEAD_FUSE.speckSize * DEAD_FUSE.speckMost + 1e-12);
          expect(p.sy / DEAD_FUSE.flashFlat).toBeCloseTo(R * DEAD_FUSE.speckSize * t.size, 12);
          // drawn out along its way while it flies, by the pick's share at the most; where it lies it is as long as it is across
          const long = p.sx / (p.sy / DEAD_FUSE.flashFlat);
          if (flying) { expect(long).toBeGreaterThan(1); expect(long).toBeLessThanOrEqual(1 + DEAD_FUSE.speckLong + 1e-12); }
          else expect(long).toBeCloseTo(1, 12);
          expect(p.rot).toBeCloseTo(Math.atan2(Math.sin(t.way) * DEAD_FUSE.flashFlat, Math.cos(t.way)), 12);
        });
      }
    }
    // small: the largest speck of the elite's pop is under a fifth of a L across where it lies
    expect(2 * R_ELITE * DEAD_FUSE.speckSize * DEAD_FUSE.speckMost).toBeLessThan(0.2);
  });

  it('flies out through the strike, never past the pop\'s radius, and lies where it fell through the recovery', () => {
    const far = (ago: number): number[] => specksOf(lay(GROUND, ago).parts).map((p) => Math.abs(p.x - AT.x));
    for (let ago = 2; ago <= STRIKE; ago++) far(ago).forEach((d, i) => expect(d).toBeGreaterThan(far(ago - 1)[i]!));
    for (let ago = STRIKE; ago < LIFE; ago++) {
      const now = specksOf(lay(GROUND, ago).parts), fell = specksOf(lay(GROUND, STRIKE).parts);
      now.forEach((p, i) => { expect([p.x, p.y, p.sx, p.sy]).toEqual([fell[i]!.x, fell[i]!.y, fell[i]!.sx, fell[i]!.sy]); expect(Math.hypot(p.x - AT.x, (p.y - AT.y) / DEAD_FUSE.flashFlat)).toBeLessThan(R); });
    }
  });

  // THE LEAD'S ORDER of Dec 6, 2026, 8:37 AM MT on the lone pop's sheets (assets-src/fx-keg/lone_sheet.py; "from the thirteenth tick the grit's
  // speckled streaks are the strongest thing left and read as insects or scratches"): "the grit fades with the smoke: no streak is drawn after
  // the smoke's last drawn tick, and from the thirteenth tick on no streak is stronger than the smoke at the same tick (a test on the drawn
  // strength by tick, no picture taken anew)". The thirteenth tick is the sheet's own count: 13 ticks after the pop went off.
  const THIRTEENTH = 13;
  // The specks fade by the same rule; the smoke's strength at a tick is the pair's, a first and its second laid over each other.
  const gritAt = (ago: number, book: FrameBook = land1, pct?: number): number[] => specksOf(lay(GROUND, ago, {}, book, undefined, pct).parts).map((p) => p.alpha);
  const smokeAt = (ago: number, pct?: number): number[] => pairOf(lay(SMOKE, ago, {}, land1, undefined, pct).pics);

  it('THE GRIT FADES WITH THE SMOKE: no speck is drawn after the smoke\'s last drawn tick', () => {
    const drawn = (a: number[]): boolean => a.some((v) => v > 0);
    const lastSmoke = Math.max(...Array.from({ length: LIFE + 8 }, (_, ago) => ago).filter((ago) => drawn(smokeAt(ago))));
    expect(lastSmoke).toBeLessThan(LIFE);
    expect(drawn(gritAt(lastSmoke))).toBe(true);
    for (let ago = lastSmoke + 1; ago < LIFE + 8; ago++) expect(drawn(gritAt(ago))).toBe(false);
  });

  it('THE GRIT FADES WITH THE SMOKE: from the thirteenth tick on no speck is stronger than the smoke at the same tick, at every brightness, and no speck ever grows stronger', () => {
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

  it('lands 2 to 8 (no puff in the pack): the specks are laid and fade as they do where the smoke is drawn, tick for tick', () => {
    for (let ago = 0; ago < LIFE + 2; ago++) { expect(gritAt(ago, otherLand)).toEqual(gritAt(ago)); if (ago >= 1 && ago < LIFE) expect(gritAt(ago, otherLand).length).toBeGreaterThanOrEqual(DEAD_FUSE.specksLeast); }
  });
});

describe('S2, the smoke, on the smoke look: the lead\'s three changes of Dec 6, 2026, 5:39 AM MT', () => {
  const puffs = (ago: number, o: Record<string, number> = {}): Pic[] => lay(SMOKE, ago, o).pics;

  // THE LEAD'S RULING of Dec 6, 2026, 8:14 AM MT on the sheet of 8:13 AM MT (assets-src/fx-keg/puff_sheet.py, proof/puff-measures.json): "The
  // keg's older puff (fx-keg/puff-2) as wide as the built one (1.0), at 0.6, red first, for T53: of the four it alone reads as smoke lying low and
  // not as a pile of stones ... The fifth wider is refused ... The width stays one named pick".
  it('is the keg\'s kept OLDER puff with its rim FEATHERED (fx-keg/puff-soft) where the pack holds it, the older puff itself (fx-keg/puff-2) laid the same where it does not yet; each of the pick\'s count laid twice, and nothing else; the ground look lays none', () => {
    expect(DEAD_FUSE_PUFF).toBe(KEG_PUFFS[1]);
    expect(DEAD_FUSE_PUFF).toBe('fx-keg/puff-2');
    for (let ago = 1; ago < LIFE; ago++) {
      expect(puffs(ago).map((p) => p.frame)).toEqual(Array(2 * DEAD_FUSE.puffs).fill(DEAD_FUSE_PUFF_SOFT));
      const before = lay(SMOKE, ago, {}, land1Before).pics;
      expect(before.map((p) => p.frame)).toEqual(Array(2 * DEAD_FUSE.puffs).fill(DEAD_FUSE_PUFF));
      // the same places, turns and strengths; the soft one laid narrower by its own cut, so a pixel of it is as large as a pixel of the older puff
      const bare = (p: Pic): Pic => ({ ...p, frame: '', sx: 0, sy: 0 });
      expect(before.map(bare)).toEqual(puffs(ago).map(bare));
      puffs(ago).forEach((p, i) => {
        expect(p.sx / before[i]!.sx).toBeCloseTo(SOFT.wL / PUFF.wL, 12);
        expect(p.sy / p.sx).toBeCloseTo(SOFT.hL / SOFT.wL, 12);
        expect(before[i]!.sy / before[i]!.sx).toBeCloseTo(PUFF.hL / PUFF.wL, 12);
      });
      expect(lay(GROUND, ago).pics).toEqual([]);
    }
    expect(DEAD_FUSE.puffs).toBe(5);
  });

  it('CHANGE 1: the firsts start at 0.6 of their size with the flash, grow every tick of the strike to their full size at its end, and travel outward all the while', () => {
    expect(DEAD_FUSE.puffBorn).toBe(0.6);
    const firsts = (ago: number): Pic[] => firstsOf(puffs(ago));
    const full = firsts(STRIKE);
    expect(full).toHaveLength(DEAD_FUSE.puffs);
    for (let ago = 1; ago <= STRIKE; ago++) {
      const now = firsts(ago);
      now.forEach((p, i) => {
        expect(Math.abs(p.sx) / Math.abs(full[i]!.sx)).toBeCloseTo(DEAD_FUSE.puffBorn + (1 - DEAD_FUSE.puffBorn) * (ago / STRIKE), 12);
        expect(Math.abs(p.sy / p.sx)).toBeCloseTo(SOFT.hL / SOFT.wL, 12);
        if (ago < 2) return;
        const before = firsts(ago - 1)[i]!;
        expect(Math.abs(p.sx)).toBeGreaterThan(Math.abs(before.sx));
        expect(Math.hypot(p.x - AT.x, p.y - AT.y)).toBeGreaterThan(Math.hypot(before.x - AT.x, before.y - AT.y));
      });
    }
  });

  // THE RULING of 9:58 AM MT, cure b (the order of 9:11 AM MT): "each puff laid twice (the second later, larger, weaker) and turning a little, so
  // the lump opens as it thins, and the puffs rising from under the flash over the first two steps".
  it('CURE B: the smoke rises from under the flash over the first two steps: nothing on the tick the pop goes off, half the peak a tick later, the peak from the second', () => {
    expect(puffs(0)).toEqual([]);
    expect(STRIKE * DEAD_FUSE.puffRises).toBeCloseTo(2, 9);
    for (const whole of pairOf(puffs(1))) expect(whole).toBeCloseTo(DEAD_FUSE.puffPeak / 2, 12);
    for (let ago = 2; ago <= STRIKE; ago++) for (const whole of pairOf(puffs(ago))) expect(whole).toBeCloseTo(DEAD_FUSE.puffPeak, 12);
  });

  it('CURE B: each puff is laid twice, the second under the first: LATER (behind it on the same way while they fly, and never ahead), LARGER (by the pick, in the puff\'s own shape) and WEAKER through the strike', () => {
    expect(DEAD_FUSE.puffLarger).toBeGreaterThan(1);
    expect(STRIKE * DEAD_FUSE.puffLate).toBeCloseTo(1.5, 9);
    for (const id of [0, 7, 8, 311]) for (let ago = 1; ago < LIFE; ago++) {
      const all = puffs(ago, { id }), first = firstsOf(all), second = secondsOf(all);
      expect(all).toHaveLength(2 * DEAD_FUSE.puffs);
      const up = (p: Pic, q: Pic): number => Math.atan2(p.y - q.y, p.x - q.x);
      first.forEach((f, i) => {
        const s = second[i]!;
        expect(Math.abs(s.sx) / Math.abs(f.sx)).toBeCloseTo(DEAD_FUSE.puffLarger, 12);
        expect(Math.abs(s.sy / s.sx)).toBeCloseTo(Math.abs(f.sy / f.sx), 12);
        // behind on the same way: the first is further from the death point, and the line between them runs along the way
        const way = popPuffs(id)[i]!.way;
        const gone = (p: Pic): number => (p.x - AT.x) * Math.cos(way) + (p.y - AT.y) * Math.sin(way);
        expect(gone(f)).toBeGreaterThan(gone(s));
        const along = Math.atan2(Math.sin(way) * DEAD_FUSE.flashFlat, Math.cos(way));
        expect(Math.abs(((up(f, s) - along) % TURN + TURN + Math.PI) % TURN - Math.PI)).toBeLessThan(1e-6);
        if (ago <= STRIKE) expect(s.alpha).toBeLessThan(f.alpha);
      });
    }
  });

  it('CURE B: the lump gives way as it thins: the first\'s share of the pair\'s strength falls over the recovery from the pick\'s three quarters to under a third, the second is the stronger at the end, and the two together are never stronger than the one puff the ruling of 7:53 AM MT allows', () => {
    expect([DEAD_FUSE.puffCoreFrom, DEAD_FUSE.puffCoreTo]).toEqual([0.75, 0.3]);
    for (let ago = 1; ago < LIFE; ago++) {
      const all = puffs(ago), first = firstsOf(all), second = secondsOf(all), pair = pairOf(all);
      const rec = Math.max(0, (ago - STRIKE) / RECOVER);
      first.forEach((f, i) => {
        expect(f.alpha / pair[i]!).toBeCloseTo(DEAD_FUSE.puffCoreFrom + (DEAD_FUSE.puffCoreTo - DEAD_FUSE.puffCoreFrom) * rec, 9);
        expect(pair[i]!).toBeLessThanOrEqual(DEAD_FUSE.puffPeak + 1e-12);
        expect(second[i]!.alpha).toBeGreaterThan(0);
      });
    }
    const last = puffs(LIFE - 1);
    firstsOf(last).forEach((f, i) => expect(secondsOf(last)[i]!.alpha).toBeGreaterThan(f.alpha));
  });

  it('CURE B: they turn a little: each first turns the pick\'s half radian over the pop\'s life, evenly, its second the other way from a quarter turn off, so the two never lie on each other the same way twice', () => {
    expect(DEAD_FUSE.puffSpin).toBe(0.5);
    for (const id of [0, 7, 8, 311]) {
      const thrown = popPuffs(id);
      for (let ago = 1; ago < LIFE; ago++) {
        const all = puffs(ago, { id });
        firstsOf(all).forEach((f, i) => {
          const s = secondsOf(all)[i]!, turn = thrown[i]!.turn, sense = turn < 0 ? -1 : 1;
          expect(f.rot).toBeCloseTo(turn + sense * DEAD_FUSE.puffSpin * (ago / LIFE), 12);
          expect(s.rot).toBeCloseTo(turn + Math.PI / 2 - sense * DEAD_FUSE.puffSpin * (ago / LIFE), 12);
        });
      }
    }
  });

  it('CHANGE 2: their sizes are unequal, 0.7 to 1.1 of the drawn size (the pick\'s share of the radius at the strike\'s end), and no two of a pop are alike, on every count', () => {
    expect([DEAD_FUSE.puffLeast, DEAD_FUSE.puffMost]).toEqual([0.7, 1.1]);
    for (let id = 0; id < 400; id++) {
      const sizes = popPuffs(id).map((p) => p.size).sort((a, b) => a - b);
      expect(sizes[0]).toBeCloseTo(DEAD_FUSE.puffLeast, 12);
      expect(sizes[sizes.length - 1]).toBeCloseTo(DEAD_FUSE.puffMost, 12);
      for (let i = 1; i < sizes.length; i++) expect(sizes[i]! - sizes[i - 1]!).toBeGreaterThan(0.05);
      const drawn = firstsOf(lay(SMOKE, STRIKE, { id }, land1Before).pics).map((p) => Math.abs(p.sx) / (R * DEAD_FUSE.puffSize * DEAD_FUSE.puffWide)).sort((a, b) => a - b);
      drawn.forEach((s, i) => expect(s).toBeCloseTo(sizes[i]!, 12));
    }
    // the ruling of 8:14 AM MT: the older puff is laid as WIDE as the young one was (the width one named pick, 1.0), its height by its own shape
    expect(DEAD_FUSE.puffWide).toBe(1);
    for (const p of lay(SMOKE, STRIKE).pics) expect(Math.abs(p.sy / p.sx)).toBeCloseTo(SOFT.hL / SOFT.wL, 12);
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
      const drawn = gaps(firstsOf(lay(SMOKE, STRIKE, { id }).pics).map((p) => Math.atan2((p.y - AT.y + R * DEAD_FUSE.puffRise / 2) / DEAD_FUSE.flashFlat, p.x - AT.x))).sort((a, b) => a - b);
      drawn.forEach((g, i) => expect(g).toBeCloseTo(thrown[i]!, 9));
      orders.add(gaps(popPuffs(id).map((p) => p.way)).map((g) => Math.round(g / DEG)).join(','));
    }
    // the gaps do not stand in one order on every pop
    expect(orders.size).toBeGreaterThan(20);
  });

  // THE LEAD'S RULING of Dec 6, 2026, 7:53 AM MT, on the heap's sheets of 7:28 AM MT (assets-src/fx-keg/heap_sheet.py: under a chain of
  // nineteen pops a warning's edge lay two fifths to a half covered): "The puffs' peak 0.6: YES, red first, a named pick in your look".
  // It takes the place of change 3's 0.8 ("their peak strength is 0.8, never whole").
  it('CHANGE 3, RULED AGAIN on the heap of a long chain: the smoke\'s strength is the look\'s named pick of 0.6 at the most, on every tick and every count, no picture of it and no pair of them stronger: the peak through the strike once it has risen, thinning to nothing over the recovery', () => {
    expect(DEAD_FUSE.puffPeak).toBe(0.6);
    for (const id of [0, 7, 8, 311]) for (let ago = 1; ago < LIFE; ago++) {
      const all = puffs(ago, { id });
      for (const p of all) expect(p.alpha).toBeLessThan(DEAD_FUSE.puffPeak);
      for (const whole of pairOf(all)) {
        expect(whole).toBeLessThanOrEqual(DEAD_FUSE.puffPeak + 1e-12);
        if (ago > STRIKE) expect(whole).toBeLessThan(pairOf(puffs(ago - 1, { id }))[0]!);
      }
    }
    expect(Math.max(...pairOf(puffs(LIFE - 1)))).toBeLessThan(0.02);
  });

  it('stays low and inside the pop: no puff\'s middle leaves the radius, and it rises the pick\'s small share of it (l.305: "a low burst")', () => {
    for (let ago = 0; ago < LIFE; ago++) for (const p of puffs(ago)) expect(Math.hypot(p.x - AT.x, p.y - AT.y)).toBeLessThan(R);
    expect(DEAD_FUSE.puffRise).toBeLessThan(0.1);
  });

  it('two pops side by side are never the same picture: no two of sixty counts that follow each other lay the same smoke or the same grit', () => {
    const key = (p: { x: number; y: number; sx: number; rot: number }[]): string => JSON.stringify(p.map((x) => [Math.round(x.x * 1e4), Math.round(x.y * 1e4), Math.round(x.sx * 1e4), Math.round(x.rot * 1e4)]));
    const smoke = new Set<string>(), grit = new Set<string>();
    for (let id = 100; id < 160; id++) { smoke.add(key(lay(SMOKE, STRIKE, { id }).pics)); grit.add(key(specksOf(lay(GROUND, STRIKE, { id }).parts))); }
    expect(smoke.size).toBe(60);
    expect(grit.size).toBe(60);
    // a count as large as a count can be is a count like another
    expect(lay(SMOKE, 3, { id: Number.MAX_SAFE_INTEGER - 9 }).pics).toHaveLength(2 * DEAD_FUSE.puffs);
  });
});

describe('the bounds', () => {
  it('lands 2 to 8 (a pack that holds no puff): the flash and the specks alone, the smoke look lays nothing (the lead, Dec 6, 2026, 4:37 AM MT)', () => {
    for (let ago = 0; ago < LIFE; ago++) {
      expect(lay(SMOKE, ago, {}, otherLand)).toEqual({ pics: [], parts: [] });
      expect(lay(GROUND, ago, {}, otherLand)).toEqual(lay(GROUND, ago));
    }
    expect(lay(GROUND, 1, {}, () => null).pics).toEqual([]);
    expect(flashOf(lay(GROUND, 1, {}, () => null).parts)).toHaveLength(DEAD_FUSE.flashDiscs);
    expect(specksOf(lay(GROUND, 1, {}, () => null).parts)).toHaveLength(popSpecks(7).length);
  });

  // THE LEAD'S BOUND of Dec 6, 2026, 2:37 AM MT: "a picture is never drawn larger than its file"; held at the level's start view (5:29 AM MT).
  it('no picture of it is drawn larger than its file: the elite\'s pop (the largest radius the card names) at the level\'s start view in the sharpest window, on every tick', () => {
    const px = sharpest().pxPerL / settingNumber('field_zoom_start');
    expect(R_ELITE).toBeGreaterThan(R);
    for (let ago = 0; ago < LIFE; ago++) {
      // the second of each pair is the larger: it is the one the bound bears on
      for (const p of lay(SMOKE, ago, { size: R_ELITE }).pics) { expect(Math.abs(p.sx) * px).toBeLessThanOrEqual(SOFT.wPx); expect(Math.abs(p.sy) * px).toBeLessThanOrEqual(SOFT.hPx); }
      for (const p of lay(SMOKE, ago, { size: R_ELITE }, land1Before).pics) { expect(Math.abs(p.sx) * px).toBeLessThanOrEqual(PUFF.wPx); expect(Math.abs(p.sy) * px).toBeLessThanOrEqual(PUFF.hPx); }
      // the ground look lays no picture at all: the flash and the specks are the code's own discs
      expect(lay(GROUND, ago, { size: R_ELITE }).pics).toEqual([]);
    }
  });
});
