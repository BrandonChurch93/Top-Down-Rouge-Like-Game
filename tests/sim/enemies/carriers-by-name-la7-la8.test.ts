// THE BODIES AND THE GIANTS THAT CARRY THE RULES OF LANDS 7 AND 8 ARE ASKED OF THE DATA, NOT TYPED (the first
// brief: "No number, name or word of the game is typed by hand in code. It is read from the plan by a script").
// MEASURED on main 57b00891 (Dec 10, 2026): src/sim/enemies/glamour.ts (GLAMOUR_CARRIERS, GLAMOUR_GIANTS) and
// formation.ts (FORMATION_CARRIERS, FORMATION_GIANTS) type the names of the bodies that carry Fae Glamour and
// Geometric Formation and of the giants that carry them. The plan holds every one: the land rule table
// (game-plan/ENEMIES-behaviours.md, the data's table landLessons), one sentence of game-plan/ENEMIES-bosses.md
// (LR74), and for the Formation's three by what each does the When of the rule's own card (l.605: the body that
// comes in files, the one that seeks a bolt's axis, the one that looks for a Ram's), which the data gives as
// views.landRuleCarriers and as the words fileBody, boltBody and ramBody (views.landRuleWords).
// Lent by the land rules' builder (his yes of Dec 10, 2026, 9:23 AM MT) for these four names alone; his word to
// hold: the Formation's carriers and giants are asked by role, never by a place in the table; a giant's role is
// its body's. LENT AFTER (his yes of Dec 10, 2026, 10:08 AM MT), with the data's keys standing: glamour.ts's
// GLAMOUR_NAMED (the named elite that carries the Glamour: the `elites` of the rule in views.landRuleCarriers,
// read from his attack card, game-plan/ENEMIES-elites.md l.439) and GLAMOUR_FIGHT_HOUNDS (the fight whose hounds
// carry it and their body: landRuleFightOf, read from game-plan/boss-cards/LA7-gloaming-glade.md l.199); the two
// names keep their words and their shapes.
// Every expected name is read from the made data; none is typed here.
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { landRuleAttackWord, landRuleCarriersOf, landRuleFightOf, landRuleGiantOf, rosters, views } from '../../../src/data/index';
import type { LandRuleCarrierRule, LandRuleWordCard } from '../../../src/data/index';
import { FORMATION_CARRIERS, FORMATION_GIANTS, FORMATION_RULE } from '../../../src/sim/enemies/formation';
import { GLAMOUR_CARRIERS, GLAMOUR_FIGHT_HOUNDS, GLAMOUR_GIANTS, GLAMOUR_NAMED, GLAMOUR_RULE } from '../../../src/sim/enemies/glamour';

/** A file read from the disk is given this long (the rule of the limits: a named number of its own). */
const READ_LIMIT_MS = 60_000;
const ROOT = path.resolve(__dirname, '../../..');

/** The text of a file of code without its comments: a comment may name a body, the code may not. */
function withoutComments(text: string): string {
  let out = '';
  let quote = '';
  for (let i = 0; i < text.length; i++) {
    const c = text[i]!, next = text[i + 1];
    if (quote !== '') {
      out += c;
      if (c === '\\') { out += next ?? ''; i++; } else if (c === quote) quote = '';
    } else if (c === '/' && next === '/') {
      while (i < text.length && text[i] !== '\n') i++;
      out += '\n';
    } else if (c === '/' && next === '*') {
      const end = text.indexOf('*/', i + 2);
      i = end < 0 ? text.length : end + 1;
      out += ' ';
    } else {
      if (c === '\'' || c === '"' || c === '`') quote = c;
      out += c;
    }
  }
  return out;
}

/** Every name of a body of the rosters and of a giant that carries a rule, as the data holds them. */
const NAMES = [...new Set([
  ...rosters.flatMap((land) => land.bodies.map((b) => b.name)),
  ...views.landRuleCarriers.order.flatMap((r) => landRuleCarriersOf(r).giants.map((g) => g.name)),
])];

const rule = (name: string): LandRuleCarrierRule => {
  if (!views.landRuleCarriers.order.includes(name as LandRuleCarrierRule)) throw new Error(`the data holds no carriers of the rule "${name}"`);
  return name as LandRuleCarrierRule;
};
/** The four names of the loan, each in its own file. */
const LENT: readonly (readonly [string, string])[] = [
  ['src/sim/enemies/glamour.ts', 'GLAMOUR_CARRIERS'], ['src/sim/enemies/glamour.ts', 'GLAMOUR_GIANTS'],
  ['src/sim/enemies/formation.ts', 'FORMATION_CARRIERS'], ['src/sim/enemies/formation.ts', 'FORMATION_GIANTS'],
];

describe('the carriers of the land rules of Lands 7 and 8 are asked of the data', () => {
  it('none of the four names is given the name of a body of the rosters or of a giant by hand', { timeout: READ_LIMIT_MS }, () => {
    expect(NAMES.length).toBeGreaterThan(0);
    const typed: string[] = [];
    for (const [file, name] of LENT) {
      const code = withoutComments(fs.readFileSync(path.join(ROOT, file), 'utf8'));
      // the one statement that gives the name its value: from `export const <name>` to the end of its line
      const from = code.indexOf(`export const ${name}`);
      expect(from, `${file}: ${name}`).toBeGreaterThanOrEqual(0);
      expect(code.indexOf(`export const ${name}`, from + 1), `${file}: ${name} stands once`).toBe(-1);
      const statement = code.slice(from, code.indexOf('\n', from));
      // RED CONTROL: the statement is whole: it gives a value and ends
      expect(statement.includes('=') && statement.trimEnd().endsWith(';'), statement).toBe(true);
      for (const body of NAMES) if (statement.includes(body)) typed.push(`${file}: ${name}: ${body}`);
    }
    expect(typed).toEqual([]);
  });

  it('the Glamour\'s lists are the data\'s, in the order of the plan, so that no ride moves', { timeout: READ_LIMIT_MS }, () => {
    const glamour = landRuleCarriersOf(rule(GLAMOUR_RULE));
    expect(GLAMOUR_CARRIERS).toEqual(glamour.bodies);
    expect(GLAMOUR_GIANTS).toEqual(glamour.giants.map((g) => g.name));
  });

  it('the Formation\'s carriers and giants are asked by what each does, never by a place in the table', { timeout: READ_LIMIT_MS }, () => {
    const formation = landRuleCarriersOf(rule(FORMATION_RULE));
    const card = views.landRuleWords.order.find((c) => c.startsWith(`${FORMATION_RULE}, `));
    if (card === undefined) throw new Error(`the data holds no word of the card of ${FORMATION_RULE}`);
    const word = (key: 'fileBody' | 'boltBody' | 'ramBody'): string => landRuleAttackWord(card as LandRuleWordCard, key);
    expect(FORMATION_CARRIERS).toEqual({ file: word('fileBody'), bolt: word('boltBody'), ram: word('ramBody') });
    // the three by role are the rule's three bodies, each once
    expect(Object.values(FORMATION_CARRIERS).sort()).toEqual([...formation.bodies].sort());
    // a giant's role is its body's
    expect(FORMATION_GIANTS).toEqual({ file: landRuleGiantOf(rule(FORMATION_RULE), word('fileBody')), ram: landRuleGiantOf(rule(FORMATION_RULE), word('ramBody')) });
    expect(Object.values(FORMATION_GIANTS).sort()).toEqual(formation.giants.map((g) => g.name).sort());
  });
});

/** The names of the fights whose helpers carry a rule, as the data holds them (a boss is no body of the rosters). */
const FIGHTS = [...new Set(views.landRuleCarriers.order.flatMap((r) => landRuleCarriersOf(r).fights.map((f) => f.fight)))];
/** The two names of the second loan. */
const LENT_AFTER: readonly string[] = ['GLAMOUR_NAMED', 'GLAMOUR_FIGHT_HOUNDS'];

describe('the named elite and the fight\'s hounds that carry the Glamour are asked of the data', () => {
  it('neither name is given the name of a body, a giant or a fight by hand', { timeout: READ_LIMIT_MS }, () => {
    expect(FIGHTS.length).toBeGreaterThan(0);
    const code = withoutComments(fs.readFileSync(path.join(ROOT, 'src/sim/enemies/glamour.ts'), 'utf8'));
    const typed: string[] = [];
    for (const name of LENT_AFTER) {
      const from = code.indexOf(`export const ${name}`);
      expect(from, name).toBeGreaterThanOrEqual(0);
      expect(code.indexOf(`export const ${name}`, from + 1), `${name} stands once`).toBe(-1);
      const statement = code.slice(from, code.indexOf('\n', from));
      // RED CONTROL: the statement is whole: it gives a value and ends
      expect(statement.includes('=') && statement.trimEnd().endsWith(';'), statement).toBe(true);
      for (const word of [...NAMES, ...FIGHTS]) if (statement.includes(word)) typed.push(`${name}: ${word}`);
    }
    expect(typed).toEqual([]);
  });

  it('the two are the data\'s, with the words and the shapes they had', { timeout: READ_LIMIT_MS }, () => {
    const glamour = landRuleCarriersOf(rule(GLAMOUR_RULE));
    expect(GLAMOUR_NAMED).toEqual(glamour.elites);
    expect(GLAMOUR_NAMED.length).toBeGreaterThan(0);
    // the fight and its hounds' body, the one fight of the rule; the body is one of the rule's own
    expect(GLAMOUR_FIGHT_HOUNDS).toEqual(landRuleFightOf(rule(GLAMOUR_RULE)));
    expect(Object.keys(GLAMOUR_FIGHT_HOUNDS).sort()).toEqual(['body', 'fight']);
    expect(GLAMOUR_CARRIERS).toContain(GLAMOUR_FIGHT_HOUNDS.body);
    expect(FIGHTS).toContain(GLAMOUR_FIGHT_HOUNDS.fight);
  });
});
