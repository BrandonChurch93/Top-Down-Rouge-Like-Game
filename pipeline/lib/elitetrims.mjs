// The veteran trims of the named elites, in a view of their own (views.eliteTrims), by the elite's name: from
// which level a named elite appears in veteran trim, which one of its attack cards bears the trim's one added
// thing, and the name the plan gives that thing. They stand in game-plan/ENEMIES-elites.md: the level in the
// shared rule "Level 6 veteran trim" ("Starting on Level <n> of each land"), the added thing in the Changes
// field of one attack card of each elite ("Level <n> veteran trim adds <Name>", "upgrades ... into a <Name>",
// "upgrades ... to <Name>", "widens <Name> to ..."); every other card of the elite says "No second veteran
// behaviour on this card". Nothing is typed: an elite with no such card or with two, a Changes field that
// reads neither way, a level in a card that is not the rule's, each stops the build by name.
// The numbers of a trim are not named here: they stand in the same Changes field, and are laid by rows of the
// elites' where file when their owner names them.
import { cmp } from './util.mjs';

export class EliteTrimError extends Error {}

const SECTION = /^(\d+)\. (.+) \((LA\d+) Named Elite (\d+)\)$/;
const SHARED = /^Shared rules for all \d+ named elites$/;
const RULE = /^Level \d+ veteran trim\b/;
const FROM = /Starting on Level (\d+) of each land, named elites appear in veteran trim/;
const NONE = /^No second veteran behaviour on this card\b/;
const TRIM = /^Level (\d+) veteran trim (adds|upgrades|widens) (.+)$/s;
const NAME = '((?:[A-Z0-9][\\w-]*)(?: [A-Z0-9][\\w-]*)*)';
const NAME_BY = { adds: new RegExp(`^${NAME}`), upgrades: new RegExp(`^.+? (?:into a|to) ${NAME}`), widens: new RegExp(`^${NAME} to `) };

/**
 * @param {{cards: {heading: string, file: string, section?: string[], fields: Record<string, any>}[]}} enemyCards
 * @param {{cards: {line: number, fields: Record<string, number>}[]}} enemyProv
 * @param {string} file the elites' file
 */
export function readEliteTrims(enemyCards, enemyProv, file, classWords = []) {
  // The damage classes a trim's Changes write as "<Class> once", in the plan's order (the class of what the trim adds).
  const onceIn = (text) => (classWords.length ? [...new Set([...text.matchAll(new RegExp(`\\b(${classWords.join('|')}) once\\b`, 'g'))].map((m) => m[1]))] : []);
  const mine = enemyCards.cards.map((c, i) => ({ c, p: enemyProv.cards[i] })).filter(({ c }) => c.file === file);
  const shared = mine.filter(({ c }) => SHARED.test(c.heading));
  if (shared.length !== 1) throw new EliteTrimError(`${file}: ${shared.length} sections "Shared rules for all <n> named elites"; one is read for the level of the veteran trim`);
  const ruleLabels = Object.keys(shared[0].c.fields).filter((label) => RULE.test(label));
  if (ruleLabels.length !== 1) throw new EliteTrimError(`${file}: the shared rules hold ${ruleLabels.length} lines "Level <n> veteran trim"; one is read`);
  const rule = shared[0].c.fields[ruleLabels[0]], ruleLine = shared[0].p.fields[ruleLabels[0]];
  const from = FROM.exec(rule.raw);
  if (!from) throw new EliteTrimError(`${file} line ${ruleLine}: the rule of the veteran trim no longer reads "Starting on Level <n> of each land, named elites appear in veteran trim"`);
  const fromLevel = Number(from[1]);
  if (!new RegExp(`^Level ${fromLevel} veteran trim\\b`).test(ruleLabels[0])) throw new EliteTrimError(`${file} line ${ruleLine}: the rule is headed "${ruleLabels[0]}" and starts the trim on Level ${fromLevel}`);

  const elites = {}, provenance = {}, order = [], cards = {}, strikeClasses = {};
  for (const { c } of mine) {
    const m = SECTION.exec(c.heading);
    if (!m) continue;
    const name = m[2];
    if (Object.hasOwn(elites, name)) throw new EliteTrimError(`${file}: the named elite ${name} stands twice`);
    const own = mine.filter(({ c: card }) => card.section?.[card.section.length - 1] === c.heading);
    if (own.length === 0) throw new EliteTrimError(`${file}: the named elite ${name} has no attack card under "${c.heading}"`);
    const bearing = [];
    for (const { c: card, p } of own) {
      const changes = card.fields.Changes, line = p.fields.Changes;
      if (!changes) throw new EliteTrimError(`${file} line ${p.line}: the card "${card.heading}" has no field Changes`);
      if (NONE.test(changes.raw)) { cards[card.heading] = null; continue; }
      const t = TRIM.exec(changes.raw);
      if (!t) throw new EliteTrimError(`${file} line ${line}: the Changes of "${card.heading}" read neither "No second veteran behaviour on this card" nor "Level <n> veteran trim adds, upgrades or widens ..."`);
      if (Number(t[1]) !== fromLevel) throw new EliteTrimError(`${file} line ${line}: the Changes of "${card.heading}" name a trim of Level ${t[1]}; the rule (line ${ruleLine}) starts the trim on Level ${fromLevel}`);
      const trim = NAME_BY[t[2]].exec(t[3])?.[1];
      if (!trim) throw new EliteTrimError(`${file} line ${line}: the Changes of "${card.heading}" give the thing the trim ${t[2]} no name (a run of words that open with a capital)`);
      bearing.push({ card: card.heading, verb: t[2], trim, line, classes: onceIn(changes.raw) });
      cards[card.heading] = name;
    }
    if (bearing.length !== 1) throw new EliteTrimError(`${file}: the named elite ${name} bears its veteran trim on ${bearing.length} cards (${bearing.map((b) => b.card).join('; ') || 'none'}); the rule (line ${ruleLine}) states it on one`);
    const b = bearing[0];
    elites[name] = { name, heading: c.heading, land: m[3], card: b.card, verb: b.verb, trim: b.trim };
    provenance[name] = { file, line: b.line, field: 'Changes', how: `the Changes of the one card of the elite that reads "Level ${fromLevel} veteran trim ${b.verb} ..."; the name is the run of capitalised words ${b.verb === 'adds' ? 'after "adds"' : b.verb === 'widens' ? 'between "widens" and "to"' : 'after "into a" or "to"'}` };
    strikeClasses[name] = b.classes;
    order.push(name);
  }
  if (order.length === 0) throw new EliteTrimError(`${file}: no section of a named elite ("<n>. <name> (LA<n> Named Elite <n>)")`);
  return {
    value: { fromLevel, order, verbs: [...new Set(order.map((n) => elites[n].verb))].sort(cmp), elites, cards, strikeClasses },
    provenance: { file, line: ruleLine, strikeClasses: 'the damage classes the Changes of the card that bears the trim write as "<Class> once", in the plan\'s order; none where they write none', how: `the level: the shared rule "${ruleLabels[0]}", the words "Starting on Level <n> of each land"; an elite's trim: the Changes of its attack cards (one bears it, the others say "No second veteran behaviour on this card")`, fromLevel: { file, line: ruleLine, words: from[0] }, elites: provenance },
    counts: { elites: order.length, cards: Object.keys(cards).length, bearing: order.length },
  };
}
