// THE STORM FALCONS' DIVE (game-plan/BALANCE-weapons.md l.751 to l.797, Weapon 14; l.137: "rise 0.30 s, flies to
// the target, strikes for 0.08 s, then returns"; game-plan/GAME-PLAN-catalogue.md l.28: "Spectral storm birds
// diving on prey.", picture WE5-1; l.191, the Storm Eagles; game-plan/SOUND.md l.316 to l.320, W042 to W046: "a
// falcon dives", "the strike", "lands with a lightning bolt ... round the target").
// THE LEAD'S ORDER of Dec 9, 2026, 3:57 AM MT: "the look BUILT as your line on your own head ..., a failing
// test first for each rule the look must hold"; the rules he names: BALANCE-weapons.md l.1208 to l.1211 (held
// down inside a danger mark and near a drawn missile), l.1212 (never the danger colour); "Each new look goes on
// the list of looks that wait on my look and rides in no round before it".
// What the painter lays for the rules' circles of the look `storm_falcons` (src/sim/weapons/storm_falcons.ts,
// `flock`): `dive<k>@<born>` (a tell while the bird rises, a shot in flight, then its strike at the foe),
// `tell<k>@<born>` (the tell at the foe) and, evolved, `bolt<k>@<born>` (the lightning's circle of one tick).
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { inflateSync } from 'node:zlib';
import { describe, expect, it, vi } from 'vitest';
import eagleCut from '../../../assets-src/fx-eagle/pieces/index.json';
import eaglePart from '../../../assets-src/fx-eagle/part.json';
import boltCut from '../../../assets-src/fx-eaglebolt/pieces/index.json';
import boltPart from '../../../assets-src/fx-eaglebolt/part.json';
import cut from '../../../assets-src/fx-falcon/pieces/index.json';
import falconPart from '../../../assets-src/fx-falcon/part.json';
import { ROOT, buildPart, readPart, sharpest } from '../../../pipeline/art/pack.mjs';
import type { WorldItem, WorldPainter, WorldSink } from '../../../src/contracts/world';
import { settingNumber, weapons } from '../../../src/data/index';
import { edgeAndShadow } from '../../../src/world/bodies/plan';
import {
  EAGLE_BOLT, EAGLE_BOLT_PART, EAGLE_BOLT_SETTING, EAGLE_CUT, EAGLE_FRAME, EAGLE_PART, EAGLE_RIM, EAGLE_STRIKE, FALCONS, FALCON_BOLT, FALCON_CUT, FALCON_FRAME,
  FALCON_HELD_FORM, FALCON_LOOK, FALCON_PART, FALCON_PART_SETTING, FALCON_RIM, FALCON_STRIKE,
} from '../../../src/world/effects/falcons';
import { WAITS_ON_A_LOOK, installEffects, weaponLines } from '../../../src/world/effects/index';
import type { FrameBook } from '../../../src/world/effects/steel';
import { planShadow } from '../../../src/world/effects/stones';
import { DIM_IN_MARK, THE_WILD_HUNT } from '../../../src/world/effects/weapons';
import { expectPaintStays, lightOver } from './flare-pairs';
import { dangerPalette } from '../../../src/world/marks/numbers';
import { solidCircle } from '../../../src/sim/contract/index';
import { checkRows, rowSetting, run, still, weaponFixture } from '../../sim/weapons/helper';

// The time limit of this file's tests is a named number of its own (the lead's rule of Dec 4, 2026, 1:22 AM MT: none stands on vitest's own).
const OWN_LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: OWN_LIMIT_MS });

type Pic = { frame: string; x: number; y: number; sx: number; sy: number; rot: number; tint: number; alpha: number; ax: number | undefined; ay: number | undefined; add: boolean };
type Part = { shape: string; x: number; y: number; sx: number; sy: number; rot: number; colour: number; alpha: number };
type Laid = { pics: Pic[]; parts: Part[]; order: string[] };
function sink(now: number, over: Partial<WorldSink> = {}): { laid: Laid; sink: WorldSink } {
  const laid: Laid = { pics: [], parts: [], order: [] };
  return {
    laid,
    sink: {
      now,
      add: (shape, x, y, sx, sy, rot, colour, alpha) => { laid.parts.push({ shape, x, y, sx, sy, rot, colour, alpha }); laid.order.push(shape); },
      picture: (frame, x, y, sx, sy, rot, tint, alpha, ax, ay, add) => { laid.pics.push({ frame, x, y, sx, sy, rot, tint, alpha, ax, ay, add: add === true }); laid.order.push(frame); },
      ...over,
    } as WorldSink,
  };
}
// The frames of the look's three parts as the pack's own script makes them (pipeline/art/pack.mjs), not as this file thinks they are.
const FRAMES = (() => {
  const all = new Map<string, { wL: number; hL: number; ax: number; ay: number }>();
  for (const part of [FALCON_PART, EAGLE_PART, EAGLE_BOLT_PART]) {
    const read = readPart(join(ROOT, 'assets-src', part)) as { part: unknown; faults: string[] };
    if (read.faults.length) throw new Error(read.faults.join('; '));
    for (const f of (buildPart(read.part, sharpest().pxPerL) as { frames: { key: string; wL: number; hL: number; ax: number; ay: number }[] }).frames) all.set(f.key, { wL: f.wL, hL: f.hL, ax: f.ax, ay: f.ay });
  }
  return all;
})();
// The Thunder Bell's two frames as the common pack holds them on this tree (public/assets/common/pack.json): read, not typed.
const COMMON = (JSON.parse(readFileSync(join(ROOT, 'public/assets/common/pack.json'), 'utf8')) as { frames: Record<string, { wL: number; hL: number; ax: number; ay: number }> }).frames;
const book: FrameBook = (name) => {
  const f = FRAMES.get(name) ?? COMMON[name];
  return f ? { wL: f.wL, hL: f.hL, ax: f.ax, ay: f.ay } : null;
};
/** The pack of this tree alone, as the game reads it: no frame of the look read from assets-src. */
const packed: FrameBook = (name) => { const f = COMMON[name]; return f ? { wL: f.wL, hL: f.hL, ax: f.ax, ay: f.ay } : null; };
/** The pack as it stood before rev 2: it holds the falcon and the Thunder Bell's frames, and none of the Eagles' own. */
const rev1: FrameBook = (name) => (name.startsWith(`${EAGLE_PART}/`) || name.startsWith(`${EAGLE_BOLT_PART}/`) ? null : book(name));
const R = settingNumber(FALCON_PART_SETTING);
const HZ = settingNumber('sim_step_hz');
const STEP = settingNumber('w_falcons_dive_speed_L_s') / HZ;
const HIT = Math.round(settingNumber('w_falcons_hit_s') * HZ);
const HEIGHT = settingNumber('shot_flight_height_L');
const BOLT_R = settingNumber('w_falcons_bolt_radius_L_evolved');
const BORN = 400;
/** Where the knight is shown, the perch the bird left, and the foe it strikes. */
const KNIGHT = { x: 5, y: 6 };
const FOE = { x: 9, y: 8 };
const base = (over: Partial<WorldItem>): WorldItem => ({
  kind: 'shape', id: 7, x: FOE.x, y: FOE.y, x2: KNIGHT.x, y2: KNIGHT.y, size: R, size2: 0, angle: 0, arc: 0, facing: 1,
  look: FALCON_LOOK, form: 'base', t: 1, value: 0, shape: 'circle', stateSince: BORN, until: BORN, state: 'live', ...over,
} as WorldItem);
/** The dive's circle in flight `ticks` ticks after it left its perch, flying `way`: at its place of this tick, the words of a flown circle on it. */
const flight = (ticks: number, way = 0, over: Partial<WorldItem> = {}): WorldItem =>
  base({ x: 3 + Math.cos(way) * STEP * ticks, y: 4 + Math.sin(way) * STEP * ticks, size2: STEP, angle: way, arc: STEP * ticks, until: BORN + 18 + ticks, ...over });
/** The dive's circle at the foe, striking: `age` ticks into its strike. */
const STRIKE_FROM = BORN + 40;
const strike = (over: Partial<WorldItem> = {}): WorldItem => base({ until: STRIKE_FROM + HIT - 1, ...over });
/** The Eagles' lightning: a circle of one tick, as the scene lists it on after the rules let it go. */
const KEPT = 6;
const bolt = (over: Partial<WorldItem> = {}): WorldItem => base({ form: 'evolved', size: BOLT_R, stateSince: STRIKE_FROM, until: STRIKE_FROM, ...over });
const line = (b: FrameBook = book) => {
  const l = weaponLines(b).find((x) => x.look === FALCON_LOOK);
  if (!l) throw new Error('no line for the Storm Falcons');
  return l;
};
const lay = (it: WorldItem, now: number, over: Partial<WorldSink> = {}, b: FrameBook = book): Laid => { const s = sink(now, over); line(b).painter(it, s.sink); return s.laid; };
const flown = (ticks: number, way = 0, over: Partial<WorldItem> = {}, s: Partial<WorldSink> = {}): Laid => lay(flight(ticks, way, over), BORN + 18 + ticks, s);
const BIRDS = [FALCON_FRAME, EAGLE_FRAME];
const RIMS = [FALCON_RIM, EAGLE_RIM];
const bird = (l: Laid): Pic => { const p = l.pics.filter((x) => BIRDS.includes(x.frame)); if (p.length !== 1) throw new Error(`${p.length} birds laid`); return p[0]!; };
const rims = (l: Laid): Pic[] => l.pics.filter((x) => RIMS.includes(x.frame));
const evolved = { form: 'evolved' } as Partial<WorldItem>;
const traces = (l: Laid): Part[] => l.parts.filter((p) => p.shape === 'fade');
const near = (a: number, b: number, eps = 1e-9): boolean => Math.abs(a - b) <= eps;
/** Ticks of flight after which the bird is whole (it has flown the ease). */
const WHOLE = Math.ceil((FALCONS.easeR * R) / STEP) + 1;
const F = FRAMES.get(FALCON_FRAME);
/** Where the picture's beak points on the screen, as it was laid: the picture's own way (ownRad), mirrored where its height is, turned by its turn. */
const beakWay = (p: Pic): number => {
  const rad = p.frame === EAGLE_FRAME ? eagleCut.ownRad : cut.ownRad;
  const own = p.sy < 0 ? -rad : rad;
  return Math.atan2(Math.sin(p.rot + own), Math.cos(p.rot + own));
};
const WAYS = [0, 0.6, 1.4, 2.2, Math.PI, -2.4, -1.5, -0.5];
const PALETTES = ['default', 'red_green', 'blue_yellow'];

describe('the Storm Falcons in the weapons\' register', () => {
  it('has one line, named by the weapon\'s id of the data; the plan holds down inside a danger mark and near a drawn missile "Storm Falcons (Storm Eagles\' bolts)" (BALANCE-weapons.md l.1208, l.1210): the base form\'s painter does NOT say the word, the evolved form has a painter of its own that does', () => {
    expect(Object.keys(weapons)).toContain(FALCON_LOOK);
    expect(weaponLines(book).filter((l) => l.look === FALCON_LOOK).length).toBe(1);
    // the look is not listed whole: the falcon of the base form crosses a mark as it is (seen on the game's stills of Dec 9, 2026: held down, the bird is all but gone)
    expect(DIM_IN_MARK).not.toContain(FALCON_LOOK);
    expect('dimInMark' in line().painter).toBe(false);
    // the Eagles: the form the lightning is laid in says the word (the register knows a painter by look and form, the scene dims what that painter lays)
    expect(Object.keys(line().forms ?? {})).toEqual([FALCON_HELD_FORM]);
    expect(FALCON_HELD_FORM).toBe('evolved');
    expect(line().forms![FALCON_HELD_FORM]!.dimInMark).toBe(true);
  });

  it('the two painters lay the same: a flight, a strike and the lightning, item for item', () => {
    const held = line().forms![FALCON_HELD_FORM]!;
    for (const [it, now] of [[flight(6, 0.6), BORN + 18 + 6], [strike(), STRIKE_FROM + 2], [bolt(), STRIKE_FROM]] as [WorldItem, number][]) {
      const a = sink(now); line().painter(it, a.sink);
      const b = sink(now); held(it, b.sink);
      expect(b.laid).toEqual(a.laid);
      expect(a.laid.pics.length + a.laid.parts.length).toBeGreaterThan(0);
    }
  });

  // THE LEAD'S RULING of Dec 9, 2026, 9:05 AM MT, row O2275: "storm_falcons leaves the list base and evolved
  // TOGETHER, in ONE sha of yours over the packers C, with the test that holds it, and never before the pictures
  // of the evolved bird stand in the common pack." The packer's head is his D of 12:24 PM MT
  // (179327d9a7dac1ce9a6aa2e32ebc666600573517), merged under this one. His word on the look is given on the sheet
  // of the game's own stills that comes with this sha, and not before.
  it('HAS LEFT THE LIST OF THE LOOKS THAT WAIT, base and evolved together: the game\'s register is handed the look\'s painter for every form and the evolved form\'s own, both for the common pack', () => {
    expect(WAITS_ON_A_LOOK).not.toContain(FALCON_LOOK);
    const got = new Map<string, { pack: string; painter: WorldPainter }>();
    installEffects({ paint: (pack, kind, look, form, painter) => { got.set(`${kind}|${look}|${form}`, { pack, painter }); }, frameInfo: packed, ANY: '*' });
    const every = got.get(`shape|${FALCON_LOOK}|*`), held = got.get(`shape|${FALCON_LOOK}|${FALCON_HELD_FORM}`);
    expect(every).toBeDefined();
    expect(held).toBeDefined();
    expect(every!.pack).toBe(falconPart.pack);
    expect(held!.pack).toBe(eaglePart.pack);
    expect('dimInMark' in every!.painter).toBe(false);
    expect(held!.painter.dimInMark).toBe(true);
    // what the register holds lays what this file's clauses measure: a flight and a strike of each bird, and the lightning
    for (const [it, now] of [[flight(WHOLE), BORN + 18 + WHOLE], [strike(), STRIKE_FROM + 2], [flight(WHOLE, 0, evolved), BORN + 18 + WHOLE], [strike(evolved), STRIKE_FROM + 2], [bolt(), STRIKE_FROM]] as [WorldItem, number][]) {
      const a = sink(now); (it.form === FALCON_HELD_FORM ? held! : every!).painter(it, a.sink);
      expect(a.laid, `${it.form} ${now}`).toEqual(lay(it, now, {}, packed));
      expect(a.laid.pics.length, `${it.form} ${now}`).toBeGreaterThan(0);
    }
  });

  it('NEVER BEFORE THE PICTURES OF THE EVOLVED BIRD STAND IN THE COMMON PACK: with the pack of this tree alone for a book (public/assets/common/pack.json; no frame read from assets-src) the falcon is the falcon and the eagle the eagle, each with its own rim and the Eagles\' own lightning, and every picture either form lays is a frame of that pack, on a sheet it names, and the pack is on the game\'s list (src/world/sheets/packs.json)', () => {
    const listed = (JSON.parse(readFileSync(join(ROOT, 'src/world/sheets/packs.json'), 'utf8')) as { packs: string[] }).packs;
    for (const part of [falconPart, eaglePart, boltPart]) expect(listed, part.pack).toContain(part.pack);
    const pack = JSON.parse(readFileSync(join(ROOT, 'public/assets/common/pack.json'), 'utf8')) as { sheets: unknown[]; parts: Record<string, unknown>; frames: Record<string, { sheet: number }> };
    for (const part of [FALCON_PART, EAGLE_PART, EAGLE_BOLT_PART]) expect(pack.parts[part], part).toBeDefined();
    const seen = new Set<string>();
    const cases: [string, WorldItem, number][] = [
      ['the falcon in flight', flight(WHOLE), BORN + 18 + WHOLE], ['the falcon at the strike', strike(), STRIKE_FROM + 2],
      ['the eagle in flight', flight(WHOLE, 0, evolved), BORN + 18 + WHOLE], ['the eagle at the strike', strike(evolved), STRIKE_FROM + 2],
      ['the Eagles\' lightning', bolt(), STRIKE_FROM],
    ];
    for (const [what, it, now] of cases) {
      const l = lay(it, now, {}, packed);
      expect(l.pics.length, what).toBeGreaterThan(0);
      for (const pic of l.pics) {
        seen.add(pic.frame);
        expect(COMMON[pic.frame], `${what}: ${pic.frame}`).toBeDefined();
        // on a sheet the pack names
        expect(pack.sheets[pack.frames[pic.frame]!.sheet], `${what}: ${pic.frame}`).toBeDefined();
      }
    }
    // each bird its own picture and its own rim (no falcon laid for an eagle, as the pack before the packer's C made it)
    expect(bird(lay(flight(WHOLE), BORN + 18 + WHOLE, {}, packed)).frame).toBe(FALCON_FRAME);
    expect(bird(lay(flight(WHOLE, 0, evolved), BORN + 18 + WHOLE, {}, packed)).frame).toBe(EAGLE_FRAME);
    for (const f of [FALCON_FRAME, FALCON_RIM, EAGLE_FRAME, EAGLE_RIM, EAGLE_BOLT, EAGLE_STRIKE]) expect(seen.has(f), f).toBe(true);
    // and the pack's frames are the ones this folder's cut makes (the same size and the same pin, to a thousandth of an L)
    for (const f of [FALCON_FRAME, FALCON_RIM, EAGLE_FRAME, EAGLE_RIM, EAGLE_BOLT, EAGLE_STRIKE]) {
      const mine = FRAMES.get(f)!, theirs = COMMON[f]!;
      for (const k of ['wL', 'hL', 'ax', 'ay'] as const) expect(Math.abs(mine[k] - theirs[k]), `${f} ${k}`).toBeLessThan(1e-3);
    }
  });

  it('the part is cut for the strike radius of the data, for the common pack, and the pack makes its one frame; the bird\'s solid paint stands inside the circle that hits; no take', () => {
    expect(falconPart.size.setting).toBe(FALCON_PART_SETTING);
    expect(falconPart.pack).toBe('common');
    expect(falconPart.frames.map((f) => `${FALCON_PART}/${f.name}`)).toEqual([FALCON_FRAME]);
    expect(F).toBeDefined();
    expect(falconPart.size.px).toBe(cut.partRadiusPx);
    expect(falconPart.frames[0]!.anchor).toEqual(cut.middlePx);
    expect(cut.farthestSolidPaintPx).toBeLessThanOrEqual(cut.partRadiusPx * (1 - cut.rim) + 0.01);
    expect(cut.item).toBe(FALCON_LOOK);
    expect(cut.made).toContain('no take');
    expect(cut.paintJustOutsideTheBoxPx).toBe(0);
  });

  it('the painter\'s facts of the picture are the cut\'s own: the way the icon\'s bird flies, and the bird\'s own violet and pale', () => {
    expect(near(FALCON_CUT.ownRad, cut.ownRad, 1e-6)).toBe(true);
    expect(FALCON_CUT.violet).toBe(Number(cut.violet));
    expect(FALCON_CUT.pale).toBe(Number(cut.pale));
  });

  it('A TELL LAYS NOTHING: neither the dive\'s circle while the bird rises nor the tell at the foe is a shape on the floor before the blow (weapons.ts, notTell; LEAD-RULINGS l.377: a shape on the floor before a blow is danger\'s)', () => {
    expect(lay(base({ state: 'tell', x: KNIGHT.x + settingNumber('w_falcons_orbit_L'), y: KNIGHT.y, until: BORN + 5 }), BORN + 5).order).toEqual([]);
    expect(lay(base({ state: 'tell', until: BORN + 30 }), BORN + 30).order).toEqual([]);
  });

  // ROW O2951 (the lead's wb127 of Dec 13, 2026, 2:25 AM MT, 3: "no stand-in ring round the knight rides into main ahead of his bird. Either the two
  // heads ride in one round, or the armed shape of this weapon stays undrawn until his picture is in; the owner of the file that draws says which").
  // The weapons builder's shape as he says it (his mails of Dec 13, 2026, 2:26 and 2:31 AM MT): for each falcon not in a dive a circle of the strike's
  // radius at its perch, in the phase `armed`, `from` the tick it joined or came back, `until` the tick it is said on, the word `perch <n> of <count>`;
  // the Wild Hunt lays the same. Until the circling bird is painted that circle lays NOTHING: before this test it was drawn as the STRIKE (and on the
  // tick its `until` is its `from`, as the Eagles' lightning), at the perch, on every tick of the wait.
  it('A BIRD THAT WAITS LAYS NOTHING YET: the circle in the phase `armed` is neither a strike nor the lightning, with its word and without, base and evolved, on its first tick, through its wait and after the rules let it go; the Wild Hunt\'s the same', () => {
    const ORBIT = settingNumber('w_falcons_orbit_L');
    const waits = (over: Partial<WorldItem> = {}): WorldItem => base({ state: 'armed', what: 'perch 0 of 2', x: KNIGHT.x + ORBIT, y: KNIGHT.y, stateSince: BORN, until: BORN + 30, ...over });
    const held = line().forms![FALCON_HELD_FORM]!;
    const hunt = weaponLines(book).find((l) => l.look === THE_WILD_HUNT);
    if (!hunt) throw new Error('no line for the Wild Hunt');
    for (const form of ['base', 'evolved'] as const) for (const what of ['perch 0 of 2', undefined]) for (const now of [BORN, BORN + 12, BORN + 30]) {
      const it = waits({ form, what, until: now });
      expect(lay(it, now).order).toEqual([]);
      const b = sink(now); held(it, b.sink);
      expect(b.laid.order).toEqual([]);
      const h = sink(now); hunt.painter({ ...it, look: THE_WILD_HUNT }, h.sink);
      expect(h.laid.order).toEqual([]);
    }
    // let go by the rules and listed on by the scene: still nothing
    expect(lay(waits({ endAt: BORN + 30, keptUntil: BORN + 30 + KEPT }), BORN + 32).order).toEqual([]);
    // the word `armed` alone holds it: the same circle live IS the strike, and on its one tick, evolved, the lightning
    expect(lay(waits({ state: 'live', what: undefined }), BORN + 30).order.length).toBeGreaterThan(0);
    expect(lay(waits({ state: 'live', what: undefined, form: 'evolved', size: BOLT_R, until: BORN }), BORN).order.length).toBeGreaterThan(0);
  });

  it('a shape the rules do not lay for a dive lays nothing, nor a dive without a radius, nor one whose picture the pack does not hold (no shadow, no trace and no light without its bird)', () => {
    for (const shape of ['ring', 'sector', 'capsule', 'box']) {
      expect(flown(WHOLE, 0, { shape } as Partial<WorldItem>).order).toEqual([]);
      expect(lay(strike({ shape } as Partial<WorldItem>), STRIKE_FROM).order).toEqual([]);
    }
    expect(flown(WHOLE, 0, { size: 0 }).order).toEqual([]);
    expect(lay(flight(WHOLE), BORN + 18 + WHOLE, {}, () => null).order).toEqual([]);
    expect(lay(strike(), STRIKE_FROM, {}, () => null).order).toEqual([]);
    expect(lay(strike(), STRIKE_FROM, {}, (n) => (n === FALCON_FRAME ? null : book(n))).order).toEqual([]);
  });
});

describe('the falcon in its dive', () => {
  it('is one picture, paint and not light, untinted and whole, about the frame\'s own anchor, laid last, over the rules\' place of this tick, lifted by the pick\'s share of the height a shot flies at', () => {
    const l = flown(WHOLE);
    const p = bird(l);
    expect(l.order[l.order.length - 1]).toBe(FALCON_FRAME);
    expect(p.add).toBe(false);
    expect(p.tint).toBe(0xffffff);
    expect(p.alpha).toBe(1);
    expect(p.ax).toBe(F!.ax);
    expect(p.ay).toBe(F!.ay);
    const it = flight(WHOLE);
    expect(near(p.x, it.x)).toBe(true);
    expect(near(p.y, it.y - HEIGHT * FALCONS.low)).toBe(true);
  });

  it('is as large as the circle that hits: the part\'s radius laid to the strike\'s radius of this tick, so Area grows the bird with its strike', () => {
    for (const times of [1, 1.5, 2]) {
      const p = bird(flown(WHOLE, 0, { size: R * times }));
      expect(near(p.sx, F!.wL * times)).toBe(true);
      expect(near(Math.abs(p.sy), F!.hL * times)).toBe(true);
    }
  });

  it('flies beak first along the way of its last move, on every way; flying left it is mirrored top to bottom, so it never flies on its back', () => {
    for (const way of WAYS) {
      const p = bird(flown(WHOLE, way));
      const d = beakWay(p) - way;
      expect(near(Math.atan2(Math.sin(d), Math.cos(d)), 0, 1e-9), `way ${way}`).toBe(true);
      expect(p.sx).toBeGreaterThan(0);
      expect(Math.sign(p.sy), `way ${way}`).toBe(Math.cos(way) < 0 ? -1 : 1);
    }
  });

  it('comes out of the storm: fainter on its first ticks of flight, whole once it has flown the ease, never fainter again; a dive whose flown length is not told is whole', () => {
    let last = 0;
    for (let n = 1; n <= WHOLE + 3; n++) {
      const a = bird(flown(n)).alpha;
      expect(a).toBeGreaterThanOrEqual(last);
      last = a;
    }
    expect(bird(flown(1)).alpha).toBeLessThan(1);
    expect(bird(flown(1)).alpha).toBeGreaterThan(0);
    expect(last).toBe(1);
    // not told is `arc` below 0 (kit/REQUESTS.md R228; until then 0 said it, and 0 is nought now: the clause of R228 below)
    expect(bird(flown(1, 0, { arc: -1 })).alpha).toBe(1);
  });

  it('casts the plan\'s shadow of a shot on its ground point (BALANCE-feel.md l.200, by its names), under everything else of it', () => {
    const l = flown(WHOLE);
    const it = flight(WHOLE);
    const discs = l.parts.filter((p) => p.shape === 'disc');
    expect(discs.length).toBe(FALCONS.shadowDiscs);
    const plan = planShadow();
    let through = 1;
    for (const d of discs) {
      expect(d.colour).toBe(edgeAndShadow().shadowRgb);
      expect(near(d.x, it.x)).toBe(true);
      expect(near(d.y, it.y)).toBe(true);
      through *= 1 - d.alpha;
    }
    expect(near(1 - through, plan.strength, 1e-9)).toBe(true);
    expect(l.order.slice(0, discs.length)).toEqual(discs.map(() => 'disc'));
  });

  it('draws a trace behind it, in the bird\'s own violet and pale, from the bird back along its way: never longer than it has flown (no trace on ground past the perch it left), never longer than the pick, none where the flown length is not told', () => {
    for (const way of WAYS) {
      for (const n of [1, 3, WHOLE + 20]) {
        const l = flown(n, way);
        const p = bird(l);
        const t = traces(l);
        expect(t.length).toBe(3);
        expect(t.map((x) => x.colour)).toEqual([FALCON_CUT.violet, FALCON_CUT.violet, FALCON_CUT.pale]);
        for (const x of t) {
          const long = Math.abs(x.sx);
          expect(long).toBeLessThanOrEqual(STEP * n + 1e-9);
          expect(long).toBeLessThanOrEqual(FALCONS.traceR * R + 1e-9);
          // its strong end (the near end of the shape `fade`, src/contracts/world.ts) on the bird, its far end behind it
          const nx = x.x - (Math.cos(x.rot) * x.sx) / 2, ny = x.y - (Math.sin(x.rot) * x.sx) / 2;
          const fx = x.x + (Math.cos(x.rot) * x.sx) / 2, fy = x.y + (Math.sin(x.rot) * x.sx) / 2;
          expect(near(nx, p.x, 1e-9)).toBe(true);
          expect(near(ny, p.y, 1e-9)).toBe(true);
          expect(near(fx, p.x - Math.cos(way) * long, 1e-9)).toBe(true);
          expect(near(fy, p.y - Math.sin(way) * long, 1e-9)).toBe(true);
          expect(x.sy).toBeLessThanOrEqual(R);
          expect(x.alpha).toBeLessThanOrEqual(1);
        }
        // a wide faint halo, the line, its pale core: each narrower than the one under it, the halo the faintest
        expect(t[1]!.sy).toBeLessThan(t[0]!.sy);
        expect(t[2]!.sy).toBeLessThan(t[1]!.sy);
        expect(t[0]!.alpha).toBeLessThan(t[1]!.alpha);
        // under the bird
        expect(l.order.indexOf('fade')).toBeLessThan(l.order.indexOf(FALCON_FRAME));
      }
    }
    expect(traces(flown(WHOLE, 0, { arc: 0 })).length).toBe(0);
  });

  // THE WORD RESTATED (kit/REQUESTS.md R228, Dec 10, 2026; src/contracts/world.ts at `shape`, T55): on a flown circle `arc` 0 is NOUGHT (the tick of a turn or of
  // the release: it has flown nothing) and `arc` below 0 is NOT TOLD (its shape says no `sinceTurn`), "and the trace is then drawn as before the word". Before it
  // one value stood for both and this painter read it as not told for the bird (whole) and as nought for the trace (none).
  it('R228: a dive told NOUGHT (`arc` 0) has flown nothing from its perch: no trace, and the bird at the start of its ease, not laid; a dive NOT TOLD (`arc` below 0) is whole and its trace is the whole one, as behind a dive told a way longer than the trace', () => {
    expect(traces(flown(WHOLE, 0, { arc: 0 })).length).toBe(0);
    expect(flown(WHOLE, 0, { arc: 0 }).pics.filter((x) => BIRDS.includes(x.frame))).toEqual([]);
    expect(bird(flown(1, 0, { arc: -1 })).alpha).toBe(1);
    const far = traces(flown(WHOLE, 0, { arc: 99 }));
    expect(far.length).toBe(3);
    expect(traces(flown(WHOLE, 0, { arc: -1 }))).toEqual(far);
    expect(flown(WHOLE, 0, { arc: -1 }).pics).toEqual(flown(WHOLE, 0, { arc: 99 }).pics);
  });

  it('a dive the rules let go in flight goes out where it was over the time the scene lists it on, and is not laid after', () => {
    const endAt = BORN + 18 + WHOLE;
    const gone = { endAt, keptUntil: endAt + KEPT };
    let last = 1;
    for (let j = 1; j <= KEPT; j++) {
      const p = bird(lay(flight(WHOLE, 0, gone), endAt + j));
      expect(p.alpha).toBeLessThan(last);
      expect(p.alpha).toBeGreaterThan(0);
      last = p.alpha;
    }
    expect(lay(flight(WHOLE, 0, gone), endAt + KEPT + 1).order).toEqual([]);
  });
});

describe('the strike at the foe', () => {
  it('is the bird on the strike\'s place, whole, over a crackle of storm light no wider than the circle that hits: paint, then light added over it', () => {
    for (let age = 0; age < HIT; age++) {
      const l = lay(strike(), STRIKE_FROM + age);
      const p = bird(l);
      expect(p.alpha).toBe(1);
      expect(p.add).toBe(false);
      expect(near(p.x, FOE.x)).toBe(true);
      expect(near(p.y, FOE.y - HEIGHT * FALCONS.strikeLow)).toBe(true);
      const c = l.pics.filter((x) => x.frame === FALCON_STRIKE);
      expect(c.map((x) => x.add)).toEqual([false, true]);
      for (const x of c) {
        expect(Math.abs(x.sx)).toBeLessThanOrEqual(2 * R * FALCONS.burst + 1e-9);
        expect(near(x.x, p.x)).toBe(true);
        expect(near(x.y, p.y)).toBe(true);
        expect(x.tint).toBe(0xffffff);
      }
      expect(l.order[l.order.length - 1]).toBe(FALCON_FRAME);
      expect(l.parts.length).toBe(0);
    }
  });

  it('the crackle grows across the strike\'s ticks and is never smaller on a later tick', () => {
    let last = 0, first = 0;
    for (let age = 0; age < HIT; age++) {
      const c = lay(strike(), STRIKE_FROM + age).pics.find((x) => x.frame === FALCON_STRIKE)!;
      expect(Math.abs(c.sx)).toBeGreaterThanOrEqual(last);
      last = Math.abs(c.sx);
      if (age === 0) first = last;
    }
    expect(near(last, 2 * R * FALCONS.burst)).toBe(true);
    // IT GROWS (row O4127): smaller on the strike's first tick than on its last (falcons.ts, FALCONS.burstFrom: the share of the whole it starts at)
    expect(first).toBeLessThan(last);
  });

  it('the bird heads from the knight\'s side to the foe (the dive\'s way is not told on a strike), mirrored as in flight', () => {
    for (const way of WAYS) {
      const at = { x: KNIGHT.x + Math.cos(way) * 3, y: KNIGHT.y + Math.sin(way) * 3 };
      const p = bird(lay(strike(at), STRIKE_FROM));
      const d = beakWay(p) - way;
      expect(near(Math.atan2(Math.sin(d), Math.cos(d)), 0, 1e-9), `way ${way}`).toBe(true);
      expect(Math.sign(p.sy)).toBe(Math.cos(way) < 0 ? -1 : 1);
    }
  });

  it('UNDER THE PLAYER\'S FLASHING reduced and off the light is NOT LAID and the paint stays (GAME-PLAN-settings.md l.36; the lead, Dec 6, 2026): the bird and the crackle\'s paint as they were', () => {
    const on = lay(strike(), STRIKE_FROM + 1);
    expect(on.pics.filter((x) => x.add).length).toBe(1);
    expect(on.pics.filter((x) => !x.add).map((x) => x.frame)).toEqual([FALCON_STRIKE, FALCON_RIM, FALCON_FRAME]);
    for (const flashing of ['reduced', 'off']) {
      const l = lay(strike(), STRIKE_FROM + 1, { flashing });
      expect(l.pics.filter((x) => x.add).length).toBe(0);
      // the paint stays at its strength; with `on` the paint under the light is raised from it by what the light gave up (flare.ts, FLARE)
      expectPaintStays(on.pics, l.pics, flashing);
    }
  });

  for (const row of checkRows(FALCON_LOOK).filter(r => r.rank === 1 || r.form === 'evolved')) {
    it(`${row.label}: crosses a shot barrier, lands at the last seen point and turns home with the moving rider`, () => {
      const fx = weaponFixture(FALCON_LOOK, row.rank, row.form);
      const ORBIT = settingNumber('w_falcons_orbit_L');
      const rider = fx.state.rider.pos;
      const target = still(fx, ORBIT * 4, 0);
      const contact = { ...target.pos };
      const wall = rider.x + ORBIT * 2;
      const limit = fx.ctx.ticks(rowSetting('w_falcons_dive_s', row));
      fx.modules.field.raise!(fx.state, fx.ctx, {
        shape: solidCircle(wall, rider.y, R), until: fx.state.clock.tick + limit, owner: 'enemies', stopsShots: true,
      });
      let id: number | undefined;
      let through = false;
      for (let step = 0; step < limit; step++) {
        run(fx, 1);
        const d = fx.state.shapes?.find(s => id === undefined ? s.flight : s.id === id);
        if (!d || d.shape.kind !== 'circle') continue;
        const { x, y, r } = d.shape;
        const item = base({ id: d.id, x, y, x2: rider.x, y2: rider.y, size: r, form: d.form,
          stateSince: d.from, until: d.until, arc: d.sinceTurn ?? 0 });
        if (d.flight) {
          if (id === undefined) {
            id = d.id;
            target.gone = true;
            target.pos.y += ORBIT;
          }
          // On a fresh scene there is no prior sample for size2; arc still identifies a flight.
          const air = lay(item, fx.state.clock.tick - 1);
          expect(air.pics.some(p => p.frame === FALCON_STRIKE || p.frame === EAGLE_STRIKE)).toBe(false);
          expect(bird(air).y).toBeCloseTo(y - HEIGHT);
          if (bird(air).x > wall + R) through = true;
          continue;
        }
        expect(through).toBe(true);
        expect(x).toBeCloseTo(contact.x);
        expect(y).toBeCloseTo(contact.y);
        expect(fx.hits.some(h => h.enemyId === target.id)).toBe(false);
        const home = { ...item, endAt: d.until, keptUntil: d.until + KEPT };
        let lastX = x;
        for (let j = 1; j <= KEPT; j++) {
          const x2 = rider.x - j * R / KEPT;
          const l = lay({ ...home, x2 }, d.until + j);
          const p = bird(l);
          expect(p.frame).toBe(row.form === 'evolved' ? EAGLE_FRAME : FALCON_FRAME);
          expect(p.sy).toBeLessThan(0);
          expect(p.x).toBeLessThan(lastX);
          expect(p.x).toBeGreaterThanOrEqual(x2 - 1e-9);
          expect(l.pics.find(q => q.frame === FALCON_STRIKE || q.frame === EAGLE_STRIKE)?.x).toBeCloseTo(x);
          lastX = p.x;
        }
        expect(lastX).toBeCloseTo(rider.x - R);
        expect(lay(home, d.until + KEPT + 1).order).toEqual([]);
        return;
      }
      throw new Error('No dive reached contact');
    });
  }
});

describe('the Storm Eagles\' lightning (BALANCE-weapons.md l.770, l.780; SOUND.md l.320)', () => {
  const endAt = STRIKE_FROM;
  const gone = { endAt, keptUntil: endAt + KEPT };
  const B = FRAMES.get(EAGLE_BOLT)!, S = FRAMES.get(EAGLE_STRIKE)!;
  it('REV 2, THE EAGLES\' OWN (the lead, Dec 9, 2026, 6:30 AM MT, 4): laid for the rules\' circle of one tick and for no other: the violet bolt upright with its foot on the place, the violet strike about the place, each as paint and then as light; no frame of the Thunder Bell\'s and no bird in it', () => {
    for (const [it, now] of [[bolt(), STRIKE_FROM], [bolt(gone), endAt + 1]] as const) {
      const l = lay(it, now);
      expect(l.pics.some((x) => BIRDS.includes(x.frame) || RIMS.includes(x.frame))).toBe(false);
      expect(l.pics.some((x) => x.frame === FALCON_BOLT || x.frame === FALCON_STRIKE)).toBe(false);
      expect(l.parts.length).toBe(0);
      const sky = l.pics.filter((x) => x.frame === EAGLE_BOLT);
      expect(sky.map((x) => x.add)).toEqual([false, true]);
      for (const x of sky) {
        expect(near(x.x, FOE.x)).toBe(true);
        expect(near(x.y, FOE.y)).toBe(true);
        expect(x.ax).toBe(B.ax);
        expect(x.ay).toBe(B.ay);
        expect(x.rot).toBe(0);
        expect(x.tint).toBe(0xffffff);
        // the size the part is cut at, at the data's radius: never larger than its file
        expect(near(Math.abs(x.sx), B.wL)).toBe(true);
        expect(near(x.sy, B.hL)).toBe(true);
      }
      const round = l.pics.filter((x) => x.frame === EAGLE_STRIKE);
      expect(round.map((x) => x.add)).toEqual([false, true]);
      for (const x of round) {
        expect(near(x.x, FOE.x)).toBe(true);
        expect(near(x.y, FOE.y)).toBe(true);
        expect(Math.abs(x.sx)).toBeLessThanOrEqual(S.wL + 1e-9);
        expect(Math.abs(x.sx)).toBeGreaterThanOrEqual(S.wL * FALCONS.flashFrom - 1e-9);
        expect(x.tint).toBe(0xffffff);
      }
      // the strike on the ground first, the bolt over it
      expect(l.order.indexOf(EAGLE_STRIKE)).toBeLessThan(l.order.indexOf(EAGLE_BOLT));
    }
    // the bolt's foot is the frame's own anchor: its last row
    expect(B.ay).toBe(1);
    // Area: the lightning's radius of the tick scales both
    const wide = lay(bolt({ size: BOLT_R * 1.5 }), STRIKE_FROM).pics.find((x) => x.frame === EAGLE_BOLT)!;
    expect(near(wide.sy, B.hL * 1.5)).toBe(true);
    // the dive's own circles lay no bolt
    expect(flown(WHOLE, 0, evolved).pics.some((x) => x.frame === EAGLE_BOLT)).toBe(false);
    for (let age = 0; age < HIT; age++) expect(lay(strike(evolved), STRIKE_FROM + age).pics.some((x) => x.frame === EAGLE_BOLT)).toBe(false);
  });

  it('the strike grows and thins and the bolt stands and is gone, over the time the scene lists the circle on: never larger than its file at the data\'s radius, nothing after; under Flashing reduced and off its light is not laid and its paint stays', () => {
    let last = 0, bolts = 0, first = 0, strong = 0, faint = 0;
    for (let j = 0; j <= KEPT; j++) {
      const l = lay(bolt(gone), endAt + j);
      const round = l.pics.find((x) => x.frame === EAGLE_STRIKE && !x.add);
      if (round) {
        expect(Math.abs(round.sx)).toBeGreaterThanOrEqual(last);
        expect(Math.abs(round.sx)).toBeLessThanOrEqual(S.wL + 1e-9);
        if (first === 0) { first = Math.abs(round.sx); strong = round.alpha; }
        last = Math.abs(round.sx);
        faint = round.alpha;
      }
      if (l.pics.some((x) => x.frame === EAGLE_BOLT)) bolts = j;
    }
    // IT GROWS AND THINS (row O4127): on the last tick the strike is listed it is larger and fainter than on the first (falcons.ts, FALCONS.flashFrom; open.ts, BELL.fadeFrom)
    expect(first).toBeLessThan(last);
    expect(faint).toBeLessThan(strong);
    // the bolt is a flash: gone before the strike's light is
    expect(bolts).toBeLessThan(KEPT);
    expect(lay(bolt(gone), endAt + KEPT + 1).order).toEqual([]);
    const on = lay(bolt(gone), endAt + 1);
    expect(on.pics.some((x) => x.add)).toBe(true);
    for (const flashing of ['reduced', 'off']) {
      const l = lay(bolt(gone), endAt + 1, { flashing });
      expect(l.pics.filter((x) => x.add).length).toBe(0);
      // the paint stays at its strength; with `on` the paint under the light is raised from it by what the light gave up (flare.ts, FLARE)
      expectPaintStays(on.pics, l.pics, flashing);
    }
  });

  it('UNTIL THE PACK HOLDS THE EAGLES\' OWN FRAMES the lightning is laid as rev 1 laid it (the look the lead took at 6:30 AM): the Thunder Bell\'s bolt with its foot on the place and crackles inside the lightning\'s own radius', () => {
    for (const [it, now] of [[bolt(), STRIKE_FROM], [bolt(gone), endAt + 1]] as const) {
      const l = lay(it, now, {}, rev1);
      expect(l.pics.some((x) => BIRDS.includes(x.frame))).toBe(false);
      expect(l.pics.some((x) => x.frame === EAGLE_BOLT || x.frame === EAGLE_STRIKE)).toBe(false);
      const sky = l.pics.filter((x) => x.frame === FALCON_BOLT);
      expect(sky.length).toBeGreaterThan(0);
      for (const x of sky) {
        expect(near(x.x, FOE.x)).toBe(true);
        expect(near(x.y, FOE.y)).toBe(true);
        expect(x.ay).toBe(COMMON[FALCON_BOLT]!.ay);
        expect(Math.abs(x.sx)).toBeLessThanOrEqual(COMMON[FALCON_BOLT]!.wL + 1e-9);
        expect(x.rot).toBe(0);
      }
      const round = l.pics.filter((x) => x.frame === FALCON_STRIKE);
      expect(round.length).toBeGreaterThan(0);
      for (const x of round) {
        expect(Math.hypot(x.x - FOE.x, x.y - FOE.y) + Math.abs(x.sx) / 2).toBeLessThanOrEqual(BOLT_R + 1e-9);
        expect(Math.abs(x.sx)).toBeLessThanOrEqual(COMMON[FALCON_STRIKE]!.wL + 1e-9);
      }
    }
    expect(lay(bolt(gone), endAt + KEPT + 1, {}, rev1).order).toEqual([]);
  });
});

describe('REV 2: the Eagles\' own bird, and the pale edge both birds keep (the lead, Dec 9, 2026, 6:30 AM MT, 4)', () => {
  const E = FRAMES.get(EAGLE_FRAME)!;
  it('the parts: the eagle and the two edges are cut for the strike radius of the data, as the falcon is, for the common pack; the lightning for its own radius; the painter\'s facts of the pictures are the cuts\' own', () => {
    expect(eaglePart.size.setting).toBe(FALCON_PART_SETTING);
    expect(eaglePart.pack).toBe('common');
    expect(eaglePart.frames.map((f) => `${EAGLE_PART}/${f.name}`)).toEqual([EAGLE_FRAME, EAGLE_RIM, FALCON_RIM]);
    expect(eaglePart.size.px).toBe(eagleCut.partRadiusPx);
    expect(eaglePart.frames[0]!.anchor).toEqual(eagleCut.middlePx);
    // a larger bird than the falcon: its solid paint stands `wider` times the circle that hits, and no farther
    expect(eagleCut.wider).toBeGreaterThan(1);
    expect(eagleCut.farthestSolidPaintPx).toBeLessThanOrEqual(eagleCut.partRadiusPx * eagleCut.wider * (1 - eagleCut.rim) + 0.01);
    expect(eagleCut.solidPaintOnTheToolsEdgePx).toBe(0);
    expect(near(EAGLE_CUT.ownRad, eagleCut.ownRad, 1e-6)).toBe(true);
    expect(boltPart.size.setting).toBe(EAGLE_BOLT_SETTING);
    expect(EAGLE_BOLT_SETTING).toBe('w_falcons_bolt_radius_L_evolved');
    expect(boltPart.pack).toBe('common');
    expect(boltPart.frames.map((f) => `${EAGLE_BOLT_PART}/${f.name}`)).toEqual([EAGLE_BOLT, EAGLE_STRIKE]);
    expect(boltPart.size.px).toBe(boltCut.partRadiusPx);
    // the colours are measured on the pictures, not typed: the lightning's own, and the edge's
    expect(EAGLE_CUT.light).toBe(Number(boltCut.colour));
    expect(EAGLE_CUT.pale).toBe(Number(eagleCut.edge.rim.colour));
    // the falcon's edge is made of the falcon's own outline as its part holds it
    expect(eagleCut.edge['falcon-rim'].falconPartPx).toBe(falconPart.size.px);
    expect(eagleCut.edge['falcon-rim'].outlineSha256).toBe(cut.fileSha256);
  });

  it('THE EAGLES FLY AS THE EAGLE: the evolved form\'s bird is the Eagles\' own frame, beak first on every way by ITS picture\'s own turn, mirrored flying left, larger than the falcon; the base form\'s is the falcon', () => {
    for (const way of WAYS) {
      const p = bird(flown(WHOLE, way, evolved));
      expect(p.frame).toBe(EAGLE_FRAME);
      const d = beakWay(p) - way;
      expect(near(Math.atan2(Math.sin(d), Math.cos(d)), 0, 1e-9), `way ${way}`).toBe(true);
      expect(Math.sign(p.sy), `way ${way}`).toBe(Math.cos(way) < 0 ? -1 : 1);
      expect(near(p.sx, E.wL)).toBe(true);
      expect(p.ax).toBe(E.ax);
      expect(p.ay).toBe(E.ay);
      expect(bird(flown(WHOLE, way)).frame).toBe(FALCON_FRAME);
    }
    expect(E.wL).toBeGreaterThan(F!.wL);
    expect(bird(lay(strike(evolved), STRIKE_FROM)).frame).toBe(EAGLE_FRAME);
    expect(bird(lay(strike(), STRIKE_FROM)).frame).toBe(FALCON_FRAME);
  });

  it('THE EDGE: through its whole flight, at its strike and as it leaves, each bird wears its own pale edge: one picture, paint and not light, laid just under the bird, at its place, its turn, its mirror and its scale, as strong as the bird is whole times the pick', () => {
    const cases: [string, Laid, string][] = [];
    for (const way of WAYS) for (const n of [1, 2, WHOLE, WHOLE + 9]) {
      cases.push([`falcon ${way} ${n}`, flown(n, way), FALCON_RIM]);
      cases.push([`eagle ${way} ${n}`, flown(n, way, evolved), EAGLE_RIM]);
    }
    for (let age = 0; age < HIT; age++) {
      cases.push([`falcon strike ${age}`, lay(strike(), STRIKE_FROM + age), FALCON_RIM]);
      cases.push([`eagle strike ${age}`, lay(strike(evolved), STRIKE_FROM + age), EAGLE_RIM]);
    }
    const endAt = STRIKE_FROM + HIT - 1;
    for (let j = 1; j <= KEPT; j++) cases.push([`falcon let go ${j}`, lay(strike({ endAt, keptUntil: endAt + KEPT }), endAt + j), FALCON_RIM]);
    for (const [what, l, frame] of cases) {
      const p = bird(l), e = rims(l);
      expect(e.map((x) => x.frame), what).toEqual([frame]);
      const x = e[0]!, f = FRAMES.get(frame)!, b = FRAMES.get(p.frame)!;
      expect(x.add, what).toBe(false);
      expect(x.tint, what).toBe(0xffffff);
      expect(near(x.x, p.x) && near(x.y, p.y), what).toBe(true);
      expect(x.rot, what).toBe(p.rot);
      expect(near(x.sx / f.wL, p.sx / b.wL) && near(x.sy / f.hL, p.sy / b.hL), what).toBe(true);
      expect(x.ax === f.ax && x.ay === f.ay, what).toBe(true);
      expect(near(x.alpha, p.alpha * FALCONS.edge), what).toBe(true);
      expect(l.order.indexOf(frame), what).toBe(l.order.indexOf(p.frame) - 1);
    }
    expect(FALCONS.edge).toBeGreaterThan(0);
    expect(FALCONS.edge).toBeLessThanOrEqual(1);
  });

  it('the edge is the bird\'s, not a flash: it stays under Flashing reduced and off, as it was', () => {
    for (const it of [flight(WHOLE, 0.6), flight(WHOLE, 0.6, evolved)]) {
      const on = rims(lay(it, BORN + 18 + WHOLE));
      expect(on.length).toBe(1);
      for (const flashing of ['reduced', 'off']) expect(rims(lay(it, BORN + 18 + WHOLE, { flashing }))).toEqual(on);
    }
  });

  it('THE EAGLE\'S STRIKE AND TRACE ARE ITS OWN LIGHTNING\'S: the crackle under the striking eagle is the Eagles\' own strike, no wider than the circle that hits; its trace is laid in the lightning\'s own colour and the edge\'s; the falcon keeps the Thunder Bell\'s crackle and its own colours', () => {
    for (let age = 0; age < HIT; age++) {
      const l = lay(strike(evolved), STRIKE_FROM + age);
      const c = l.pics.filter((x) => x.frame === EAGLE_STRIKE);
      expect(c.map((x) => x.add)).toEqual([false, true]);
      for (const x of c) expect(Math.abs(x.sx)).toBeLessThanOrEqual(2 * R * FALCONS.burst + 1e-9);
      expect(l.pics.some((x) => x.frame === FALCON_STRIKE)).toBe(false);
      expect(lay(strike(), STRIKE_FROM + age).pics.some((x) => x.frame === EAGLE_STRIKE)).toBe(false);
    }
    expect(traces(flown(WHOLE, 0.6, evolved)).map((x) => x.colour)).toEqual([EAGLE_CUT.light, EAGLE_CUT.light, EAGLE_CUT.pale]);
    expect(traces(flown(WHOLE, 0.6)).map((x) => x.colour)).toEqual([FALCON_CUT.violet, FALCON_CUT.violet, FALCON_CUT.pale]);
    // a violet: more blue than red, its red under the default danger palette's core, and no danger colour
    const danger = PALETTES.flatMap((name) => { const p = dangerPalette(name); return [p.rim, p.core, p.fill, p.bright]; });
    for (const c of [EAGLE_CUT.light, EAGLE_CUT.pale]) {
      expect(danger).not.toContain(c);
      expect(c & 255).toBeGreaterThan((c >> 16) & 255);
    }
    expect((EAGLE_CUT.light >> 16) & 255).toBeLessThan((dangerPalette('default').core >> 16) & 255);
  });

  it('UNTIL THE PACK HOLDS THE EAGLES\' PART the game draws as rev 1 drew: the Eagles fly as the falcon over the Thunder Bell\'s crackle, and no bird wears an edge; nothing is laid for a frame the pack does not hold', () => {
    for (const form of ['base', 'evolved']) {
      const l = lay(flight(WHOLE, 0.6, { form } as Partial<WorldItem>), BORN + 18 + WHOLE, {}, rev1);
      expect(bird(l).frame).toBe(FALCON_FRAME);
      expect(rims(l)).toEqual([]);
      expect(l.order[l.order.length - 1]).toBe(FALCON_FRAME);
      const s = lay(strike({ form } as Partial<WorldItem>), STRIKE_FROM + 1, {}, rev1);
      expect(s.order).toEqual([FALCON_STRIKE, FALCON_STRIKE, FALCON_FRAME]);
    }
  });
});

describe('the rules every look of a weapon holds', () => {
  const endAt = STRIKE_FROM + HIT - 1;
  const every: [string, WorldItem, number][] = [
    ['flight', flight(WHOLE, 0.6), BORN + 18 + WHOLE],
    ['the first tick of flight', flight(1, -2.4), BORN + 19],
    ['strike', strike(), STRIKE_FROM + 1],
    ['kept', strike({ endAt, keptUntil: endAt + KEPT }), endAt + 2],
    ['the eagle in flight', flight(WHOLE, 2.2, evolved), BORN + 18 + WHOLE],
    ['the eagle\'s strike', strike(evolved), STRIKE_FROM + 1],
    ['bolt', bolt(), STRIKE_FROM],
    ['bolt kept', bolt({ endAt: STRIKE_FROM, keptUntil: STRIKE_FROM + KEPT }), STRIKE_FROM + 2],
  ];
  it('NEVER THE DANGER COLOUR (BALANCE-weapons.md l.1212): no part is laid in a colour of any of the three danger palettes, the shadow\'s is the plan\'s, the trace\'s are the bird\'s own and no red, and no picture is tinted', () => {
    const danger = PALETTES.flatMap((name) => { const p = dangerPalette(name); return [p.rim, p.core, p.fill, p.bright]; });
    for (const [what, it, now] of every) {
      const l = lay(it, now);
      expect(l.order.length, what).toBeGreaterThan(0);
      for (const p of l.parts) {
        expect(danger, what).not.toContain(p.colour);
        expect([edgeAndShadow().shadowRgb, FALCON_CUT.violet, FALCON_CUT.pale, EAGLE_CUT.light, EAGLE_CUT.pale], what).toContain(p.colour);
      }
      for (const p of l.pics) expect(p.tint, what).toBe(0xffffff);
    }
    // the violet is a blue violet: more blue than red, and its red under the default palette's core
    const [r, , b] = [(FALCON_CUT.violet >> 16) & 255, (FALCON_CUT.violet >> 8) & 255, FALCON_CUT.violet & 255];
    expect(b).toBeGreaterThan(r);
    expect(r).toBeLessThan((dangerPalette('default').core >> 16) & 255);
  });

  it('answers to the player\'s Effect brightness (l.1209) in its light and its trace; the bird and its shadow are a body and are not dimmed', () => {
    for (const [what, it, now] of every) {
      const whole = lay(it, now, { brightnessPct: 100 }), half = lay(it, now, { brightnessPct: 50 });
      expect(half.order, what).toEqual(whole.order);
      expect(whole.order.length, what).toBeGreaterThan(0);
      half.pics.forEach((p, i) => {
        const w = whole.pics[i]!;
        if (BIRDS.includes(p.frame) || RIMS.includes(p.frame)) expect(p.alpha, what).toBe(w.alpha);
        else if (lightOver(half.pics, i)) return;   // a paint under its light: held below, against the paint alone
        else expect(near(p.alpha, w.alpha / 2, 1e-9), `${what} ${p.frame}`).toBe(true);
      });
      // the paint under a light is raised by what the light gave up and held at 1 (flare.ts, FLARE): the paint alone (the light not laid) halves, and the paint under the half light is raised from that half
      const wholeAlone = lay(it, now, { brightnessPct: 100, flashing: 'reduced' }), halfAlone = lay(it, now, { brightnessPct: 50, flashing: 'reduced' });
      halfAlone.pics.forEach((p, i) => {
        if (BIRDS.includes(p.frame) || RIMS.includes(p.frame)) expect(p.alpha, what).toBe(wholeAlone.pics[i]!.alpha);
        else expect(near(p.alpha, wholeAlone.pics[i]!.alpha / 2, 1e-9), `${what} ${p.frame} alone`).toBe(true);
      });
      expectPaintStays(half.pics, halfAlone.pics, what);
      half.parts.forEach((p, i) => {
        const w = whole.parts[i]!;
        if (p.shape === 'fade') expect(near(p.alpha, w.alpha / 2, 1e-9), what).toBe(true);
        else expect(p.alpha, what).toBe(w.alpha);
      });
    }
  });

  it('reads the item and the sink and nothing else: the same item into the same picture lays the same, twice over; and no picture is laid at an opacity over the whole or under nothing', () => {
    for (const [what, it, now] of every) {
      const a = lay(it, now), b = lay(it, now);
      expect(a.order.length, what).toBeGreaterThan(0);
      expect(a, what).toEqual(b);
      for (const p of [...a.pics, ...a.parts]) {
        expect(p.alpha, what).toBeGreaterThan(0);
        expect(p.alpha, what).toBeLessThanOrEqual(1);
      }
    }
  });
});

/** The alpha of every pixel of an 8-bit RGBA PNG that is not interlaced (what cut.py writes); as tests/world/effects/censer-curls.test.ts reads its piece. */
function alphaOf(file: string): { w: number; h: number; a: Uint8Array } {
  const b = readFileSync(file);
  let at = 8, w = 0, h = 0;
  const data: Buffer[] = [];
  while (at < b.length) {
    const len = b.readUInt32BE(at), type = b.toString('latin1', at + 4, at + 8);
    if (type === 'IHDR') {
      w = b.readUInt32BE(at + 8); h = b.readUInt32BE(at + 12);
      if (b[at + 16] !== 8 || b[at + 17] !== 6 || b[at + 20] !== 0) throw new Error(`${file}: not an 8-bit RGBA PNG without interlace`);
    } else if (type === 'IDAT') data.push(b.subarray(at + 8, at + 8 + len));
    at += len + 12;
  }
  const raw = inflateSync(Buffer.concat(data));
  const line = w * 4, out = new Uint8Array(w * h), cur = new Uint8Array(line), prev = new Uint8Array(line);
  for (let y = 0; y < h; y++) {
    const f = raw[y * (line + 1)]!, row = y * (line + 1) + 1;
    for (let i = 0; i < line; i++) {
      const left = i >= 4 ? cur[i - 4]! : 0, up = prev[i]!, corner = i >= 4 ? prev[i - 4]! : 0;
      let add = 0;
      if (f === 1) add = left;
      else if (f === 2) add = up;
      else if (f === 3) add = (left + up) >> 1;
      else if (f === 4) { const q = left + up - corner, pa = Math.abs(q - left), pb = Math.abs(q - up), pc = Math.abs(q - corner); add = pa <= pb && pa <= pc ? left : pb <= pc ? up : corner; }
      cur[i] = (raw[row + i]! + add) & 255;
    }
    for (let x = 0; x < w; x++) out[y * w + x] = cur[x * 4 + 3]!;
    prev.set(cur);
  }
  return { w, h, a: out };
}

describe('REV 3, THE EDGE IS A SOFT LIGHT (the lead\'s pick of Dec 9, 2026, 8:56 AM MT: "THE SOFT LIGHT, on both birds, as you tried it"; his ruling of 7:56 AM: "a light on the bird and not as a line round it: no solid band, the fall-off begun at the outline")', () => {
  const edge = eagleCut.edge as unknown as { peak?: number; reach?: number; whole?: number; rim: { file: string; fileSha256: string }; 'falcon-rim': { file: string; fileSha256: string } };
  it('MEASURED on the two pieces\' own pixels: no pixel of an edge is whole; its most is no more than the cut\'s peak, a share of whole, and within a twentieth of it (the first pixel off the outline has already begun to fall); no band stands at that most (under a fifth of the edge\'s pixels lie within a tenth of it: 0.10 and 0.08 MEASURED, where the band of rev 2 held 0.41 and 0.38); the index names the peak and the reach and no whole band, and holds each file by its sha256', () => {
    expect(edge.whole).toBeUndefined();
    expect(edge.peak).toBeGreaterThan(0);
    expect(edge.peak).toBeLessThan(1);
    expect(edge.reach).toBeGreaterThan(0);
    for (const piece of [edge.rim, edge['falcon-rim']]) {
      const file = join(ROOT, 'assets-src', EAGLE_PART, piece.file);
      expect(createHash('sha256').update(readFileSync(file)).digest('hex'), piece.file).toBe(piece.fileSha256);
      const png = alphaOf(file);
      let most = 0, painted = 0;
      for (const v of png.a) { if (v > most) most = v; if (v > 0) painted++; }
      expect(most, piece.file).toBeLessThanOrEqual(Math.round(edge.peak! * 255));
      expect(most, piece.file).toBeGreaterThan(edge.peak! * 255 * (1 - 1 / 20));
      expect(most, piece.file).toBeLessThan(255);
      let nearMost = 0;
      for (const v of png.a) if (v >= most * 0.9) nearMost++;
      expect(painted, piece.file).toBeGreaterThan(0);
      expect(nearMost / painted, piece.file).toBeLessThan(1 / 5);
    }
  }, 60_000);
});
