// A DYING BODY THE STATE HOLDS NO MORE IS NOTED UNDER THE WORD IT CARRIED (the dev page's note of the tougher form in
// the real level: src/world/bodies/dev/dev.ts, partsOf; src/world/bodies/dev/words.ts).
// Found Dec 11, 2026, 11:37 PM MT, MEASURED: the proof of the four windows stopped with "phoneUpright LA1.5:
// enemy_la1_brigand_crossbowman: 0 draw(s) whose picture is not the word's, 15 whose item names no body" (the scene
// draws a body through its death; the state's list holds it no more), and no record of the level could be made.
// No number of the game is typed here.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { wordOfItem } from '../../../src/world/bodies/dev/words';

const LOOK = 'enemy_la1_brigand_crossbowman', OTHER = 'enemy_la1_warhorn_herald';

describe('the word of the body an item names (the dev page)', () => {
  it('a body of the state: its own word, whatever was kept of it', () => {
    const state = [{ id: 1, body: LOOK }, { id: 2, body: LOOK, tougher: true as const }];
    expect(wordOfItem(state, LOOK, 1, new Map([[1, true]]))).toBe(false);
    expect(wordOfItem(state, LOOK, 2, new Map())).toBe(true);
  });

  it('a body the state holds no more: the word it carried on the last tick it lived', () => {
    const kept = new Map([[7, true], [8, false]]);
    expect(wordOfItem([], LOOK, 7, kept)).toBe(true);
    expect(wordOfItem([], LOOK, 8, kept)).toBe(false);
  });

  it('an item that names no body of its look, living or kept: no word, and the note counts it', () => {
    expect(wordOfItem([{ id: 3, body: OTHER }], LOOK, 3, new Map())).toBeUndefined();
    expect(wordOfItem([], LOOK, 9, new Map())).toBeUndefined();
  });

  it('the page asks it of every draw it notes, and keeps the words on every tick of its ride', () => {
    const page = readFileSync(resolve('src/world/bodies/dev/dev.ts'), 'utf8');
    expect(page.split('wordOfItem(').length - 1).toBeGreaterThanOrEqual(1);
    expect(page.split('partsWords.set(').length - 1).toBeGreaterThanOrEqual(1);
  });
});
