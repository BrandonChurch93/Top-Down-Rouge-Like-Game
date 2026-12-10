// THE GOLD AFTER A RISE, AS THE MANAGER RULED IT (work/manager/BUILD-43.md, 5; the lead's mail of Dec 4, 2026,
// 3:35 AM MT): three parts for the whole safety (`revive_safety_s`, game-plan/SCREENS-run.md l.1130, l.1143).
// (a) his body: a gold light that falls inward from his contour, no dye and no line, his own paint whole;
// (b) a broken gold ring on the ground round the mount's ground point, in separated segments, moving with him,
//     nothing filled and no glow on the floor (game-plan/LEAD-RULINGS.md l.377, l.415, l.658);
// (c) gold flecks that rise from the ring's segments and from him to about a rider's height.
// It breathes once every `look.auraBreathS`, and all three parts fall straight to nothing over the last
// `look.auraOutS`; with Flashing reduced or off nothing breathes; under Reduce Motion no fleck flies and nothing
// breathes. No number of the game is typed here: every share, count and length is read from rig.json or the data.
import { readFileSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';
import type { WorldItem, WorldSink } from '../../../src/contracts/world';
import { settingNumber } from '../../../src/data/index';
import { stepHz } from '../../../src/sim/contract/ticks';
import { FLAG } from '../../../src/world/index';
import { CAPE, FLASH_LINE, FLECK_FRAME, SAFETY_RING, SEGMENT_FRAME, auraLight, dyeToward, flecksAt, poseAt, riderPainter, riderPlan } from '../../../src/world/rider/index';
import type { FrameBook, Proof, RiderPlan } from '../../../src/world/rider/index';
import rig from '../../../src/world/rider/rig.json';
import { decodePng } from '../../../pipeline/art/lib/png.mjs';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test's time limit is a named number of its own. These tests read
// the rig's carried file and two manifests and ride no loop.
const LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: LIMIT_MS });

const item = (over: Partial<WorldItem> = {}): WorldItem => ({ kind: 'rider', id: 0, x: 3, y: 4, x2: 0, y2: 0, size: 0, size2: 0, angle: 0, arc: 0, facing: 1, look: '', form: '', t: 0, value: 1, flags: 0, speed: 0, ...over });
type Laid = { frame: string; x: number; y: number; sx: number; sy: number; rot: number; tint: number; alpha: number; add: boolean };
const every: FrameBook = () => ({ wL: 1, hL: 2, ax: 0.5, ay: 0.9 });
const TURN = Math.PI * 2;
const HALF = 0.5;
const look = rig.look;
const hz = stepHz();
const life = settingNumber('revive_safety_s') * hz;
const SINCE = 300;
const risen = { state: 'risen', stateSince: SINCE, until: SINCE + life } as const;
const breath = look.auraBreathS * hz;
const out = look.auraOutS * hz;
/** A tick of the safety at which the light breathes at its most and is not yet going out. */
const AT_MOST = SINCE + breath;
/** The aura 3 L across of the tests' own plan: the push of a revive is as wide by the data (`revive_push_radius_l`), read and not typed. */
const ACROSS = settingNumber('revive_push_radius_l');
const planned: RiderPlan = { ...riderPlan(), aura: { ...riderPlan().aura, acrossL: ACROSS } };

const paint = (over: Partial<WorldItem>, now: number, sinkOver: Partial<WorldSink> = {}, proof: Proof = {}, plan: RiderPlan = planned): Laid[] => {
  const laid: Laid[] = [];
  const sink: WorldSink = { now, add: () => { throw new Error('the painted rider lays no stand-in shape'); }, picture: (frame, x, y, sx, sy, rot, tint, alpha, _ax, _ay, add) => { laid.push({ frame, x, y, sx, sy, rot, tint, alpha, add: add === true }); }, ...sinkOver };
  riderPainter(every, CAPE, true, FLASH_LINE, { ...proof, plan })(item(over), sink);
  return laid;
};
const isRim = (l: Laid): boolean => l.frame.includes('/rim-');
const isFleck = (l: Laid): boolean => l.frame === FLECK_FRAME;
const isSegment = (l: Laid): boolean => l.frame === SEGMENT_FRAME;
const isLayer = (l: Laid): boolean => !l.frame.includes('/flash-') && !l.frame.includes('/edge-') && !isRim(l) && !isFleck(l) && !isSegment(l) && l.frame.includes('/');
const gold = riderPlan().aura.gold;

describe('the gold after a rise: how strong it is on a tick', () => {
  const low = look.auraLow / look.auraHigh;

  it('stands only while the item says risen and the safety has not ended', () => {
    expect(auraLight(item(risen), false, AT_MOST)).toBeGreaterThan(0);
    expect(auraLight(item({ stateSince: SINCE, until: SINCE + life }), false, AT_MOST)).toBe(0);
    expect(auraLight(item({ ...risen, state: 'down' }), false, AT_MOST)).toBe(0);
    expect(auraLight(item(risen), false, SINCE + life)).toBe(0);
    expect(poseAt(item({ ...risen, flags: FLAG.down }), AT_MOST).aura).toBe(0);
    expect(poseAt(item(risen), AT_MOST).aura).toBeGreaterThan(0);
  });

  it('breathes from its most to the share of its least and back once a breath, at its most on the tick of the rise', () => {
    expect(look.auraLow).toBeLessThan(look.auraHigh);
    expect(auraLight(item(risen), false, SINCE)).toBeCloseTo(1, 12);
    expect(auraLight(item(risen), false, SINCE + breath * HALF)).toBeCloseTo(low, 12);
    expect(auraLight(item(risen), false, SINCE + breath)).toBeCloseTo(1, 12);
    for (let t = 0; t < life - out; t++) {
      const v = auraLight(item(risen), false, SINCE + t);
      expect(v).toBeGreaterThanOrEqual(low - 1e-12);
      expect(v).toBeLessThanOrEqual(1 + 1e-12);
    }
  });

  it('goes out over the last part of the safety in a straight fall, not on one tick', () => {
    expect(out).toBeGreaterThan(1);
    const still = (now: number): number => auraLight(item(risen), true, now);
    const whole = still(SINCE + life - out);
    expect(still(SINCE + life - out * HALF)).toBeCloseTo(whole * HALF, 12);
    for (let t = 1; t < out; t++) expect(still(SINCE + life - t)).toBeCloseTo(whole * t / out, 12);
    expect(still(SINCE + life - out - 1)).toBe(whole);
  });

  it('holds one strength, the middle of the breath, where it is told to stand still or the scene gives no tick of the rise', () => {
    const mid = (1 + low) * HALF;
    const seen = new Set<number>();
    for (let t = 0; t < life - out; t++) seen.add(auraLight(item(risen), true, SINCE + t));
    expect([...seen]).toEqual([mid]);
    expect(auraLight(item({ ...risen, stateSince: undefined }), false, AT_MOST)).toBe(mid);
  });
});

describe('the gold after a rise, part (a): a light on his body that falls inward', () => {
  const lit = paint(risen, AT_MOST);
  const plain = paint({}, AT_MOST);
  const share = auraLight(item(risen), false, AT_MOST);

  it('lays each layer\'s rim frame twice where that layer lies, over the layer and its edge and under the next layer: the gold as paint at the glaze\'s share, then the gold added as light', () => {
    const rims = lit.filter(isRim);
    const layers = lit.slice(1).filter(isLayer);
    expect(layers.length).toBeGreaterThan(0);
    expect(rims.map((l) => l.frame.replace('rim-', ''))).toEqual(layers.flatMap((l) => [l.frame, l.frame]));
    rims.forEach((l, n) => {
      const i = lit.indexOf(l);
      const own = lit.find((o) => o.frame === l.frame.replace('rim-', ''))!;
      expect([l.x, l.y, l.sx, l.sy, l.rot]).toEqual([own.x, own.y, own.sx, own.sy, own.rot]);
      expect(l.tint).toBe(gold);
      if (n % 2 === 0) { expect(l.add).toBe(false); expect(l.alpha).toBeCloseTo(look.auraGlaze, 12); }
      else { expect(l.add).toBe(true); expect(l.alpha).toBeCloseTo(look.auraHigh * share, 12); }
      const before = lit.slice(0, i).filter(isLayer);
      expect(before[before.length - 1]).toBe(own);
      const edge = lit.findIndex((o) => o.frame === l.frame.replace('rim-', 'edge-'));
      if (edge >= 0) expect(edge).toBeLessThan(i);
    });
  });

  it('leaves his own paint whole: his shadow, his layers and his outline pair are laid as with no aura, undyed, and nothing is laid round him', () => {
    expect(lit.filter((l) => !isRim(l) && !isFleck(l))).toEqual(plain);
    expect(lit.filter((l) => l.frame.includes('/flash-'))).toEqual([]);
  });

  it('lays no rim frame with no rise, and none from the tick the safety ends', () => {
    expect(plain.filter(isRim)).toEqual([]);
    expect(paint(risen, SINCE + life)).toEqual(paint({}, SINCE + life));
  });

  it('breathes with Flashing on and holds one strength with Flashing reduced or off', () => {
    const strengths = (flashing: string | undefined): number[] => {
      const seen = new Set<number>();
      for (let t = 0; t < life - out; t++) seen.add(paint(risen, SINCE + t, flashing === undefined ? {} : { flashing }).filter(isRim)[1]!.alpha);
      return [...seen];
    };
    expect(strengths(undefined).length).toBeGreaterThan(2);
    expect(strengths('on').length).toBeGreaterThan(2);
    const mid = look.auraHigh * (1 + look.auraLow / look.auraHigh) * HALF;
    expect(strengths('reduced')).toEqual([mid]);
    expect(strengths('off')).toEqual([mid]);
  });

  it('holds one strength under Reduce Motion', () => {
    const seen = new Set<number>();
    for (let t = 0; t < life - out; t++) seen.add(paint({ ...risen, flags: FLAG.reduceMotion }, SINCE + t).filter(isRim)[1]!.alpha);
    expect(seen.size).toBe(1);
  });

  it('keeps the gold as paint whole through the breath, so the lit edge stays gold at the breath\'s least: the added light alone breathes, and both go out together', () => {
    const least = paint(risen, SINCE + breath * HALF).filter(isRim);
    expect(least[0]!.alpha).toBeCloseTo(look.auraGlaze, 12);
    expect(least[1]!.alpha).toBeCloseTo(look.auraLow, 12);
    const going = paint(risen, SINCE + life - out * HALF, { flashing: 'off' }).filter(isRim);
    expect(going[0]!.alpha).toBeCloseTo(look.auraGlaze * HALF, 12);
    expect(going[1]!.alpha).toBeCloseTo(look.auraHigh * (1 + look.auraLow / look.auraHigh) * HALF * HALF, 12);
  });
});

describe('the gold after a rise, part (b): the broken ring on the ground', () => {
  const ring = (over: Partial<WorldItem> = {}, now = AT_MOST, sinkOver: Partial<WorldSink> = {}, plan: RiderPlan = planned): Laid[] => paint({ ...risen, form: SAFETY_RING, ...over }, now, sinkOver, {}, plan);
  const all = ring();
  // each slot lays the piece twice: once dark and wider, then the gold segment over it
  const under = all.filter((_, n) => n % 2 === 0);
  const laid = all.filter((_, n) => n % 2 === 1);
  const r = ACROSS * HALF;

  it('is laid for the scene\'s item of the form `safetyRing` and is all that item lays: no shadow, no layer, no fleck', () => {
    expect(laid.length).toBe(look.ringSlots);
    expect(under.length).toBe(look.ringSlots);
    expect(all.every(isSegment)).toBe(true);
  });

  it('holds on a pale floor: under each segment the same piece lies in the rig\'s dark edge colour, at the same place and turn, wider all round by the same measure, as paint', () => {
    expect(look.ringEdge).toBeGreaterThan(0);
    expect(look.ringEdgeAlpha).toBeGreaterThan(0);
    under.forEach((u, i) => {
      const l = laid[i]!;
      expect([u.x, u.y, u.rot, u.add]).toEqual([l.x, l.y, l.rot, false]);
      expect(u.tint).toBe(riderPlan().hurt.dark);
      expect(u.alpha).toBeCloseTo(look.ringEdgeAlpha, 12);
      expect(u.sy - l.sy).toBeCloseTo(l.sy * look.ringEdge, 9);
      expect(u.sx - l.sx).toBeCloseTo(u.sy - l.sy, 9);
    });
  });

  it('is not laid in his own item: the game\'s rider lays no segment', () => {
    expect(paint(risen, AT_MOST).filter(isSegment)).toEqual([]);
  });

  it('stands as wide across as the plan says, round his ground point, each segment in line with a dash of the rise and turned along the ring', () => {
    laid.forEach((l, i) => {
      const a = (i / look.ringSlots) * TURN;
      expect(l.x).toBeCloseTo(3 + Math.cos(a) * r, 9);
      expect(l.y).toBeCloseTo(4 + Math.sin(a) * r, 9);
      // the effects' dash of slot i is turned (i / slots - a quarter) of a turn (src/world/effects/rings.ts, `dashes`)
      expect(l.rot).toBeCloseTo((i / look.ringSlots - 0.25) * TURN, 9);
    });
  });

  it('is separated segments and never a closed loop: each is as long as its share of its slot, and shorter than the way to the next', () => {
    expect(look.ringCover).toBeLessThan(1);
    expect(look.ringSlots).toBeGreaterThan(2);
    const slot = (r * TURN) / look.ringSlots;
    for (const l of laid) {
      expect(l.sx).toBeCloseTo(slot * look.ringCover, 9);
      expect(l.sx).toBeLessThan(2 * r * Math.sin(Math.PI / look.ringSlots));
      // as thin as the look says, of the piece's own thickness at that length (the tests' frame is twice as tall as wide)
      expect(l.sy / l.sx).toBeCloseTo(2 * look.ringThin, 9);
    }
  });

  it('is paint and no light, and does not breathe: no segment is added, each in the gold at the ring\'s share on the breath\'s most and least alike', () => {
    const tint = dyeToward(gold, look.ringGold);
    for (const l of laid) expect([l.add, l.tint, l.alpha]).toEqual([false, tint, look.ringAlpha]);
    expect(ring({}, SINCE + breath * HALF)).toEqual(all);
  });

  it('does not grow or travel: the same places on every tick of the safety, and it moves with him', () => {
    const places = (ls: Laid[]): number[][] => ls.map((l) => [l.x, l.y, l.sx, l.sy, l.rot]);
    for (let t = 0; t < life; t += 7) expect(places(ring({}, SINCE + t))).toEqual(places(all));
    const moved = ring({ x: 3 + 2, y: 4 - 1 });
    moved.forEach((l, i) => { expect(l.x).toBeCloseTo(all[i]!.x + 2, 9); expect(l.y).toBeCloseTo(all[i]!.y - 1, 9); });
  });

  it('goes out with the light, and is gone on the tick the safety ends and wherever the item does not say risen', () => {
    const half = ring({ flags: FLAG.reduceMotion }, SINCE + life - out * HALF);
    const whole = ring({ flags: FLAG.reduceMotion }, SINCE + life - out);
    expect(half[0]!.alpha).toBeCloseTo(whole[0]!.alpha * HALF, 12);
    expect(half[1]!.alpha).toBeCloseTo(whole[1]!.alpha * HALF, 12);
    expect(ring({}, SINCE + life)).toEqual([]);
    expect(ring({ state: undefined })).toEqual([]);
  });

  it('holds one strength with Flashing reduced or off and under Reduce Motion', () => {
    for (const how of [{ sink: { flashing: 'reduced' }, flags: 0 }, { sink: { flashing: 'off' }, flags: 0 }, { sink: {}, flags: FLAG.reduceMotion }]) {
      const seen = new Set<number>();
      for (let t = 0; t < life - out; t++) seen.add(ring({ flags: how.flags }, SINCE + t, how.sink)[1]!.alpha);
      expect(seen.size).toBe(1);
    }
  });

  it('is not laid where the plan gives the aura no width', () => {
    expect(ring({}, AT_MOST, {}, { ...planned, aura: { ...planned.aura, acrossL: undefined } })).toEqual([]);
  });

  it('is laid in his own item by a proof page\'s hand alone, under his shadow', () => {
    const page = paint(risen, AT_MOST, {}, { ring: true });
    expect(page.slice(0, all.length).every(isSegment)).toBe(true);
    expect(page.filter(isSegment).length).toBe(all.length);
  });
});

describe('the gold after a rise, part (c): the rising flecks', () => {
  const lifeOf = look.fleckLifeS * hz;
  const riseL = 1.25, halfL = 0.5;   // the tests' own lengths of a picture, no number of the game
  const at = (now: number) => flecksAt(SINCE, now, ACROSS * HALF, halfL, riseL);

  it('are told by the tick alone: the same tick gives the same flecks, the next tick moves them', () => {
    const now = SINCE + lifeOf * 2;
    expect(at(now)).toEqual(at(now));
    expect(at(now).length).toBeGreaterThan(0);
    expect(at(now + 1)).not.toEqual(at(now));
  });

  it('are sparse: never more than the look\'s count, and none on the tick of the rise', () => {
    for (let t = 0; t < life; t++) expect(at(SINCE + t).length).toBeLessThanOrEqual(look.fleckCount);
    expect(at(SINCE)).toEqual([]);
  });

  it('are born after the rise: no fleck is older than the safety', () => {
    for (let t = 0; t < life; t++) for (const f of at(SINCE + t)) expect(f.age * lifeOf).toBeLessThanOrEqual(t + 1e-9);
  });

  it('rise from the ring\'s segments and from him: every fleck stands on the ring\'s line inside a segment or within his length, on the ground line through his place', () => {
    const r = ACROSS * HALF;
    let ofRing = 0, ofHim = 0;
    for (let t = 0; t < life; t += 3) {
      for (const f of at(SINCE + t)) {
        const far = Math.hypot(f.x, f.y);
        if (Math.abs(far - r) < 1e-9) {
          ofRing++;
          const turn = ((Math.atan2(f.y, f.x) / TURN) % 1 + 1) % 1 * look.ringSlots;
          const off = Math.abs(turn - Math.round(turn));
          expect(off).toBeLessThanOrEqual(look.ringCover * HALF + 1e-9);
        } else {
          ofHim++;
          expect(f.y).toBe(0);
          expect(Math.abs(f.x)).toBeLessThanOrEqual(halfL);
        }
      }
    }
    expect(ofRing).toBeGreaterThan(0);
    expect(ofHim).toBeGreaterThan(0);
  });

  it('rise to about a rider\'s height and no higher, and never sink', () => {
    let top = 0;
    for (let t = 0; t < life; t++) {
      for (const f of at(SINCE + t)) {
        expect(f.lift).toBeGreaterThanOrEqual(0);
        expect(f.lift).toBeLessThanOrEqual(riseL + 1e-9);
        top = Math.max(top, f.lift);
      }
    }
    expect(top).toBeGreaterThan(riseL * look.fleckLeast);
    // one fleck through its life: every tick higher than the tick before
    const now = SINCE + lifeOf * 2;
    const a = at(now), b = at(now + 1);
    const same = a.filter((f) => b.some((g) => g.x === f.x && g.y === f.y && g.age > f.age));
    expect(same.length).toBeGreaterThan(0);
    for (const f of same) expect(b.find((g) => g.x === f.x && g.y === f.y)!.lift).toBeGreaterThan(f.lift);
  });

  it('rise from him alone where the plan gives the aura no width', () => {
    for (const f of flecksAt(SINCE, SINCE + lifeOf * 2, undefined, halfL, riseL)) expect(f.y).toBe(0);
  });

  // changed with the lead's ruling of Dec 4, 2026, 7:17 AM MT (the flecks born at his upper contour lie under his
  // layers; those from the ground are thin): the clause was `over all his layers`, every fleck one width
  it('are laid in his own item, none between his layers: under all of them or over all of them and their light, as paint and once more as light, each where the tick puts it', () => {
    const now = AT_MOST;
    const laid = paint(risen, now);
    const flecks = laid.filter(isFleck);
    expect(flecks.length).toBeGreaterThan(0);
    // his layers: not the shadow under him, which the flecks under his layers lie over
    const first = laid.findIndex((l) => isLayer(l) && !l.frame.endsWith('/shadow')), last = Math.max(laid.map(isLayer).lastIndexOf(true), laid.map(isRim).lastIndexOf(true));
    const over = flecks.filter((l) => laid.indexOf(l) > last);
    expect(over.length).toBeGreaterThan(0);
    for (const l of flecks) expect(laid.indexOf(l) < first || laid.indexOf(l) > last).toBe(true);
    expect(flecks.filter((l) => l.add).length).toBe(flecks.length * HALF);
    const tint = dyeToward(gold, look.fleckGold);
    for (const l of flecks) {
      expect(l.tint).toBe(tint);
      const tall = l.sy / l.sx / 2;
      expect(Math.abs(tall - look.fleckTall) < 1e-9 || Math.abs(tall - look.fleckTall / look.fleckThin) < 1e-9).toBe(true);
    }
  });

  it('go out with the light and are gone when the safety ends', () => {
    const strongest = (now: number): number => Math.max(0, ...paint(risen, now).filter(isFleck).map((l) => l.alpha));
    expect(strongest(SINCE + life - 1)).toBeLessThan(strongest(SINCE + life - out - 1) * (2 / out));
    expect(paint(risen, SINCE + life).filter(isFleck)).toEqual([]);
  });

  it('fly with Flashing reduced or off, and do not fly under Reduce Motion', () => {
    const now = AT_MOST;
    expect(paint(risen, now, { flashing: 'reduced' }).filter(isFleck).length).toBeGreaterThan(0);
    expect(paint(risen, now, { flashing: 'off' }).filter(isFleck).length).toBeGreaterThan(0);
    for (let t = 0; t < life; t++) expect(paint({ ...risen, flags: FLAG.reduceMotion }, SINCE + t).filter(isFleck)).toEqual([]);
  });
});

describe('the gold after a rise: what the pack is asked to hold', () => {
  const part = (name: string): { frames: { name: string; file: string; from: string; anchor: [number, number] }[] } => JSON.parse(readFileSync(`assets-src/${name}/part.json`, 'utf8'));
  const mount = part('mount-destrier'), knight = part('rider');

  it('names a rim frame for every key of the rider and of the mount, from the key\'s own original', () => {
    for (const p of [mount, knight]) {
      const keys = p.frames.filter((f) => f.file.startsWith('keys/'));
      expect(keys.length).toBeGreaterThan(0);
      for (const k of keys) {
        const rim = p.frames.find((f) => f.name === `rim-${k.name}`);
        expect(rim, k.name).toBeDefined();
        expect(rim!.from).toBe(k.from);
      }
    }
  });

  it('names the ring\'s segment and the fleck in the mount\'s part, cut from a byte copy of the effects\' untouched sheet', () => {
    const names = mount.frames.map((f) => `mount-destrier/${f.name}`);
    expect(names).toContain(SEGMENT_FRAME);
    expect(names).toContain(FLECK_FRAME);
    const theirs = JSON.parse(readFileSync('assets-src/fx-rings/pieces/index.json', 'utf8')) as { sheet: string };
    const from = mount.frames.find((f) => `mount-destrier/${f.name}` === SEGMENT_FRAME)!.from;
    expect(readFileSync(`assets-src/mount-destrier/${from}`).equals(readFileSync(`assets-src/fx-rings/${theirs.sheet}`))).toBe(true);
  });

  // MEASURED on the sheet's own still, Dec 4, 2026, 4:26 AM MT: the effects' dash is a bow, and anchored at the
  // middle of its box its stroke lay outside the ring's line, the ring 243 px across where 3 L are 240 px.
  it('is anchored on its own stroke: in the column of its middle the segment\'s paint lies half before and half behind its anchor, so the ring is as wide on the picture as the plan says', () => {
    const seg = mount.frames.find((f) => `mount-destrier/${f.name}` === SEGMENT_FRAME)!;
    const img = decodePng(readFileSync(`assets-src/mount-destrier/${seg.file}`)) as { width: number; height: number; data: Uint8Array };
    const col = Math.floor(seg.anchor[0]);
    let sum = 0, weight = 0;
    for (let y = 0; y < img.height; y++) {
      const a = img.data[(y * img.width + col) * 4 + 3];
      sum += a * (y + HALF);
      weight += a;
    }
    expect(weight).toBeGreaterThan(0);
    expect(Math.abs(sum / weight - seg.anchor[1])).toBeLessThanOrEqual(HALF);
    expect(Math.abs(img.width * HALF - seg.anchor[0])).toBeLessThanOrEqual(HALF);
  });
});

// THE EVEN BAND GOES FROM HIS BODY (work/manager/BUILD-48.md, in the lead's mail of Dec 4, 2026, 6:12 AM MT: `His
// body may keep gold only as a light with a side ... from above and behind him ... Gold on what faces up ... None
// on what faces down: the belly, the legs, the underside of the tail`; THE TEST: `at 300 percent there is no band
// of even width`). THE MEASURE, named, on the frames the pack is asked to hold (each rim frame against its key):
//   a place of the CONTOUR is a pixel of the key at half alpha or more beside one under it (or the picture's end);
//   it CARRIES LIGHT where the rim frame's alpha there is over `look.auraSeen` of full;
//   it FACES DOWN where nothing of the key lies below it within `look.auraShadeL`, and FACES UP likewise above.
// A band round him carries light on the whole contour; so no key may carry it on more than `look.auraRoundMost`.
describe('the gold after a rise: no band round his contour', () => {
  type Pic = { width: number; height: number; data: Uint8Array };
  type Part = { size: { px: number; L: number }; frames: { name: string; file: string; anchor: [number, number] }[] };
  const FULL = 255;
  const read = (part: string, file: string): Pic => decodePng(readFileSync(`assets-src/${part}/${file}`)) as Pic;
  const alpha = (p: Pic, x: number, y: number): number => (x < 0 || y < 0 || x >= p.width || y >= p.height ? 0 : p.data[(y * p.width + x) * 4 + 3]!);
  interface Count { name: string; contour: number; lit: number; down: number; downLit: number; up: number; upLit: number; legsLit: number; horse: boolean }
  let counted: Count[] | undefined;
  const counts = (): Count[] => {
    if (counted) return counted;
    counted = [];
    for (const name of ['rider', 'mount-destrier']) {
      const part = JSON.parse(readFileSync(`assets-src/${name}/part.json`, 'utf8')) as Part;
      const px = part.size.px / part.size.L;
      const reach = Math.max(1, Math.round(look.auraShadeL * px));
      for (const f of part.frames.filter((o) => o.name.startsWith('rim-'))) {
        const rim = read(name, f.file), key = read(name, f.file.replace('rim/', 'keys/'));
        expect([rim.width, rim.height], f.name).toEqual([key.width, key.height]);
        const inside = (x: number, y: number): boolean => alpha(key, x, y) >= FULL * HALF;
        const horse = f.name.startsWith('rim-horse-');
        const legsFrom = f.anchor[1] - look.auraLegsFromL * px;
        const c: Count = { name: `${name}/${f.name}`, contour: 0, lit: 0, down: 0, downLit: 0, up: 0, upLit: 0, legsLit: 0, horse };
        for (let y = 0; y < key.height; y++) {
          for (let x = 0; x < key.width; x++) {
            const carries = alpha(rim, x, y) > look.auraSeen * FULL;
            if (horse && carries && y > legsFrom) c.legsLit++;
            if (!inside(x, y) || (inside(x - 1, y) && inside(x + 1, y) && inside(x, y - 1) && inside(x, y + 1))) continue;
            c.contour++;
            if (carries) c.lit++;
            let below = false, above = false;
            for (let d = 1; d <= reach && !(below && above); d++) { below ||= inside(x, y + d); above ||= inside(x, y - d); }
            if (!below) { c.down++; if (carries) c.downLit++; }
            if (!above) { c.up++; if (carries) c.upLit++; }
          }
        }
        counted.push(c);
      }
    }
    return counted;
  };

  it('carries light on no more than `look.auraRoundMost` of any key\'s contour', () => {
    expect(counts().length).toBeGreaterThan(0);
    for (const c of counts()) expect(c.lit / c.contour, c.name).toBeLessThanOrEqual(look.auraRoundMost);
  });

  it('carries light on at most `look.auraDownMost` of what faces down', () => {
    for (const c of counts()) {
      expect(c.down, c.name).toBeGreaterThan(0);
      expect(c.downLit / c.down, c.name).toBeLessThanOrEqual(look.auraDownMost);
    }
  });

  it('carries none on the horse\'s legs: on a key of the horse\'s body no light lower than `look.auraLegsFromL` over its ground point', () => {
    const horses = counts().filter((c) => c.horse);
    expect(horses.length).toBeGreaterThan(0);
    for (const c of horses) expect(c.legsLit, c.name).toBe(0);
  });

  // A LIGHT LIGHTENS WHAT IT FALLS ON AND DOES NOT REPAINT IT (the lead's eye at the sheet, Dec 4, 2026, 6:26 AM MT:
  // `the cape's upper fold reads at 300 percent as a flat yellow patch where the approved picture has red ... hold
  // the cape and the plume to their own colour, lit`). THE MEASURE: a place of a key is COLOURED where the spread of
  // its channels is `look.auraOwnWhole` of its greatest or more; laid in the plan's gold, the rim frame there is
  // at most the paint's own colour made lighter by `look.auraOwnLift` with `look.auraOwnGold` of the gold left in it.
  it('holds coloured paint to its own colour, lit: on a coloured place the frame laid in the gold is no yellower than that paint made lighter with the named share of gold', () => {
    const gold = riderPlan().aura.gold;
    const BYTE = 8, CHANNELS = [2, 1, 0].map((n) => (gold >> (n * BYTE)) & FULL);
    let coloured = 0;
    for (const name of ['rider', 'mount-destrier']) {
      const part = JSON.parse(readFileSync(`assets-src/${name}/part.json`, 'utf8')) as Part;
      for (const f of part.frames.filter((o) => o.name.startsWith('rim-'))) {
        const rim = read(name, f.file), key = read(name, f.file.replace('rim/', 'keys/'));
        for (let i = 0; i < rim.data.length; i += CHANNELS.length + 1) {
          if (rim.data[i + CHANNELS.length]! <= look.auraSeen * FULL) continue;
          const own = CHANNELS.map((_, c) => key.data[i + c]!);
          const most = Math.max(...own);
          if (most === 0 || (most - Math.min(...own)) / most < look.auraOwnWhole) continue;
          coloured++;
          CHANNELS.forEach((g, c) => {
            const laid = (rim.data[i + c]! * g) / FULL;
            const lit = Math.min(own[c]! * look.auraOwnLift, g);
            if (laid > look.auraOwnGold * g + (1 - look.auraOwnGold) * lit + 1) expect.fail(`${name}/${f.name} at ${i}: channel ${c} laid ${laid}, own ${own[c]}`);
          });
        }
      }
    }
    expect(coloured).toBeGreaterThan(0);
  }, LIMIT_MS);

  // THE MEASURE (the same eye: `the mane and tail lit no deeper than a third`): the way inward of a place is its
  // distance to the nearest place outside the key; no place of a key of the mane or the tail carries light deeper
  // than `look.auraHairDeep` of twice that key's greatest way inward (how thick it is at its thickest), and a pixel.
  it('lights the mane and the tail no deeper than `look.auraHairDeep` of how thick they are', () => {
    const part = JSON.parse(readFileSync('assets-src/mount-destrier/part.json', 'utf8')) as Part;
    const hair = part.frames.filter((o) => o.name.startsWith('rim-mane-') || o.name.startsWith('rim-tail-'));
    expect(hair.length).toBeGreaterThan(0);
    for (const f of hair) {
      const rim = read('mount-destrier', f.file), key = read('mount-destrier', f.file.replace('rim/', 'keys/'));
      const inside = (x: number, y: number): boolean => alpha(key, x, y) >= FULL * HALF;
      // the way inward, by rings: the least distance to a place outside, looked for no farther than the picture
      const inward = (x: number, y: number, most: number): number => {
        let least = most;
        for (let dy = -Math.ceil(most); dy <= Math.ceil(most); dy++) {
          for (let dx = -Math.ceil(most); dx <= Math.ceil(most); dx++) {
            if (!inside(x + dx, y + dy)) least = Math.min(least, Math.hypot(dx, dy));
          }
        }
        return least;
      };
      const far = Math.max(key.width, key.height);
      let thick = 0, deepest = 0;
      for (let y = 0; y < key.height; y++) {
        for (let x = 0; x < key.width; x++) {
          if (!inside(x, y)) continue;
          // no place is deeper than the thickest found so far unless every place within that is inside
          const d = inward(x, y, thick + 2) > thick ? inward(x, y, far) : 0;
          thick = Math.max(thick, d);
        }
      }
      for (let y = 0; y < key.height; y++) {
        for (let x = 0; x < key.width; x++) {
          if (inside(x, y) && alpha(rim, x, y) > look.auraSeen * FULL) deepest = Math.max(deepest, inward(x, y, thick + 1));
        }
      }
      expect(thick, f.name).toBeGreaterThan(0);
      expect(deepest, f.name).toBeLessThanOrEqual(look.auraHairDeep * 2 * thick + 1);
    }
  }, LIMIT_MS);

  // NOT red first, said plainly: the band lit what faces up too; this holds the light that is left
  it('carries light on at least `look.auraUpLeast` of what faces up', () => {
    for (const c of counts()) {
      expect(c.up, c.name).toBeGreaterThan(0);
      expect(c.upLit / c.up, c.name).toBeGreaterThanOrEqual(look.auraUpLeast);
    }
  });
});

// THE FLECKS OVER HIM (the lead's ruling of Dec 4, 2026, 7:17 AM MT, on RIDER 22's sheet: `FEWER over him. At 100
// percent the flecks that rise from him stand as three or four thick flames across the cape and the horses chest
// ... he reads as a rider on fire, and the capes sun is hidden ... red first on a measure you name (the share of
// his own body that flecks hide at the worst tick of a rise, and none over the capes sun): the flecks born of him
// rise from his upper contour (helm, shoulders, croup) and from the ground at the hooves, thin over his body; the
// ring and the flecks round him stay as built`). THE MEASURE, on the pack's own frames laid as the painter lays
// them, at RES pixels the L: his body is where a layer of his covers by half or more; a fleck hides a place where
// the flecks laid over his layers cover it by more than `look.auraSeen`; the cape's sun is the largest piece of
// gold paint on the cape's key, where no layer over the cape covers it.
describe('the gold after a rise: the flecks leave his body to be read', () => {
  type Pic = { width: number; height: number; data: Uint8Array };
  type Part = { size: { px: number; L: number }; frames: { name: string; file: string; anchor: [number, number] }[] };
  type Held = { pic: Pic; wL: number; hL: number; ax: number; ay: number };
  type Put = Laid & { ax: number; ay: number };
  const FULL = 255;
  const RES = 96;                      // the measure's raster, pixels the L (the game's windows stand him at 80 to 99)
  const BOX_L = 2.5;                   // the raster reaches this far from his ground point each way but down, and half of it down
  const held = new Map<string, Held>();
  const book = (name: string): Held | null => {
    if (held.size === 0) {
      for (const folder of ['rider', 'mount-destrier']) {
        const part = JSON.parse(readFileSync(`assets-src/${folder}/part.json`, 'utf8')) as Part;
        const px = part.size.px / part.size.L;
        for (const f of part.frames) {
          const pic = decodePng(readFileSync(`assets-src/${folder}/${f.file}`)) as Pic;
          held.set(`${folder}/${f.name}`, { pic, wL: pic.width / px, hL: pic.height / px, ax: f.anchor[0] / pic.width, ay: f.anchor[1] / pic.height });
        }
      }
    }
    return held.get(name) ?? null;
  };
  const real = { ...riderPlan(), aura: { ...riderPlan().aura, acrossL: ACROSS } };
  const put = (over: Partial<WorldItem>, now: number): Put[] => {
    const laid: Put[] = [];
    const sink: WorldSink = { now, add: () => { throw new Error('the painted rider lays no stand-in shape'); }, picture: (frame, x, y, sx, sy, rot, tint, alpha, ax, ay, add) => { laid.push({ frame, x, y, sx, sy, rot, tint, alpha, ax: ax ?? HALF, ay: ay ?? HALF, add: add === true }); } };
    riderPainter(book, CAPE, true, FLASH_LINE, { plan: real })(item(over), sink);
    return laid;
  };
  /** The pixel of a laid picture that stands at a place of the world, as an index into its picture; -1 outside it. */
  const pixelAt = (l: Put, wx: number, wy: number): number => {
    const h = book(l.frame)!;
    const dx = wx - l.x, dy = wy - l.y, c = Math.cos(-l.rot), s = Math.sin(-l.rot);
    const u = (dx * c - dy * s) / l.sx + l.ax, v = (dx * s + dy * c) / l.sy + l.ay;
    if (u < 0 || v < 0 || u >= 1 || v >= 1) return -1;
    return (Math.floor(v * h.pic.height) * h.pic.width + Math.floor(u * h.pic.width)) * 4;
  };
  const alphaAt = (l: Put, wx: number, wy: number): number => { const i = pixelAt(l, wx, wy); return i < 0 ? 0 : book(l.frame)!.pic.data[i + 3]! / FULL; };
  const suns = new Map<string, Uint8Array>();
  /** The cape's sun on a key: the largest piece of gold paint (red at half or more, green at half of red or more, blue under half of green), pieces joined by side or corner. */
  const sunOf = (frame: string): Uint8Array => {
    const done = suns.get(frame);
    if (done) return done;
    const { pic } = book(frame)!;
    const n = pic.width * pic.height;
    const gold = new Uint8Array(n), piece = new Int32Array(n), sizes: number[] = [0];
    for (let i = 0; i < n; i++) { const r = pic.data[i * 4]!, g = pic.data[i * 4 + 1]!, b = pic.data[i * 4 + 2]!, a = pic.data[i * 4 + 3]!; gold[i] = a >= FULL * HALF && r >= FULL * HALF && g * 2 >= r && b * 2 < g ? 1 : 0; }
    for (let i = 0; i < n; i++) {
      if (!gold[i] || piece[i]) continue;
      const id = sizes.length, stack = [i];
      piece[i] = id; sizes.push(0);
      while (stack.length) {
        const j = stack.pop()!, x = j % pic.width, y = (j - x) / pic.width;
        sizes[id]!++;
        for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
          const xx = x + dx, yy = y + dy, k = yy * pic.width + xx;
          if (xx >= 0 && yy >= 0 && xx < pic.width && yy < pic.height && gold[k] && !piece[k]) { piece[k] = id; stack.push(k); }
        }
      }
    }
    const big = sizes.indexOf(Math.max(...sizes));
    const sun = new Uint8Array(n);
    for (let i = 0; i < n; i++) sun[i] = piece[i] === big ? 1 : 0;
    suns.set(frame, sun);
    return sun;
  };
  interface Read { body: number; hidden: number; sun: number; sunHidden: number; under: number; over: number }
  /** One tick of a rise, read on the raster. */
  const read = (over: Partial<WorldItem>, now: number): Read => {
    const it = item(over), laid = put(over, now);
    const layers = laid.filter(isLayer), last = laid.map(isLayer).lastIndexOf(true), first = laid.findIndex(isLayer);
    const flecks = laid.filter((l, i) => isFleck(l) && i > last);
    const cape = layers.find((l) => l.frame.startsWith('rider/cape-'));
    const capeAt = cape ? layers.indexOf(cape) : -1;
    const out: Read = { body: 0, hidden: 0, sun: 0, sunHidden: 0, under: laid.filter((l, i) => isFleck(l) && i < first).length, over: flecks.length };
    const w = Math.round(BOX_L * 2 * RES), h = Math.round(BOX_L * 1.5 * RES);
    for (let py = 0; py < h; py++) {
      for (let px = 0; px < w; px++) {
        const wx = it.x - BOX_L + (px + HALF) / RES, wy = it.y - BOX_L + (py + HALF) / RES;
        let top = -1;
        for (let i = layers.length - 1; i >= 0 && top < 0; i--) if (alphaAt(layers[i]!, wx, wy) >= HALF) top = i;
        if (top < 0) continue;
        out.body++;
        let clear = 1;
        for (const f of flecks) clear *= 1 - f.alpha * alphaAt(f, wx, wy);
        const hid = 1 - clear > look.auraSeen;
        if (hid) out.hidden++;
        if (top === capeAt && cape && sunOf(cape.frame)[pixelAt(cape, wx, wy) / 4]) { out.sun++; if (hid) out.sunHidden++; }
      }
    }
    return out;
  };
  const rides: [string, Partial<WorldItem>][] = [['at a halt', { speed: 0 }], ['in the gallop', { speed: real.rideSpeed }]];
  let reads: { name: string; t: number; r: Read }[] | undefined;
  const all = (): { name: string; t: number; r: Read }[] => {
    reads ??= rides.flatMap(([name, over]) => Array.from({ length: life }, (_, t) => ({ name, t, r: read({ ...risen, ...over }, SINCE + t) })));
    return reads;
  };

  it('hide no more than `look.fleckOverMost` of his body on any tick of a rise, at a halt and in the gallop', () => {
    const most = (look as unknown as { fleckOverMost: number }).fleckOverMost;
    let worst = { name: '', t: -1, share: 0 };
    for (const [ride] of rides) {
      let of = { name: ride, t: -1, share: 0 };
      for (const { name, t, r } of all()) {
        if (name !== ride) continue;
        expect(r.body, `${name}, tick ${t}`).toBeGreaterThan(0);
        if (r.hidden / r.body > of.share) of = { name, t, share: r.hidden / r.body };
      }
      console.log(`the flecks hide at the most ${(of.share * 100).toFixed(2)} percent of his body ${of.name}: tick ${of.t} of a rise`);
      if (of.share > worst.share) worst = of;
    }
    expect(most).toBeGreaterThan(0);
    expect(worst.share, `${worst.name}, tick ${worst.t}`).toBeLessThanOrEqual(most);
  }, LIMIT_MS);

  it('lie nowhere over the cape\'s sun, on any tick of a rise, at a halt and in the gallop', () => {
    let seen = 0;
    for (const { name, t, r } of all()) {
      seen += r.sun;
      expect(r.sunHidden, `${name}, tick ${t}: of the sun's ${r.sun} places`).toBe(0);
    }
    expect(seen).toBeGreaterThan(0);
  }, LIMIT_MS);

  it('rise from his upper contour: the flecks born at his helm, his shoulders and his croup are laid under all his layers, so that each is seen only where it stands out over him', () => {
    let under = 0;
    for (const { r } of all()) under += r.under;
    expect(under).toBeGreaterThan(0);
  }, LIMIT_MS);

  it('rise over him from the ground alone: every fleck laid over his layers stands on the ring or was born on the ground line through his place', () => {
    const marks = { crown: [[-0.4, 0.6], [0, 1.1], [0.4, 1.3]], halfL: 0.5 };   // the test's own marks, wider apart than twice the spread
    const r = ACROSS * HALF, riseL = 1.25;
    let ground = 0, crown = 0;
    for (let t = 1; t < life; t++) {
      for (const f of (flecksAt as unknown as (...a: unknown[]) => (ReturnType<typeof flecksAt>[number] & { under?: boolean; from?: number; thin?: number })[])(SINCE, SINCE + t, r, marks.halfL, riseL, look, marks.crown)) {
        if (Math.abs(Math.hypot(f.x, f.y) - r) < 1e-9) { expect(f.under).not.toBe(true); continue; }
        if (f.under) {
          crown++;
          // born at one of his marks, within the look's spread either side of it, and never under its mark
          const mark = marks.crown.find((m) => Math.abs(f.x - m[0]!) <= (look as unknown as { fleckSpreadL: number }).fleckSpreadL + 1e-9 && f.lift >= m[1]! - 1e-9);
          expect(mark, `tick ${t}: a fleck at ${f.x}, ${f.lift}`).toBeDefined();
          expect(f.lift).toBeLessThanOrEqual(mark![1]! + riseL * (look as unknown as { fleckCrownRise: number }).fleckCrownRise + 1e-9);
        } else {
          ground++;
          expect(f.y).toBe(0);
          expect(Math.abs(f.x)).toBeLessThanOrEqual(marks.halfL);
        }
      }
    }
    expect(crown).toBeGreaterThan(0);
    expect(ground).toBeGreaterThan(0);
  });

  it('are thin and low over his body: a fleck from the ground at the hooves is `look.fleckThin` of a fleck\'s width and rises no higher than `look.fleckHoofRise` of the height', () => {
    const thin = (look as unknown as { fleckThin: number }).fleckThin, low = (look as unknown as { fleckHoofRise: number }).fleckHoofRise;
    expect(thin).toBeGreaterThan(0); expect(thin).toBeLessThan(1);
    expect(low).toBeGreaterThan(0); expect(low).toBeLessThan(HALF);
    const r = ACROSS * HALF, riseL = 1.25;
    let n = 0;
    for (let t = 1; t < life; t++) {
      for (const f of (flecksAt as unknown as (...a: unknown[]) => (ReturnType<typeof flecksAt>[number] & { under?: boolean; thin?: number })[])(SINCE, SINCE + t, r, 0.5, riseL, look, [[0, 1]])) {
        if (Math.abs(Math.hypot(f.x, f.y) - r) < 1e-9 || f.under) continue;
        n++;
        expect(f.thin).toBe(thin);
        expect(f.lift).toBeLessThanOrEqual(riseL * low + 1e-9);
      }
    }
    expect(n).toBeGreaterThan(0);
  });

  // NOT red first, said plainly: the ring and its flecks stand as built (the lead's word); this holds them there
  it('leaves the ring\'s flecks as built: as many of the look\'s count as `look.fleckOfRing` says, whole in width, over his layers', () => {
    const r = ACROSS * HALF;
    for (let t = Math.ceil(look.fleckLifeS * hz); t < life; t += 7) {
      const ring = (flecksAt as unknown as (...a: unknown[]) => (ReturnType<typeof flecksAt>[number] & { under?: boolean; thin?: number })[])(SINCE, SINCE + t, r, 0.5, 1.25, look, [[0, 1]]).filter((f) => Math.abs(Math.hypot(f.x, f.y) - r) < 1e-9);
      expect(ring.length).toBe(Math.round(look.fleckCount * look.fleckOfRing));
      for (const f of ring) { expect(f.under ?? false).toBe(false); expect(f.thin ?? 1).toBe(1); }
    }
  });
});

// The names the painter's words say the data holds (the Phase 1 mapper's row O2424: the words said `no such name
// yet` after the data held both). Read, not typed: a tree whose data loses a name fails here, and the words with it.
describe('the plan of the gold reads the data', () => {
  it('the ring is as wide across as the data\'s revive_aura_across_L', () => {
    expect(riderPlan().aura.acrossL).toBe(settingNumber('revive_aura_across_L'));
  });

  it('the flecks rise as high as the data\'s rider_picture_reach_up_L', () => {
    expect(riderPlan().aura.riseL).toBe(settingNumber('rider_picture_reach_up_L'));
  });
});
