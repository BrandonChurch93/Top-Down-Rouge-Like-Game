// The mutations' shapes of one tick that had no painter until FX 16: the storm line's sparks, the holy line's
// wings, the blight line's puff and spread; and the Blight Curse's thread and its return. Each is laid from
// pieces the pack already holds: the book here is made by the pack's own script.
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import type { WorldItem, WorldPainter, WorldSink } from '../../../src/contracts/world';
import { settingNumber, settingNumbers } from '../../../src/data/index';
import { arcsOfTheData, cursePainter, deathFacts, deathPainter, mutationLines, sunderLifeTicks, swingPaintedForL, weaponLines, wingArcDeg } from '../../../src/world/effects/index';
import { MUTATION_BLIGHT, MUTATION_HOLY, MUTATION_STORM, PUFF, ROT_BURST, SPARKS, WINGS, rotBurst, sporePuff, stormSparks, wingsOf } from '../../../src/world/effects/mutations';
import type { BodyBox } from '../../../src/world/effects/mutations';
import { BELL_PART, CENSER, CENSER_PART, CENSER_PART_SETTING, CURSE, CURSE_PART } from '../../../src/world/effects/open';
import { PART as STEEL_PART } from '../../../src/world/effects/steel';
import type { EffectSettings, FrameBook, FrameFacts } from '../../../src/world/effects/steel';
import { deathBurstTicks } from '../../../src/scenes/level/kinds';
import { ticksOf } from '../../../src/sim/contract/ticks';
import { eliteClipTable, regularClipTable } from '../../../src/world/bodies/plan';
import { ROOT, buildPart, readPart, sharpest } from '../../../pipeline/art/pack.mjs';

type Laid = { frame: string; x: number; y: number; sx: number; sy: number; rot: number; tint: number; alpha: number; add: boolean; ax: number; ay: number };
function run(painter: WorldPainter, it: WorldItem, now = 0, flashing?: string): Laid[] {
  const laid: Laid[] = [];
  const sink = {
    now,
    ...(flashing === undefined ? {} : { flashing }),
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
for (const part of [BELL_PART, CENSER_PART, CURSE_PART, 'fx-greatsword', STEEL_PART]) {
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
  it('O1146 (R94): on a kept circle that names `keptUntil` the puff and its stain read their life from the ITEM, `sink.now` less `endAt` over `keptUntil` less `endAt`, whatever length the scene keeps it for: shown on every tick before the last listed, thinning each tick, the stain within it, and nothing past it', () => {
    const most = settingNumber('weapon_ground_alpha_max') * CENSER.under;
    for (const kept of [3, 6, LIFE, LIFE + 5]) {
      const at = (now: number): Laid[] => run(by(MUTATION_BLIGHT), { ...spread, ...(now > 300 ? { endAt: 300, keptUntil: 300 + kept } : {}) } as WorldItem, now);
      let before = Infinity, stains = 0;
      for (let now = 300; now < 300 + kept; now++) {
        const laid = at(now);
        // the curls at the share of the kept time that is left, of their most: the life is the item's, not a length of the painter's
        expect(laid[0]!.frame).toBe(`${CENSER_PART}/curls`);
        expect(laid[0]!.alpha).toBeCloseTo(most * (1 - (now - 300) / kept), 12);
        expect(laid[0]!.alpha).toBeLessThan(before);
        before = laid[0]!.alpha;
        expect(laid.length).toBeLessThanOrEqual(2);
        if (laid.length === 2) { stains++; expect(laid[1]!.alpha).toBeGreaterThan(0); }
      }
      // the stain is seen inside the kept time (never on the tick the circle is laid: the bright moment is the body's), and never outlives the curls
      expect(at(300)).toHaveLength(1);
      expect(stains).toBeGreaterThan(0);
      // the last tick the scene lists it the whole is spent: nothing; and nothing past it
      expect(at(300 + kept)).toEqual([]);
      expect(at(300 + kept + 1)).toEqual([]);
    }
    // a scene that names none: as before, over the shortest hit's time
    expect(run(by(MUTATION_BLIGHT), { ...spread, endAt: 300 } as WorldItem, 300 + LIFE - 1)).not.toEqual([]);
    expect(run(by(MUTATION_BLIGHT), { ...spread, endAt: 300 } as WorldItem, 300 + LIFE)).toEqual([]);
  });
  it('at a death, not at the knight, leave a faint dark stain under the curls and NO strike: nothing of the ground look is light, nothing of it is brighter than the curls (BUILD-47 2, the manager, by the lead\'s mail of Dec 4, 2026, 6:12 AM MT: "What lies on the floor beyond, the stain and the spread\'s curls, stays in the capped layer")', () => {
    const most = settingNumber('weapon_ground_alpha_max') * CENSER.under;
    const strike = book(`${CURSE_PART}/strike`)!;
    let seen = 0;
    for (let now = 300; now < 300 + LIFE; now++) {
      const laid = run(by(MUTATION_BLIGHT), { ...spread, ...(now > 300 ? { endAt: 300 } : {}) } as WorldItem, now);
      expect(laid[0]!.frame).toBe(`${CENSER_PART}/curls`);
      expect(laid.every((p) => !p.add)).toBe(true);
      const stain = laid.slice(1);
      expect(stain.length).toBeLessThanOrEqual(1);
      for (const p of stain) {
        seen++;
        expect(p.frame).toBe(`${CURSE_PART}/strike`);
        expect(p.tint).toBe(PUFF.stainTint);
        expect([p.x, p.y]).toEqual([4, 2]);
        expect(p.alpha).toBeGreaterThan(0);
        expect(p.alpha).toBeLessThanOrEqual(most * PUFF.stain + 1e-12);
        // the curls and the stain over them hold the plan's most of a ground effect as one
        expect(1 - (1 - laid[0]!.alpha) * (1 - p.alpha)).toBeLessThanOrEqual(settingNumber('weapon_ground_alpha_max') + 1e-12);
        // no larger than the pack holds it, never past the rules' circle, and flat on the floor
        expect(p.sx).toBeLessThanOrEqual(strike.wL * PUFF.most + 1e-12);
        expect(p.sx).toBeLessThanOrEqual(2 * spreadR);
        expect(p.sy / p.sx).toBeCloseTo((strike.hL / strike.wL) * PUFF.stainFlat, 12);
        expect(p.rot).toBe(0);
      }
    }
    expect(seen).toBeGreaterThan(0);
    // a stain's colour is dark and is no red: never the danger colour (game-plan/BALANCE-weapons.md l.1212)
    const [r, g, b] = [(PUFF.stainTint >> 16) & 255, (PUFF.stainTint >> 8) & 255, PUFF.stainTint & 255];
    expect(Math.max(r, g, b)).toBeLessThan(96);
    expect(g).toBeGreaterThan(r);
    // the knight's own puff leaves none, and rides on with him while it is listed on where it lay
    expect(run(by(MUTATION_BLIGHT), puff, 302)).toHaveLength(1);
    expect(run(by(MUTATION_BLIGHT), { ...puff, x2: 1 + puffR * PUFF.own * 0.9 } as WorldItem, 302)).toHaveLength(1);
    expect(run(by(MUTATION_BLIGHT), { ...puff, x2: 1 + puffR * PUFF.own * 1.1 } as WorldItem, 302)).toHaveLength(2);
  });
  it('answer a circle alone and are dimmed by the brightness', () => {
    expect(run(by(MUTATION_BLIGHT), { ...puff, shape: 'box' } as WorldItem, 300)).toEqual([]);
    const cap = settingNumber('weapon_ground_alpha_max');
    const full = run(sporePuff(book, bright, R, cap), { ...spread, t: 0.2 }), half = run(sporePuff(book, dim, R, cap), { ...spread, t: 0.2 });
    for (let i = 0; i < full.length; i++) expect(half[i]!.alpha).toBeCloseTo(full[i]!.alpha / 2, 12);
    expect(run(sporePuff(book, bright, 0, cap), spread)).toEqual([]);
    // with no most given there is no paint for the floor: nothing is laid, at a death as at the knight
    expect(run(sporePuff(book, bright, R, 0), { ...spread, t: 0.2 })).toEqual([]);
    expect(run(sporePuff(book, bright, R, 0), { ...puff, t: 0.2 })).toEqual([]);
    // a most over the whole is the whole
    expect(run(sporePuff(book, bright, R, 2), { ...puff, t: 0 })[0]!.alpha).toBeCloseTo(PUFF.body, 12);
  });
});

// BUILD-47 2 (the manager, by the lead's mail of Dec 4, 2026, 6:12 AM MT; O1056): "the strike at a death is the dying body's
// own look, drawn with the body and outside the capped ground layer; the flash and the splash at its feet keep within
// the body's own picture and last no longer than the death. ... It obeys the player's slider and Flashing ... and it
// is never the danger colour". The seam: the scene says on the death's `burst` item that the rules laid the blight's
// spread about the fallen body (`state`, the mutation line's id); the bodies' painter says the box of the dying body's
// picture (src/world/bodies/index.ts, deathBoxL).
describe('the rot\'s burst at a death', () => {
  const strike = book(`${CURSE_PART}/strike`)!;
  const burst = (over: Partial<WorldItem> = {}): WorldItem => item({ kind: 'burst', look: 'enemy_la1_boar_raider', form: 'regular', id: 9, x: 3, y: -2, size: 0.4, state: MUTATION_BLIGHT, t: 0, value: 0, ...over });
  // boxes of this test, not of the game: lengths about a body's place, in L
  const BOXES: readonly (BodyBox | null)[] = [
    { left: 0.5, right: 0.7, up: 1.1, down: 0.2 },      // a tall body, its place at its feet, not the same either side
    { left: 1.4, right: 1.2, up: 0.5, down: 0.3 },      // a long low body
    { left: 0.05, right: 0.05, up: 0.08, down: 0.02 },  // a very small picture
    null,                                               // a stand-in of the scene's: the disc of the item's radius
  ];
  /** The box of a laid picture: its sides on the ground, whatever its anchor and its mirror. */
  const boxOf = (p: Laid): [number, number, number, number] => {
    const x0 = p.x - p.ax * p.sx, x1 = p.x + (1 - p.ax) * p.sx, y0 = p.y - p.ay * p.sy, y1 = p.y + (1 - p.ay) * p.sy;
    return [Math.min(x0, x1), Math.min(y0, y1), Math.max(x0, x1), Math.max(y0, y1)];
  };
  const SHARES = Array.from({ length: 41 }, (_, i) => i / 40);
  it('THE MEASURE: every picture of it, at every share of the death and under every word of Flashing, lies within the body\'s own picture: the box the bodies\' painter gives, taken at its narrower side so that the facing does not matter; within the disc of the body\'s radius where there is no painted body; unturned, and never larger than the pack holds it', () => {
    let laidAny = 0;
    for (const box of BOXES) {
      const painter = rotBurst(book, bright, () => box);
      for (const flashing of [undefined, 'reduced', 'off']) {
        for (const t of SHARES) {
          const it0 = burst({ t });
          const laid = run(painter, it0, 0, flashing);
          const half = box ? Math.min(box.left, box.right) : it0.size, up = box ? box.up : it0.size, down = box ? box.down : it0.size;
          for (const p of laid) {
            laidAny++;
            expect(p.frame).toBe(`${CURSE_PART}/strike`);
            expect(p.rot).toBe(0);
            const [x0, y0, x1, y1] = boxOf(p);
            expect(x0).toBeGreaterThanOrEqual(it0.x - half - 1e-9);
            expect(x1).toBeLessThanOrEqual(it0.x + half + 1e-9);
            expect(y0).toBeGreaterThanOrEqual(it0.y - up - 1e-9);
            expect(y1).toBeLessThanOrEqual(it0.y + down + 1e-9);
            expect(Math.abs(p.sx)).toBeLessThanOrEqual(strike.wL + 1e-12);
            expect(Math.abs(p.sy)).toBeLessThanOrEqual(strike.hL + 1e-12);
          }
        }
      }
    }
    expect(laidAny).toBeGreaterThan(0);
  });
  it('is laid only on a burst the scene marks with the blight line\'s id: a death without the spread gets nothing, and nothing without a size or a frame', () => {
    const painter = rotBurst(book, bright, () => BOXES[0]!);
    expect(run(painter, burst({ t: 0.1 })).length).toBeGreaterThan(0);
    expect(run(painter, burst({ t: 0.1, state: undefined }))).toEqual([]);
    expect(run(painter, burst({ t: 0.1, state: 'mutation_fire' }))).toEqual([]);
    expect(run(rotBurst(book, bright, () => null), burst({ t: 0.1, size: 0 }))).toEqual([]);
    expect(run(rotBurst(book, bright, () => ({ left: 0, right: 1, up: 1, down: 1 })), burst({ t: 0.1 }))).toEqual([]);
    expect(run(rotBurst(() => null, bright, () => BOXES[0]!), burst({ t: 0.1 }))).toEqual([]);
  });
  it('the bright moment is on the body first: the flash (paint, then light) is whole on the first picture and gone at its share of the death; the splash at the feet lies flat under it, outlasts it and is gone with the death', () => {
    const painter = rotBurst(book, bright, () => BOXES[0]!);
    const first = run(painter, burst({ t: 0 }));
    expect(first.map((p) => p.add)).toEqual([false, false, true]);
    expect(first[0]!.alpha).toBeCloseTo(ROT_BURST.splash, 12);
    expect(first[1]!.alpha).toBeCloseTo(1, 12);
    expect(first[2]!.alpha).toBeCloseTo(ROT_BURST.glow, 12);
    // the flash stands on the middle of the body's picture; the splash lies at the foot of it
    const mid = -2 + (BOXES[0]!.down - BOXES[0]!.up) / 2;
    expect((boxOf(first[1]!)[1] + boxOf(first[1]!)[3]) / 2).toBeCloseTo(mid, 9);
    expect((boxOf(first[1]!)[0] + boxOf(first[1]!)[2]) / 2).toBeCloseTo(3, 9);
    expect(boxOf(first[0]!)[3]).toBeCloseTo(-2 + BOXES[0]!.down, 9);
    expect(first[0]!.sy / first[0]!.sx).toBeCloseTo((strike.hL / strike.wL) * ROT_BURST.splashFlat, 9);
    let lit = Infinity, wet = Infinity;
    for (const t of SHARES) {
      const laid = run(painter, burst({ t }));
      const light = laid.filter((p) => p.add), paint = laid.filter((p) => !p.add);
      if (t >= ROT_BURST.flashGone) { expect(light).toEqual([]); expect(paint.length).toBeLessThanOrEqual(1); }
      else { expect(light).toHaveLength(1); expect(paint).toHaveLength(2); expect(light[0]!.alpha).toBeLessThanOrEqual(lit); lit = light[0]!.alpha; }
      if (t >= 1) expect(laid).toEqual([]);
      else { expect(laid[0]!.alpha).toBeLessThanOrEqual(wet); wet = laid[0]!.alpha; }
      for (const p of laid) { expect(p.alpha).toBeGreaterThan(0); expect(p.alpha).toBeLessThanOrEqual(1); expect(p.tint).toBe(0xffffff); }
    }
    expect(run(painter, burst({ t: 0.99 }))).toHaveLength(1);
    expect(run(painter, burst({ t: 1 }))).toEqual([]);
  });
  it('obeys the player\'s slider and Flashing (game-plan/GAME-PLAN-settings.md l.34, l.36): every opacity times the brightness; under `reduced` no added light and the flash\'s paint capped; under `off` no flash on the body at all, the splash at the feet alone, as it was', () => {
    const at = burst({ t: 0.1 });
    const full = run(rotBurst(book, bright, () => BOXES[0]!), at), half = run(rotBurst(book, dim, () => BOXES[0]!), at);
    expect(half).toHaveLength(full.length);
    for (let i = 0; i < full.length; i++) expect(half[i]!.alpha).toBeCloseTo(full[i]!.alpha / 2, 12);
    expect(run(rotBurst(book, () => ({ blood: true, brightness: 0 }), () => BOXES[0]!), at)).toEqual([]);
    const reduced = run(rotBurst(book, bright, () => BOXES[0]!), at, 0, 'reduced');
    expect(reduced.map((p) => p.add)).toEqual([false, false]);
    expect(reduced[0]).toEqual(full[0]);
    expect(reduced[1]!.alpha).toBeLessThanOrEqual(ROT_BURST.reducedCap + 1e-12);
    expect(run(rotBurst(book, bright, () => BOXES[0]!), burst({ t: 0 }), 0, 'reduced')[1]!.alpha).toBeCloseTo(ROT_BURST.reducedCap, 12);
    const off = run(rotBurst(book, bright, () => BOXES[0]!), at, 0, 'off');
    expect(off).toEqual([full[0]]);
  });
  it('is laid over the death\'s own pieces by the painter the register is given for a burst, and a death without the spread is painted as it was', () => {
    const plain = run(deathPainter(book, () => BOXES[0]!), burst({ t: 0.1, state: undefined }));
    const rot = run(deathPainter(book, () => BOXES[0]!), burst({ t: 0.1 }));
    expect(plain.length).toBeGreaterThan(0);
    expect(rot.slice(0, plain.length)).toEqual(plain);
    expect(rot.length).toBeGreaterThan(plain.length);
    expect(rot.slice(plain.length).every((p) => p.frame === `${CURSE_PART}/strike`)).toBe(true);
  });
  it('lasts no longer than the death, where the scene shows the burst LONGER than it: a death\'s burst lives the plan\'s Steel fade (game-plan/ENEMIES-behaviours.md l.63, `steel_blood_fade_s`; src/scenes/level/kinds.ts, deathBurstTicks), past the shortest death of the plan\'s Clip table (l.629); the one who names the painter says the share of that life the death takes, and the rot lays nothing from the death\'s last tick on, tick for tick as when the burst lived the death alone', () => {
    const shortest = Math.min(ticksOf(regularClipTable().deathS), ticksOf(eliteClipTable().deathS));
    const life = deathBurstTicks();
    expect(shortest).toBeGreaterThan(0);
    expect(life).toBe(ticksOf(settingNumber('steel_blood_fade_s')));
    expect(life).toBeGreaterThan(shortest);
    const share = deathFacts().clipShare;
    expect(share).toBeCloseTo(shortest / life, 12);
    let laidAny = 0;
    for (const box of BOXES) {
      const turned = rotBurst(book, bright, () => box, share), was = rotBurst(book, bright, () => box);
      for (const flashing of [undefined, 'reduced', 'off']) {
        for (let n = 0; n <= life; n++) {
          const got = run(turned, burst({ t: n / life }), 0, flashing);
          if (n >= shortest) { expect(got, `tick ${n}`).toEqual([]); continue; }
          const want = run(was, burst({ t: n / shortest }), 0, flashing);
          expect(got.map((p) => p.frame), `tick ${n}`).toEqual(want.map((p) => p.frame));
          got.forEach((p, k) => {
            laidAny++;
            const w = want[k]!;
            for (const key of ['x', 'y', 'sx', 'sy', 'rot', 'alpha', 'ax', 'ay'] as const) expect(p[key], `tick ${n}, ${key}`).toBeCloseTo(w[key], 9);
            expect(p.add).toBe(w.add);
          });
        }
      }
    }
    expect(laidAny).toBeGreaterThan(0);
    // as the game names it (deathPainter): from the death's last tick on a body the blight burst from lays what a plain death lays, the spray alone
    const game = deathPainter(book, () => BOXES[0]!);
    const SPRAY = [`${STEEL_PART}/blood-1`, `${STEEL_PART}/blood-2`, `${STEEL_PART}/grit`];
    let late = 0;
    for (let n = shortest; n < life; n++) {
      const laid = run(game, burst({ t: n / life }));
      expect(laid.filter((p) => !SPRAY.includes(p.frame)).map((p) => p.frame), `tick ${n}`).toEqual([]);
      late += laid.length;
    }
    expect(late).toBeGreaterThan(0);
    expect(run(game, burst({ t: 1 }))).toEqual([]);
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
