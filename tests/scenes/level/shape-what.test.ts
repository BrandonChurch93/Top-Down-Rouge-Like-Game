// THE WEAPON'S WORD OF WHICH OF ITS SHAPES A SHAPE IS GOES TO THE ITEM, AND THE STORMWARD SNARES LIE BY IT
// (the lead's sc47 of Dec 9, 2026, 2:33 PM MT: "the scene builder carries the word to the item"; the contract,
// src/contracts/world.ts, at the item's `what`: "and on kind shape the weapon's word of which of its shapes it
// is (WeaponShape.what) where the weapon said one; absent where none was said"; the effects' painter's need of
// Dec 9, 2026, 3:19 PM MT: the look stormward_snares with no word lies on the ground as the Iron Snares' snare,
// in the ground looks' one capped layer; with the word of its bolt it stays over the bodies as the Thunder
// Bell's).
// THE FAULT: the model writes no word on a shape's item, and every shape of the fusion is listed over the
// bodies, its snares too, under no cap (game-plan/BALANCE-weapons.md l.1211 names "snares").
// What is asked here: (1) the rules say the fusion's shapes by two words, the bolt with a word of its own and
// the snare with none, read from the weapon itself fired on the weapons' bed; (2) by the look alone the fusion
// is no ground look, by a shape that says no word it is one, by a shape that says one it is none; (3) the
// model lists the snare under every body and the bolt over every body, each with the word the rules said and
// no other, live and kept, in every window of Phase 1.
// No word of a weapon and no number of the game is typed: each is read from the rules' own shapes.
import { describe, expect, it } from 'vitest';
import type { WeaponShape } from '../../../src/sim/contract/index';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { GROUND_SHAPE_LOOKS, isGroundShape, isSmokeLook } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { planWord } from '../../../src/sim/weapons/plan_words';
import { forward, fusionRow, run, runWhile, still, weaponFixture } from '../../sim/weapons/helper';
import { PHASE_1_WINDOWS, aspectOf, copy, firsts } from './run';

/** The fusion by its id of the data, and the two words the rules name its shapes by (stormward_snares.ts, iron_snares.ts). */
const FUSION = 'stormward_snares';
const SNARE = 'snare';
const BOLT = 'bolt';
/** The look that lies on the ground whatever its shape says, for the control. */
const SNARES = 'iron_snares';
/** A test's own limit: a weapon is fired on its bed. No number of the game. */
const TEST_MS = 60_000;
const ALPHAS = [0, 0.5, 1] as const;
/** The scene's question, asked with the shape's word too. */
const ground: (look: string, kind?: string, what?: string) => boolean = isGroundShape;

interface Said { word: string; shape: WeaponShape }

/**
 * The shapes the rules say for the fusion on its bed, each with the first word of its name, until both words
 * were said. A body that cannot die stands where the first snare of a drop is laid (the plan's word of that
 * place, read by its name), so that a snare springs and calls its bolt.
 */
function rulesSay(): Said[] {
  const row = fusionRow(FUSION);
  const fx = weaponFixture(FUSION, row.rank, row.form);
  const back = planWord('w_snares_line_first_L');
  still(fx, -forward(fx).x * back, -forward(fx).y * back);
  const said: Said[] = [];
  const read = (): void => {
    const ids = fx.state.build.own['shapeIds'] as Record<string, number> | undefined;
    const lead = `${FUSION}|`;
    for (const shape of fx.state.shapes) {
      if (shape.weapon !== FUSION) continue;
      const key = Object.keys(ids ?? {}).find((k) => k.startsWith(lead) && ids![k] === shape.id);
      expect(key, `the shape ${shape.id} has a name`).toBeDefined();
      said.push({ word: /^[A-Za-z]*/.exec(key!.slice(lead.length))![0], shape: { ...shape, shape: { ...shape.shape } } });
    }
  };
  const both = (): boolean => [SNARE, BOLT].every((word) => said.some((s) => s.word === word));
  runWhile(fx, () => !both(), read);
  run(fx, 1, read);
  read();
  return said;
}

let kept: Said[] | undefined;
const rules = (): Said[] => (kept ??= rulesSay());
const first = (word: string): WeaponShape => rules().find((s) => s.word === word)!.shape;

describe('the weapon\'s word of a shape goes to its item, and the Stormward Snares lie by it', () => {
  it('the rules say the fusion\'s shapes by two words: every bolt says a word of its own, no snare says one', () => {
    const said = rules();
    expect([...new Set(said.map((s) => s.word))].sort()).toEqual([BOLT, SNARE].sort());
    for (const s of said) {
      if (s.word === SNARE) expect('what' in s.shape, `the snare ${s.shape.id}`).toBe(false);
      else expect(typeof s.shape.what === 'string' && s.shape.what.length > 0, `the bolt ${s.shape.id}`).toBe(true);
    }
    expect(new Set(said.filter((s) => s.word === BOLT).map((s) => s.shape.what)).size).toBe(1);
  }, TEST_MS);

  it('the fusion is a ground look by a shape that says no word, and none by the look alone or by a shape that says one', () => {
    const snare = first(SNARE);
    const bolt = first(BOLT);
    expect(ground(FUSION, snare.shape.kind, snare.what)).toBe(true);
    expect(ground(FUSION, bolt.shape.kind, bolt.what)).toBe(false);
    expect(ground(FUSION)).toBe(false);
    expect(GROUND_SHAPE_LOOKS).not.toContain(FUSION);
    expect(isSmokeLook(FUSION)).toBe(false);
    // RED CONTROL: a look that lies on the ground by the look alone lies there whatever word a shape says.
    expect(ground(SNARES, bolt.shape.kind, bolt.what)).toBe(true);
    // RED CONTROL: the starter's strike is no ground look, with a word and without.
    const starter = demoScene(aspectOf(PHASE_1_WINDOWS[0])).state.meta.start.loadout.starter;
    expect(ground(starter, snare.shape.kind, snare.what)).toBe(false);
    expect(ground(starter, bolt.shape.kind, bolt.what)).toBe(false);
  }, TEST_MS);

  it('the model lists the snare under every body and the bolt over every body, each with the word the rules said, live and kept', () => {
    for (const word of [SNARE, BOLT]) {
      const said = first(word);
      for (const name of PHASE_1_WINDOWS) {
        const dev = demoScene(aspectOf(name));
        const state = dev.state;
        const body = state.enemies.find((e) => !e.gone)!;
        const tick = state.clock.tick;
        // The rules' own shape, its kind, its sizes and its word as they gave them, laid where a body stands.
        const shape = { ...said.shape, x: body.pos.x, y: body.pos.y } as WeaponShape['shape'];
        const sh: WeaponShape = { ...said, id: 1, slot: 0, from: tick, until: tick + (said.until - said.from), shape };
        state.shapes = [sh];
        const model = new SceneModel();
        model.tick(state, dev.events);
        const held = (where: string, isKept: boolean): void => {
          for (const alpha of ALPHAS) {
            const list = firsts(copy(model.list(state, alpha)));
            const at = list.findIndex((it) => it.kind === 'shape' && it.id === sh.id);
            const told = `${word}, window ${name}, ${where}, share ${alpha}`;
            expect(at, told).toBeGreaterThanOrEqual(0);
            expect(list[at]!.look, told).toBe(FUSION);
            expect(list[at]!.what, told).toBe(said.what);
            expect(list[at]!.keptUntil !== undefined, told).toBe(isKept);
            const bodies = list.map((it, i) => (it.kind === 'enemy' || it.kind === 'rider' ? i : -1)).filter((i) => i >= 0);
            expect(bodies.length, told).toBeGreaterThan(1);
            for (const i of bodies) {
              if (word === SNARE) expect(i, `${told}: a body is laid over it`).toBeGreaterThan(at);
              else expect(i, `${told}: it is laid over a body`).toBeLessThan(at);
            }
          }
        };
        held('live', false);
        // Kept: on the tick after it left the rules' list (under-knight-shapes.test.ts, its third test).
        state.shapes = [];
        state.clock.tick++;
        state.run.gateTick++;
        model.tick(state, []);
        held('kept', true);
      }
    }
  }, TEST_MS);
});
