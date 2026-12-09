// The picture seam (src/contracts/world.ts; kit/REQUESTS.md R1): each thing asks the register of src/world/
// for a painter before its stand-in is laid. With nothing registered the level is laid exactly as before the
// seam; a painted thing is laid by its painter and keeps the scene's marks over it; standIns() stays true to
// what is drawn. The painters and the texture here are the test's own: no sheet is loaded, nothing is shipped.
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import type { Container, Texture } from 'pixi.js';
import type { WorldKind, WorldPainter } from '../../../src/contracts/world';
import { dataTableIds, fusions, settingNumber, settingNumbers, weapons } from '../../../src/data/index';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { DAMAGE_CLASSES, ELITE_FORMS, ENEMY_FORMS, FLAG, ITEM_KINDS, PICKUP_LOOKS, RING_COMING, RING_GOING, RING_LOOKS, RING_HOOF_DUST, RING_SHUFFLE_DUST, RING_STONE_BOUNCE, SOLID_CLASSES, SPARK_LOOKS, STATUS_LOOKS, STATUS_MARKS, blankItem, bodyIds, landBodies } from '../../../src/scenes/level/kinds';
import type { DrawItem, ItemKind } from '../../../src/scenes/level/kinds';
import { FIRST_LAND, LAND_FLOORS, landCodeOf } from '../../../src/scenes/level/lands';
import { measuresTop } from '../../../src/scenes/level/measure';
import { SceneModel } from '../../../src/scenes/level/model';
import { STAND_INS } from '../../../src/scenes/level/standins';
import { DRAW_TABLE, casesOf, layItem, painterOf, standInCases, standInIdsLeft, standInsWhy, wholeKindPainted } from '../../../src/scenes/level/table';
import { ZOOM_NONE, parseLevelId } from '../../../src/sim/contract/index';
import { mutationId } from '../../../src/sim/weapons/mutation';
import { WASH_TURN } from '../../../src/scenes/level/wash';
import { ANY, FLAG as WORLD_FLAG, frame, lookFor, register, unregister } from '../../../src/world/index';
import { DIM_TURN } from '../../../src/scenes/level/dim';
import { PHASE_1_WINDOWS, asAsked, aspectOf, copy, layRow, recorder, windowPx } from './run';

type ViewModule = typeof import('../../../src/scenes/level/view');
type Pixi = typeof import('pixi.js');
let viewModule: ViewModule;
let pixi: Pixi;

beforeAll(async () => {
  vi.stubGlobal('navigator', { userAgent: 'node', maxTouchPoints: 0 });
  viewModule = await import('../../../src/scenes/level/view');
  pixi = await import('pixi.js');
});

const BOAR = 'enemy_la1_boar_raider';
/** The lines this file registered, taken back after each test: the register is one for the whole run. */
const lines: [ItemKind, string, string][] = [];
function paint(kind: ItemKind, look: string, form: string, painter: WorldPainter): void {
  register(kind, look, form, painter);
  lines.push([kind, look, form]);
}
afterEach(() => {
  for (const [kind, look, form] of lines.splice(0)) unregister(kind, look, form);
  viewModule.setFrameSource(null);
});

/** A painter of the test: a coded shadow, then one picture as wide and as tall as the body, mirrored by its facing. */
const testBody: WorldPainter = (it, s) => {
  s.add('disc', it.x, it.y, it.size, it.size / 2, 0, 0, 0.5);
  s.picture('test/body', it.x, it.y, it.facing * it.size * 2, it.size * 2, 0, 0xffffff, 1, 0.5, 1);
};

function listOf(name: string): { items: DrawItem[]; model: SceneModel; dev: ReturnType<typeof demoScene> } {
  const dev = demoScene(aspectOf(name));
  const model = new SceneModel();
  model.tick(dev.state, [...dev.events, ...dev.late]);
  return { items: copy(model.list(dev.state, 0.5)), model, dev };
}

function item(kind: ItemKind, over: Partial<DrawItem>): DrawItem {
  return { ...blankItem(), kind, size: 1, ...over };
}

const world = (scene: { root: Container }): Container => scene.root.children[0] as Container;
/**
 * The parts shown, as asked: a node that turns the wash's gate (wash.ts) is no part, and what the dim lays about
 * its bit is no part of the list (run.ts, asAsked): since row O2162 was widened the line of a weapon's stand-in
 * is laid a second time in a picture that holds a mark, and the demo's picture holds both.
 */
const shown = (scene: { root: Container }): Container[] => asAsked(world(scene).children as Container[]).filter((c) => c.visible && c.label !== WASH_TURN);
/** True for a node that turns the dim (dim.ts): no pixel of its own. */
const isDimTurn = (c: Container): boolean => typeof c.label === 'string' && c.label.startsWith(DIM_TURN);

describe('the picture seam of a level\'s scene', () => {
  it('lays every thing exactly as its row does while nothing is registered, and no picture', () => {
    expect(frame('test/body')).toBeNull();
    for (const kind of ITEM_KINDS) expect(lookFor(kind, '', '')).toBeNull();
    for (const name of PHASE_1_WINDOWS) {
      const { items } = listOf(name);
      expect(items.length).toBeGreaterThan(0);
      const before = recorder();
      const after = recorder();
      for (const it of items) {
        layRow(it, before.sink);
        expect(painterOf(it)).toBeNull();
        expect(layItem(it, after.sink)).toBe(false);
      }
      expect(after.parts).toEqual(before.parts);
      expect(after.pictures).toEqual([]);
    }
    expect([...standInIdsLeft()].sort()).toEqual(STAND_INS.map((s) => s.id).sort());
  });

  it('lays a painted body by its painter, keeps the scene\'s marks over it, and leaves every other thing as it was', () => {
    paint('enemy', BOAR, ANY, testBody);
    const { items } = listOf(PHASE_1_WINDOWS[0]);
    const boars = items.filter((it) => it.kind === 'enemy' && it.look === BOAR);
    expect(boars.length).toBeGreaterThan(1);
    expect(new Set(boars.map((it) => it.form)).size).toBeGreaterThan(1);
    for (const it of items) {
      const standIn = recorder();
      layRow(it, standIn.sink);
      const seam = recorder();
      const told: boolean[] = [];
      const painted = layItem(it, seam.sink, (on) => told.push(on));
      if (it.kind !== 'enemy' || it.look !== BOAR) {
        expect(painted).toBe(false);
        expect(told).toEqual([]);
        expect(seam.parts).toEqual(standIn.parts);
        expect(seam.pictures).toEqual([]);
        continue;
      }
      expect(painted).toBe(true);
      expect(told).toEqual([true, false]);
      // The painter's shadow and its picture, and nothing of the scene's over them (R62: a body's status
      // marks are items of their own).
      expect(seam.order).toEqual(['shape', 'picture']);
      expect(seam.pictures).toEqual([{ frame: 'test/body', x: it.x, y: it.y, sx: it.facing * it.size * 2, sy: it.size * 2, rot: 0, tint: 0xffffff, alpha: 1, ax: 0.5, ay: 1, add: false }]);
      expect(seam.parts.length).toBe(1);
      // Nothing of the stand-in's body is left: fewer shapes than the stand-in laid.
      expect(seam.parts.length).toBeLessThan(standIn.parts.length);
    }
  });

  it('keeps nothing over a painted body: the status marks, the health mark and the going\'s cue are rows of their own', () => {
    paint('enemy', ANY, ANY, () => {});
    const lay = (over: Partial<DrawItem>): ReturnType<typeof recorder> => {
      const rec = recorder();
      layItem(item('enemy', { look: BOAR, form: 'regular', ...over }), rec.sink);
      return rec;
    };
    expect(lay({}).parts).toEqual([]);
    // An elite's health mark is no part of the body's row (R38): its own row lays the bar and the share left.
    expect(lay({ form: 'elite', value: 0.5 }).parts).toEqual([]);
    const bar = recorder();
    layItem(item('health', { look: BOAR, form: 'elite', value: 0.5 }), bar.sink);
    expect(bar.parts.map((p) => p.shape)).toEqual(['box', 'box']);
    // The status marks (R62): nothing of them over the painted body; each is laid by its own item, by the
    // scene's stand-in until a painter is named for its look.
    for (const m of STATUS_MARKS) {
      expect(lay({ flags: m.flag }).parts, m.look).toEqual([]);
      const mark = recorder();
      expect(layItem(item('status', { look: m.look, flags: m.flag }), mark.sink)).toBe(false);
      expect(mark.parts.length, m.look).toBe(1);
    }
    // An elite going off: no health mark, and no cue over his body (R36: the cue is an item of the row `ring`).
    expect(lay({ form: 'elite', value: 0.5, flags: FLAG.leaving }).parts).toEqual([]);
    // The hit flash is the painter's: the scene lays nothing for it.
    expect(lay({ flags: FLAG.flash }).parts).toEqual([]);
    // The bits a painter reads are the scene's own: every bit src/world/ names is the scene's bit of that
    // name (the veteran's, R46, Reduce Motion's, R63, and the knight's capped pulse, R75, are the scene's and
    // the contract's; src/world/ takes each up when its painter reads it).
    const NOT_YET_OF_THE_WORLD: readonly string[] = ['veteran', 'reduceMotion', 'hitTint'] satisfies (keyof typeof FLAG)[];
    expect({ ...FLAG }).toMatchObject({ ...WORLD_FLAG });
    expect(Object.keys(FLAG).filter((k) => !(k in WORLD_FLAG)).every((k) => NOT_YET_OF_THE_WORLD.includes(k))).toBe(true);
    // No two bits are one.
    expect(new Set(Object.values(FLAG)).size).toBe(Object.keys(FLAG).length);
  });

  it('takes the most exact line first, and a thing of another look or form is not painted by it', () => {
    const calls: string[] = [];
    paint('enemy', ANY, ANY, () => calls.push('any'));
    paint('enemy', ANY, 'elite', () => calls.push('any elite'));
    paint('enemy', BOAR, ANY, () => calls.push('boar'));
    paint('enemy', BOAR, 'elite', () => calls.push('boar elite'));
    const rec = recorder();
    const other = bodyIds().find((id) => id !== BOAR)!;
    layItem(item('enemy', { look: BOAR, form: 'elite' }), rec.sink);
    layItem(item('enemy', { look: BOAR, form: 'regular' }), rec.sink);
    layItem(item('enemy', { look: other, form: 'elite' }), rec.sink);
    layItem(item('enemy', { look: other, form: 'regular' }), rec.sink);
    expect(calls).toEqual(['boar elite', 'boar', 'any elite', 'any']);
    expect(painterOf(item('rider', {}))).toBeNull();
  });

  it('keeps standIns() true to what is drawn: a row drops its ids only when every look and form has a painter', () => {
    const none: WorldPainter = () => {};
    const all = STAND_INS.map((s) => s.id).sort();
    const left = (): string[] => [...standInIdsLeft()].sort();
    const without = (...ids: string[]): string[] => all.filter((id) => !ids.includes(id));
    // Every row's ids are stand-ins of the list, and every case of a kind is one the row can draw.
    for (const kind of ITEM_KINDS) expect(casesOf(kind).length, kind).toBeGreaterThan(0);
    // A body is asked for in the forms it can show, every one a form the row draws; every body is asked for.
    const bodies = landBodies();
    expect(bodies.map((b) => b.id).sort()).toEqual(bodyIds().sort());
    for (const b of bodies) {
      expect(b.forms.length, b.id).toBeGreaterThan(0);
      for (const form of b.forms) expect(ENEMY_FORMS as readonly string[], `${b.id} ${form}`).toContain(form);
    }
    expect(casesOf('enemy').length).toBe(bodies.reduce((n, b) => n + b.forms.length, 0));
    // One body painted: the enemy row still lays stand-ins for the others, so nothing is dropped.
    paint('enemy', BOAR, ANY, none);
    expect(wholeKindPainted('enemy')).toBe(false);
    expect(left()).toEqual(all);
    // Every body in every form: the body and the form's mark are gone; the stand-in of the status marks stays
    // for its three looks (R62), and the going of an elite stays for its cue (a look of the row `ring`).
    paint('enemy', ANY, ANY, none);
    expect(wholeKindPainted('enemy')).toBe(true);
    expect(left()).toEqual(without('level.enemy', 'level.enemy.form'));
    for (const id of DRAW_TABLE.status.standIns) {
      expect(left()).toContain(id);
      expect(standInsWhy().get(id)).toEqual(STATUS_LOOKS.map((look) => `status ${look}/`));
    }
    // The status marks painted look by look: the id leaves with the last of them, and not before.
    for (const look of STATUS_LOOKS.slice(1)) paint('status', look, '', none);
    expect(standInsWhy().get(DRAW_TABLE.status.standIns[0]!)).toEqual([`status ${STATUS_LOOKS[0]!}/`]);
    paint('status', STATUS_LOOKS[0]!, '', none);
    for (const id of DRAW_TABLE.status.standIns) expect(left()).not.toContain(id);
    // A kind with looks: all but one painted keeps its id; the last one drops it.
    const looks = [...PICKUP_LOOKS];
    for (const look of looks.slice(1)) paint('pickup', look, '', none);
    expect(left()).toContain('level.pickup');
    expect(standInsWhy().get('level.pickup')).toEqual([`pickup ${looks[0]!}/`]);
    paint('pickup', looks[0]!, '', none);
    expect(left()).not.toContain('level.pickup');
    // The ground, by every look and form (the floors' way) and the rider by his own.
    paint('ground', ANY, ANY, none);
    paint('rider', '', '', none);
    expect(left()).not.toContain('level.ground');
    expect(left()).not.toContain('level.rider');
    // The trace's stand-in is the weapon's shape's too (R24): it is dropped when both rows are painted whole.
    paint('trace', ANY, ANY, none);
    expect(left()).toContain('level.weapon.trace');
    paint('shape', ANY, ANY, none);
    expect(left()).not.toContain('level.weapon.trace');
    // Taken back: the whole list again.
    for (const [kind, look, form] of lines.splice(0)) unregister(kind, look, form);
    expect(left()).toEqual(all);
  });

  it('lets every stand-in leave by painters named look by look, with none of every look: each id goes with its last case and comes back with it', () => {
    const none: WorldPainter = () => {};
    for (const land of [undefined, FIRST_LAND]) {
      const cases = standInCases(land);
      expect([...cases.keys()].sort()).toEqual(STAND_INS.map((s) => s.id).sort());
      // No case is one only a painter of every look could answer: each is a kind, a look and a form of the table.
      for (const [id, list] of cases) for (const [kind, look, form] of list) {
        expect(casesOf(kind, land).some(([l, f]) => l === look && f === form), `${id}: ${kind} ${look}/${form}`).toBe(true);
        expect(DRAW_TABLE[kind].standIns, `${id}: ${kind}`).toContain(id);
      }
      // With nothing named, every stand-in the land can show is left; another land's floor is not.
      const shown = [...cases].filter(([, list]) => list.length > 0).map(([id]) => id).sort();
      expect([...standInIdsLeft(land)].sort()).toEqual(shown);
      if (land === undefined) expect(shown).toEqual(STAND_INS.map((s) => s.id).sort());
      else for (const floor of LAND_FLOORS) expect(shown, floor.standIn).not.toContain(floor.standIn);
      // Each case named by its own look and form, never ANY: the list empties, with no id kept by the scene.
      for (const list of cases.values()) for (const [kind, look, form] of list) paint(kind as WorldKind, look, form, none);
      expect([...standInIdsLeft(land)]).toEqual([]);
      expect([...standInsWhy(land)]).toEqual([]);
      // One case taken back: exactly the stand-ins it is laid with come back, each for that case alone.
      for (const [id, list] of cases) {
        if (list.length === 0) continue;
        const [kind, look, form] = list[list.length - 1]!;
        unregister(kind as WorldKind, look, form);
        const back = [...cases].filter(([, l]) => l.some(([k, lo, f]) => k === kind && lo === look && f === form)).map(([i]) => i);
        expect(back, id).toContain(id);
        expect([...standInIdsLeft(land)].sort(), `${id} without ${kind} ${look}/${form}`).toEqual(shown.filter((i) => back.includes(i)));
        expect(standInsWhy(land).get(id)).toContain(`${kind} ${look}/${form}`);
        paint(kind as WorldKind, look, form, none);
      }
      for (const [kind, look, form] of lines.splice(0)) unregister(kind, look, form);
    }
  });

  it('asks every kind for looks the model writes and a painter can name: the weapons of the data, the slots, the sparks, the rings, the bodies', () => {
    const looksOf = (kind: ItemKind): string[] => [...new Set(casesOf(kind).map(([look]) => look))].sort();
    const formsOf = (kind: ItemKind): string[] => [...new Set(casesOf(kind).map(([, form]) => form))].sort();
    const lines = dataTableIds('mutations').map((line) => mutationId(line));
    expect(looksOf('shape')).toEqual([...Object.keys(weapons), ...Object.keys(fusions), ...lines].sort());
    expect(formsOf('shape')).toEqual(['base', 'evolved', 'fusion']);
    for (const [look, form] of casesOf('shape')) expect(form === 'fusion', `${look} ${form}`).toBe(Object.hasOwn(fusions, look));
    for (const line of lines) expect(casesOf('shape').filter(([look]) => look === line).map(([, form]) => form)).toEqual(['base']);
    expect(looksOf('trace')).toEqual(Array.from({ length: settingNumbers('slot_counts')[0]! }, (_, slot) => String(slot)));
    expect(looksOf('spark')).toEqual([...SPARK_LOOKS].sort());
    // The Rune Stones' bounce is a look of its own on the kind, in no list of the effects' (kinds.ts, RING_STONE_BOUNCE).
    // The Ogre's shuffle dust and the Badger's hoof dust, each a look of its own too (kinds.ts, RING_SHUFFLE_DUST, RING_HOOF_DUST).
    expect(looksOf('ring')).toEqual([...RING_LOOKS, RING_STONE_BOUNCE, RING_SHUFFLE_DUST, RING_HOOF_DUST, RING_GOING, RING_COMING].sort());
    for (const cue of [RING_GOING, RING_COMING]) expect(casesOf('ring').filter(([look]) => look === cue).map(([, form]) => form)).toEqual([...ELITE_FORMS]);
    expect(casesOf('number')).toEqual([['', '']]);
    expect(looksOf('burst')).toEqual(bodyIds().sort());
    // A shot's look is a hazard's of its shape, so a painter of the hazards' rows can name it.
    const hazards = looksOf('hazard');
    for (const look of looksOf('shot')) expect(hazards, look).toContain(look);
    expect(looksOf('shot').length).toBe(DAMAGE_CLASSES.length);
  });

  it('narrows the list to the land in hand: the bodies, the floor and the solids of the land, and no other land\'s', () => {
    const lands = [FIRST_LAND, ...LAND_FLOORS.map((f) => f.land)];
    expect(new Set(landBodies().map((b) => b.land))).toEqual(new Set(lands));
    for (const land of lands) {
      const own = landBodies(land);
      expect(own.length, land).toBeGreaterThan(0);
      for (const kind of ['enemy', 'burst', 'health'] as const) {
        for (const [look] of casesOf(kind, land)) expect(own.some((b) => b.id === look), `${land} ${kind} ${look}`).toBe(true);
      }
      expect(casesOf('enemy', land)).toEqual(casesOf('burst', land));
      expect(casesOf('ground', land)).toEqual([[land, '']]);
      // A land in hand shows the classes the rules list; the table's own class of a pillar is asked for with no land alone.
      expect(casesOf('solid', land).map(([cls]) => cls)).toEqual(SOLID_CLASSES.filter((cls) => cls !== 'pillar'));
    }
    expect(casesOf('solid').map(([cls]) => cls)).toEqual([...SOLID_CLASSES]);
    // The scene's own list follows the level it lists: none before the first, the level's after it (the
    // lead's ruling of Dec 9, 2026, 3:57 AM MT, (1): the level in hand, where it was the land).
    const dev = demoScene(aspectOf(PHASE_1_WINDOWS[0]));
    const scene = new viewModule.LevelView();
    expect(scene.standIns()).toBe(STAND_INS);
    const px = windowPx(PHASE_1_WINDOWS[0]);
    scene.resize(px.width, px.height);
    scene.tick(dev.state, dev.events);
    scene.draw(dev.state, 0);
    const level = String(dev.state.meta.start.level);
    const land = landCodeOf(parseLevelId(dev.state.meta.start.level).land);
    expect(scene.standIns().map((s) => s.id).sort()).toEqual([...standInIdsLeft(level)].sort());
    expect(scene.standIns().length).toBeLessThan(STAND_INS.length);
    // The level's and not the land's: with every body of the level painted and no other, the body's
    // stand-in has left the scene's list, and the land's list still holds it for the bodies shown later.
    const none: WorldPainter = () => {};
    const shown = new Set(casesOf('enemy', level).map(([look]) => look));
    expect(shown.size).toBeGreaterThan(0);
    expect(shown.size).toBeLessThan(landBodies(land).length);
    const body = DRAW_TABLE.enemy.standIns[0]!;
    expect(scene.standIns().map((s) => s.id)).toContain(body);
    for (const look of shown) paint('enemy', look, ANY, none);
    expect(scene.standIns().map((s) => s.id)).not.toContain(body);
    expect(scene.standIns().map((s) => s.id).sort()).toEqual([...standInIdsLeft(level)].sort());
    expect([...standInIdsLeft(land)]).toContain(body);
    scene.destroy();
  });

  it('draws a picture part as a pooled sprite in the order the parts were laid, and nothing of it once the painter is gone', () => {
    const name = PHASE_1_WINDOWS[0];
    const px = windowPx(name);
    // Not about the view: the bed is laid at the window itself, by name (the lead's rule of Dec 5, 2026, 7:56 PM MT).
    const dev = demoScene(aspectOf(name), undefined, ZOOM_NONE);
    const texture: Texture = pixi.Texture.WHITE;
    expect(texture.width).toBeGreaterThan(0);
    const draw = (scene: InstanceType<ViewModule['LevelView']>, alpha: number): Container[] => {
      scene.draw(dev.state, alpha);
      return shown(scene);
    };
    const scene = new viewModule.LevelView();
    scene.resize(px.width, px.height);
    scene.tick(dev.state, dev.events);
    const plain = draw(scene, 0.5).map((c) => ({ x: c.position.x, y: c.position.y, sx: c.scale.x, sy: c.scale.y, rot: c.rotation, tint: c.tint, alpha: c.alpha }));
    // Nothing registered: no sprite is ever made.
    expect(world(scene).children.every((c) => c instanceof pixi.Graphics || c.label === WASH_TURN || isDimTurn(c as Container))).toBe(true);
    expect(scene.counts().pictures).toBe(0);
    // Nothing registered: every stand-in the land in hand can show, and no other land's floor.
    expect(scene.standIns().map((x) => x.id)).toEqual(STAND_INS.map((x) => x.id).filter((id) => !LAND_FLOORS.some((f) => f.standIn === id)));

    const nows: number[] = [];
    // The askings of the draw: a body's top is measured with a sink of its own, outside the draw (measure.ts, measuresTop).
    paint('enemy', BOAR, ANY, (it, s) => { if (!measuresTop(s)) nows.push(s.now ?? -1); testBody(it, s); });
    // The frame is not held yet: the shadow is laid, the picture is not drawn, and no sprite is made.
    draw(scene, 0.5);
    expect(scene.counts().pictures).toBe(0);
    expect(world(scene).children.some((c) => c instanceof pixi.Sprite)).toBe(false);
    viewModule.setFrameSource((frameName) => (frameName === 'test/body' ? texture : null));
    nows.length = 0;
    const withPictures = draw(scene, 0.25);
    const model = new SceneModel();
    model.tick(dev.state, dev.events);
    const items = copy(model.list(dev.state, 0.25));
    const boars = items.filter((it) => it.kind === 'enemy' && it.look === BOAR);
    expect(scene.counts().pictures).toBe(boars.length);
    expect(nows).toEqual(boars.map(() => dev.state.clock.tick + 0.25));
    // The order on the canvas is the order laid: what the table and the painter give, one for one.
    const rec = recorder();
    for (const it of items) layItem(it, rec.sink);
    const laidShapes = rec.parts.filter((p) => p.sx !== 0 && p.sy !== 0 && p.alpha > 0);
    expect(rec.parts.length).toBe(laidShapes.length);
    expect(withPictures.map((c) => (c instanceof pixi.Sprite ? 'picture' : 'shape'))).toEqual(rec.order);
    const sprites = withPictures.filter((c) => c instanceof pixi.Sprite) as InstanceType<Pixi['Sprite']>[];
    sprites.forEach((sprite, i) => {
      const pic = rec.pictures[i]!;
      expect(sprite.texture).toBe(texture);
      expect({ x: sprite.position.x, y: sprite.position.y }).toEqual({ x: pic.x, y: pic.y });
      // The whole frame at the width and the height asked, in L, whatever its pixels.
      expect(sprite.scale.x * texture.width).toBeCloseTo(pic.sx, 9);
      expect(sprite.scale.y * texture.height).toBeCloseTo(pic.sy, 9);
      expect({ ax: sprite.anchor.x, ay: sprite.anchor.y, tint: sprite.tint, alpha: sprite.alpha, blend: sprite.blendMode }).toEqual({ ax: 0.5, ay: 1, tint: 0xffffff, alpha: 1, blend: 'normal' });
    });
    // In the standins view a stand-in wears the flag and a painter's shape (its shadow, black) does not turn to it.
    scene.setDiagnostic('standins');
    const flaggedView = draw(scene, 0.25);
    const at = flaggedView.findIndex((c) => c instanceof pixi.Sprite);
    expect(flaggedView[at - 1]!.tint).toBe(0);
    expect(flaggedView[0]!.tint).toBe(viewModule.flagged(plain[0]!.tint));
    expect(flaggedView[0]!.tint).not.toBe(plain[0]!.tint);
    scene.setDiagnostic('none');

    // The painter gone: the picture is what it was before, part for part, and no sprite shows.
    for (const [kind, look, form] of lines.splice(0)) unregister(kind, look, form);
    const again = draw(scene, 0.5);
    expect(again.some((c) => c instanceof pixi.Sprite)).toBe(false);
    expect(again.map((c) => ({ x: c.position.x, y: c.position.y, sx: c.scale.x, sy: c.scale.y, rot: c.rotation, tint: c.tint, alpha: c.alpha }))).toEqual(plain);
    expect(scene.counts().pictures).toBe(0);
    scene.destroy();
  });

  it('hands a painter a device pixel in L (R11) and the player\'s blood and brightness (R14), each as the contract words it', () => {
    for (const name of PHASE_1_WINDOWS) {
      const px = windowPx(name);
      const dev = demoScene(aspectOf(name));
      const got: { pixelL: number | undefined; pointL: number | undefined; blood: boolean | undefined; brightnessPct: number | undefined }[] = [];
      paint('rider', ANY, ANY, (_it, s) => { got.push({ pixelL: s.pixelL, pointL: s.pointL, blood: s.blood, brightnessPct: s.brightnessPct }); });
      const scene = new viewModule.LevelView();
      // Before a picture there is no pixel.
      expect(scene.pixelL()).toBe(0);
      const points = settingNumber('danger_border_min_pt') + 1;
      scene.resize(px.width, px.height, points);
      scene.tick(dev.state, dev.events);
      scene.draw(dev.state, 1);
      const full = settingNumber('vfx_brightness_pct');
      scene.setBlood(false);
      scene.setBrightness(full / points);
      scene.draw(dev.state, 1);
      scene.setBlood(true);
      scene.setBrightness(0);
      scene.draw(dev.state, 1);
      scene.setBlood(null);
      scene.setBrightness(null);
      scene.draw(dev.state, 1);
      const k = Math.max(px.width / dev.state.view.w, px.height / dev.state.view.h);
      expect(got.map((g) => [g.blood, g.brightnessPct])).toEqual([[undefined, undefined], [false, full / points], [true, 0], [undefined, undefined]]);
      for (const g of got) {
        // The canvas's own pixel over the view; a point is so many of them, so a line of a whole number of
        // device pixels can be laid at any pixels of a point.
        expect(g.pixelL).toBeCloseTo(1 / k, 12);
        expect(g.pointL! / g.pixelL!).toBeCloseTo(points, 9);
      }
      expect(scene.pixelL()).toBe(got[3]!.pixelL);
      // A brightness under nothing is refused by name.
      expect(() => scene.setBrightness(-full)).toThrow(/brightness/);
      scene.destroy();
    }
  });

  it('lays a picture added, mirrored both ways, by the texture\'s own anchor where none is given, and hands the quality word', () => {
    const name = PHASE_1_WINDOWS[0];
    const px = windowPx(name);
    const dev = demoScene(aspectOf(name));
    const texture = new pixi.Texture({ source: pixi.Texture.WHITE.source, defaultAnchor: { x: 0.25, y: 0.75 } });
    const words: (string | undefined)[] = [];
    // The quality word and the added picture are the contract's own words (src/contracts/world.ts): a painter
    // typed by the contract reaches them with no cast.
    paint('rider', ANY, ANY, (it, s) => {
      words.push(s.quality);
      s.picture('test/rider', it.x, it.y, -2, -3, 0.5, 0x80ff80, 0.5, undefined, undefined, true);
      s.picture('test/rider', it.x, it.y, 2, 3, 0, 0xffffff, 1, -0.5, 1.5);
      s.picture('test/rider', it.x, it.y, 2, 3, 0, 0xffffff, 0);
    });
    const scene = new viewModule.LevelView();
    viewModule.setFrameSource(() => texture);
    scene.resize(px.width, px.height);
    scene.tick(dev.state, dev.events);
    scene.draw(dev.state, 1);
    scene.setQuality('a word of the test');
    scene.draw(dev.state, 1);
    scene.setQuality(null);
    scene.draw(dev.state, 1);
    expect(words).toEqual([undefined, 'a word of the test', undefined]);
    const sprites = shown(scene).filter((c) => c instanceof pixi.Sprite) as InstanceType<Pixi['Sprite']>[];
    // The third picture has no strength: it is not drawn.
    expect(sprites.length).toBe(2);
    expect({ sx: sprites[0]!.scale.x * texture.width, sy: sprites[0]!.scale.y * texture.height, rot: sprites[0]!.rotation, tint: sprites[0]!.tint, alpha: sprites[0]!.alpha, blend: sprites[0]!.blendMode, ax: sprites[0]!.anchor.x, ay: sprites[0]!.anchor.y })
      .toEqual({ sx: -2, sy: -3, rot: 0.5, tint: 0x80ff80, alpha: 0.5, blend: 'add', ax: 0.25, ay: 0.75 });
    // An anchor outside the frame is kept as given.
    expect({ ax: sprites[1]!.anchor.x, ay: sprites[1]!.anchor.y, blend: sprites[1]!.blendMode }).toEqual({ ax: -0.5, ay: 1.5, blend: 'normal' });
    scene.destroy();
  });
});
