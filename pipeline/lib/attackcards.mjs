// The attack cards under one shape: every enemy card that holds a Tell and a Strike (the behaviours, the elites
// and the lords), every kit card of the bosses file, and every boss and giant card of the lands with its attacks.
// For each: its form by name, whether its plan line names a danger mark on the ground (and which, by the plan's
// own term), and the measures every card shares (tell_s, strike_s, recovery_s, cooldown_s, strikeClass).
//
// Nothing of the game is typed here or in the two where files:
//   pipeline/marks.where.tsv         the plan's terms for a ground mark and the words that say there is none;
//                                    the shape of a term is one of the words of the plan's own sentence
//                                    ("A ground mark is danger paint on the floor ...: lane, ring, cone, ...").
//   pipeline/attack-cards.where.tsv  one row a card: its form (a name, a PICK of the where file) and the mark the
//                                    plan's line names. The build reads the mark from the plan's words and stops
//                                    by name when a row no longer says what the plan says, when a card has no
//                                    row, or when a row has no card.
// A card whose words name no mark and none of the neutral words is still "no mark": the row says so.
//
// PICK (game-plan/ENEMIES-behaviours.md l.36, "A ground mark is danger paint on the floor that shows a hit
// before it lands"): a neutral cue (a spawn mark, an aura outline, an entry mark) is no ground mark, so a card
// whose line names only neutral words lays none.
// PICK (game-plan/ENEMIES-behaviours.md l.40, the list after "`attack.<card>.ground_mark_for_regular = none`
// on"): a card of that list still counts as a card with a mark (an elite, a giant, a boss or a lord lays it);
// `regularNone` and `laysForRegular` say what a regular lays, and the counts give both cuts.
// PICK (game-plan/ENEMIES-lords.md l.32, "FX6 assignments (LR17)"): a lord card whose only treatment in that
// line is the neutral one lays no mark; every other lays one.
// PICK (game-plan/ENEMIES-bosses.md l.605, the giants' table, and each boss card's attack table): a boss's attack
// lays what its kit card lays (the row's own Mark cell is kept beside it as ownMarks and ownMarkWords); a giant
// has its inherited move of the behaviours and its added kit card.
// PICK (game-plan/ENEMIES-elites.md l.541, "Bell-Arc"): the Bell-Arc is a mark of the shape cone (the plan's
// sentence of the shapes holds no arc); the card's form is the elites owner's word, arc.
// PICK (kit/07-QUALITY-BAR.md l.41, M9 "each attack card of the data"): the form of a card is a name of its
// owner's list (D for the behaviours, the elites and the lords owners for theirs, the kit cards by their mark),
// one row a card in pipeline/attack-cards.where.tsv; the plan gives no word for a form.
// PICK (game-plan/ENEMIES-behaviours.md l.80 on, the fields When, Tell, Strike, Recovery): tell_s, strike_s and
// recovery_s are the time the field opens with (or its one time); cooldown_s the one time beside the word
// cooldown; strikeClass the one damage class of the Strike; a field that gives no single reading is listed under
// `unclear` with the plan's words and never guessed.
// PICK (game-plan/ENEMIES-behaviours.md l.80 on, the field Strike): a Strike that names two damage classes gives
// `strikeClasses` (both, in the plan's order) and no `strikeClass`; a Strike that opens with the plan's words of
// no damage gives `noDamage` and no class.
// PICK (game-plan/ENEMIES-elites.md l.286, the Strike of Sunburst Split-Orb; asked by the elites' owner, Dec 3,
// 2026): a Strike whose first sentence names one class and whose field writes a later hit as "<Class> once"
// with another class keeps its `strikeClass` and gains `strikeClasses` (all of them, in the plan's order).
import { parseTsv, cmp } from './util.mjs';

export class AttackCardError extends Error {}

const NUM = '\\d+(?:\\.\\d+)?';
const NUMBER_WORDS = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12 };
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const capital = (w) => w[0].toUpperCase() + w.slice(1);
const NONE = 'none';

/** The vocabulary of pipeline/marks.where.tsv, checked against the plan's sentence of the shapes. */
export function readMarkWords(byPath, planDir, where) {
  const rows = parseTsv(where.text);
  if (rows.header.join('\t') !== 'kind\tname\twords\tshape') throw new AttackCardError(`${where.path}: the header must be kind, name, words, shape`);
  const v = { marks: [], neutral: [], regular: [], elite: [], treatments: [], shapes: null, shapesAt: null, treatmentsAt: null, regularListAt: null, where: where.path };
  const sentenceOf = (file, words, at, n) => {
    const md = byPath.get(`${planDir}/${file}`);
    if (!md) throw new AttackCardError(`${at}: ${planDir}/${file} is not in the plan`);
    const [head, tail = ''] = words.split('<…>');
    const hits = [];
    md.lines.forEach((l, i) => { const a = l.indexOf(head); if (a < 0) return; const b = tail ? l.indexOf(tail, a + head.length) : l.length; if (b < 0) return; hits.push({ file: `${planDir}/${file}`, line: i + 1, text: l.slice(a + head.length, b), whole: l }); });
    if (hits.length !== 1) throw new AttackCardError(`${at}: the words "${head}" stand ${hits.length} times in ${planDir}/${file}, not once (${n})`);
    return hits[0];
  };
  for (const r of rows.rows) {
    const [kind, name, words, shape] = r.cells, at = `${where.path} line ${r.line}`;
    if (!kind || !name || !words) throw new AttackCardError(`${at}: kind, name and words are needed`);
    if (kind === 'shapes') {
      // name = the plan file; words = the sentence's opening and close around the list, "<…>" where the list stands.
      const s = sentenceOf(name, words, at, 'the sentence of the shapes');
      v.shapes = s.text.split(/, | or /).map((w) => w.trim()).filter(Boolean);
      v.shapesAt = { file: s.file, line: s.line, how: `the list between the plan's words "${words.replace('<…>', '" and "')}"` };
    } else if (kind === 'regularList') {
      const s = sentenceOf(name, words, at, 'the list of the cards a regular lays no mark for');
      v.regularList = s.text.replace(/ \([^()]*\)/g, '').split(/, | and /).map((w) => w.trim()).filter(Boolean).map((w) => (w.includes(' in ') ? w.slice(w.lastIndexOf(' in ') + 4) : w));
      v.regularListAt = { file: s.file, line: s.line, how: `the names between the plan's words "${words.replace('<…>', '" and "')}"; a name after " in " is the card's` };
    } else if (kind === 'treatments') {
      const s = sentenceOf(name, words, at, 'the line of the lords\' marks');
      v.treatmentsLine = s.whole.slice(s.whole.indexOf(words.split('<…>')[0]));
      v.treatmentsAt = { file: s.file, line: s.line };
    } else if (kind === 'mark') {
      if (!shape) throw new AttackCardError(`${at}: a mark needs a shape`);
      v.marks.push({ term: name, shape, words: words.split(' | '), at });
    } else if (kind === 'treatment') v.treatments.push({ name, words, at });
    else if (kind === 'neutral' || kind === 'regular' || kind === 'elite') v[kind].push(...words.split(' | ').map((w) => ({ name, words: w, at })));
    else throw new AttackCardError(`${at}: the kind is shapes, regularList, treatments, mark, treatment, neutral, regular or elite`);
  }
  if (!v.shapes || !v.regularList || !v.treatmentsLine) throw new AttackCardError(`${where.path}: the rows shapes, regularList and treatments are needed`);
  for (const m of v.marks) if (!v.shapes.includes(m.shape)) throw new AttackCardError(`${m.at}: the shape "${m.shape}" is not one of the plan's (${v.shapes.join(', ')}: ${v.shapesAt.file}:${v.shapesAt.line})`);
  if (!v.regular.length || !v.elite.length) throw new AttackCardError(`${where.path}: the rows regular and elite are needed`);
  const all = v.marks.flatMap((m) => m.words.map((w) => ({ w, term: m.term, shape: m.shape })));
  v.re = new RegExp(`(?<![A-Za-z-])(${all.map((x) => x.w).sort((a, b) => b.length - a.length || cmp(a, b)).map(esc).join('|')})(?![A-Za-z])`, 'g');
  v.reOne = new RegExp(v.re.source);
  v.termOf = new Map(all.map((x) => [x.w, x]));
  if (v.termOf.size !== all.length) throw new AttackCardError(`${where.path}: a word stands under two marks`);
  return v;
}

const COUNT_WORD = Object.keys(NUMBER_WORDS).flatMap((w) => [w, capital(w)]).join('|');
const JOINS = new Set(['and', 'or', 'then', 'plus', 'with', 'for', 'to', 'of', 'by']), UNITS = new Set(['s', 'L', 'degrees', 'deg']);
/** The count the plan writes before a term: a number word (or a bare whole number) with at most four plain words between, the nearest first. */
function countBefore(text, v) {
  for (let k = 0; k <= 4; k++) {
    const m = new RegExp(`(?:^|[^A-Za-z0-9.-])(${COUNT_WORD}|\\d+)((?: [A-Za-z0-9.'-]+){${k}}) $`).exec(text);
    if (!m) continue;
    const between = m[2].trim().split(' ').filter(Boolean);
    if (between.some((w) => JOINS.has(w)) || v.reOne.test(m[2])) return null;
    if (/^\d+$/.test(m[1]) && between.some((w) => UNITS.has(w) || /^\d/.test(w))) return null;
    return { count: /^\d+$/.test(m[1]) ? Number(m[1]) : NUMBER_WORDS[m[1].toLowerCase()], words: (m[1] + m[2]).trim() };
  }
  return null;
}
/** The marks a text names, in the order of their first place: [{ term, shape, words, count? }]. */
export function marksIn(text, v) {
  const out = new Map();
  for (const m of text.matchAll(v.re)) {
    const x = v.termOf.get(m[1]);
    if (!out.has(x.term)) out.set(x.term, { term: x.term, shape: x.shape, words: [] });
    const o = out.get(x.term);
    if (!o.words.includes(m[1])) o.words.push(m[1]);
    const c = o.count === undefined ? countBefore(text.slice(Math.max(0, m.index - 80), m.index), v) : null;
    if (c) { o.count = c.count; o.countWords = c.words; }
  }
  return [...out.values()];
}
const phrasesIn = (text, list) => [...new Set(list.filter((p) => text.includes(p.words)).map((p) => p.words))];
const summary = (g) => {
  const terms = (l) => l.map((m) => m.term).join(' + ');
  if (g.regularNone) return `${NONE} for a regular; ${[...(g.marks.length ? [terms(g.marks)] : []), `when elite: ${terms(g.eliteMarks)}`].join('; ')}`;
  return g.marks.length ? terms(g.marks) : NONE;
};

/** The ground mark of a text (a Tell, a Mark cell) and, for an enemy card, of the field of the elite's mark. */
function groundMarkOf(tell, eliteField, v) {
  const regularNone = v.regular.some((p) => tell.includes(p.words));
  const neutral = phrasesIn(tell, v.neutral);
  if (!regularNone) { const marks = marksIn(tell, v); return { lays: marks.length > 0, regularNone: false, marks, neutral }; }
  // The sentences that say "the mark when an elite ... uses this move" give the elite's mark; the others the regular's.
  const elite = [], rest = [];
  for (const s of tell.split(/(?<=\.) /)) (v.elite.some((p) => s.toLowerCase().includes(p.words.toLowerCase())) ? elite : rest).push(s);
  const eliteMarks = marksIn([...elite, eliteField ?? ''].join(' '), v), marks = marksIn(rest.join(' '), v);
  return { lays: marks.length > 0 || eliteMarks.length > 0, regularNone: true, laysForRegular: marks.length > 0, marks, eliteMarks, neutral };
}

const WARNING = 'he wind-up is the warning, ';
/** A Strike field that opens by saying the strike does no damage: "No damage.", "0.18 s, zero direct damage.", "No direct harm." */
const NO_DAMAGE = new RegExp(`^(?:${NUM} s, )?(?:zero|no) (?:direct )?(?:damage|harm)\\b`, 'i');
/** A text without its brackets (nested ones too). */
function bare(text) { let t = text; for (;;) { const n = t.replace(/\s*\([^()]*\)/g, ''); if (n === t) return t; t = n; } }

// PICK (game-plan/ENEMIES-behaviours.md l.257, l.268, l.269; asked by the lead for the enemies' owner, Dec 3,
// 2026, 3:45 AM MT): the strike_s of a card that shoots is the body's strike, not the shot's travel. It is the
// time after the plan's words "Source strike", or, where the Strike's first sentence times a travel and the
// Recovery names "the <n> s release pose sequence", that time. A shot's card with neither stays as it read.
const SOURCE_STRIKE = 'Source strike ';
const RELEASE_POSES = 'release pose sequence';
/** The measures every enemy card shares, each from one place of its field, or listed as unclear with the words. */
function commonOfEnemy(card, p, classWords) {
  const out = {}, from = {}, unclear = [];
  const put = (name, value, field, how) => { out[name] = value; from[name] = { file: p.file, line: p.fields[field], field, how }; };
  const first = (field) => (card.fields[field]?.raw ?? '').split(/(?<=\.) /)[0];
  const opens = (field, name) => {
    const raw = card.fields[field]?.raw;
    if (typeof raw !== 'string') return;
    let m = new RegExp(`^(${NUM}) s\\b`).exec(raw);
    if (m) return put(name, Number(m[1]), field, 'the time the field opens with');
    m = new RegExp(`^Up to (${NUM}) s\\b`).exec(raw);
    if (m) { put(name, Number(m[1]), field, 'the time after the field\'s opening words "Up to"'); out[`${name.replace(/_s$/, '')}UpTo`] = true; return; }
    if (name === 'strike_s') {
      // A shot's card: the first sentence times the shot's travel ("5.00 L maximum travel in 0.65 s"), not the
      // body's strike. The strike is what the plan calls the source's strike or its release pose sequence.
      const source = [...raw.matchAll(new RegExp(`${esc(SOURCE_STRIKE)}(${NUM}) s\\b`, 'g'))];
      if (source.length === 1) return put(name, Number(source[0][1]), field, `the time after the field's words "${SOURCE_STRIKE.trim()}" (the first sentence times the shot's travel)`);
      const rec = card.fields.Recovery?.raw ?? '';
      const release = [...rec.matchAll(new RegExp(`after the (${NUM}) s ${esc(RELEASE_POSES)}`, 'g'))];
      if (release.length === 1 && new RegExp(`L (?:maximum travel in|over) (?:${NUM}) s\\b`).test(first(field))) return put(name, Number(release[0][1]), 'Recovery', `the time of "the ... ${RELEASE_POSES}" in the Recovery (the Strike's first sentence times the shot's travel)`);
    }
    const plain = bare(first(field));
    const all = [...plain.matchAll(new RegExp(`(?<![\\d.])(${NUM}) s\\b`, 'g'))];
    if (all.length === 1) return put(name, Number(all[0][1]), field, 'the one time of the field\'s first sentence, its brackets left out');
    if (name === 'tell_s') {
      const w = [...raw.matchAll(new RegExp(`${esc(WARNING)}(${NUM}) s\\b`, 'g'))];
      if (w.length === 1) return put(name, Number(w[0][1]), field, `the time after the field's words "${WARNING}"`);
    }
    unclear.push({ name, field, why: all.length ? `the first sentence holds ${all.length} times` : 'the first sentence holds no time', words: first(field) });
  };
  opens('Tell', 'tell_s'); opens('Strike', 'strike_s'); opens('Recovery', 'recovery_s');
  const when = card.fields.When?.raw ?? '';
  const cool = [...when.matchAll(new RegExp('(?:`cooldown_s` |[Cc]ooldown )' + `(${NUM}) s\\b|(${NUM}) s cooldown\\b`, 'g'))];
  if (cool.length === 1) put('cooldown_s', Number(cool[0][1] ?? cool[0][2]), 'When', 'the one time beside the word cooldown');
  else if (cool.length > 1) unclear.push({ name: 'cooldown_s', field: 'When', why: `${cool.length} times stand beside the word cooldown`, words: when });
  // The damage class of the strike: the one the first sentence names; when it names none, the field may open
  // by saying the strike does no damage (then there is no class), else the one class the whole field names.
  const namesIn = (text) => [...new Set([...text.matchAll(new RegExp(`\\b(${classWords.join('|')})\\b`, 'g'))].map((m) => m[1]))];
  const strike = card.fields.Strike?.raw ?? '';
  const named = namesIn(first('Strike'));
  const several = (list, where) => { out.strikeClass = null; out.strikeClasses = list; unclear.push({ name: 'strikeClass', field: 'Strike', why: `${where} names ${list.length} damage classes`, words: where === 'the first sentence' ? first('Strike') : strike }); };
  if (named.length === 1) put('strikeClass', named[0], 'Strike', 'the one damage class the first sentence names');
  else if (named.length > 1) several(named, 'the first sentence');
  else if (NO_DAMAGE.test(first('Strike'))) { out.strikeClass = null; put('noDamage', true, 'Strike', 'the field opens by saying the strike does no damage'); }
  else {
    const all = namesIn(strike);
    if (all.length === 1) put('strikeClass', all[0], 'Strike', 'the one damage class the field names, after its first sentence');
    else if (all.length > 1) several(all, 'the field');
    else out.strikeClass = null;
  }
  // A strike of one class whose field goes on to a second hit of another class, each written "<Class> once":
  // the class stands as it was and `strikeClasses` holds them all, in the plan's order.
  if (typeof out.strikeClass === 'string') {
    const once = [...new Set([...strike.matchAll(new RegExp(`\\b(${classWords.join('|')}) once\\b`, 'g'))].map((m) => m[1]))];
    if (once.length > 1 && once[0] === out.strikeClass) put('strikeClasses', once, 'Strike', 'the classes the field writes as "<Class> once", in its order; the first is the class of the strike');
  }
  return { common: out, from, unclear };
}

function commonOfKit(card, p, classWords) {
  const out = {}, from = {};
  for (const [field, name] of [['Tell', 'tell_s'], ['Strike', 'strike_s'], ['Recovery', 'recovery_s']]) {
    const f = card.fields[field];
    if (f && typeof f.duration_s === 'number') { out[name] = f.duration_s; from[name] = { file: p.file, line: p.fields[field], field, how: 'the time the field\'s label names' }; }
    else if (field === 'Tell' && f && typeof f.named?.time_s === 'number') { out[name] = f.named.time_s; from[name] = { file: p.file, line: p.fields[field], field, how: 'the one time the field holds (time_s of the kit card\'s named measures)' }; }
  }
  const strike = card.fields.Strike?.raw ?? '';
  const named = [...new Set([...strike.matchAll(new RegExp(`\\b(${classWords.join('|')})\\b`, 'g'))].map((m) => m[1]))];
  out.strikeClass = named.length === 1 ? named[0] : null;
  if (named.length === 1) from.strikeClass = { file: p.file, line: p.fields.Strike, field: 'Strike', how: 'the one damage class the field names' };
  else if (named.length > 1) out.strikeClasses = named;
  return { common: out, from, unclear: [] };
}

/** The treatment of each lord card's mark, from the plan's one line of them: { code: [{ treatment, fx? }] }. */
function lordTreatments(v) {
  const out = {};
  const add = (code, t) => { (out[code] ??= []).push(t); };
  for (const s of v.treatmentsLine.split(/(?<=[.;]) /)) {
    const t = v.treatments.filter((x) => s.includes(x.words));
    if (!t.length) continue;
    if (t.length > 1) throw new AttackCardError(`${v.treatmentsAt.file}:${v.treatmentsAt.line}: the sentence "${s.slice(0, 60)}" holds the words of ${t.length} treatments`);
    // The codes of a group share the FX code in the brackets that close the group; a sentence without brackets has none.
    let rest = s;
    const groups = [];
    for (;;) { const m = /\((FX6-\d+)\)/.exec(rest); if (!m) break; groups.push({ text: rest.slice(0, m.index), fx: m[1] }); rest = rest.slice(m.index + m[0].length); }
    groups.push({ text: rest });
    for (const g of groups) for (const c of g.text.matchAll(/\b([A-Z]\d)\b/g)) add(c[1], { treatment: t[0].name, ...(g.fx ? { fx: g.fx } : {}) });
  }
  return out;
}

export function readAttackCards({ byPath, planDir, settings, settingsProv, enemyCards, enemyProv, kitCards, kitProv, bossCards, bossProv, planTables }, whereMarks, whereCards) {
  const v = readMarkWords(byPath, planDir, whereMarks);
  const rows = parseTsv(whereCards.text);
  if (rows.header.join('\t') !== 'set\tcard\tform\tmark') throw new AttackCardError(`${whereCards.path}: the header must be set, card, form, mark`);
  const rowOf = new Map();
  for (const r of rows.rows) {
    const [set, card, form, mark] = r.cells, at = `${whereCards.path} line ${r.line}`;
    if (!set || !card || !form || !mark) throw new AttackCardError(`${at}: four columns are needed`);
    const k = `${set}\t${card}`;
    if (rowOf.has(k)) throw new AttackCardError(`${at}: the card "${card}" of ${set} stands twice`);
    rowOf.set(k, { form, mark, at, used: false });
  }
  const take = (set, card, at, got) => {
    const r = rowOf.get(`${set}\t${card}`);
    if (!r) throw new AttackCardError(`${at}: the card "${card}" of ${set} has no row in ${whereCards.path} (its mark by the plan's words: ${got})`);
    if (r.mark !== got) throw new AttackCardError(`${at}: the plan's words of "${card}" name the mark "${got}", ${r.at} says "${r.mark}"; the plan's line no longer reads so`);
    r.used = true;
    return r;
  };

  // The words of the damage classes: the settings of the one row that holds the class rally_strike_class names.
  const classSetting = settings.rally_strike_class, classAt = classSetting && settingsProv[String(classSetting.value).toLowerCase()];
  if (!classSetting || classSetting.kind !== 'word' || !classAt) throw new AttackCardError('attack cards: rally_strike_class does not name a damage class that is a setting');
  const classWords = Object.keys(settings).filter((k) => settingsProv[k].file === classAt.file && settingsProv[k].line === classAt.line).map(capital);

  const setOfFile = (file) => file.replace(`${planDir}/ENEMIES-`, '').replace(/\.md$/, '');
  const cards = [], prov = [];
  const eliteLabel = v.elite[0].words;
  const eliteFieldOf = (c) => Object.keys(c.fields).find((k) => k.toLowerCase() === eliteLabel.toLowerCase());

  // 1. The enemy cards: the behaviours, the elites, the lords.
  const treat = lordTreatments(v), treated = new Set();
  enemyCards.cards.forEach((c, i) => {
    if (!c.fields.Tell || !c.fields.Strike) return;
    const p = enemyProv.cards[i], set = setOfFile(c.file), at = `${p.file}:${p.fields.Tell}`;
    const ef = eliteFieldOf(c);
    const g = groundMarkOf(c.fields.Tell.raw, ef ? c.fields[ef].raw : undefined, v);
    const row = take(set, c.heading, at, summary(g));
    const m = commonOfEnemy(c, p, classWords);
    const rec = { set, card: c.heading, file: p.file, form: row.form, groundMark: g, ...m.common, unclear: m.unclear };
    if (set === 'lords') {
      const code = /^([A-Z]\d)\. /.exec(c.heading)?.[1];
      if (!code || !treat[code]) throw new AttackCardError(`${at}: the lord card "${c.heading}" is not named in the line of the lords' marks (${v.treatmentsAt.file}:${v.treatmentsAt.line})`);
      treated.add(code);
      rec.code = code; rec.lordMark = treat[code];
      const neutralOnly = treat[code].every((t) => t.treatment === 'neutral');
      if (neutralOnly === g.lays) throw new AttackCardError(`${at}: "${c.heading}" ${g.lays ? 'names a danger mark' : 'names no danger mark'} and ${v.treatmentsAt.file}:${v.treatmentsAt.line} gives it ${treat[code].map((t) => t.treatment).join(', ')}`);
    }
    cards.push(rec);
    prov.push({ set, card: c.heading, file: p.file, line: p.line, groundMark: { line: p.fields.Tell, field: 'Tell', ...(g.regularNone && ef ? { eliteField: ef, eliteLine: p.fields[ef] } : {}) }, common: m.from, where: row.at });
  });
  const stray = Object.keys(treat).filter((c) => !treated.has(c));
  if (stray.length) throw new AttackCardError(`${v.treatmentsAt.file}:${v.treatmentsAt.line}: the line names ${stray.join(', ')}, no lord card has that code`);
  // The plan's own list of the cards a regular lays no mark for is the list read from the cards.
  {
    const mine = cards.filter((c) => c.groundMark.regularNone).map((c) => c.card), names = [...v.regularList];
    const lone = mine.filter((h) => !names.some((n) => h.startsWith(n))), lost = names.filter((n) => mine.filter((h) => h.startsWith(n)).length !== 1);
    if (lone.length || lost.length) throw new AttackCardError(`${v.regularListAt.file}:${v.regularListAt.line}: the plan's list of ground_mark_for_regular = none (${names.join(', ')}) is not the cards whose Tell says so (${mine.join('; ')})`);
  }

  // 2. The kit cards.
  const kitRec = {};
  for (const code of kitCards.order) {
    const c = kitCards.cards[code], p = kitProv[code], at = `${p.file}:${p.fields.Tell}`;
    const g = groundMarkOf(c.fields.Tell.raw, undefined, v);
    const row = take('kit', code, at, summary(g));
    const m = commonOfKit(c, p, classWords);
    const rec = { set: 'kit', card: code, name: c.name, who: c.who, file: p.file, form: row.form, groundMark: g, ...m.common, unclear: [] };
    kitRec[code] = rec;
    cards.push(rec);
    prov.push({ set: 'kit', card: code, file: p.file, line: p.line, groundMark: { line: p.fields.Tell, field: 'Tell' }, common: m.from, where: row.at });
  }
  const idle = [...rowOf.entries()].filter(([, r]) => !r.used);
  if (idle.length) throw new AttackCardError(`${idle[0][1].at}: no card of the plan is "${idle[0][0].replace('\t', '" of "')}"`);

  // 3. The boss and giant cards of the lands: a boss's attack rows by their kit card; a giant's inherited move
  //    and added attack by the plan's table of the giants.
  const bossesSlug = Object.keys(planTables.values).find((s) => planTables.values[s].file === kitCards.file);
  const giantTable = bossesSlug && planTables.values[bossesSlug].tables.find((t) => t.header[0] === 'Giant' && t.header.length === 3);
  if (!giantTable) throw new AttackCardError(`${kitCards.file}: no table whose first column is Giant`);
  const giantProv = planTables.provenance[bossesSlug].tables[giantTable.id];
  const giants = giantTable.rows.map((r, i) => {
    const words = r[0].replace(/^Giant /, ''), move = r[1].split(':')[0], code = /\(card ([A-Za-z]+\d)\)/.exec(r[2])?.[1];
    const inherited = cards.filter((c) => c.set === 'behaviours' && c.card.startsWith(`Giant ${move},`));
    if (!code || !kitRec[code] || inherited.length !== 1) throw new AttackCardError(`${kitCards.file}:${giantProv.rowLines[i]}: the row "${r[0]}" does not name one inherited card and one kit card`);
    return { words, move, code, inherited: inherited[0], line: giantProv.rowLines[i] };
  });
  const bosses = [], bossesProv = [];
  for (const land of Object.keys(bossCards).sort(cmp)) {
    bossCards[land].forEach((b, i) => {
      const p = bossProv[land][i], attacks = [], lines = [];
      if (b.giantOf) {
        const g = giants.filter((x) => new RegExp(`(^| )${esc(x.words)}( |$)`).test(b.giantOf));
        if (g.length !== 1) throw new AttackCardError(`${p.file}:${p.line}: "${b.name}" is the giant of "${b.giantOf}", which ${g.length} rows of the giants' table name (${kitCards.file}:${giantProv.headerLine})`);
        const k = kitRec[g[0].code], h = g[0].inherited;
        attacks.push({ kind: 'inherited', card: h.card, set: h.set, form: h.form, lays: h.groundMark.lays, marks: h.groundMark.marks.map((m) => m.term) });
        attacks.push({ kind: 'added', kitCard: k.card, name: k.name, form: k.form, lays: k.groundMark.lays, marks: k.groundMark.marks.map((m) => m.term) });
        lines.push({ file: kitCards.file, line: g[0].line, how: 'the giants\' table: the inherited move and the added attack' }, { file: kitCards.file, line: g[0].line, how: 'the giants\' table: the inherited move and the added attack' });
      } else {
        const t = b.tables.find((x) => x.header.includes('Kit card') && x.header.includes('Mark'));
        if (!t) throw new AttackCardError(`${p.file}:${p.line}: the boss card "${b.name}" holds no table of its attacks (columns Kit card and Mark)`);
        const tp = p.tables[b.tables.indexOf(t)];
        t.rows.forEach((r, j) => {
          const at = `${tp.file}:${tp.rowLines[j]}`, code = r['Kit card'].raw.split(/[ ,;(]/)[0];
          const k = kitRec[code];
          if (!k) throw new AttackCardError(`${at}: the kit card "${code}" of "${r.Attack.raw}" is no kit card of ${kitCards.file}`);
          const marks = marksIn(r.Mark.raw, v), terms = marks.map((m) => m.term), kitTerms = k.groundMark.marks.map((m) => m.term);
          // A boss's attack lays a mark as its kit card does; the words of its own Mark cell are kept beside it.
          attacks.push({ kind: 'kit', name: r.Attack.raw, kitCard: code, form: k.form, lays: k.groundMark.lays, marks: kitTerms, ownMarks: terms, ownMarkWords: r.Mark.raw, ownMarksAreTheKitCards: terms.length === kitTerms.length && terms.every((x) => kitTerms.includes(x)) });
          lines.push({ file: tp.file, line: tp.rowLines[j], how: 'the row of the card\'s attack table: Attack, Kit card, Mark' });
        });
      }
      bosses.push({ land, name: b.name, ...(b.role ? { role: b.role } : {}), ...(b.giantOf ? { giantOf: b.giantOf } : {}), file: p.file, attacks });
      bossesProv.push({ land, name: b.name, file: p.file, line: p.line, attacks: lines });
    });
  }

  // The counts M9 must equal (kit/07-QUALITY-BAR.md, M9): the cards with a mark and without, a set at a time.
  const sets = [...new Set(cards.map((c) => c.set))];
  const count = (list) => ({ cards: list.length, withMark: list.filter((c) => c.groundMark.lays).length, withoutMark: list.filter((c) => !c.groundMark.lays).length, noneForARegular: list.filter((c) => c.groundMark.regularNone).length, noneForARegularAtAll: list.filter((c) => c.groundMark.regularNone && !c.groundMark.laysForRegular).length });
  const enemy = cards.filter((c) => c.set !== 'kit');
  const bossAttacks = bosses.flatMap((b) => b.attacks);
  const counts = {
    enemy: count(enemy), kit: count(cards.filter((c) => c.set === 'kit')),
    bySet: Object.fromEntries(sets.map((s) => [s, count(cards.filter((c) => c.set === s))])),
    bosses: { cards: bosses.length, bosses: bosses.filter((b) => !b.giantOf).length, giants: bosses.filter((b) => b.giantOf).length, attacks: bossAttacks.length, attacksWithMark: bossAttacks.filter((a) => a.lays).length, attacksWithoutMark: bossAttacks.filter((a) => !a.lays).length, attackRowsWhoseOwnMarkIsNotTheKitCards: bossAttacks.filter((a) => a.kind === 'kit' && !a.ownMarksAreTheKitCards).length },
  };
  const forms = Object.fromEntries(sets.map((s) => [s, [...new Set(cards.filter((c) => c.set === s).map((c) => c.form))].sort(cmp)]));
  return {
    value: { sets, forms, shapes: v.shapes, terms: v.marks.map((m) => ({ term: m.term, shape: m.shape })), classes: classWords, counts, cards, bosses },
    provenance: {
      how: 'a card\'s mark: the plan\'s terms of pipeline/marks.where.tsv found in the card\'s Tell (an enemy card, a kit card) and, where the Tell says a regular lays none, in the sentences and the field of the elite\'s mark; the form: the row of the card in pipeline/attack-cards.where.tsv, which also holds the mark and stops the build when the plan\'s words give another; a boss\'s attack: its kit card; a giant\'s: the giants\' table',
      marksWhere: v.where, cardsWhere: whereCards.path, shapes: v.shapesAt, regularList: { ...v.regularListAt, names: v.regularList }, lordMarks: v.treatmentsAt,
      strikeClasses: { file: classAt.file, line: classAt.line }, giantsTable: { file: kitCards.file, line: giantProv.headerLine },
      terms: Object.fromEntries(v.marks.map((m) => [m.term, { words: m.words, where: m.at }])), cards: prov, bosses: bossesProv,
    },
    counts: { cards: cards.length, ...Object.fromEntries(sets.map((s) => [s, counts.bySet[s].cards])), bossCards: bosses.length, bossAttacks: bossAttacks.length, withMark: cards.filter((c) => c.groundMark.lays).length, withoutMark: cards.filter((c) => !c.groundMark.lays).length },
    summaryOf: summary,
  };
}
