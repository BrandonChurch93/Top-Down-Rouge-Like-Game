// THE STORMWARD SNARES (game-plan/BALANCE-weapons.md l.1009 to l.1023, its row; l.1104 to l.1110, its rules:
// "Keeps from the Snares: three snares in a line behind the knight, snap of 1.2 L, root 1.2 s, Bleed. From the
// Bell: a bolt and Shock. Each snap calls a bolt on the snared spot, which then jumps to the nearest foes twice";
// game-plan/GAME-PLAN-catalogue.md l.200, which names no picture; game-plan/SOUND.md l.347, W073: "Each snare
// that snaps calls one bolt on the snared spot").
// THE LEAD'S ORDER of Dec 9, 2026, 3:57 AM MT: "the look BUILT as your line on your own head ..., a failing test
// first for each rule the look must hold"; the rules he names: BALANCE-weapons.md l.1208 to l.1211 (held down
// inside a danger mark: "and all six fusions"; the ground's cap), l.1212 (never the danger colour).
// What the rules lay by the ONE look `stormward_snares` (src/sim/weapons/stormward_snares.ts), every shape a
// circle: `snare<n>`, the Iron Snares' own (a tell until it arms, armed after, live once sprung), and `bolt<n>`,
// live on the snared spot for the Bell's ticks. A SPRUNG SNARE AND A BOLT ARE BOTH LIVE CIRCLES: they are told
// apart by the contract's word on a shape for which of a weapon's shapes it is (the lead's fx23 of Dec 9, 2026,
// 2:33 PM MT: "A word on a weapons shape for which of its shapes it is, absent on every other shape, read by no
// rule, carried by the scene to the item as it is"; the item's `what`), which the weapons builder says as `bolt`
// on the bolt's circle and on no snare (his mail of 3:20 PM MT), "by no guess from a size or a place".
// A WORKING LOOK under the guard of the lead's fx20 (Dec 9, 2026, 1:51 PM MT), never a finished one.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { ROOT, buildPart, readPart, sharpest } from '../../../pipeline/art/pack.mjs';
import type { WorldItem, WorldPainter, WorldSink } from '../../../src/contracts/world';
import { fusions, proseNumber, settingNumber } from '../../../src/data/index';
import { ticksOf } from '../../../src/sim/contract/ticks';
import { GROUND_LOOKS_WHERE_NO_WORD, isGroundShape } from '../../../src/scenes/level/kinds';
import { PACK, WAITS_ON_A_LOOK, installEffects, weaponLines } from '../../../src/world/effects/index';
import { MAW_PART, SNARE_LOOK, SNARE_PART } from '../../../src/world/effects/snares';
import type { FrameBook } from '../../../src/world/effects/steel';
import { DIM_IN_MARK, STORMWARD_BOLT, STORMWARD_SNARES } from '../../../src/world/effects/weapons';
import { dangerPalette } from '../../../src/world/marks/numbers';

// The time limit of this file's tests is a named number of its own (the lead's rule of Dec 4, 2026, 1:22 AM MT: none stands on vitest's own).
const OWN_LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: OWN_LIMIT_MS });

type Pic = { frame: string; x: number; y: number; sx: number; sy: number; rot: number; tint: number; alpha: number; ax: number | undefined; ay: number | undefined; add: boolean };
type Part = { shape: string; x: number; y: number; sx: number; sy: number; rot: number; colour: number; alpha: number; p0: number | undefined; p1: number | undefined };
type Laid = { pics: Pic[]; parts: Part[]; order: string[] };
function sink(now: number, over: Partial<WorldSink> = {}): { laid: Laid; sink: WorldSink } {
  const laid: Laid = { pics: [], parts: [], order: [] };
  return {
    laid,
    sink: {
      now,
      add: (shape, x, y, sx, sy, rot, colour, alpha, p0, p1) => { laid.parts.push({ shape, x, y, sx, sy, rot, colour, alpha, p0, p1 }); laid.order.push(shape); },
      picture: (frame, x, y, sx, sy, rot, tint, alpha, ax, ay, add) => { laid.pics.push({ frame, x, y, sx, sy, rot, tint, alpha, ax, ay, add: add === true }); laid.order.push(frame); },
      ...over,
    } as WorldSink,
  };
}
/**
 * The frames the look lays: the Bell's from the common pack of this tree, as the game reads it; the trap's as
 * the pack's own script makes them from its part (pipeline/art/pack.mjs), as tests/world/effects/snares.test.ts
 * reads it: the same on a tree whose shared pack holds the trap and on one whose pack does not.
 */
const COMMON = JSON.parse(readFileSync(join(ROOT, 'public/assets/common/pack.json'), 'utf8')) as { frames: Record<string, { wL: number; hL: number; ax: number; ay: number }> };
const TRAP = (() => {
  const all = new Map<string, { wL: number; hL: number; ax: number; ay: number }>();
  const read = readPart(join(ROOT, 'assets-src', SNARE_PART)) as { part: unknown; faults: string[] };
  if (read.faults.length) throw new Error(read.faults.join('; '));
  for (const f of (buildPart(read.part, sharpest().pxPerL) as { frames: { key: string; wL: number; hL: number; ax: number; ay: number }[] }).frames) all.set(f.key, { wL: f.wL, hL: f.hL, ax: f.ax, ay: f.ay });
  return all;
})();
const book: FrameBook = (name) => { const f = TRAP.get(name) ?? COMMON.frames[name]; return f ? { wL: f.wL, hL: f.hL, ax: f.ax, ay: f.ay } : null; };

const BELL_LOOK = 'thunder_bell';
const TRIGGER = settingNumber('w_snares_trigger_radius_L');
const SNAP = settingNumber('f_stormward_snap_radius_L');
const STRIKE = settingNumber('w_bell_strike_radius_L');
const ARM = ticksOf(proseNumber('w_snares_armed_after_s'));
const LIFE = ticksOf(settingNumber('w_snares_armed_s'));
const SNAP_TICKS = ticksOf(settingNumber('w_snares_hit_s'));
const BOLT_TICKS = ticksOf(settingNumber('w_bell_hit_s'));
const BORN = 500;
const ARMED_AT = BORN + ARM;
const SPRUNG = ARMED_AT + 200;
const AT = { x: 7, y: 4 };
const KNIGHT = { x: 5, y: 6 };
const KEPT = 12;
const snare = (over: Partial<WorldItem> = {}): WorldItem => ({
  kind: 'shape', id: 3, x: AT.x, y: AT.y, x2: KNIGHT.x, y2: KNIGHT.y, size: TRIGGER, size2: 0, angle: 0, arc: 0, facing: 1,
  look: STORMWARD_SNARES, form: 'fusion', t: 0, value: 0, shape: 'circle', stateSince: BORN, until: ARMED_AT + LIFE - 1, state: 'armed', ...over,
} as WorldItem);
/** A sprung snare of the fusion: the circle that bites (the fusion's own snap radius), live from the tick it sprang; NO WORD. */
const sprung = (over: Partial<WorldItem> = {}): WorldItem => snare({ state: 'live', size: SNAP, until: SPRUNG + SNAP_TICKS - 1, ...over });
/** The bolt a snap calls: the Bell's strike circle on the snared spot, live from the tick of the snap for the Bell's ticks; THE WORD `bolt`. */
const bolt = (over: Partial<WorldItem> = {}): WorldItem => snare({ id: 9, state: 'live', size: STRIKE, stateSince: SPRUNG, until: SPRUNG + BOLT_TICKS - 1, what: STORMWARD_BOLT, ...over });

const lineOf = (look: string) => {
  const l = weaponLines(book).find((x) => x.look === look);
  if (!l) throw new Error(`no line for ${look}`);
  return l;
};
const lay = (it: WorldItem, now: number, look = STORMWARD_SNARES, over: Partial<WorldSink> = {}): Laid => { const s = sink(now, over); lineOf(look).painter(it, s.sink); return s.laid; };
const isBell = (frame: string): boolean => frame.startsWith('fx-bell/');
const isTrap = (frame: string): boolean => frame.startsWith(`${SNARE_PART}/`);

/** Every state of a snare the rules list, and of a snare the rules let go. */
const SNARES: [string, WorldItem, number][] = [
  ['landing, a tell', snare({ state: 'tell' }), BORN + 1],
  ['the tick before it arms', snare({ state: 'tell' }), ARMED_AT - 1],
  ['armed', snare(), ARMED_AT + 40],
  ['sprung, the first tick', sprung(), SPRUNG],
  ['sprung, the last tick', sprung(), SPRUNG + SNAP_TICKS - 1],
  ['unsprung and let go', snare({ endAt: ARMED_AT + LIFE - 1, keptUntil: ARMED_AT + LIFE - 1 + KEPT }), ARMED_AT + LIFE + 2],
  ['sprung and let go', sprung({ endAt: SPRUNG + SNAP_TICKS - 1, keptUntil: SPRUNG + SNAP_TICKS - 1 + KEPT }), SPRUNG + SNAP_TICKS + 2],
];
/** Every state of a bolt. */
const BOLTS: [string, WorldItem, number][] = [
  ['the bolt, its first tick', bolt(), SPRUNG],
  ['the bolt, its last tick', bolt(), SPRUNG + BOLT_TICKS - 1],
  ['the bolt let go', bolt({ endAt: SPRUNG + BOLT_TICKS - 1, keptUntil: SPRUNG + BOLT_TICKS - 1 + KEPT }), SPRUNG + BOLT_TICKS],
];
const EVERY = [...SNARES, ...BOLTS];
const PALETTES = ['default', 'red_green', 'blue_yellow'];

describe('The Stormward Snares in the weapons\' register', () => {
  it('have one line, named by the fusion\'s id of the data, with no painter of a form\'s own; the plan holds "all six fusions" down inside a danger mark (BALANCE-weapons.md l.1208), so the line says the word of a held look', () => {
    expect(Object.keys(fusions)).toContain(STORMWARD_SNARES);
    expect(weaponLines(book).filter((l) => l.look === STORMWARD_SNARES).length).toBe(1);
    expect(DIM_IN_MARK).toContain(STORMWARD_SNARES);
    expect(lineOf(STORMWARD_SNARES).painter.dimInMark).toBe(true);
    expect(lineOf(STORMWARD_SNARES).forms).toBeUndefined();
  });
});

// THE STORMWARD SNARES HAVE LEFT THE LIST OF LOOKS THAT WAIT (the lead's RULE 24 of Dec 9, 2026, 1:08 PM MT, (1);
// his FX41 of Dec 10, 12:05 AM MT: "your pick among your open rows"; the keeper's row O2557). They waited on two
// things, and both stand on main since the landing of round B2 (817cc4b7, merged under this tree): the rules'
// word `bolt` on the bolt's circle (src/sim/weapons/stormward_snares.ts; the scene hands it on the item as it is)
// and the scene's row that lays a snare with no word on the ground (src/scenes/level/kinds.ts,
// GROUND_LOOKS_WHERE_NO_WORD; a sprung one over the bodies, SNARES_SPRUNG_OVER_THE_BODIES). A WORKING LOOK under
// the guard of the lead's fx20, never a finished one.
describe('the Stormward Snares in the game\'s register', () => {
  const PACKED = JSON.parse(readFileSync(join(ROOT, 'public/assets/common/pack.json'), 'utf8')) as { sheets: unknown[]; parts: Record<string, unknown>; frames: Record<string, { sheet: number; wL: number; hL: number; ax: number; ay: number }> };
  const packed: FrameBook = (name) => { const f = PACKED.frames[name]; return f ? { wL: f.wL, hL: f.hL, ax: f.ax, ay: f.ay } : null; };
  const handedBy = (): Map<string, { pack: string; painter: WorldPainter }> => {
    const got = new Map<string, { pack: string; painter: WorldPainter }>();
    installEffects({ paint: (pack, kind, look, form, painter) => { got.set(`${kind}|${look}|${form}`, { pack, painter }); }, frameInfo: packed, ANY: '*' });
    return got;
  };

  it('HAVE LEFT THE LIST OF THE LOOKS THAT WAIT (RED before the build: the list held them and the register was handed no line): the game\'s register is handed the look\'s one painter for every form, for the common pack, with the word of a look held down inside a danger mark (l.1208), and it lays in every state of a snare and of a bolt what this file\'s clauses measure', () => {
    expect(WAITS_ON_A_LOOK).not.toContain(STORMWARD_SNARES);
    const got = handedBy();
    const handed = got.get(`shape|${STORMWARD_SNARES}|*`);
    expect(handed).toBeDefined();
    expect([...got.keys()].filter((k) => k.startsWith(`shape|${STORMWARD_SNARES}|`))).toEqual([`shape|${STORMWARD_SNARES}|*`]);
    expect(handed!.pack).toBe(PACK);
    expect((handed!.painter as { dimInMark?: boolean }).dimInMark).toBe(true);
    const own = weaponLines(packed).find((l) => l.look === STORMWARD_SNARES)!;
    for (const [what, it, now] of EVERY) {
      const a = sink(now); handed!.painter(it, a.sink);
      const b = sink(now); own.painter(it, b.sink);
      expect(a.laid.order.length, what).toBeGreaterThan(0);
      expect(a.laid, what).toEqual(b.laid);
    }
  });

  it('THE TWO THINGS IT WAITED ON STAND ON THIS TREE: the rules write the word this painter reads on the bolt\'s circle, and the scene lays a waiting snare of the look that says no word on the ground, a sprung one and a bolt over the bodies', () => {
    const rules = readFileSync(join(ROOT, 'src/sim/weapons/stormward_snares.ts'), 'utf8');
    expect(rules).toContain(`what: '${STORMWARD_BOLT}'`);
    expect(GROUND_LOOKS_WHERE_NO_WORD).toContain(STORMWARD_SNARES);
    for (const state of ['tell', 'armed']) expect(isGroundShape(STORMWARD_SNARES, 'circle', undefined, state), state).toBe(true);
    expect(isGroundShape(STORMWARD_SNARES, 'circle', undefined, 'live')).toBe(false);
    for (const state of ['tell', 'armed', 'live']) expect(isGroundShape(STORMWARD_SNARES, 'circle', STORMWARD_BOLT, state), state).toBe(false);
  });

  it('EVERY PICTURE IT LAYS STANDS IN THE COMMON PACK OF THIS TREE (public/assets/common/pack.json; no frame read from assets-src), on a sheet the pack names, and the pack is on the game\'s list: the trap\'s and the Bell\'s, and no other part\'s; the trap\'s as the pack\'s own script cuts them from the part', () => {
    const listed = (JSON.parse(readFileSync(join(ROOT, 'src/world/sheets/packs.json'), 'utf8')) as { packs: string[] }).packs;
    expect(listed).toContain(PACK);
    const handed = handedBy().get(`shape|${STORMWARD_SNARES}|*`) ?? { painter: weaponLines(packed).find((l) => l.look === STORMWARD_SNARES)!.painter };
    const seen = new Set<string>();
    for (const [what, it, now] of EVERY) {
      const a = sink(now); handed.painter(it, a.sink);
      expect(a.laid.pics.length, what).toBeGreaterThan(0);
      for (const pic of a.laid.pics) {
        seen.add(pic.frame);
        expect(PACKED.frames[pic.frame], `${what}: ${pic.frame}`).toBeDefined();
        expect(PACKED.sheets[PACKED.frames[pic.frame]!.sheet], `${what}: ${pic.frame}`).toBeDefined();
      }
    }
    expect([...seen].every((f) => isTrap(f) || isBell(f))).toBe(true);
    expect([...seen].some(isTrap)).toBe(true);
    expect([...seen].some(isBell)).toBe(true);
    for (const frame of [...seen].filter(isTrap)) {
      const f = PACKED.frames[frame]!, cut = TRAP.get(frame)!;
      for (const [v, w] of [[f.wL, cut.wL], [f.hL, cut.hL], [f.ax, cut.ax], [f.ay, cut.ay]] as [number, number][]) expect(Math.abs(v - w), frame).toBeLessThan(1e-6);
    }
  });
});

describe('the fusion\'s snares (BALANCE-weapons.md l.1106: "Keeps from the Snares: three snares in a line behind the knight, snap of 1.2 L")', () => {
  it('ARE THE IRON SNARES\' OWN: a circle that says no word is laid, part for part, as the look of the Iron Snares lays its base form at every state: landing, armed, sprung at the fusion\'s own snap radius, let go; the trap and never the Maw\'s jaws, and nothing of the Bell', () => {
    for (const [what, it, now] of SNARES) {
      const mine = lay(it, now);
      expect(mine.order.length, what).toBeGreaterThan(0);
      expect(mine, what).toEqual(lay({ ...it, look: SNARE_LOOK, form: 'base' }, now, SNARE_LOOK));
      expect(mine.pics.some((p) => isTrap(p.frame)), what).toBe(true);
      expect(mine.pics.some((p) => p.frame.startsWith(`${MAW_PART}/`) || isBell(p.frame)), what).toBe(false);
    }
  });
});

describe('the fusion\'s bolt (l.1106: "From the Bell: a bolt and Shock"; l.1107: "Each snap calls a bolt on the snared spot")', () => {
  it('IS THE BELL\'S OWN: a circle that says `bolt` is laid, part for part, as the look of the Thunder Bell lays its base bolt, live and let go; and nothing of the trap', () => {
    for (const [what, it, now] of BOLTS) {
      const mine = lay(it, now);
      expect(mine.order.length, what).toBeGreaterThan(0);
      expect(mine, what).toEqual(lay({ ...it, look: BELL_LOOK, form: 'base' }, now, BELL_LOOK));
      expect(mine.pics.some((p) => isBell(p.frame)), what).toBe(true);
      expect(mine.pics.some((p) => isTrap(p.frame)), what).toBe(false);
    }
  });
});

describe('which of its two shapes a circle is', () => {
  it('IS SAID BY THE WORD ALONE, by no guess from a size or a place: a circle of the bolt\'s size and ticks that says no word is laid as a snare, a circle of a sprung snare\'s size that says `bolt` as a bolt', () => {
    const small = lay(bolt({ what: undefined }), SPRUNG);
    expect(small.pics.some((p) => isTrap(p.frame))).toBe(true);
    expect(small.pics.some((p) => isBell(p.frame))).toBe(false);
    const large = lay(sprung({ what: STORMWARD_BOLT }), SPRUNG);
    expect(large.pics.some((p) => isBell(p.frame))).toBe(true);
    expect(large.pics.some((p) => isTrap(p.frame))).toBe(false);
  });

  it('A WORD THE LOOK DOES NOT KNOW LAYS NOTHING, and no shape but a circle lays a thing: nothing is drawn for what the rules did not say', () => {
    for (const word of ['snare', 'jump', 'ice', '']) expect(lay(sprung({ what: word }), SPRUNG).order, word).toEqual([]);
    for (const shape of ['sector', 'ring', 'box', 'capsule']) {
      expect(lay({ ...sprung(), shape } as WorldItem, SPRUNG).order, shape).toEqual([]);
      expect(lay({ ...bolt(), shape } as WorldItem, SPRUNG).order, shape).toEqual([]);
    }
  });
});

describe('the rules every look of a weapon holds', () => {
  it('NEVER THE DANGER COLOUR (BALANCE-weapons.md l.1212): no part is laid in a colour of any of the three danger palettes, and no picture is tinted in one', () => {
    const danger = PALETTES.flatMap((name) => { const p = dangerPalette(name); return [p.rim, p.core, p.fill, p.bright]; });
    for (const [what, it, now] of EVERY) {
      const l = lay(it, now);
      expect(l.order.length, what).toBeGreaterThan(0);
      for (const p of l.parts) expect(danger, what).not.toContain(p.colour);
      // ROW O4109 (the keeper's): the bolt lays pictures alone, so for its three states the line above read nothing. A picture's TINT is the code's
      // colour over the paint; whether the paint of a frame holds a danger colour is a measure of the picture, which this file does not make.
      for (const p of l.pics) expect(danger, what).not.toContain(p.tint);
    }
  });

  it('THE GROUND\'S CAP (l.1211, "snares ... never draw above this opacity anywhere"): nothing of a snare is laid over `weapon_ground_alpha_max`, and no light is added on the ground; the bolt is no ground effect', () => {
    const most = settingNumber('weapon_ground_alpha_max');
    for (const [what, it, now] of SNARES) {
      const l = lay(it, now);
      for (const p of [...l.pics, ...l.parts]) expect(p.alpha, what).toBeLessThanOrEqual(most + 1e-9);
      expect(l.pics.some((p) => p.add), what).toBe(false);
    }
  });

  it('reads the item and the sink and nothing else: the same item into the same picture lays the same, twice over; and nothing is laid at an opacity over the whole or under nothing', () => {
    for (const [what, it, now] of EVERY) {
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
