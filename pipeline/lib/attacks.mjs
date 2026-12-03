// The view of the enemy attacks: the measures of the cards pipeline/attacks.where.tsv names, under one set of
// names for every card, so the game reads them by name and not by their place in the card's text.
// The where file holds no value of the game: a row "card" names a card by the plan's heading, its plan file and
// the names the card gives; a row "words" gives names for the numbers of the plan's own words in one field of a
// card (<n> a number, <w> a number written as a word, ^ the field's first words; "body:<label>" is a field of the
// card above the attack, the body's). A card must give every name its row lists and no other, each from one
// place; if the plan's words change so that a name is no longer read, the build stops and names it.
import { parseTsv, cmp } from './util.mjs';
import { ViewError } from './views.mjs';

const NUM = '\\d+(?:\\.\\d+)?';
const NUMBER_WORDS = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6 };
const CLASS = 'strikeClass', CUTS = 'cuts';
const capital = (w) => w[0].toUpperCase() + w.slice(1);

export function readEnemyAttacks(enemyCards, enemyProv, planDir, settings, settingsProv, where) {
  const rows = parseTsv(where.text);
  if (rows.header.join('\t') !== 'kind\tname\tfield\twords') throw new ViewError(`${where.path}: the header must be kind, name, field, words`);
  const cardRows = [], wordRows = [];
  for (const r of rows.rows) {
    const [kind, name, field, words] = r.cells, at = `${where.path} line ${r.line}`;
    if (!name || !field || !words) throw new ViewError(`${at}: four columns are needed`);
    if (kind === 'card') { cardRows.push({ heading: name, file: `${planDir}/${field}`, names: words.split(', '), at }); continue; }
    if (kind !== 'words') throw new ViewError(`${at}: the kind is card or words`);
    if (/\d/.test(words.replace(/<n>|<w>/g, '').replace(/`[^`]*`/g, ''))) throw new ViewError(`${at}: the words hold a number; a number of the plan is never written here`);
    const places = [...words.matchAll(/<n>|<w>/g)].map((m) => m[0]), names = name.split(', ');
    if (!places.length || places.length !== names.length) throw new ViewError(`${at}: ${names.length} names for ${places.length} numbers of the words`);
    const anchored = words.startsWith('^');
    const source = (anchored ? '^' : '') + words.slice(anchored ? 1 : 0).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
      .replace(/<n>/g, `(${NUM})`).replace(/<w>/g, `(${Object.keys(NUMBER_WORDS).flatMap((w) => [w, capital(w)]).join('|')})`);
    wordRows.push({ names, places, field, words, re: new RegExp(source, 'g'), at, used: 0 });
  }

  // The words of the damage classes: the settings of the one row that holds the class rally_strike_class names.
  const classSetting = settings.rally_strike_class, classAt = classSetting && settingsProv[String(classSetting.value).toLowerCase()];
  if (!classSetting || classSetting.kind !== 'word' || !classAt) throw new ViewError('view: rally_strike_class does not name a damage class that is a setting');
  const classWords = Object.keys(settings).filter((k) => settingsProv[k].file === classAt.file && settingsProv[k].line === classAt.line).map(capital);

  const index = new Map();
  enemyCards.cards.forEach((c, i) => { const k = `${c.file}\t${c.heading}`; if (index.has(k)) index.set(k, -1); else index.set(k, i); });
  const find = (file, heading, at) => {
    const i = index.get(`${file}\t${heading}`);
    if (i === undefined || i < 0) throw new ViewError(`${at}: ${file} holds ${i === undefined ? 'no' : 'more than one'} card "${heading}"`);
    return i;
  };

  const cards = {}, order = [], prov = {};
  for (const row of cardRows) {
    if (Object.hasOwn(cards, row.heading)) throw new ViewError(`${row.at}: the card "${row.heading}" stands twice`);
    const i = find(row.file, row.heading, row.at), card = enemyCards.cards[i], p = enemyProv.cards[i];
    const numbers = {}, from = {};
    const fieldOf = (field) => {
      if (!field.startsWith('body:')) return { raw: card.fields[field]?.raw, file: p.file, line: p.fields[field] };
      const parent = card.section[card.section.length - 1], j = index.get(`${card.file}\t${parent}`);
      if (j === undefined || j < 0) return {};
      const label = field.slice('body:'.length);
      return { raw: enemyCards.cards[j].fields[label]?.raw, file: enemyProv.cards[j].file, line: enemyProv.cards[j].fields[label], body: parent };
    };
    for (const w of wordRows) {
      const f = fieldOf(w.field);
      if (typeof f.raw !== 'string') continue;
      const hits = [...f.raw.matchAll(w.re)];
      if (!hits.length) continue;
      if (hits.length > 1) throw new ViewError(`${f.file}:${f.line}: the words "${w.words}" (${w.at}) stand ${hits.length} times in ${w.field} of "${row.heading}"`);
      w.used++;
      w.names.forEach((name, k) => {
        const text = hits[0][k + 1], value = w.places[k] === '<n>' ? Number(text) : NUMBER_WORDS[text.toLowerCase()];
        if (Object.hasOwn(numbers, name)) throw new ViewError(`${f.file}:${f.line}: "${row.heading}" gives ${name} twice (${from[name].where} and ${w.at})`);
        numbers[name] = value;
        from[name] = { file: f.file, line: f.line, field: w.field.replace(/^body:/, ''), ...(f.body ? { card: f.body } : {}), how: `the plan's words "${w.words}"`, where: w.at };
      });
    }
    // The class of the strike: the one damage class the first sentence of Strike names, or none.
    const strike = card.fields.Strike?.raw ?? '', first = strike.split('. ')[0];
    const named = [...new Set([...first.matchAll(new RegExp(`\\b(${classWords.join('|')})\\b`, 'g'))].map((m) => m[1]))];
    if (named.length > 1) throw new ViewError(`${p.file}:${p.fields.Strike}: the first sentence of Strike of "${row.heading}" names ${named.length} damage classes`);
    const strikeClass = named[0] ?? null;
    if (strikeClass) from[CLASS] = { file: p.file, line: p.fields.Strike, field: 'Strike', how: `the one damage class (${classWords.join(', ')}: the settings of ${classAt.file}:${classAt.line}) the first sentence names` };
    const got = [...Object.keys(numbers), ...(strikeClass ? [CLASS] : [])];
    const absent = row.names.filter((n) => !got.includes(n)), more = got.filter((n) => !row.names.includes(n));
    if (absent.length || more.length) throw new ViewError(`${row.at}: the card "${row.heading}" (${p.file}:${p.line}) ${absent.length ? `no longer gives ${absent.join(', ')}` : ''}${absent.length && more.length ? ' and ' : ''}${more.length ? `gives ${more.join(', ')}, which its row does not list` : ''}`);
    // A card whose Tell names no count of cuts has the one Tell it holds.
    if (!Object.hasOwn(numbers, CUTS)) {
      numbers[CUTS] = Object.keys(card.fields).filter((k) => k === 'Tell').length;
      from[CUTS] = { file: p.file, line: p.fields.Tell, field: 'Tell', how: 'the Tell names no count: the card holds this many Tells' };
    }
    cards[row.heading] = { heading: row.heading, file: p.file, numbers: Object.fromEntries(Object.keys(numbers).sort(cmp).map((k) => [k, numbers[k]])), strikeClass };
    prov[row.heading] = { file: p.file, line: p.line, names: Object.fromEntries(Object.keys(from).sort(cmp).map((k) => { const { where: _w, ...rest } = from[k]; return [k, rest]; })) };
    order.push(row.heading);
  }
  const idle = wordRows.filter((w) => !w.used);
  if (idle.length) throw new ViewError(`${idle[0].at}: the words "${idle[0].words}" stand in no card of the file`);
  if (!order.length) throw new ViewError(`${where.path}: no card`);
  const names = [...new Set(order.flatMap((h) => Object.keys(cards[h].numbers)))].sort(cmp);
  return {
    value: { order, names, classes: classWords, cards },
    provenance: { file: where.path, line: 1, how: 'each card by the plan\'s heading; each name by the plan\'s own words in the card\'s field; the plan file and line of each stand under cards', cards: prov },
  };
}
