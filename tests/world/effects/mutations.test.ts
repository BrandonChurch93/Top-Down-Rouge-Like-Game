// What the knight's mutations lay: the fire line's trail on its capsules, the frost line's breath on its
// sector, the steel line's pulse on its circle. Each is a function of its item and of the sink's `now` alone.
import { describe, expect, it } from 'vitest';
import type { WorldItem, WorldPainter, WorldSink } from '../../../src/contracts/world';
import { settingNumber, settingNumbers } from '../../../src/data/index';
import { ticksOf } from '../../../src/sim/contract/ticks';
import { installEffects, mutationLines, sunderLifeTicks, trailPainter, trailStampTicks } from '../../../src/world/effects/index';
import { FLASH, MUTATION_FIRE, MUTATION_FROST, MUTATION_STEEL, TRAIL, TRAIL_PART, breathOf, mutationShapeLines, pulseOf, trailFire } from '../../../src/world/effects/mutations';
import { BULWARK_PART, BULWARK_PART_SETTING, HORN_PART, HORN_PART_SETTING } from '../../../src/world/effects/open';
import type { EffectSettings, FrameBook } from '../../../src/world/effects/steel';
import trailPart from '../../../assets-src/fx-trail/part.json';
import trailPieces from '../../../assets-src/fx-trail/pieces/index.json';

type Laid = { frame: string; x: number; y: number; sx: number; sy: number; rot: number; alpha: number; add: boolean };
function run(painter: WorldPainter, it: WorldItem, now = 0): Laid[] {
  const laid: Laid[] = [];
  painter(it, {
    now,
    add: () => { throw new Error('a painted piece lays no stand-in shape'); },
    picture: (frame, x, y, sx, sy, rot, _tint, alpha, _ax, _ay, add) => { laid.push({ frame, x, y, sx, sy, rot, alpha, add: add === true }); },
  } as WorldSink);
  return laid;
}
const bright = (): EffectSettings => ({ blood: true, brightness: 1 });
const item = (over: Partial<WorldItem>): WorldItem => ({ kind: 'shape', id: 1, x: 0, y: 0, x2: 0, y2: 0, size: 0, size2: 0, angle: 0, arc: 0, facing: 1, look: '', form: 'base', t: 0, value: 0, flags: 0, ...over } as WorldItem);

const STAGES = ['mutation_fire_ember_hooves', 'mutation_fire_blazing_hooves', 'mutation_fire_scorched_earth'] as const;
const WIDEST = Math.max(...STAGES.map((k) => settingNumbers(k)[0]!));
const CAP = settingNumber('weapon_ground_alpha_max');
const STAMP = trailStampTicks();
const L_HORN = settingNumber(HORN_PART_SETTING), R_WAVE = settingNumber(BULWARK_PART_SETTING);
// a book in the pack's manner: the trail's frame as cut.py made it, in L of the part's size
const book: FrameBook = (name) => {
  if (name === `${TRAIL_PART}/trail`) return { wL: (trailPieces.frame[0]! / trailPart.size.px) * trailPart.size.L, hL: (trailPieces.frame[1]! / trailPart.size.px) * trailPart.size.L, ax: 0.5, ay: 0.5 };
  if (name.startsWith(`${HORN_PART}/`)) { const deg = Number(name.split('-').pop()); return { wL: L_HORN, hL: 2 * L_HORN * Math.sin((deg * Math.PI) / 360), ax: 0, ay: 0.5 }; }
  if (name === `${BULWARK_PART}/wave`) return { wL: R_WAVE * 2.1, hL: R_WAVE * 2.1, ax: 0.5, ay: 0.5 };
  return null;
};

describe('the part of the trail', () => {
  it('is sized by the widest trail of the plan and by the band its cut script measured, in the pack common', () => {
    expect(trailPart.part).toBe(TRAIL_PART);
    expect(trailPart.pack).toBe('common');
    expect(trailPart.alpha).toBe('asis');
    expect(trailPart.anchor).toBe('centre');
    expect(trailPart.size.L).toBe(WIDEST);
    expect(trailPart.size.L).toBe(settingNumbers('mutation_fire_scorched_earth')[0]);
    expect(trailPart.size.px).toBe(trailPieces.bandPx);
    expect(trailPart.frames.map((f) => f.name)).toEqual(['trail']);
  });
  it('the band of fire is the share of the frame the painter reads, and lies on its middle', () => {
    expect(trailPieces.bandOfFrame).toBe(TRAIL.band);
    expect(trailPieces.frame[1]).toBe(trailPieces.bandPx / TRAIL.band);
    expect(trailPieces.frameAt[1]! + trailPieces.frame[1]! / 2).toBe(trailPieces.middleRow);
    // the frame holds the band whole, and most of the paint lies in it
    expect(trailPieces.rowsPaintedShare[0]!).toBeGreaterThan(4 * Math.max(trailPieces.rowsPaintedShare[1]!, trailPieces.rowsPaintedShare[2]!));
  });
  it('the stamps are told apart by the ticks of the plan between two', () => {
    expect(STAMP).toBe(ticksOf(settingNumbers('mutation_fire_trail_cadence')[0]!));
    expect(STAMP).toBeGreaterThan(0);
  });
});

describe("the fire line's trail", () => {
  const paint = trailFire(book, bright, CAP, STAMP);
  const half = settingNumbers('mutation_fire_ember_hooves')[0]! / 2;
  const stamp = (over: Partial<WorldItem>): WorldItem => item({ look: MUTATION_FIRE, shape: 'capsule', x: 2, y: 1, x2: 5, y2: 5, size: half, stateSince: 100, until: 100 + STAMP * 4 - 1, ...over });
  it('lies from the one place of the hoof to the next, turned along the way, as long as the way and as wide as the capsule', () => {
    const l = run(paint, stamp({}), 100);
    expect(l.length).toBe(2);
    for (const p of l) {
      expect(p.frame).toBe(`${TRAIL_PART}/trail`);
      expect([p.x, p.y]).toEqual([3.5, 3]);
      expect(Math.abs(p.sx)).toBeCloseTo(5, 12);
      expect(p.sy * TRAIL.band).toBeCloseTo(2 * half, 12);
      expect(p.rot).toBeCloseTo(Math.atan2(4, 3), 12);
    }
    expect(l.map((p) => p.add)).toEqual([false, true]);
  });
  it('is as wide as the rules say at every stage, wider than painted never (the pack scales down only)', () => {
    for (const k of STAGES) {
      const w = settingNumbers(k)[0]!;
      const l = run(paint, stamp({ size: w / 2 }), 100);
      expect(l[0]!.sy * TRAIL.band).toBeCloseTo(w, 12);
      expect(l[0]!.sy).toBeLessThanOrEqual(book(`${TRAIL_PART}/trail`)!.hL + 1e-9);
    }
  });
  it('paint and light together never pass the most the ground may carry, at any share of its life or brightness', () => {
    expect(TRAIL.body + TRAIL.glow).toBe(1);
    for (const brightness of [1, 0.5, 3]) {
      const p = trailFire(book, () => ({ blood: true, brightness }), CAP, STAMP);
      for (let t = 0; t <= 1.0001; t += 0.05) {
        const sum = run(p, stamp({ t }), 100).reduce((a, x) => a + x.alpha, 0);
        expect(sum).toBeLessThanOrEqual(CAP + 1e-12);
        if (t <= TRAIL.fadeFrom) expect(sum).toBeCloseTo(CAP * Math.min(1, brightness), 12);
      }
    }
    expect(run(paint, stamp({ t: 1 })).reduce((a, x) => a + x.alpha, 0)).toBeCloseTo(CAP * TRAIL.endTo, 12);
  });
  it('dies down and never flares: later is never brighter', () => {
    let last = Infinity;
    for (let t = 0; t <= 1.0001; t += 0.02) {
      const sum = run(paint, stamp({ t })).reduce((a, x) => a + x.alpha, 0);
      expect(sum).toBeLessThanOrEqual(last + 1e-12);
      last = sum;
    }
  });
  it('every other stamp is laid end for end, so the fire runs on where two meet', () => {
    const a = run(paint, stamp({ until: 100 + STAMP * 4 - 1 }))[0]!, b = run(paint, stamp({ until: 100 + STAMP * 5 - 1 }))[0]!;
    expect(Math.sign(a.sx)).toBe(-Math.sign(b.sx));
    expect(a.sy).toBe(b.sy);
    // within one stamp's ticks the picture does not turn over: the same stamp looks the same in every picture
    for (let now = 100; now < 100 + STAMP * 4; now++) expect(Math.sign(run(paint, stamp({}), now)[0]!.sx)).toBe(Math.sign(a.sx));
  });
  it('a stamp of no length, a shape let go by the rules and a book with no frame lay nothing', () => {
    expect(run(paint, stamp({ x2: 2, y2: 1 }))).toEqual([]);
    expect(run(paint, stamp({ endAt: 120 }), 121)).toEqual([]);
    expect(run(paint, stamp({ size: 0 }))).toEqual([]);
    expect(run(trailFire(() => null, bright, CAP, STAMP), stamp({}))).toEqual([]);
    expect(run(trailFire(book, bright, 0, STAMP), stamp({}))).toEqual([]);
  });
  it('is the same picture for the same item and tick, whatever was painted before', () => {
    const one = run(paint, stamp({ t: 0.6 }), 130);
    run(paint, stamp({ x: 9, t: 0.1 }), 7);
    expect(run(paint, stamp({ t: 0.6 }), 130)).toEqual(one);
  });
});

describe('the breath and the pulse, shapes of one tick', () => {
  type Seen = { item: WorldItem };
  const spy = (seen: Seen[]): WorldPainter => (it) => { seen.push({ item: it }); };
  const facts = { flashLifeTicks: 8 };
  it('the breath answers a sector alone; its share of life runs from the tick it was laid, listed or let go alike', () => {
    const seen: Seen[] = [];
    const p = breathOf(spy(seen), facts);
    const s = item({ look: MUTATION_FROST, shape: 'sector', size: 2, arc: 0.4, angle: 1, stateSince: 50, until: 50, t: 1 });
    run(p, s, 50); run(p, { ...s, endAt: 50 } as WorldItem, 54); run(p, { ...s, endAt: 50 } as WorldItem, 58); run(p, { ...s, shape: 'circle' } as WorldItem, 50);
    expect(seen.map((x) => x.item.t)).toEqual([0, 0.5]);
    expect(seen.every((x) => x.item.size === 2 && x.item.arc === 0.4 && x.item.angle === 1)).toBe(true);
  });
  it('the pulse answers a circle alone; its front runs out to the radius of the rules and never past it', () => {
    const seen: Seen[] = [];
    const p = pulseOf(spy(seen), facts);
    const c = item({ look: MUTATION_STEEL, shape: 'circle', size: 3, stateSince: 50, until: 50, t: 1 });
    for (let now = 50; now <= 60; now++) run(p, { ...c, ...(now > 50 ? { endAt: 50 } : {}) } as WorldItem, now);
    run(p, { ...c, shape: 'sector' } as WorldItem, 50);
    expect(seen.length).toBe(facts.flashLifeTicks);
    expect(seen[0]!.item.size).toBeCloseTo(3 * FLASH.pulseFrom, 12);
    for (let i = 1; i < seen.length; i++) { expect(seen[i]!.item.size).toBeGreaterThan(seen[i - 1]!.item.size); expect(seen[i]!.item.size).toBeLessThanOrEqual(3); }
    expect(seen.at(-1)!.item.t).toBeCloseTo((facts.flashLifeTicks - 1) / facts.flashLifeTicks, 12);
  });
  it('with no life to count over, or no tick it was laid at, nothing is shown', () => {
    const seen: Seen[] = [];
    run(breathOf(spy(seen), { flashLifeTicks: 0 }), item({ shape: 'sector', stateSince: 1 }), 1);
    run(pulseOf(spy(seen), facts), item({ shape: 'circle' }), 1);
    expect(seen).toEqual([]);
  });
});

describe('the lines of the mutations', () => {
  it('are three, each named by a mutation id of the rules, and stand in the register beside the weapons', () => {
    const looks = mutationShapeLines({ trail: () => () => undefined, gust: () => () => undefined, wave: () => () => undefined }, bright, { flashLifeTicks: 1 }).map((l) => l.look);
    expect(looks).toEqual([MUTATION_FIRE, MUTATION_FROST, MUTATION_STEEL]);
    const named: string[] = [];
    installEffects({ paint: (_pack, kind, look) => { if (kind === 'shape') named.push(look); }, frameInfo: book, ANY: '*' });
    for (const l of looks) expect(named.filter((n) => n === l).length).toBe(1);
  });
  it('over the book the breath lays the gust on the sector of the rules and the pulse the wave inside its circle, for the life the data names', () => {
    const lines = mutationLines(book);
    const by = (look: string): WorldPainter => lines.find((l) => l.look === look)!.painter;
    const life = sunderLifeTicks();
    const breath = settingNumbers('mutation_frost_frost_breath');
    const len = breath[1]!, halfArc = (breath[2]! * Math.PI) / 360;
    const g = run(by(MUTATION_FROST), item({ look: MUTATION_FROST, shape: 'sector', x: 4, y: 4, size: len, arc: halfArc, angle: 0.7, stateSince: 10, until: 10, t: 1 }), 10);
    expect(g.length).toBeGreaterThan(0);
    for (const p of g) { expect(p.frame.startsWith(`${HORN_PART}/`)).toBe(true); expect([p.x, p.y, p.rot]).toEqual([4, 4, 0.7]); expect(p.sx).toBeLessThanOrEqual(len + 1e-9); }
    expect(run(by(MUTATION_FROST), item({ look: MUTATION_FROST, shape: 'sector', size: len, arc: halfArc, stateSince: 10, until: 10, endAt: 10, t: 1 }), 10 + life)).toEqual([]);
    const r = settingNumbers('mutation_steel_ironclad')[1]!;
    for (let now = 20; now < 20 + life; now++) {
      const w = run(by(MUTATION_STEEL), item({ look: MUTATION_STEEL, shape: 'circle', x: 1, y: 2, size: r, stateSince: 20, until: 20, t: 1, ...(now > 20 ? { endAt: 20 } : {}) }), now);
      expect(w.length).toBeGreaterThan(0);
      for (const p of w) { expect(p.frame).toBe(`${BULWARK_PART}/wave`); expect(p.sx).toBeLessThanOrEqual((book(`${BULWARK_PART}/wave`)!.wL * r) / R_WAVE + 1e-9); }
    }
    expect(run(by(MUTATION_STEEL), item({ look: MUTATION_STEEL, shape: 'circle', size: r, stateSince: 20, until: 20, endAt: 20, t: 1 }), 20 + life)).toEqual([]);
    // the trail's line answers its capsule and no other geometry
    expect(run(by(MUTATION_FIRE), item({ look: MUTATION_FIRE, shape: 'capsule', x2: 1, size: 0.2, stateSince: 0, until: 59 })).length).toBe(2);
    expect(run(by(MUTATION_FIRE), item({ look: MUTATION_FIRE, shape: 'circle', x2: 1, size: 0.2 }))).toEqual([]);
    expect(run(trailPainter(book), item({ shape: 'capsule', x2: 1, size: 0.2, until: 59 })).length).toBe(2);
  });
  it('over a book with no frame every line lays nothing and throws nothing', () => {
    for (const l of mutationLines(() => null)) for (const shape of ['circle', 'capsule', 'sector', 'ring', 'box']) expect(run(l.painter, item({ look: l.look, shape, x2: 3, size: 1, arc: 1, stateSince: 0, until: 9 }), 4)).toEqual([]);
  });
});
