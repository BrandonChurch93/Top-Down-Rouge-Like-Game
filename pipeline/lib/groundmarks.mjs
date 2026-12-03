// The list quality bar M9 holds the game against (kit/07-QUALITY-BAR.md, row M9: "a card whose plan line names
// a mark lays that mark before the hit"): one line a card, its kind, its mark or none, the plan's file and the
// line the mark was read from. Made from the attack cards of the data and their provenance; nothing is typed.
// The file is pipeline/GROUND-MARKS.tsv, written by "npm run data" and held against a fresh build by --check.
//
// The columns:
//   kind               enemy (a card of the behaviours, the elites or the lords), kit (a kit card of the bosses
//                      file), boss (a boss or a giant card of game-plan/boss-cards/)
//   set                behaviours, elites, lords, kit; boss or giant
//   card               the plan's heading (a kit card: its code and name; a boss card: its land and name)
//   form               the card's form by name (a boss card: -, each attack has its own beside its mark)
//   mark               the plan's terms of the danger mark the card names, or none (a boss card: each attack
//                      as "<kit code or move>: <form>, <mark or none>", joined by "; ")
//   for_a_regular      none where the plan's list says a regular lays none for this card; "keeps <terms>"
//                      where a card of that list still names a mark for a regular; - otherwise
//   attacks            a boss card: how many attacks its card has; - otherwise
//   attacks_with_mark  a boss card: how many of them lay a mark; - otherwise
//   plan_file, card_line, mark_lines   where the card stands and the line or lines its mark was read from
const HEADER = ['kind', 'set', 'card', 'form', 'mark', 'for_a_regular', 'attacks', 'attacks_with_mark', 'plan_file', 'card_line', 'mark_lines'];
const NONE = 'none', NO = '-';
const uniq = (a) => [...new Set(a)];
const cell = (v) => String(v).replace(/[\t\n]/g, ' ');

/**
 * @param {any} value the attack cards (src/data/attack-cards.json)
 * @param {any} provenance their provenance
 * @param {string[]} kitSets the sets whose cards are kit cards
 */
export function makeGroundMarks(value, provenance, kitSets) {
  const rows = [];
  const counts = { enemy: { cards: 0, withMark: 0, withoutMark: 0 }, kit: { cards: 0, withMark: 0, withoutMark: 0 }, boss: { cards: 0, withMark: 0, withoutMark: 0, attacks: 0, attacksWithMark: 0, attacksWithoutMark: 0 } };
  value.cards.forEach((card, i) => {
    const g = card.groundMark, pr = provenance.cards[i];
    if (!pr || pr.card !== card.card) throw new Error(`ground marks: the provenance of ${card.card} is not beside it`);
    const kind = kitSets.includes(card.set) ? 'kit' : 'enemy';
    const terms = uniq([...g.marks, ...(g.eliteMarks ?? [])].map((m) => m.term));
    if (g.lays !== terms.length > 0) throw new Error(`ground marks: ${card.card} says it lays ${g.lays} and names ${terms.length} terms`);
    const regular = g.regularNone ? (g.laysForRegular ? `keeps ${uniq(g.marks.map((m) => m.term)).join(', ')}` : NONE) : NO;
    const lines = uniq([pr.groundMark.line, pr.groundMark.eliteLine].filter((l) => l !== undefined));
    rows.push([kind, card.set, kind === 'kit' && card.name ? `${card.card} ${card.name}` : card.card, card.form, terms.join(', ') || NONE, regular, NO, NO, pr.file, pr.line, lines.join(', ')]);
    counts[kind].cards++;
    counts[kind][g.lays ? 'withMark' : 'withoutMark']++;
  });
  value.bosses.forEach((b, i) => {
    const pr = provenance.bosses[i];
    if (!pr || pr.name !== b.name) throw new Error(`ground marks: the provenance of ${b.name} is not beside it`);
    const lay = b.attacks.filter((x) => x.lays).length;
    const each = b.attacks.map((x) => `${x.kind === 'inherited' ? x.card : [x.kitCard, x.name].filter(Boolean).join(' ')}: ${x.form}, ${x.marks.join(', ') || NONE}`).join('; ');
    const lines = uniq(pr.attacks.map((x) => `${x.file === pr.file ? '' : `${x.file}:`}${x.line}`));
    rows.push(['boss', b.giantOf ? 'giant' : 'boss', `${b.land} ${b.name}`, NO, each, NO, b.attacks.length, lay, pr.file, pr.line, lines.join(', ')]);
    counts.boss.cards++;
    counts.boss[lay > 0 ? 'withMark' : 'withoutMark']++;
    counts.boss.attacks += b.attacks.length;
    counts.boss.attacksWithMark += lay;
    counts.boss.attacksWithoutMark += b.attacks.length - lay;
  });
  counts.all = { cards: rows.length, withMark: counts.enemy.withMark + counts.kit.withMark + counts.boss.withMark, withoutMark: counts.enemy.withoutMark + counts.kit.withoutMark + counts.boss.withoutMark };
  const text = [HEADER, ...rows].map((r) => r.map(cell).join('\t')).join('\n') + '\n';
  return { text, counts, rows: rows.length };
}
