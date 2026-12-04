// How many roles a block of a level may hold (views.roleCaps): the numbers of the two sentences of the plan's
// rule of escalation (game-plan/ENEMIES-behaviours.md, "Escalation": "Keep at most two regular roles in an
// isolated lesson, and under ordinary role mix three roles in an ordinary block, four only in late capstone
// blocks on levels 8 to 10. An event-only flock or fleeing loot target takes one role place while active.").
// The sentences, the names of their numbers and the two kinds of an event's place stand in
// pipeline/role-caps.where.tsv with <w> where the plan writes a number as a word and <n> where it writes
// figures; no number is typed here or there. The build stops by name when a sentence no longer stands once in
// the file, when a word is no number word, or when a kind no longer stands in its sentence. Which starts of a
// run are "late capstone blocks" is not said by the plan and not held here: the view carries the levels and
// the words.
import { parseTsv } from './util.mjs';
import { NUMBER_WORDS } from './views.mjs';

export class RoleCapsError extends Error {}

const HEADER = 'what\tnames\twords\twhy';
const WHATS = ['caps', 'event', 'event kind'];
const MARK = /<w>|<n>/g;
const esc = (t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * @param where { path, text } of pipeline/role-caps.where.tsv
 * @param md { file, lines } of the plan's file of behaviours
 */
export function readRoleCaps(where, md) {
  const { header, rows } = parseTsv(where.text);
  if (header.join('\t') !== HEADER) throw new RoleCapsError(`${where.path}: the header must be ${HEADER.split('\t').join(', ')}`);
  const value = {}, provenance = { file: md.file, where: where.path, how: 'the numbers of two sentences of the plan, each standing once in the file: a number word at <w>, figures at <n>; the names are the rows\' of the where table', names: {} };
  const sentences = {}, kinds = [];
  const set = (name, v, at) => {
    const path = name.split('.');
    if (path.length > 2 || path.some((p) => !/^[A-Za-z][A-Za-z0-9]*$/.test(p))) throw new RoleCapsError(`${at}: "${name}" is no name (a word, or two joined by a dot)`);
    if (path.length === 1) {
      if (name in value) throw new RoleCapsError(`${at}: the name ${name} stands twice`);
      value[name] = v;
    } else {
      const [head, leaf] = path;
      if (head in value && (typeof value[head] !== 'object' || value[head] === null || Array.isArray(value[head]))) throw new RoleCapsError(`${at}: the name ${head} is a number already and cannot hold ${leaf}`);
      value[head] ??= {};
      if (leaf in value[head]) throw new RoleCapsError(`${at}: the name ${name} stands twice`);
      value[head][leaf] = v;
    }
  };
  for (const r of rows) {
    const at = `${where.path}:${r.line}`;
    const [what, names, words, why] = r.cells;
    if (r.cells.length !== header.length || !what || !words || !why) throw new RoleCapsError(`${at}: a row needs ${header.join(', ')} (names may be empty on a row of a kind)`);
    if (!WHATS.includes(what)) throw new RoleCapsError(`${at}: "${what}" is none of ${WHATS.join(', ')}`);
    if (/\d/.test(words)) throw new RoleCapsError(`${at}: the words hold a figure; a number is read from the plan, at <w> or <n>`);
    if (what === 'event kind') {
      if (names) throw new RoleCapsError(`${at}: a row of a kind names no number`);
      if (kinds.some((k) => k.words === words)) throw new RoleCapsError(`${at}: the kind "${words}" stands twice`);
      kinds.push({ words, at });
      continue;
    }
    if (what in sentences) throw new RoleCapsError(`${at}: ${what} stands on two rows`);
    const marks = words.match(MARK) ?? [];
    const list = names.split(',').map((n) => n.trim()).filter(Boolean);
    if (marks.length === 0 || marks.length !== list.length) throw new RoleCapsError(`${at}: the words name ${marks.length} places of a number for ${list.length} names`);
    const re = new RegExp(words.split(MARK).map(esc).map((part, i) => part + (i < marks.length ? (marks[i] === '<w>' ? '([A-Za-z]+)' : '(\\d+(?:\\.\\d+)?)') : '')).join(''), 'g');
    const hits = [];
    md.lines.forEach((l, i) => { for (const m of l.matchAll(re)) hits.push({ line: i + 1, m }); });
    if (hits.length !== 1) throw new RoleCapsError(`${at}: the words "${words}" stand ${hits.length} times in ${md.file}; once is needed`);
    const { line, m } = hits[0];
    list.forEach((name, i) => {
      const raw = m[i + 1];
      let v;
      if (marks[i] === '<w>') {
        if (!Object.hasOwn(NUMBER_WORDS, raw.toLowerCase())) throw new RoleCapsError(`${at}: "${raw}" of ${md.file} line ${line} is no number word`);
        v = NUMBER_WORDS[raw.toLowerCase()];
      } else v = Number(raw);
      if (!Number.isInteger(v) || v < 0) throw new RoleCapsError(`${at}: "${raw}" of ${md.file} line ${line} does not read as a whole number`);
      set(name, v, at);
      provenance.names[name] = { file: md.file, line, raw, how: marks[i] === '<w>' ? `the number word at place ${i + 1} of the sentence` : `the figures at place ${i + 1} of the sentence`, words: m[0], nameIsAPick: why };
    });
    sentences[what] = { words: m[0], line };
  }
  for (const what of ['caps', 'event']) if (!(what in sentences)) throw new RoleCapsError(`${where.path}: no row says the words of ${what}`);
  if (kinds.length === 0) throw new RoleCapsError(`${where.path}: no row says a kind of an event's place`);
  let from = 0;
  for (const k of kinds) {
    const i = sentences.event.words.indexOf(k.words, from);
    if (i < 0) throw new RoleCapsError(`${k.at}: the kind "${k.words}" does not stand, in the rows' order, in the sentence "${sentences.event.words}" of ${md.file} line ${sentences.event.line}`);
    from = i + k.words.length;
  }
  for (const [head, v] of Object.entries(value)) {
    if (typeof v !== 'object') continue;
    if (Object.keys(v).sort().join(',') !== 'from,to') throw new RoleCapsError(`${where.path}: ${head} must hold from and to, it holds ${Object.keys(v).join(', ')}`);
    if (v.from > v.to) throw new RoleCapsError(`${where.path}: ${head} runs from ${v.from} to ${v.to}`);
  }
  if ('eventKinds' in value || 'words' in value) throw new RoleCapsError(`${where.path}: eventKinds and words are the view's own names`);
  value.eventKinds = kinds.map((k) => k.words);
  value.words = { caps: sentences.caps.words, event: sentences.event.words };
  provenance.line = sentences.caps.line;
  provenance.names.eventKinds = { file: md.file, line: sentences.event.line, how: 'the kinds of the where table, each standing in the sentence, in its order', words: sentences.event.words };
  provenance.names.words = { file: md.file, line: sentences.caps.line, how: 'the two sentences as the plan writes them', lines: { caps: sentences.caps.line, event: sentences.event.line } };
  return { value, provenance, counts: { numbers: Object.keys(provenance.names).length - 2, kinds: kinds.length } };
}
