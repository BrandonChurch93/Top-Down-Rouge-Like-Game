// The two sentences of every Bestiary entry, in a view of their own (views.bestiaryWords), by the catalogue's
// Bestiary id. The plan keeps them in three places (game-plan/GAME-PLAN-text.md, "16. Bestiary entries"):
//   the regulars and the named elites: the line "Bestiary entry" under each body in ENEMIES-rosters.md;
//   the lords: the first two sentences under each lord's heading in ENEMIES-lords.md;
//   the giants and the bosses: the rows `bestiary.<id>.lore` of the text file's own table.
// The view lays the three under one name, each entry with the place it was read from. Nothing is typed: a body
// of the Bestiary with no words, or with words in two places, a lord whose first lines are not two sentences,
// each stops the build by name.
// The class words of the lords (the text file's row `{class_caps}`: "For the eight lords that gives `LORD`,
// `CRUSHING`, `WALK`") stand beside, under the three capitals lines the row names in the same order.
export class BestiaryWordError extends Error {}

const GROUP = /^Bestiary \/ LA(\d+): /;
const LORE_KEY = (id) => `bestiary.${id}.lore`;
const LORD_KIND = 'Lord';
const CAPS_ROW = /for the capitals lines `([\w.]+)`, `([\w.]+)` and `([\w.]+)`/;
const CAPS_LORDS = /For the (\w+) lords that gives `([A-Z]+)`, `([A-Z]+)`, `([A-Z]+)`/;
// Where one sentence ends and the next begins: a full stop, a question mark or an exclamation mark, a space,
// a capital.
const SENTENCE_END = /(?<=[.!?]) (?=[A-Z])/;

/**
 * @param {Record<string, {order: string[], items: Record<string, any>}>} groups the catalogue's groups
 * @param {{lands: any[]}} rosters the rosters (lands[].number, bodies[].name, bodies[].lines)
 * @param {{lands: any[]}} rostersProv their provenance (lands[].file, bodies[].lines)
 * @param {Record<string, string>} strings the text file's strings
 * @param {Record<string, {file: string, line: number}>} stringsProv
 * @param {{file: string, lines: string[], headings: {line: number, level: number, text: string}[]}} lords the lords' file
 * @param {{name: string, number: number, lord: {name: string}}[]} lands the levels' lands
 * @param {{file: string, lines: string[]}} text the text file
 * @param {{file: string, lines: string[]}} balance the balance file
 */
export function readBestiaryWords(groups, rosters, rostersProv, strings, stringsProv, lords, lands, text, balance) {
  // the rosters' entries by land and shown name
  const fromRoster = new Map();
  rosters.lands.forEach((land, i) => land.bodies.forEach((b, j) => {
    const entry = b.lines['Bestiary entry'];
    if (!entry) return;
    const key = `${land.number}|${b.name}`;
    if (fromRoster.has(key)) throw new BestiaryWordError(`the rosters hold ${b.name} twice in land ${land.number}`);
    fromRoster.set(key, { lore: entry.raw, file: rostersProv.lands[i].file ?? rostersProv.file, line: rostersProv.lands[i].bodies[j].lines['Bestiary entry'] });
  }));
  // the lords' first lines by land
  const fromLords = new Map();
  for (const land of lands) {
    const heading = `## ${land.name}: ${land.lord.name}`;
    const at = lords.lines.indexOf(heading);
    if (at < 0 || lords.lines.indexOf(heading, at + 1) >= 0) throw new BestiaryWordError(`${lords.file}: the heading "${heading}" does not stand once`);
    let i = at + 1;
    while (i < lords.lines.length && lords.lines[i].trim() === '') i++;
    const para = lords.lines[i] ?? '';
    if (para === '' || /^[#|\-*]/.test(para)) throw new BestiaryWordError(`${lords.file} line ${i + 1}: no plain lines stand under "${heading}"; the lord's Bestiary entry is its first two sentences`);
    const sentences = para.split(SENTENCE_END);
    if (sentences.length !== 2) throw new BestiaryWordError(`${lords.file} line ${i + 1}: the lines under "${heading}" are ${sentences.length} sentence(s); the lord's Bestiary entry is two`);
    fromLords.set(land.number, { lore: para, file: lords.file, line: i + 1, name: land.lord.name });
  }

  const entries = {}, provenance = {}, order = [], counts = { rosters: 0, lords: 0, text: 0 };
  const usedRoster = new Set(), usedLords = new Set(), usedText = new Set();
  for (const [group, g] of Object.entries(groups)) {
    const m = GROUP.exec(group);
    if (!m) continue;
    const land = Number(m[1]);
    for (const id of g.order) {
      const item = g.items[id], name = item['Shown name']?.raw, kind = item['Kind and role']?.raw;
      if (!name || !kind) throw new BestiaryWordError(`the catalogue's ${id} has no shown name or no kind`);
      const found = [];
      const roster = fromRoster.get(`${land}|${name}`);
      if (roster && kind !== LORD_KIND) { found.push({ from: 'rosters', ...roster }); usedRoster.add(`${land}|${name}`); }
      const lord = fromLords.get(land);
      if (kind === LORD_KIND) {
        if (!lord || lord.name !== name) throw new BestiaryWordError(`the catalogue's lord ${id} (${name}) is not the lord of land ${land} in the levels (${lord?.name})`);
        found.push({ from: 'lords', lore: lord.lore, file: lord.file, line: lord.line }); usedLords.add(land);
      }
      const key = LORE_KEY(id);
      if (Object.hasOwn(strings, key)) { found.push({ from: 'text', lore: strings[key], file: stringsProv[key]?.file, line: stringsProv[key]?.line, key }); usedText.add(key); }
      if (found.length !== 1) throw new BestiaryWordError(`the Bestiary's ${id} (${name}, land ${land}) has its two sentences in ${found.length} places (${found.map((f) => f.from).join(', ') || 'none'}); one is read`);
      const f = found[0];
      if (typeof f.lore !== 'string' || f.lore.trim() === '') throw new BestiaryWordError(`${f.file} line ${f.line}: the Bestiary entry of ${id} is empty`);
      entries[id] = { id, name, land: `LA${land}`, kind, from: f.from, lore: f.lore };
      provenance[id] = { file: f.file, line: f.line, ...(f.key ? { key: f.key } : {}) };
      counts[f.from]++;
      order.push(id);
    }
  }
  if (order.length === 0) throw new BestiaryWordError('the catalogue holds no group "Bestiary / LA<n>: <land>"');
  const loose = Object.keys(strings).filter((k) => /^bestiary\..+\.lore$/.test(k) && !usedText.has(k));
  if (loose.length) throw new BestiaryWordError(`the text file holds words for no body of the Bestiary: ${loose.join(', ')}`);
  if (usedLords.size !== lands.length) throw new BestiaryWordError(`the Bestiary holds ${usedLords.size} lords and the levels ${lands.length}`);

  // the lords' three class words, in capitals
  const rowAt = text.lines.findIndex((l) => l.startsWith('| `{class_caps}` |'));
  const row = rowAt < 0 ? '' : text.lines[rowAt];
  const names = CAPS_ROW.exec(row), caps = CAPS_LORDS.exec(row);
  if (!names || !caps) throw new BestiaryWordError(`${text.file}: the row \`{class_caps}\` no longer names its three capitals lines and what they give for the lords`);
  for (const k of names.slice(1)) if (!Object.hasOwn(strings, k)) throw new BestiaryWordError(`${text.file} line ${rowAt + 1}: the capitals line ${k} is no key of the text file`);
  const lordClassCaps = { order: names.slice(1), words: Object.fromEntries(names.slice(1).map((k, i) => [k, caps[i + 2]])) };

  // The health word in capitals of a boss, a giant and a lord (the text file's row `{class_caps}`: "HEALTH is its
  // health class"). A boss's and a lord's class is the row of the balance file's class table that bears its kind;
  // a giant's is the class its variant row names ("Boss class x0.8"): the manager's ruling (mail BUILD-22,
  // Dec 3, 2026, 3:39 AM MT: "a giant's health word is BOSS", BALANCE.md l.232).
  const once = (re, what) => {
    const at = balance.lines.map((l, i) => (re.test(l) ? i : -1)).filter((i) => i >= 0);
    if (at.length !== 1) throw new BestiaryWordError(`${balance.file}: ${what} stands ${at.length} times; the health word of the Bestiary is read from one`);
    return { line: at[0] + 1, m: re.exec(balance.lines[at[0]]) };
  };
  const classRow = (word) => once(new RegExp('^\\| ' + word + ' \\(`hp_' + word.toLowerCase() + '`\\) \\|'), `the class table's row "${word} (\`hp_${word.toLowerCase()}\`)"`);
  const bossRow = classRow('Boss'), lordRow = classRow(LORD_KIND);
  const giantRow = once(/^\| Giant \(`giant_\*`\) \| (\w+) class\b/, 'the variants\' row "Giant (`giant_*`)" with the class it stands on');
  if (giantRow.m[1] !== 'Boss') classRow(giantRow.m[1]);
  const healthCaps = { Boss: 'Boss'.toUpperCase(), Giant: giantRow.m[1].toUpperCase(), [LORD_KIND]: LORD_KIND.toUpperCase() };
  if (healthCaps[LORD_KIND] !== lordClassCaps.words[lordClassCaps.order[0]]) throw new BestiaryWordError(`${text.file} line ${rowAt + 1}: the row \`{class_caps}\` gives the lords ${lordClassCaps.words[lordClassCaps.order[0]]} for ${lordClassCaps.order[0]} and the class table's row is ${LORD_KIND}`);
  for (const id of order) {
    const kind = entries[id].kind.split(':')[0];
    if (Object.hasOwn(healthCaps, kind)) entries[id].healthCaps = healthCaps[kind];
  }
  const healthProv = {
    Boss: { file: balance.file, line: bossRow.line, how: 'the name of the row of the class table that bears the kind, in capitals' },
    Giant: { file: balance.file, line: giantRow.line, how: 'the class the variants\' row "Giant" stands on ("<class> class x<n>"), in capitals: the manager\'s ruling (mail BUILD-22, Dec 3, 2026, 3:39 AM MT), a giant\'s health word is its class there' },
    [LORD_KIND]: { file: balance.file, line: lordRow.line, how: 'the name of the row of the class table that bears the kind, in capitals; held equal to the word the row `{class_caps}` gives' },
  };

  return {
    value: { order, entries, lordClassCaps, healthCaps },
    provenance: {
      file: text.file, line: text.lines.findIndex((l) => /^## \d+\. Bestiary entries$/.test(l)) + 1,
      how: 'each body of the catalogue\'s Bestiary groups by the one place that holds its two sentences: the line "Bestiary entry" of its body in the rosters, the first lines under its heading in the lords\' file (two sentences), or the row bestiary.<id>.lore of the text file',
      entries: provenance,
      healthCaps: healthProv,
      lordClassCaps: { file: text.file, line: rowAt + 1, how: 'the row `{class_caps}`: its three capitals lines in the order it names them, and the three words it gives for the lords in the same order' },
    },
    counts: { entries: order.length, ...counts },
  };
}
