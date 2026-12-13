// The three layers the light pass can take apart, and the views of the light (kit/REQUESTS.md R2, l.18:
// "Three layers the light pass can take apart (the field and props; the bodies and effects; after the light:
// marks, shots, the outline, numbers), and the diagnostic names `albedo`, `light`, `marks`, `edges` in
// `setDiagnostic`"; kit/03-METHOD.md l.152: "Marks, enemy shots and the outline pair are drawn after the
// light and are not changed by it"; the lead's order of Dec 10, 2026, 4:40 PM MT: "the layers alone move no
// picture of the game").
// THE FORM (agreed with the light's owner, Dec 10, 2026, 4:48 and 4:50 PM MT; src/contracts/level-scene.ts,
// LevelLight): the order of the list stays as it is, since in it the marks lie under the bodies, the
// standing props among them and the knight over lines and bars. Each kind of item has one class. The light's
// node stands right over the ground and under all else; every other item of the field and of the bodies is
// asked a tint once, at its place, by its kind, and each of its parts carries its own colour times it; an
// item after the light is never asked.
// With no painter entered every item is its stand-in (table.ts), so each part is known by its item.
// The colours of the light here are made up for the test; no number of the game is typed.
import { beforeAll, describe, expect, it, vi } from 'vitest';
import type { Container } from 'pixi.js';
import type { LevelLight, LevelLightView, LevelScene, SceneDiagnostic } from '../../../src/contracts/level-scene';
import { proseNumber, settingNumber } from '../../../src/data/index';
import { ZOOM_NONE, ticksOf } from '../../../src/sim/contract/index';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import * as kinds from '../../../src/scenes/level/kinds';
import { ITEM_KINDS } from '../../../src/scenes/level/kinds';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { WASH_TURN } from '../../../src/scenes/level/wash';
import { asAsked, aspectOf, copy, layRow, recorder, windowPx } from './run';
import type { Part } from './run';

type ViewModule = typeof import('../../../src/scenes/level/view');
type IndexModule = typeof import('../../../src/scenes/level/index');
type Pixi = typeof import('pixi.js');
let indexModule: IndexModule;
let pixi: Pixi;

beforeAll(async () => {
  vi.stubGlobal('navigator', { userAgent: 'node', maxTouchPoints: 0 });
  pixi = await import('pixi.js');
  indexModule = await import('../../../src/scenes/level/index');
});

const WINDOW = 'wide';
const ALPHA = 0.5;
const WHITE = 0xffffff;
const FULL = 255;
/** The classes of R2, in its words' order. */
const CLASSES = ['field', 'bodies', 'after'] as const;
type Class = (typeof CLASSES)[number];
/** The table of the classes, as kinds.ts holds it. */
const classes = (): Record<string, Class> | undefined => (kinds as unknown as { LIGHT_CLASS?: Record<string, Class> }).LIGHT_CLASS;
/** What R2 names of each class, by the scene's kinds. */
const NAMED: Record<Class, readonly DrawItem['kind'][]> = {
  field: ['ground', 'prop', 'solid', 'arenaWall'],
  bodies: ['enemy', 'rider', 'swing', 'shape', 'spark', 'burst'],
  after: ['arena', 'warning', 'hazard', 'ring', 'shot', 'number', 'health', 'status'],
};
/** The danger marks' rows (kit/REQUESTS.md R33, l.49: "the rows `hazard`, `warning`, `arena`, `ring`"). */
const MARKS: readonly string[] = ['hazard', 'warning', 'arena', 'ring'];
/** The kinds whose painters lay the outline pair and the contact shadow. */
const EDGED: readonly string[] = ['enemy', 'rider'];

const world = (scene: LevelScene): Container => scene.root.children[0] as Container;
const ghostOf = (scene: LevelScene): Container => scene.root.children[1] as Container;
const shown = (box: Container): Container[] => asAsked(box.children as Container[]).filter((c) => c.visible && c.label !== WASH_TURN);
/** One colour times another, channel by channel, as a tint multiplies. */
const times = (a: number, b: number): number => [16, 8, 0].reduce((out, shift) => out | (Math.round((((a >>> shift) & FULL) * ((b >>> shift) & FULL)) / FULL) << shift), 0);
/** A made-up colour of the light for a kind: another for each kind, none white. */
const colourOf = (kind: string): number => {
  const i = ITEM_KINDS.indexOf(kind as DrawItem['kind']) + 1;
  return ((FULL - i) << 16) | ((FULL - 2 * i) << 8) | (FULL - 3 * i);
};

interface Want { kind: string; part: Part }
/** The parts the table gives for the demo's state, each with the kind of its item, and the items in their order. */
function wanted(dev: ReturnType<typeof demoScene>): { parts: Want[]; items: DrawItem[] } {
  const model = new SceneModel();
  model.tick(dev.state, dev.events);
  const items = copy(model.list(dev.state, ALPHA));
  const parts: Want[] = [];
  for (const it of items) {
    const rec = recorder();
    layRow(it, { ...rec.sink, wash: rec.sink.add });
    for (const p of rec.parts) if (p.sx !== 0 && p.sy !== 0 && p.alpha > 0) parts.push({ kind: it.kind, part: p });
  }
  return { parts, items };
}

type Call = { word: 'begin'; view: LevelLightView; before: boolean } | { word: 'at'; x: number; y: number; kind: string } | { word: 'shown'; on: boolean };
/** A light of the test: it keeps every call, answers `answer` while shown and white while hidden. */
function lightOf(answer: (kind: string) => number): { light: LevelLight; calls: Call[] } {
  const calls: Call[] = [];
  let on = true;
  const light: LevelLight = {
    node: new pixi.Container(),
    nodeBefore: new pixi.Container(),
    begin: (_state, _alpha, view, before) => { calls.push({ word: 'begin', view: { ...view }, before }); },
    at: (x, y, kind) => { calls.push({ word: 'at', x, y, kind }); return on ? answer(kind) : WHITE; },
    setShown: (to) => { on = to; calls.push({ word: 'shown', on: to }); },
  };
  return { light, calls };
}

/** The demo's state at the window itself, ticked once, in a scene of its own. */
function bed(): { dev: ReturnType<typeof demoScene>; scene: LevelScene; px: { width: number; height: number } } {
  const px = windowPx(WINDOW);
  const dev = demoScene(aspectOf(WINDOW), undefined, ZOOM_NONE);
  const scene = indexModule.createLevelScene();
  scene.resize(px.width, px.height);
  scene.tick(dev.state, dev.events);
  return { dev, scene, px };
}

const facts = (g: Container): number[] => [g.position.x, g.position.y, g.scale.x, g.scale.y, g.alpha, g.tint, g.rotation];

describe('the three layers the light pass can take apart (R2)', () => {
  it('gives every kind of item one class, and R2\'s words their classes', () => {
    const table = classes();
    expect(table, 'kinds.ts holds no table LIGHT_CLASS').toBeDefined();
    expect(Object.keys(table!).sort()).toEqual([...ITEM_KINDS].sort());
    for (const kind of ITEM_KINDS) expect(CLASSES, kind).toContain(table![kind]);
    for (const c of CLASSES) for (const kind of NAMED[c]) expect(table![kind], kind).toBe(c);
  });

  it('moves no part of the picture: with a light that answers white every part is as with none, and the light\'s node stands right over the ground', () => {
    const none = bed();
    const lit = bed();
    const { light } = lightOf(() => WHITE);
    expect(typeof lit.scene.setLight, 'the scene has no door setLight').toBe('function');
    lit.scene.setLight!(light);
    none.scene.draw(none.dev.state, ALPHA);
    lit.scene.draw(lit.dev.state, ALPHA);
    const want = wanted(lit.dev);
    const plain = shown(world(none.scene));
    const got = shown(world(lit.scene));
    // The ground is the list's first item and its parts the picture's first; the node is the next child shown.
    const ground = want.parts.filter((w) => w.kind === 'ground').length;
    expect(ground).toBeGreaterThan(0);
    expect(want.parts.slice(0, ground).every((w) => w.kind === 'ground')).toBe(true);
    expect(light.node.parent).toBe(world(lit.scene));
    expect(got.indexOf(light.node)).toBe(ground);
    expect(light.nodeBefore.parent).toBeNull();
    const parts = got.filter((c) => c !== light.node);
    expect(parts.length).toBe(plain.length);
    expect(parts.length).toBe(want.parts.length);
    parts.forEach((g, i) => expect(facts(g), `part ${i}, ${want.parts[i]!.kind}`).toEqual(facts(plain[i]!)));
    // Taken away again, the node is no child of the picture and the picture is the same.
    lit.scene.setLight!(null);
    lit.scene.draw(lit.dev.state, ALPHA);
    expect(light.node.parent).toBeNull();
    const again = shown(world(lit.scene));
    expect(again.length).toBe(plain.length);
    again.forEach((g, i) => expect(facts(g)).toEqual(facts(plain[i]!)));
    none.scene.destroy();
    lit.scene.destroy();
  });

  it('begins the light once a picture, before the first item is asked, with the view the world is laid with', () => {
    const { dev, scene, px } = bed();
    const { light, calls } = lightOf(colourOf);
    scene.setLight!(light);
    calls.length = 0;
    scene.draw(dev.state, ALPHA);
    const begins = calls.filter((c) => c.word === 'begin');
    expect(begins.length).toBe(1);
    expect(calls[0]!.word).toBe('begin');
    const first = begins[0] as Extract<Call, { word: 'begin' }>;
    expect(first.before).toBe(false);
    const box = world(scene);
    const cam = (scene as InstanceType<ViewModule['LevelView']>).pictureCamera()!;
    expect(first.view).toEqual({ x: cam.x, y: cam.y, w: cam.w, h: cam.h, pxPerL: box.scale.x, widthPx: px.width, heightPx: px.height, shakeL: (scene as InstanceType<ViewModule['LevelView']>).shake().amplitudeL });
    // A second picture begins it again, once.
    scene.draw(dev.state, ALPHA);
    expect(calls.filter((c) => c.word === 'begin').length).toBe(2);
    scene.destroy();
  });

  it('asks the light once for each item of the field and of the bodies but the ground, at its place and by its kind, and never for one after the light; each part carries its own colour times the answer', () => {
    const table = classes();
    expect(table, 'kinds.ts holds no table LIGHT_CLASS').toBeDefined();
    const { dev, scene } = bed();
    const { light, calls } = lightOf(colourOf);
    scene.setLight!(light);
    scene.draw(dev.state, ALPHA);
    const want = wanted(dev);
    const asked = calls.filter((c): c is Extract<Call, { word: 'at' }> => c.word === 'at');
    const lit = want.items.filter((it) => it.kind !== 'ground' && table![it.kind] !== 'after');
    expect(lit.length).toBeGreaterThan(0);
    expect(asked.map((c) => [c.kind, c.x, c.y])).toEqual(lit.map((it) => [it.kind, it.x, it.y]));
    // The bed holds all three classes, and a kind after the light that is asked nothing.
    for (const c of CLASSES) expect(want.parts.some((w) => table![w.kind] === c), c).toBe(true);
    const got = shown(world(scene)).filter((c) => c !== light.node);
    expect(got.length).toBe(want.parts.length);
    want.parts.forEach((w, i) => {
      const own = w.part.colour;
      const tint = w.kind === 'ground' || table![w.kind] === 'after' ? own : times(own, colourOf(w.kind));
      expect(got[i]!.tint, `part ${i}, ${w.kind}`).toBe(tint);
    });
    // RED CONTROL: at least one part's colour is changed by its light.
    expect(want.parts.some((w, i) => got[i]!.tint !== w.part.colour)).toBe(true);
    scene.destroy();
  });

  it('lays the light of the picture before a cut once, in that picture, under Reduce motion', () => {
    const px = windowPx(WINDOW);
    const dev = demoScene(aspectOf(WINDOW));
    const state = dev.state;
    const base = state.view.base;
    const end = settingNumber('boss_camera_max_zoom_out');
    const fades = ticksOf(proseNumber('reduce_motion_boss_camera_crossfade_s'));
    const scene = indexModule.createLevelScene();
    scene.resize(px.width, px.height);
    scene.setReduceMotion(true);
    const { light, calls } = lightOf(colourOf);
    scene.setLight!(light);
    const tick = (zoom: number): void => {
      state.clock.tick++;
      state.view.zoom = zoom;
      state.view.w = base.w * zoom;
      state.view.h = base.h * zoom;
      scene.tick(state, []);
    };
    tick(ZOOM_NONE);
    tick(ZOOM_NONE);
    scene.draw(state, 1);
    expect(calls.some((c) => c.word === 'begin' && c.before)).toBe(false);
    const scaleBefore = world(scene).scale.x;
    // The step: the picture before is begun first, at its own scale, then the picture of the tick.
    calls.length = 0;
    tick(end);
    scene.draw(state, 0);
    const begins = calls.filter((c): c is Extract<Call, { word: 'begin' }> => c.word === 'begin');
    expect(begins.map((b) => b.before)).toEqual([true, false]);
    expect(begins[0]!.view.pxPerL).toBeCloseTo(scaleBefore);
    expect(begins[1]!.view.pxPerL).toBeCloseTo(world(scene).scale.x);
    expect(light.nodeBefore.parent).toBe(ghostOf(scene));
    expect(light.node.parent).toBe(world(scene));
    // While it fades it is not begun again; when the fade has run the node is out of it.
    calls.length = 0;
    tick(end);
    scene.draw(state, 0);
    expect(calls.filter((c) => c.word === 'begin' && c.before).length).toBe(0);
    for (let i = 1; i < fades; i++) tick(end);
    scene.draw(state, 0);
    expect(ghostOf(scene).visible).toBe(false);
    expect(light.nodeBefore.parent).toBeNull();
    scene.destroy();
  });
});

describe('the views of the light in setDiagnostic (R2)', () => {
  it('takes albedo, light, marks and edges, and names its views to one it lacks', () => {
    const { scene } = bed();
    for (const name of ['albedo', 'light', 'marks', 'edges', 'standins', 'none'] as const satisfies readonly SceneDiagnostic[]) expect(() => scene.setDiagnostic(name), name).not.toThrow();
    expect(() => scene.setDiagnostic('no_such_view' as 'none')).toThrow(/no_such_view.*albedo.*light.*marks.*edges/);
    scene.destroy();
  });

  it('albedo: the light is hidden and the picture is the picture with no light; none shows it again', () => {
    const none = bed();
    const lit = bed();
    const { light, calls } = lightOf(colourOf);
    lit.scene.setLight!(light);
    lit.scene.setDiagnostic('albedo');
    expect(calls.filter((c) => c.word === 'shown').pop()).toEqual({ word: 'shown', on: false });
    none.scene.draw(none.dev.state, ALPHA);
    lit.scene.draw(lit.dev.state, ALPHA);
    const plain = shown(world(none.scene));
    const got = shown(world(lit.scene)).filter((c) => c !== light.node);
    expect(got.length).toBe(plain.length);
    got.forEach((g, i) => expect(facts(g)).toEqual(facts(plain[i]!)));
    lit.scene.setDiagnostic('none');
    expect(calls.filter((c) => c.word === 'shown').pop()).toEqual({ word: 'shown', on: true });
    lit.scene.draw(lit.dev.state, ALPHA);
    expect(shown(world(lit.scene)).filter((c) => c !== light.node).some((g, i) => g.tint !== plain[i]!.tint)).toBe(true);
    none.scene.destroy();
    lit.scene.destroy();
  });

  it('marks: the danger marks\' rows alone, each part as in the game, with no light on it', () => {
    const { dev, scene } = bed();
    const { light, calls } = lightOf(colourOf);
    scene.setLight!(light);
    scene.setDiagnostic('marks');
    expect(calls.filter((c) => c.word === 'shown').pop()).toEqual({ word: 'shown', on: false });
    scene.draw(dev.state, ALPHA);
    const want = wanted(dev).parts.filter((w) => MARKS.includes(w.kind));
    expect(want.length).toBeGreaterThan(0);
    const got = shown(world(scene)).filter((c) => c !== light.node);
    expect(got.length).toBe(want.length);
    want.forEach((w, i) => expect([got[i]!.position.x, got[i]!.position.y, got[i]!.tint], `part ${i}, ${w.kind}`).toEqual([w.part.x, w.part.y, w.part.colour]));
    // Back in the game every part shows again.
    scene.setDiagnostic('none');
    scene.draw(dev.state, ALPHA);
    expect(shown(world(scene)).filter((c) => c !== light.node).length).toBe(wanted(dev).parts.length);
    scene.destroy();
  });

  it('edges: the bodies and the knight alone, with no light on them', () => {
    const { dev, scene } = bed();
    const { light } = lightOf(colourOf);
    scene.setLight!(light);
    scene.setDiagnostic('edges');
    scene.draw(dev.state, ALPHA);
    const want = wanted(dev).parts.filter((w) => EDGED.includes(w.kind));
    expect(want.length).toBeGreaterThan(0);
    const got = shown(world(scene)).filter((c) => c !== light.node);
    expect(got.length).toBe(want.length);
    want.forEach((w, i) => expect([got[i]!.position.x, got[i]!.position.y, got[i]!.tint], `part ${i}, ${w.kind}`).toEqual([w.part.x, w.part.y, w.part.colour]));
    scene.destroy();
  });

  it('light: a white floor under the light\'s node, what the light reaches as shapes in its tint alone, and nothing after the light', () => {
    const table = classes();
    expect(table, 'kinds.ts holds no table LIGHT_CLASS').toBeDefined();
    const { dev, scene } = bed();
    const { light, calls } = lightOf(colourOf);
    scene.setLight!(light);
    scene.setDiagnostic('light');
    expect(calls.filter((c) => c.word === 'shown').pop()).toEqual({ word: 'shown', on: true });
    scene.draw(dev.state, ALPHA);
    const want = wanted(dev).parts.filter((w) => table![w.kind] !== 'after');
    const kids = shown(world(scene));
    const ground = want.filter((w) => w.kind === 'ground').length;
    expect(kids.indexOf(light.node)).toBe(ground);
    const got = kids.filter((c) => c !== light.node);
    expect(got.length).toBe(want.length);
    want.forEach((w, i) => {
      expect([got[i]!.position.x, got[i]!.position.y], `part ${i}, ${w.kind}`).toEqual([w.part.x, w.part.y]);
      expect(got[i]!.tint, `part ${i}, ${w.kind}`).toBe(w.kind === 'ground' ? WHITE : colourOf(w.kind));
    });
    scene.destroy();
  });
});
