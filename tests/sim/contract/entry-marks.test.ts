// BossFight.entryMarks (the lead's yes of Dec 5, 2026, 11:11 AM MT, on the scene's line of 8:30 AM MT: it
// reads own.warlord.marks and own.skylord.marks and a giant's own bag, "a need of a contract word"; the
// name told to the boss's builders at 11:13 AM MT): the entry marks of a call on the ring's wall, with the
// ticks of the call as a hazard has them (from, liveAt, endAt), written by the boss module while the call
// is told and shown and taken off after it. Absent: no call is told. The form alone is held here; the
// writing is the boss's builders'. No number of the game is typed.
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { entryMarksOf, entryMarksStray, hashState, makeFixture } from '../../../src/sim/contract/index';
import type { BossFight, EntryMarks, Fixture } from '../../../src/sim/contract/index';
import { readLimit } from '../integration/limits';

readLimit();

const ROOT = path.resolve(__dirname, '../../..');
const BODY = settingNumber('rider_body_radius_L');
const A_WHILE_S = settingNumber('victory_settle_s');

/** A fight as the stub boss makes one at a level's first fight. */
function fightOf(f: Fixture): BossFight {
  const fight: BossFight = {
    fight: 0, last: true, card: '', enemyId: -1, stage: 'warning', warningUntil: f.state.clock.tick, ring: null, open: false, openUntil: f.state.clock.tick, own: {},
  };
  f.state.boss = fight;
  return fight;
}

/** A call's marks: two points, the tell from this tick, the strike after it. */
function call(f: Fixture): EntryMarks {
  const at = f.state.rider.pos;
  const from = f.state.clock.tick;
  const liveAt = from + f.ctx.ticks(A_WHILE_S);
  return { marks: [{ x: at.x + BODY, y: at.y }, { x: at.x - BODY, y: at.y }], from, liveAt, endAt: liveAt + f.ctx.ticks(A_WHILE_S) };
}

describe('BossFight.entryMarks: the entry marks of a call on the ring\'s wall', () => {
  it('a fight that tells no call carries no key: the reader gives null and nothing strays', () => {
    const f = makeFixture({});
    const fight = fightOf(f);
    expect('entryMarks' in fight).toBe(false);
    expect(entryMarksOf(fight)).toBeNull();
    expect(entryMarksStray(fight)).toBe(false);
    expect(entryMarksOf(null)).toBeNull();
  });

  it('the reader gives the marks as the boss wrote them, the same array and the same ticks', () => {
    const f = makeFixture({});
    const fight = fightOf(f);
    const told = call(f);
    fight.entryMarks = told;
    expect(entryMarksOf(fight)).toBe(told);
    expect(entryMarksOf(fight)!.marks).toHaveLength(told.marks.length);
    expect(entryMarksStray(fight)).toBe(false);
  });

  it('the ticks are read as a hazard\'s: the tell\'s start, then its end, then the marks\' end; a call of no strike is no stray, another order is', () => {
    const f = makeFixture({});
    const fight = fightOf(f);
    const told = call(f);
    // A role's call: the helpers step in as the tell ends, the marks go with it.
    fight.entryMarks = { ...told, endAt: told.liveAt };
    expect(entryMarksStray(fight)).toBe(false);
    fight.entryMarks = { ...told, liveAt: told.from, endAt: told.from };
    expect(entryMarksStray(fight)).toBe(false);
    fight.entryMarks = { ...told, liveAt: told.endAt, endAt: told.liveAt };
    expect(entryMarksStray(fight)).toBe(told.liveAt !== told.endAt);
    fight.entryMarks = { ...told, from: told.liveAt + 1 };
    expect(entryMarksStray(fight)).toBe(true);
  });

  it('the key is taken off on the tick endAt: with the world\'s tick given, marks whose end that tick has reached stray; before their end they do not', () => {
    const f = makeFixture({});
    const fight = fightOf(f);
    const told = call(f);
    fight.entryMarks = told;
    // A state between two steps holds the tick last stepped (the loop moves the clock first, step 2): the
    // state of the tick endAt is the first with no key, as it is the first with no hazard of the call.
    const last = told.endAt - 1;
    expect(told.liveAt).toBeLessThanOrEqual(last);
    for (const tick of [told.from, told.liveAt, last]) expect([tick, entryMarksStray(fight, tick)]).toEqual([tick, false]);
    expect(entryMarksStray(fight, told.endAt)).toBe(true);
    expect(entryMarksStray(fight, told.endAt + 1)).toBe(true);
    // Asked with no tick, the form alone is judged, as before.
    expect(entryMarksStray(fight)).toBe(false);
    // A role's call: the key goes on the tick its helpers step in, and stands on every tick of the tell.
    fight.entryMarks = { ...told, endAt: told.liveAt };
    expect(entryMarksStray(fight, told.liveAt - 1)).toBe(false);
    expect(entryMarksStray(fight, told.liveAt)).toBe(true);
    // A fight that tells no call strays at no tick.
    delete fight.entryMarks;
    expect(entryMarksStray(fight, told.endAt)).toBe(false);
    expect(entryMarksStray(null, told.endAt)).toBe(false);
  });

  it('the sentence beside the key says on which tick it is taken off, by a hazard\'s own form, and when a call is given up', () => {
    const text = fs.readFileSync(path.join(ROOT, 'src/sim/contract/types.ts'), 'utf8');
    const at = text.indexOf('  entryMarks?: EntryMarks;');
    expect(at, 'the line of entryMarks in src/sim/contract/types.ts').toBeGreaterThan(-1);
    const said = text.slice(text.lastIndexOf('/**', at), at).replace(/^\s*\/?\*+\/?/gm, ' ').replace(/\s+/g, ' ').trim();
    for (const bound of [
      'taken off (the key deleted) in the boss module\'s own step of the tick `endAt`',
      'as a hazard is spent on its `endAt` and taken out in that tick\'s clean-up',
      'no state after that step holds the key',
      'a state holds it only while `endAt` is ahead of the world\'s tick',
      'a state between two steps holds the tick last stepped',
      'A role\'s call (`endAt` equal to `liveAt`) loses it on the tick its helpers step in',
      'A call given up before its end (a Rise again, the death, the fight\'s end) loses it at once, on that tick',
      'never empty, never null',
    ]) expect(said, bound).toContain(bound);
  });

  it('the key is state: the hash moves with it, with a mark and with a tick, and a fight without it hashes as before', () => {
    const plain = makeFixture({});
    fightOf(plain);
    const again = makeFixture({});
    fightOf(again);
    expect(hashState(again.state)).toBe(hashState(plain.state));
    const said = makeFixture({});
    const fight = fightOf(said);
    fight.entryMarks = call(said);
    const first = hashState(said.state);
    expect(first).not.toBe(hashState(plain.state));
    fight.entryMarks.marks[0] = { x: fight.entryMarks.marks[0]!.x + BODY, y: fight.entryMarks.marks[0]!.y };
    const second = hashState(said.state);
    expect(second).not.toBe(first);
    fight.entryMarks.endAt += 1;
    expect(hashState(said.state)).not.toBe(second);
  });
});

describe('EntryMarks.form: the form a land\'s card draws its entry marks in', () => {
  // The marks' painter's ask of Dec 9, 2026, 6:30 PM MT (his A5 of the keeper's row O2238, sent on by the
  // lead's mp36): game-plan/boss-cards/LA7-gloaming-glade.md l.159 and l.214 word the entry marks of the
  // Herald and of the land's giant as rings of tiny toadstools, and no word of the marks said which form a
  // call's marks are of. The word is the boss module's own, as FightGround.kind is; the contract lists none.
  /** A form as a boss module might say it: a word of this file, no word of the game. */
  const FORM = 'a_form_of_this_file';
  /** The marks with the key, as the contract is to say it: read by name so that this file runs where it is not yet. */
  type Formed = EntryMarks & { form?: string };
  /** Counts of this file, no numbers of the game. */
  const NO_LINE = 0;
  const ONE_LINE = 1;

  /** The comment over a line of a file, as one run of words: the comment's stars, its ticks and its line ends taken out. */
  function sentenceOver(file: string, line: string): string {
    const text = fs.readFileSync(path.join(ROOT, file), 'utf8');
    const at = text.indexOf(line);
    expect(at, `the line "${line}" in ${file}`).toBeGreaterThan(-ONE_LINE);
    return text.slice(text.lastIndexOf('/**', at), at).replace(/^\s*\/?\*+\/?/gm, ' ').replace(/`/g, '').replace(/\s+/g, ' ').trim();
  }

  it('the key is a may, and a word of one letter or more (held by tsc): marks that say none are what they were', () => {
    const f = makeFixture({});
    const fight = fightOf(f);
    fight.entryMarks = call(f);
    expect('form' in fight.entryMarks).toBe(false);
    expect(entryMarksStray(fight)).toBe(false);
    const formed: EntryMarks = { ...call(f), form: FORM };
    fight.entryMarks = formed;
    expect(entryMarksOf(fight)?.form).toBe(FORM);
    expect(entryMarksStray(fight)).toBe(false);
    expect(entryMarksStray(fight, f.state.clock.tick)).toBe(false);
  });

  it('the guard: a form that is an empty word, or no word, strays; taken off, the marks stray no more', () => {
    const f = makeFixture({});
    const fight = fightOf(f);
    for (const bad of ['', BODY, null, true, [FORM]] as const) {
      fight.entryMarks = { ...call(f), form: bad } as unknown as EntryMarks;
      expect(entryMarksStray(fight), JSON.stringify(bad)).toBe(true);
    }
    const told: Formed = { ...call(f), form: FORM };
    fight.entryMarks = told;
    expect(entryMarksStray(fight)).toBe(false);
    delete told.form;
    expect(entryMarksStray(fight)).toBe(false);
  });

  it('the form is state: the hash moves with it and with its word, and marks without it hash as before the key', () => {
    const plain = makeFixture({});
    fightOf(plain).entryMarks = call(plain);
    const said = makeFixture({});
    const fight = fightOf(said);
    const told: Formed = call(said);
    fight.entryMarks = told;
    const before = hashState(said.state);
    expect(before).toBe(hashState(plain.state));
    told.form = FORM;
    const first = hashState(said.state);
    expect(first).not.toBe(before);
    told.form = FORM + FORM;
    expect(hashState(said.state)).not.toBe(first);
    delete told.form;
    expect(hashState(said.state)).toBe(before);
  });

  it('the sentence over EntryMarks says the word, who writes it, that no rule reads it, its pick, and the plan\'s two lines of the toadstools', () => {
    const said = sentenceOver('src/sim/contract/types.ts', 'export interface EntryMarks {');
    for (const words of [
      'form: the form the land\'s card draws the marks in, where it names one',
      'an open word the boss module gives and lists',
      'the same for the whole call',
      'Absent: the plain mark',
      'no rule reads it',
      'entryMarksStray',
      'To undo:',
    ]) expect(said, words).toContain(words);
    expect(said).toMatch(/PICK \(/);
    const file = 'game-plan/boss-cards/LA7-gloaming-glade.md';
    const plan = fs.readFileSync(path.join(ROOT, file), 'utf8').split('\n');
    for (const words of ['Entry marks drawn as dashed grey rings of tiny toadstools', 'six dashed grey entry marks, drawn as tiny toadstool rings']) {
      const rows = plan.map((row, i) => (row.includes(words) ? i + ONE_LINE : NO_LINE)).filter((row) => row > NO_LINE);
      expect(rows.length, words).toBe(ONE_LINE);
      expect(said, words).toContain(words);
      expect(said, words).toContain(`l.${rows[NO_LINE]}`);
    }
    expect(said).toContain('LA7-gloaming-glade.md');
  });

  it('the README says the word, its guard and what moves', () => {
    const readme = fs.readFileSync(path.join(ROOT, 'src/sim/contract/README.md'), 'utf8');
    const from = readme.indexOf('### The form of a call\'s entry marks: `EntryMarks.form`');
    expect(from, 'the section of the word in the README').toBeGreaterThan(-ONE_LINE);
    const next = readme.indexOf('\n### ', from + ONE_LINE);
    const section = readme.slice(from, next < NO_LINE ? undefined : next).replace(/`/g, '');
    for (const words of ['form?: string', 'entryMarksStray', 'no rule reads it', 'WHAT MOVES', 'src/data/MANIFEST.json does not move']) expect(section, words).toContain(words);
  });
});
