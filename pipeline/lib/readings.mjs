// THE HAND READINGS OF THE SETTINGS THE LIST CANNOT PLACE, AS ROWS THAT ARE CHECKED (pipeline/settings-unread.read.tsv).
// The list of pipeline/settings-unread.mjs is a reading of letters: it cannot see a value that reaches the game by
// the end of its name, through a view, by its place on a card or under another name. Those were read by hand
// (Dec 6, 2026), and a reading by hand is true of the day it was made. Each row therefore names the file, the line
// and the words of the line it stands on, and this reader says at every run whether the line still reads so:
//   stands   the line holds the words
//   moved    the line does not, another line of the file does (the nearest is told)
//   gone     no line of the file holds the words, or the file is not in the tree
//   no setting   the data holds no setting of the row's name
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

export const STANDS = { yes: 'stands', moved: 'moved', gone: 'gone', noSetting: 'no setting' };

const HEADING = ['setting', 'kind', 'file', 'line', 'words', 'by', 'note'];
const NONE = '-';

/** The rows of the file. A row that cannot be read stops by the file's name and the line's number. */
export function readReadings(text, fileName = 'pipeline/settings-unread.read.tsv') {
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
    if (!setting) stop(i, 'no setting is named');
    const k = KINDS.find((x) => x.kind === kind);
    if (!k) stop(i, `the kind "${kind}" is none of ${KINDS.map((x) => x.kind).join(', ')}`);
    if (seen.has(setting)) stop(i, `${setting} has a row already at l.${seen.get(setting)}`);
    if (!by) stop(i, 'no one is named who read it');
    const bare = file === NONE && line === NONE && words === NONE;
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
 * tree, throwing when it is not there. Stops nothing: every row gets its answer and the reason in words.
 */
export function checkReadings(rows, { names, read }) {
  const held = new Set(names), texts = new Map();
  const linesOf = (rel) => {
    if (!texts.has(rel)) { let t = null; try { t = read(rel).split('\n'); } catch { t = null; } texts.set(rel, t); }
    return texts.get(rel);
  };
  return rows.map((r) => {
    if (!held.has(r.setting)) return { ...r, stands: STANDS.noSetting, why: `the data holds no setting ${r.setting}` };
    if (r.file === null) return { ...r, stands: STANDS.yes, why: '' };
    const lines = linesOf(r.file);
    if (lines === null) return { ...r, stands: STANDS.gone, why: `${r.file} is not in the tree` };
    if ((lines[r.line - 1] ?? '').includes(r.words)) return { ...r, stands: STANDS.yes, why: '' };
    let now = null;
    lines.forEach((l, i) => { if (l.includes(r.words) && (now === null || Math.abs(i + 1 - r.line) < Math.abs(now - r.line))) now = i + 1; });
    if (now === null) return { ...r, stands: STANDS.gone, why: `${r.file} holds "${r.words}" on no line (the row read it at l.${r.line})` };
    return { ...r, stands: STANDS.moved, now, why: `${r.file} l.${r.line} no longer reads so; the words stand at l.${now}` };
  });
}
