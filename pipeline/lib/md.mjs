// Reads a Markdown plan file: its headings and its pipe tables, each row with its line number.
// A cell is cut the way the plan's own check scripts cut it (strip the outer pipes, split on "|", trim),
// except that a pipe inside a code span (`...`) or after a backslash does not cut.

export function splitRow(line) {
  let s = line.trim();
  if (s.startsWith('|')) s = s.slice(1);
  if (s.endsWith('|') && !s.endsWith('\\|')) s = s.slice(0, -1);
  const cells = [];
  let cur = '';
  let inCode = false;
  for (let i = 0; i < s.length; i++) {
    const ch = s[i];
    if (ch === '`') { inCode = !inCode; cur += ch; continue; }
    if (ch === '\\' && s[i + 1] === '|') { cur += '\\|'; i++; continue; }
    if (ch === '|' && !inCode) { cells.push(cur.trim()); cur = ''; continue; }
    cur += ch;
  }
  cells.push(cur.trim());
  return cells;
}

/** The plain cut of the check scripts: s.strip("|").split("|"), each stripped. */
export function splitRowPlain(line) {
  return line.trim().replace(/^\|+/, '').replace(/\|+$/, '').split('|').map((c) => c.trim());
}

const SEPARATOR = /^\|\s*:?-{1,}:?\s*(\|\s*:?-{1,}:?\s*)*\|?\s*$/;

export function parseMd(text) {
  const lines = text.split('\n');
  const headings = [];
  const tables = [];
  const stack = [];
  let inFence = false;
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (/^\s*```/.test(line)) { inFence = !inFence; continue; }
    if (inFence) continue;
    const h = /^(#{1,6}) (.*)$/.exec(line);
    if (h) {
      const level = h[1].length;
      while (stack.length && stack[stack.length - 1].level >= level) stack.pop();
      const heading = { line: i + 1, level, text: h[2].trim() };
      stack.push(heading);
      headings.push(heading);
      continue;
    }
    if (line.startsWith('|') && i + 1 < lines.length && SEPARATOR.test(lines[i + 1])) {
      const table = {
        line: i + 1,
        section: stack.map((x) => x.text),
        sectionLine: stack.length ? stack[stack.length - 1].line : 0,
        header: splitRow(line),
        rows: [],
      };
      let j = i + 2;
      while (j < lines.length && lines[j].startsWith('|')) {
        table.rows.push({ line: j + 1, cells: splitRow(lines[j]), text: lines[j] });
        j++;
      }
      tables.push(table);
      i = j - 1;
    }
  }
  return { lines, headings, tables };
}
