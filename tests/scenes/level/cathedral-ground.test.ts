// THE CATHEDRAL OF DAWN'S SMOKE LIES ON THE GROUND UNDER THE ONE CAP (the keeper's row O2110; the lead's order
// of Dec 8, 2026, 12:09 PM MT, its terms (a) to (d) held here).
//
// THE FAULT ON MAIN: the fusion's smoke is listed by the fusion's own id (src/sim/weapons/cathedral_of_dawn.ts,
// `show(f, 'smoke', circle)`), which is on no ground list (kinds.ts, GROUND_SHAPE_LOOKS). So the smoke that
// goes with the knight is listed over the bodies as a strike is and lies under no cap at all, where
// game-plan/BALANCE-weapons.md l.1211 has the ground effects "never draw above this opacity anywhere".
//
// THE TERMS:
//   (a) the smoke is known from a beam by what the rules say: the look and the kind of the shape, as
//       SHAPES_UNDER_THE_KNIGHT pairs them (kinds.ts), by no guess from a size or a place. The rules' own
//       shapes are read here from the weapon itself, fired on the weapons' bed.
//   (b) the beams and their tells keep their place over the bodies, and nothing laid for them moves.
//       SINCE Dec 10, 2026 (the effects' painter's sweep, his mail of 3:40 AM MT, by the lead's order of 2:38
//       AM MT; sweep-under.test.ts): the beams and the tells, boxes rooted at the knight's place, are listed
//       under the knight and still over every enemy and its marks; nothing laid for them moves.
//   (c) the circle lies in the ground looks' one layer alone, shown once at the ground looks' most, and inside
//       a danger mark as the other ground looks lie; never in the smoke's second layer.
//   (d) its stand-in is the other ground looks' stand-in: nothing new is drawn for it.
// The view is built with no canvas: what is asked is its own bookkeeping. No number of the game is typed:
// every strength is read from the data by its name or is a share of one; a colour is the test's own.
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import type { Container } from 'pixi.js';
import { fusions, settingNumber } from '../../../src/data/index';
import { addHazard } from '../../../src/sim/contract/index';
import type { AnyShape, Hazard, State, WeaponShape } from '../../../src/sim/contract/index';
import type { WorldPainter } from '../../../src/contracts/world';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { DIM_TURN } from '../../../src/scenes/level/dim';
import * as step from '../../../src/scenes/level/ground-step';
import * as kinds from '../../../src/scenes/level/kinds';
import { GROUND_SHAPE_LOOKS, SHAPES_UNDER_THE_KNIGHT, groundShownAt, isKnight, isSmokeLook, riderRadius } from '../../../src/scenes/level/kinds';
import type { DrawItem, ItemKind } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { layItem } from '../../../src/scenes/level/table';
import { WASH_TURN } from '../../../src/scenes/level/wash';
import { ANY, register, unregister } from '../../../src/world/index';
import { fusionRow, runWhile, weaponFixture } from '../../sim/weapons/helper';
import { PHASE_1_WINDOWS, aspectOf, copy, firsts, recorder, windowPx } from './run';

type ViewModule = typeof import('../../../src/scenes/level/view');
type Pixi = typeof import('pixi.js');
let viewModule: ViewModule;
let pixi: Pixi;

beforeAll(async () => {
  vi.stubGlobal('navigator', { userAgent: 'node', maxTouchPoints: 0 });
  pixi = await import('pixi.js');
  pixi.DOMAdapter.set({ ...pixi.DOMAdapter.get(), createCanvas: () => ({ getContext: () => null }) as never });
  viewModule = await import('../../../src/scenes/level/view');
});

/** A test's own limit: the weapon is fired on its bed, the view is built with no canvas. No number of the game. */
const TEST_MS = 120_000;
const MOST = settingNumber('weapon_ground_alpha_max');
const SHARE = settingNumber('effect_in_mark_alpha');
const R = riderRadius();
/** The Cathedral of Dawn's id of the data: the look every shape of it is listed by. */
const CATHEDRAL = 'cathedral_of_dawn';
/** The Censer's id of the data: the look of the smoke that has a layer of its own. */
const CENSER = 'censer';
/** Another ground look: the first of the list that is not the Censer's smoke. */
const OTHER = GROUND_SHAPE_LOOKS.find((look) => !isSmokeLook(look))!;
/** The names the rules give the Cathedral's shapes, by their first word (cathedral_of_dawn.ts: show, flash). */
const WORD = { smoke: 'smoke', beam: 'beam', tell: 'tell' } as const;
/** The colours the test's painters lay in, so that a part says what it is: the test's own. */
const SMOKE_COLOUR = 0xff0000;
const BEAM_COLOUR = 0x00ff00;
const CENSER_COLOUR = 0x0000ff;
/** What the test's painter asks for a circle: under the ground looks' most, at it, and the whole (over it). */
const SMOKE_ASKED = [MOST / 2, MOST, 1];
/** What it asks for any other shape: under the most and the whole. */
const BEAM_ASKED = [MOST / 2, 1];
/** Places a picture is asked at between two ticks: no number of the game. */
const ALPHAS = [0, 0.5, 1] as const;

/** A name of the scene read from the module that holds it, so that the test says by its own word where one is missing. */
const nameOf = <T>(module: object, name: string): T | undefined => (module as Record<string, unknown>)[name] as T | undefined;
/** The pairs of a look and a kind of shape that lie on the ground (kinds.ts), as SHAPES_UNDER_THE_KNIGHT is written. */
const pairs = (): readonly (readonly [string, string])[] | undefined => nameOf(kinds, 'SHAPES_ON_THE_GROUND');

const lines: string[] = [];
afterEach(() => {
  for (const look of lines.splice(0)) unregister('shape', look, ANY);
});

/** The test's painter of a weapon's shapes: a circle in the smoke's colour, every other shape in the beam's. */
const painter: WorldPainter = (it, s) => {
  if (it.shape === 'circle') for (const a of SMOKE_ASKED) s.add('disc', it.x, it.y, it.size, it.size, 0, SMOKE_COLOUR, a);
  else for (const a of BEAM_ASKED) s.add('box', it.x, it.y, it.size, it.size, 0, BEAM_COLOUR, a);
};
const censerPainter: WorldPainter = (it, s) => {
  s.add('disc', it.x, it.y, it.size, it.size, 0, CENSER_COLOUR, MOST);
};
/** A painter saying the word of a listed look (WorldPainter.dimInMark). */
const listed = (p: WorldPainter): WorldPainter => Object.assign((item: Parameters<WorldPainter>[0], sink: Parameters<WorldPainter>[1]) => p(item, sink), { dimInMark: true as const });
function paint(look: string, p: WorldPainter): void {
  lines.push(look);
  register('shape', look, ANY, p);
}

/** A shape of the rules moved by a step of the ground: its kind and its sizes as the rules gave them. */
function moved(shape: AnyShape, dx: number, dy: number): AnyShape {
  if (shape.kind === 'capsule') return { ...shape, x0: shape.x0 + dx, y0: shape.y0 + dy, x1: shape.x1 + dx, y1: shape.y1 + dy };
  return { ...shape, x: shape.x + dx, y: shape.y + dy };
}

/** The Cathedral's shapes as the rules said them on one tick of its bed: the tick, the knight's place, and each shape with the first word of its name. */
interface Said { tick: number; at: { x: number; y: number }; shapes: { word: string; shape: WeaponShape }[] }

/**
 * The fusion fired on the weapons' own bed (tests/sim/weapons/helper.ts), carried as a fusion is, until the
 * rules have said a smoke with a beam's tell and a smoke with a beam's flash: the two ticks, as said.
 */
function rulesSay(): { told: Said; flashed: Said; words: Map<string, Set<string>> } {
  const row = fusionRow(CATHEDRAL);
  const fx = weaponFixture(CATHEDRAL, row.rank, row.form);
  const words = new Map<string, Set<string>>();
  let told: Said | null = null;
  let flashed: Said | null = null;
  const read = (): void => {
    const ids = fx.state.build.own['shapeIds'] as Record<string, number>;
    const lead = `${CATHEDRAL}|`;
    const now: Said = { tick: fx.state.clock.tick, at: { ...fx.state.rider.pos }, shapes: [] };
    for (const shape of fx.state.shapes) {
      const key = Object.keys(ids).find((k) => k.startsWith(lead) && ids[k] === shape.id);
      expect(key, `the shape ${shape.id} of ${shape.weapon} has a name`).toBeDefined();
      const word = /^[A-Za-z]*/.exec(key!.slice(lead.length))![0];
      if (!words.has(word)) words.set(word, new Set());
      words.get(word)!.add(shape.shape.kind);
      now.shapes.push({ word, shape: { ...shape, shape: { ...shape.shape } } });
    }
    const has = (word: string): boolean => now.shapes.some((s) => s.word === word);
    // The tell after a flash was seen: a tell of the star's second flash, with every beam of it.
    if (told === null && flashed !== null && has(WORD.smoke) && has(WORD.tell)) told = now;
    if (flashed === null && has(WORD.smoke) && has(WORD.beam)) flashed = now;
  };
  // The list is read after each tick's fire: `each` runs before the next one, and once more at the end.
  runWhile(fx, () => told === null || flashed === null, read);
  read();
  return { told: told!, flashed: flashed!, words };
}

/** The shapes of a tick of the rules laid in a scene's state about its knight, on its clock; `as` names another look for a shape. */
function lay(state: State, said: Said, as: (word: string) => string = () => CATHEDRAL): void {
  const dx = state.rider.pos.x - said.at.x;
  const dy = state.rider.pos.y - said.at.y;
  const dt = state.clock.tick - said.tick;
  state.shapes = said.shapes.map(({ word, shape }, i) => {
    const look = as(word);
    return { ...shape, id: i + 1, slot: 0, weapon: look, form: look === CATHEDRAL ? shape.form : 'base', from: shape.from + dt, until: shape.until + dt, shape: moved(shape.shape, dx, dy) };
  });
}

/** A danger mark across the knight's place, so across the smoke that goes with him. */
function mark(state: State): Hazard {
  const tick = state.clock.tick;
  const { x, y } = state.rider.pos;
  return addHazard(state, {
    ownerId: -1, owner: 'enemies', attack: 'a test mark', class: 'Hit', phase: 'live', shape: { kind: 'circle', x, y, r: R },
    liveAt: tick, endAt: tick + 2, once: false, raw: 1, own: {},
  });
}

const shapesOf = (list: DrawItem[]): DrawItem[] => list.filter((it) => it.kind === 'shape');
const smokeOf = (list: DrawItem[]): DrawItem[] => shapesOf(list).filter((it) => it.look === CATHEDRAL && it.shape === 'circle');
const beamsOf = (list: DrawItem[]): DrawItem[] => shapesOf(list).filter((it) => it.look === CATHEDRAL && it.shape !== 'circle');

/** What the ground looks lie over and under (weapon-shapes.test.ts, R60). */
const UNDER: readonly ItemKind[] = ['ground', 'prop', 'arena', 'warning', 'hazard'];
const OVER: readonly ItemKind[] = ['gem', 'coin', 'pickup', 'chest', 'solid', 'enemy', 'health', 'rider', 'shot'];
/** What a beam and a tell lie over since they are under the knight: every body but him, and its marks (under-knight-shapes.test.ts). */
const BEAMS_OVER: readonly ItemKind[] = ['gem', 'coin', 'pickup', 'chest', 'enemy', 'health'];

function bed(set: (state: State) => void) {
  const name = PHASE_1_WINDOWS[0];
  const dev = demoScene(aspectOf(name));
  dev.state.hazards.length = 0;
  set(dev.state);
  const size = windowPx(name);
  const scene = new viewModule.LevelView();
  scene.resize(size.width, size.height);
  scene.tick(dev.state, dev.events);
  scene.draw(dev.state, 0);
  return { dev, scene };
}

const boxOf = (scene: { root: Container }): Container => scene.root.children[0] as Container;
const kids = (box: Container): Container[] => (box.children as Container[]).filter((c) => c.visible && c.label !== WASH_TURN);
const isDim = (c: Container): boolean => typeof c.label === 'string' && c.label.startsWith(DIM_TURN);
const named = (box: Container, label: string): Container | undefined => kids(box).find((c) => c.label === label);
const of = (box: Container | undefined, colour: number): Container[] => (box ? kids(box).filter((c) => !isDim(c) && c.tint === colour) : []);
const smokeLayer = (): string => nameOf<string>(viewModule, 'SMOKE_LAYER')!;
/** The names of the layers, the caps' turns and the caps' pictures a picture's box shows, in its order. */
function capsOf(box: Container): string[] {
  const names = new Set([step.CAP_TURN, step.CAP_SHOWN, viewModule.GROUND_LAYER, smokeLayer(), nameOf<string>(step, 'SMOKE_TURN')!, nameOf<string>(step, 'SMOKE_SHOWN')!]);
  return kids(box).map((c) => c.label).filter((label) => names.has(label));
}
type Facts = { now: { x: number; y: number; w: number; h: number } | null; made: number; gone: number };
const smokeTexture = (scene: object): Facts => (scene as { smokeTexture: () => Facts }).smokeTexture();

/** A part as it lies: its place, its size, its turn, its colour and its strength. */
const lies = (c: Container): string => JSON.stringify([c.x, c.y, c.scale.x, c.scale.y, c.rotation, c.tint, c.alpha]);
/**
 * What a picture holds of the test's two colours, in its order: the parts of the picture's own layer, those of
 * the ground looks' layer and of the smoke's, each with the turns of the dim about it, and the caps' strengths.
 */
function pictureOf(scene: { root: Container }): string[] {
  const out: string[] = [];
  const mine = (c: Container): boolean => c.tint === SMOKE_COLOUR || c.tint === BEAM_COLOUR;
  const walk = (box: Container, where: string): void => {
    for (const c of kids(box)) {
      if (isDim(c)) out.push(`${where} ${c.label}`);
      else if (c.label === viewModule.GROUND_LAYER) walk(c, 'ground');
      else if (c.label === smokeLayer()) walk(c, 'smoke');
      else if (c.label === step.CAP_SHOWN || c.label === nameOf<string>(step, 'SMOKE_SHOWN')) out.push(`${where} ${c.label} at ${c.alpha}`);
      else if (mine(c)) out.push(`${where} ${lies(c)}`);
    }
  };
  walk(boxOf(scene), 'own');
  return out;
}

describe('the Cathedral of Dawn\'s smoke lies on the ground under the one cap; its beams stay over the bodies (row O2110)', () => {
  it('(a) the rules say the smoke as a circle and every beam and tell as a box, and the scene names that one pair and no look alone', () => {
    expect(Object.keys(fusions)).toContain(CATHEDRAL);
    const { words, told, flashed } = rulesSay();
    // Every shape the fusion lays is one of the three, and the kind of its shape tells the smoke from the rest.
    expect([...words.keys()].sort()).toEqual(Object.values(WORD).sort());
    expect([...words.get(WORD.smoke)!]).toEqual(['circle']);
    expect([...words.get(WORD.beam)!]).toEqual(['box']);
    expect([...words.get(WORD.tell)!]).toEqual(['box']);
    for (const said of [told, flashed]) expect(said.shapes.filter((s) => s.word === WORD.smoke).length).toBe(1);
    // The scene's word for it: the pair, as SHAPES_UNDER_THE_KNIGHT pairs a look with a kind of shape.
    expect(pairs(), 'kinds.ts names the pairs of a look and a kind of shape that lie on the ground').toBeDefined();
    expect(pairs()!.map(([look, shape]) => `${look} ${shape}`)).toEqual([`${CATHEDRAL} circle`]);
    // The look alone is no ground look: a beam of it is none. Nor is the pair of the shapes under the knight:
    // of that row is the beam's box alone (sweep-under.test.ts).
    expect(GROUND_SHAPE_LOOKS).not.toContain(CATHEDRAL);
    expect(SHAPES_UNDER_THE_KNIGHT.filter(([look]) => look === CATHEDRAL).map(([, shape]) => shape)).toEqual(['box']);
    expect(isSmokeLook(CATHEDRAL)).toBe(false);
  }, TEST_MS);

  it('(a), (b) the list: the smoke with the ground looks under every body, live and kept; the beams and the tells under the knight and over every other body, a strike\'s shape of another weapon over him, in every window of Phase 1', () => {
    const { told, flashed } = rulesSay();
    for (const name of PHASE_1_WINDOWS) for (const said of [told, flashed]) {
      const dev = demoScene(aspectOf(name));
      const state = dev.state;
      const starter = state.meta.start.loadout.starter;
      lay(state, said);
      const n = state.shapes.length;
      // Two controls: a ground look at the smoke's place, and the starter's shape in the place and kind of the first beam.
      const smoke = state.shapes.find((s) => s.shape.kind === 'circle')!;
      const beam = state.shapes.find((s) => s.shape.kind !== 'circle')!;
      state.shapes.push({ ...smoke, id: n + 1, weapon: OTHER, form: 'base' }, { ...beam, id: n + 2, weapon: starter, form: 'base' });
      const model = new SceneModel();
      model.tick(state, dev.events);
      const check = (where: string): void => {
        for (const alpha of ALPHAS) {
          const list = firsts(copy(model.list(state, alpha)));
          const at = (it: DrawItem): number => list.indexOf(it);
          const knight = list.findIndex(isKnight);
          expect(smokeOf(list).length, where).toBe(1);
          expect(beamsOf(list).length, where).toBe(n - 1);
          const ground = list.find((it) => it.kind === 'shape' && it.id === n + 1)!;
          const strike = list.find((it) => it.kind === 'shape' && it.id === n + 2)!;
          // The smoke: with the ground looks, nothing but a shape between it and the control; under every body.
          const s = smokeOf(list)[0]!;
          for (const it of list.slice(Math.min(at(s), at(ground)), Math.max(at(s), at(ground)) + 1)) expect(it.kind, where).toBe('shape');
          for (const it of list) {
            // A mark's first listing: its line over the bodies is a later one (kinds.ts, DrawItem.line).
            if (UNDER.includes(it.kind) && it.line !== true) expect(at(it), `${where}: the smoke over ${it.kind} ${it.id}`).toBeLessThan(at(s));
            if (OVER.includes(it.kind)) expect(at(it), `${where}: the smoke under ${it.kind} ${it.id}`).toBeGreaterThan(at(s));
          }
          // The beams and the tells: under the knight and over every body but him (the sweep of Dec 10, 2026:
          // sweep-under.test.ts). RED CONTROL: the starter's shape in a beam's place and kind stays over him.
          expect(at(strike), `${where}: the starter's shape over the knight`).toBeGreaterThan(knight);
          for (const b of beamsOf(list)) {
            expect(at(b), `${where}: beam ${b.id} under the knight`).toBeLessThan(knight);
            // The striking part of a body that winds up is laid over the knight (model.ts): it is no body under him.
            for (const it of list) if (BEAMS_OVER.includes(it.kind) && it.windPart !== true) expect(at(it), `${where}: beam ${b.id} over ${it.kind} ${it.id}`).toBeLessThan(at(b));
          }
        }
      };
      check(`${name}, live`);
      // Kept: on the tick after they left the rules' list.
      state.shapes = [];
      state.clock.tick++;
      state.run.gateTick++;
      model.tick(state, []);
      check(`${name}, kept`);
    }
  }, TEST_MS);

  it('(d) the stand-in: the smoke is laid by the stand-in of the other ground looks, part for part; (b) a beam by the stand-in of a strike\'s shape, part for part', () => {
    const { told, flashed } = rulesSay();
    for (const said of [told, flashed]) {
      const dev = demoScene(aspectOf(PHASE_1_WINDOWS[0]));
      lay(dev.state, said);
      const model = new SceneModel();
      model.tick(dev.state, dev.events);
      const list = firsts(copy(model.list(dev.state, 0)));
      const parts = (it: DrawItem): unknown => {
        const rec = recorder();
        layItem(it, rec.sink);
        return { parts: rec.parts, pictures: rec.pictures };
      };
      const s = smokeOf(list)[0]!;
      expect((parts(s) as { parts: unknown[] }).parts.length).toBeGreaterThan(0);
      expect(parts(s)).toEqual(parts({ ...s, look: OTHER }));
      // RED CONTROL: the stand-in of a strike's shape lays the circle otherwise (its edge alone, no fill).
      expect(parts({ ...s, look: OTHER })).not.toEqual(parts({ ...s, look: dev.state.meta.start.loadout.starter }));
      for (const b of beamsOf(list)) {
        expect((parts(b) as { parts: unknown[] }).parts.length).toBeGreaterThan(0);
        expect(parts(b)).toEqual(parts({ ...b, look: dev.state.meta.start.loadout.starter }));
      }
    }
  }, TEST_MS);

  it('(c) no mark, the stand-in and a painter: the circle lies in the ground looks\' one layer alone, shown once at the ground looks\' strength; (b) the beams in the picture\'s own layer at the strengths asked; no layer and no texture of the smoke\'s', () => {
    const { told, flashed } = rulesSay();
    for (const painted of [false, true]) for (const said of [told, flashed]) {
      if (painted) paint(CATHEDRAL, painter);
      const { scene } = bed((state) => lay(state, said));
      const box = boxOf(scene);
      expect(capsOf(box)).toEqual([step.CAP_TURN, viewModule.GROUND_LAYER, step.CAP_TURN, step.CAP_SHOWN]);
      expect(named(box, step.CAP_SHOWN)!.alpha).toBe(groundShownAt());
      expect(groundShownAt()).toBeLessThanOrEqual(MOST);
      expect(smokeTexture(scene).now).toBeNull();
      expect(smokeTexture(scene).made).toBe(0);
      if (painted) {
        const ground = named(box, viewModule.GROUND_LAYER)!;
        // The circle: every part in the layer, held to the whole of it, so at or under the most on the screen; none outside.
        expect(of(ground, SMOKE_COLOUR).map((g) => g.alpha)).toEqual(SMOKE_ASKED.map((a) => Math.min(1, a / MOST)));
        expect(of(box, SMOKE_COLOUR)).toEqual([]);
        for (const g of of(ground, SMOKE_COLOUR)) expect(g.alpha * groundShownAt()).toBeLessThanOrEqual(MOST);
        // The beams: every part in the picture's own layer as asked, the whole too; none in the ground looks' layer.
        const beams = said.shapes.filter((s) => s.word !== WORD.smoke).length;
        expect(of(box, BEAM_COLOUR).map((g) => g.alpha)).toEqual(Array.from({ length: beams }, () => BEAM_ASKED).flat());
        expect(of(ground, BEAM_COLOUR)).toEqual([]);
      }
      scene.destroy();
      for (const look of lines.splice(0)) unregister('shape', look, ANY);
    }
  }, TEST_MS);

  it('(c) inside a danger mark the circle lies as another ground look lies, and (b) the beams as a strike\'s shape of another weapon: the same picture part for part, with a listed painter and with one that is not', () => {
    const { told, flashed } = rulesSay();
    for (const how of [listed(painter), painter]) for (const said of [told, flashed]) {
      const starter = demoScene(aspectOf(PHASE_1_WINDOWS[0])).state.meta.start.loadout.starter;
      for (const look of [CATHEDRAL, OTHER, starter]) paint(look, how);
      const cathedral = bed((state) => { mark(state); lay(state, said); });
      // The same shapes by the looks of another ground look (the circle) and of the starter (the boxes).
      const control = bed((state) => { mark(state); lay(state, said, (word) => (word === WORD.smoke ? OTHER : starter)); });
      const got = pictureOf(cathedral.scene);
      expect(got.some((row) => row.startsWith('ground ') && row.includes(String(SMOKE_COLOUR)))).toBe(true);
      expect(got.some((row) => row.startsWith('own ') && row.includes(String(BEAM_COLOUR)))).toBe(true);
      expect(got).toEqual(pictureOf(control.scene));
      if ('dimInMark' in how) {
        // The listed circle's second laying, where the bit is set, at the share of the most: R88, as every listed ground look.
        const ground = named(boxOf(cathedral.scene), viewModule.GROUND_LAYER)!;
        const alphas = of(ground, SMOKE_COLOUR).map((g) => g.alpha);
        expect(alphas.length).toBe(SMOKE_ASKED.length * 2);
        for (const a of SMOKE_ASKED) expect(alphas).toContain(Math.min(1, (a * SHARE) / MOST));
      }
      cathedral.scene.destroy();
      control.scene.destroy();
      for (const look of lines.splice(0)) unregister('shape', look, ANY);
    }
  }, TEST_MS);

  it('(c) beside the Censer\'s listed smoke, with a mark and with none: the smoke\'s own layer holds the Censer\'s parts and no part of the Cathedral\'s circle, which lies in the ground looks\' layer', () => {
    const { told } = rulesSay();
    for (const marked of [false, true]) {
      paint(CATHEDRAL, listed(painter));
      paint(CENSER, listed(censerPainter));
      const { scene } = bed((state) => {
        if (marked) mark(state);
        lay(state, told);
        const smoke = state.shapes.find((s) => s.shape.kind === 'circle')!;
        state.shapes.push({ ...smoke, id: state.shapes.length + 1, weapon: CENSER, form: 'base' });
      });
      const box = boxOf(scene);
      const layer = named(box, smokeLayer());
      expect(layer, 'the Censer\'s smoke has its layer').toBeDefined();
      expect(of(layer, CENSER_COLOUR).length).toBeGreaterThan(0);
      expect(of(layer, SMOKE_COLOUR)).toEqual([]);
      expect(of(layer, BEAM_COLOUR)).toEqual([]);
      expect(of(named(box, viewModule.GROUND_LAYER), SMOKE_COLOUR).length).toBeGreaterThanOrEqual(SMOKE_ASKED.length);
      expect(of(box, SMOKE_COLOUR)).toEqual([]);
      scene.destroy();
      for (const look of lines.splice(0)) unregister('shape', look, ANY);
    }
  }, TEST_MS);
});
