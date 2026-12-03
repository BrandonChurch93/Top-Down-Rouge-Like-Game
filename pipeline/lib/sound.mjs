// The sound events (cues.tsv) and the list of music (music.tsv), each row under its id with its line.
// A column is read as numbers only when every cell of it that is not empty is a plain number.
import { parseTsv } from './util.mjs';

export function readSoundTsv(path, text) {
  const { header, rows } = parseTsv(text);
  const numeric = header.map((_, i) => rows.every((r) => (r.cells[i] ?? '') === '' || /^[+-]?\d+(?:\.\d+)?$/.test(r.cells[i])) && rows.some((r) => (r.cells[i] ?? '') !== ''));
  const out = {}, provenance = {}, problems = [];
  const order = [];
  for (const r of rows) {
    const id = r.cells[0];
    if (!id || id in out || r.cells.length !== header.length) { problems.push({ name: id || '(no id)', file: path, line: r.line, why: !id ? 'no id' : id in out ? 'the id is there twice' : `${r.cells.length} cells, ${header.length} wanted` }); continue; }
    const row = {};
    header.forEach((h, i) => {
      if (i === 0) return;
      const c = r.cells[i];
      row[h] = numeric[i] ? (c === '' ? null : Number(c)) : c;
    });
    out[id] = row;
    order.push(id);
    provenance[id] = { file: path, line: r.line };
  }
  return { rows: out, order, columns: header, numericColumns: header.filter((_, i) => numeric[i]), provenance, problems };
}
