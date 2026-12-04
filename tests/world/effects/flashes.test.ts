// The mutations' shapes of one tick that had no painter until FX 16: the storm line's sparks, the holy line's
// wings, the blight line's puff and spread; and the Blight Curse's thread and its return. Each is laid from
// pieces the pack already holds: the book here is made by the pack's own script.
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import type { WorldItem, WorldPainter, WorldSink } from '../../../src/contracts/world';
import { settingNumber, settingNumbers } from '../../../src/data/index';
import { arcsOfTheData, cursePainter, mutationLines, sunderLifeTicks, swingPaintedForL, weaponLines, wingArcDeg } from '../../../src/world/effects/index';
import { MUTATION_BLIGHT, MUTATION_HOLY, MUTATION_STORM, PUFF, SPARKS, WINGS, sporePuff, stormSparks, wingsOf } from '../../../src/world/effects/mutations';
import { BELL_PART, CENSER, CENSER_PART, CENSER_PART_SETTING, CURSE, CURSE_PART } from '../../../src/world/effects/open';
import type { EffectSettings, FrameBook, FrameFacts } from '../../../src/world/effects/steel';
import { ROOT, buildPart, readPart, sharpest } from '../../../pipeline/art/pack.mjs';

type Laid = { frame: string; x: number; y: number; sx: number; sy: number; rot: number; tint: number; alpha: number; add: boolean; ax: number; ay: number };
function run(painter: WorldPainter, it: WorldItem, now = 0): Laid[] {
  const laid: Laid[] = [];
  const sink = {
    now,
    add: () => { throw new Error('a painted piece lays no stand-in shape'); },
    picture: (frame: string, x: number, y: number, sx: number, sy: number, rot: number, tint: number, alpha: number, ax?: number, ay?: number, add?: boolean) => { laid.push({ frame, x, y, sx, sy, rot, tint, alpha, add: add === true, ax: ax ?? 0.5, ay: ay ?? 0.5 }); },
  };
  painter(it, sink as unknown as WorldSink);
  return laid;
}
const item = (over: Partial<WorldItem>): WorldItem => ({ kind: 'shape', id: 1, x: 0, y: 0, x2: 0, y2: 0, size: 0, size2: 0, angle: 0, arc: 0, facing: 1, look: '', form: 'base', t: 0, value: -1, flags: 0, ...over } as WorldItem);
// This file reads four parts' pictures to make its book: a time limit of its own, named (the lead's rule of Dec 4, 2026, 1:22 AM MT).
const PACK_READ_MS = 60_000;
vi.setConfig({ testTimeout: PACK_READ_MS });

const bright = (): EffectSettings => ({ blood: true, brightness: 1 });
const dim = (): EffectSettings => ({ blood: true, brightness: 0.5 });

const PACKED = new Map<string, FrameFacts>();
for (const part of [BELL_PART, CENSER_PART, CURSE_PART, 'fx-greatsword']) {
  const read = readPart(join(ROOT, 'assets-src', part)) as { part: unknown; faults: string[] };
  if (read.faults.length) throw new Error(read.faults.join('; '));
  for (const f of (buildPart(read.part, sharpest()) as { frames: { key: string; wL: number; hL: number; ax: number; ay: number }[] }).frames) PACKED.set(f.key, { wL: f.wL, hL: f.hL, ax: f.ax, ay: f.ay });
}
const book: FrameBook = (name) => PACKED.get(name) ?? null;
const LIFE = sunderLifeTicks();
const by = (look: string): WorldPainter => mutationLines(book).find((l) => l.look === look)!.painter;
describe('the storm line\'s sparks', () => {
  const reach = settingNumbers('mutation_storm_static_charge')[2]!;
  const scan = item({ look: MUTATION_STORM, shape: 'circle', id: 31, x: 5, y: -3, x2: 5, y2: -3, size: reach, stateSince: 100, until: 100, t: 1 });
  it('are crackles of the Thunder Bell\'s strike round the knight, none larger than the pack holds it, their far ends on the scan\'s rim', () => {
    const f = book(`${BELL_PART}/strike`)!;
    for (const size of [reach, reach * 2, reach / 3]) {
      const laid = run(by(MUTATION_STORM), { ...scan, size }, 100 + LIFE - 1);
      expect(laid.length).toBeGreaterThanOrEqual(SPARKS.fewest * 2);
      expect(laid.length % 2).toBe(0);
      for (const p of laid) {
        expect(p.frame).toBe(`${BELL_PART}/strike`);
        expect(Math.abs(p.sx)).toBeLessThanOrEqual(f.wL * SPARKS.most + 1e-12);
        expect(Math.abs(p.sx)).toBeLessThanOrEqual(size + 1e-12);
        expect(Math.hypot(p.x - 5, p.y + 3) + Math.abs(p.sx) / 2).toBeLessThanOrEqual(size + 1e-9);
      }
      // each crackle as paint and then as light, at one place
      for (let i = 0; i < laid.length; i += 2) { expect([laid[i]!.add, laid[i + 1]!.add]).toEqual([false, true]); expect([laid[i + 1]!.x, laid[i + 1]!.y]).toEqual([laid[i]!.x, laid[i]!.y]); }
    }
    // a wider scan (the mount's power grown) shows more crackles, not larger ones
    expect(run(by(MUTATION_STORM), { ...scan, size: reach * 3 }, 100).length).toBeGreaterThan(run(by(MUTATION_STORM), scan, 100).length);
  });
  it('go out over the life the data names, are over after it, and two scans do not show one crown', () => {
    const lit = (now: number): number => run(by(MUTATION_STORM), { ...scan, ...(now > 100 ? { endAt: 100 } : {}) } as WorldItem, now).reduce((a, p) => Math.max(a, p.alpha), 0);
    expect(lit(100)).toBeCloseTo(SPARKS.glow, 12);
    expect(lit(100 + LIFE - 1)).toBeLessThan(lit(100));
    expect(run(by(MUTATION_STORM), { ...scan, endAt: 100 } as WorldItem, 100 + LIFE)).toEqual([]);
    const a = run(by(MUTATION_STORM), scan, 100), b = run(by(MUTATION_STORM), { ...scan, id: 32 }, 100);
    expect(a.map((p) => [p.x, p.y])).not.toEqual(b.map((p) => [p.x, p.y]));
    expect(run(by(MUTATION_STORM), scan, 102)).toEqual(run(by(MUTATION_STORM), scan, 102));
  });
  it('answer a circle alone and are dimmed by the brightness', () => {
    expect(run(by(MUTATION_STORM), { ...scan, shape: 'sector' } as WorldItem, 100)).toEqual([]);
    const full = run(stormSparks(book, bright), { ...scan, t: 0 }), half = run(stormSparks(book, dim), { ...scan, t: 0 });
    for (let i = 0; i < full.length; i++) expect(half[i]!.alpha).toBeCloseTo(full[i]!.alpha / 2, 12);
  });
});

describe('the holy line\'s wings', () => {
  const [, reach, width] = settingNumbers('mutation_holy_wings_of_light') as [number, number, number];
  const BODY = settingNumber('rider_body_radius_L');
  const long = BODY + reach;
  // the rules' box of one side: from the knight (2, 1) out across his facing, as shapeBox lays it and the scene lists it
  const wing = (side: 1 | -1): WorldItem => item({ look: MUTATION_HOLY, shape: 'box', id: 9, x: 2, y: 1 + (side * long) / 2, x2: 2, y2: 1 + side * long, size: width / 2, angle: (side * Math.PI) / 2, stateSince: 200, until: 200, t: 1 });
  it('lay the narrowest blade of the data, in gold', () => {
    expect(wingArcDeg()).toBe(Math.min(...arcsOfTheData()));
    for (const p of run(by(MUTATION_HOLY), wing(1), 203)) { expect(p.frame.startsWith(`fx-greatsword/cut-${wingArcDeg()}-`)).toBe(true); expect(p.tint).toBe(WINGS.tint); }
    // light before paint: the upper wing lies over the knight
    const [paint, light] = run(by(MUTATION_HOLY), wing(1), 200);
    expect(paint!.alpha / light!.alpha).toBeCloseTo(WINGS.body / WINGS.glow, 12);
    expect(WINGS.body).toBeLessThan(WINGS.glow);
  });
  it('a wing is two crescents back to back on the box\'s long middle line: both pass through the knight\'s flank and the far end, mirrored, and neither bulges out of the box', () => {
    const half = (wingArcDeg() * Math.PI) / 360;
    for (const side of [1, -1] as const) {
      const seen: WorldItem[] = [];
      wingsOf((it) => { seen.push(it); }, { flashLifeTicks: LIFE, wingArcDeg: wingArcDeg(), riderBodyL: BODY })(wing(side), { now: 200, add: () => undefined, picture: () => undefined });
      expect(seen).toHaveLength(2);
      const [a, b] = seen as [WorldItem, WorldItem];
      expect([a.facing, b.facing]).toEqual([1, -1]);
      for (const c of seen) {
        expect(c.shape).toBe('sector');
        expect(c.arc).toBeCloseTo(half, 12);
        // the knight's flank and the box's far end lie on the crescent's rim, at the two ends of its arc
        expect(Math.hypot(2 - c.x, 1 + side * BODY - c.y)).toBeCloseTo(c.size, 9);
        expect(Math.hypot(2 - c.x, 1 + side * long - c.y)).toBeCloseTo(c.size, 9);
        // the far point of its bulge is inside the box's half width
        const bulge = Math.abs(c.x + Math.cos(c.angle) * c.size - 2);
        expect(bulge).toBeLessThanOrEqual(width / 2 + 1e-9);
        expect(Math.abs(Math.sin(c.angle))).toBeLessThan(1e-9);
      }
      // one bulges to each side of the line
      expect(Math.cos(a.angle) * Math.cos(b.angle)).toBeCloseTo(-1, 9);
      // the flare (the end the sweep reaches last) of both is the far end: sense 1 ends clockwise of the middle, sense -1 against it (y down)
      for (const c of seen) {
        const end = c.angle + c.facing * half;
        expect([c.x + Math.cos(end) * c.size, c.y + Math.sin(end) * c.size].map((v) => +v.toFixed(9))).toEqual([2, +(1 + side * long).toFixed(9)]);
      }
    }
  });
  it('sweep from the knight outward over the life the data names, as paint and as light, and are over after it', () => {
    const first = run(by(MUTATION_HOLY), wing(1), 200), last = run(by(MUTATION_HOLY), { ...wing(1), endAt: 200 } as WorldItem, 200 + LIFE - 1);
    expect(first).toHaveLength(4);
    expect(first.map((p) => p.add)).toEqual([false, true, false, true]);
    expect(first[0]!.frame.endsWith('-1')).toBe(true);
    expect(Number(last[0]!.frame.split('-').pop())).toBeGreaterThan(1);
    expect(run(by(MUTATION_HOLY), { ...wing(1), endAt: 200 } as WorldItem, 200 + LIFE)).toEqual([]);
    expect(run(by(MUTATION_HOLY), { ...wing(1), shape: 'circle' } as WorldItem, 200)).toEqual([]);
    // no piece is laid larger than the pack holds it
    for (const p of [...first, ...last]) expect(Math.abs(p.sx)).toBeLessThanOrEqual(book(p.frame)!.wL + 1e-9);
    expect(swingPaintedForL()).toBeGreaterThan(0);
  });
  it('with no arc to bend to, or a box of no length, nothing is laid', () => {
    const none: WorldItem[] = [];
    wingsOf((it) => { none.push(it); }, { flashLifeTicks: LIFE })(wing(1), { now: 200, add: () => undefined, picture: () => undefined });
    wingsOf((it) => { none.push(it); }, { flashLifeTicks: LIFE, wingArcDeg: wingArcDeg() })({ ...wing(1), x2: 2, y2: 1 + long / 2 } as WorldItem, { now: 200, add: () => undefined, picture: () => undefined });
    expect(none).toEqual([]);
  });
});

describe('the blight line\'s puff and its spread', () => {
  const R = settingNumber(CENSER_PART_SETTING);
  const puffR = settingNumbers('mutation_blight_plague_hide')[1]!, spreadR = settingNumbers('mutation_blight_blightborn')[1]!;
  const puff = item({ look: MUTATION_BLIGHT, shape: 'circle', id: 4, x: 1, y: 1, x2: 1, y2: 1, size: puffR, stateSince: 300, until: 300, t: 1 });
  const spread = item({ look: MUTATION_BLIGHT, shape: 'circle', id: 5, x: 4, y: 2, x2: 1, y2: 1, size: spreadR, stateSince: 300, until: 300, t: 1 });
  it('throw the Censer\'s curls out to the rules\' radius in the blight\'s green, never past it, thinning to nothing: one picture, paint, no closed rim and no added light (BUILD-37 4, the lead, Dec 3, 2026, 11:13 PM MT)', () => {
    const smoke = book(`${CENSER_PART}/curls`)!;
    expect(book(`${CENSER_PART}/smoke`)).toBeNull();
    let before = 0, lit = Infinity;
    for (let now = 300; now < 300 + LIFE; now++) {
      const laid = run(by(MUTATION_BLIGHT), { ...puff, ...(now > 300 ? { endAt: 300 } : {}) } as WorldItem, now);
      expect(laid.map((p) => p.frame)).toEqual([`${CENSER_PART}/curls`]);
      expect(laid.map((p) => p.add)).toEqual([false]);
      for (const p of laid) { expect(p.tint).toBe(PUFF.tint); expect([p.x, p.y]).toEqual([1, 1]); }
      // the farthest curl ends at the part's radius from its anchor: laid, at this radius of the game
      const rim = R * (laid[0]!.sx / smoke.wL);
      expect(rim).toBeGreaterThan(before);
      expect(rim).toBeLessThanOrEqual(puffR + 1e-9);
      expect(laid[0]!.alpha).toBeLessThan(lit);
      expect(laid[0]!.alpha).toBeLessThanOrEqual(1);
      before = rim; lit = laid[0]!.alpha;
    }
    expect(run(by(MUTATION_BLIGHT), puff, 300)[0]!.sx / smoke.wL).toBeCloseTo((puffR / R) * PUFF.from, 12);
    expect(run(by(MUTATION_BLIGHT), { ...puff, endAt: 300 } as WorldItem, 300 + LIFE)).toEqual([]);
  });
  it('lay the curls under the plan\'s most opacity of a ground effect: at the Censer\'s share of it on the tick they are laid, less on every tick after, at the knight and at a death (BUILD-41A (b), the lead, Dec 4, 2026, 12:44 AM MT; game-plan/BALANCE-weapons.md l.1211)', () => {
    const most = settingNumber('weapon_ground_alpha_max') * CENSER.under;
    expect(most).toBeGreaterThan(0);
    for (const one of [puff, spread]) {
      for (let now = 300; now < 300 + LIFE; now++) {
        const curls = run(by(MUTATION_BLIGHT), { ...one, ...(now > 300 ? { endAt: 300 } : {}) } as WorldItem, now)[0]!;
        expect(curls.frame).toBe(`${CENSER_PART}/curls`);
        expect(curls.add).toBe(false);
        expect(curls.alpha).toBeLessThanOrEqual(most + 1e-12);
      }
      // as strong as the Censer's smoke on the tick it is laid, and no weaker: the cap is the cure, not a fainter puff
      expect(run(by(MUTATION_BLIGHT), one, 300)[0]!.alpha).toBeCloseTo(most, 12);
    }
  });
  it('at a death, not at the knight, lay the Blight Curse\'s strike in the middle too, no larger than the pack holds it', () => {
    const laid = run(by(MUTATION_BLIGHT), spread, 302);
    expect(laid.map((p) => p.frame)).toEqual([`${CENSER_PART}/curls`, `${CURSE_PART}/strike`, `${CURSE_PART}/strike`]);
    const strike = book(`${CURSE_PART}/strike`)!;
    for (const p of laid.slice(1)) { expect([p.x, p.y]).toEqual([4, 2]); expect(p.sx).toBeLessThanOrEqual(strike.wL * PUFF.most + 1e-12); expect(p.sx).toBeLessThanOrEqual(2 * spreadR); }
    expect(run(by(MUTATION_BLIGHT), puff, 302)).toHaveLength(1);
    // the knight rides on while his puff is listed on where it lay: it is still his own
    expect(run(by(MUTATION_BLIGHT), { ...puff, x2: 1 + puffR * PUFF.own * 0.9 } as WorldItem, 302)).toHaveLength(1);
    expect(run(by(MUTATION_BLIGHT), { ...puff, x2: 1 + puffR * PUFF.own * 1.1 } as WorldItem, 302)).toHaveLength(3);
  });
  it('answer a circle alone and are dimmed by the brightness', () => {
    expect(run(by(MUTATION_BLIGHT), { ...puff, shape: 'box' } as WorldItem, 300)).toEqual([]);
    const cap = settingNumber('weapon_ground_alpha_max');
    const full = run(sporePuff(book, bright, R, cap), { ...spread, t: 0.2 }), half = run(sporePuff(book, dim, R, cap), { ...spread, t: 0.2 });
    for (let i = 0; i < full.length; i++) expect(half[i]!.alpha).toBeCloseTo(full[i]!.alpha / 2, 12);
    expect(run(sporePuff(book, bright, 0, cap), spread)).toEqual([]);
    // with no most given there is no paint for the floor: the strike on the body alone is laid
    expect(run(sporePuff(book, bright, R, 0), { ...spread, t: 0.2 }).map((p) => p.frame)).toEqual([`${CURSE_PART}/strike`, `${CURSE_PART}/strike`]);
    expect(run(sporePuff(book, bright, R, 0), { ...puff, t: 0.2 })).toEqual([]);
    // a most over the whole is the whole
    expect(run(sporePuff(book, bright, R, 2), { ...puff, t: 0 })[0]!.alpha).toBeCloseTo(PUFF.body, 12);
  });
});

describe('the Blight Curse\'s thread over the book', () => {
  const curse = (): WorldPainter => weaponLines(book).find((l) => l.look === 'blight_curse')!.painter;
  const thread = item({ look: 'blight_curse', shape: 'capsule', id: 77, x: 1, y: 2, x2: 4, y2: 6, size: 0, stateSince: 40, until: 40, t: 1 });
  it('runs from where the curse leaves to the body struck, as wide as it was painted whatever the rules\' radius, and strikes when it arrives', () => {
    const vine = book(`${CURSE_PART}/vine`)!;
    const all: Laid[] = [];
    for (let now = 40; now < 40 + LIFE; now++) all.push(...run(curse(), { ...thread, ...(now > 40 ? { endAt: 40 } : {}) } as WorldItem, now));
    const vines = all.filter((p) => p.frame === `${CURSE_PART}/vine`), strikes = all.filter((p) => p.frame === `${CURSE_PART}/strike`);
    expect(vines.length).toBeGreaterThan(0);
    expect(strikes.length).toBeGreaterThan(0);
    for (const p of vines) {
      expect(Math.abs(p.sy)).toBe(vine.hL);
      expect(p.rot).toBeCloseTo(Math.atan2(4, 3), 12);
      // on the line between the two bodies
      const along = ((p.x - 1) * 3 + (p.y - 2) * 4) / 25;
      expect(along).toBeGreaterThan(0); expect(along).toBeLessThan(1);
      expect(Math.abs((p.x - 1) * 4 - (p.y - 2) * 3)).toBeLessThan(1e-9);
    }
    for (const p of strikes) expect([p.x, p.y]).toEqual([4, 6]);
    expect(run(curse(), { ...thread, endAt: 40 } as WorldItem, 40 + LIFE)).toEqual([]);
  });
  it('a return, both ends on the one body, lays the strike alone on it, out and back', () => {
    const back = { ...thread, x2: 1, y2: 2 } as WorldItem;
    const sizes: number[] = [];
    for (let now = 40; now < 40 + LIFE; now++) {
      const laid = run(curse(), { ...back, ...(now > 40 ? { endAt: 40 } : {}) } as WorldItem, now);
      expect(laid.length).toBeGreaterThan(0);
      for (const p of laid) { expect(p.frame).toBe(`${CURSE_PART}/strike`); expect([p.x, p.y]).toEqual([1, 2]); }
      sizes.push(laid[0]!.sx);
    }
    const strike = book(`${CURSE_PART}/strike`)!;
    expect(sizes[0]).toBeCloseTo(strike.wL * CURSE.returnFrom, 12);
    const most = Math.max(...sizes);
    expect(most).toBeGreaterThan(sizes[0]!);
    expect(most).toBeLessThanOrEqual(strike.wL + 1e-12);
    // out, and back
    expect(sizes.at(-1)!).toBeLessThan(most);
    expect(sizes.indexOf(most)).toBeGreaterThan(0);
    expect(sizes.indexOf(most)).toBeLessThan(sizes.length - 1);
  });
  it('the painter alone lays nothing for two places that are not places', () => {
    expect(run(cursePainter(book), item({ x: NaN, x2: 1 }))).toEqual([]);
  });
});
