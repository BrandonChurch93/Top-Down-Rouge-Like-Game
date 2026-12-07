// THE WORD OF EACH BODY (the lead's order of Dec 7, 2026, 9:35 AM MT; the enemies builder's reading of
// 9:26 AM MT, work/reports/enemies_builder.md at 40875ae1): SpawnRequest.tougher (modules.ts) and
// Enemy.tougher (types.ts). The plan wants the tougher forms from level 6 on to arrive by the clock, one
// learned role at a time beside plain ones (game-plan/ENEMIES-behaviours.md l.717 to l.719), and a body to
// keep the form it came in (l.643, l.645); the game read the number of the level, one word for every body.
// The form alone is held here: the two words, that absent is plain, that plain has one spelling, and that
// the word is a part of the state. Who is tougher and when is the director's and the enemies' own, held by
// their tests. No number of the game is typed.
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { hashState, makeFixture } from '../../../src/sim/contract/index';
import type { Enemy, Fixture, SpawnRequest } from '../../../src/sim/contract/index';
import { readLimit } from '../integration/limits';

readLimit();

/** A full body's health share, and the word of no slot: the contract's own readings, no number of the game. */
const FULL = Number(true);
const NO_SLOT = -Number(true);

function ask(f: Fixture, more: Partial<SpawnRequest> = {}): SpawnRequest {
  return { body: 'none', form: 'regular', pos: f.state.rider.pos, hpMult: FULL, hp: null, slot: NO_SLOT, ...more };
}

function body(f: Fixture, more: Partial<SpawnRequest> = {}): Enemy {
  return f.modules.enemies.spawn(f.state, f.ctx, ask(f, more));
}

/** The text of one interface of a file of the contract, from its opening line to its closing brace. */
function blockOf(file: string, name: string): string {
  const text = fs.readFileSync(path.resolve(__dirname, '../../../src/sim/contract', file), 'utf8');
  const from = text.indexOf(`export interface ${name} {`);
  expect(from, `${file}: the interface ${name}`).toBeGreaterThanOrEqual([].length);
  const to = text.indexOf('\n}\n', from);
  expect(to, `${file}: the end of ${name}`).toBeGreaterThan(from);
  return text.slice(from, to);
}

describe('the word of each body: SpawnRequest.tougher and Enemy.tougher', () => {
  it('each stands in its own interface as an optional `true`, once, and no flag of two values', () => {
    for (const [file, name] of [['modules.ts', 'SpawnRequest'], ['types.ts', 'Enemy']] as const) {
      const block = blockOf(file, name);
      expect(block.split('\n  tougher?: true;').length, `${name}.tougher`).toBe(['before', 'after'].length);
      expect(block, name).not.toMatch(/\n {2}tougher\??: boolean/);
    }
  });

  it('absent on an asking and on a body made before the word: both read as plain', () => {
    const f = makeFixture();
    const plain = ask(f);
    const e = body(f);
    expect('tougher' in plain).toBe(false);
    expect('tougher' in e).toBe(false);
    const asked: true | undefined = plain.tougher;
    const read: true | undefined = e.tougher;
    expect([asked, read]).toEqual([undefined, undefined]);
    expect([plain.tougher === true, e.tougher === true]).toEqual([false, false]);
  });

  it('the contract\'s stub copies nothing: asked tougher, its body says nothing, and the state is as with a plain asking', () => {
    const plain = makeFixture();
    body(plain);
    const tough = makeFixture();
    const e = body(tough, { tougher: true });
    expect('tougher' in e).toBe(false);
    expect(hashState(tough.state)).toBe(hashState(plain.state));
  });

  it('written, it is a part of the state: the hash moves with it and comes back when it is taken off', () => {
    const f = makeFixture();
    const e = body(f);
    const bare = hashState(f.state);
    e.tougher = true;
    const marked = hashState(f.state);
    expect(marked).not.toBe(bare);
    delete e.tougher;
    expect(hashState(f.state)).toBe(bare);
  });

  it('goes through a save whole: the same word, the same hash', () => {
    const f = makeFixture();
    const e = body(f);
    e.tougher = true;
    const before = hashState(f.state);
    const back = JSON.parse(JSON.stringify(e)) as Enemy;
    expect(back.tougher).toBe(true);
    f.state.enemies[f.state.enemies.indexOf(e)] = back;
    expect(hashState(f.state)).toBe(before);
  });

  it('plain has one spelling: `false` is no value of either word (held by tsc)', () => {
    const f = makeFixture();
    const e = body(f);
    // @ts-expect-error plain is the word's absence: a `false` would be a second spelling, and a second hash
    e.tougher = false;
    delete e.tougher;
    // @ts-expect-error the same on the asking
    const wrong: SpawnRequest = ask(f, { tougher: false });
    expect('tougher' in e).toBe(false);
    expect(wrong.tougher).toBe(false);
  });
});
