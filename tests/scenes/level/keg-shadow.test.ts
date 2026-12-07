// THE SHADOW OF THE KEG IN THE AIR IS AN ITEM OF ITS OWN, UNDER THE BODIES (the lead's ruling of Dec 7, 2026,
// 4:20 PM MT, on the scene's finding of 4:19 PM MT: "the keg's shadow an item of its own, laid under the
// bodies with the ring, and the keg in the air over them"; his word for the red: "a body on the ring's
// middle is not darkened by the shadow"; game-plan/ENEMIES-bosses.md l.375: "Each fill closes inward as the
// keg's shadow grows in the ring"). The effects' painter's yes of 4:24 PM MT: "Kind burst, look keg_lob,
// form `shadow`, the same id, x, y, x2, y2, size, t; over the danger marks, under every body".
// THE FAULT: the keg's item lies over every body and its painter laid the shadow in the same call, so the
// shadow lay over a body that stood on or in front of the ring's middle (measured on the phone sheet of the
// hoof dust: over the knight's saddle and across his horse's fore hooves).
// PLAINLY: the state is the dev page's scene; THE TEST'S HAND lays a ring of the Keg Lob on the knight's
// place as the Bombardier lays it, stands a body of the pack on the ring's middle and steps the clock.
// No number of the game is typed: the name, the radius and the time are the kit card's and the settings'.
import { afterEach, describe, expect, it } from 'vitest';
import { kitCard, kitCardNumber, settingNumber } from '../../../src/data/index';
import { addHazard, ticksOf } from '../../../src/sim/contract/index';
import type { Hazard, State } from '../../../src/sim/contract/index';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { KEG_KIND, KEG_LOB, KEG_SHADOW_FORM, isKegShadow } from '../../../src/scenes/level/kegs';
import { isKnight } from '../../../src/scenes/level/kinds';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { standsWhole } from '../../../src/scenes/level/stood-cut';
import { KEG_SHADOW_FORM as PAINTERS_FORM } from '../../../src/world/effects/kegs';
import { ANY, register, unregister } from '../../../src/world/index';
import { PHASE_1_WINDOWS, aspectOf, copy } from './run';

/** A test of a hand-laid state: its own limit. */
const TEST_MS = 60_000;
/** The shares between two ticks the list is read at. No number of the game. */
const ALPHAS = [0, 1 / 2, 1] as const;

const LOB = kitCard('Bo1').name;
const LOB_RADIUS = kitCardNumber('Bo1', 'Tell', 'radius_L');
const LOB_TELL = ticksOf(settingNumber('bombardier.lob.tell_s'));
const STRIKE = Math.max(1, ticksOf(kitCardNumber('Bo1', 'Strike', 'time_s')));

let named = false;
function namePainter(): void {
  register(KEG_KIND, KEG_LOB, ANY, () => {});
  named = true;
}
afterEach(() => {
  if (named) unregister(KEG_KIND, KEG_LOB, ANY);
  named = false;
});

/** A ring of the Keg Lob as the Bombardier lays it (src/sim/boss/bombardier.ts): the boss's, the kit card's name, round, in its tell. */
function ringOf(state: State, x: number, y: number, liveAt: number): Hazard {
  return addHazard(state, { ownerId: state.boss!.enemyId, owner: 'boss', attack: LOB, class: 'Heavy', phase: 'tell', shape: { kind: 'circle', x, y, r: LOB_RADIUS }, liveAt, endAt: liveAt + STRIKE, once: true, raw: 0, own: {} });
}
/** A danger mark of the list, told (a mark that hurts nobody yet is listed as a warning) or live. */
const isMark = (o: DrawItem): boolean => o.kind === 'hazard' || o.kind === 'warning';
const shadows = (list: readonly DrawItem[]): DrawItem[] => list.filter(isKegShadow);
const kegs = (list: readonly DrawItem[]): DrawItem[] => list.filter((o) => o.kind === KEG_KIND && o.look === KEG_LOB && !isKegShadow(o));
/** What the two items of one keg say alike: all of an item but its form. */
const said = (o: DrawItem): Omit<DrawItem, 'form'> => { const { form: _form, ...rest } = o; return rest; };

/** The dev page's scene with a ring of the Keg Lob told on the knight's place and a body of the pack stood on the ring's middle. */
function bed(): { state: State; model: SceneModel; ring: Hazard; spot: { x: number; y: number }; bodyId: number } {
  const dev = demoScene(aspectOf(PHASE_1_WINDOWS[0]));
  const state = dev.state;
  const model = new SceneModel();
  model.tick(state, dev.events);
  state.clock.tick++;
  model.tick(state, []);
  const spot = { x: state.rider.pos.x, y: state.rider.pos.y };
  const body = state.enemies.find((e) => e.id !== state.boss!.enemyId && e.hp > 0)!;
  body.pos = { ...spot };
  body.prev = { ...spot };
  const ring = ringOf(state, spot.x, spot.y, state.clock.tick + LOB_TELL);
  model.tick(state, []);
  return { state, model, ring, spot, bodyId: body.id };
}

describe('the shadow of the keg in the air: an item of its own, over the danger marks and under every body', () => {
  it('the words: the form is the effects\' painter\'s word, and the keg\'s own item is no shadow', () => {
    expect(KEG_SHADOW_FORM).toBe(PAINTERS_FORM);
    expect(KEG_SHADOW_FORM).not.toBe('');
    expect(isKegShadow({ kind: KEG_KIND, look: KEG_LOB, form: KEG_SHADOW_FORM })).toBe(true);
    expect(isKegShadow({ kind: KEG_KIND, look: KEG_LOB, form: '' })).toBe(false);
    expect(isKegShadow({ kind: 'hazard', look: KEG_LOB, form: KEG_SHADOW_FORM })).toBe(false);
  }, TEST_MS);

  it('through the tell: one shadow a told ring, saying what the keg\'s item says, over the ring\'s own mark and every other mark, under the body that stands on the ring\'s middle, under every body and the knight; the keg stays over them', () => {
    namePainter();
    const { state, model, ring, spot, bodyId } = bed();
    let ticks = 0;
    while (state.clock.tick < ring.liveAt) {
      for (const alpha of ALPHAS) {
        const what = `tick ${state.clock.tick}, alpha ${alpha}`;
        const list = copy(model.list(state, alpha));
        const sh = shadows(list);
        const air = kegs(list);
        expect(sh.length, `${what}: one shadow`).toBe(1);
        expect(air.length, `${what}: one keg in the air`).toBe(1);
        const shadow = sh[0]!;
        const keg = air[0]!;
        expect(shadow.form).toBe(KEG_SHADOW_FORM);
        expect(keg.form).toBe('');
        expect(said(shadow), `${what}: the shadow says what the keg says`).toEqual(said(keg));
        expect([shadow.id, shadow.x, shadow.y, shadow.size]).toEqual([ring.id, spot.x, spot.y, LOB_RADIUS]);
        const at = list.indexOf(shadow);
        // The ring's own mark: its fill is the first item the list holds of it (a mark's line and its edges are listed again, over the bodies).
        const mark = list.findIndex((o) => isMark(o) && o.id === ring.id);
        expect(mark, `${what}: the ring's own mark is listed`).toBeGreaterThanOrEqual(0);
        expect(mark, `${what}: the ring's own mark lies under the shadow`).toBeLessThan(at);
        const firstBody = list.findIndex((o) => o.kind === 'enemy' || isKnight(o));
        const stoodOn = list.findIndex((o) => o.kind === 'enemy' && o.id === bodyId);
        expect(stoodOn, `${what}: the body on the ring's middle is listed`).toBeGreaterThanOrEqual(0);
        expect(at, `${what}: the body on the ring's middle lies over the shadow`).toBeLessThan(stoodOn);
        list.forEach((o, n) => {
          // Every mark that lies under the bodies lies under the shadow: none between the shadow and the first body.
          if (isMark(o) && n < firstBody) expect(n, `${what}: the mark ${o.id} lies under the shadow`).toBeLessThan(at);
          if (o.kind === 'enemy' || isKnight(o)) expect(n, `${what}: the ${o.kind} ${o.id} lies over the shadow`).toBeGreaterThan(at);
          if (o.kind === 'enemy' || o.kind === 'rider') expect(n, `${what}: the ${o.kind} ${o.id} lies under the keg`).toBeLessThan(list.indexOf(keg));
        });
        // A shadow lies flat: it is no standing thing.
        expect(standsWhole(shadow), what).toBe(false);
      }
      state.clock.tick++;
      model.tick(state, []);
      ticks++;
    }
    expect(ticks, 'ticks of the tell').toBe(LOB_TELL);
    ring.phase = 'live';
    model.tick(state, []);
    const after = copy(model.list(state, 0));
    expect(shadows(after).length + kegs(after).length, 'landed: no keg in the air and no shadow').toBe(0);
  }, TEST_MS);

  it('with no painter of the keg in the air the list holds neither the keg nor its shadow', () => {
    const { state, model } = bed();
    const none = copy(model.list(state, 0));
    expect(shadows(none).length + kegs(none).length).toBe(0);
    namePainter();
    const list = copy(model.list(state, 0));
    expect([shadows(list).length, kegs(list).length]).toEqual([1, 1]);
  }, TEST_MS);

  it('two told rings: a shadow each, by the ring\'s own id', () => {
    namePainter();
    const { state, model, ring, spot } = bed();
    const other = ringOf(state, spot.x + LOB_RADIUS, spot.y, state.clock.tick + LOB_TELL);
    model.tick(state, []);
    const list = copy(model.list(state, 0));
    expect(shadows(list).map((o) => o.id).sort()).toEqual([ring.id, other.id].sort());
    expect(kegs(list).map((o) => o.id).sort()).toEqual([ring.id, other.id].sort());
  }, TEST_MS);
});
