// THE HAND READINGS OF THE SETTINGS THE LIST CANNOT PLACE, AS ROWS THAT ARE CHECKED (pipeline/settings-unread.read.tsv).
// The list of pipeline/settings-unread.mjs is a reading of letters: it cannot see a value that reaches the game by
// the end of its name, through a view, by its place on a card or under another name. Those were read by hand
// (Dec 6, 2026), and a reading by hand is true of the day it was made. Each row therefore names the file, the line
// and the words of the line it stands on, and this reader says at every run whether the line still reads so:
//   stands   the line holds the words
//   moved    the line does not, another line of the file does (the nearest is told)
//   gone     no line of the file holds the words, or the file is not in the tree
//   no setting   the data holds no setting of the row's name
//   there    (a reading that a file does NOT hold some words) a line of the file holds them now
// A reading that no longer stands stops nothing: it is told in the list, and its row is read again by hand.
// No name, number or word of the game is typed here: the rows carry them, each with its place.

/** The kinds of a reading, in the order the list tells them. `onALine`: the row names a file, a line and its words. */
export const KINDS = [
  { kind: 'read', onALine: true, title: 'read by the game, in a way the list does not see' },
  { kind: 'other', onALine: true, title: 'read under another name' },
  { kind: 'outside', onALine: true, title: "the model's, a test's or a tool's alone" },
  { kind: 'rule', onALine: true, title: 'a rule of words' },
  { kind: 'typed', onALine: true, title: 'typed in code where the data holds the row (a row for its owner)' },
  { kind: 'pick', onALine: true, title: 'not read, by a marked pick or with no effect' },
  { kind: 'unbuilt', onALine: false, title: 'not built' },
  { kind: 'asked', onALine: false, title: 'not found, asked of its owner' },
];

/**
 * The kinds of a reading of the WORDS (pipeline/words-unread.read.tsv: the keys of the text that no file of the game
 * names). `absent`: the row names a file and words that the file does NOT hold, and no line: the reading stands
 * while no line of the file holds them, and is told as "there", with the line, the day one does.
 */
export const WORD_KINDS = [
  { kind: 'shown', onALine: true, title: 'shown by the game, in a way the list does not see' },
  { kind: 'other', onALine: true, title: 'its words shown under another key' },
  { kind: 'plan', onALine: true, title: "not shown, by the plan's own line" },
  { kind: 'moment', onALine: false, absent: true, title: 'its moment of the composed screens is not carried by the game' },
  { kind: 'pick', onALine: true, title: 'not shown, by a marked pick' },
  { kind: 'unbuilt', onALine: false, title: 'not built' },
  { kind: 'asked', onALine: false, title: 'not found, asked of its owner' },
];

/**
 * The kinds of a reading of the OFFERS (pipeline/data-unread.read.tsv: the views and the exports of the data that
 * no file of the game takes). A row names a view as `views.<name>` and an export by its name.
 */
export const OFFER_KINDS = [
  { kind: 'read', onALine: true, title: 'read by the game by a way of its own, past this door' },
  { kind: 'outside', onALine: true, title: "the model's, a test's or a tool's alone" },
  { kind: 'typed', onALine: true, title: "typed in the game's code, where the data gives it" },
  { kind: 'pick', onALine: true, title: 'not read, by a marked pick' },
  { kind: 'unbuilt', onALine: false, title: 'not built' },
  { kind: 'asked', onALine: false, title: 'not found, asked of its owner' },
];

export const STANDS = { yes: 'stands', moved: 'moved', gone: 'gone', there: 'there', noSetting: 'no setting' };

const CELLS = ['kind', 'file', 'line', 'words', 'by', 'note'];
const NONE = '-';

/**
 * The rows of the file. A row that cannot be read stops by the file's name and the line's number.
 * `first`: the word of the heading's first cell (what a row names: a setting, or a key of the text); `kinds`: the
 * kinds the file may hold. A row's name is carried as `setting` whichever it is.
 */
export function readReadings(text, fileName = 'pipeline/settings-unread.read.tsv', { first = 'setting', kinds: KINDS_OF = KINDS } = {}) {
  const HEADING = [first, ...CELLS];
  const lines = text.split('\n');
  const stop = (i, msg) => { throw new Error(`${fileName} l.${i + 1}: ${msg}`); };
  if ((lines[0] ?? '') !== HEADING.join('\t')) stop(0, `the heading reads "${lines[0] ?? ''}" and not "${HEADING.join(' | ')}" (tabs between)`);
  const rows = [], seen = new Map();
  for (let i = 1; i < lines.length; i++) {
    const raw = lines[i];
    if (raw.trim() === '' || raw.startsWith('#')) continue;
    const cells = raw.split('\t');
    if (cells.length !== HEADING.length) stop(i, `${cells.length} cells where ${HEADING.length} stand in the heading`);
    const [setting, kind, file, line, words, by, note] = cells.map((c) => c.trim());
    if (!setting) stop(i, `no ${first} is named`);
    const k = KINDS_OF.find((x) => x.kind === kind);
    if (!k) stop(i, `the kind "${kind}" is none of ${KINDS_OF.map((x) => x.kind).join(', ')}`);
    if (seen.has(setting)) stop(i, `${setting} has a row already at l.${seen.get(setting)}`);
    if (!by) stop(i, 'no one is named who read it');
    const bare = file === NONE && line === NONE && words === NONE;
    if (k.absent) {
      if (!file || file === NONE || line !== NONE || !words || words === NONE) stop(i, `the kind "${kind}" reads that a file does not hold the words: the file, "${NONE}" for the line, and the words`);
      seen.set(setting, i + 1);
      rows.push({ setting, kind, file, line: null, words, by, note, at: i + 1, absent: true });
      continue;
    }
    if (k.onALine) {
      if (bare || !file || file === NONE || !words || words === NONE) stop(i, `the kind "${kind}" stands on a line: a file, a line and the words of the line`);
      if (!/^[1-9]\d*$/.test(line)) stop(i, `the line "${line}" is no whole number from 1 on`);
    } else if (!bare) stop(i, `the kind "${kind}" names no line: "${NONE}" for the file, the line and the words`);
    seen.set(setting, i + 1);
    rows.push({ setting, kind, file: k.onALine ? file : null, line: k.onALine ? Number(line) : null, words: k.onALine ? words : null, by, note, at: i + 1 });
  }
  return rows;
}

/**
 * Whether each reading still stands. `names`: the settings the data holds. `read(rel)`: the text of a file of the
 * tree, throwing when it is not there. `what`: the word for what a row names. Stops nothing: every row gets its
 * answer and the reason in words.
 */
export function checkReadings(rows, { names, read, what = 'setting' }) {
  const held = new Set(names), texts = new Map();
  const linesOf = (rel) => {
    if (!texts.has(rel)) { let t = null; try { t = read(rel).split('\n'); } catch { t = null; } texts.set(rel, t); }
    return texts.get(rel);
  };
  return rows.map((r) => {
    if (!held.has(r.setting)) return { ...r, stands: STANDS.noSetting, why: `the data holds no ${what} ${r.setting}` };
    if (r.file === null) return { ...r, stands: STANDS.yes, why: '' };
    const lines = linesOf(r.file);
    if (lines === null) return { ...r, stands: STANDS.gone, why: `${r.file} is not in the tree` };
    if (r.absent) {
      const at = lines.findIndex((l) => l.includes(r.words));
      return at === -1 ? { ...r, stands: STANDS.yes, why: '' } : { ...r, stands: STANDS.there, now: at + 1, why: `${r.file} l.${at + 1} holds "${r.words}" now` };
    }
    if ((lines[r.line - 1] ?? '').includes(r.words)) return { ...r, stands: STANDS.yes, why: '' };
    let now = null;
    lines.forEach((l, i) => { if (l.includes(r.words) && (now === null || Math.abs(i + 1 - r.line) < Math.abs(now - r.line))) now = i + 1; });
    if (now === null) return { ...r, stands: STANDS.gone, why: `${r.file} holds "${r.words}" on no line (the row read it at l.${r.line})` };
    return { ...r, stands: STANDS.moved, now, why: `${r.file} l.${r.line} no longer reads so; the words stand at l.${now}` };
  });
}
