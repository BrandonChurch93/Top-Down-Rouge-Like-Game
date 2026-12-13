// THE LAND'S RULE AT A GIANT'S ARRIVAL (the keeper's row O3141; the lead's kp133 (2) and ct151 of Dec 13,
// 2026; game-plan/boss-cards/LA8-dawnreach-terrace.md, the Giant Marble Acolyte's land rule: "It enters as
// a file under the neutral broken ivory file bracket", "marches at Walk straight along the grid bearing
// with no attack", "is released to its loop").
// A giant is the boss's body, the land's rules live with the enemies, and the boss imports nothing of
// src/sim/enemies (R89, tests/sim/contract/land-rule-seam.test.ts). So the word goes by the contract: one
// optional call more of the enemies' module, `landRuleArrival`, the sixth of the family of R89.
// This file holds the contract's part: the call's form (held by tsc), that a module with none is read
// guarded, answers no hold and writes nothing, that the stub holds none, and the sentence and the README
// with the plan's line. When the boss asks it and where it keeps that the answer before was true is the
// boss's; when a rule holds a body and when it lets go is the land's rule's.
// No number of the game is typed: the share and the length are settings of the plan, the counts are of
// this file.
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { hashState, makeFixture } from '../../../src/sim/contract/index';
import type { Ctx, EnemiesModule, Enemy, State } from '../../../src/sim/contract/index';
import { readLimit } from '../integration/limits';

readLimit();

const ROOT = path.resolve(__dirname, '../../..');
/** A share of the plan for a stub body's health, and a length of the plan for a place and a step. */
const SHARE = settingNumber('revive_health');
const NEAR_L = settingNumber('rider_body_radius_L');
/** Counts of this file: none, one, the askings a stand-in rule holds a body, and a bound of the asker's loop. */
const NONE = 0;
const ONE = 1;
const HELD = 3;
const MOST = HELD + HELD;
/** The key a stand-in rule writes in the giant's bag: a word of this file, no key of the game. */
const NOTE_KEY = 'heldFor';
/** The word as the contract writes it, and the plan's file of its line. */
const WORD = '  landRuleArrival?(state: State, ctx: Ctx, body: Enemy): boolean;';
const CARD = 'game-plan/boss-cards/LA8-dawnreach-terrace.md';
const PLAN = [
  'It enters as a file under the neutral broken ivory file bracket',
  'marches at Walk straight along the grid bearing with no attack',
  'is released to its loop',
];

/** A giant as the boss owns it, on a bed of stubs, a step from the rider. */
function giantOf(state: State, ctx: Ctx): Enemy {
  const e = ctx.modules.enemies.spawn(state, ctx, { body: 'none', form: 'giant', pos: { x: state.rider.pos.x + NEAR_L, y: state.rider.pos.y }, hpMult: SHARE, hp: null, slot: -ONE });
  e.owner = 'boss';
  return e;
}

/** The comment over a line of a file, as one run of words: the comment's stars, its ticks and its line ends taken out. */
function sentenceOver(file: string, line: string): string {
  const text = fs.readFileSync(path.join(ROOT, file), 'utf8');
  const at = text.indexOf(line);
  expect(at, `the line "${line}" in ${file}`).toBeGreaterThan(-ONE);
  const from = text.lastIndexOf('/**', at);
  return text.slice(from, at).replace(/^\s*\/?\*+\/?/gm, ' ').replace(/`/g, '').replace(/\s+/g, ' ').trim();
}

/** The one line of a plan file that holds the words, counted from one. */
function planLine(file: string, words: string): number {
  const rows = fs.readFileSync(path.join(ROOT, file), 'utf8').split('\n');
  const lines = rows.map((row, i) => (row.includes(words) ? i + ONE : NONE)).filter((line) => line > NONE);
  expect(lines.length, words).toBe(ONE);
  return lines[NONE]!;
}

describe('the land\'s rule at a giant\'s arrival: EnemiesModule.landRuleArrival', () => {
  it('the stub holds none, and a module that has none is read guarded: absent is no hold and nothing is written', () => {
    const { state, ctx } = makeFixture({});
    expect(ctx.modules.enemies.landRuleArrival).toBeUndefined();
    const giant = giantOf(state, ctx);
    const before = hashState(state);
    expect(ctx.modules.enemies.landRuleArrival?.(state, ctx, giant)).toBeUndefined();
    const held: boolean = ctx.modules.enemies.landRuleArrival?.(state, ctx, giant) ?? false;
    expect(held).toBe(false);
    expect(hashState(state)).toBe(before);
  });

  it('a module that fills it is reached through ctx.modules with the giant: asked while the answer before was true, the rule moves the body and keeps its note in the giant\'s bag, and the first false is the last asking (held by tsc)', () => {
    const asked: number[] = [];
    const filled: Pick<EnemiesModule, 'landRuleArrival'> = {
      // A stand-in rule: it holds the body for HELD askings, moves it a step of this file at each, and
      // keeps the count of them in the giant's bag under its own key.
      landRuleArrival(_state, _ctx, body) {
        asked.push(body.id);
        const done = typeof body.ai[NOTE_KEY] === 'number' ? (body.ai[NOTE_KEY] as number) : NONE;
        if (done >= HELD) return false;
        body.pos = { x: body.pos.x + NEAR_L, y: body.pos.y };
        body.ai[NOTE_KEY] = done + ONE;
        return true;
      },
    };
    const base = makeFixture({});
    const { state, ctx } = makeFixture({ modules: { enemies: { ...base.modules.enemies, ...filled } } });
    const giant = giantOf(state, ctx);
    const from = giant.pos.x;
    const before = hashState(state);
    // The asker of this file, as the word says the boss asks: first at the birth, then while the answer
    // before was true, and never after the first false.
    const answers: boolean[] = [];
    let last = true;
    for (let n = NONE; n < MOST && last; n++) {
      const answer: boolean | undefined = ctx.modules.enemies.landRuleArrival?.(state, ctx, giant);
      last = answer ?? false;
      answers.push(last);
    }
    expect(answers.length).toBe(HELD + ONE);
    expect(answers.filter((answer) => answer).length).toBe(HELD);
    expect(answers[HELD]).toBe(false);
    expect(asked).toEqual(answers.map(() => giant.id));
    expect(giant.pos.x).toBeCloseTo(from + NEAR_L * HELD);
    expect(giant.ai[NOTE_KEY]).toBe(HELD);
    // The giant is a body of the state already, and a word written in its bag is a word of the state.
    expect(state.enemies).toContain(giant);
    expect(hashState(state)).not.toBe(before);
    // @ts-expect-error the answer is a boolean: a rule that answers a word is held by tsc
    const wrong: Pick<EnemiesModule, 'landRuleArrival'> = { landRuleArrival: () => 'held' };
    expect(typeof wrong.landRuleArrival).toBe('function');
  });

  it('the sentence over the word says who asks, when, what a true and the first false are, whose note the answer before is, and the plan\'s line', () => {
    const said = sentenceOver('src/sim/contract/modules.ts', WORD);
    for (const words of [
      'Asked by the boss once a tick for a giant it owns, first on the tick of its birth, the body in state.enemies already, and on each tick after while the answer before was true',
      'TRUE: the land\'s rule holds the body in its entrance on this tick',
      'the rule moved it and keeps its bracket and its own note in the giant\'s bag',
      'the boss runs nothing of its own for it and starts no card',
      'The FIRST FALSE ends it for that body for good',
      'When a rule lets a body go is the rule\'s to answer, by a false',
      'That the answer before was true is a note of the boss\'s, kept where it keeps its other notes of a giant, so that a stored ride resumed in the middle of an entrance asks on as before',
      'Optional, and the stub holds none: absent is false, and a caller that finds none goes on as ever',
      'The sixth of the family of R89',
      'the keeper\'s row O3141',
      'kp133 (2)',
      'ct151',
    ]) expect(said, words).toContain(words);
    for (const words of PLAN) {
      expect(said, words).toContain(words);
      expect(said, words).toContain(`l.${planLine(CARD, words)}`);
    }
    expect(said).toContain('boss-cards/LA8-dawnreach-terrace.md');
  });

  it('the sentence says nothing of a touch and nothing of a hit, and holds the ruling against the older word with the way to undo', () => {
    const said = sentenceOver('src/sim/contract/modules.ts', WORD);
    expect(said.length).toBeGreaterThan(NONE);
    expect(said).not.toMatch(/\btouch/i);
    expect(said).not.toMatch(/\bhit/i);
    const at = said.indexOf('RULED (');
    expect(at, 'the ruling of the sentence').toBeGreaterThan(-ONE);
    const ruled = said.slice(at);
    for (const words of ['ct151', 'landRuleCarry', `l.${planLine(CARD, PLAN[NONE]!)}`, 'To undo: drop the call; no state is kept by it']) expect(ruled, words).toContain(words);
  });

  it('the README says the word after the five of R89: who asks it, when, the answer, and that the stub holds none', () => {
    const readme = fs.readFileSync(path.join(ROOT, 'src/sim/contract/README.md'), 'utf8');
    const from = readme.indexOf('### The land\'s rule at a giant\'s arrival: `landRuleArrival`');
    expect(from, 'the section of the word in the README').toBeGreaterThan(-ONE);
    expect(from).toBeGreaterThan(readme.indexOf('### The helpers a giant calls, told to the land\'s rule: `landRuleCalled`'));
    const next = readme.indexOf('\n### ', from + ONE);
    const section = readme.slice(from, next < NONE ? undefined : next).replace(/`/g, '');
    for (const words of [
      'landRuleArrival?(state, ctx, body)',
      'once a tick for a giant it owns, first on the tick of its birth',
      'while the answer before was true',
      'The first false ends it for that body for good',
      'The stub holds none; absent is false',
      'No state is kept by the call',
      'src/data/MANIFEST.json does not move',
      'To undo: drop the call',
    ]) expect(section, words).toContain(words);
  });
});
