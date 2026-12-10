// A BODY THAT PASSES A GATE (the weapons builder's ask of Dec 6, 2026, 5:31 PM MT, by the lead's order of
// 5:29 PM MT: where a pushed body's owner will put it cannot be reckoned by another module for the escaping
// Plunderer, whose clock is in his owner's bag, so a push's reckoned end may stop short of his place at a
// gate). `Enemy.passesGates`, optional, the one word true: written by the body's owner where it asks
// stopsGround(solid, GATE_PASSER) on the body's behalf, absent where it does not. Additive: a body that says
// none is stopped by a gate as before.
// Held here: the key's form, the ONE reading passerOf, the guard gatePassStrays, the key's place in the
// hash, the sentence over the key with the plan's lines, and that the bed asks the guard of every ride. The
// writer (the enemies') and the reader of a push's end (the weapons') are held by their own tests.
// No number of the game is typed: the sizes are settings of the plan.
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import * as contract from '../../../src/sim/contract/index';
import { GATE_PASSER, addEnemy, hashState, makeFixture, solidCircle, stopsGround } from '../../../src/sim/contract/index';
import type { Enemy, Fixture, Solid, SolidClass } from '../../../src/sim/contract/index';
import { readLimit } from '../integration/limits';

readLimit();

const BODY = settingNumber('rider_body_radius_L');
const ROOT = path.resolve(__dirname, '../../..');
/** Two fills of this file's body, no numbers of the game: it stands still, and nothing slows it (a multiplier of one). */
const STILL = 0;
const NO_SLOW = 1;

/** A body with the key, as the contract is to say it: the key is read by name so that this file runs where it is not yet. */
type Passer = Enemy & { passesGates?: true };
/** The reading and the guard this file is about, taken by name for the same reason. */
const passerOf = (contract as unknown as { passerOf: (enemy: Enemy) => Solid['passableBy'] }).passerOf;
const gatePassStrays = (contract as unknown as { gatePassStrays: (enemies: readonly Enemy[]) => string[] }).gatePassStrays;

/** A ground body of the enemies' beside the rider: a body of this file, its fills no number of the game. */
function body(f: Fixture): Passer {
  const at = { x: f.state.rider.pos.x + BODY + BODY, y: f.state.rider.pos.y };
  return addEnemy(f.state, {
    body: 'enemy_of_this_file', role: '', hpClass: '', form: 'regular', owner: 'enemies', pos: { ...at }, prev: { ...at }, vel: { x: STILL, y: STILL },
    radius: BODY, hurtRadius: BODY, hp: BODY, maxHp: BODY, spawnTick: f.state.clock.tick, onScreenTick: f.state.clock.tick, targetable: true, contact: false, contactClass: 'Graze',
    slowMult: NO_SLOW, stunUntil: f.state.clock.tick, carriesGold: true, gone: false, status: {}, ai: {},
  });
}

/** A solid of a class at the body's place; a gate names its one passer where `named`. */
function solid(f: Fixture, cls: SolidClass, named: boolean): Solid {
  const at = f.state.rider.pos;
  const made: Solid = { id: f.state.field.solids?.length ?? f.state.enemies.length, class: cls, shape: solidCircle(at.x, at.y, BODY) };
  return named ? { ...made, passableBy: GATE_PASSER } : made;
}

/** The sentence over `passesGates` in the contract's Enemy, as one run of words: the comment's stars and line ends taken out. */
function sentenceOfPass(): string {
  const text = fs.readFileSync(path.join(ROOT, 'src/sim/contract/types.ts'), 'utf8');
  const at = text.indexOf('  passesGates?: true;');
  expect(at, 'the line of passesGates in src/sim/contract/types.ts').toBeGreaterThan(-1);
  return text.slice(text.lastIndexOf('/**', at), at).replace(/^\s*\/?\*+\/?/gm, ' ').replace(/`/g, '').replace(/\s+/g, ' ').trim();
}

describe('Enemy.passesGates: a body its owner asks the gates for as their one passer', () => {
  it('the key is a may and its one word is true (held by tsc)', () => {
    const optional: undefined extends Enemy['passesGates'] ? true : false = true;
    const word: [NonNullable<Enemy['passesGates']>] extends [true] ? true : false = true;
    expect([optional, word]).toEqual([true, true]);
  });

  it('a body that says none is what it was: no passer is read for it, a gate stops it, and the guard finds nothing', () => {
    const f = makeFixture({});
    const plain = body(f);
    expect('passesGates' in plain).toBe(false);
    expect(passerOf(plain)).toBeUndefined();
    expect(stopsGround(solid(f, 'gate', true), passerOf(plain))).toBe(true);
    expect(gatePassStrays(f.state.enemies)).toEqual([]);
  });

  it('a body that says it reads as the gates\' one passer: the gate that names the passer lets it through, and nothing else does', () => {
    const f = makeFixture({});
    const runner = body(f);
    runner.passesGates = true;
    expect(passerOf(runner)).toBe(GATE_PASSER);
    expect(stopsGround(solid(f, 'gate', true), passerOf(runner))).toBe(false);
    expect(stopsGround(solid(f, 'gate', false), passerOf(runner))).toBe(true);
    expect(stopsGround(solid(f, 'wall', false), passerOf(runner))).toBe(true);
    expect(gatePassStrays(f.state.enemies)).toEqual([]);
  });

  it('the guard: a word that is not true is a fault that names the body, one line for each', () => {
    for (const wrong of [false, 'plunderer', BODY, null] as const) {
      const f = makeFixture({});
      body(f);
      const stray = body(f);
      (stray as unknown as { passesGates: unknown }).passesGates = wrong;
      const faults = gatePassStrays(f.state.enemies);
      expect([String(wrong), faults.length]).toEqual([String(wrong), f.state.enemies.filter((e) => e === stray).length]);
      expect(faults[0]).toContain(`enemy ${stray.id} (${stray.body})`);
    }
  });

  it('the hash: a body with no word hashes as before the key; the word moves it, and taken off it is as it was', () => {
    const f = makeFixture({});
    const runner = body(f);
    const rest = hashState(f.state);
    runner.passesGates = true;
    expect(hashState(f.state)).not.toBe(rest);
    delete runner.passesGates;
    expect(hashState(f.state)).toBe(rest);
  });

  it('the sentence over the key names the question it stands for and says the plan\'s lines by their numbers and in their words', () => {
    const said = sentenceOfPass();
    expect(said).toContain('stopsGround(solid, GATE_PASSER)');
    expect(said).toContain('passerOf');
    for (const [file, words] of [
      ['game-plan/BALANCE-feel.md', 'passable only by an escaping Plunderer once its chase timer ends'],
      ['game-plan/ENEMIES-behaviours.md', 'Do not escape before that clock expires'],
    ] as const) {
      const plan = fs.readFileSync(path.join(ROOT, file), 'utf8').split('\n');
      const line = plan.findIndex((row) => row.includes(words)) + 1;
      expect(line, words).toBeGreaterThan(0);
      expect(said, words).toContain(words);
      expect(said, words).toContain(`${path.basename(file)} l.${line}`);
    }
  });

  it('the bed asks gatePassStrays of the bodies of every ride', () => {
    const bed = fs.readFileSync(path.join(ROOT, 'tests/sim/integration/bed.ts'), 'utf8');
    expect(bed).toMatch(/gatePassStrays\(state\.enemies\)/);
  });
});
