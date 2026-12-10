// What the stronger Runner's own card spills as it recovers, by land (views.runnerStrongerSpill): the names of
// the settings, no number. The kit card of the stronger Runner says that its recovery spills ("thumps down,
// spilling extra coins", game-plan/ENEMIES-bosses.md) and gives no count; each land's Runner card says what, in
// the one bullet whose label says what it spills, one of two ways:
//   - named: a sentence whose subject opens "the stronger form's" gives a setting in code marks in round brackets
//     ("the stronger form's Runner Fishtail (R4) spills five coins (`sled.fishtail.coins` = 5)"). Where the
//     sentence has several subjects joined by "and" that "each" spill, the brackets hold a name a subject, in
//     the subjects' order ("The Head Off spray and the stronger form's cart thump each drop five coins
//     (`fox.headoff.coins` = 5, `fox.cart_thump.coins` = 5)"): the name at the subject's place is taken;
//   - the same spill: "<Attack> recovery uses the same spill." The attack must stand beside the kit card's code
//     in a row of the Runner's own tables; the settings are those of the kit health spill, the plan's pattern
//     `<runner>.spill.<word>` on the Runner's first part (views.runnerLands).
// The words looked for are the rows of pipeline/runner-stronger-spill.where.tsv; the kit card and its field are
// found by the words of the row "kit" and no code is typed. It stops by name when the table reads otherwise,
// when the kit's words stand in no field or in two, when a Runner's card holds no such bullet or two, when the
// bullet says it neither way or both, when the brackets do not give one name for the subject, and when a name
// is no number of the settings or no spill of that Runner's own events.
import { parseTsv } from './util.mjs';

export class RunnerStrongerSpillError extends Error {}
export const RUNNER_STRONGER_SPILL_HEADER = ['what', 'words', 'why'];
const WHATS = ['kit', 'label', 'named', 'each', 'same'];
const esc = (t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
// the words of the row "named" may open a sentence, and then begin with a capital: they are looked for without
// regard to the case of letters
const low = (t) => t.toLowerCase();
const holds = (t, w) => low(t).includes(low(w));
const times = (t, w) => low(t).split(low(w)).length - 1;

/**
 * @param where { path, text } of pipeline/runner-stronger-spill.where.tsv
 * @param runnerLands { value, provenance } of views.runnerLands
 * @param bossCards values of the land cards (by land: [{ name, role, settings, tables }]); @param bossProv their provenance
 * @param kitCards { value, provenance } of the kit cards of the bosses
 * @param settings the settings
 * @param linesOf (file) => the lines of a file of the plan
 */
export function readRunnerStrongerSpill(where, runnerLands, bossCards, bossProv, kitCards, settings, linesOf) {
  const view = 'view runnerStrongerSpill';
  const { header, rows } = parseTsv(where.text);
  if (header.join('\t') !== RUNNER_STRONGER_SPILL_HEADER.join('\t')) throw new RunnerStrongerSpillError(`${where.path}: the header must be ${RUNNER_STRONGER_SPILL_HEADER.join(', ')}`);
  const words = {}, whereLines = {};
  for (const r of rows) {
    const at = `${where.path}:${r.line}`;
    const [what, w, why] = r.cells;
    if (r.cells.length !== header.length || !what || !w || !why) throw new RunnerStrongerSpillError(`${at}: a row needs ${header.join(', ')}`);
    if (!WHATS.includes(what)) throw new RunnerStrongerSpillError(`${at}: "${what}" is none of ${WHATS.join(', ')}`);
    if (what in words) throw new RunnerStrongerSpillError(`${at}: ${what} stands on two rows`);
    words[what] = w; whereLines[what] = r.line;
  }
  for (const what of WHATS) if (!(what in words)) throw new RunnerStrongerSpillError(`${where.path}: no row "${what}"`);

  // the kit card and its field, by the words
  const kit = kitCards.value, held = [];
  for (const code of kit.order) for (const [field, f] of Object.entries(kit.cards[code].fields)) if (f.raw.includes(words.kit)) held.push({ code, field });
  if (held.length !== 1) throw new RunnerStrongerSpillError(`${view}: ${held.length} fields of the kit cards hold the words "${words.kit}" (${where.path}:${whereLines.kit}); one is needed`);
  const { code, field } = held[0];
  const kitLine = kitCards.provenance[code].fields[field];

  const lands = runnerLands.value, role = lands.role;
  const patternNames = lands.names.filter((n) => n.includes('.') && lands.spillWords.includes(n.slice(n.lastIndexOf('.') + 1)));
  const number = (name, at) => {
    const s = settings[name];
    if (!s) throw new RunnerStrongerSpillError(`${view}: ${at}: the plan holds no setting ${name}`);
    if (s.kind !== 'number' || typeof s.value !== 'number') throw new RunnerStrongerSpillError(`${view}: ${at}: the setting ${name} is no number`);
  };
  const byLand = {}, prov = {};
  for (const land of lands.order) {
    const e = lands.byLand[land], first = e[role];
    const i = (bossCards[land] ?? []).findIndex((b) => b.name === e.boss);
    if (i < 0) throw new RunnerStrongerSpillError(`${view}: land ${land}: the land card holds no boss "${e.boss}"`);
    const boss = bossCards[land][i], bp = bossProv[land][i];
    const lines = linesOf(bp.file), at = `${bp.file}, "${bp.heading}"`;
    // the one bullet of the card whose label bears the words
    const bullets = [];
    for (let n = bp.line + 1; n <= bp.endLine; n++) {
      const l = lines[n - 1] ?? '';
      const colon = l.indexOf(':');
      if (l.startsWith('- ') && colon > 0 && l.slice(2, colon).includes(words.label)) bullets.push({ line: n, text: l.slice(colon + 1).trim() });
    }
    if (bullets.length !== 1) throw new RunnerStrongerSpillError(`${view}: ${at}: ${bullets.length} bullets of the card bear the words "${words.label}" in their label; one is needed`);
    const { line, text } = bullets[0], here = `${bp.file} line ${line}`;
    const sentences = text.split(/(?<=\.)\s+(?=[A-Z])/);
    const namedIn = sentences.filter((s) => holds(s, words.named));
    const sameRe = new RegExp(`^(.+) ${esc(words.same)}\\.?$`);
    const sameIn = sentences.filter((s) => sameRe.test(s));
    if (namedIn.length > 0 && sameIn.length > 0) throw new RunnerStrongerSpillError(`${view}: ${here}: the bullet says it both ways ("${words.named}" and "${words.same}")`);
    if (namedIn.length + sameIn.length === 0) throw new RunnerStrongerSpillError(`${view}: ${here}: the bullet names no spill of the stronger form (neither "${words.named}" nor "${words.same}")`);
    if (namedIn.length + sameIn.length !== 1) throw new RunnerStrongerSpillError(`${view}: ${here}: ${namedIn.length + sameIn.length} sentences of the bullet name the stronger form's spill; one is needed`);
    const entry = { same: sameIn.length === 1, settings: {} };
    let sentence, how;
    if (entry.same) {
      sentence = sameIn[0];
      const attack = sentence.match(sameRe)[1];
      const tableRows = boss.tables.flatMap((t) => t.rows);
      const beside = tableRows.filter((r) => Object.values(r).some((c) => c.raw === code) && Object.values(r).some((c) => c.raw === attack));
      if (beside.length !== 1) throw new RunnerStrongerSpillError(`${view}: ${here}: no row of the Runner's tables holds "${attack}" beside the kit card ${code} (${beside.length} do)`);
      entry.attack = attack;
      for (const n of patternNames) { const name = `${first}.${n}`; number(name, here); entry.settings[n.slice(n.lastIndexOf('.') + 1)] = name; }
      how = `the sentence ends "${words.same}": the settings of the kit health spill, the pattern's names that end in a spill's word on the Runner's first part; "${attack}" stands beside ${code} in a row of the Runner's tables`;
    } else {
      sentence = namedIn[0];
      if (times(sentence, words.named) !== 1) throw new RunnerStrongerSpillError(`${view}: ${here}: the words "${words.named}" stand ${times(sentence, words.named)} times in the sentence; once is needed`);
      const start = low(sentence).indexOf(low(words.named)), open = sentence.indexOf('(`', start), close = open < 0 ? -1 : sentence.indexOf(')', open);
      if (open < 0 || close < 0) throw new RunnerStrongerSpillError(`${view}: ${here}: the sentence gives no setting in code marks in round brackets after "${words.named}"`);
      const phrase = sentence.slice(start, open), names = [...sentence.slice(open, close).matchAll(/`([^`]+)` = /g)].map((m) => m[1]);
      if (names.length === 0) throw new RunnerStrongerSpillError(`${view}: ${here}: the sentence gives no setting in code marks in round brackets after "${words.named}"`);
      const eachAt = phrase.indexOf(` ${words.each} `);
      let place = 0;
      if (eachAt < 0) {
        if (names.length !== 1) throw new RunnerStrongerSpillError(`${view}: ${here}: the sentence names ${names.length} settings in its brackets and no word orders them ("${words.each}")`);
      } else {
        const subjects = sentence.slice(0, start + eachAt).split(' and ');
        if (subjects.length !== names.length) throw new RunnerStrongerSpillError(`${view}: ${here}: ${subjects.length} subjects joined by and for ${names.length} names in the brackets`);
        place = subjects.findIndex((s) => holds(s, words.named));
      }
      const name = names[place];
      number(name, here);
      const rest = name.startsWith(first + '.') ? name.slice(first.length + 1).split('.') : [];
      if (rest.length !== 2 || !lands.spillWords.includes(rest[1]) || !(e.events[rest[0]] && rest[1] in e.events[rest[0]])) throw new RunnerStrongerSpillError(`${view}: ${here}: ${name} is no spill of the Runner's own events (views.runnerLands, ${land})`);
      entry.event = rest[0];
      entry.settings[rest[1]] = name;
      how = eachAt < 0
        ? `the one name in code marks in the round brackets after "${words.named}"`
        : `the name at place ${place + 1} of ${names.length} in the round brackets, as the subject with "${words.named}" stands at place ${place + 1} of the subjects joined by and that "${words.each}" spill`;
    }
    byLand[land] = entry;
    prov[land] = { file: bp.file, line, heading: bp.heading, sentence, how };
  }
  return {
    value: { card: code, field, order: Object.keys(byLand), byLand },
    provenance: {
      file: kit.file, line: kitLine,
      how: `the kit card and its field are the one field of the bosses' kit cards that holds the words of the row "kit" of ${where.path}; for a land, the one bullet of its Runner's card whose label bears the words of the row "label", read one of two ways (the rows "named" and "each", or the row "same"); a value is the name of a setting, never a number`,
      where: { file: where.path, lines: whereLines },
      kit: { file: kit.file, line: kitLine, card: code, field, words: words.kit },
      byLand: prov,
    },
    counts: { lands: Object.keys(byLand).length, named: Object.values(byLand).filter((x) => !x.same).length, same: Object.values(byLand).filter((x) => x.same).length },
  };
}
