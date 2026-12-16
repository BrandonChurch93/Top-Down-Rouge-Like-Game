// The keys of three looks as files (the lead's ruling of Dec 4, 2026, 9:21 AM MT: "Write the keys as files for the
// sheets' builder: the Rot's three with take 1's stain; the pulse's crescents in THE OFFER's colour; the frost's
// three stages at the most 0.45"): the parts (assets-src/fx-rot, fx-pulse, fx-frost), held to the data they are
// sized by, and the painters that lay them (src/world/effects/mutations.ts). The book here is made by the pack's
// own script from the parts' files, not as this file thinks they are. Until the pack carries the parts, the
// painters lay what they laid before: that is tried here with a book that lacks them.
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import type { WorldItem, WorldPainter, WorldSink } from '../../../src/contracts/world';
import { settingNumber, settingNumbers } from '../../../src/data/index';
import settings from '../../../src/data/settings.json';
import { deathFacts, frostStagesOfTheData, mutationLines, pulsePushL, pulseRadiusL, sunderLifeTicks } from '../../../src/world/effects/index';
import { FLASH, FROST, FROST_PART, FROST_PLACES, MUTATION_BLIGHT, MUTATION_FROST, MUTATION_STEEL, PUFF, PUFF_FRAME, PULSE, PULSE_PART, ROT_BURST, ROT_KEYS, ROT_PART, frostBreath, pushStreak, rotBurst, sporePuff, steelPulse } from '../../../src/world/effects/mutations';
import type { BodyBox } from '../../../src/world/effects/mutations';
import { CENSER_PART, CENSER_PART_SETTING, CURSE_PART } from '../../../src/world/effects/open';
import type { EffectSettings, FrameBook, FrameFacts } from '../../../src/world/effects/steel';
import { deathBurstTicks } from '../../../src/scenes/level/kinds';
import { eliteClipTable, regularClipTable } from '../../../src/world/bodies/plan';
import { ticksOf } from '../../../src/sim/contract/ticks';
import rotPart from '../../../assets-src/fx-rot/part.json';
import rotPieces from '../../../assets-src/fx-rot/pieces/index.json';
import pulsePart from '../../../assets-src/fx-pulse/part.json';
import pulsePieces from '../../../assets-src/fx-pulse/pieces/index.json';
import frostPart from '../../../assets-src/fx-frost/part.json';
import frostPieces from '../../../assets-src/fx-frost/pieces/index.json';
import frostMeasured from '../../../assets-src/fx-frost/pieces/measured.json';
import frostPlaces from '../../../src/world/effects/frost.json';
import { ROOT, buildPart, readPart, sharpest } from '../../../pipeline/art/pack.mjs';

// Every test of this file reads carried files (the parts' pieces, decoded by the pack's script): its time limit is a named
// number of its own (the lead's rule of Dec 4, 2026, 1:22 AM MT: at least 60,000 ms; none stands on vitest's own).
const CARRIED_FILE_MS = 60_000;
vi.setConfig({ testTimeout: CARRIED_FILE_MS });

type Laid = { frame: string; x: number; y: number; sx: number; sy: number; rot: number; tint: number; alpha: number; add: boolean; ax: number; ay: number };
function run(painter: WorldPainter, it0: WorldItem, now = 0, flashing?: string): Laid[] {
  const laid: Laid[] = [];
  const sink = {
    now,
    ...(flashing === undefined ? {} : { flashing }),
    add: () => { throw new Error('a painted piece lays no stand-in shape'); },
    picture: (frame: string, x: number, y: number, sx: number, sy: number, rot: number, tint: number, alpha: number, ax?: number, ay?: number, add?: boolean) => { laid.push({ frame, x, y, sx, sy, rot, tint, alpha, add: add === true, ax: ax ?? 0.5, ay: ay ?? 0.5 }); },
  };
  painter(it0, sink as unknown as WorldSink);
  return laid;
}
const item = (over: Partial<WorldItem>): WorldItem => ({ kind: 'shape', id: 1, x: 0, y: 0, x2: 0, y2: 0, size: 0, size2: 0, angle: 0, arc: 0, facing: 1, look: '', form: 'base', t: 0, value: 0, flags: 0, ...over } as WorldItem);
const bright = (): EffectSettings => ({ blood: true, brightness: 1 });
const dim = (): EffectSettings => ({ blood: true, brightness: 0.5 });
const over = (): EffectSettings => ({ blood: true, brightness: 1.5 });
const WHITE = 0xffffff;
const sha = (rel: string): string => createHash('sha256').update(readFileSync(join(ROOT, rel))).digest('hex');

const PARTS = [ROT_PART, PULSE_PART, FROST_PART] as const;
const OLD_PARTS = [CENSER_PART, CURSE_PART, 'fx-horn', 'fx-bulwark'] as const;
const packed = (parts: readonly string[]): Map<string, FrameFacts> => {
  const out = new Map<string, FrameFacts>();
  for (const part of parts) {
    const read = readPart(join(ROOT, 'assets-src', part)) as { part: unknown; faults: string[] };
    if (read.faults.length) throw new Error(read.faults.join('; '));
    for (const f of (buildPart(read.part, sharpest().pxPerL) as { frames: { key: string; wL: number; hL: number; ax: number; ay: number }[] }).frames) out.set(f.key, { wL: f.wL, hL: f.hL, ax: f.ax, ay: f.ay });
  }
  return out;
};
const NEW = packed(PARTS), OLD = packed(OLD_PARTS);
/** The pack as it will be: the parts of before and the three new ones. */
const book: FrameBook = (name) => NEW.get(name) ?? OLD.get(name) ?? null;
/** A book without the three parts (the pack as it was before them). */
const bookBefore: FrameBook = (name) => OLD.get(name) ?? null;
/** The sides of a laid, unturned picture on the ground, whatever its anchor. */
const boxOf = (p: Laid): [number, number, number, number] => {
  const x0 = p.x - p.ax * p.sx, x1 = p.x + (1 - p.ax) * p.sx, y0 = p.y - p.ay * p.sy, y1 = p.y + (1 - p.ay) * p.sy;
  return [Math.min(x0, x1), Math.min(y0, y1), Math.max(x0, x1), Math.max(y0, y1)];
};
/** Two paints laid one over the other: the opacity of the two as one. */
const together = (a: number, b: number): number => 1 - (1 - a) * (1 - b);
const SHARES = Array.from({ length: 41 }, (_, i) => i / 40);
/** The three keys of take 3's splash, in their order over the death. */
const ROT_NAMES = ['splash-burst', 'splash-whole', 'splash-sink'] as const;
const LIFE = sunderLifeTicks();

describe('the three parts of the keys', () => {
  it('each is a part of the pack common, its paint as painted, every frame made from the tool\'s own file, whose sha256 the cut script wrote down', () => {
    for (const [part, name] of [[rotPart, ROT_PART], [pulsePart, PULSE_PART], [frostPart, FROST_PART]] as const) {
      expect(part.part).toBe(name);
      expect(part.pack).toBe('common');
      expect(part.alpha).toBe('asis');
      for (const f of part.frames) expect(f.from).toMatch(/^original\/t\d+_[a-z]+\.png$/);
    }
    for (const [rel, hash] of Object.entries(rotPieces.takes)) expect(sha(`assets-src/${ROT_PART}/${rel}`)).toBe(hash);
    expect(sha(`assets-src/${PULSE_PART}/${pulsePieces.take}`)).toBe(pulsePieces.sha256);
    expect(sha(`assets-src/${FROST_PART}/${frostPieces.take}`)).toBe(frostPieces.sha256);
  });
  it('the pulse: take 2\'s crescents made round; their farthest paint stands for the pulse\'s radius of the plan; the crescents are as many as the painter lays, with the streaks as a key of their own', () => {
    const radius = settingNumbers('mutation_steel_ironclad')[1]!;
    expect(pulsePieces.take).toBe('original/t2_pulse.png');
    expect(pulsePart.size.L).toBe(radius);
    expect(pulsePieces.radiusL).toBe(radius);
    expect(pulseRadiusL()).toBe(radius);
    expect(pulsePart.size.px).toBe(pulsePieces.radiusPx);
    expect(pulsePart.frames.map((f) => f.name)).toEqual([...Array.from({ length: PULSE.crescents }, (_, i) => `crescent-${i + 1}`), 'streak']);
    for (const f of pulsePart.frames) expect(sha(`assets-src/${PULSE_PART}/${f.file}`)).toBe((pulsePieces.pieces as Record<string, { sha256: string }>)[f.name]!.sha256);
    for (const f of pulsePart.frames) expect(book(`${PULSE_PART}/${f.name}`)).not.toBeNull();
    // the streaks: longer than tall, their anchor the middle of their bright end (the right side)
    const streak = book(`${PULSE_PART}/streak`)!;
    expect(streak.wL).toBeGreaterThan(streak.hL * 2);
    expect(streak.ax).toBeCloseTo(1, 6);
    expect(streak.ay).toBeCloseTo(0.5, 6);
    // RULED (the lead, Dec 4, 2026, 9:21 AM and 1:14 PM MT): in the offer's colour, the take's brought half way to steel white
    expect(pulsePieces.shares.steel).toBe(0.5);
    expect(pulsePieces.blueOverRed.pieces).toBeCloseTo(pulsePieces.blueOverRed.take * (1 - pulsePieces.shares.steel), 0);
  });
  it('THE OUTCOME (the lead, Dec 4, 2026, 1:14 PM MT): "the four parted so that four wedges stand empty on every tick": MEASURED by the cut script on the crescents as written, all four as one: four wedges without one painted pixel, the least of them said, and all turn together, so they stand on every tick', () => {
    /** Degrees: a wedge narrower than this would not read as a break at the game's size (a paint's measure, no number of the game). */
    const LEAST_WEDGE_DEG = 20;
    expect(pulsePieces.wedgesDeg.length).toBe(PULSE.crescents);
    expect(pulsePieces.leastWedgeDeg).toBe(Math.min(...pulsePieces.wedgesDeg.map((w) => w[1]!)));
    expect(pulsePieces.leastWedgeDeg).toBeGreaterThanOrEqual(LEAST_WEDGE_DEG);
    // no closed loop (game-plan/LEAD-RULINGS.md l.377: a closed loop on the floor is danger's alone), and a crescent is longer than a wedge
    expect(pulsePieces.wedgesDeg.reduce((a, w) => a + w[1]!, 0)).toBeLessThan(180);
  });
  it('the frost: the keys\' size stands for the longest breath of the plan, and there are four keys for each stage of the data, named by its angle: the cone\'s three from the knight\'s place and the fall from the muzzle', () => {
    const stages = (['mutation_frost_frost_breath', 'mutation_frost_rime_horns', 'mutation_frost_winter_crown'] as const).map((k) => ({ lengthL: settingNumbers(k)[1]!, deg: settingNumbers(k)[2]! }));
    const longest = Math.max(...stages.map((s) => s.lengthL));
    expect(frostPart.size.L).toBe(longest);
    expect(settingNumbers('mutation_frost_winter_crown')[1]).toBe(longest);
    expect(frostPart.size.px).toBe(frostPieces.lengthPx);
    expect(frostPieces.lengthPx).toBeCloseTo(frostPieces.pxPerL * longest, 6);
    expect(frostPieces.take).toBe('original/t2_frost.png');
    expect(frostStagesOfTheData()).toEqual(stages);
    expect(frostPieces.stages.map((s) => ({ lengthL: s.lengthL, deg: s.angleDeg }))).toEqual(stages);
    expect(frostPieces.bodySetting).toBe('rider_body_radius_L');
    // RULED (the lead, Dec 4, 2026, 1:14 PM MT): the dark line at half
    expect(frostPieces.shares.line).toBe(0.5);
    expect(frostPart.frames.map((f) => f.name).sort()).toEqual(stages.flatMap((s) => [`breath-${s.deg}`, `fall-${s.deg}`, `front-${s.deg}`, `tail-${s.deg}`]).sort());
    for (const f of frostPart.frames) expect(sha(`assets-src/${FROST_PART}/${f.file}`)).toBe((frostPieces.pieces as Record<string, { sha256: string }>)[f.name]!.sha256);
    // the place the painter reads is the cut script's: the muzzle the keys were baked with, the mean of the gallop keys the knight's painter measured
    expect(FROST_PLACES).toEqual(frostPlaces);
    expect(frostPlaces.muzzleL).toEqual(frostPieces.muzzle.L);
    const gallop = Object.entries(frostPieces.muzzle.keys as Record<string, number[]>).filter(([k]) => frostPieces.muzzle.meanOf.includes(k));
    expect(gallop.length).toBe(frostPieces.muzzle.meanOf.length);
    expect(gallop.length).toBeGreaterThanOrEqual(2);
    for (const i of [0, 1]) expect(frostPlaces.muzzleL[i]).toBeCloseTo(gallop.reduce((a, [, v]) => a + v[i]!, 0) / gallop.length, 3);
    // the muzzle is ahead of the knight and above the ground line, outside his body's round
    expect(frostPlaces.muzzleL[0]!).toBeGreaterThan(0);
    expect(frostPlaces.muzzleL[1]!).toBeLessThan(0);
    expect(Math.hypot(frostPlaces.muzzleL[0]!, frostPlaces.muzzleL[1]!)).toBeGreaterThan(settingNumber('rider_body_radius_L'));
    for (const s of stages) {
      const whole = book(`${FROST_PART}/breath-${s.deg}`)!, front = book(`${FROST_PART}/front-${s.deg}`)!, tail = book(`${FROST_PART}/tail-${s.deg}`)!, fall = book(`${FROST_PART}/fall-${s.deg}`)!;
      // as the pack holds it: the key's far end on the stage's length, no paint inside the rider's body's round, no wider than the cone at its end
      const far = (1 - whole.ax) * whole.wL, near = -whole.ax * whole.wL;
      expect(far).toBeLessThanOrEqual(s.lengthL + 0.02);
      expect(far).toBeGreaterThan(s.lengthL * 0.95);
      // (the round's nearest point to the knight ALONG the cone lies at the cone's side: the radius times the cosine of the half angle)
      expect(near).toBeGreaterThanOrEqual(settingNumber('rider_body_radius_L') * Math.cos((s.deg * Math.PI) / 360) - 0.02);
      expect(whole.hL).toBeLessThanOrEqual(2 * s.lengthL * Math.sin((s.deg * Math.PI) / 360) + 0.02);
      // the front is the near part and the tail the far part of the same key
      expect((1 - front.ax) * front.wL).toBeLessThan(far * 0.6);
      expect(-tail.ax * tail.wL).toBeGreaterThan(far * 0.5);
      expect((1 - tail.ax) * tail.wL).toBeCloseTo(far, 1);
      // the fall: about its anchor, the muzzle, no farther than the cut script's share
      const reach = Math.max(Math.abs(fall.ax) * fall.wL, Math.abs(1 - fall.ax) * fall.wL, Math.abs(fall.ay) * fall.hL, Math.abs(1 - fall.ay) * fall.hL);
      expect(reach).toBeLessThanOrEqual(frostPieces.shares.fallL + 0.02);
    }
  });
  it('THE OUTCOMES (the lead, Dec 4, 2026, 1:14 PM MT), MEASURED by assets-src/fx-frost/measure.py on the keys as written, laid as the painter lays them, at all three stages, right and left: the paint spans at least 0.8 of the sector\'s breadth at its far end and at half its length; no paint lies outside the sector but the fall from the muzzle; the pictures as one are nowhere more opaque than a plume', () => {
    const SPAN = 0.8;
    const rows = frostMeasured.rows as { deg: number; side: string; spanHalf: number; spanFar: number; outsideBeyondFallPx: number; fallOutsidePx: number; fallFarthestFromMuzzleL: number; mostTogether: number; muzzleOffsetL: number }[];
    expect(rows.map((r) => `${r.deg} ${r.side}`).sort()).toEqual(frostStagesOfTheData().flatMap((s) => [`${s.deg} left`, `${s.deg} right`]).sort());
    // measured on THESE files
    expect(frostMeasured.pieces).toEqual(Object.fromEntries(Object.entries(frostPieces.pieces as Record<string, { sha256: string }>).map(([k, v]) => [k, v.sha256])));
    for (const r of rows) {
      expect(r.spanHalf).toBeGreaterThanOrEqual(SPAN);
      expect(r.spanFar).toBeGreaterThanOrEqual(SPAN);
      expect(r.outsideBeyondFallPx).toBe(0);
      expect(r.fallOutsidePx).toBeGreaterThan(0);
      expect(r.fallFarthestFromMuzzleL).toBeLessThanOrEqual(frostPieces.shares.fallL + 0.01);
      expect(r.mostTogether).toBeLessThanOrEqual(255);
      // the paint's point lies on the muzzle the keys were baked with: 0 wanted, a pixel of the keys allowed
      expect(r.muzzleOffsetL).toBeLessThanOrEqual(2 / frostPieces.pxPerL);
    }
  });
  it('ROW O1147 (the lead\'s fx195a, Dec 13, 2026, 3:05 PM MT: the faults of the breath whose cure is a script over the kept picture), MEASURED by assets-src/fx-frost/measure.py on the keys as written, at all three stages, right and left: THE NEAR PART IS NOT BARE, the whole key\'s paint on the cone\'s middle begins within NEAR of the rider\'s body\'s round (where the muzzle the scene names does not stand over the cone\'s upper side there is no fall, so what is seen begins where this key begins); THE SIDES ARE NOT RULED, between half and 0.85 of the length each side\'s strong paint wanders in and out by at least WANDER, taken across in L', () => {
    // The test's own two bars. NEAR: a tenth of an L past the round (the keys of before began 0.6 to 0.75 L from the knight, the round
    // being rider_body_radius_L). WANDER: 0.08 L across (the sides of the keys of before, cut along a ruled line, wandered by 0.02 to 0.04 L,
    // which is the picture's own light and dark at that line).
    // PICK of the effects painter, the two bars NEAR and WANDER (no line of the plan names a bar for the breath's paint; a working look's,
    // under the lead's fx20). To undo: the two constants below.
    const NEAR = 0.1, WANDER = 0.08;
    const rows = frostMeasured.rows as unknown as { deg: number; side: string; beginsOnTheMiddleL?: number; sideWanderL?: number[] }[];
    expect(rows.length).toBe(2 * frostStagesOfTheData().length);
    // every bar is read at every row and what fails is said together, so one run shows each bar's figure
    const faults: string[] = [];
    for (const r of rows) {
      if (!(r.beginsOnTheMiddleL! <= settingNumber('rider_body_radius_L') + NEAR)) faults.push(`${r.deg} ${r.side}: the key begins ${r.beginsOnTheMiddleL} L out on the cone's middle`);
      if (r.sideWanderL?.length !== 2) faults.push(`${r.deg} ${r.side}: no wander of the two sides is measured`);
      for (const w of r.sideWanderL ?? []) if (!(w >= WANDER)) faults.push(`${r.deg} ${r.side}: a side wanders ${w} L across`);
    }
    expect(faults).toEqual([]);
  });
  it('the rot: the widest key\'s width stands for the splash of the largest body the data names (twice its radius, ROT_KEYS.wide times), each key is low and anchored on the middle of its widest row, and the stain is as wide as the rider\'s body\'s round', () => {
    const SIZED_BY = rotPart.size.setting as Parameters<typeof settingNumber>[0];
    const radii = Object.entries(settings as Record<string, { value: unknown }>).filter(([k]) => /^enemy_[a-z]+_body_radius_L$/.test(k)).map(([, v]) => v.value as number);
    expect(radii.length).toBeGreaterThan(3);
    expect(settingNumber(SIZED_BY)).toBe(Math.max(...radii));
    expect(rotPart.size.times).toBe(2 * ROT_KEYS.wide);
    expect(rotPieces.shares.wide).toBe(ROT_KEYS.wide);
    expect(rotPieces.sizeSetting).toBe(rotPart.size.setting);
    expect(rotPart.frames.map((f) => f.name)).toEqual([...ROT_NAMES, 'stain']);
    const pieces = rotPieces.pieces as Record<string, { px: number[]; anchor: number[]; widestRowPx?: number }>;
    expect(rotPart.size.px).toBe(Math.max(...ROT_NAMES.map((n) => pieces[n]!.px[0]!)));
    expect(rotPart.size.px).toBe(rotPieces.widestPx);
    for (const f of rotPart.frames) expect(f.anchor).toEqual(pieces[f.name]!.anchor);
    for (const n of ROT_NAMES) {
      const piece = pieces[n]!, f = book(`${ROT_PART}/${n}`)!;
      // low: wider than twice its height; its widest row holds paint from side to side, and the anchor is the middle of that row
      expect(piece.px[0]!).toBeGreaterThan(2 * piece.px[1]!);
      expect(piece.widestRowPx!).toBeGreaterThanOrEqual(piece.px[0]! - 2);
      expect(piece.anchor[0]).toBe(piece.px[0]! / 2);
      expect(piece.anchor[1]!).toBeGreaterThan(0);
      expect(piece.anchor[1]!).toBeLessThan(piece.px[1]!);
      expect(f.ax).toBeCloseTo(0.5, 1);
      expect(f.ay).toBeCloseTo(piece.anchor[1]! / piece.px[1]!, 1);
    }
    const widest = Math.max(...ROT_NAMES.map((n) => book(`${ROT_PART}/${n}`)!.wL));
    expect(widest).toBeCloseTo(2 * settingNumber(SIZED_BY) * ROT_KEYS.wide, 1);
    expect(book(`${ROT_PART}/stain`)!.wL).toBeCloseTo(2 * settingNumber('rider_body_radius_L'), 1);
  });
});

// O1056 from the lead's word of Dec 4, 2026, 11:16 AM MT (the manager's BUILD-55, point 4; take 3): "no wider than 2.13
// of the dying body's box, its widest row on the box's foot, no longer than the death". The width 2.13 is READ BY EYE on
// the approved FX5-6 (ROT_KEYS.wide); no program has measured it. No longer than the death: tests/world/effects/flashes.test.ts.
describe('the rot\'s splash at a death, from take 3\'s keys', () => {
  const KEYS = ROT_NAMES.map((n) => `${ROT_PART}/${n}`);
  const burst = (o: Partial<WorldItem> = {}): WorldItem => item({ kind: 'burst', look: 'enemy_la1_boar_raider', form: 'regular', id: 9, x: 3, y: -2, size: 0.4, state: MUTATION_BLIGHT, t: 0, value: 0, ...o });
  // boxes of this test, not of the game: lengths about a body's place, in L
  const BOXES: readonly (BodyBox | null)[] = [
    { left: 0.5, right: 0.7, up: 1.1, down: 0.2 },
    { left: 0.4, right: 0.3, up: 0.5, down: 0.3 },
    { left: 0.05, right: 0.05, up: 0.08, down: 0.02 },
    { left: 4, right: 4, up: 6, down: 1 },               // larger than any picture the pack holds
    null,
  ];
  const widest = Math.max(...KEYS.map((k) => book(k)!.wL));
  it('THE MEASURE: ONE picture a moment, a key of the part, unturned, in its own colours, paint and no light; at every share of the death and under every word of Flashing it is no wider than ROT_KEYS.wide of the dying body\'s box, its middle on the body\'s place, its widest row on the box\'s foot, and never larger than the pack holds it', () => {
    let laidAny = 0, wholeWide = 0;
    for (const box of BOXES) {
      const painter = rotBurst(book, bright, () => box);
      for (const flashing of [undefined, 'reduced', 'off']) {
        for (const t of SHARES) {
          const it0 = burst({ t });
          const laid = run(painter, it0, 0, flashing);
          expect(laid.length).toBe(t < 1 && (flashing === 'off' || t >= ROT_KEYS.from) ? 1 : 0);
          const across = box ? box.left + box.right : 2 * it0.size, down = box ? box.down : it0.size;
          for (const p of laid) {
            laidAny++;
            expect(KEYS).toContain(p.frame);
            expect(p.rot).toBe(0);
            expect(p.add).toBe(false);
            expect(p.tint).toBe(WHITE);
            expect(p.alpha).toBeGreaterThan(0);
            expect(p.alpha).toBeLessThanOrEqual(1);
            const f = book(p.frame)!;
            // no wider than the look's width of the box; the widest key of a box the pack can serve is that wide to the hair
            expect(p.sx).toBeGreaterThan(0);
            expect(p.sx).toBeLessThanOrEqual(ROT_KEYS.wide * across + 1e-9);
            if (f.wL === widest && ROT_KEYS.wide * across <= widest) { expect(p.sx).toBeCloseTo(ROT_KEYS.wide * across, 9); wholeWide++; }
            // its widest row (the key's own anchor, measured by the cut script) on the foot of the box, its middle on the body's place
            expect([p.ax, p.ay]).toEqual([f.ax, f.ay]);
            expect(p.x).toBe(it0.x);
            expect(p.y).toBeCloseTo(it0.y + down, 12);
            const [x0, , x1] = boxOf(p);
            expect((x0 + x1) / 2).toBeCloseTo(it0.x, 1);
            // low: wider than twice its height, and more of it over the foot than under
            expect(p.sx).toBeGreaterThan(2 * p.sy);
            // never larger than the pack holds it, and not squeezed
            expect(p.sx).toBeLessThanOrEqual(f.wL + 1e-12);
            expect(p.sy).toBeLessThanOrEqual(f.hL + 1e-12);
            expect(p.sx / f.wL).toBeCloseTo(p.sy / f.hL, 12);
          }
        }
      }
    }
    expect(laidAny).toBeGreaterThan(0);
    expect(wholeWide).toBeGreaterThan(0);
  });
  it('nothing while the death\'s white flash thins, then bursting, whole, sinking and thinning to nothing: the three keys in their order over the death, all at one scale', () => {
    const box = BOXES[0]!;
    const painter = rotBurst(book, bright, () => box);
    const fit = Math.min(1, (ROT_KEYS.wide * (box.left + box.right)) / widest);
    let was = 0;
    const seen: string[] = [];
    for (const t of SHARES.filter((s) => s < 1)) {
      const laid = run(painter, burst({ t }));
      if (t < ROT_KEYS.from) { expect(laid).toEqual([]); continue; }
      const [p] = laid;
      const want = t < ROT_KEYS.lowUntil ? 'splash-burst' : t < ROT_KEYS.sagFrom ? 'splash-whole' : 'splash-sink';
      expect(p!.frame).toBe(`${ROT_PART}/${want}`);
      if (seen[seen.length - 1] !== want) seen.push(want);
      expect(p!.sx / book(p!.frame)!.wL).toBeCloseTo(fit, 9);
      if (want !== 'splash-sink') expect(p!.alpha).toBe(1);
      else {
        const u = (t - ROT_KEYS.sagFrom) / (1 - ROT_KEYS.sagFrom);
        expect(p!.alpha).toBeCloseTo(1 - u * u, 12);
        if (was > 0) expect(p!.alpha).toBeLessThan(was);
        was = p!.alpha;
      }
    }
    expect(seen).toEqual([...ROT_NAMES]);
    expect(0 < ROT_KEYS.from && ROT_KEYS.from < ROT_KEYS.lowUntil && ROT_KEYS.lowUntil < ROT_KEYS.sagFrom && ROT_KEYS.sagFrom < 1).toBe(true);
    // the first three ticks of the burst's shown life lay nothing and the fourth does (the lead: "start the burst when the flash has
    // thinned"; MEASURED on drawn stills: the death's white flash stands whole for two ticks and has thinned by the fourth)
    // Since Dec 7, 2026 the scene shows a death's burst for the plan's Steel fade (src/scenes/level/kinds.ts, deathBurstTicks:
    // `steel_blood_fade_s`, game-plan/ENEMIES-behaviours.md l.63), longer than the death; the one who names the painter says the
    // share of that life the death takes (index.ts, deathFacts), and the rot keeps its ticks: over the death and no longer (O1056).
    const life = deathBurstTicks();
    const death = Math.min(ticksOf(regularClipTable().deathS), ticksOf(eliteClipTable().deathS));
    expect(life).toBeGreaterThan(death);
    const turned = rotBurst(book, bright, () => box, deathFacts().clipShare);
    for (const tick of [1, 2, 3]) expect(run(turned, burst({ t: tick / life })), `tick ${tick}`).toEqual([]);
    expect(run(turned, burst({ t: 4 / life })).length).toBe(1);
    expect(run(turned, burst({ t: (death - 1) / life })).length).toBe(1);
    for (let tick = death; tick <= life; tick++) expect(run(turned, burst({ t: tick / life })), `tick ${tick}`).toEqual([]);
    // and where the burst lives the death alone (no share said) the same ticks, as before
    for (const tick of [1, 2, 3]) expect(run(painter, burst({ t: tick / death }))).toEqual([]);
    expect(run(painter, burst({ t: 4 / death })).length).toBe(1);
    // the widest key of a body larger than the pack's picture is laid as the pack holds it, and no larger
    const large = run(rotBurst(book, bright, () => BOXES[3]!), burst({ t: (ROT_KEYS.lowUntil + ROT_KEYS.sagFrom) / 2 }))[0]!;
    expect(large.sx).toBeCloseTo(book(large.frame)!.wL, 12);
  });
  it('obeys the player: the slider multiplies every opacity and never raises one over the whole; Flashing reduced holds the splash at or under its cap; Flashing off leaves the sinking key alone from the first tick, which only thins', () => {
    const box = BOXES[0]!;
    let offWas = 2;
    for (const t of SHARES.filter((s) => s < 1)) {
      const off = run(rotBurst(book, bright, () => box), burst({ t }), 0, 'off')[0]!;
      expect(off.frame).toBe(`${ROT_PART}/splash-sink`);
      expect(off.alpha).toBeCloseTo(ROT_BURST.splash * (1 - t * t), 12);
      expect(off.alpha).toBeLessThanOrEqual(offWas);
      offWas = off.alpha;
      if (t < ROT_KEYS.from) continue;
      const full = run(rotBurst(book, bright, () => box), burst({ t }))[0]!;
      const half = run(rotBurst(book, dim, () => box), burst({ t }))[0]!;
      expect(half.frame).toBe(full.frame);
      expect(half.alpha).toBeCloseTo(full.alpha / 2, 12);
      expect(run(rotBurst(book, over, () => box), burst({ t }))[0]!.alpha).toBeCloseTo(full.alpha, 12);
      const reduced = run(rotBurst(book, bright, () => box), burst({ t }), 0, 'reduced')[0]!;
      expect(reduced.frame).toBe(full.frame);
      expect(reduced.alpha).toBeCloseTo(Math.min(full.alpha, ROT_BURST.reducedCap), 12);
    }
    expect(run(rotBurst(book, () => ({ blood: true, brightness: 0 }), () => box), burst({ t: 0.2 }))).toEqual([]);
  });
  it('is laid only on a burst the scene marks with the blight line\'s id, and nothing without a size', () => {
    const painter = rotBurst(book, bright, () => BOXES[0]!);
    expect(run(painter, burst({ t: 0.2 })).length).toBe(1);
    expect(run(painter, burst({ t: 0.2, state: undefined }))).toEqual([]);
    expect(run(painter, burst({ t: 0.2, state: 'mutation_fire' }))).toEqual([]);
    expect(run(rotBurst(book, bright, () => null), burst({ t: 0.2, size: 0 }))).toEqual([]);
    expect(run(rotBurst(book, bright, () => ({ left: 0, right: 0, up: 1, down: 1 })), burst({ t: 0.2 }))).toEqual([]);
  });
  it('a book without the keys lays nothing, at every share of the death and under every word of Flashing: no other part\'s picture stands in (O2533; until Dec 10, 2026 it was the Blight Curse\'s strike)', () => {
    expect(bookBefore(`${CURSE_PART}/strike`)).not.toBeNull();
    for (const box of BOXES) {
      const painter = rotBurst(bookBefore, bright, () => box);
      for (const flashing of [undefined, 'reduced', 'off']) for (const t of SHARES) expect(run(painter, burst({ t }), 0, flashing), `share ${t}`).toEqual([]);
    }
    // and with one key of the three missing, as with none
    const two: FrameBook = (name) => (name === KEYS[1] ? null : book(name));
    for (const t of SHARES) expect(run(rotBurst(two, bright, () => BOXES[0]!), burst({ t }))).toEqual([]);
  });
});

describe('the stain a rotted death leaves, from take 1\'s piece', () => {
  const cap = settingNumber('weapon_ground_alpha_max');
  const R = settingNumber(CENSER_PART_SETTING);
  const spread = item({ look: MUTATION_BLIGHT, shape: 'circle', id: 7, x: 4, y: 2, x2: 9, y2: 9, size: settingNumbers('mutation_blight_blightborn')[1]!, t: 0.4 });
  it('lies flat under the curls in its own colours, no wider than the pack holds it nor than the spread\'s round, and with the curls never over the plan\'s most for a ground effect; none under the knight\'s own puff', () => {
    const stain = book(`${ROT_PART}/stain`)!;
    let seen = 0;
    for (const size of [spread.size, stain.wL / 4]) {
      for (const t of SHARES) {
        const laid = run(sporePuff(book, bright, R, cap), { ...spread, size, t });
        const mine = laid.filter((p) => p.frame === `${ROT_PART}/stain`);
        expect(laid.filter((p) => p.frame === `${CURSE_PART}/strike`)).toEqual([]);
        expect(mine.length).toBeLessThanOrEqual(1);
        if (!mine.length) continue;
        seen++;
        const p = mine[0]!, curls = laid[0]!;
        expect(laid.indexOf(p)).toBe(1);
        expect(p.tint).toBe(WHITE);
        expect(p.add).toBe(false);
        expect(p.rot).toBe(0);
        expect([p.x, p.y]).toEqual([spread.x, spread.y]);
        expect(p.sx).toBeLessThanOrEqual(stain.wL + 1e-12);
        expect(p.sx).toBeLessThanOrEqual(2 * size + 1e-12);
        expect(p.sy).toBeCloseTo((p.sx / stain.wL) * stain.hL * PUFF.stainFlat, 12);
        expect(together(curls.alpha, p.alpha)).toBeLessThanOrEqual(cap + 1e-12);
      }
    }
    expect(seen).toBeGreaterThan(10);
    expect(run(sporePuff(book, bright, R, cap), { ...spread, x2: spread.x, y2: spread.y }).filter((p) => p.frame === `${ROT_PART}/stain`)).toEqual([]);
  });
  it('a book without the part lays the curls alone, at every share of the life: no other part\'s picture stands in for the stain (O2533; until Dec 10, 2026 it was the Blight Curse\'s strike as a dark shape)', () => {
    expect(bookBefore(`${CURSE_PART}/strike`)).not.toBeNull();
    let seen = 0;
    for (const t of SHARES) {
      const laid = run(sporePuff(bookBefore, bright, R, cap), { ...spread, t });
      if (t < 1) { expect(laid.map((p) => p.frame), `share ${t}`).toEqual([PUFF_FRAME]); seen++; } else expect(laid).toEqual([]);
    }
    expect(seen).toBe(SHARES.length - 1);
  });
});

describe('the steel line\'s pulse, from its crescents', () => {
  const radius = pulseRadiusL();
  const wave: WorldPainter = (it0, sink) => sink.picture('the-wave-of-before', it0.x, it0.y, 1, 1, 0, WHITE, 1);
  const pulse = (t: number, size = radius): WorldItem => item({ look: MUTATION_STEEL, shape: 'circle', id: 3, x: 6, y: -4, size, t });
  it('lays every crescent of the part about the knight\'s place, paint and no light, their farthest paint on the front, turned a quarter turn clockwise over the wave\'s life, and nothing in its first tenth', () => {
    const painter = steelPulse(book, bright, radius, wave);
    for (const t of SHARES) {
      for (const size of [radius, radius * 0.5]) {
        const laid = run(painter, pulse(t, size));
        if (t < PULSE.leftOut) { expect(laid).toEqual([]); continue; }
        expect(laid.map((p) => p.frame)).toEqual(Array.from({ length: PULSE.crescents }, (_, i) => `${PULSE_PART}/crescent-${i + 1}`));
        for (const p of laid) {
          const f = book(p.frame)!;
          expect([p.x, p.y]).toEqual([6, -4]);
          expect([p.ax, p.ay]).toEqual([f.ax, f.ay]);
          expect(p.sx).toBeCloseTo((f.wL * size) / radius, 12);
          expect(p.sy).toBeCloseTo((f.hL * size) / radius, 12);
          expect(p.rot).toBeCloseTo(PULSE.turn * 2 * Math.PI * t, 12);
          expect(p.add).toBe(false);
          expect(p.tint).toBe(WHITE);
          expect(p.alpha).toBeCloseTo(1 - PULSE.fade * t * t * t, 12);
          expect(p.alpha).toBeGreaterThan(0);
        }
      }
    }
    expect(PULSE.turn).toBe(0.25);
    expect(PULSE.leftOut).toBe(0.1);
  });
  it('no pixel of a crescent, as the pack holds it, lies beyond the front: the farthest paint IS the front', () => {
    // the farthest corner of a frame's box is no measure of its paint; the cut script measured the paint (pieces/index.json, farthestPx)
    const crescents = Object.entries(pulsePieces.pieces as Record<string, { farthestPx?: number }>).filter(([k]) => k.startsWith('crescent-'));
    expect(crescents.length).toBe(PULSE.crescents);
    for (const [, p] of crescents) expect(p.farthestPx! / pulsePieces.radiusPx).toBeLessThanOrEqual(1 + 1e-9);
    expect(Math.max(...crescents.map(([, p]) => p.farthestPx!))).toBeCloseTo(pulsePieces.radiusPx, 0);
  });
  it('obeys the slider, and never over the whole', () => {
    const t = 0.5;
    const full = run(steelPulse(book, bright, radius, wave), pulse(t)), half = run(steelPulse(book, dim, radius, wave), pulse(t)), more = run(steelPulse(book, over, radius, wave), pulse(t));
    for (let i = 0; i < full.length; i++) { expect(half[i]!.alpha).toBeCloseTo(full[i]!.alpha / 2, 12); expect(more[i]!.alpha).toBeCloseTo(full[i]!.alpha, 12); }
    expect(run(steelPulse(book, bright, 0, wave), pulse(t))).toEqual([]);
    expect(run(steelPulse(book, bright, radius, wave), pulse(t, 0))).toEqual([]);
  });
  it('until the pack carries the part: the wave of before, on every picture', () => {
    for (const t of [0, 0.05, 0.5]) expect(run(steelPulse(bookBefore, bright, radius, wave), pulse(t)).map((p) => p.frame)).toEqual(['the-wave-of-before']);
  });
  it('in the register: the rules\' circle of one tick is run out from FLASH.pulseFrom of its radius to the whole, and the crescents are on it', () => {
    const painter = mutationLines(book).find((l) => l.look === MUTATION_STEEL)!.painter;
    const it0 = item({ look: MUTATION_STEEL, shape: 'circle', id: 3, x: 1, y: 1, size: radius, stateSince: 200, until: 200, t: 1 });
    expect(run(painter, it0, 200)).toEqual([]);                       // the tick it is laid: t 0, the first tenth
    const mid = run(painter, it0, 200 + LIFE - 1);
    expect(mid.length).toBe(PULSE.crescents);
    const t = (LIFE - 1) / LIFE, u = 1 - t;
    const f = book(mid[0]!.frame)!;
    expect(mid[0]!.sx).toBeCloseTo(f.wL * (FLASH.pulseFrom + (1 - FLASH.pulseFrom) * (1 - u * u * u)), 12);
    expect(mid[0]!.sx).toBeLessThanOrEqual(f.wL + 1e-12);
    expect(run(painter, it0, 200 + LIFE)).toEqual([]);
  });
});

describe('the steel line\'s streaks by a pushed body, from take 2\'s bundle', () => {
  const push = pulsePushL();
  const wave: WorldPainter = () => undefined;
  /** The scene's item for a pushed body (asked, R114): a capsule from the knight's place (x, y) to the body's (x2, y2), size the body's radius. */
  const pushed = (t: number, o: Partial<WorldItem> = {}): WorldItem => item({ look: MUTATION_STEEL, shape: 'capsule', id: 9, x: 1, y: 2, x2: 2.2, y2: 2.9, size: 0.3, t, ...o });
  it('the push is the plan\'s, read by name', () => {
    expect(push).toBe(settingNumbers('mutation_steel_ironclad')[2]);
    expect(push).toBeGreaterThan(0);
  });
  it('BUILD-55 ("every body the pulse pushes is seen to be pushed"): ONE bundle a body, paint and no light, in its own colours, along the line from the knight through the body, its bright end toward the body and PULSE.streakNear of the body\'s radius short of its middle, as long as the plan\'s push, as tall as painted and never under PULSE.streakTall of the body', () => {
    const painter = pushStreak(book, bright, push);
    const f = book(`${PULSE_PART}/streak`)!;
    for (const [bx, by, r] of [[2.2, 2.9, 0.3], [-0.5, 2, 0.25], [1, -1, 0.9], [0.2, 2.6, 0.12]] as const) {
      for (const t of SHARES) {
        const laid = run(painter, pushed(t, { x2: bx, y2: by, size: r }));
        expect(laid.length).toBe(1);
        const p = laid[0]!;
        expect(p.frame).toBe(`${PULSE_PART}/streak`);
        expect(p.add).toBe(false);
        expect(p.tint).toBe(WHITE);
        const far = Math.hypot(bx - 1, by - 2), ux = (bx - 1) / far, uy = (by - 2) / far;
        expect(p.rot).toBeCloseTo(Math.atan2(uy, ux), 12);
        expect(p.x).toBeCloseTo(bx - ux * r * PULSE.streakNear, 12);
        expect(p.y).toBeCloseTo(by - uy * r * PULSE.streakNear, 12);
        expect([p.ax, p.ay]).toEqual([f.ax, f.ay]);
        expect(p.sx).toBeCloseTo(push, 12);
        expect(p.sy).toBeCloseTo(Math.max((push * f.hL) / f.wL, 2 * r * PULSE.streakTall), 12);
        expect(p.alpha).toBeCloseTo(1 - PULSE.fade * t * t * t, 12);
        expect(p.alpha).toBeGreaterThan(0);
      }
    }
    expect(0 < PULSE.streakNear && PULSE.streakNear <= 1).toBe(true);
    expect(0 < PULSE.streakTall && PULSE.streakTall <= 1).toBe(true);
  });
  it('obeys the slider; nothing without a body\'s radius, where the body stands on the knight\'s place, without a push, or until the pack carries the key', () => {
    const full = run(pushStreak(book, bright, push), pushed(0.5)), half = run(pushStreak(book, dim, push), pushed(0.5)), more = run(pushStreak(book, over, push), pushed(0.5));
    expect(half[0]!.alpha).toBeCloseTo(full[0]!.alpha / 2, 12);
    expect(more).toEqual(full);
    expect(run(pushStreak(book, bright, push), pushed(1))[0]!.alpha).toBeCloseTo(1 - PULSE.fade, 12);   // it ends seen, as the crescents do
    expect(run(pushStreak(book, bright, push), pushed(0.5, { size: 0 }))).toEqual([]);
    expect(run(pushStreak(book, bright, push), pushed(0.5, { x2: 1, y2: 2 }))).toEqual([]);
    expect(run(pushStreak(book, bright, 0), pushed(0.5))).toEqual([]);
    expect(run(pushStreak(book, () => ({ blood: true, brightness: 0 }), push), pushed(0.5))).toEqual([]);
    expect(run(pushStreak(bookBefore, bright, push), pushed(0.5))).toEqual([]);
    void wave;
  });
  it('in the register: the steel line answers its circle with the crescents and a capsule with the streaks, each counted over the shortest hit\'s time from the tick it was laid; the scene of today lists no capsule of the look', () => {
    const painter = mutationLines(book).find((l) => l.look === MUTATION_STEEL)!.painter;
    const it0 = pushed(1, { stateSince: 200, until: 200 });
    expect(run(painter, it0, 200).map((p) => p.frame)).toEqual([`${PULSE_PART}/streak`]);
    expect(run(painter, it0, 200)[0]!.alpha).toBeCloseTo(1, 12);
    expect(run(painter, it0, 200 + LIFE - 1).map((p) => p.frame)).toEqual([`${PULSE_PART}/streak`]);
    expect(run(painter, it0, 200 + LIFE)).toEqual([]);
    const circle = item({ look: MUTATION_STEEL, shape: 'circle', id: 3, x: 1, y: 1, size: pulseRadiusL(), stateSince: 200, until: 200, t: 1 });
    expect(run(painter, circle, 200 + LIFE - 1).map((p) => p.frame)).toEqual(Array.from({ length: PULSE.crescents }, (_, i) => `${PULSE_PART}/crescent-${i + 1}`));
  });
});

describe('the frost line\'s breath, from its keys', () => {
  const stages = frostStagesOfTheData();
  const cone = (s: { deg: number; lengthL: number }, t: number, o: Partial<WorldItem> = {}): WorldItem => item({ look: MUTATION_FROST, shape: 'sector', id: 5, x: 2, y: 3, x2: 2, y2: 3, size: s.lengthL, angle: 0.7, arc: (s.deg * Math.PI) / 360, t, ...o });
  const kind = (p: Laid): string => p.frame.split('/')[1]!.split('-')[0]!;
  const ofCone = (laid: Laid[]): Laid[] => laid.filter((p) => kind(p) !== 'fall');
  const fallOf = (laid: Laid[]): Laid[] => laid.filter((p) => kind(p) === 'fall');
  /** The opacity of the cone's NEAR part at a share of the breath's life: the most until the near part goes, then what is left of it. */
  const nearAt = (t: number): number => {
    const late = Math.min(1, Math.max(0, (t - FROST.tailFrom) / (1 - FROST.tailFrom)));
    return FROST.most * (1 - FROST.fade * late) * (1 - late);
  };
  it('THE MEASURE: at every stage and every share of its life the breath\'s paint is at the most FROST.most (the lead\'s ruling: 0.45): the cone\'s pictures as one, and the fall, which lies where the cone\'s keys have no paint (measure.py); paint and no light, in its own colours', () => {
    expect(FROST.most).toBe(0.45);
    const painter = frostBreath(book, bright, stages);
    for (const s of stages) {
      for (const t of SHARES) {
        const laid = run(painter, cone(s, t));
        // the whole of its life is its last picture (R94: the last tick a kept breath is listed); past it nothing
        if (t > 1) { expect(laid).toEqual([]); continue; }
        expect(ofCone(laid).length).toBeGreaterThanOrEqual(1);
        expect(ofCone(laid).length).toBeLessThanOrEqual(2);
        expect(fallOf(laid).length).toBeLessThanOrEqual(1);
        let as1 = 0;
        for (const p of laid) {
          expect(p.frame.startsWith(`${FROST_PART}/`)).toBe(true);
          expect(p.frame.endsWith(`-${s.deg}`)).toBe(true);
          expect(p.add).toBe(false);
          expect(p.tint).toBe(WHITE);
          expect(p.alpha).toBeGreaterThan(0);
          if (kind(p) !== 'fall') as1 = together(as1, p.alpha);
          else expect(p.alpha).toBeLessThanOrEqual(FROST.most + 1e-12);
        }
        expect(as1).toBeLessThanOrEqual(FROST.most + 1e-12);
      }
    }
  });
  it('the cone is laid from the knight\'s place along the cone, at the size of the rules\' length and the width of the rules\' angle, the key of the stage whose angle is nearest', () => {
    const painter = frostBreath(book, bright, stages);
    for (const s of stages) {
      for (const [size, arc] of [[s.lengthL, (s.deg * Math.PI) / 360], [s.lengthL * 0.5, ((s.deg + 2) * Math.PI) / 360]] as const) {
        const laid = ofCone(run(painter, cone(s, 0.4, { size, arc })));
        expect(laid.length).toBe(1);
        for (const p of laid) {
          const f = book(p.frame)!;
          expect(p.frame).toBe(`${FROST_PART}/breath-${s.deg}`);
          expect([p.x, p.y, p.rot]).toEqual([2, 3, 0.7]);
          expect([p.ax, p.ay]).toEqual([f.ax, f.ay]);
          expect(p.sx).toBeCloseTo((f.wL * size) / s.lengthL, 12);
          expect(p.sy).toBeCloseTo(((f.hL * size) / s.lengthL) * (Math.tan(arc) / Math.tan((s.deg * Math.PI) / 360)), 12);
          // never larger than the pack holds it along the cone
          expect(p.sx).toBeLessThanOrEqual(f.wL + 1e-12);
        }
      }
    }
  });
  it('THE BREATH FOLLOWS THE PICTURE, RIGHT OR LEFT (BUILD-57): to the left every picture is the right one\'s true mirror about the knight, never a picture turned upside down', () => {
    const painter = frostBreath(book, bright, stages);
    for (const s of stages) {
      for (const t of [0, 0.2, 0.45, 0.8]) {
        const right = run(painter, cone(s, t, { angle: 0 })), left = run(painter, cone(s, t, { angle: Math.PI }));
        expect(left.map((p) => p.frame)).toEqual(right.map((p) => p.frame));
        expect(right.length).toBeGreaterThan(0);
        right.forEach((r, i) => {
          const l = left[i]!;
          expect(r.sx).toBeGreaterThan(0);
          expect(r.rot).toBeCloseTo(0, 12);
          expect(l.rot).toBeCloseTo(0, 12);
          expect(l.sx).toBeCloseTo(-r.sx, 12);
          expect(l.sy).toBeCloseTo(r.sy, 12);
          expect(l.sy).toBeGreaterThan(0);
          expect(l.x - 2).toBeCloseTo(-(r.x - 2), 12);
          expect(l.y).toBeCloseTo(r.y, 12);
          expect([l.ax, l.ay, l.alpha]).toEqual([r.ax, r.ay, r.alpha]);
        });
      }
    }
  });
  it('THE PAINT BEGINS AT THE MUZZLE (BUILD-57, point 8): the fall is laid with its anchor on the muzzle, the muzzle of the keys where the item names none, as large as cut where the breath is as long as its stage, and as strong as the cone\'s near part', () => {
    const painter = frostBreath(book, bright, stages);
    const [mx, my] = frostPlaces.muzzleL as [number, number];
    for (const s of stages) {
      const f = book(`${FROST_PART}/fall-${s.deg}`)!;
      for (const t of SHARES.filter((x) => x < 1)) {
        for (const side of [1, -1]) {
          const fall = fallOf(run(painter, cone(s, t, { angle: side > 0 ? 0 : Math.PI })));
          if (nearAt(t) <= 0) { expect(fall).toEqual([]); continue; }
          expect(fall.length).toBe(1);
          const p = fall[0]!;
          expect(p.x).toBeCloseTo(2 + side * mx, 12);
          expect(p.y).toBeCloseTo(3 + my, 12);
          expect(p.sx).toBeCloseTo(side * f.wL, 9);
          expect(p.sy).toBeCloseTo(f.hL, 9);
          expect(p.rot).toBeCloseTo(0, 9);
          expect([p.ax, p.ay]).toEqual([f.ax, f.ay]);
          expect(p.alpha).toBeCloseTo(nearAt(t), 12);
        }
      }
    }
  });
  it('the fall ends on the cone\'s upper side whatever muzzle it is GIVEN and whatever the rules\' reach: where the item names another place than the knight\'s (x2, y2), the fall is laid there, unturned, one scale both ways: as much larger or smaller as that muzzle stands higher or lower over the cone\'s upper side than the keys\' own; a muzzle under that side has no fall', () => {
    const painter = frostBreath(book, bright, stages);
    const [mx, my] = frostPlaces.muzzleL as [number, number];
    const [lo, hi] = settingNumbers('mutation_reach_mult_bounds') as [number, number];
    for (const s of stages) {
      const half = (s.deg * Math.PI) / 360;
      /** How far over the cone's upper side a place stands (the knight at 0, 0, facing right; y down). */
      const over = (x: number, y: number): number => -(Math.cos(half) * y + Math.sin(half) * x);
      for (const side of [1, -1]) {
        for (const k of [lo, 1, hi]) {
          for (const given of [null, [0.522, -0.424], [0.474, -0.662]] as const) {
            const at = given ? { x2: 2 + side * given[0], y2: 3 + given[1] } : {};
            const fall = fallOf(run(painter, cone(s, 0.4, { angle: side > 0 ? 0 : Math.PI, size: s.lengthL * k, ...at })));
            expect(fall.length).toBe(1);
            const p = fall[0]!, f = book(p.frame)!;
            // its anchor on the muzzle
            const [gx, gy] = given ?? [mx, my];
            expect(p.x).toBeCloseTo(2 + side * gx, 12);
            expect(p.y).toBeCloseTo(3 + gy, 12);
            expect(p.rot).toBeCloseTo(0, 12);
            const scale = over(gx, gy) / over(mx, my);
            expect(p.sx).toBeCloseTo(side * f.wL * scale, 9);
            expect(p.sy).toBeCloseTo(f.hL * scale, 9);
            // so the key's lower edge, which was cut on the cone's upper side, lies on it again: a point of the key on that side lands on that side
            const onSide = [Math.cos(half) * 0.9 - mx, -Math.sin(half) * 0.9 - my];
            expect(over(gx + onSide[0]! * scale, gy + onSide[1]! * scale)).toBeCloseTo(0, 9);
          }
        }
        // a muzzle under the cone's upper side, inside the cone: no fall, the cone alone
        for (const given of [[0.7, -0.05], [0.6, 0.1]] as const) {
          const laid = run(painter, cone(s, 0.4, { angle: side > 0 ? 0 : Math.PI, x2: 2 + side * given[0], y2: 3 + given[1] }));
          expect(fallOf(laid)).toEqual([]);
          expect(ofCone(laid).length).toBe(1);
        }
      }
    }
  });
  it('ROW O3839 (the lead\'s scene254, Dec 13, 2026, 7:24 PM MT: "you read muzzle only where it is there"): where the breath\'s item carries `muzzle`, the place where the horse\'s muzzle is DRAWN, the fall\'s anchor is on it and not on x2, y2 (the rules\' muzzle turned to the breath\'s way); a `muzzle` that does not stand over the cone\'s upper side has no fall, whatever x2, y2; THE GUARD of that word ("x2 and y2 of the breath stay filled as they are today. Where the breath BEGINS stays ... at aimAt"): the cone\'s own pictures are the same with `muzzle` and without it, and the item is read and never written; an item without `muzzle` has its fall on x2, y2 as before', () => {
    const painter = frostBreath(book, bright, stages);
    const [mx, my] = frostPlaces.muzzleL as [number, number];
    // a share of the breath's life at which the whole key stands alone and the fall is as strong as it
    const t = FROST.outBy;
    // the bare figures below are the test's own, none the game's: 2 and 3 are the place the helper `cone` of this block gives the knight (x: 2, y: 3),
    // and 12 and 9 are the closeness asked, as in the two cases over this one
    for (const s of stages) {
      const half = (s.deg * Math.PI) / 360;
      /** How far over the cone's upper side a place stands, in the key's own frame (ahead, down). */
      const over = (x: number, y: number): number => -(Math.cos(half) * y + Math.sin(half) * x);
      for (const side of [1, -1]) {
        let drawnOver = 0, drawnUnder = 0;
        // aims off the level, down the screen and up it, by the stage's own half angle and by half of it
        // THE EDGE (ROW O3839, the stop of the cure's first ride, Dec 13, 2026, 10:18 PM MT): the keys' muzzle stands on the diagonal, so at a stage's angle one of
        // these four aims can put the drawn muzzle ON the cone's upper side to the last bit; there this test's sum and the painter's fall on different sides of
        // nought and neither clause below can say what is wanted. Such an aim is asked as TWO, one a little to each side of it, so no aim is left out and the
        // steep aims stand on both sides of the cone's upper side. 1e-9 is the closeness asked of the sizes below (9) and 0.01 the little, in radians: the test's own
        const heightAt = (a: number): number => {
          const r = side > 0 ? a : -a;
          return over(side * (Math.cos(r) * side * mx + Math.sin(r) * my), -Math.sin(r) * side * mx + Math.cos(r) * my);
        };
        const aims = [half / 2, half, -half / 2, -half].flatMap((a) => (Math.abs(heightAt(a)) < 1e-9 ? [a - 0.01, a + 0.01] : [a]));
        for (const a of aims) {
          const angle = side > 0 ? a : Math.PI - a, rot = side > 0 ? a : -a;
          const c = Math.cos(rot), sn = Math.sin(rot);
          // what the scene fills today: the keys' own muzzle TURNED about the knight to the breath's way
          const turned = { x2: 2 + c * side * mx - sn * my, y2: 3 + sn * side * mx + c * my };
          // where the muzzle is drawn: the keys' own muzzle on the rider as he is painted, right or left, not turned
          const drawn = { x: 2 + side * mx, y: 3 + my };
          const ahead = side * (c * (drawn.x - 2) + sn * (drawn.y - 3)), down = -sn * (drawn.x - 2) + c * (drawn.y - 3);
          const without = cone(s, t, { angle, ...turned });
          const withIt = cone(s, t, { angle, ...turned, muzzle: drawn });
          const asGiven = structuredClone(withIt);
          const laidWithout = run(painter, without), laid = run(painter, withIt);
          // THE GUARD: the item is read, never written; the cone's own pictures do not know the word
          expect(withIt).toEqual(asGiven);
          expect(ofCone(laid).length).toBeGreaterThan(0);
          expect(ofCone(laid)).toEqual(ofCone(laidWithout));
          // an item without the word: its fall on x2, y2, as before
          const old = fallOf(laidWithout);
          expect(old.length).toBe(1);
          expect(old[0]!.x).toBeCloseTo(turned.x2, 12);
          expect(old[0]!.y).toBeCloseTo(turned.y2, 12);
          // with the word: the fall on the drawn muzzle where that stands over the cone's upper side, else none
          const fall = fallOf(laid);
          if (!(over(ahead, down) > 0)) { expect(fall).toEqual([]); drawnUnder += 1; continue; }
          drawnOver += 1;
          expect(fall.length).toBe(1);
          const p = fall[0]!, f = book(p.frame)!;
          expect(p.x).toBeCloseTo(drawn.x, 12);
          expect(p.y).toBeCloseTo(drawn.y, 12);
          expect(p.rot).toBeCloseTo(rot, 12);
          const scale = over(ahead, down) / over(mx, my);
          expect(p.sx).toBeCloseTo(side * f.wL * scale, 9);
          expect(p.sy).toBeCloseTo(f.hL * scale, 9);
          expect([p.ax, p.ay]).toEqual([f.ax, f.ay]);
          expect(p.alpha).toBeCloseTo(old[0]!.alpha, 12);
        }
        // the case is not empty: at this stage and on this side the drawn muzzle stands over the cone's upper side at one of the aims at the least
        expect(drawnOver).toBeGreaterThan(0);
        // nor one-sided: at this stage and on this side a steep aim puts the drawn muzzle under the cone's upper side at the least once, and there is no fall
        expect(drawnUnder).toBeGreaterThan(0);
        // a `muzzle` inside the cone, on its middle line, while x2, y2 stands over the upper side: no fall, the cone alone
        const inside = { x: 2 + side * Math.abs(mx), y: 3 };
        const laid = run(painter, cone(s, t, { angle: side > 0 ? 0 : Math.PI, x2: 2 + side * mx, y2: 3 + my, muzzle: inside }));
        expect(fallOf(laid)).toEqual([]);
        expect(ofCone(laid).length).toBeGreaterThan(0);
      }
    }
  });
  it('runs out, stands, and goes from the knight outward: the front alone on the tick it is laid, the whole key from FROST.outBy, and from FROST.tailFrom the near part thins while the far part stays, the whole losing FROST.fade of its opacity by its end', () => {
    const s = stages[stages.length - 1]!;
    const painter = frostBreath(book, bright, stages);
    const laidAt = (t: number): Laid[] => ofCone(run(painter, cone(s, t)));
    const names = (t: number): string[] => laidAt(t).map(kind);
    const first = laidAt(0);
    expect(names(0)).toEqual(['front']);
    expect(first[0]!.alpha).toBeCloseTo(FROST.most, 12);
    // running out: the whole key comes in under the front; the near part, the two as one, holds the most
    let was = 0;
    for (const t of SHARES.filter((x) => x > 0 && x < FROST.outBy)) {
      const laid = laidAt(t);
      expect(laid.map(kind)).toEqual(['breath', 'front']);
      expect(laid[0]!.alpha).toBeGreaterThan(was);
      was = laid[0]!.alpha;
      expect(together(laid[0]!.alpha, laid[1]!.alpha)).toBeCloseTo(FROST.most, 12);
    }
    for (const t of SHARES.filter((x) => x >= FROST.outBy && x <= FROST.tailFrom)) {
      const laid = laidAt(t);
      expect(laid.map(kind)).toEqual(['breath']);
      expect(laid[0]!.alpha).toBeCloseTo(FROST.most, 12);
    }
    // going: the near part (the whole key alone) thins faster than the far part (the two as one)
    let near: number = FROST.most, far: number = FROST.most;
    for (const t of SHARES.filter((x) => x > FROST.tailFrom && x < 1)) {
      const laid = laidAt(t);
      expect(laid.map(kind)).toEqual(['breath', 'tail']);
      const late = (t - FROST.tailFrom) / (1 - FROST.tailFrom);
      const whole = together(laid[0]!.alpha, laid[1]!.alpha);
      expect(whole).toBeCloseTo(FROST.most * (1 - FROST.fade * late), 12);
      expect(laid[0]!.alpha).toBeCloseTo(whole * (1 - late), 12);
      expect(laid[0]!.alpha).toBeCloseTo(nearAt(t), 12);
      expect(laid[0]!.alpha).toBeLessThan(near);
      expect(whole).toBeLessThan(far);
      near = laid[0]!.alpha;
      far = whole;
    }
    expect(0 < FROST.outBy && FROST.outBy <= FROST.tailFrom && FROST.tailFrom < 1).toBe(true);
  });
  it('ROW O1147, NO POP (the lead\'s fx195a, Dec 13, 2026, 3:05 PM MT): on an item of the scene\'s kept time the breath comes and goes by steps. What is SEEN of the cone on a tick is the opacity of its pictures as one, each weighed by the share of the whole key\'s paint its own key holds, as a share of FROST.most. From nothing to its first picture, from each listed tick to the next and from its last picture to nothing it changes by at most STEP; its last picture is at most LAST; and on one tick at least it is whole, at the most', () => {
    // The test's own two bars: no step over half the most; the last picture a quarter of the most or less.
    // PICK of the effects painter, the two bars STEP and LAST (no line of the plan names a pace for the breath's paint; a working look's,
    // under the lead's fx20). To undo: the two constants below.
    const STEP = 0.5, LAST = 0.25;
    // the scene's kept time, as the R94 clause below lays it: listed from the rules' tick to six ticks after it (src/scenes/level/kinds.ts, SHAPE_KEPT_S, at the rules' pace)
    const FROM = 300, UNTIL = 306;
    const painted = frostPieces.pieces as unknown as Record<string, { painted: number }>;
    const line = mutationLines(book).find((l) => l.look === MUTATION_FROST)!.painter;
    // every bar is read at every stage and what fails is said together, so one run shows each bar's figure
    const faults: string[] = [];
    for (const s of stages) {
      const kept = cone(s, 1, { stateSince: FROM, until: FROM, endAt: FROM, keptUntil: UNTIL });
      const share = (p: Laid): number => painted[`${kind(p)}-${s.deg}`]!.painted / painted[`breath-${s.deg}`]!.painted;
      const seenAt = (now: number): number => ofCone(run(line, kept, now)).reduce((a, p) => a + (1 - a) * p.alpha * share(p), 0) / FROST.most;
      const seen = Array.from({ length: UNTIL - FROM + 1 }, (_, i) => seenAt(FROM + i));
      expect(seenAt(UNTIL + 1)).toBe(0);
      const steps = [0, ...seen, 0];
      for (let i = 1; i < steps.length; i++) if (!(Math.abs(steps[i]! - steps[i - 1]!) <= STEP)) faults.push(`stage ${s.deg}, tick ${FROM + i - 1}: a step from ${steps[i - 1]!.toFixed(3)} to ${steps[i]!.toFixed(3)}`);
      const last = seen[seen.length - 1]!;
      if (!(last > 0 && last <= LAST)) faults.push(`stage ${s.deg}: the last picture is ${last.toFixed(3)}`);
      expect(Math.max(...seen), `stage ${s.deg}: whole on one tick at least`).toBeCloseTo(1, 9);
    }
    expect(faults).toEqual([]);
  });
  it('ROW O1147, THE SECOND HEAD (the lead\'s fx196a (3), Dec 13, 2026, 4:39 PM MT: "a failing test first at a grown reach"): AT EVERY REACH OF THE RULES THE BREATH BEGINS AT THE RIDER\'S ROUND. The game\'s own painter of the look (mutationLines), on an item of the scene\'s kept time, at each stage, right and left, at the least reach the data allows, at the stage\'s own and at the greatest (mutation_reach_mult_bounds): the place of each cone key that stands on the rider\'s round at the key\'s own size (rider_body_radius_L from the cone\'s point) is laid ON the round; where the key\'s paint begins on the cone\'s middle (measure.py) is laid at or beyond the round and no farther past it than the bar; the key\'s place at the stage\'s length is laid at the rules\' reach; and the key is as broad as the reach makes the cone', () => {
    // MEASURED on the drawn stills of the game's page (assets-src/fx-frost/RECIPE.md, the sheet of Dec 13, 2026, 4:20 PM MT): at a reach of
    // 2 L where the key's own is 1.6 the paint began 0.46 L from the rules' point, the round being 0.36 L, for the painter sized the key
    // from the cone's POINT by the reach; at a reach under the key's own the same law laid the paint INSIDE the round.
    // PICK of the effects painter, the bar NEAR (the same tenth of an L past the round as the clause of the keys' own size above; no line
    // of the plan names a bar for the breath's paint; a working look's, under the lead's fx20). To undo: the constant below.
    const NEAR = 0.1;
    const FROM = 300, UNTIL = 306;
    const round = settingNumber('rider_body_radius_L');
    const [lo, hi] = settingNumbers('mutation_reach_mult_bounds') as [number, number];
    expect(lo < 1 && 1 < hi).toBe(true);
    const rows = frostMeasured.rows as unknown as { deg: number; side: string; beginsOnTheMiddleL?: number }[];
    const line = mutationLines(book).find((l) => l.look === MUTATION_FROST)!.painter;
    // every bar is read at every stage, side and reach, and what fails is said together, so one run shows each bar's figure
    const faults: string[] = [];
    for (const s of stages) {
      for (const side of ['right', 'left'] as const) {
        const begins = rows.find((r) => r.deg === s.deg && r.side === side)!.beginsOnTheMiddleL!;
        expect(begins).toBeGreaterThanOrEqual(round);
        for (const k of [lo, 1, hi]) {
          const reach = s.lengthL * k;
          const kept = cone(s, 1, { size: reach, angle: side === 'right' ? 0 : Math.PI, stateSince: FROM, until: FROM, endAt: FROM, keptUntil: UNTIL });
          let pictures = 0;
          // the figure farthest from what is looked for, of all the pictures of the kept time
          const worst = { round, near: Number.POSITIVE_INFINITY, far: Number.NEGATIVE_INFINITY, reach, broad: 0 };
          for (let now = FROM; now <= UNTIL; now++) {
            for (const p of ofCone(run(line, kept, now))) {
              const f = book(p.frame)!;
              // how far along the cone, from the rules' point, the picture as laid holds the place that is `x` L from the key's own anchor at its own size
              const lands = (x: number): number => (f.ax + x / f.wL - p.ax) * Math.abs(p.sx);
              pictures += 1;
              if (Math.abs(lands(round) - round) > Math.abs(worst.round - round)) worst.round = lands(round);
              worst.near = Math.min(worst.near, lands(begins));
              worst.far = Math.max(worst.far, lands(begins));
              if (Math.abs(lands(s.lengthL) - reach) > Math.abs(worst.reach - reach)) worst.reach = lands(s.lengthL);
              worst.broad = Math.max(worst.broad, Math.abs(p.sy - f.hL * k));
            }
          }
          const at = `stage ${s.deg} ${side}, the reach ${k} of the stage's own (${pictures} pictures)`;
          if (pictures === 0) { faults.push(`${at}: nothing is laid`); continue; }
          // PICK of the effects painter, THE LAW OF THE CURE: along the cone the keys are stretched FROM THE RIDER'S ROUND, so the key's place on the round stays on the round to the letter (no line of the plan says how the breath's paint follows a reach other than the stage's own; the lead's fx196a (3) asks a failing test at a grown reach and names no law; a working look's, under the lead's fx20).
          // To undo: this bar out; then the bar of the paint's begin alone holds the round, which lets a law from the cone's point through at the grown reach (0.4558 L, inside NEAR).
          if (!(Math.abs(worst.round - round) <= 1e-9)) faults.push(`${at}: the key's place on the rider's round is laid ${worst.round.toFixed(4)} L from the point, the round being ${round}`);
          if (!(worst.near >= round - 1e-9 && worst.far <= round + NEAR)) faults.push(`${at}: the paint begins ${worst.near.toFixed(4)} L from the point on the cone's middle`);
          if (!(Math.abs(worst.reach - reach) <= 1e-9)) faults.push(`${at}: the key's far place is laid ${worst.reach.toFixed(4)} L from the point, the reach being ${reach}`);
          if (!(worst.broad <= 1e-9)) faults.push(`${at}: a key is not as broad as the reach makes the cone, by ${worst.broad.toFixed(4)} L`);
        }
      }
    }
    expect(faults).toEqual([]);
  });
  it('obeys the slider, and never over the most', () => {
    const s = stages[0]!;
    for (const t of [0, 0.2, 0.45, 0.8]) {
      const full = run(frostBreath(book, bright, stages), cone(s, t)), more = run(frostBreath(book, over, stages), cone(s, t)), half = run(frostBreath(book, dim, stages), cone(s, t));
      expect(more).toEqual(full);
      expect(ofCone(half).reduce((a, p) => together(a, p.alpha), 0)).toBeCloseTo(ofCone(full).reduce((a, p) => together(a, p.alpha), 0) / 2, 12);
      expect(fallOf(half)[0]!.alpha).toBeCloseTo(fallOf(full)[0]!.alpha / 2, 12);
    }
    expect(run(frostBreath(book, () => ({ blood: true, brightness: 0 }), stages), cone(s, 0.2))).toEqual([]);
    expect(run(frostBreath(book, bright, stages), cone(s, 0.2, { size: 0 }))).toEqual([]);
    expect(run(frostBreath(book, bright, stages), cone(s, 0.2, { arc: 0 }))).toEqual([]);
    expect(run(frostBreath(book, bright, []), cone(s, 0.2))).toEqual([]);
  });
  it('a book without the keys lays nothing, at every stage and every share of the life: no other part\'s picture stands in (O2533; until Dec 10, 2026 it was the Frost Horn\'s gust)', () => {
    expect([...OLD.keys()].some((k) => k.startsWith('fx-horn/'))).toBe(true);
    for (const s of stages) for (const t of SHARES) expect(run(frostBreath(bookBefore, bright, stages), cone(s, t)), `stage ${s.deg}, share ${t}`).toEqual([]);
    // and with one key of a stage missing, as with none
    const s = stages[0]!;
    const less: FrameBook = (name) => (name === `${FROST_PART}/fall-${s.deg}` ? null : book(name));
    for (const t of SHARES) expect(run(frostBreath(less, bright, stages), cone(s, t))).toEqual([]);
  });
  it('R94: on the last tick a scene that names `keptUntil` lists a kept breath (the whole of its life) the far part is still seen: the tail alone, at FROST.most less FROST.fade of it, and no fall; past it nothing', () => {
    const s = stages[stages.length - 1]!;
    const painter = frostBreath(book, bright, stages);
    const last = run(painter, cone(s, 1));
    expect(last.map((p) => p.frame)).toEqual([`${FROST_PART}/tail-${s.deg}`]);
    expect(last[0]!.alpha).toBeCloseTo(FROST.most * (1 - FROST.fade), 12);
    expect(run(painter, cone(s, 1.0001))).toEqual([]);
    // in the register, on an item of the scene's kept time: its last listed tick is that picture, the tick after it nothing
    const line = mutationLines(book).find((l) => l.look === MUTATION_FROST)!.painter;
    const kept = cone(s, 1, { stateSince: 300, until: 300, endAt: 300, keptUntil: 306 });
    expect(run(line, kept, 306).map((p) => p.frame)).toEqual([`${FROST_PART}/tail-${s.deg}`]);
    expect(run(line, kept, 307)).toEqual([]);
  });
  it('in the register: the rules\' sector of one tick is shown over the shortest hit\'s time, from the front on its first picture', () => {
    const painter = mutationLines(book).find((l) => l.look === MUTATION_FROST)!.painter;
    const s = stages[1]!;
    const it0 = cone(s, 1, { stateSince: 300, until: 300 });
    expect(run(painter, it0, 300).map((p) => p.frame)).toEqual([`${FROST_PART}/front-${s.deg}`, `${FROST_PART}/fall-${s.deg}`]);
    expect(ofCone(run(painter, it0, 300 + LIFE - 1)).map((p) => p.frame)).toEqual([`${FROST_PART}/breath-${s.deg}`, `${FROST_PART}/tail-${s.deg}`]);
    expect(run(painter, it0, 300 + LIFE)).toEqual([]);
    // with a book without the part the register lays nothing: the Frost Horn's gust stands in no longer (O2533)
    const before = mutationLines(bookBefore).find((l) => l.look === MUTATION_FROST)!.painter;
    for (let now = 300; now <= 300 + LIFE; now++) expect(run(before, it0, now), `tick ${now}`).toEqual([]);
  });
});
