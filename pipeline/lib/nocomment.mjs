// The code of a file without its comments.
//
// A comment is no reader: a name of the plan that stands only in a comment is read by no line of the code. The
// two lists (pipeline/settings-unread.mjs, pipeline/words-unread.mjs) therefore read the game's code through
// this file. Every letter of a comment becomes a space and every line end stays, so a line keeps its number
// and its length, and a place found in the bare text is the same place in the file.
//
// It reads the marks as the language does, as far as letters can tell: a comment of a line (two strokes; and a
// script's first line that names its runner), a
// comment between its marks, text in single or double quotes, a template with its holes (a hole holds code, and
// may hold a comment or another template), and a pattern of letters between strokes (a stroke opens one where a
// value cannot end: after a sign, an opening bracket, a keyword such as `return`, or at the start). Where the
// marks of a file do not close (a brace, a hole, a template or a comment left open at its end) the reading is
// not trusted: the file is given back whole and `told` is false, so a name in it stays named, the careful side.

/** The words after which a stroke opens a pattern of letters and does not divide. */
const BEFORE_A_PATTERN = new Set(['return', 'typeof', 'case', 'in', 'of', 'delete', 'void', 'throw', 'new', 'else', 'do', 'instanceof', 'yield', 'await']);
const WORD = /[A-Za-z0-9_$]/;
const SIGNS = '(,=:[!&|?{};+-*%<>~^';

/**
 * @param {string} text a file of code (TypeScript or JavaScript)
 * @returns {{ text: string, told: boolean }} the text with each comment as spaces; `told` false where the marks
 *   of the file do not close, and the text is then the file as it is
 */
export function withoutComments(text) {
  const n = text.length, out = text.split('');
  const blank = (from, to) => { for (let k = from; k < to; k += 1) if (out[k] !== '\n' && out[k] !== '\r') out[k] = ' '; };
  const holes = []; // the depth of braces at which each open hole of a template closes
  let depth = 0, i = 0, open = false;
  let last = ''; // what stood before: '' nothing yet, 'value' (a name, a number, a text, a closed bracket), 'sign', or a keyword of BEFORE_A_PATTERN
  const quoted = (q) => { i += 1; while (i < n && text[i] !== q && text[i] !== '\n') i += text[i] === '\\' ? 2 : 1; i += 1; last = 'value'; };
  const template = () => { // from behind the opening mark or a closed hole: to the closing mark, or into a hole
    open = true;
    while (i < n) {
      if (text[i] === '\\') { i += 2; continue; }
      if (text[i] === '`') { i += 1; open = false; last = 'value'; return; }
      if (text[i] === '$' && text[i + 1] === '{') { i += 2; holes.push(depth); depth += 1; open = false; last = 'sign'; return; }
      i += 1;
    }
  };
  const pattern = () => { // from the opening stroke: true and behind its flags where it closes on its line
    let k = i + 1, set = false;
    while (k < n && text[k] !== '\n') {
      if (text[k] === '\\') { k += 2; continue; }
      if (set) { if (text[k] === ']') set = false; } else if (text[k] === '[') set = true; else if (text[k] === '/') break;
      k += 1;
    }
    if (k >= n || text[k] !== '/') return false;
    k += 1;
    while (k < n && /[a-z]/.test(text[k])) k += 1;
    i = k; last = 'value';
    return true;
  };
  if (text.startsWith('#!')) { const end = text.indexOf('\n'), to = end === -1 ? n : end; blank(0, to); i = to; } // the first line of a script names its runner: no code
  while (i < n) {
    const c = text[i], d = text[i + 1];
    if (c === '/' && d === '/') { const end = text.indexOf('\n', i), to = end === -1 ? n : end; blank(i, to); i = to; continue; }
    if (c === '/' && d === '*') { const end = text.indexOf('*/', i + 2); if (end === -1) return { text, told: false }; blank(i, end + 2); i = end + 2; continue; }
    if (c === "'" || c === '"') { quoted(c); continue; }
    if (c === '`') { i += 1; template(); continue; }
    if (c === '/') { if ((last === '' || last === 'sign' || BEFORE_A_PATTERN.has(last)) && pattern()) continue; i += 1; last = 'sign'; continue; }
    if (c === '{') { depth += 1; i += 1; last = 'sign'; continue; }
    if (c === '}') {
      depth -= 1; i += 1; last = 'value';
      if (holes.length && holes[holes.length - 1] === depth) { holes.pop(); template(); }
      continue;
    }
    if (WORD.test(c)) { let k = i + 1; while (k < n && WORD.test(text[k])) k += 1; const word = text.slice(i, k); last = BEFORE_A_PATTERN.has(word) ? word : 'value'; i = k; continue; }
    if (c === ')' || c === ']') { last = 'value'; i += 1; continue; }
    if (last === 'value' && c === '!' && d !== '=') { i += 1; continue; } // `side!`: the value stands, a stroke behind it divides
    if (last === 'value' && (c === '+' || c === '-') && d === c) { i += 2; continue; } // `n++`: the same
    if (SIGNS.includes(c)) { last = 'sign'; i += 1; continue; }
    i += 1; // a space, a line end, a dot, a mark of no weight here
  }
  if (depth !== 0 || holes.length || open) return { text, told: false };
  return { text: out.join(''), told: true };
}

/** Whether a file is read without its comments: the endings whose comments this file knows. */
export const HAS_COMMENTS = /\.(ts|mjs|js)$/;
