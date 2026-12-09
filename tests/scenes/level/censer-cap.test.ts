// THE CENSER'S SMOKE OUTSIDE A MARK HAS A CAP OF ITS OWN (kit/addenda/022 and 049; the lead's order of
// Dec 8, 2026, 11:17 AM MT and its word of 11:31 AM MT on rules 2 and 4 of addendum 022).
//
// Outside a danger mark as painted the listed Censer's smoke is shown at the setting
// `censer_smoke_alpha_max_outside_mark`, brought down to a whole step of a screen's channel, in place of the
// ground looks' own strength. The scene's way: the smoke is laid in a second layer drawn into a second
// texture; the other ground looks' texture is drawn INTO that one at the share of the two settings, and the
// smoke's texture is shown once. So the others alone stand at or under `weapon_ground_alpha_max`, the smoke
// alone at or under its setting, and the two together never over its setting (rule 4).
// Inside a mark (rule 2) the smoke's second laying, at `effect_in_mark_alpha` (R88), lies in the ground
// looks' own layer with the others: every ground effect together at or under `weapon_ground_alpha_max`
// there, as before this piece.
// The view's own bookkeeping, with no canvas: what the pixels are is measured on the dev page
// (work/reports/scene_builder.md).
// No number of the game is typed: every strength is read from the data by its name or is a share of one.
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import type { Container } from 'pixi.js';
import { fusions, settingNumber, weapons } from '../../../src/data/index';
import { addHazard, ticksOf } from '../../../src/sim/contract/index';
import type { AnyShape, Hazard, State, WeaponShape } from '../../../src/sim/contract/index';
import type { WorldPainter } from '../../../src/contracts/world';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { DIM_TURN } from '../../../src/scenes/level/dim';
import * as step from '../../../src/scenes/level/ground-step';
import * as kinds from '../../../src/scenes/level/kinds';
import { CHANNEL_WHOLE, GROUND_SHAPE_LOOKS, groundShownAt, riderRadius } from '../../../src/scenes/level/kinds';
import { WASH_TURN } from '../../../src/scenes/level/wash';
import { ANY, register, unregister } from '../../../src/world/index';
import { PHASE_1_WINDOWS, aspectOf, windowPx } from './run';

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

/** A test's own limit: the view is built with no canvas and nothing rides the loop. */
const TEST_MS = 60_000;
const MOST = settingNumber('weapon_ground_alpha_max');
const SMOKE_MOST = settingNumber('censer_smoke_alpha_max_outside_mark');
const SHARE = settingNumber('effect_in_mark_alpha');
const R = riderRadius();
const SLACK = 1e-12;
/** The Censer's id of the data: the look its smoke is listed by (kinds.ts, GROUND_SHAPE_LOOKS). */
const CENSER = 'censer';
/** Another ground look: the first of the list that is not the smoke. */
const OTHER = GROUND_SHAPE_LOOKS.find((look) => look !== CENSER)!;
/** The Cathedral of Dawn's id of the data: the look its own smoke is listed by (src/sim/weapons/cathedral_of_dawn.ts, show). */
const CATHEDRAL = 'cathedral_of_dawn';
/** The colours the test's two painters lay in, so that a part says whose it is: the test's own. */
const SMOKE_COLOUR = 0xff0000;
const OTHER_COLOUR = 0x0000ff;
const FRAME = 'test/smoke';
/** What the smoke's painter asks: half its setting, its setting, and the whole (over it); the last a picture. */
const SMOKE_ASKED = [SMOKE_MOST / 2, SMOKE_MOST, 1];
/** What the other look's painter asks: half the ground looks' most, and the most. */
const OTHER_ASKED = [MOST / 2, MOST];

/** The names the scene gives the smoke's own nodes: read from the modules that hold them, so that the test says by its own word where one is missing. */
const nameOf = (module: object, name: string): string => (module as Record<string, unknown>)[name] as string;
const smokeLayer = (): string => nameOf(viewModule, 'SMOKE_LAYER');
const smokeTurn = (): string => nameOf(step, 'SMOKE_TURN');
const smokeShown = (): string => nameOf(step, 'SMOKE_SHOWN');

const lines: string[] = [];
afterEach(() => {
  for (const look of lines.splice(0)) unregister('shape', look, ANY);
  viewModule.setFrameSource(null);
});

const smokePainter: WorldPainter = (it, s) => {
  s.add('disc', it.x, it.y, it.size, it.size, 0, SMOKE_COLOUR, SMOKE_ASKED[0]!);
  s.add('disc', it.x, it.y, it.size / 2, it.size / 2, 0, SMOKE_COLOUR, SMOKE_ASKED[1]!);
  s.picture(FRAME, it.x, it.y, it.size, it.size, 0, SMOKE_COLOUR, SMOKE_ASKED[2]!);
};
const otherPainter: WorldPainter = (it, s) => {
  s.add('disc', it.x, it.y, it.size, it.size, 0, OTHER_COLOUR, OTHER_ASKED[0]!);
  s.add('disc', it.x, it.y, it.size / 2, it.size / 2, 0, OTHER_COLOUR, OTHER_ASKED[1]!);
};
/** The painter saying the word of a listed look (WorldPainter.dimInMark), as the effects' folder says it of the Censer. */
const listed = (painter: WorldPainter): WorldPainter => Object.assign((item: Parameters<WorldPainter>[0], sink: Parameters<WorldPainter>[1]) => painter(item, sink), { dimInMark: true as const });
function paint(look: string, painter: WorldPainter): void {
  lines.push(look);
  register('shape', look, ANY, painter);
}

function laid(state: State, id: number, weapon: string, shape: AnyShape): WeaponShape {
  const tick = state.clock.tick;
  const sh: WeaponShape = { id, slot: 0, weapon, form: 'base', from: tick, until: tick + ticksOf(settingNumber('arrival_grace_s')), phase: 'live', shape };
  state.shapes.push(sh);
  return sh;
}

function mark(state: State, more: Partial<Hazard> = {}): Hazard {
  const tick = state.clock.tick;
  const { x, y } = state.rider.pos;
  return addHazard(state, {
    ownerId: -1, owner: 'enemies', attack: 'a test mark', class: 'Hit', phase: 'live', shape: { kind: 'circle', x, y, r: R },
    liveAt: tick, endAt: tick + 2, once: false, raw: 1, own: {}, ...more,
  });
}

/** The demo scene with no mark and no weapon's shape of its own, then the smoke at the knight, another ground look beside and larger, and a mark, each as asked. */
function bed(what: { smoke: boolean; other: boolean; mark: boolean }) {
  const name = PHASE_1_WINDOWS[0];
  const dev = demoScene(aspectOf(name));
  dev.state.hazards.length = 0;
  const set = (now: { smoke: boolean; other: boolean; mark: boolean }): void => {
    dev.state.hazards.length = 0;
    dev.state.shapes = [];
    const { x, y } = dev.state.rider.pos;
    if (now.mark) mark(dev.state);
    if (now.smoke) laid(dev.state, 1, CENSER, { kind: 'circle', x, y, r: R * 2 });
    if (now.other) laid(dev.state, 2, OTHER, { kind: 'circle', x: x + R, y, r: R * 3 });
  };
  set(what);
  const size = windowPx(name);
  const scene = new viewModule.LevelView();
  viewModule.setFrameSource((frame) => (frame === FRAME ? pixi.Texture.WHITE : null));
  scene.resize(size.width, size.height);
  scene.tick(dev.state, dev.events);
  scene.draw(dev.state, 0);
  return { dev, scene, set };
}

const boxOf = (scene: { root: Container }): Container => scene.root.children[0] as Container;
const kids = (box: Container): Container[] => (box.children as Container[]).filter((c) => c.visible && c.label !== WASH_TURN);
const isDim = (c: Container): boolean => typeof c.label === 'string' && c.label.startsWith(DIM_TURN);
const modeOf = (c: Container): string => c.label.slice(DIM_TURN.length + 1);
const turnsOf = (box: Container): string[] => kids(box).filter(isDim).map(modeOf);
/** The parts of a layer that are pixels: no turn. */
const partsOf = (box: Container): Container[] => kids(box).filter((c) => !isDim(c));
const of = (parts: Container[], colour: number): Container[] => parts.filter((c) => c.tint === colour);
/** The parts of a layer laid where the dim's bit is set: after a turn `in`, up to the next turn. */
function inside(box: Container): Container[] {
  const out: Container[] = [];
  let on = false;
  for (const c of kids(box)) {
    if (isDim(c)) on = modeOf(c) === 'in';
    else if (on) out.push(c);
  }
  return out;
}
/** The names of the layers, the caps' turns and the caps' pictures a picture's box shows, in its order. */
function capsOf(box: Container): string[] {
  const names = new Set([step.CAP_TURN, step.CAP_SHOWN, viewModule.GROUND_LAYER, smokeLayer(), smokeTurn(), smokeShown()]);
  return kids(box).map((c) => c.label).filter((label) => names.has(label));
}
const named = (box: Container, label: string): Container | undefined => kids(box).find((c) => c.label === label);
/** What lies over the ground where every one of the parts lies, each laid over the one before. */
const together = (alphas: number[]): number => 1 - alphas.reduce((through, a) => through * (1 - a), 1);
/** A strength in steps of a screen's channel. */
const steps = (alpha: number): number => alpha * CHANNEL_WHOLE;

type Facts = { now: { x: number; y: number; w: number; h: number } | null; made: number; gone: number };
/** What the view says of the smoke's own texture (as groundTexture says of the ground looks'). */
function smokeTexture(scene: object): Facts {
  const read = (scene as { smokeTexture?: () => Facts }).smokeTexture;
  expect(typeof read, 'the view says what texture the smoke is drawn into').toBe('function');
  return read!.call(scene);
}

describe('the Censer\'s smoke outside a mark: a cap of its own, the other ground looks under it (addenda 022 and 049)', () => {
  it('the data names the two mosts and the share, the smoke\'s the greater, and the Censer is a weapon of the data and a ground look beside another', () => {
    expect(SMOKE_MOST).toBeGreaterThan(MOST);
    expect(SMOKE_MOST).toBeLessThanOrEqual(1);
    expect(SHARE).toBeGreaterThan(0);
    expect(SHARE).toBeLessThan(1);
    expect(Object.keys(weapons)).toContain(CENSER);
    expect(GROUND_SHAPE_LOOKS).toContain(CENSER);
    expect(OTHER).toBeDefined();
  });

  it('the scene names the smoke\'s layer, its two turns and its picture', () => {
    expect(typeof smokeLayer()).toBe('string');
    expect(typeof smokeTurn()).toBe('string');
    expect(typeof smokeShown()).toBe('string');
    expect(new Set([smokeLayer(), smokeTurn(), smokeShown(), step.CAP_TURN, step.CAP_SHOWN, viewModule.GROUND_LAYER]).size).toBe(6);
  });

  it('the smoke alone, no mark: laid in its own layer, each part at its strength over the setting, shown once at the setting\'s floor on a screen\'s channel; the ground looks\' layer is not shown', () => {
    paint(CENSER, listed(smokePainter));
    const { scene } = bed({ smoke: true, other: false, mark: false });
    const box = boxOf(scene);
    expect(capsOf(box)).toEqual([smokeTurn(), smokeLayer(), smokeTurn(), smokeShown()]);
    const layer = named(box, smokeLayer())!;
    const shown = named(box, smokeShown())!;
    expect(shown).toBeInstanceOf(pixi.Sprite);
    // A whole number of a channel's steps, the greatest that is not over the setting (a floor, not a round).
    expect(steps(shown.alpha)).toBeCloseTo(Math.round(steps(shown.alpha)), 9);
    expect(Math.round(steps(shown.alpha))).toBeLessThanOrEqual(steps(SMOKE_MOST));
    expect(Math.round(steps(shown.alpha)) + 1).toBeGreaterThan(steps(SMOKE_MOST));
    // Stronger than the ground looks' own strength: the piece.
    expect(shown.alpha).toBeGreaterThan(groundShownAt());
    expect(turnsOf(layer)).toEqual([]);
    const parts = partsOf(layer);
    expect(parts.map((g) => g.alpha)).toEqual(SMOKE_ASKED.map((a) => Math.min(1, a / SMOKE_MOST)));
    for (const g of parts) expect(g.tint).toBe(SMOKE_COLOUR);
    // One part alone is as strong as it asked, less the floor's share of a step; the parts together never over the setting.
    expect(parts[0]!.alpha * shown.alpha).toBeLessThanOrEqual(SMOKE_ASKED[0]!);
    expect(steps(parts[0]!.alpha * shown.alpha)).toBeGreaterThan(steps(SMOKE_ASKED[0]!) - 1);
    expect(shown.alpha * Math.min(1, together(parts.map((g) => g.alpha)))).toBeLessThanOrEqual(SMOKE_MOST + SLACK);
    // No part of the smoke lies outside its layer, and a texture of the smoke's own stands.
    expect(of(partsOf(box), SMOKE_COLOUR).length).toBe(0);
    expect(smokeTexture(scene).now).not.toBeNull();
    expect(scene.groundTexture().now).toBeNull();
    scene.destroy();
  }, TEST_MS);

  it('RULE 4, the smoke and another ground look, no mark: the others\' texture is drawn into the smoke\'s at the share of the two settings and the smoke\'s shown once, so the others alone stand at or under their most, the smoke alone at or under its setting, and the two together never over the setting', () => {
    paint(CENSER, listed(smokePainter));
    paint(OTHER, listed(otherPainter));
    const { scene } = bed({ smoke: true, other: true, mark: false });
    const box = boxOf(scene);
    // In the picture's box: the ground looks' layer between its two turns; then, between the smoke's two
    // turns, the picture of the ground looks' texture and over it the smoke's layer; then the smoke's picture.
    expect(capsOf(box)).toEqual([step.CAP_TURN, viewModule.GROUND_LAYER, step.CAP_TURN, smokeTurn(), step.CAP_SHOWN, smokeLayer(), smokeTurn(), smokeShown()]);
    const ground = named(box, viewModule.GROUND_LAYER)!;
    const under = named(box, step.CAP_SHOWN)!;
    const layer = named(box, smokeLayer())!;
    const shown = named(box, smokeShown())!;
    // Each look in its own layer, whole.
    expect(partsOf(ground).map((g) => g.alpha)).toEqual(OTHER_ASKED.map((a) => Math.min(1, a / MOST)));
    for (const g of partsOf(ground)) expect(g.tint).toBe(OTHER_COLOUR);
    expect(partsOf(layer).map((g) => g.alpha)).toEqual(SMOKE_ASKED.map((a) => Math.min(1, a / SMOKE_MOST)));
    for (const g of partsOf(layer)) expect(g.tint).toBe(SMOKE_COLOUR);
    // The others alone: their texture at a whole step inside the smoke's, the two strengths together at or
    // under the ground looks' most and no more than two steps of a channel under it (two floors).
    expect(steps(under.alpha)).toBeCloseTo(Math.round(steps(under.alpha)), 9);
    expect(under.alpha).toBeLessThanOrEqual(1);
    expect(under.alpha * shown.alpha).toBeLessThanOrEqual(MOST);
    expect(steps(under.alpha * shown.alpha)).toBeGreaterThan(steps(MOST) - 2);
    // The smoke alone: at or under its setting. The two together: whatever the two layers cover, the one
    // picture that shows them is at or under the setting.
    expect(shown.alpha).toBeLessThanOrEqual(SMOKE_MOST);
    const cover = together([under.alpha * Math.min(1, together(partsOf(ground).map((g) => g.alpha))), ...partsOf(layer).map((g) => g.alpha)]);
    expect(cover).toBeLessThanOrEqual(1);
    expect(shown.alpha * cover).toBeLessThanOrEqual(SMOKE_MOST + SLACK);
    // RED CONTROL: the same two shown each by a picture of its own, one over the other, pass the setting.
    expect(together([groundShownAt(), shown.alpha])).toBeGreaterThan(SMOKE_MOST);
    // The smoke's texture holds the ground looks' rectangle: their picture is drawn into it whole.
    const inner = scene.groundTexture().now!;
    const outer = smokeTexture(scene).now!;
    expect(inner).not.toBeNull();
    expect(outer).not.toBeNull();
    expect(outer.x).toBeLessThanOrEqual(inner.x);
    expect(outer.y).toBeLessThanOrEqual(inner.y);
    expect(outer.x + outer.w).toBeGreaterThanOrEqual(inner.x + inner.w);
    expect(outer.y + outer.h).toBeGreaterThanOrEqual(inner.y + inner.h);
    // The other look reaches past the smoke on one side (the bed lays it so): the rectangle is the two together.
    expect(outer.w).toBeGreaterThanOrEqual(inner.w);
    scene.destroy();
  }, TEST_MS);

  it('RULE 2, under a mark: the smoke\'s second laying, at the share, lies in the ground looks\' layer with the others, so inside a mark the ground effects together stand at or under their most and the smoke at or under the share of its setting; outside the mark the smoke lies in its own layer', () => {
    paint(CENSER, listed(smokePainter));
    paint(OTHER, listed(otherPainter));
    const { scene } = bed({ smoke: true, other: true, mark: true });
    const box = boxOf(scene);
    expect(capsOf(box)).toEqual([step.CAP_TURN, viewModule.GROUND_LAYER, step.CAP_TURN, smokeTurn(), step.CAP_SHOWN, smokeLayer(), smokeTurn(), smokeShown()]);
    const ground = named(box, viewModule.GROUND_LAYER)!;
    const under = named(box, step.CAP_SHOWN)!;
    const layer = named(box, smokeLayer())!;
    const shown = named(box, smokeShown())!;
    // The smoke's own layer: the bit written from the marks, the smoke laid where it is not set, and never where it is.
    expect(turnsOf(layer)).toEqual(['write', 'written', 'out', 'off', 'clear']);
    expect(of(partsOf(layer), SMOKE_COLOUR).map((g) => g.alpha)).toEqual(SMOKE_ASKED.map((a) => Math.min(1, a / SMOKE_MOST)));
    expect(inside(layer)).toEqual([]);
    // The ground looks' layer: the bit written there too; of the smoke only its second laying, where the bit is set, at the share.
    const turns = turnsOf(ground);
    expect(turns.slice(0, 2)).toEqual(['write', 'written']);
    expect(turns[turns.length - 1]).toBe('clear');
    const smokeIn = of(partsOf(ground), SMOKE_COLOUR);
    expect(smokeIn.length).toBe(SMOKE_ASKED.length);
    expect(of(inside(ground), SMOKE_COLOUR)).toEqual(smokeIn);
    // A part that asks over the setting is held to the setting before the share: the share of what it shows outside a mark.
    // The share is the smoke's own: R88's, brought down so that the smoke's most reaches the screen at a whole step of a channel.
    const smokeShare = kinds.smokeInMarkShare();
    expect(smokeShare).toBeGreaterThan(0);
    expect(smokeShare).toBeLessThanOrEqual(SHARE);
    expect(smokeIn.map((g) => g.alpha)).toEqual(SMOKE_ASKED.map((a) => Math.min(1, (Math.min(a, SMOKE_MOST) * smokeShare) / MOST)));
    // The other look in it as before this piece: once as asked, once at the share.
    expect(of(inside(ground), OTHER_COLOUR).map((g) => g.alpha)).toEqual(OTHER_ASKED.map((a) => Math.min(1, (a * SHARE) / MOST)));
    expect(of(partsOf(ground), OTHER_COLOUR).length).toBe(OTHER_ASKED.length * 2);
    // Inside a mark every ground effect is in the one layer, and that is on the screen at or under the ground looks' most.
    const inMark = under.alpha * shown.alpha;
    expect(inMark).toBeLessThanOrEqual(MOST);
    expect(inMark * Math.min(1, together(inside(ground).map((g) => g.alpha)))).toBeLessThanOrEqual(MOST + SLACK);
    // The smoke there, every part of it, the one that asked the whole with them: at or under the share of the setting (the addendum's sum).
    expect(Math.max(...SMOKE_ASKED)).toBeGreaterThan(SMOKE_MOST);
    for (const g of smokeIn) expect(g.alpha * inMark).toBeLessThanOrEqual(SMOKE_MOST * SHARE + SLACK);
    // And by the letter on a screen's channel: the part that asked the most reaches the screen at the floor of that product, in whole steps.
    expect(Math.max(...smokeIn.map((g) => g.alpha)) * inMark).toBeCloseTo(Math.floor(SMOKE_MOST * SHARE * CHANNEL_WHOLE) / CHANNEL_WHOLE, 9);
    // RED CONTROL: the smoke's second laying in the smoke's own layer would stand there over the others' texture: the two together over the ground looks' most.
    expect(together([inMark, shown.alpha * Math.min(1, (SMOKE_MOST * SHARE) / SMOKE_MOST)])).toBeGreaterThan(MOST);
    scene.destroy();
  }, TEST_MS);

  it('a smoke whose painter does not say the word of a listed look, and a smoke with no painter, keep the ground looks\' one cap: nothing dims them inside a mark, so nothing shows them stronger outside one', () => {
    for (const painter of [smokePainter, null]) {
      if (painter) paint(CENSER, painter);
      const { scene } = bed({ smoke: true, other: false, mark: true });
      const box = boxOf(scene);
      expect(capsOf(box)).toEqual([step.CAP_TURN, viewModule.GROUND_LAYER, step.CAP_TURN, step.CAP_SHOWN]);
      expect(named(box, step.CAP_SHOWN)!.alpha).toBe(groundShownAt());
      scene.destroy();
    }
  }, TEST_MS);

  it('RULE 3 of addendum 049, the Cathedral of Dawn: its smoke is listed by the fusion\'s own id, not the Censer\'s, so a listed painter of it lays nothing in the smoke\'s layer and no second texture stands for it', () => {
    expect(Object.keys(fusions)).toContain(CATHEDRAL);
    expect(CATHEDRAL).not.toBe(CENSER);
    expect(kinds.isSmokeLook(CATHEDRAL)).toBe(false);
    expect(kinds.isSmokeLook(CENSER)).toBe(true);
    paint(CATHEDRAL, listed(smokePainter));
    const { dev, scene } = bed({ smoke: false, other: false, mark: false });
    for (const marked of [false, true]) {
      dev.state.hazards.length = 0;
      dev.state.shapes = [];
      if (marked) mark(dev.state);
      laid(dev.state, 1, CATHEDRAL, { kind: 'circle', x: dev.state.rider.pos.x, y: dev.state.rider.pos.y, r: R * 2 });
      scene.tick(dev.state, dev.events);
      scene.draw(dev.state, 0);
      const box = boxOf(scene);
      expect(capsOf(box).filter((label) => label === smokeLayer() || label === smokeTurn() || label === smokeShown())).toEqual([]);
      expect(smokeTexture(scene).now).toBeNull();
      expect(smokeTexture(scene).made).toBe(0);
      // Its parts are laid, and none of them in a layer of the smoke's name.
      expect(of(partsOf(box), SMOKE_COLOUR).length + (named(box, viewModule.GROUND_LAYER) ? of(partsOf(named(box, viewModule.GROUND_LAYER)!), SMOKE_COLOUR).length : 0)).toBeGreaterThan(0);
    }
    scene.destroy();
  }, TEST_MS);

  it('the smoke stands no more: the next picture shows the other ground looks by their own picture at their own strength, and the smoke\'s texture is destroyed; it stands again: made anew', () => {
    paint(CENSER, listed(smokePainter));
    paint(OTHER, listed(otherPainter));
    const { dev, scene, set } = bed({ smoke: true, other: true, mark: false });
    const made = smokeTexture(scene).made;
    expect(made).toBeGreaterThan(0);
    set({ smoke: false, other: true, mark: false });
    scene.tick(dev.state, dev.events);
    scene.draw(dev.state, 0);
    const box = boxOf(scene);
    expect(capsOf(box)).toEqual([step.CAP_TURN, viewModule.GROUND_LAYER, step.CAP_TURN, step.CAP_SHOWN]);
    expect(named(box, step.CAP_SHOWN)!.alpha).toBe(groundShownAt());
    expect(smokeTexture(scene).now).toBeNull();
    expect(smokeTexture(scene).gone).toBe(made);
    set({ smoke: true, other: true, mark: false });
    scene.tick(dev.state, dev.events);
    scene.draw(dev.state, 0);
    expect(smokeTexture(scene).now).not.toBeNull();
    expect(smokeTexture(scene).made).toBe(made + 1);
    // The others' picture is drawn into the smoke's again: no longer at their own strength, the two strengths together at or under their most.
    expect(named(boxOf(scene), step.CAP_SHOWN)!.alpha).not.toBe(groundShownAt());
    expect(named(boxOf(scene), step.CAP_SHOWN)!.alpha * named(boxOf(scene), smokeShown())!.alpha).toBeLessThanOrEqual(MOST);
    scene.destroy();
    expect(smokeTexture(scene).gone).toBe(made + 1);
  }, TEST_MS);
});
