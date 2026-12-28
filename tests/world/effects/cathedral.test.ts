// THE CATHEDRAL OF DAWN (game-plan/BALANCE-weapons.md l.1056 to l.1070, the row; l.1126 to l.1132, the fusion of the
// Censer and the Saint's Ray: "Keeps from the Censer: the smoke circle, tighter and hotter. From the Ray: beams and
// Smite."; "Smoke: radius 1.2 L, 6 damage every 0.25 s. Star: six beams 4.5 L long and 0.5 L wide, one on the facing
// and then every 60 deg, flash every 1.0 s"; "Aim: Fixed pattern, star, turned with the facing."; game-plan/SOUND.md
// l.352, W078: "Six rays of light flashing out at once: one short bright airy burst ..., cut off quickly";
// game-plan/GAME-PLAN-catalogue.md l.203, the picture WE-FU4-2).
// THE LEAD'S ORDER of Dec 9, 2026, 3:57 AM MT: "the five fusions, the Comet Flail first, then the Cathedral of Dawn
// ... the look BUILT as your line on your own head ..., a failing test first for each rule the look must hold"; the
// rules he names: BALANCE-weapons.md l.1208 ("... and all six fusions" hold their brightness down inside a danger
// mark), l.1209 (brightness), l.1211 (the cap of a ground effect: "Censer smoke"), l.1212 (never the danger colour).
// What the rules list for the look `cathedral_of_dawn` (src/sim/weapons/cathedral_of_dawn.ts): THE SMOKE, one circle
// at the knight for as long as the fusion is carried; THE STAR, a box a beam from the knight, live on the flash's
// ONE tick; and before a flash a box a beam in the phase `tell`.
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import cut from '../../../assets-src/fx-cathedral/pieces/index.json';
import part from '../../../assets-src/fx-cathedral/part.json';
import { ROOT, buildPart, readPart, sharpest } from '../../../pipeline/art/pack.mjs';
import type { WorldItem, WorldPainter, WorldSink } from '../../../src/contracts/world';
import { fusions, settingNumber } from '../../../src/data/index';
import { isGroundShape, isKnight } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { fusionRow, weaponFixture } from '../../sim/weapons/helper';
import { ticksOf } from '../../../src/sim/contract/ticks';
import { CATHEDRAL, CATHEDRAL_AREA_CAP_SETTING, CATHEDRAL_CUT, CATHEDRAL_LOOK, CATHEDRAL_MOST_SETTING, CATHEDRAL_PART, CATHEDRAL_PART_SETTING, CATHEDRAL_SMOKE, CATHEDRAL_TICK_SETTING } from '../../../src/world/effects/cathedral';
import { PACK, WAITS_ON_A_LOOK, installEffects, cathedralPartRadiusL, cathedralTurnTicks, censerTurnTicks, weaponLines } from '../../../src/world/effects/index';
import type { FrameBook } from '../../../src/world/effects/steel';
import { DIM_IN_MARK } from '../../../src/world/effects/weapons';
import { dangerPalette } from '../../../src/world/marks/numbers';

// The time limit of this file's tests is a named number of its own (the lead's rule of Dec 4, 2026, 1:22 AM MT: none stands on vitest's own).
const OWN_LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: OWN_LIMIT_MS });

type Pic = { frame: string; x: number; y: number; sx: number; sy: number; rot: number; tint: number; alpha: number; ax: number | undefined; ay: number | undefined; add: boolean };
type Part = { shape: string; x: number; y: number; sx: number; sy: number; rot: number; colour: number; alpha: number };
type Laid = { pics: Pic[]; parts: Part[] };
function sink(now: number, over: Partial<WorldSink> = {}): { laid: Laid; sink: WorldSink } {
  const laid: Laid = { pics: [], parts: [] };
  return {
    laid,
    sink: {
      now,
      add: (shape, x, y, sx, sy, rot, colour, alpha) => { laid.parts.push({ shape, x, y, sx, sy, rot, colour, alpha }); },
      picture: (frame, x, y, sx, sy, rot, tint, alpha, ax, ay, add) => { laid.pics.push({ frame, x, y, sx, sy, rot, tint, alpha, ax, ay, add: add === true }); },
      ...over,
    } as WorldSink,
  };
}
// The frame of the part as the pack's own script makes it.
const FRAMES = (() => {
  const all = new Map<string, { wL: number; hL: number; ax: number; ay: number }>();
  const read = readPart(join(ROOT, 'assets-src', CATHEDRAL_PART)) as { part: unknown; faults: string[] };
  if (read.faults.length) throw new Error(read.faults.join('; '));
  for (const f of (buildPart(read.part, sharpest().pxPerL) as { frames: { key: string; wL: number; hL: number; ax: number; ay: number }[] }).frames) all.set(f.key, { wL: f.wL, hL: f.hL, ax: f.ax, ay: f.ay });
  return all;
})();
const book: FrameBook = (name) => FRAMES.get(name) ?? null;
const none: FrameBook = () => null;

const R = settingNumber('f_cathedral_smoke_radius_L');
const BEAMS = settingNumber('f_cathedral_beams');
const LENGTH = settingNumber('f_cathedral_beam_length_L');
const WIDTH = settingNumber('f_cathedral_beam_width_L');
const STEP = (settingNumber('f_cathedral_beam_step_deg') * Math.PI) / 180;
const WINDUP = ticksOf(settingNumber('w_ray_windup_s'));
const AREA_CAP = settingNumber('area_mult_cap');
const CAP = settingNumber('weapon_ground_alpha_max');
const TURN = Math.PI * 2;
const KNIGHT = { x: 3, y: -2 };
const SINCE = 40;
const FLASH = 300;
/** The ticks a scene lists a beam on after the rules let it go, for these clauses (a painter knows no length of the scene's: it reads the item's own `keptUntil`). */
const KEPT = 6;
const FACING = 0.3;
/** The smoke as the rules list it on the tick `now` (cathedral_of_dawn.ts, smoke: `smoke`), under an Area of `area`. */
const smoke = (now: number, area = 1, over: Partial<WorldItem> = {}): WorldItem => ({
  kind: 'shape', id: 1, x: KNIGHT.x, y: KNIGHT.y, x2: KNIGHT.x, y2: KNIGHT.y, angle: 0, arc: 0, facing: 1, size2: 0,
  size: R * area, look: CATHEDRAL_LOOK, form: 'base', t: 1, value: 0, shape: 'circle', stateSince: SINCE, until: now, state: 'live', ...over,
} as WorldItem);
/** The beam `b` of the flash of the tick FLASH as the rules list it (star: `beam<b>@<tick>`, shapeBox): x, y the box's middle, x2, y2 the middle of its far short side, size its half width. */
const beam = (b: number, over: Partial<WorldItem> = {}, area = 1): WorldItem => {
  const a = FACING + b * STEP, l = LENGTH * area;
  return {
    kind: 'shape', id: 10 + b, x: KNIGHT.x + (Math.cos(a) * l) / 2, y: KNIGHT.y + (Math.sin(a) * l) / 2, x2: KNIGHT.x + Math.cos(a) * l, y2: KNIGHT.y + Math.sin(a) * l, angle: a, arc: 0, facing: 1, size2: 0,
    size: (WIDTH * area) / 2, look: CATHEDRAL_LOOK, form: 'base', t: 0, value: 0, shape: 'box', stateSince: FLASH, until: FLASH, state: 'live', ...over,
  } as WorldItem;
};
/** The same beam once the rules let it go, as a scene lists it on (src/contracts/world.ts: `endAt` the last tick it was in the rules' list, `keptUntil` the last tick the scene lists it): kept KEPT ticks after its flash. */
const gone = (b: number, area = 1): WorldItem => beam(b, { endAt: FLASH, keptUntil: FLASH + KEPT }, area);
/** The beam the next flash will be, in the phase `tell` (star: `tell<b>@<due>`). */
const tell = (b: number): WorldItem => beam(b, { id: 20 + b, state: 'tell', stateSince: FLASH - WINDUP, until: FLASH - 1 });
const line = (b: FrameBook = book) => {
  const l = weaponLines(b).find((x) => x.look === CATHEDRAL_LOOK);
  if (!l) throw new Error('no line for the Cathedral of Dawn');
  return l;
};
const lay = (it: WorldItem, now: number, over: Partial<WorldSink> = {}, b: FrameBook = book): Laid => { const s = sink(now, over); line(b).painter(it, s.sink); return s.laid; };
const near = (a: number, b: number, eps = 1e-9): boolean => Math.abs(a - b) <= eps;
const PALETTES = ['default', 'red_green', 'blue_yellow'];

it('centres first-sighted Cathedral smoke on the moving mount between ticks of its six-beam flash', () => {
  const row = fusionRow(CATHEDRAL_LOOK);
  const fx = weaponFixture(CATHEDRAL_LOOK, row.rank, row.form, { start: { level: 'LA6.3' } });
  const { state } = fx;
  const rider = state.rider;
  rider.prev = { x: rider.pos.x - .08, y: rider.pos.y + .04 };
  fx.modules.weapons.fire(state, fx.ctx);
  const scene = new SceneModel();
  scene.tick(state, []);
  for (const share of [.25, .75, 1]) {
    const list = scene.list(state, share);
    const knight = list.find(isKnight)!;
    const cast = list.filter(it => it.kind === 'shape' && it.look === CATHEDRAL_LOOK && it.state === 'live');
    const rays = cast.filter(it => it.shape === 'box');
    expect(rays).toHaveLength(BEAMS);
    const fog = cast.find(it => it.shape === 'circle')!;
    const [pic] = lay(fog, state.clock.tick + share).pics;
    expect(pic!.frame).toBe(CATHEDRAL_SMOKE);
    expect(pic!.x).toBeCloseTo(knight.x, 8);
    expect(pic!.y).toBeCloseTo(knight.y, 8);
    if (share === 1) for (const ray of rays) {
      expect(2*ray.x - ray.x2).toBeCloseTo(pic!.x, 8);
      expect(2*ray.y - ray.y2).toBeCloseTo(pic!.y, 8);
    }
  }
});
/** A part of a beam along the beam's own way from the knight: where it begins and ends (u0, u1) and how far its side lies from the beam's line (v). */
const along = (p: Part, it: WorldItem): { u0: number; u1: number; v: number } => {
  const a = it.angle ?? 0, dx = p.x - KNIGHT.x, dy = p.y - KNIGHT.y;
  const u = dx * Math.cos(a) + dy * Math.sin(a), v = Math.abs(-dx * Math.sin(a) + dy * Math.cos(a));
  return { u0: u - Math.abs(p.sx) / 2, u1: u + Math.abs(p.sx) / 2, v: v + Math.abs(p.sy) / 2 };
};
/** The ticks a beam is shown on: its flash, then every kept tick. */
const shown: [string, (b: number, area?: number) => WorldItem, number][] = [
  ['the flash\'s one tick', (b, area = 1) => beam(b, {}, area), FLASH],
  ...Array.from({ length: KEPT }, (_, i): [string, (b: number, area?: number) => WorldItem, number] => [`let go, tick ${i + 1} of ${KEPT}`, gone, FLASH + 1 + i]),
];
/** Every state of the look: [what, the item, the tick it is drawn on]. */
const every: [string, WorldItem, number][] = [
  ['the smoke on the tick the fusion is made', smoke(SINCE), SINCE],
  ['the smoke later', smoke(SINCE + 77), SINCE + 77],
  ['the largest smoke the rules can lay (the cap of Area)', smoke(SINCE + 500, AREA_CAP), SINCE + 500],
  ...shown.flatMap(([what, make, now]) => [0, 1, BEAMS - 1].map((b): [string, WorldItem, number] => [`beam ${b}, ${what}`, make(b), now])),
  ['a beam widened by the cap of Area, on its flash', beam(2, {}, AREA_CAP), FLASH],
  ['a beam widened by the cap of Area, let go', gone(2, AREA_CAP), FLASH + 3],
];

describe('the Cathedral of Dawn in the weapons\' register', () => {
  it('has one line, named by the fusion\'s id of the data, for every form; the plan\'s list of the weapons held down inside a danger mark names it ("and all six fusions", BALANCE-weapons.md l.1208): its painter says the word', () => {
    expect(weaponLines(none).filter((l) => l.look === CATHEDRAL_LOOK).length).toBe(1);
    expect(CATHEDRAL_LOOK).toBe('cathedral_of_dawn');
    expect(Object.keys(fusions)).toContain(CATHEDRAL_LOOK);
    expect(DIM_IN_MARK).toContain(CATHEDRAL_LOOK);
    expect(line().painter.dimInMark).toBe(true);
    expect(line().forms).toBeUndefined();
  });
  it('NO TAKE, ONE PART OF ONE FRAME: the Censer\'s own curls, their alpha untouched, in the colours the cut MEASURED on the fusion\'s icon (assets-src/fx-cathedral/cut.py); the part is sized for THE LARGEST SMOKE THE RULES CAN LAY (the smoke\'s radius by the cap of Area); the painter\'s two colours and its settings are the cut\'s', () => {
    expect(part.part).toBe(CATHEDRAL_PART);
    expect(part.frames.map((f) => `${part.part}/${f.name}`)).toEqual([CATHEDRAL_SMOKE]);
    expect(part.size.setting).toBe(CATHEDRAL_PART_SETTING);
    expect(CATHEDRAL_PART_SETTING).toBe('f_cathedral_smoke_radius_L');
    expect(part.size.times).toBe(settingNumber(CATHEDRAL_AREA_CAP_SETTING));
    expect(CATHEDRAL_AREA_CAP_SETTING).toBe('area_mult_cap');
    expect(near(cathedralPartRadiusL(), R * AREA_CAP)).toBe(true);
    expect(part.size.px).toBe(cut.smoke.rimPx);
    const sha = (path: string): string => createHash('sha256').update(readFileSync(join(ROOT, path))).digest('hex');
    // the files are the ones the cut wrote, and the Censer's frame is the one it was made from: a new cut of the Censer's curls turns this red until this part is cut again
    expect(sha(`assets-src/${CATHEDRAL_PART}/pieces/smoke.png`)).toBe(cut.smoke.fileSha256);
    expect(sha(cut.curls)).toBe(cut.curlsSha256);
    expect(sha(`assets-src/${CATHEDRAL_PART}/${cut.take}`)).toBe(cut.takeSha256);
    expect(cut.smoke.alphaAsTheCensers).toBe(true);
    expect(Number(cut.gold)).toBe(CATHEDRAL_CUT.gold);
    expect(Number(cut.pale)).toBe(CATHEDRAL_CUT.pale);
    // the ramp only brightens, channel by channel
    const ramp = cut.ramp.map((h) => Number(h));
    for (let i = 1; i < ramp.length; i++) for (const shift of [16, 8, 0]) expect((ramp[i]! >> shift) & 255, `step ${i}`).toBeGreaterThanOrEqual((ramp[i - 1]! >> shift) & 255);
  });
  it('THE SMOKE LIES ON THE GROUND AND THE BEAMS OVER THE BODIES, by the scene\'s own word (src/scenes/level/kinds.ts, SHAPES_ON_THE_GROUND; row O2110): the look\'s circle is a ground shape, under the bodies and under the ground looks\' one cap, its box is none', () => {
    expect(isGroundShape(CATHEDRAL_LOOK, 'circle')).toBe(true);
    expect(isGroundShape(CATHEDRAL_LOOK, 'box')).toBe(false);
  });
});

// THE CATHEDRAL OF DAWN HAS LEFT THE LIST OF LOOKS THAT WAIT (the lead's RULE 24 of Dec 9, 2026, 1:08 PM MT: "(1)
// YOU DECIDE INSIDE YOUR OWN PIECE by the kit and the plan: looks inside your files"; "(4) ... A question of yours
// still open with me that lies inside your piece: your own pick stands, build on it"; my record of 1:41 PM (5):
// "Each look leaves the list in one sha with its test and a sheet from the pack, as the Falcons did"). Its one
// frame, the smoke, stands in the shared pack since the sheets builder's f7e6cb2c; the beams are code alone. The
// scene lists the smoke's circle on the ground, under the bodies and under the ground looks' one cap, and the
// beams' boxes over the bodies (the clause THE SMOKE LIES ON THE GROUND, above). The smoke stays at the plan's cap
// (l.1211 names the Censer's smoke, and "From the Censer: smoke" is this one). A WORKING LOOK under the guard of
// the lead's fx20 (1:51 PM MT), never a finished one.
describe('the Cathedral of Dawn in the game\'s register', () => {
  const COMMON = (JSON.parse(readFileSync(join(ROOT, 'public/assets/common/pack.json'), 'utf8')) as { sheets: unknown[]; parts: Record<string, unknown>; frames: Record<string, { sheet: number; wL: number; hL: number; ax: number; ay: number }> });
  const packed: FrameBook = (name) => { const f = COMMON.frames[name]; return f ? { wL: f.wL, hL: f.hL, ax: f.ax, ay: f.ay } : null; };
  /** Every state of the look, and a beam in its tell (which lays nothing). */
  const states: [string, WorldItem, number][] = [...every, ['a beam in its tell', tell(0), FLASH - 2]];

  it('HAS LEFT THE LIST OF THE LOOKS THAT WAIT (one painter for every form, for the common pack): the game\'s register is handed the look\'s painter, it says the word of a look held down inside a danger mark (l.1208, "and all six fusions"), and it lays in every state of the smoke and of the star what this file\'s clauses measure: the smoke one picture and never the smoke of code, a beam parts of code and no picture', () => {
    expect(WAITS_ON_A_LOOK).not.toContain(CATHEDRAL_LOOK);
    const got = new Map<string, { pack: string; painter: WorldPainter }>();
    installEffects({ paint: (pack, kind, look, form, painter) => { got.set(`${kind}|${look}|${form}`, { pack, painter }); }, frameInfo: packed, ANY: '*' });
    const handed = got.get(`shape|${CATHEDRAL_LOOK}|*`);
    expect(handed).toBeDefined();
    expect([...got.keys()].filter((k) => k.startsWith(`shape|${CATHEDRAL_LOOK}|`))).toEqual([`shape|${CATHEDRAL_LOOK}|*`]);
    expect(handed!.pack).toBe(PACK);
    expect((handed!.painter as { dimInMark?: boolean }).dimInMark).toBe(true);
    for (const [what, it, now] of states) {
      const a = sink(now); handed!.painter(it, a.sink);
      expect(a.laid, what).toEqual(lay(it, now, {}, packed));
      if (it.shape === 'circle') {
        expect(a.laid.pics.map((p) => p.frame), what).toEqual([CATHEDRAL_SMOKE]);
        expect(a.laid.parts, what).toEqual([]);
      } else {
        expect(a.laid.pics, what).toEqual([]);
        expect(a.laid.parts.length > 0, what).toBe(it.state !== 'tell');
      }
    }
  });

  it('EVERY PICTURE IT LAYS STANDS IN THE COMMON PACK OF THIS TREE (public/assets/common/pack.json; no frame read from assets-src), on a sheet the pack names, and the pack is on the game\'s list: the smoke, and no other; as the pack\'s own script cuts it from its part', () => {
    const listed = (JSON.parse(readFileSync(join(ROOT, 'src/world/sheets/packs.json'), 'utf8')) as { packs: string[] }).packs;
    expect(listed).toContain(PACK);
    expect(COMMON.parts[CATHEDRAL_PART]).toBeDefined();
    const seen = new Set<string>();
    for (const [what, it, now] of states) {
      for (const pic of lay(it, now, {}, packed).pics) {
        seen.add(pic.frame);
        expect(COMMON.frames[pic.frame], `${what}: ${pic.frame}`).toBeDefined();
        expect(COMMON.sheets[COMMON.frames[pic.frame]!.sheet], `${what}: ${pic.frame}`).toBeDefined();
      }
    }
    expect([...seen]).toEqual([CATHEDRAL_SMOKE]);
    const f = COMMON.frames[CATHEDRAL_SMOKE]!, own = FRAMES.get(CATHEDRAL_SMOKE)!;
    expect([f.wL, f.hL, f.ax, f.ay].every((v, i) => near(v, [own.wL, own.hL, own.ax, own.ay][i]!, 1e-6))).toBe(true);
  });
});

describe('the Cathedral of Dawn\'s smoke', () => {
  it('IS ONE PICTURE ON THE RULES\' PLACE, AS LARGE AS THE CIRCLE THAT HITS (l.1129: "Smoke: radius 1.2 L"): laid once, about its middle, untinted, as paint and never added; the circle the curls end on is the item\'s own radius, at Area 1 and at the cap of Area', () => {
    for (const area of [1, 1.3, AREA_CAP]) {
      const l = lay(smoke(SINCE + 9, area), SINCE + 9);
      expect(l.parts, `${area}`).toEqual([]);
      expect(l.pics.length, `${area}`).toBe(1);
      const p = l.pics[0]!;
      expect(p.frame).toBe(CATHEDRAL_SMOKE);
      expect([p.x, p.y]).toEqual([KNIGHT.x, KNIGHT.y]);
      expect(p.tint).toBe(0xffffff);
      expect(p.add).toBe(false);
      const whole = FRAMES.get(CATHEDRAL_SMOKE)!;
      expect([p.ax, p.ay]).toEqual([whole.ax, whole.ay]);
      // the pack lays the part's circle (part.json, size.px: the circle the curls end on) on the radius the part is sized for; the picture
      // is laid at the item's radius over that radius, so that circle lies on the radius that hits; and no paint of the frame lies past it
      expect(near(p.sx / whole.wL, (R * area) / cathedralPartRadiusL()), `${area}`).toBe(true);
      expect(whole.wL / 2, `${area}`).toBeLessThanOrEqual(cathedralPartRadiusL() + 1e-9);
      expect(whole.hL / 2, `${area}`).toBeLessThanOrEqual(cathedralPartRadiusL() + 1e-9);
      expect(near(p.sy / p.sx, whole.hL / whole.wL), `${area}`).toBe(true);
    }
  });
  it('THE MIDDLE IS CLEAR AND NO CURL REACHES PAST THE CIRCLE (the Censer\'s own bounds, MEASURED again on this part\'s frame by its cut): no paint nearer the knight than the pick\'s share of the radius, none past the radius', () => {
    expect(cut.smoke.nearestPaintPx / cut.smoke.rimPx).toBeGreaterThanOrEqual(CATHEDRAL.clear);
    expect(cut.smoke.farthestPaintPx).toBeLessThanOrEqual(cut.smoke.rimPx);
  });
  it('NEVER OVER THE CAP OF A GROUND EFFECT (l.1211: "ground effects (Censer smoke, ...) never draw above this opacity anywhere"): at whole brightness the picture is laid at the pick\'s share of the plan\'s cap, read by name, on every tick, and never stronger', () => {
    expect(CATHEDRAL_MOST_SETTING).toBe('weapon_ground_alpha_max');
    expect(CATHEDRAL.under).toBeLessThanOrEqual(1);
    for (const now of [SINCE, SINCE + 1, SINCE + 59, SINCE + 600]) {
      const p = lay(smoke(now), now).pics[0]!;
      expect(near(p.alpha, CAP * CATHEDRAL.under), `${now}`).toBe(true);
      expect(p.alpha).toBeLessThanOrEqual(CAP);
    }
  });
  it('TURNS BY THE TICK ALONE, AND HOTTER THAN THE CENSER\'S (l.1128: "tighter and hotter"): once round in the pick\'s count of ITS OWN ticks of damage (f_cathedral_tick_s, by name), which is fewer ticks of the rules than the Censer\'s smoke takes; the same tick, the same turn', () => {
    expect(CATHEDRAL_TICK_SETTING).toBe('f_cathedral_tick_s');
    const round = cathedralTurnTicks();
    expect(round).toBe(ticksOf(settingNumber(CATHEDRAL_TICK_SETTING)) * CATHEDRAL.ticksATurn);
    expect(round).toBeLessThan(censerTurnTicks());
    const rot = (now: number): number => lay(smoke(now), now).pics[0]!.rot;
    expect(near(rot(SINCE + round) - rot(SINCE), TURN, 1e-9)).toBe(true);
    expect(near(rot(SINCE + round / 4) - rot(SINCE), TURN / 4, 1e-9)).toBe(true);
    expect(rot(SINCE + 1)).not.toBe(rot(SINCE));
    expect(rot(SINCE + 5)).toBe(rot(SINCE + 5));
  });
  it('let go by the rules (the fusion gone) it is nowhere: smoke is where the rules say and nowhere after', () => {
    expect(lay(smoke(SINCE + 30, 1, { endAt: SINCE + 30, keptUntil: SINCE + 36 }), SINCE + 33)).toEqual({ pics: [], parts: [] });
  });
});

describe('the Cathedral of Dawn\'s star of beams', () => {
  it('A TELL LAYS NOTHING (weapons.ts, notTell: a shape on the floor before a blow lands is danger\'s language, LEAD-RULINGS l.377): the beams the next flash will be are not drawn', () => {
    for (let b = 0; b < BEAMS; b++) for (const now of [FLASH - WINDUP, FLASH - 1]) expect(lay(tell(b), now), `${b} ${now}`).toEqual({ pics: [], parts: [] });
  });
  it('A BEAM IS LAID INSIDE THE RULES\' BOX AND NOWHERE ELSE (l.1129: "six beams 4.5 L long and 0.5 L wide"), by code alone: every part on the beam\'s own way, none before the knight, none past the box\'s far end, none wider than the box; on the flash\'s tick the widest is as wide as the box that hits and the beam ends on the box\'s far end', () => {
    for (const area of [1, AREA_CAP]) for (const [what, make, now] of shown) for (let b = 0; b < BEAMS; b++) {
      const it = make(b, area), l = lay(it, now);
      expect(l.pics, `${what} ${b}`).toEqual([]);
      expect(l.parts.length, `${what} ${b}`).toBeGreaterThan(0);
      for (const p of l.parts) {
        expect(near(p.rot, it.angle ?? 0), `${what} ${b}`).toBe(true);
        const at = along(p, it);
        expect(at.u0, `${what} ${b}`).toBeGreaterThanOrEqual(-1e-9);
        expect(at.u1, `${what} ${b}`).toBeLessThanOrEqual(LENGTH * area + 1e-9);
        expect(at.v, `${what} ${b}`).toBeLessThanOrEqual(it.size + 1e-9);
      }
    }
    for (let b = 0; b < BEAMS; b++) {
      const it = beam(b), l = lay(it, FLASH);
      expect(near(Math.max(...l.parts.map((p) => p.sy)), 2 * it.size), `${b}`).toBe(true);
      expect(near(Math.max(...l.parts.map((p) => along(p, it).u1)), LENGTH), `${b}`).toBe(true);
    }
  });
  it('RISES OUT OF NOTHING AT THE KNIGHT AND FALLS TO NOTHING AT ITS TIP: the part nearest the knight and the part at the far end of every layer are fades, and nothing is laid whole nearer the knight than the pick\'s share of the beam\'s length: the knight is not painted over, and no cut end stands in the air', () => {
    for (const [what, make, now] of shown) {
      const it = make(1), l = lay(it, now);
      const whole = l.parts.filter((p) => p.shape === 'box');
      const fades = l.parts.filter((p) => p.shape === 'fade');
      expect(whole.length + fades.length, what).toBe(l.parts.length);
      expect(fades.length, what).toBe(2 * whole.length);
      for (const p of whole) expect(along(p, it).u0, what).toBeGreaterThanOrEqual(LENGTH * CATHEDRAL.root - 1e-9);
      // each whole stretch has a fade before it that ends where it begins, and a fade after it that begins where it ends
      for (const p of whole) {
        const a = along(p, it);
        expect(fades.some((f) => f.sy === p.sy && f.colour === p.colour && near(along(f, it).u1, a.u0, 1e-9) && f.sx < 0), what).toBe(true);
        expect(fades.some((f) => f.sy === p.sy && f.colour === p.colour && near(along(f, it).u0, a.u1, 1e-9) && f.sx > 0), what).toBe(true);
      }
    }
  });
  it('FLASHES OUT AND IS CUT OFF QUICKLY (SOUND.md l.352: "Six rays of light flashing out at once: one short bright ... burst ..., cut off quickly"): whole on the flash\'s one tick; once the rules let it go every part is fainter tick by tick and narrower, the light leaves the knight outward (its near end further from him tick by tick, never past the pick\'s share of the length), and after the last kept tick nothing is laid', () => {
    const it0 = beam(0), first = lay(it0, FLASH);
    let before = { alpha: Math.max(...first.parts.map((p) => p.alpha)), wide: Math.max(...first.parts.map((p) => p.sy)), from: Math.min(...first.parts.map((p) => along(p, it0).u0)) };
    expect(near(before.from, 0)).toBe(true);
    for (let i = 1; i <= KEPT; i++) {
      const it = gone(0), l = lay(it, FLASH + i);
      const now = { alpha: Math.max(...l.parts.map((p) => p.alpha)), wide: Math.max(...l.parts.map((p) => p.sy)), from: Math.min(...l.parts.map((p) => along(p, it).u0)) };
      expect(now.alpha, `${i}`).toBeLessThan(before.alpha);
      expect(now.alpha, `${i}`).toBeGreaterThan(0);
      expect(now.wide, `${i}`).toBeLessThan(before.wide);
      expect(now.wide, `${i}`).toBeGreaterThanOrEqual(2 * it.size * CATHEDRAL.closeTo - 1e-9);
      expect(now.from, `${i}`).toBeGreaterThan(before.from);
      expect(now.from, `${i}`).toBeLessThanOrEqual(LENGTH * CATHEDRAL.leaves + 1e-9);
      before = now;
    }
    expect(lay(gone(0), FLASH + KEPT + 1)).toEqual({ pics: [], parts: [] });
  });
  it('THE SIX BEAMS ARE ONE BEAM SIX TIMES, turned with the facing (l.1130: "Fixed pattern, star, turned with the facing"): each lays the same parts, as long, as wide, as strong and of the same colours, each about its own way from the knight', () => {
    for (const [what, make, now] of shown) {
      const shape = (b: number) => { const it = make(b); return lay(it, now).parts.map((p) => { const a = along(p, it); return [p.shape, Math.round(a.u0 * 1e9), Math.round(a.u1 * 1e9), Math.round(p.sy * 1e9), p.colour, Math.round(p.alpha * 1e9)]; }); };
      for (let b = 1; b < BEAMS; b++) expect(shape(b), `${what} ${b}`).toEqual(shape(0));
    }
  });
});

describe('the Cathedral of Dawn, whole', () => {
  it('where the pack holds no frame of the Cathedral NOTHING of it is laid, no star alone: the look is whole or it waits, and the game draws as today', () => {
    for (const [what, it, now] of every) expect(lay(it, now, {}, none), what).toEqual({ pics: [], parts: [] });
  });
  it('a shape the rules do not lay for the look lays nothing, nor a circle or a box of no size', () => {
    expect(lay(smoke(SINCE + 3, 1, { shape: 'sector' } as Partial<WorldItem>), SINCE + 3)).toEqual({ pics: [], parts: [] });
    expect(lay(smoke(SINCE + 3, 1, { size: 0 }), SINCE + 3)).toEqual({ pics: [], parts: [] });
    expect(lay(beam(0, { size: 0 }), FLASH)).toEqual({ pics: [], parts: [] });
    expect(lay(beam(0, { x: KNIGHT.x, y: KNIGHT.y, x2: KNIGHT.x, y2: KNIGHT.y }), FLASH)).toEqual({ pics: [], parts: [] });
  });
  it('NEVER THE DANGER COLOUR (l.1212): every coded part is laid in one of the two colours the cut MEASURED on the icon, none a colour of any of the three danger palettes; the picture is laid untinted', () => {
    const danger = PALETTES.flatMap((name) => { const p = dangerPalette(name); return [p.rim, p.core, p.fill, p.bright]; });
    for (const [what, it, now] of every) {
      const l = lay(it, now);
      for (const p of l.parts) { expect(danger, what).not.toContain(p.colour); expect([CATHEDRAL_CUT.gold, CATHEDRAL_CUT.pale], what).toContain(p.colour); }
      for (const p of l.pics) expect(p.tint, what).toBe(0xffffff);
    }
    for (const c of [CATHEDRAL_CUT.gold, CATHEDRAL_CUT.pale]) expect(danger).not.toContain(c);
    for (const h of cut.ramp) expect(danger).not.toContain(Number(h));
  });
  it('answers to the player\'s Effect brightness, the smoke and the beams alike (l.1209: light and smoke, no iron): at half, every picture and every part at half its strength, nothing else changed; at nought nothing is laid', () => {
    for (const [what, it, now] of every) {
      const whole = lay(it, now, { brightnessPct: 100 }), half = lay(it, now, { brightnessPct: 50 });
      expect(whole.pics.length + whole.parts.length, what).toBeGreaterThan(0);
      expect(half.pics.length, what).toBe(whole.pics.length);
      expect(half.parts.length, what).toBe(whole.parts.length);
      half.pics.forEach((p, i) => { const w = whole.pics[i]!; expect(near(p.alpha, w.alpha / 2), what).toBe(true); expect({ ...p, alpha: 0 }, what).toEqual({ ...w, alpha: 0 }); });
      half.parts.forEach((p, i) => { const w = whole.parts[i]!; expect(near(p.alpha, w.alpha / 2), what).toBe(true); expect({ ...p, alpha: 0 }, what).toEqual({ ...w, alpha: 0 }); });
      expect(lay(it, now, { brightnessPct: 0 }), what).toEqual({ pics: [], parts: [] });
    }
  });
  it('lays NO ADDED LIGHT: under the player\'s Flashing reduced and off it lays what it lays under on (GAME-PLAN-settings.md l.36; the lead, Dec 6, 2026: the light is not laid, the paint stays; this is all paint)', () => {
    for (const [what, it, now] of every) {
      const on = lay(it, now, { flashing: 'on' } as Partial<WorldSink>);
      for (const p of on.pics) expect(p.add, what).toBe(false);
      for (const word of ['reduced', 'off']) expect(lay(it, now, { flashing: word } as Partial<WorldSink>), `${what} ${word}`).toEqual(on);
    }
  });
  it('NEVER LARGER THAN ITS FILE: the smoke is never drawn wider or higher than the pack holds its frame, the largest smoke the rules can lay among them, and nothing is laid stronger than whole', () => {
    const whole = FRAMES.get(CATHEDRAL_SMOKE)!;
    for (const [what, it, now] of every) {
      const l = lay(it, now);
      for (const p of l.pics) {
        expect(Math.abs(p.sx), what).toBeLessThanOrEqual(whole.wL + 1e-9);
        expect(Math.abs(p.sy), what).toBeLessThanOrEqual(whole.hL + 1e-9);
        expect(p.alpha, what).toBeLessThanOrEqual(1);
      }
      for (const p of l.parts) expect(p.alpha, what).toBeLessThanOrEqual(1);
    }
    expect(near(lay(smoke(SINCE + 500, AREA_CAP), SINCE + 500).pics[0]!.sx, whole.wL)).toBe(true);
  });
  it('reads the item and the tick and nothing else: the same item on the same tick lays the same', () => {
    for (const [what, it, now] of every) expect(lay(it, now), what).toEqual(lay(it, now));
  });
});
