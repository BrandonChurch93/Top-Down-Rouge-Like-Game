// Reads one value cell of a setting table. It never guesses: a cell that is not one of the shapes
// below is kept as the plan's own text, kind "text", and goes on the "not parsed" list.
//
// Shapes read:
//   number            12   0.35   -3   250,000 (commas between groups of three digits, no space)   17/3 (a fraction)
//   number with unit  0.50 s   15%   1.50 x   20 percentage points   (one number, then words with no digit)
//   list              1, 2, 3     (1, 2, 3)     (no, no, yes)     a / b / c
//   boolean           yes  no
//   word              auto  last_input  on  off   (one bare word: an enum value, kept as a string)
//   range             12 to 20
//   colour            #141018
//   map               1: 80%, 3: 17%, 5: 3%
//   pointer           `game-plan/FILE.md` (the row points at its owner and holds no value)

const NUM = /^[+-]?\d+(?:\.\d+)?$/;
const THOUSANDS = /^[+-]?\d{1,3}(?:,\d{3})+(?:\.\d+)?$/;
const NUM_ANY = /[+-]?\d+(?:,\d{3})*(?:\.\d+)?/g;

export function readNumber(s) {
  if (NUM.test(s)) return Number(s);
  if (THOUSANDS.test(s)) return Number(s.replace(/,/g, ''));
  return null;
}

/** Split on a separator, never inside round brackets or code spans. */
export function splitTop(s, sep) {
  const out = [];
  let depth = 0, inCode = false, cur = '';
  for (let i = 0; i < s.length; i++) {
    const ch = s[i];
    if (ch === '`') inCode = !inCode;
    else if (!inCode && ch === '(') depth++;
    else if (!inCode && ch === ')') depth = Math.max(0, depth - 1);
    if (!inCode && depth === 0 && s.startsWith(sep, i)) { out.push(cur); cur = ''; i += sep.length - 1; continue; }
    cur += ch;
  }
  out.push(cur);
  return out.map((x) => x.trim());
}

function scalar(s) {
  const n = readNumber(s);
  if (n !== null) return { kind: 'number', value: n };
  const frac = /^(\d+)\/(\d+)$/.exec(s);
  if (frac && Number(frac[2]) !== 0) return { kind: 'number', value: Number(frac[1]) / Number(frac[2]), fraction: [Number(frac[1]), Number(frac[2])] };
  const withUnit = /^([+-]?\d+(?:\.\d+)?|[+-]?\d{1,3}(?:,\d{3})+)\s*([^\d,;()`]+)$/.exec(s);
  if (withUnit) return { kind: 'number', value: readNumber(withUnit[1]), unitInValue: withUnit[2].trim() };
  if (s === 'yes') return { kind: 'boolean', value: true };
  if (s === 'no') return { kind: 'boolean', value: false };
  if (/^[A-Za-z][A-Za-z0-9_]*$/.test(s)) return { kind: 'word', value: s };
  return null;
}

function list(items, shape) {
  const parts = items.map(scalar);
  if (parts.some((p) => p === null)) return null;
  const kinds = new Set(parts.map((p) => p.kind));
  if (kinds.size !== 1) return null;
  const out = { kind: 'list', of: parts[0].kind, shape, value: parts.map((p) => p.value) };
  const units = parts.map((p) => p.unitInValue ?? null);
  if (units.some((u) => u !== null)) out.unitsInValue = units;
  return out;
}

export function parseValue(rawIn) {
  const raw = rawIn.trim();
  const base = { raw };
  const done = (o) => Object.assign(base, o);
  if (raw === '') return done({ kind: 'empty', value: null, parsed: false });
  const pointer = /^`((?:game-plan\/)?[A-Za-z0-9_\-/]+\.md)`$/.exec(raw);
  if (pointer) return done({ kind: 'pointer', value: null, pointsTo: pointer[1], parsed: false });
  const one = scalar(raw);
  if (one) return done({ ...one, parsed: true });
  const range = /^([+-]?\d+(?:\.\d+)?) to ([+-]?\d+(?:\.\d+)?)$/.exec(raw);
  if (range) return done({ kind: 'range', value: { from: Number(range[1]), to: Number(range[2]) }, parsed: true });
  const paren = /^\(([^()]*)\)$/.exec(raw);
  if (paren) {
    const l = list(splitTop(paren[1], paren[1].includes(', ') ? ', ' : ','), 'tuple');
    if (l) return done({ ...l, parsed: true });
  } else {
    if (raw.includes(', ')) {
      const l = list(splitTop(raw, ', '), 'commas');
      if (l && l.of === 'number') return done({ ...l, parsed: true });
    }
    if (raw.includes(' / ')) {
      const l = list(splitTop(raw, ' / '), 'slashes');
      if (l && l.of === 'number') return done({ ...l, parsed: true });
    }
  }
  if (/^#[0-9A-Fa-f]{6}$/.test(raw)) return done({ kind: 'colour', value: raw, parsed: true });
  if (raw.includes(': ')) {
    const pairs = splitTop(raw, ', ').map((x) => /^([A-Za-z0-9_]+): ([+-]?\d+(?:\.\d+)?)(%?)$/.exec(x));
    if (pairs.every((m) => m) && new Set(pairs.map((m) => m[3])).size === 1) {
      const value = {};
      for (const m of pairs) value[m[1]] = Number(m[2]);
      return done({ kind: 'map', value, ...(pairs[0][3] ? { unitInValue: '%' } : {}), parsed: true });
    }
  }
  // Not one of the shapes: the plan's text stands, with every number found in it, in order.
  const numbers = (raw.match(NUM_ANY) ?? []).map((x) => Number(x.replace(/,/g, '')));
  return done({ kind: 'text', value: null, numbers, parsed: false });
}

/** The first number of a cell, as check_build.py's find_setting reads it. null when the cell does not begin with one. */
export function leadingNumber(raw) {
  const m = /^\(?\s*([+-]?\d+(?:\.\d+)?)/.exec(raw.trim());
  return m ? Number(m[1]) : null;
}
