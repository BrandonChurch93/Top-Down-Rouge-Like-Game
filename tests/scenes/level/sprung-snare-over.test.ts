// A SNARE THAT HAS SPRUNG IS LAID OVER THE BODIES; THE WAITING SNARE STAYS ON THE GROUND
// (the effects' painter's ask of Dec 9, 2026, 6:32 PM MT, sent direct by the lead's fx29 of 6:26 PM MT: "a
// snare springs because a body stands in it and the scene lays the snare in the ground looks' layer under the
// bodies, so the shut trap, its burst and the Maw's pull lie under the foe it bit"; "WHAT I NEED: a shape of
// the look iron_snares whose state is neither `tell` nor `armed` (the sprung snare, and the one let go after
// it sprang) listed OVER the bodies, as before your ground row; the waiting snare stays on the ground"; "The
// same would hold for a Stormward snare with no word once it springs").
// THE FAULT: the scene asks a snare's layer by its look alone (kinds.ts, GROUND_SHAPE_LOOKS, and
// GROUND_LOOKS_WHERE_NO_WORD), so the sprung snare lies under the body that sprang it.
// The plan's most of a ground effect (game-plan/BALANCE-weapons.md l.1211, "snares") is held for the sprung
// snare by its painter itself (the effects' painter's word; tests/world/effects/snares.test.ts), not by the
// ground looks' layer, which it leaves.
// What is asked here: (1) the rules say a snare in its waiting phases and, once a body stands in it, in a
// phase that is none of them, read from each weapon itself fired on the weapons' bed; (2) asked with the
// phase, the snare is a ground look while it waits and none once sprung, and every other ground look is one
// in every phase; (3) the model lists the waiting snare under every body and the sprung one over every body,
// live and kept; (4) the view lays the sprung snare outside the ground looks' layer and the waiting one in it.
// No number of the game is typed.
import { beforeAll, describe, expect, it, vi } from 'vitest';
import type { Container } from 'pixi.js';
import { ZOOM_NONE } from '../../../src/sim/contract/index';
import type { WeaponShape } from '../../../src/sim/contract/index';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { GROUND_SHAPE_LOOKS, SHAPE_LIVE, WEAPON_SHAPE_PHASES, isGroundShape } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { checkRows, fusionRow, run, runWhile, still, weaponFixture } from '../../sim/weapons/helper';
import { PHASE_1_WINDOWS, aspectOf, copy, firsts, windowPx } from './run';

type ViewModule = typeof import('../../../src/scenes/level/view');
let viewModule: ViewModule;

beforeAll(async () => {
  vi.stubGlobal('navigator', { userAgent: 'node', maxTouchPoints: 0 });
  const pixi = await import('pixi.js');
  pixi.DOMAdapter.set({ ...pixi.DOMAdapter.get(), createCanvas: () => ({ getContext: () => null }) as never });
  viewModule = await import('../../../src/scenes/level/view');
});

/** The two weapons whose snare springs, by their ids of the data. */
const SNARES = 'iron_snares';
const FUSION = 'stormward_snares';
/** The word the rules name a snare's shape by (iron_snares.ts, `snare<n>`). */
const SNARE = 'snare';
/** The phases a shape of the rules waits in: every phase but the one it hits in. */
const WAITS: readonly string[] = WEAPON_SHAPE_PHASES.filter((p) => p !== SHAPE_LIVE);
/** A test's own limit: a weapon is fired on its bed. No number of the game. */
const TEST_MS = 120_000;
const ALPHAS = [0, 0.5, 1] as const;
/** The scene's question, asked with the shape's phase too. */
const ground: (look: string, kind?: string, what?: string, state?: string) => boolean = isGroundShape;

interface Fired { weapon: string; rank: number; form: 'base' | 'evolved' | 'fusion' }

/** Each weapon in the rows of the plan's check: the Iron Snares' last plain rank and its evolved row, and the fusion. */
function fired(): Fired[] {
  const rows = checkRows(SNARES);
  const plain = rows.filter((r) => r.form === 'base');
  const evolved = rows.filter((r) => r.form === 'evolved');
  expect(plain.length).toBeGreaterThan(0);
  expect(evolved.length).toBeGreaterThan(0);
  const fusion = fusionRow(FUSION);
  return [
    { weapon: SNARES, rank: plain[plain.length - 1]!.rank, form: 'base' },
    { weapon: SNARES, rank: evolved[0]!.rank, form: 'evolved' },
    { weapon: FUSION, rank: fusion.rank, form: fusion.form as Fired['form'] },
  ];
}

/**
 * The snares the rules say for a weapon on its bed: the first one in each phase it is seen in. Once the first
 * snare is seen a body that cannot die is stood on its place, so that it springs when it may.
 */
function rulesSay(f: Fired): WeaponShape[] {
  const fx = weaponFixture(f.weapon, f.rank, f.form as never);
  const said: WeaponShape[] = [];
  let stood = false;
  const read = (): void => {
    const ids = fx.state.build.own['shapeIds'] as Record<string, number> | undefined;
    const lead = `${f.weapon}|${SNARE}`;
    for (const shape of fx.state.shapes) {
      if (shape.weapon !== f.weapon) continue;
      const key = Object.keys(ids ?? {}).find((k) => ids![k] === shape.id);
      if (key === undefined || !key.startsWith(lead)) continue;
      if (!said.some((s) => s.phase === shape.phase)) said.push({ ...shape, shape: { ...shape.shape } });
      if (!stood && shape.shape.kind === 'circle') {
        still(fx, shape.shape.x - fx.state.rider.pos.x, shape.shape.y - fx.state.rider.pos.y);
        stood = true;
      }
    }
  };
  runWhile(fx, () => !said.some((s) => !WAITS.includes(s.phase)), read);
  run(fx, 1, read);
  read();
  return said;
}

const kept = new Map<string, WeaponShape[]>();
const rules = (f: Fired): WeaponShape[] => {
  const key = `${f.weapon} ${f.form}`;
  let said = kept.get(key);
  if (!said) kept.set(key, (said = rulesSay(f)));
  return said;
};
const waiting = (f: Fired): WeaponShape[] => rules(f).filter((s) => WAITS.includes(s.phase));
const sprung = (f: Fired): WeaponShape => rules(f).find((s) => !WAITS.includes(s.phase))!;

describe('a snare that has sprung is laid over the bodies, the waiting snare on the ground', () => {
  it('the rules say a snare while it waits and once a body stands in it, in phases of their own, with no word', () => {
    for (const f of fired()) {
      const told = `${f.weapon} ${f.form}`;
      expect(waiting(f).length, told).toBeGreaterThan(0);
      expect(sprung(f), told).toBeDefined();
      for (const s of rules(f)) expect('what' in s, `${told}, ${s.phase}`).toBe(false);
    }
  }, TEST_MS);

  it('asked with its phase, a snare is a ground look while it waits and none once it has sprung', () => {
    for (const f of fired()) {
      const told = `${f.weapon} ${f.form}`;
      for (const s of waiting(f)) expect(ground(f.weapon, s.shape.kind, s.what, s.phase), `${told}, ${s.phase}`).toBe(true);
      const s = sprung(f);
      expect(ground(f.weapon, s.shape.kind, s.what, s.phase), `${told}, ${s.phase}`).toBe(false);
      // Asked with no phase the answer is the look's, as before.
      expect(ground(f.weapon, s.shape.kind, s.what), told).toBe(true);
    }
    // RED CONTROL: every other look of the ground stays one in every phase.
    const s = sprung(fired()[0]!);
    for (const look of GROUND_SHAPE_LOOKS) {
      if (look === SNARES) continue;
      for (const phase of WEAPON_SHAPE_PHASES) expect(ground(look, s.shape.kind, undefined, phase), `${look}, ${phase}`).toBe(true);
    }
  }, TEST_MS);

  it('the model lists the waiting snare under every body and the sprung snare over every body, live and kept', () => {
    for (const f of fired()) {
      for (const said of rules(f)) {
        const over = !WAITS.includes(said.phase);
        for (const name of PHASE_1_WINDOWS) {
          const dev = demoScene(aspectOf(name));
          const state = dev.state;
          const body = state.enemies.find((e) => !e.gone)!;
          const tick = state.clock.tick;
          // The rules' own shape, its kind, its sizes and its phase as they gave them, laid where a body stands.
          const shape = { ...said.shape, x: body.pos.x, y: body.pos.y } as WeaponShape['shape'];
          const sh: WeaponShape = { ...said, id: 1, slot: 0, from: tick, until: tick + (said.until - said.from), shape };
          state.shapes = [sh];
          const model = new SceneModel();
          model.tick(state, dev.events);
          const held = (where: string): void => {
            for (const alpha of ALPHAS) {
              const list = firsts(copy(model.list(state, alpha)));
              const at = list.findIndex((it) => it.kind === 'shape' && it.id === sh.id);
              const told = `${f.weapon} ${f.form}, ${said.phase}, window ${name}, ${where}, share ${alpha}`;
              expect(at, told).toBeGreaterThanOrEqual(0);
              expect(list[at]!.state, told).toBe(said.phase);
              const bodies = list.map((it, i) => (it.kind === 'enemy' || it.kind === 'rider' ? i : -1)).filter((i) => i >= 0);
              expect(bodies.length, told).toBeGreaterThan(1);
              for (const i of bodies) {
                if (over) expect(i, `${told}: it is laid over a body`).toBeLessThan(at);
                else expect(i, `${told}: a body is laid over it`).toBeGreaterThan(at);
              }
            }
          };
          held('live');
          // Kept: on the tick after it left the rules' list (shape-what.test.ts, its third test).
          state.shapes = [];
          state.clock.tick++;
          state.run.gateTick++;
          model.tick(state, []);
          held('kept');
        }
      }
    }
  }, TEST_MS);

  it('the view lays the sprung snare outside the ground looks\' layer and the waiting snare in it', () => {
    const name = PHASE_1_WINDOWS[0];
    const size = windowPx(name);
    for (const f of fired()) {
      for (const said of rules(f)) {
        const dev = demoScene(aspectOf(name), undefined, ZOOM_NONE);
        const { x, y } = dev.state.rider.pos;
        const tick = dev.state.clock.tick;
        const shape = { ...said.shape, x, y } as WeaponShape['shape'];
        dev.state.shapes = [{ ...said, id: 1, slot: 0, from: tick, until: tick + (said.until - said.from), shape }];
        const scene = new viewModule.LevelView();
        scene.resize(size.width, size.height);
        scene.tick(dev.state, dev.events);
        scene.draw(dev.state, 0);
        const box = scene.root.children[0] as Container;
        const layers = (box.children as Container[]).filter((c) => c.label === viewModule.GROUND_LAYER && c.visible);
        expect(layers.length, `${f.weapon} ${f.form}, ${said.phase}`).toBe(WAITS.includes(said.phase) ? 1 : 0);
        scene.destroy();
      }
    }
  }, TEST_MS);
});
