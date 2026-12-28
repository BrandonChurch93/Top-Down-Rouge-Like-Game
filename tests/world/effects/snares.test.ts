// THE IRON SNARES AND THE MAW OF THE PIT (game-plan/BALANCE-weapons.md l.603 to l.640, Weapon 10: "Traps dropped
// behind the knight root and Bleed what steps in. Maw of the Pit places four snares in a ring round the knight
// that pull foes in and bite three times."; l.134, its timing: "armed 0.30 s after landing", "a snap is live for
// 0.10 s"; game-plan/GAME-PLAN-catalogue.md l.23: "Toothed iron traps left in the rider's wake.", the picture
// WE4-3; l.188, the Maw of the Pit; game-plan/SOUND.md l.303 to l.307, W029 to W033: the drop and the arming, the
// snap, an unsprung snare going, the Maw's pull, its bite).
// THE LEAD'S ORDER of Dec 9, 2026, 3:57 AM MT: "the look BUILT as your line on your own head ..., a failing test
// first for each rule the look must hold"; the rules he names: BALANCE-weapons.md l.1208 to l.1211 (l.1211:
// "ground effects (Censer smoke, Plague Mire pools, snares, Fireball scorch) never draw above this opacity
// anywhere, so a ground danger mark under them reads"; l.1208 does NOT name the Iron Snares), l.1212 (never the
// danger colour); "Each new look goes on the list of looks that wait on my look and rides in no round before it".
// What the painter lays for the rules' one circle of the look `iron_snares` (src/sim/weapons/iron_snares.ts,
// `snare<n>`): waiting, its radius the circle that springs it, in the phase `tell` until it arms and `armed`
// after; sprung, its radius the circle that bites, live until its last bite and its pull are through.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import mawCut from '../../../assets-src/fx-maw/pieces/index.json';
import mawPart from '../../../assets-src/fx-maw/part.json';
import snareCut from '../../../assets-src/fx-snare/pieces/index.json';
import snarePart from '../../../assets-src/fx-snare/part.json';
import { ROOT, buildPart, readPart, sharpest } from '../../../pipeline/art/pack.mjs';
import type { WorldItem, WorldPainter, WorldSink } from '../../../src/contracts/world';
import { proseNumber, settingNumber, settingNumbers, weapons } from '../../../src/data/index';
import { ticksOf } from '../../../src/sim/contract/ticks';
import { PACK, WAITS_ON_A_LOOK, installEffects, weaponLines } from '../../../src/world/effects/index';
import { MAW_CUT, MAW_FORM, MAW_FRAME, MAW_PART, MAW_PART_SETTING, SNARES, SNARE_CUT, SNARE_FRAME, SNARE_LOOK, SNARE_PART, SNARE_PART_SETTING } from '../../../src/world/effects/snares';
import type { FrameBook } from '../../../src/world/effects/steel';
import { DIM_IN_MARK } from '../../../src/world/effects/weapons';
import { dangerPalette } from '../../../src/world/marks/numbers';
import { SceneModel } from '../../../src/scenes/level/model';
import { bodyId, enemies } from '../../../src/sim/enemies/index';
import { weapons as combat } from '../../../src/sim/weapons/index';
import { checkRows, ridden, runWhile, weaponFixture } from '../../sim/weapons/helper';

// The time limit of this file's tests is a named number of its own (the lead's rule of Dec 4, 2026, 1:22 AM MT: none stands on vitest's own).
const OWN_LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: OWN_LIMIT_MS });

type Pic = { frame: string; x: number; y: number; sx: number; sy: number; rot: number; tint: number; alpha: number; ax: number | undefined; ay: number | undefined; add: boolean };
type Part = { shape: string; x: number; y: number; sx: number; sy: number; rot: number; colour: number; alpha: number; p0: number | undefined; p1: number | undefined };
type Laid = { pics: Pic[]; parts: Part[] };
function sink(now: number, over: Partial<WorldSink> = {}): { laid: Laid; sink: WorldSink } {
  const laid: Laid = { pics: [], parts: [] };
  return {
    laid,
    sink: {
      now,
      add: (shape, x, y, sx, sy, rot, colour, alpha, p0, p1) => { laid.parts.push({ shape, x, y, sx, sy, rot, colour, alpha, p0, p1 }); },
      picture: (frame, x, y, sx, sy, rot, tint, alpha, ax, ay, add) => { laid.pics.push({ frame, x, y, sx, sy, rot, tint, alpha, ax, ay, add: add === true }); },
      ...over,
    } as WorldSink,
  };
}
// The frames of the look's two parts as the pack's own script makes them (pipeline/art/pack.mjs), not as this file thinks they are.
const FRAMES = (() => {
  const all = new Map<string, { wL: number; hL: number; ax: number; ay: number }>();
  for (const part of [SNARE_PART, MAW_PART]) {
    const read = readPart(join(ROOT, 'assets-src', part)) as { part: unknown; faults: string[] };
    if (read.faults.length) throw new Error(read.faults.join('; '));
    for (const f of (buildPart(read.part, sharpest().pxPerL) as { frames: { key: string; wL: number; hL: number; ax: number; ay: number }[] }).frames) all.set(f.key, { wL: f.wL, hL: f.hL, ax: f.ax, ay: f.ay });
  }
  return all;
})();
const book: FrameBook = (name) => FRAMES.get(name) ?? null;
/** The pack that holds the trap and not the Maw's own jaws. */
const trapOnly: FrameBook = (name) => (name.startsWith(`${MAW_PART}/`) ? null : book(name));
const none: FrameBook = () => null;

const TRIGGER = settingNumber('w_snares_trigger_radius_L');
const SNAP = settingNumbers('w_snares_snap_radius_L')[0]!;
const JAWS = settingNumber('w_snares_snap_radius_L_evolved');
const ARM = ticksOf(proseNumber('w_snares_armed_after_s'));
const LIFE = ticksOf(settingNumber('w_snares_armed_s'));
const HIT = ticksOf(settingNumber('w_snares_hit_s'));
const GAP = ticksOf(settingNumber('w_snares_bite_gap_s_evolved'));
const BITES = settingNumber('w_snares_bites_evolved');
const PULL = ticksOf(proseNumber('w_snares_pull_s_evolved'));
const PULL_R = settingNumber('w_snares_pull_radius_L_evolved');
const MOST = settingNumber('weapon_ground_alpha_max');
/** The ticks a sprung Maw is live (src/sim/weapons/iron_snares.ts, spring: its last bite and its pull through). */
const MAW_SPAN = Math.max((BITES - 1) * GAP + HIT, PULL);
const BORN = 500;
const ARMED_AT = BORN + ARM;
const AT = { x: 7, y: 4 };
const KNIGHT = { x: 5, y: 6 };
const KEPT = 12;
const snare = (over: Partial<WorldItem>): WorldItem => ({
  kind: 'shape', id: 3, x: AT.x, y: AT.y, x2: KNIGHT.x, y2: KNIGHT.y, size: TRIGGER, size2: 0, angle: 0, arc: 0, facing: 1,
  look: SNARE_LOOK, form: 'base', t: 0, value: 0, shape: 'circle', stateSince: BORN, until: ARMED_AT + LIFE - 1, state: 'armed', ...over,
} as WorldItem);
/** A waiting snare as the rules list it on the tick `now`: a tell until it arms, armed after. */
const waiting = (now: number, over: Partial<WorldItem> = {}): WorldItem => snare({ state: now < ARMED_AT ? 'tell' : 'armed', ...over });
/** A sprung snare: the circle that bites, live from the tick it sprang for the ticks of its form. */
const SPRUNG = ARMED_AT + 200;
const sprung = (over: Partial<WorldItem> = {}): WorldItem => snare({ state: 'live', size: SNAP, until: SPRUNG + HIT - 1, ...over });
const maw = (over: Partial<WorldItem> = {}): WorldItem => snare({ form: MAW_FORM, state: 'live', size: JAWS, until: SPRUNG + MAW_SPAN - 1, ...over });
const line = (b: FrameBook = book) => {
  const l = weaponLines(b).find((x) => x.look === SNARE_LOOK);
  if (!l) throw new Error('no line for the Iron Snares');
  return l;
};
const lay = (it: WorldItem, now: number, over: Partial<WorldSink> = {}, b: FrameBook = book): Laid => { const s = sink(now, over); line(b).painter(it, s.sink); return s.laid; };
const near = (a: number, b: number, eps = 1e-9): boolean => Math.abs(a - b) <= eps;
const PALETTES = ['default', 'red_green', 'blue_yellow'];
/**
 * The radius the paint of a picture stands inside, as it is laid: the farthest paint of any strength from the
 * frame's anchor as its cut MEASURED it (pieces/index.json, farthestPaintPx, a share of the part's radius), by
 * the share of its frame the picture is drawn at.
 */
const radiusOf = (p: Pic): number => {
  const whole = FRAMES.get(p.frame)!;
  const [r, cut] = p.frame === MAW_FRAME ? [JAWS, mawCut] : [TRIGGER, snareCut];
  return ((r * cut.farthestPaintPx) / cut.partRadiusPx) * Math.max(Math.abs(p.sx) / whole.wL, Math.abs(p.sy) / whole.hL);
};
/**
 * How strongly the floor at a place is painted over by all that was laid, the parts over each other as a screen
 * lays them. A picture counts as its part's whole circle at its strength (more than its paint, never less).
 */
function over(l: Laid, x: number, y: number): number {
  let bare = 1;
  for (const p of l.pics) if (Math.hypot(x - p.x, y - p.y) <= radiusOf(p)) bare *= 1 - p.alpha;
  for (const p of l.parts) {
    const dx = x - p.x, dy = y - p.y;
    const c = Math.cos(-p.rot), s = Math.sin(-p.rot);
    const lx = dx * c - dy * s, ly = dx * s + dy * c;
    if (p.shape === 'fade') {
      const u = lx / p.sx, v = ly / p.sy;
      if (Math.abs(u) <= 0.5 && Math.abs(v) <= 0.5) bare *= 1 - p.alpha * (0.5 - u);
    } else if (p.shape === 'sector') {
      const r = Math.hypot(lx, ly) / p.sx;
      if (r <= 1 && r >= (p.p1 ?? 0) && Math.abs(Math.atan2(ly, lx)) <= (p.p0 ?? 0)) bare *= 1 - p.alpha;
    } else throw new Error(`a shape this file cannot weigh: ${p.shape}`);
  }
  return 1 - bare;
}
/** The farthest any coded part reaches from the snare's place. */
const reach = (l: Laid): number => Math.max(0, ...l.parts.map((p) => (p.shape === 'sector' ? Math.hypot(p.x - AT.x, p.y - AT.y) + Math.abs(p.sx) : Math.hypot(p.x - AT.x, p.y - AT.y) + Math.hypot(p.sx, p.sy) / 2)));
/** Every state of both forms: [what, the item, the tick it is drawn on]. */
const every: [string, WorldItem, number][] = [
  ['landing', waiting(BORN + 1), BORN + 1],
  ['the last tick before it arms', waiting(ARMED_AT - 1), ARMED_AT - 1],
  ['armed', waiting(ARMED_AT + 40), ARMED_AT + 40],
  ['unsprung, let go', waiting(ARMED_AT + LIFE, { endAt: ARMED_AT + LIFE - 1, keptUntil: ARMED_AT + LIFE - 1 + KEPT }), ARMED_AT + LIFE + 2],
  ['the snap, its first tick', sprung(), SPRUNG],
  ['the snap, its last tick', sprung(), SPRUNG + HIT - 1],
  ['the snap, let go', sprung({ endAt: SPRUNG + HIT - 1, keptUntil: SPRUNG + HIT - 1 + KEPT }), SPRUNG + HIT + 3],
  ['the Maw landing', waiting(BORN + 2, { form: MAW_FORM }), BORN + 2],
  ['the Maw armed', waiting(ARMED_AT + 9, { form: MAW_FORM }), ARMED_AT + 9],
  ['the Maw, first bite', maw(), SPRUNG],
  ['the Maw, between two bites', maw(), SPRUNG + HIT + 2],
  ['the Maw, second bite', maw(), SPRUNG + GAP + 1],
  ['the Maw, last tick', maw(), SPRUNG + MAW_SPAN - 1],
  ['the Maw, let go', maw({ endAt: SPRUNG + MAW_SPAN - 1, keptUntil: SPRUNG + MAW_SPAN - 1 + KEPT }), SPRUNG + MAW_SPAN + 2],
  ['the Maw with more Area', maw({ size: JAWS * 1.5 }), SPRUNG + 2],
  ['the snap with more Area', sprung({ size: SNAP * 1.5 }), SPRUNG + HIT - 1],
];

describe('the Iron Snares in the weapons\' register', () => {
  it('has one line, named by the weapon\'s id of the data, for every form; the plan\'s list of the weapons held down inside a danger mark does NOT name it (BALANCE-weapons.md l.1208): its painter does not say the word', () => {
    expect(weaponLines(none).filter((l) => l.look === SNARE_LOOK).length).toBe(1);
    expect(SNARE_LOOK).toBe('iron_snares');
    expect(Object.keys(weapons)).toContain(SNARE_LOOK);
    expect(DIM_IN_MARK).not.toContain(SNARE_LOOK);
    expect('dimInMark' in line().painter).toBe(false);
    expect(line().forms).toBeUndefined();
  });
  it('NO TAKE: the trap and the Maw\'s jaws are cut by script from the weapon\'s own two icons (assets-src/fx-snare/cut.py, assets-src/fx-maw/cut.py: the bytes and the box of the items\' recipe), each part cut for a radius of the data by name, all its paint inside that circle', () => {
    const recipe = JSON.parse(readFileSync(join(ROOT, 'assets-src/items/recipe.json'), 'utf8')) as { items?: { id: string; box: number[] | null; sha256: string }[] } | { id: string; box: number[] | null; sha256: string }[];
    const items = Array.isArray(recipe) ? recipe : recipe.items!;
    for (const [cut, part, id, name, setting] of [[snareCut, snarePart, 'iron_snares', SNARE_PART, SNARE_PART_SETTING], [mawCut, mawPart, 'evolved_maw_of_the_pit', MAW_PART, MAW_PART_SETTING]] as const) {
      const item = items.find((i) => i.id === id)!;
      expect(cut.item).toBe(id);
      expect(cut.sha256).toBe(item.sha256);
      expect(cut.box).toEqual(item.box);
      expect(part.part).toBe(name);
      expect(part.pack).toBe('common');
      expect(part.size.setting).toBe(setting);
      expect(part.size.px).toBe(cut.partRadiusPx);
      expect(cut.farthestPaintPx).toBeLessThanOrEqual(cut.partRadiusPx);
      expect(part.frames.map((f) => `${name}/${f.name}`)).toEqual([name === SNARE_PART ? SNARE_FRAME : MAW_FRAME]);
    }
    expect(SNARE_PART_SETTING).toBe('w_snares_trigger_radius_L');
    expect(MAW_PART_SETTING).toBe('w_snares_snap_radius_L_evolved');
    expect(SNARE_CUT.pale).toBe(Number(snareCut.paleIron));
    expect(SNARE_CUT.dark).toBe(Number(snareCut.darkIron));
    expect(MAW_CUT.ember).toBe(Number(mawCut.ember));
  });
  it('where the pack holds no frame of the trap NOTHING is laid, in any state of either form; where it holds the trap and not the Maw\'s jaws, the Maw wears the trap', () => {
    for (const [what, it, now] of every) expect(lay(it, now, {}, none), what).toEqual({ pics: [], parts: [] });
    for (const [what, it, now] of every) {
      const l = lay(it, now, {}, trapOnly);
      expect(l.pics.map((p) => p.frame), what).toEqual([SNARE_FRAME]);
    }
  });
  it('a shape the rules do not lay for a snare lays nothing, nor a circle of no size', () => {
    expect(lay(waiting(ARMED_AT + 3, { shape: 'box' }), ARMED_AT + 3)).toEqual({ pics: [], parts: [] });
    expect(lay(waiting(ARMED_AT + 3, { size: 0 }), ARMED_AT + 3)).toEqual({ pics: [], parts: [] });
  });
});

// THE IRON SNARES HAVE LEFT THE LIST OF LOOKS THAT WAIT, base and the Maw of the Pit together (the lead's RULE 24
// of Dec 9, 2026, 1:08 PM MT: "(1) YOU DECIDE INSIDE YOUR OWN PIECE by the kit and the plan: looks inside your
// files"; "(4) ... A question of yours still open with me that lies inside your piece: your own pick stands, build
// on it"; my record of 1:41 PM (5): "Each look leaves the list in one sha with its test and a sheet from the
// pack, as the Falcons did"). The two parts stand in the shared pack since the sheets builder's f7e6cb2c. The
// iron stays at the plan's cap (l.1211 names the snares: the cap is the plan's, not mine). A WORKING LOOK under
// the guard of the lead's fx20 (1:51 PM MT), never a finished one.
describe('the Iron Snares in the game\'s register', () => {
  const COMMON = (JSON.parse(readFileSync(join(ROOT, 'public/assets/common/pack.json'), 'utf8')) as { sheets: unknown[]; parts: Record<string, unknown>; frames: Record<string, { sheet: number; wL: number; hL: number; ax: number; ay: number }> });
  const packed: FrameBook = (name) => { const f = COMMON.frames[name]; return f ? { wL: f.wL, hL: f.hL, ax: f.ax, ay: f.ay } : null; };

  it('HAS LEFT THE LIST OF THE LOOKS THAT WAIT, base and evolved together (one painter for every form, for the common pack): the game\'s register is handed the look\'s painter, it does not say the word of a look held down in a mark, and it lays in every state of both forms what this file\'s clauses measure', () => {
    expect(WAITS_ON_A_LOOK).not.toContain(SNARE_LOOK);
    const got = new Map<string, { pack: string; painter: WorldPainter }>();
    installEffects({ paint: (pack, kind, look, form, painter) => { got.set(`${kind}|${look}|${form}`, { pack, painter }); }, frameInfo: packed, ANY: '*' });
    const handed = got.get(`shape|${SNARE_LOOK}|*`);
    expect(handed).toBeDefined();
    expect([...got.keys()].filter((k) => k.startsWith(`shape|${SNARE_LOOK}|`))).toEqual([`shape|${SNARE_LOOK}|*`]);
    expect(handed!.pack).toBe(PACK);
    expect('dimInMark' in handed!.painter).toBe(false);
    for (const [what, it, now] of every) {
      const a = sink(now); handed!.painter(it, a.sink);
      expect(a.laid, what).toEqual(lay(it, now, {}, packed));
      expect(a.laid.pics.length, what).toBe(1);
    }
  });

  it('EVERY PICTURE IT LAYS STANDS IN THE COMMON PACK OF THIS TREE (public/assets/common/pack.json; no frame read from assets-src), on a sheet the pack names, and the pack is on the game\'s list: the trap and the Maw\'s jaws, and no other; each as the pack\'s own script cuts it from its part', () => {
    const listed = (JSON.parse(readFileSync(join(ROOT, 'src/world/sheets/packs.json'), 'utf8')) as { packs: string[] }).packs;
    expect(listed).toContain(PACK);
    for (const part of [SNARE_PART, MAW_PART]) expect(COMMON.parts[part], part).toBeDefined();
    const seen = new Set<string>();
    for (const [what, it, now] of every) {
      const laid = lay(it, now, {}, packed);
      expect(laid.pics.length, what).toBe(1);
      for (const pic of laid.pics) {
        seen.add(pic.frame);
        expect(COMMON.frames[pic.frame], `${what}: ${pic.frame}`).toBeDefined();
        expect(COMMON.sheets[COMMON.frames[pic.frame]!.sheet], `${what}: ${pic.frame}`).toBeDefined();
      }
    }
    expect([...seen].sort()).toEqual([SNARE_FRAME, MAW_FRAME].sort());
    for (const frame of [SNARE_FRAME, MAW_FRAME]) {
      const f = COMMON.frames[frame]!, own = FRAMES.get(frame)!;
      expect([f.wL, f.hL, f.ax, f.ay].every((v, i) => near(v, [own.wL, own.hL, own.ax, own.ay][i]!, 1e-6)), frame).toBe(true);
    }
  });
});

describe('a waiting snare', () => {
  it('fits both painted irons to the trigger rather than the larger bite, with no coded shape', () => {
    for (const [form, frame] of [['base', SNARE_FRAME], [MAW_FORM, MAW_FRAME]] as const) {
      const l = lay(waiting(ARMED_AT + 30, { form }), ARMED_AT + 30);
      expect(l.parts, form).toEqual([]);
      expect(l.pics.length, form).toBe(1);
      const p = l.pics[0]!, whole = FRAMES.get(frame)!;
      expect(p.frame).toBe(frame);
      expect([p.x, p.y]).toEqual([AT.x, AT.y]);
      const scale = frame === MAW_FRAME ? TRIGGER/JAWS : 1;
      expect(near(Math.abs(p.sx), whole.wL*scale) && near(p.sy, whole.hL*scale), form).toBe(true);
      expect(radiusOf(p)).toBeLessThanOrEqual(TRIGGER);
      expect([p.ax, p.ay]).toEqual([whole.ax, whole.ay]);
      expect(p.rot).toBe(0);
      expect(p.tint).toBe(0xffffff);
    }
  });
  it('LANDS AND ARMS over the rules\' own tell (l.134: "armed 0.30 s after landing"; SOUND.md l.303, W029: a clank, then two clicks as its spring locks): it is laid from its first tick, never stronger than on the tick before it arms, and until it arms it stands at the pick\'s share of an armed trap\'s strength; armed, it stands whole at the plan\'s most of a ground effect', () => {
    const armed = lay(waiting(ARMED_AT), ARMED_AT).pics[0]!;
    expect(near(armed.alpha, MOST)).toBe(true);
    let last = 0;
    for (let now = BORN; now < ARMED_AT; now++) {
      const l = lay(waiting(now), now);
      expect(l.pics.length, `${now}`).toBe(1);
      const p = l.pics[0]!;
      expect(p.alpha, `${now}`).toBeGreaterThan(0);
      expect(p.alpha, `${now}`).toBeGreaterThanOrEqual(last);
      expect(p.alpha, `${now}`).toBeLessThanOrEqual(MOST * SNARES.unarmed + 1e-9);
      // it comes down onto its place: over the rules' place or above it, and on it before it arms
      expect(p.x).toBe(AT.x);
      expect(p.y, `${now}`).toBeLessThanOrEqual(AT.y);
      last = p.alpha;
    }
    expect(near(last, MOST * SNARES.unarmed)).toBe(true);
    expect(SNARES.unarmed).toBeLessThan(1);
    expect(lay(waiting(ARMED_AT - 1), ARMED_AT - 1).pics[0]!.y).toBe(AT.y);
    expect(lay(waiting(BORN), BORN).pics[0]!.y).toBeLessThan(AT.y);
  });
  it('one that was not sprung GOES (SOUND.md l.305, W031): let go by the rules it thins evenly to nothing over the time the scene lists it on, open as it stood, and is not laid after', () => {
    const endAt = ARMED_AT + LIFE - 1;
    const gone = (now: number): Laid => lay(waiting(now, { state: 'armed', endAt, keptUntil: endAt + KEPT }), now);
    let last = MOST;
    for (let now = endAt + 1; now <= endAt + KEPT; now++) {
      const p = gone(now).pics[0]!;
      expect(p.alpha, `${now}`).toBeLessThan(last);
      expect(p.alpha, `${now}`).toBeGreaterThan(0);
      expect(near(p.sy, FRAMES.get(SNARE_FRAME)!.hL), `${now}`).toBe(true);
      last = p.alpha;
    }
    expect(gone(endAt + KEPT + 1)).toEqual({ pics: [], parts: [] });
  });
});

describe('the snap', () => {
  it('THE JAWS SHUT on the tick it springs and stay shut: the trap\'s picture at the pick\'s share of its height, on its place, at the plan\'s most', () => {
    for (const now of [SPRUNG, SPRUNG + HIT - 1]) {
      const p = lay(sprung(), now).pics[0]!, whole = FRAMES.get(SNARE_FRAME)!;
      expect(p.frame).toBe(SNARE_FRAME);
      expect([p.x, p.y]).toEqual([AT.x, AT.y]);
      expect(near(p.sy, whole.hL * SNARES.shut), `${now}`).toBe(true);
      expect(near(Math.abs(p.sx), whole.wL), `${now}`).toBe(true);
      expect(near(p.alpha, MOST), `${now}`).toBe(true);
    }
    expect(SNARES.shut).toBeLessThan(1);
    expect(SNARES.shut).toBeGreaterThan(0);
  });
  it('shows the entire snap on every damaging tick while the iron splinters travel outward', () => {
    let last = 0;
    for (let k = 0; k < HIT; k++) {
      const l = lay(sprung(), SPRUNG + k);
      expect(l.parts.length, `${k}`).toBeGreaterThan(0);
      expect(l.parts.filter(p => p.shape === 'sector').map(p => p.sx)).toEqual(Array(SNARES.spokes).fill(SNAP));
      const r = reach({ pics: [], parts: l.parts.filter(p => p.shape === 'fade') });
      expect(r, `${k}`).toBeGreaterThan(last);
      expect(r, `${k}`).toBeLessThanOrEqual(SNAP * 1.02);
      last = r;
      // no stroke inside the circle the trap stands in: the iron is not painted over
      for (const p of l.parts) expect(over({ pics: [], parts: [p] }, AT.x, AT.y), `${k}`).toBe(0);
    }
    expect(last).toBeGreaterThan(SNAP * 0.95);
    const wide = lay(sprung({ size: SNAP * 1.5 }), SPRUNG + HIT - 1);
    expect(reach(wide)).toBeGreaterThan(SNAP * 1.5 * 0.95);
    expect(reach(wide)).toBeLessThanOrEqual(SNAP * 1.5 * 1.02);
  });
  it('NEVER A CLOSED RING AND NO GLOW ON THE FLOOR (game-plan/LEAD-RULINGS.md l.377: a closed loop and a glow on the floor are danger\'s alone): the burst is strokes and wedges with bare floor between them on every circle about the trap, no round shape is laid, and no picture is laid as added light', () => {
    for (const [what, it, now] of every) {
      const l = lay(it, now);
      for (const p of l.parts) expect(['fade', 'sector'], what).toContain(p.shape);
      for (const p of l.parts) if (p.shape === 'sector') expect(p.p0!, what).toBeLessThan(Math.PI / 4);
      for (const p of l.pics) expect(p.add, what).toBe(false);
      if (l.parts.length === 0) continue;
      const far = reach(l), from = Math.max(...l.pics.map(radiusOf));
      for (let k = 1; k < 10; k++) {
        const r = from + ((far - from) * k) / 10;
        let bare = 0;
        for (let a = 0; a < 720; a++) if (over({ pics: [], parts: l.parts }, AT.x + Math.cos((a * Math.PI) / 360) * r, AT.y + Math.sin((a * Math.PI) / 360) * r) === 0) bare++;
        // at the least a quarter of every such circle is bare floor
        expect(bare, `${what} ${k}`).toBeGreaterThanOrEqual(180);
      }
    }
  });
  it('GOES OUT once the rules let it go: the shut trap and its burst thin evenly to nothing over the time the scene lists them on, and nothing is laid after', () => {
    const endAt = SPRUNG + HIT - 1;
    const gone = (now: number): Laid => lay(sprung({ endAt, keptUntil: endAt + KEPT }), now);
    const live = lay(sprung(), endAt);
    let last = MOST;
    for (let now = endAt + 1; now <= endAt + KEPT; now++) {
      const l = gone(now);
      expect(l.pics[0]!.alpha, `${now}`).toBeLessThan(last);
      expect(near(l.pics[0]!.sy, FRAMES.get(SNARE_FRAME)!.hL * SNARES.shut), `${now}`).toBe(true);
      expect(l.parts.length, `${now}`).toBe(live.parts.length);
      l.parts.forEach((p, i) => expect(p.alpha, `${now} ${i}`).toBeLessThan(live.parts[i]!.alpha));
      last = l.pics[0]!.alpha;
    }
    expect(gone(endAt + KEPT + 1)).toEqual({ pics: [], parts: [] });
  });
});

describe('the Maw of the Pit', () => {
  it('BITES THREE TIMES (l.623, `w_snares_bites_evolved`, `w_snares_bite_gap_s_evolved`; SOUND.md l.307, W033): its jaws are shut for the live ticks of each bite and open between two bites, by the rules\' own ticks', () => {
    const whole = FRAMES.get(MAW_FRAME)!;
    let shuts = 0, was = false;
    for (let k = 0; k < MAW_SPAN; k++) {
      const p = lay(maw(), SPRUNG + k).pics[0]!;
      expect(p.frame).toBe(MAW_FRAME);
      const biting = k % GAP < HIT && Math.floor(k / GAP) < BITES;
      expect(near(p.sy, whole.hL * TRIGGER/JAWS * (biting ? SNARES.shut : 1)), `${k}`).toBe(true);
      expect(lay(maw(), SPRUNG+k).parts.some(part => part.shape === 'sector')).toBe(biting);
      if (biting && !was) shuts++;
      was = biting;
    }
    expect(shuts).toBe(BITES);
    expect(BITES).toBeGreaterThan(1);
    expect(GAP).toBeGreaterThan(HIT);
  });
  it('PULLS (l.621, l.622: the pull radius, the pull\'s time; SOUND.md l.306, W032): for the ticks of the pull, and no longer, strokes run in toward the jaws from the pull\'s radius, never from beyond it and never over the jaws, each nearer the jaws than on the tick before', () => {
    let last = Infinity;
    for (let k = 0; k < PULL - 1; k++) {
      const l = lay(maw(), SPRUNG + k);
      const strokes = l.parts.filter((p) => p.shape === 'fade');
      expect(strokes.length, `${k}`).toBeGreaterThan(0);
      // a stroke's far end, on its own line, stands inside the pull's radius
      expect(Math.max(...strokes.map((p) => Math.hypot(p.x - AT.x, p.y - AT.y) + Math.abs(p.sx) / 2)), `${k}`).toBeLessThanOrEqual(PULL_R + 1e-9);
      const head = Math.min(...strokes.map((p) => Math.hypot(p.x - AT.x, p.y - AT.y) - Math.abs(p.sx) / 2));
      expect(head, `${k}`).toBeGreaterThanOrEqual(JAWS - 1e-9);
      expect(head, `${k}`).toBeLessThan(last);
      last = head;
      // the strong end of a stroke is the end nearer the jaws: it is drawn running in
      for (const p of strokes) {
        const nearEnd = { x: p.x - (Math.cos(p.rot) * p.sx) / 2, y: p.y - (Math.sin(p.rot) * p.sx) / 2 };
        expect(Math.hypot(nearEnd.x - AT.x, nearEnd.y - AT.y), `${k}`).toBeLessThan(Math.hypot(p.x - AT.x, p.y - AT.y));
      }
    }
    for (let k = PULL; k < MAW_SPAN; k++) expect(lay(maw(), SPRUNG + k).parts.filter((p) => p.shape === 'fade' && Math.hypot(p.x - AT.x, p.y - AT.y) > JAWS * 1.6), `${k}`).toEqual([]);
    expect(PULL_R).toBeGreaterThan(JAWS);
  });
});

it.each(['base', 'evolved'] as const)('LA2.3 %s: the clipped iron, real root and first hit agree at the wall', form => {
  const row = checkRows(SNARE_LOOK).find(r => r.form === form)!;
  const f = weaponFixture(SNARE_LOOK, row.rank, form, { start: { level: 'LA2.3' }, modules: { enemies } });
  const { state, ctx } = f;
  const wall = state.rider.pos.x - TRIGGER;
  const bounds = { x0: wall, x1: null, y0: null, y1: null };
  state.field.bounds = bounds;
  ridden(f, 1, 0);
  runWhile(f, () => !state.shapes.some(s => s.phase === 'armed'));
  const trap = state.shapes.find(s => s.shape.kind === 'circle' && near(s.shape.x-wall, TRIGGER))!;
  if (trap.shape.kind !== 'circle') throw new Error('missing wall trap');
  const { x, y } = trap.shape;
  const spawn = (dx: number) => enemies.spawn(state, ctx, {
    body: bodyId(f.data, 'LA2', 'Briar Thrall'), form: 'regular', pos: { x: x+dx, y },
    hpMult: 1, hp: 1000, slot: -1,
  });
  const victim = spawn(0);
  victim.targetable = false;
  const model = new SceneModel();
  function fire() {
    combat.fire(state, ctx);
    model.tick(state, ctx.takeEvents());
    const shape = model.list(state, 0).find(i => i.kind === 'shape' && i.id === trap.id)!;
    return lay({ ...shape, bounds }, state.clock.tick);
  }
  const waiting = fire();
  expect(waiting.parts).toHaveLength(0);
  expect(radiusOf(waiting.pics[0]!)).toBeLessThanOrEqual(TRIGGER);
  const before = victim.hp;
  victim.targetable = true;
  const radius = (form === 'base' ? SNAP : JAWS)*state.build.derived.areaMult;
  const edge = spawn(radius+victim.hurtRadius-.01);
  const hp = edge.hp;
  state.clock.tick++;
  const live = fire();
  expect(victim.hp).toBeLessThan(before);
  expect(victim.status['rootUntil']).toBeGreaterThan(state.clock.tick);
  expect(edge.hp).toBeLessThan(hp);
  expect(live.pics[0]!.sy).toBeCloseTo(waiting.pics[0]!.sy*SNARES.shut);
  expect(Math.max(...live.parts.filter(p => p.shape === 'sector').map(p => p.sx))).toBeCloseTo(radius);
  for (const p of live.parts) {
    const left = p.shape === 'sector'
      ? x - p.sx*Math.cos(Math.max(0, Math.acos(-Math.cos(p.rot))-p.p0!))
      : p.x - (Math.abs(Math.cos(p.rot)*p.sx)+Math.abs(Math.sin(p.rot)*p.sy))/2;
    expect(left).toBeGreaterThanOrEqual(wall-1e-8);
  }
});

describe('the rules of the plan on every state of both forms', () => {
  it('THE CAP OF A GROUND EFFECT (BALANCE-weapons.md l.1211, `weapon_ground_alpha_max`: "never draw above this opacity anywhere, so a ground danger mark under them reads"): no part is laid over it, and nowhere on the floor do the parts over each other pass it', () => {
    for (const [what, it, now] of every) {
      const l = lay(it, now);
      expect(l.pics.length + l.parts.length, what).toBeGreaterThan(0);
      for (const p of [...l.pics, ...l.parts]) expect(p.alpha, what).toBeLessThanOrEqual(MOST + 1e-9);
      let most = 0;
      const span = Math.max(PULL_R, it.size) * 1.1, step = 0.02;
      for (let y = -span; y <= span; y += step) for (let x = -span; x <= span; x += step) most = Math.max(most, over(l, AT.x + x, AT.y + y));
      expect(most, what).toBeLessThanOrEqual(MOST + 1e-9);
      expect(most, what).toBeGreaterThan(0);
    }
  });
  it('NEVER THE DANGER COLOUR (l.1212): every stroke is laid in the trap\'s own pale iron or its dark iron, MEASURED on the icon, neither a colour of any of the three danger palettes, both greys; the pictures are laid untinted; the ember in the Maw\'s jaws is an amber and no red (its green over half its red, where no red of a danger palette\'s is over two fifths)', () => {
    const danger = PALETTES.flatMap((name) => { const p = dangerPalette(name); return [p.rim, p.core, p.fill, p.bright]; });
    for (const [what, it, now] of every) {
      const l = lay(it, now);
      for (const p of l.parts) {
        expect(danger, what).not.toContain(p.colour);
        expect([SNARE_CUT.pale, SNARE_CUT.dark], what).toContain(p.colour);
      }
      for (const p of l.pics) expect(p.tint, what).toBe(0xffffff);
    }
    for (const c of [SNARE_CUT.pale, SNARE_CUT.dark]) {
      const ch = [16, 8, 0].map((sh) => (c >> sh) & 255);
      expect(Math.max(...ch) - Math.min(...ch)).toBeLessThan(40);
    }
    const share = (c: number): number => ((c >> 8) & 255) / ((c >> 16) & 255);
    expect(share(MAW_CUT.ember)).toBeGreaterThan(0.5);
    for (const name of PALETTES) { const p = dangerPalette(name); for (const c of [p.core, p.fill]) if (((c >> 16) & 255) > (c & 255)) expect(share(c), name).toBeLessThan(0.4); }
  });
  it('answers to the player\'s Effect brightness (l.1209): the burst and the pull, which are an effect, at the setting\'s share; the iron, which is a thing on the ground, as it is', () => {
    for (const [what, it, now] of every) {
      const whole = lay(it, now, { brightnessPct: 100 }), half = lay(it, now, { brightnessPct: 50 });
      expect(half.pics, what).toEqual(whole.pics);
      expect(half.parts.length, what).toBe(whole.parts.length);
      half.parts.forEach((p, i) => {
        const w = whole.parts[i]!;
        expect(near(p.alpha, w.alpha / 2), `${what} ${i}`).toBe(true);
        expect([p.shape, p.x, p.y, p.sx, p.sy, p.rot, p.colour], `${what} ${i}`).toEqual([w.shape, w.x, w.y, w.sx, w.sy, w.rot, w.colour]);
      });
    }
  });
  it('lays NO ADDED LIGHT and nothing that flashes: under the player\'s Flashing reduced and off it lays what it lays under on (GAME-PLAN-settings.md l.36; the lead, Dec 6, 2026: the light is not laid, the paint stays; this is all paint)', () => {
    for (const [what, it, now] of every) {
      const on = lay(it, now, { flashing: 'on' } as Partial<WorldSink>);
      for (const word of ['reduced', 'off']) expect(lay(it, now, { flashing: word } as Partial<WorldSink>), `${what} ${word}`).toEqual(on);
    }
  });
  it('NEVER LARGER THAN ITS FILE: no picture is drawn wider or higher than the pack holds its frame, in any state', () => {
    for (const [what, it, now] of every) for (const p of lay(it, now).pics) {
      const whole = FRAMES.get(p.frame)!;
      expect(Math.abs(p.sx), what).toBeLessThanOrEqual(whole.wL + 1e-9);
      expect(Math.abs(p.sy), what).toBeLessThanOrEqual(whole.hL + 1e-9);
    }
  });
  it('reads the item and the tick and nothing else: the same item on the same tick lays the same, and two snares side by side do not throw one burst the same way round', () => {
    for (const [what, it, now] of every) expect(lay(it, now), what).toEqual(lay(it, now));
    const a = lay(sprung({ id: 3 }), SPRUNG + 2).parts.map((p) => p.rot), b = lay(sprung({ id: 4 }), SPRUNG + 2).parts.map((p) => p.rot);
    expect(a).not.toEqual(b);
  });
});
