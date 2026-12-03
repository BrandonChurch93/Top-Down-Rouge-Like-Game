// The words: every string of game-plan/GAME-PLAN-text.md under its key (LR76), with its line.
// Read the way the plan's own check_text.py reads the key rows: | `key` | `text` | status | room | fills |

const KEY = /^`([a-z][a-z0-9_]*(?:\.[a-z0-9_]+)+)`$/;

export function readWords(path, md) {
  const strings = {}, provenance = {}, rankCards = {}, placeholders = {};
  const notParsed = [];
  const double = [];
  for (const table of md.tables) {
    const h = table.header;
    if (h[0] === 'Placeholder') {
      for (const row of table.rows) {
        const names = [...row.cells[0].matchAll(/`\{([a-z_]+)\}`/g)].map((m) => m[1]);
        const longest = /^`([^`]*)`$/.exec(row.cells[1] ?? '');
        if (!names.length || !longest) { notParsed.push({ name: row.cells[0], file: path, line: row.line, why: 'a placeholder row that is not `{name}` | `longest value`' }); continue; }
        for (const n of names) {
          placeholders[n] = { longest: longest[1] };
          provenance[`{${n}}`] = { file: path, line: row.line, filledFrom: row.cells[2] ?? '' };
        }
      }
      continue;
    }
    if (h[0] !== 'Key') continue;
    for (const row of table.rows) {
      const k = KEY.exec(row.cells[0] ?? '');
      if (!k) { notParsed.push({ name: row.cells[0], file: path, line: row.line, why: 'the first cell is not one key in code marks' }); continue; }
      const key = k[1];
      if (key in strings || key in rankCards) { double.push({ key, file: path, line: row.line }); continue; }
      if (h[1] === 'Text') {
        const t = /^`(.*)`$/.exec(row.cells[1] ?? '');
        const room = /^(\d+(?:\.\d+)?)\/(\d+(?:\.\d+)?)\/(\d+)$/.exec(row.cells[3] ?? '');
        if (!t) { notParsed.push({ name: key, file: path, line: row.line, why: 'the Text cell is not one string in code marks' }); continue; }
        strings[key] = t[1];
        provenance[key] = {
          file: path, line: row.line, section: table.section, status: row.cells[2] ?? '',
          ...(room ? { room: { widthPt: Number(room[1]), sizePt: Number(room[2]), lines: Number(room[3]) } } : { roomText: row.cells[3] ?? '' }),
          fills: row.cells[4] ?? '',
        };
      } else if (h[1] === 'Weapon ID') {
        const raw = row.cells[3] ?? '';
        const lines = raw.split('; ').map((part) => {
          const m = /^`([a-z][a-z0-9_.]*)`(.*)$/.exec(part.trim());
          if (!m) return null;
          const [fillsText, fromText = ''] = m[2].split(' from ');
          const fills = {};
          for (const f of fillsText.matchAll(/([a-z_]+)=([^\s;]+)/g)) fills[f[1]] = /^[+-]?\d+(?:\.\d+)?$/.test(f[2]) ? Number(f[2]) : f[2];
          return { key: m[1], fills, from: [...fromText.matchAll(/`([^`]+)`/g)].map((x) => x[1]), raw: part.trim() };
        });
        if (lines.some((l) => l === null) || !/^\d+$/.test(row.cells[2] ?? '')) { notParsed.push({ name: key, file: path, line: row.line, why: 'a rank card row whose lines are not `key` fills from `setting`' }); continue; }
        rankCards[key] = { weaponId: row.cells[1], rank: Number(row.cells[2]), lines };
        provenance[key] = { file: path, line: row.line, section: table.section };
      } else {
        notParsed.push({ name: key, file: path, line: row.line, why: `a key table with the columns ${h.join(' | ')}` });
      }
    }
  }
  return { strings, rankCards, placeholders, provenance, notParsed, double };
}

/** Key tables of other plan files (their own words, proposed there): Key | Words, New text key | Proposed words. */
export function readOtherWords(path, md, known) {
  const strings = {}, provenance = {}, notParsed = [], differ = [];
  for (const table of md.tables) {
    const h = table.header;
    if (!((h[0] === 'Key' && h[1] === 'Words') || (h[0] === 'New text key' && h[1] === 'Proposed words'))) continue;
    for (const row of table.rows) {
      const k = KEY.exec(row.cells[0] ?? '');
      const t = /^`([^`]*)`$/.exec(row.cells[1] ?? '');
      if (!k || !t) { notParsed.push({ name: row.cells[0], file: path, line: row.line, why: 'not `key` | `words`' }); continue; }
      if (k[1] in known) {
        if (known[k[1]] !== t[1]) differ.push({ key: k[1], file: path, line: row.line, here: t[1], textFile: known[k[1]] });
        continue;
      }
      strings[k[1]] = t[1];
      provenance[k[1]] = { file: path, line: row.line, section: table.section, where: row.cells[2] ?? '' };
    }
  }
  return { strings, provenance, notParsed, differ };
}
