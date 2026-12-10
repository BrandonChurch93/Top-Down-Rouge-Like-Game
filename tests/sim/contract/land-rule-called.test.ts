// THE HELPERS A GIANT CALLS, TOLD TO THE LAND'S RULE AT THEIR BIRTH (the boss' builder's ask of Dec 9, 2026,
// 5:55 PM MT, by the lead's bb15 of 4:26 PM MT as he quotes it, "the word at the birth of a giants called
// helpers"; the keeper's row O2391; game-plan/boss-cards/LA8-dawnreach-terrace.md l.219, the Giant Marble
// Acolyte's Warcry Rally: "Called Acolytes: they carry the land rule as their regular does", and l.220, "as
// do the files of the Acolytes it calls").
// A giant is the boss's body, the land's rules live with the enemies, and the boss imports nothing of
// src/sim/enemies (R89, tests/sim/contract/land-rule-seam.test.ts). So the word goes by the contract: one
// optional call more of the enemies' module, `landRuleCalled`, of the family of the four of R89.
// This file holds the contract's part: the call's form (held by tsc), that a module with none is read
// guarded and writes nothing, that the stub holds none, and the sentence and the README with the plan's two
// lines. When a giant tells it is the boss's (tests/sim/boss/giant-call-seam.test.ts on his head); what a
// rule makes of the helpers is the enemies' side's.
// No number of the game is typed: the shares and the length are settings of the plan, the counts are of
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
/** A share of the plan for a stub body's health, and a length of the plan for places. */
const SHARE = settingNumber('revive_health');
const NEAR_L = settingNumber('rider_body_radius_L');
/** Counts of this file: none, one, and the helpers of the call told here. */
const NONE = 0;
const ONE = 1;
const HELPERS = 3;
/** The key a stand-in rule writes in a helper's bag: a word of this file, no key of the game. */
const TOLD_KEY = 'toldBy';

/** A body of a form as the boss owns it, on a bed of stubs, a step further from the rider for each `n`. */
function bodyOf(state: State, ctx: Ctx, form: 'giant' | 'helper', n: number): Enemy {
  const e = ctx.modules.enemies.spawn(state, ctx, { body: 'none', form, pos: { x: state.rider.pos.x + NEAR_L * (n + ONE), y: state.rider.pos.y }, hpMult: SHARE, hp: null, slot: -ONE });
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

describe('the helpers a giant calls, told to the land\'s rule: EnemiesModule.landRuleCalled', () => {
  it('the stub holds none, and a module that has none is read guarded: the call answers undefined and nothing is written', () => {
    const { state, ctx } = makeFixture({});
    expect(ctx.modules.enemies.landRuleCalled).toBeUndefined();
    const giant = bodyOf(state, ctx, 'giant', NONE);
    const born: Enemy[] = [];
    for (let n = ONE; n <= HELPERS; n++) born.push(bodyOf(state, ctx, 'helper', n));
    const before = hashState(state);
    expect(ctx.modules.enemies.landRuleCalled?.(state, ctx, giant, born)).toBeUndefined();
    expect(hashState(state)).toBe(before);
  });

  it('a module that fills it is reached through ctx.modules with the giant and the helpers in the order born, and what it writes in a helper\'s bag stands (held by tsc)', () => {
    const told: string[] = [];
    const filled: Pick<EnemiesModule, 'landRuleCalled'> = {
      // A stand-in rule: it writes the giant's id in the bag of each helper born of the call.
      landRuleCalled(_state, _ctx, body, born) {
        told.push(`${body.id}: ${born.map((e) => e.id).join(' ')}`);
        for (const e of born) e.ai[TOLD_KEY] = body.id;
      },
    };
    const base = makeFixture({});
    const { state, ctx } = makeFixture({ modules: { enemies: { ...base.modules.enemies, ...filled } } });
    const giant = bodyOf(state, ctx, 'giant', NONE);
    const born: Enemy[] = [];
    for (let n = ONE; n <= HELPERS; n++) born.push(bodyOf(state, ctx, 'helper', n));
    const before = hashState(state);
    const answer: void | undefined = ctx.modules.enemies.landRuleCalled?.(state, ctx, giant, born);
    expect(answer).toBeUndefined();
    expect(told).toEqual([`${giant.id}: ${born.map((e) => e.id).join(' ')}`]);
    for (const e of born) expect(e.ai[TOLD_KEY], `helper ${e.id}`).toBe(giant.id);
    expect(giant.ai[TOLD_KEY]).toBeUndefined();
    // The helpers are bodies of the state already, and a word written in a bag is a word of the state.
    for (const e of born) expect(state.enemies).toContain(e);
    expect(hashState(state)).not.toBe(before);
    // The list is handed to be read: a rule that would add to it or take from it is held by tsc.
    const handed: Parameters<NonNullable<EnemiesModule['landRuleCalled']>>[3] = born;
    // @ts-expect-error the helpers of a call are a list to read, not to write
    const push: unknown = handed.push;
    expect(typeof push).toBe('function');
  });

  it('the sentence over the call says who is told, when, of whom, that a call that bears none tells nothing, and the plan\'s two lines', () => {
    const said = sentenceOver('src/sim/contract/modules.ts', '  landRuleCalled?(state: State, ctx: Ctx, body: Enemy, born: readonly Enemy[]): void;');
    for (const words of [
      'once a call, on the tick the helpers are born and after the last of them is born',
      'body is the giant, born the helpers of that call in the order born, each in state.enemies already',
      'A call that bears none tells nothing',
      'the boss writes no word of a rule',
      'Optional, and the stub holds none: a caller that finds none goes on as ever',
      'R89',
    ]) expect(said, words).toContain(words);
    const file = 'game-plan/boss-cards/LA8-dawnreach-terrace.md';
    for (const words of ['Called Acolytes: they carry the land rule as their regular does', 'as do the files of the Acolytes it calls']) {
      expect(said, words).toContain(words);
      expect(said, words).toContain(`l.${planLine(file, words)}`);
    }
    expect(said).toContain('boss-cards/LA8-dawnreach-terrace.md');
  });

  it('the sentence holds its one pick with the plan\'s line and the way to undo it', () => {
    const said = sentenceOver('src/sim/contract/modules.ts', '  landRuleCalled?(state: State, ctx: Ctx, body: Enemy, born: readonly Enemy[]): void;');
    const at = said.indexOf('PICK (');
    expect(at, 'the pick of the sentence').toBeGreaterThan(-ONE);
    const pick = said.slice(at);
    const line = planLine('game-plan/boss-cards/LA8-dawnreach-terrace.md', 'Called Acolytes: they carry the land rule as their regular does');
    for (const words of [`LA8-dawnreach-terrace.md l.${line}`, 'no moment', 'To undo:']) expect(pick, words).toContain(words);
  });

  it('the README says the call beside the four of R89: who says it, when, and that the stub holds none', () => {
    const readme = fs.readFileSync(path.join(ROOT, 'src/sim/contract/README.md'), 'utf8');
    const from = readme.indexOf('### The helpers a giant calls, told to the land\'s rule: `landRuleCalled`');
    expect(from, 'the section of the call in the README').toBeGreaterThan(-ONE);
    const next = readme.indexOf('\n### ', from + ONE);
    const section = readme.slice(from, next < NONE ? undefined : next).replace(/`/g, '');
    for (const words of [
      'landRuleCalled?(state, ctx, body, born)',
      'once a call, on the tick the helpers are born and after the last of them is born',
      'A call that bears none tells nothing',
      'The stub holds none',
      'src/data/MANIFEST.json does not move',
    ]) expect(section, words).toContain(words);
  });
});
