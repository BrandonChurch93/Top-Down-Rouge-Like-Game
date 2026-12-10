// THE BEAT A MARK STRIKES ON (row O2229 of work/OWED.md, the lead's thing 173 of Dec 9, 2026, 3:31 AM MT:
// "the scene hands a slabs beat (READ by him: archon.ts l.287 writes own.part; the scene lists no such
// field)"; his yes in his ct38 of 7:35 PM MT, "with its word on Hazard in your own types.ts", and the lend
// of src/contracts/world.ts for the item's word). The plan, game-plan/ENEMIES-lords.md: "Opposite corners
// pair by beat"; "one bar for the first opposite pair, two slotted bars for the second"; and of another
// lord's card, "one notch on the first and two on the second": the sign of a beat counts it.
// Held here, one clause a test: the rules' word `Hazard.strikeBeat` (its form by tsc, its guard
// strikeBeatStrays, that it is state and hashed where given, its sentence with the plan's three lines);
// the picture's word `WorldItem.strikeBeat` (its form, its place right behind `board`, its sentence); that
// the bed asks the guard of every ride; the README.
// NOT HELD HERE: that a card writes the word (the Dawn Archon's file writes own.part, a key of its own
// bag, and no word of the contract: its owner's); that the scene hands it on; the painted sign.
// THE NAME, my reading: `strikeBeat`, not `beat`: a beat of the contract's events is a word of an attack's
// course (`attackBeat`: tell, strike), another thing. No number of the game is typed: the sizes and the
// time are settings of the plan, the counts are this file's own.
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import type { WorldItem } from '../../../src/contracts/world';
import { settingNumber } from '../../../src/data/index';
import { addHazard, hashState, makeFixture, shapeBox, strikeBeatStrays } from '../../../src/sim/contract/index';
import type { Fixture, Hazard } from '../../../src/sim/contract/index';
import { readLimit } from '../integration/limits';

readLimit();

const BODY = settingNumber('rider_body_radius_L');
const GAP = settingNumber('prop_min_gap_L');
const A_WHILE_S = settingNumber('victory_settle_s');
const ROOT = path.resolve(__dirname, '../../..');
const TYPES = 'src/sim/contract/types.ts';
const WORLD = 'src/contracts/world.ts';
const PLAN = 'game-plan/ENEMIES-lords.md';
/** Counts of the test, no number of the game: no beat, the first beat, the second. */
const NONE = 0;
const FIRST = 1;
const SECOND = FIRST + FIRST;
/** A share of a beat, for a number that is no whole one. */
const HALF = FIRST / SECOND;

/** The lines of the fields, as the files write them. */
const RULES_LINE = '  strikeBeat?: number;';
const ITEM_LINE = '  readonly strikeBeat?: number | undefined;';
const BEFORE_LINE = '  readonly board?: readonly { readonly x: number; readonly y: number; readonly hx: number; readonly hy: number; readonly w: number }[] | undefined;';
/** A line of a comment of the interface's fields: its opening, a line of its words, its close. */
const COMMENT = /^ {2}\/\*\*$|^ {3}\*( .*)?$|^ {3}\*\/$/;

/** The comment over a line of a file, as one run of words: the comment's stars, its ticks and its line ends taken out. */
function sentenceOver(file: string, line: string): string {
  const text = fs.readFileSync(path.join(ROOT, file), 'utf8');
  const at = text.indexOf(`\n${line}\n`);
  expect(at, `the line "${line}" in ${file}`).toBeGreaterThan(-FIRST);
  return text.slice(text.lastIndexOf('/**', at), at).replace(/^\s*\/?\*+\/?/gm, ' ').replace(/`/g, '').replace(/\s+/g, ' ').trim();
}

/** The one line of the plan that holds the words, counted from one. */
function planLine(words: string): number {
  const plan = fs.readFileSync(path.join(ROOT, PLAN), 'utf8').split('\n');
  const rows = plan.map((row, i) => (row.includes(words) ? i + FIRST : NONE)).filter((row) => row > NONE);
  expect(rows.length, words).toBe(FIRST);
  return rows[NONE]!;
}

/** A mark in its tell, as a card lays it: a box beside the rider. */
function mark(f: Fixture): Hazard {
  const at = f.state.rider.pos;
  const now = f.state.clock.tick;
  return addHazard(f.state, {
    ownerId: -FIRST, owner: 'boss', attack: 'a card of this file', class: 'Heavy', phase: 'tell',
    shape: shapeBox(at.x + GAP, at.y, at.x + GAP + BODY, at.y, BODY), liveAt: now + f.ctx.ticks(A_WHILE_S), endAt: now + f.ctx.ticks(A_WHILE_S) + f.ctx.ticks(A_WHILE_S),
    once: true, own: {},
  });
}

/** A mark on a picture that says no beat. */
const plain: WorldItem = {
  kind: 'warning', id: NONE, x: NONE, y: NONE, x2: NONE, y2: NONE, size: NONE, size2: NONE, angle: NONE, arc: NONE, facing: FIRST,
  look: '', form: 'tell', t: NONE, value: NONE, flags: NONE,
};

describe('Hazard.strikeBeat: which beat of its card\'s strike a mark strikes on', () => {
  it('the key is a may, and a number (held by tsc): a mark that says none carries no key and does not stray', () => {
    const f = makeFixture({});
    const h = mark(f);
    expect('strikeBeat' in h).toBe(false);
    expect(strikeBeatStrays(h)).toBe(false);
    const optional: undefined extends Hazard['strikeBeat'] ? true : false = true;
    const count: NonNullable<Hazard['strikeBeat']> extends number ? true : false = true;
    expect([optional, count]).toEqual([true, true]);
  });

  it('the guard: the first beat and the second are none; nought, a number under it, a share and what is no number stray', () => {
    const f = makeFixture({});
    const h = mark(f);
    for (const good of [FIRST, SECOND, SECOND + SECOND]) {
      h.strikeBeat = good;
      expect(strikeBeatStrays(h), String(good)).toBe(false);
    }
    for (const bad of [NONE, -FIRST, HALF, FIRST + HALF, Number.NaN, Number.POSITIVE_INFINITY, null, 'first', true] as const) {
      (h as { strikeBeat?: unknown }).strikeBeat = bad;
      expect(strikeBeatStrays(h), String(bad)).toBe(true);
    }
    delete h.strikeBeat;
    expect(strikeBeatStrays(h)).toBe(false);
  });

  it('the key is state: the hash moves with it and with its number, and a mark without it hashes as before the key', () => {
    const bare = makeFixture({});
    mark(bare);
    const said = makeFixture({});
    const h = mark(said);
    const before = hashState(said.state);
    expect(before).toBe(hashState(bare.state));
    h.strikeBeat = FIRST;
    const first = hashState(said.state);
    expect(first).not.toBe(before);
    h.strikeBeat = SECOND;
    expect(hashState(said.state)).not.toBe(first);
    delete h.strikeBeat;
    expect(hashState(said.state)).toBe(before);
  });

  it('the sentence says what it counts, who writes it and when, that no rule reads it, its guard, its pick, and the plan\'s three lines', () => {
    const said = sentenceOver(TYPES, RULES_LINE);
    for (const words of [
      'On a mark of a card whose marks strike on more than one beat',
      'which beat of the card\'s strike this mark strikes on, counted from one',
      '1 on the marks that go live first, 2 on those that go live second',
      'a whole number, one or more',
      'Written by its maker ONCE, on the tick it lays the mark, and never moved',
      'no reader of the rules reads it',
      'a mark goes live when its maker moves its phase, as before the key',
      'Absent: a card of one beat, and a maker that says none',
      'Hashed where given (rule 5 of hash.ts: an absent key is not hashed)',
      'The guard is strikeBeatStrays of state.ts; the bed asks it of every ride',
      'To undo:',
    ]) expect(said, words).toContain(words);
    expect(said).toMatch(/PICK \(/);
    for (const words of ['Opposite corners pair by beat', 'one bar for the first opposite pair, two slotted bars for the second', 'one notch on the first and two on the second']) {
      expect(said, words).toContain(words);
      expect(said, words).toContain(`l.${planLine(words)}`);
    }
    expect(said).toContain('ENEMIES-lords.md');
  });

  it('a mark that strikes on more than one beat says none: the picture lays its signs by the mark\'s card (the lead\'s ruling ct43 on B5)', () => {
    // The plan's one card of such a mark: B5 The Toll Returns, one ring that strikes outward and then inward,
    // "both visible from lock" (its Tell). The lords' builder lays ONE mark for the ring and writes no beat.
    const said = sentenceOver(TYPES, RULES_LINE);
    const tell = 'both visible from lock';
    const heading = 'B5. The Toll Returns';
    expect(planLine(heading)).toBeLessThan(planLine(tell));
    const bounds = [
      'Absent: a card of one beat, and a maker that says none; a reader then lays no sign of a beat',
      'A mark that strikes on more than one beat says none',
      `the lead's ruling of Dec 9, 2026, 11:53 PM MT; l.${planLine(tell)}, ${heading.replace('.', '')}, "${tell}"`,
      'the picture lays its signs by the mark\'s card (Hazard.card), not by this key',
      'To undo: the clause',
      'Hashed where given',
    ];
    for (const bound of bounds) expect(said, bound).toContain(bound);
    const places = bounds.map((bound) => said.indexOf(bound));
    expect(places).toEqual([...places].sort((p, q) => p - q));
    // Such a mark, with its card said and no beat, does not stray; with a beat it is held as every mark is.
    const h = mark(makeFixture({}));
    h.card = heading.slice(NONE, heading.indexOf('.'));
    expect(heading.startsWith(`${h.card}. `)).toBe(true);
    expect('strikeBeat' in h).toBe(false);
    expect(strikeBeatStrays(h)).toBe(false);
  });

  it('the key stands once in the Hazard, right behind figures and before seen', () => {
    const lines = fs.readFileSync(path.join(ROOT, TYPES), 'utf8').split('\n');
    expect(lines.filter((l) => l === RULES_LINE)).toEqual([RULES_LINE]);
    const at = lines.indexOf(RULES_LINE);
    const figures = lines.indexOf('  figures?: HazardFigure[];');
    const seen = lines.indexOf('  seen?: HazardSeen;');
    expect(figures).toBeGreaterThan(-FIRST);
    expect(at).toBeGreaterThan(figures);
    expect(seen).toBeGreaterThan(at);
    expect(lines.slice(figures + FIRST, at).filter((l) => !COMMENT.test(l))).toEqual([]);
  });
});

describe('WorldItem.strikeBeat: the beat of a mark, handed on to the picture', () => {
  it('it is optional and of the rules\' own type, and a reader never writes it (held by tsc)', () => {
    expect('strikeBeat' in plain).toBe(false);
    const optional: undefined extends WorldItem['strikeBeat'] ? true : false = true;
    const asRules: NonNullable<Hazard['strikeBeat']> extends NonNullable<WorldItem['strikeBeat']> ? (NonNullable<WorldItem['strikeBeat']> extends NonNullable<Hazard['strikeBeat']> ? true : false) : false = true;
    expect([optional, asRules]).toEqual([true, true]);
    const item: WorldItem = { ...plain, strikeBeat: SECOND };
    // @ts-expect-error the number is the rules', handed on by the scene: a reader reads it and never writes it
    item.strikeBeat = SECOND;
    expect(item.strikeBeat).toBe(SECOND);
  });

  it('its line stands once, right behind the line of board: nothing between the two but its own sentence', () => {
    const lines = fs.readFileSync(path.join(ROOT, WORLD), 'utf8').split('\n');
    const at = lines.indexOf(ITEM_LINE);
    const before = lines.indexOf(BEFORE_LINE);
    expect(lines.filter((l) => l === ITEM_LINE)).toEqual([ITEM_LINE]);
    expect(before).toBeGreaterThan(-FIRST);
    expect(at).toBeGreaterThan(before + FIRST);
    const between = lines.slice(before + FIRST, at);
    expect(between.filter((l) => !COMMENT.test(l))).toEqual([]);
    expect(between.filter((l) => l === '  /**')).toEqual([between[NONE]]);
    expect(between.filter((l) => l === '   */')).toEqual([between.at(-FIRST)]);
  });

  it('the sentence says on which items it stands, whose number it is, what a painter lays with it and what an item without it means', () => {
    const said = sentenceOver(WORLD, ITEM_LINE);
    const bounds = [
      'kinds hazard and warning',
      'the beat of its card\'s strike the mark strikes on, as the rules say it (src/sim/contract/types.ts, Hazard.strikeBeat)',
      'a whole number, one or more, 1 on the marks that go live first',
      'The hazard\'s own number, unchanged, on every picture that lists the mark, from its tell to its end, and on the line of the mark',
      'With it a painter lays the sign of the beat',
      'one bar for the first opposite pair, two slotted bars for the second',
      'Written by the scene; a reader reads it and never writes it',
      'No rule reads it',
      'Absent: a hazard that says none, an item of a scene that does not hand the number on yet, and every other item; a painter then lays no sign of a beat',
    ];
    for (const bound of bounds) expect(said, bound).toContain(bound);
    const places = bounds.map((bound) => said.indexOf(bound));
    expect(places).toEqual([...places].sort((p, q) => p - q));
    expect(said).toContain(`ENEMIES-lords.md l.${planLine('one bar for the first opposite pair, two slotted bars for the second')}`);
  });
});

describe('the beat of a mark: the bed and the README', () => {
  it('the bed asks the guard of every hazard of every ride', () => {
    const bed = fs.readFileSync(path.join(ROOT, 'tests/sim/integration/bed.ts'), 'utf8');
    expect(bed).toContain('for (const hazard of state.hazards) if (strikeBeatStrays(hazard)) faults.push(');
  });

  it('the README says the two words, the guard and what moves', () => {
    const readme = fs.readFileSync(path.join(ROOT, 'src/sim/contract/README.md'), 'utf8');
    const from = readme.indexOf('### The beat a mark strikes on: `Hazard.strikeBeat` and `WorldItem.strikeBeat`');
    expect(from, 'the section of the words in the README').toBeGreaterThan(-FIRST);
    const next = readme.indexOf('\n### ', from + FIRST);
    const section = readme.slice(from, next < NONE ? undefined : next).replace(/`/g, '');
    for (const words of ['strikeBeat?: number', 'strikeBeatStrays', 'no reader of the rules reads it', 'own.part', 'WHAT MOVES', 'src/data/MANIFEST.json does not move']) expect(section, words).toContain(words);
  });
});
