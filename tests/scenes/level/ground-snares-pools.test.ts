// THE IRON SNARES' SNARE AND THE PLAGUE MIRE'S POOL LIE WITH THE GROUND LOOKS (the effects' painter's ask of
// Dec 9, 2026, 7:43 AM MT: "two looks listed with the ground looks by the look alone (GROUND_SHAPE_LOOKS;
// each lists one kind of shape and no other), both forms: iron_snares, the rules' one shape snare<n> ...;
// plague_mire, the rules' one shape pool<n> ... SO THAT each lies under the bodies in the ground looks' one
// capped layer (game-plan/BALANCE-weapons.md l.1211 ...), by their stand-in while the look is on the list of
// looks that wait"). The plan's line names both: "ground effects (Censer smoke, Plague Mire pools, snares,
// Fireball scorch) never draw above this opacity anywhere, so a ground danger mark under them reads".
// THE FAULT: neither look is on the list, so a snare and a pool are listed over the bodies as a strike is and
// lie under no cap.
// What is asked here: (1) the rules say each weapon's shapes by one word and as one kind, in the plain form
// and the evolved, read from the weapon itself fired on the weapons' bed; (2) the two looks are ground looks
// by the look alone, and not the Censer's smoke; (3) the model lists such a shape under the bodies.
// The cap of every look of the list is held by ground-layer.test.ts, its stand-in by weapon-shapes.test.ts.
// NOT ASKED (his words: "NOT IN THIS ASK: stormward_snares"): the fusion's look.
// No number of the game is typed.
import { describe, expect, it } from 'vitest';
import type { WeaponShape } from '../../../src/sim/contract/index';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { GROUND_SHAPE_LOOKS, isGroundShape, isSmokeLook, riderRadius } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { checkRows, forward, run, runWhile, still, weaponFixture } from '../../sim/weapons/helper';
import { PHASE_1_WINDOWS, aspectOf, copy, firsts } from './run';

/** The two weapons by their ids of the data, each with the word the rules name its shape by and the kind they say it as. */
const ASKED = [
  { weapon: 'iron_snares', word: 'snare', kind: 'circle' },
  { weapon: 'plague_mire', word: 'pool', kind: 'circle' },
] as const;
/** A test's own limit: a weapon is fired on its bed. No number of the game. */
const TEST_MS = 60_000;
const ALPHAS = [0, 0.5, 1] as const;

/** The rows of the plan's check to fire a weapon by: the last plain rank and the evolved row. */
function forms(weapon: string): { rank: number; form: 'base' | 'evolved' }[] {
  const rows = checkRows(weapon);
  const plain = rows.filter((r) => r.form === 'base');
  const evolved = rows.filter((r) => r.form === 'evolved');
  expect(plain.length, weapon).toBeGreaterThan(0);
  expect(evolved.length, weapon).toBeGreaterThan(0);
  return [plain[plain.length - 1]!, evolved[0]!].map((r) => ({ rank: r.rank, form: r.form as 'base' | 'evolved' }));
}

/**
 * The shapes the rules say for a weapon on its bed, each with the first word of its name: from its first
 * shape, for as long again. A body that cannot die stands close behind the knight (his own width away), so
 * that a pool has a foe to open at and a snare one to spring it.
 */
function rulesSay(weapon: string, rank: number, form: 'base' | 'evolved'): { word: string; shape: WeaponShape }[] {
  const fx = weaponFixture(weapon, rank, form);
  const back = riderRadius() * 2;
  still(fx, -forward(fx).x * back, -forward(fx).y * back);
  const said: { word: string; shape: WeaponShape }[] = [];
  const read = (): void => {
    const ids = fx.state.build.own['shapeIds'] as Record<string, number> | undefined;
    const lead = `${weapon}|`;
    for (const shape of fx.state.shapes) {
      if (shape.weapon !== weapon) continue;
      const key = Object.keys(ids ?? {}).find((k) => k.startsWith(lead) && ids![k] === shape.id);
      expect(key, `the shape ${shape.id} of ${weapon} has a name`).toBeDefined();
      said.push({ word: /^[A-Za-z]*/.exec(key!.slice(lead.length))![0], shape: { ...shape, shape: { ...shape.shape } } });
    }
  };
  const from = fx.state.clock.tick;
  runWhile(fx, () => said.length === 0, read);
  run(fx, fx.state.clock.tick - from, read);
  read();
  return said;
}

describe('the Iron Snares\' snare and the Plague Mire\'s pool are ground looks', () => {
  it('the rules say each by one word and as one kind of shape, in the plain form and the evolved', () => {
    for (const a of ASKED) {
      for (const f of forms(a.weapon)) {
        const said = rulesSay(a.weapon, f.rank, f.form);
        expect(said.length, `${a.weapon} ${f.form}`).toBeGreaterThan(0);
        expect([...new Set(said.map((s) => s.word))], `${a.weapon} ${f.form}`).toEqual([a.word]);
        expect([...new Set(said.map((s) => s.shape.shape.kind))], `${a.weapon} ${f.form}`).toEqual([a.kind]);
        expect([...new Set(said.map((s) => s.shape.form))], `${a.weapon} ${f.form}`).toEqual([f.form]);
      }
    }
  }, TEST_MS);

  it('each is listed with the ground looks by the look alone, and is not the Censer\'s smoke', () => {
    for (const a of ASKED) {
      expect(GROUND_SHAPE_LOOKS, a.weapon).toContain(a.weapon);
      expect(isGroundShape(a.weapon), a.weapon).toBe(true);
      expect(isSmokeLook(a.weapon), a.weapon).toBe(false);
    }
    // RED CONTROL: the list is not every look, the starter's strike is none of it.
    expect(isGroundShape(demoScene(aspectOf(PHASE_1_WINDOWS[0])).state.meta.start.loadout.starter)).toBe(false);
  });

  it('the model lists a snare and a pool as the rules say them under every body, in both forms', () => {
    for (const a of ASKED) {
      for (const f of forms(a.weapon)) {
        const first = rulesSay(a.weapon, f.rank, f.form)[0]!;
        for (const name of PHASE_1_WINDOWS) {
          const dev = demoScene(aspectOf(name));
          const state = dev.state;
          const body = state.enemies.find((e) => !e.gone)!;
          const tick = state.clock.tick;
          // The rules' own shape, its kind and its sizes as they gave them, laid where a body stands.
          const shape = { ...first.shape.shape, x: body.pos.x, y: body.pos.y } as WeaponShape['shape'];
          const sh: WeaponShape = { ...first.shape, id: 1, slot: 0, from: tick, until: tick + (first.shape.until - first.shape.from), shape };
          state.shapes = [sh];
          const model = new SceneModel();
          model.tick(state, dev.events);
          for (const alpha of ALPHAS) {
            const list = firsts(copy(model.list(state, alpha)));
            const at = list.findIndex((it) => it.kind === 'shape' && it.id === sh.id);
            const said = `${a.weapon} ${f.form}, window ${name}, share ${alpha}`;
            expect(at, said).toBeGreaterThanOrEqual(0);
            expect([list[at]!.look, list[at]!.form], said).toEqual([a.weapon, f.form]);
            const bodies = list.map((it, i) => (it.kind === 'enemy' || it.kind === 'rider' ? i : -1)).filter((i) => i >= 0);
            expect(bodies.length, said).toBeGreaterThan(1);
            for (const i of bodies) expect(i, `${said}: a body is laid over it`).toBeGreaterThan(at);
          }
        }
      }
    }
  }, TEST_MS);
});
