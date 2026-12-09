// The three solid props of land 1 (game-plan/BALANCE-feel.md l.316 to l.318; work/SAMPLE-MAP.md 3.2, P10):
// what assets-src/floor-la1/solids.py writes is held here to the data, to the scene's classes and to the
// tool's own files, and the painter of src/world/floors/solids.ts to what it may do: one picture over the
// plan's shadow on the place the rules hold, a wall laid the way its spine runs, a cleared solid leaving by
// the tick of the rules (kit/addenda/009-a-lords-ring.md, rule 3). No Python is needed.
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { alphaBox } from '../../../pipeline/art/lib/image.mjs';
import { decodePng } from '../../../pipeline/art/lib/png.mjs';
import type { WorldItem, WorldSink } from '../../../src/contracts/world';
import { proseNumber } from '../../../src/data/views';
import { settingNumber } from '../../../src/data/settings';
import { SOLID_CLASSES, blankItem } from '../../../src/scenes/level/kinds';
import { STONE_FOOT_CLASSES, STONE_FOOT_FORM } from '../../../src/scenes/level/wall-foot';
import { lookFor } from '../../../src/world/index';
import meta from '../../../src/world/floors/frames.json';
import { PACK } from '../../../src/world/floors/layout';
import { PILLAR_SHADOW, SHADOW_STEPS, SOLID_SHADOW } from '../../../src/world/floors/look';
import { SOLIDS, SOLIDS_PACK, STONE_FOOT, STONE_FOOT_CLASSES as FOOTED, leftOf, registerSolids, turnBetween, unregisterSolids, wayFor } from '../../../src/world/floors/solids';
import solids from '../../../src/world/floors/solids.json';
import things from '../../../src/world/floors/things.json';
import { drop, hold } from '../../../src/world/sheets/pack';
import { READ_MS, SUMS_MS } from './limits';

const ROOT = join(import.meta.dirname, '..', '..', '..');
const SRC = join(ROOT, 'assets-src', 'floor-la1');
const sha = (file: string): string => createHash('sha256').update(readFileSync(file)).digest('hex');
const part = JSON.parse(readFileSync(join(SRC, 'part.json'), 'utf8')) as { part: string; frames: { name: string; file: string; anchor?: [number, number]; from: string }[] };
const HALF_TURN = Math.PI;
const DEG = Math.PI / 180;
/** The size of the rules a class's body is painted to: the round's width, the wall's length. */
const BODY_L: Record<string, number> = {
  small: 2 * settingNumber('prop_small_radius_L'),
  medium: 2 * settingNumber('prop_medium_radius_L'),
  long: proseNumber('prop_long_length_L'),
  // a Walled Courtyard's pillar is a Small solid (game-plan/BALANCE-feel.md l.305)
  pillar: 2 * settingNumber('prop_small_radius_L'),
};
/**
 * The classes of the rules whose picture for land 1 is owed: no frame of assets-src/floor-la1 holds one yet,
 * so this painter names none for them and the scene's own stand-in row draws them (a pillar of a Walled
 * Courtyard is drawn as a Small solid: tests/scenes/level/solids.test.ts). The lead's ruling of Dec 3, 2026,
 * 6:31 AM MT. A class leaves this list in the commit that brings its picture.
 */
const OWED: readonly string[] = [];
/** The scene's classes as plain words, so that a class the contract does not hold yet can be asked of them. */
const CLASSES: readonly string[] = SOLID_CLASSES;
/** The classes this part paints: those of its frames. */
const PAINTED: readonly string[] = [...new Set(SOLIDS.map((s) => s.class))];
/**
 * Every made frame of a solid: those the painter reads and those that wait, cut and packed, for the scene's
 * list of classes to hold their class (assets-src/floor-la1/solids.py, WAITING).
 */
const MADE = [...solids.solids, ...solids.waiting];
/** The rows that wait, by a type that also holds when none waits (an empty list of a JSON file has no row type). */
const WAITING: readonly { frame: string; class: string }[] = solids.waiting;

describe('the solid props of land 1 (assets-src/floor-la1/solids.py)', () => {
  it('give every class of the rules a picture, in the land\'s pack, and no other class', { timeout: READ_MS }, () => {
    expect(SOLIDS_PACK).toBe(PACK);
    // every class of the rules is painted or owed, and the two together are the rules' classes and no more
    for (const c of CLASSES) expect(PAINTED.includes(c) || OWED.includes(c), c).toBe(true);
    expect([...PAINTED, ...OWED.filter((c) => CLASSES.includes(c))].sort()).toEqual([...CLASSES].sort());
    // no painted class is outside the rules' classes; no class is both painted and owed
    for (const c of PAINTED) expect(CLASSES, c).toContain(c);
    for (const c of OWED) expect(PAINTED, c).not.toContain(c);
    // a frame that waits is of a class whose painter is owed, and the painter reads none of them
    for (const s of WAITING) expect(OWED, s.frame).toContain(s.class);
    expect(SOLIDS).toHaveLength(solids.solids.length);
    // a wall is painted in more than one direction; a round thing has none
    for (const s of SOLIDS) expect(s.angleDeg !== undefined, s.frame).toBe(s.class === 'long');
    expect(SOLIDS.filter((s) => s.class === 'long').length).toBeGreaterThan(2);
  });

  it('trace every frame to the tool\'s own file, untouched, and hold it at the floor\'s own pixels a L', { timeout: READ_MS }, () => {
    expect(solids.pxPerL).toBe(meta.pxPerL);
    for (const s of MADE) {
      const name = s.frame.split('/')[1]!;
      expect(s.frame.split('/')[0]).toBe(part.part);
      const f = part.frames.find((x) => x.name === name)!;
      expect(f, name).toBeDefined();
      expect(f.from.startsWith('original/'), name).toBe(true);
      expect(existsSync(join(SRC, f.from)), f.from).toBe(true);
      expect(s.original).toBe(`assets-src/${part.part}/${f.from}`);
      expect(sha(join(SRC, f.from)), f.from).toBe(s.original_sha256);
      // never scaled up: the tool painted it with more pixels a L than any window shows
      expect(s.source_px_per_L, name).toBeGreaterThanOrEqual(meta.pxPerL);
      const img = decodePng(readFileSync(join(SRC, f.file)));
      expect([img.width, img.height], name).toEqual(s.px);
    }
  });

  it('paint each body to the size of the rules, read by name, with the ground pivot inside the paint', { timeout: READ_MS }, () => {
    for (const s of MADE) {
      expect(s.bodyL, s.frame).toBeCloseTo(BODY_L[s.class]!, 9);
      const f = part.frames.find((x) => x.name === s.frame.split('/')[1])!;
      const img = decodePng(readFileSync(join(SRC, f.file)));
      const all = alphaBox(img, 127)!;
      const [ax, ay] = f.anchor!;
      // the pivot: inside the paint, near its middle across, and no higher than its middle (a thing stands up from its foot)
      expect(ax, s.frame).toBeGreaterThan(all[0]! + (all[2]! - all[0]!) * 0.3);
      expect(ax, s.frame).toBeLessThan(all[0]! + (all[2]! - all[0]!) * 0.7);
      expect(ay, s.frame).toBeGreaterThanOrEqual((all[1]! + all[3]!) / 2 - 1);
      expect(ay, s.frame).toBeLessThan(all[3]!);
      // the paint holds the body and its fringe of grass: no narrower than the body, no wider than the body and a half
      const side = s.class === 'long' ? Math.hypot(all[2]! - all[0]!, all[3]! - all[1]!) : all[2]! - all[0]!;
      expect(side / meta.pxPerL, s.frame).toBeGreaterThanOrEqual(s.bodyL);
      expect((all[2]! - all[0]!) / meta.pxPerL, s.frame).toBeLessThan(s.bodyL * 1.5);
    }
  });
});

describe('the painter of the solids (src/world/floors/solids.ts)', () => {
  type Laid = { what: string; x: number; y: number; sx: number; sy: number; rot: number; alpha: number; ax?: number; ay?: number };
  const laid: Laid[] = [];
  const sink = (now: number): WorldSink => ({
    add: (shape, x, y, sx, sy, rot, _colour, alpha) => { laid.push({ what: shape, x, y, sx, sy, rot, alpha }); },
    picture: (frame, x, y, sx, sy, rot, _tint, alpha, ax, ay) => { laid.push({ what: frame, x, y, sx, sy, rot, alpha, ax, ay }); },
    now,
  }) as WorldSink;
  // the pack's facts of the frames, with no picture at all
  const json = { packer: 1, pack: PACK, frames: Object.fromEntries(solids.solids.map((s) => [s.frame, { sheet: 0, x: 0, y: 0, w: s.px[0], h: s.px[1], wL: s.px[0]! / meta.pxPerL, hL: s.px[1]! / meta.pxPerL, ax: 0.5, ay: 0.7, from: [] }])) };
  const solid = (cls: string, id: number, more: Record<string, number> = {}): WorldItem =>
    Object.freeze({ ...blankItem(), kind: 'solid', id, look: cls, form: '', x: 3, y: -2, size: 0.5, ...more }) as unknown as WorldItem;
  const paintOne = (item: WorldItem, now = 0): Laid[] => { laid.length = 0; lookFor('solid', item.look, '')!(item, sink(now)); return [...laid]; };
  // THE FOOT OF A STANDING STONE (the lead's order of Dec 7, 2026, 4:05 PM MT; his ruling of 3:00 PM MT, (5): "the
  // grounds painter lays those shadows flat with the ground and the solids painters lay none ... no width changes
  // and no new picture"): the scene lists a small, a medium and a long solid once more with the foot's form, after
  // the ground and before the danger marks, where a painter of its own answers for it (src/scenes/level/wall-foot.ts,
  // STONE_FOOT_FORM, STONE_FOOT_CLASSES). What that painter lays of the same item:
  const paintFoot = (item: WorldItem, now = 0): Laid[] => {
    laid.length = 0;
    const foot = lookFor('solid', item.look, STONE_FOOT_FORM);
    if (foot !== null && foot !== lookFor('solid', item.look, '')) foot(Object.freeze({ ...item, form: STONE_FOOT_FORM }) as WorldItem, sink(now));
    return [...laid];
  };
  /** How strong all the steps of a shadow are together, of 1. */
  const strength = (steps: readonly Laid[]): number => 1 - steps.reduce((clear, x) => clear * (1 - x.alpha), 1);
  const walls = SOLIDS.filter((s) => s.class === 'long');
  const ways = walls.flatMap((row) => [{ row, mirror: false, angle: row.angleDeg! * DEG }, { row, mirror: true, angle: HALF_TURN - row.angleDeg! * DEG }]);

  it('is found by the scene for every painted class once registered, and not before; an owed class has no painter before or after', { timeout: READ_MS }, () => {
    for (const c of SOLID_CLASSES) expect(lookFor('solid', c, '')).toBeNull();
    for (const c of OWED) expect(lookFor('solid', c, ''), c).toBeNull();
    registerSolids();
    try {
      for (const c of PAINTED) expect(lookFor('solid', c, ''), c).not.toBeNull();
      // the scene's stand-in row draws an owed class: no painter of this part stands in its way
      for (const c of OWED) expect(lookFor('solid', c, ''), c).toBeNull();
    } finally { unregisterSolids(); }
    for (const c of SOLID_CLASSES) expect(lookFor('solid', c, '')).toBeNull();
    for (const c of OWED) expect(lookFor('solid', c, ''), c).toBeNull();
  });

  it('names a painter of its own for the foot of each class the scene lists a foot of (small, medium, long), for as long as the solids are named, and none for the pillar; with no picture in the pack the foot lays nothing, as the stone lays nothing', { timeout: READ_MS }, () => {
    // the painter's word and classes are the scene's (src/scenes/level/wall-foot.ts): one word of a foot, the three classes of the order
    expect(STONE_FOOT).toBe(STONE_FOOT_FORM);
    expect([...FOOTED]).toEqual([...STONE_FOOT_CLASSES]);
    const footOf = (c: string): unknown => lookFor('solid', c, STONE_FOOT_FORM);
    for (const c of STONE_FOOT_CLASSES) expect(footOf(c), c).toBeNull();
    registerSolids();
    try {
      for (const c of STONE_FOOT_CLASSES) {
        // the classes the scene lists a foot of are painted by this part
        expect(PAINTED, c).toContain(c);
        expect(footOf(c), `${c}: a painter answers for the foot`).not.toBeNull();
        expect(footOf(c), `${c}: a painter of its own, not the stone's`).not.toBe(lookFor('solid', c, ''));
        // no pack is held here: no picture, no shadow under no picture
        expect(paintOne(solid(c, 2)), c).toEqual([]);
        expect(paintFoot(solid(c, 2)), c).toEqual([]);
      }
      for (const c of PAINTED) if (!(STONE_FOOT_CLASSES as readonly string[]).includes(c)) expect(footOf(c), c).toBe(lookFor('solid', c, ''));
    } finally { unregisterSolids(); }
    for (const c of STONE_FOOT_CLASSES) expect(footOf(c), c).toBeNull();
  });

  it('lays one picture at the pack\'s size with its pivot on the solid\'s place and NO shadow in its own call; its foot\'s painter lays the plan\'s shadow there and nothing else; the same solid, the same picture', { timeout: SUMS_MS }, () => {
    hold(json as never); registerSolids();
    try {
      for (const c of ['small', 'medium']) {
        const seen = new Set<string>();
        for (let id = 0; id < 12; id++) {
          const got = paintOne(solid(c, id));
          expect(got, `${c} ${id}: the stone's own call lays its one picture`).toHaveLength(1);
          const foot = paintFoot(solid(c, id));
          expect(foot, `${c} ${id}: the foot lays the shadow's steps`).toHaveLength(SHADOW_STEPS);
          for (const s of foot) {
            expect(s.what).toBe('disc');
            expect([s.x, s.y]).toEqual([3, -2]);
            expect(s.sx).toBeLessThanOrEqual(BODY_L[c]! / 2 * SOLID_SHADOW.wide + 1e-9);
          }
          // as wide as every solid's (look.ts, SOLID_SHADOW: the width does not change), as strong as the plan's
          expect(Math.max(...foot.map((s) => s.sx))).toBeCloseTo(BODY_L[c]! / 2 * SOLID_SHADOW.wide, 9);
          expect(strength(foot)).toBeCloseTo(things.shadow.alphaPct / 100, 9);
          const pic = got[0]!;
          const row = SOLIDS.find((s) => s.frame === pic.what)!;
          expect(row.class).toBe(c);
          expect([pic.x, pic.y, pic.rot, pic.alpha]).toEqual([3, -2, 0, 1]);
          expect([pic.sx, pic.sy]).toEqual([json.frames[pic.what]!.wL, json.frames[pic.what]!.hL]);
          expect([pic.ax, pic.ay]).toEqual([0.5, 0.7]);
          // the same solid at another moment wears the same picture
          expect(paintOne(solid(c, id), 977)[0]!.what).toBe(pic.what);
          seen.add(pic.what);
        }
        // every picture of the class is worn by some solid
        expect(seen.size).toBe(SOLIDS.filter((s) => s.class === c).length);
      }
    } finally { unregisterSolids(); drop(json as never); }
  });

  // THE PILLAR'S OWN SHADOW (the lead's ruling of Dec 7, 2026, 10:39 AM MT, after his look at the sheet of the
  // widths: "width 1.9 for the pillar alone, a value of its own in src/world/floors/look.ts ... The fallen
  // block and the pikes keep 1.15"; and its condition: "the mark must not be dimmed by it"). A standing solid is
  // listed among the bodies (src/scenes/level/kinds.ts, STANDING_SOLIDS), over every danger mark, and so is all
  // its painter lays: a shadow laid in the pillar's own call darkens a mark that lies across it (MEASURED on
  // four drawings of one state, assets-src/floor-la1/proof_pillar_cut.py). So the pillar's painter lays the
  // pillar ALONE, and the ground's painter lays the pillars' shadows with the ground, under every mark and
  // every body (pillar-shadow.test.ts holds that half). Every other solid keeps its shadow in its own call.
  it('lays a Courtyard\'s pillar as its picture alone, with no shadow in its own call (the ground lays it: pillar-shadow.test.ts) and no foot of its own; the other solids\' shadows, their feet\'s, are narrower than the pillar\'s', { timeout: SUMS_MS }, () => {
    expect(PILLAR_SHADOW.wide).toBeGreaterThan(SOLID_SHADOW.wide);
    hold(json as never); registerSolids();
    try {
      // the pillar: no painter of its own answers for a foot (the painter of every form answers, which the scene reads as none)
      expect(lookFor('solid', 'pillar', STONE_FOOT_FORM)).toBe(lookFor('solid', 'pillar', ''));
      expect(paintFoot(solid('pillar', 0))).toEqual([]);
      const widest = (c: string, id: number): number => Math.max(...paintFoot(solid(c, id)).map((s) => s.sx));
      for (let id = 0; id < 12; id++) {
        const got = paintOne(solid('pillar', id));
        expect(got).toHaveLength(1);
        expect(SOLIDS.find((s) => s.frame === got[0]!.what)?.class).toBe('pillar');
        expect([got[0]!.x, got[0]!.y, got[0]!.alpha]).toEqual([3, -2, 1]);
        for (const c of ['small', 'medium']) expect(widest(c, id), c).toBeCloseTo(BODY_L[c]! / 2 * SOLID_SHADOW.wide, 9);
      }
    } finally { unregisterSolids(); drop(json as never); }
  });

  // THE PILLARS' REPEAT (the lead's ruling of Dec 7, 2026, 10:39 AM MT, after his look at the sheet: "YES, cut the
  // offer in as it is"): the plan pins eight pillars (game-plan/BALANCE-feel.md l.305) and the painter gives them
  // the class's pictures by the pillar's number; each picture was cut with the same yellow flower and the same
  // violet spray. solids.py tones one bloom of two of them to the leaves of its own picture and says in
  // solids.json which bloom of which picture is kept, where it lies, and how it read a bloom's colour.
  it('the pictures of the pillar do not all carry the same blooms: each keeps another set, and a toned bloom holds no px of its colour', { timeout: READ_MS }, () => {
    type Bloom = { frame: string; bloom: 'yellow' | 'violet'; box: number[]; px: number; kept: boolean };
    const said = solids as unknown as { blooms?: Bloom[]; blooms_read?: { yellow: { over: number; red: number; green: number }; violet: { over: number; blue: number }; solid: number } };
    expect(said.blooms, 'solids.json names the blooms').toBeDefined();
    const blooms = said.blooms!;
    const how = said.blooms_read!;
    const pillars = SOLIDS.filter((s) => s.class === 'pillar');
    expect(pillars.length).toBeGreaterThan(1);
    const FULL = 255;
    const count = (b: Bloom): number => {
      const f = part.frames.find((x) => x.name === b.frame.split('/')[1])!;
      const img = decodePng(readFileSync(join(SRC, f.file))) as { width: number; height: number; data: Uint8Array };
      let n = 0;
      for (let y = b.box[1]!; y < b.box[3]!; y++) {
        for (let x = b.box[0]!; x < b.box[2]!; x++) {
          const i = (y * img.width + x) * 4;
          const [r, g, bl, a] = [img.data[i]! / FULL, img.data[i + 1]! / FULL, img.data[i + 2]! / FULL, img.data[i + 3]! / FULL];
          if (a <= how.solid) continue;
          if (b.bloom === 'yellow' ? Math.min(r, g) - bl > how.yellow.over && r > how.yellow.red && g > how.yellow.green : (r + bl) / 2 - g > how.violet.over && bl > r * how.violet.blue) n++;
        }
      }
      return n;
    };
    const keeps = new Map<string, string>();
    for (const p of pillars) {
      const mine = blooms.filter((b) => b.frame === p.frame);
      // each picture is said of both blooms, once each
      expect(mine.map((b) => b.bloom).sort(), p.frame).toEqual(['violet', 'yellow']);
      for (const b of mine) {
        expect(b.px, `${p.frame} ${b.bloom}`).toBeGreaterThan(0);
        // read from the picture itself: a kept bloom shows its colour, a toned one none of it
        if (b.kept) expect(count(b), `${p.frame} keeps its ${b.bloom} bloom`).toBeGreaterThan(0);
        else expect(count(b), `${p.frame}: its ${b.bloom} bloom is toned`).toBe(0);
      }
      keeps.set(p.frame, mine.filter((b) => b.kept).map((b) => b.bloom).sort().join(' and '));
    }
    // no two pictures keep the same blooms, and none stands bare of both
    expect(new Set(keeps.values()).size, JSON.stringify([...keeps])).toBe(pillars.length);
    for (const [frame, k] of keeps) expect(k, frame).not.toBe('');
  });

  it('lays a wall the way its spine runs, whatever the way: the painted way and the turn left give the spine\'s own angle', { timeout: SUMS_MS }, () => {
    hold(json as never); registerSolids();
    try {
      let most = 0;
      const steps = 720;
      for (let i = 0; i < steps; i++) {
        const spine = (i / steps) * 2 * Math.PI;
        const half = proseNumber('prop_long_length_L') / 2;
        const wall = solid('long', 5, { x2: Math.cos(spine) * half, y2: Math.sin(spine) * half });
        const foot = paintFoot(wall);
        const got = paintOne(wall);
        expect(got).toHaveLength(1);
        const pic = got[0]!;
        const row = walls.find((s) => s.frame === pic.what)!;
        const painted = pic.sx < 0 ? HALF_TURN - row.angleDeg! * DEG : row.angleDeg! * DEG;
        // the picture's own way and the turn the painter gives it are the spine's way, round the half turn
        expect(Math.abs(turnBetween(painted + pic.rot, spine))).toBeLessThan(1e-9);
        // and no other painted way lay nearer
        for (const w of ways) expect(Math.abs(pic.rot)).toBeLessThanOrEqual(Math.abs(turnBetween(w.angle, spine)) + 1e-9);
        expect(wayFor(ways, spine).turn).toBeCloseTo(pic.rot, 12);
        // the shadow, the foot's, runs along the spine
        expect(foot).toHaveLength(SHADOW_STEPS);
        for (const s of foot) expect(Math.abs(turnBetween(s.rot, spine))).toBeLessThan(1e-9);
        most = Math.max(most, Math.abs(pic.rot));
      }
      // PICK held: no wall is turned from its painting by more than a fifth of a quarter turn
      expect(most / DEG).toBeLessThan(18);
    } finally { unregisterSolids(); drop(json as never); }
  });

  it('a solid that a lord\'s lock cleared sinks to its foot and fades by the share the scene hands, and is then not drawn (addendum 009)', { timeout: SUMS_MS }, () => {
    hold(json as never); registerSolids();
    try {
      // the painted classes: an owed class has no painter of this part to leave by
      expect(PAINTED.length).toBeGreaterThan(0);
      for (const c of PAINTED) {
        // the solid is ALL its painter lays: a pillar's shadow is the ground's to lay, every other solid's its foot's
        const under = 0;
        // THE FOOT GOES WITH THE STONE (the scene hands the foot the same `clearedAt` and `t`): whole at the lock's tick, fainter each step, gone with it
        const footed = (STONE_FOOT_CLASSES as readonly string[]).includes(c);
        const wholeFoot = paintFoot(solid(c, 4), 500);
        expect(wholeFoot.length, c).toBe(footed ? SHADOW_STEPS : 0);
        expect(paintFoot(solid(c, 4, { clearedAt: 500, t: 0 }), 500)).toEqual(wholeFoot);
        let footBefore = strength(wholeFoot);
        const whole = paintOne(solid(c, 4), 500)[under]!;
        // `t` without `clearedAt` is no leaving: a solid that stands is whole whatever its `t`
        expect(leftOf(solid(c, 4, { t: 0.7 }))).toBe(1);
        // at the lock's tick (t 0) it is whole
        expect(paintOne(solid(c, 4, { clearedAt: 500, t: 0 }), 500)[under]).toEqual(whole);
        let before = 1;
        const steps = 30;
        for (let k = 1; k < steps; k++) {
          const got = paintOne(solid(c, 4, { clearedAt: 500, t: k / steps }), 500 + k);
          const pic = got[under]!;
          // the same picture, in the same place, as wide, lower and fainter each step; nothing else is laid
          expect(got).toHaveLength(under + 1);
          expect([pic.what, pic.x, pic.y, pic.sx, pic.rot, pic.ax, pic.ay]).toEqual([whole.what, whole.x, whole.y, whole.sx, whole.rot, whole.ax, whole.ay]);
          expect(pic.alpha).toBeLessThan(before);
          expect(pic.sy / whole.sy).toBeCloseTo(pic.alpha, 12);
          before = pic.alpha;
          if (footed) {
            const foot = paintFoot(solid(c, 4, { clearedAt: 500, t: k / steps }), 500 + k);
            // the same steps in the same place, as wide, each by the share that is left
            expect(foot.map((x) => [x.what, x.x, x.y, x.sx, x.sy, x.rot])).toEqual(wholeFoot.map((x) => [x.what, x.x, x.y, x.sx, x.sy, x.rot]));
            foot.forEach((x, i) => expect(x.alpha / wholeFoot[i]!.alpha).toBeCloseTo(pic.alpha, 12));
            expect(strength(foot)).toBeLessThan(footBefore);
            footBefore = strength(foot);
          }
        }
        expect(paintOne(solid(c, 4, { clearedAt: 500, t: 1 }), 530)).toEqual([]);
        expect(paintFoot(solid(c, 4, { clearedAt: 500, t: 1 }), 530)).toEqual([]);
      }
    } finally { unregisterSolids(); drop(json as never); }
  });
});
