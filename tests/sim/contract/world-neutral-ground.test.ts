// A WARNING WHOSE LOOK IS THE KIND OF A FIGHT'S NEUTRAL GROUND (the scene builder's sentence of Dec 8, 2026,
// 11:27 AM MT with his hand-in 221b211e, the mapper's row O1835; the lead's YES of 11:31 AM MT to both of
// my readings). The sentence stands word for word as a paragraph of its own at the end of the comment of
// the moments in src/contracts/world.ts (the one over `speed`, `since` and `sinceBefore`): `since` on a
// warning is the new case. "listed one a ground" is one for each ground, the house's way of saying it
// (src/sim/contract/types.ts, FightGround, "one a look").
// TWO OLD CLAUSES MENDED with it, in my wording, so that the contract does not say two things: the moments
// were absent "on every other kind but the rider", and `state`, `stateSince`, `until` and `card` absent on
// every other kind but shape, status and the rider; each now names the warning of a neutral ground too.
// Held here: the sentence clause by clause where it stands; the two mended clauses; that the words of
// geometry it names are the kinds of the rules' Shape, the fields it names fields of WorldItem and of
// FightGround, the kind and the bit the contract's own (held by tsc). No field is new and no type moves.
// What the scene lists (it reads groundsOf(fight) and writes nothing) is held by the scene's own tests on
// its own head; the scene builder says himself that the place under every danger mark is stated, not held.
// No number of the game is typed.
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import type { WorldFlags, WorldItem, WorldKind } from '../../../src/contracts/world';
import type { FightGround, Shape } from '../../../src/sim/contract/types';
import { readLimit } from '../integration/limits';

readLimit();

const ROOT = path.resolve(__dirname, '../../..');
/** indexOf's word for a thing not found. */
const NOT_FOUND = -1;

/** The comment over a field of the contract as it is written, its backticks kept. */
function commentOver(field: string): string {
  const text = fs.readFileSync(path.join(ROOT, 'src/contracts/world.ts'), 'utf8');
  const at = text.indexOf(`  readonly ${field}`);
  expect(at, `the field ${field} in src/contracts/world.ts`).toBeGreaterThan(NOT_FOUND);
  const from = text.lastIndexOf('/**', at);
  return text.slice(from, at).replace(/^\s*\/?\*+\/?/gm, ' ').replace(/\s+/g, ' ').trim();
}

/** The same as one run of plain words: the backticks taken out. */
function plain(words: string): string {
  return words.replace(/`/g, '');
}

const OPENING = "On a warning whose `look` is the kind of a fight's neutral ground";

/** The paragraph of a neutral ground in the comment of the moments, its backticks kept: from its opening words to the comment's end. */
function ofTheGround(): string {
  const words = commentOver('speed?:');
  const at = words.indexOf(OPENING);
  expect(at, 'the paragraph of a neutral ground in the comment of the moments').toBeGreaterThan(NOT_FOUND);
  return words.slice(at);
}

/** The words of geometry of the rules' Shape, every kind of it (tsc asks each). */
const SHAPE_KINDS: Readonly<Record<Shape['kind'], true>> = { circle: true, capsule: true, ring: true, sector: true };
/** The fields of an item the sentence names (tsc asks that each is one). */
const ITEM_FIELDS: readonly (keyof WorldItem)[] = ['look', 'id', 'shape', 'x', 'y', 'size', 'x2', 'y2', 'size2', 'angle', 'arc', 'since', 'until', 'state', 'stateSince', 'value', 'flags', 'form', 't'];
/** The ground's own ticks and words the sentence hands on by the same names (tsc asks that each is a field of a ground). */
const GROUND_SAME: readonly (keyof FightGround & keyof WorldItem)[] = ['since', 'until', 'state', 'stateSince'];

describe('WorldItem, a warning whose look is the kind of a fight\'s neutral ground', () => {
  it('the contract says what the item is: a warning whose look is the ground\'s kind, by the rules\' own field and the mapper\'s row', () => {
    expect(plain(ofTheGround())).toContain("On a warning whose look is the kind of a fight's neutral ground (src/sim/contract/types.ts, FightGround.kind, 'seam' the first; the mapper's row O1835),");
  });

  it('the contract says how it is listed: one a ground, in the fight\'s order, under every danger mark, only where a painter is named for the look', () => {
    expect(plain(ofTheGround())).toContain("listed one a ground in the fight's order under every danger mark and only where a painter is named for that look by a line of its own:");
  });

  it('the contract says id is the ground\'s and shape the word of its geometry, with the fields of each geometry', () => {
    expect(plain(ofTheGround())).toContain("id is the ground's, shape the word of its geometry with the fields as on the kind shape (circle x, y, size; capsule x, y and x2, y2 its two ends in the rules' order, size its radius, nought a line; ring size the outer radius and size2 the inner; sector as the ring with angle its way and arc its half angle),");
  });

  it('the contract says the ticks and the words of state are the ground\'s own, absent where the ground says none', () => {
    expect(plain(ofTheGround())).toContain("since, until, state and stateSince the ground's own in ticks of the rules (absent where the ground says none),");
  });

  it('the contract says value is the ground\'s side, and none where none is told', () => {
    expect(plain(ofTheGround())).toContain("value its side (1 or -1 by the ends' order, 0 where none is told),");
  });

  it('the contract says of flags Reduce motion\'s bit alone, and no form and no t, and the paragraph ends the comment', () => {
    const words = plain(ofTheGround());
    expect(words).toContain("of flags Reduce motion's bit alone, and no form and no t.");
    expect(words.endsWith('and no form and no t.')).toBe(true);
  });

  it('the words of geometry the sentence names are the kinds of the rules\' Shape, every one and no other', () => {
    const words = plain(ofTheGround());
    const from = words.indexOf('as on the kind shape (');
    const to = words.indexOf('its half angle)');
    expect(from, 'the list of geometries opens').toBeGreaterThan(NOT_FOUND);
    expect(to, 'the list of geometries closes').toBeGreaterThan(from);
    const named = words.slice(words.indexOf('(', from) + '('.length, to).split('; ').map((part) => part.split(' ')[0]!);
    expect([...named].sort()).toEqual(Object.keys(SHAPE_KINDS).sort());
  });

  it('every field the sentence names is a field of an item and stands in the sentence as a name of the contract; the four it hands on are a ground\'s own', () => {
    const words = ofTheGround();
    for (const field of ITEM_FIELDS) expect(words, `the field ${field}`).toContain(`\`${field}\``);
    for (const field of GROUND_SAME) expect(ITEM_FIELDS, `the ground's ${field}`).toContain(field);
    const side: keyof FightGround = 'side';
    expect(plain(words)).toContain(`value its ${side}`);
  });

  it('the kind and the bit the sentence names are the contract\'s own and fit an item (held by tsc)', () => {
    const kind: WorldKind = 'warning';
    const bit: keyof WorldFlags = 'reduceMotion';
    const kindOf = (value: WorldKind): WorldItem['kind'] => value;
    const flagsOf = (value: NonNullable<WorldFlags[typeof bit]>): WorldItem['flags'] => value;
    expect(kindOf(kind)).toBe('warning');
    expect(typeof flagsOf).toBe('function');
    expect(bit).toBe('reduceMotion');
  });
});

describe('WorldItem, the two old clauses that said a warning carries none of it', () => {
  it('the comment of the moments: each is absent on every other kind but the rider and, for since alone, the warning of a neutral ground', () => {
    const words = plain(commentOver('speed?:'));
    expect(words).toContain("Each is absent where the scene does not know it, and on every other kind but the rider (below) and, for since alone, the warning of a fight's neutral ground (the last paragraph here).");
    expect(words).not.toContain('and on every other kind but the rider (below).');
  });

  it('the comment over state: state, stateSince and until stand on the warning of a neutral ground too, and never a card', () => {
    const words = plain(commentOver('state?:'));
    expect(words).toContain("status (R104, the last paragraph here), the warning of a fight's neutral ground (the ground's own state, stateSince and until and never a card; the last paragraph at since), and the rider (kit/REQUESTS.md R75):");
    expect(words).not.toContain('status (R104, the last paragraph here), and the rider');
  });
});
