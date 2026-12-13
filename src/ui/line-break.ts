// Where the lines of a word end, by the record's own rules: a port of research/round7/compose/dk/measure.py
// (l.184 to l.790: _wrap_ends, _glue, _lay, sentence_break, _sentence_lines, ends_little, _name_cuts,
// _whole_hyphens, _trials, _turn, _even, _even_ways, by_sentence, line_cap, broken, _broken) and of the path
// research/round7/compose/compose.py takes to it (text_html l.931, glue_last l.801, the room l.1373). The lead's
// ruling of Dec 3, 2026, 12:14 PM MT, step 2: "YES, yours, in a new file of your own, src/ui/line-break.ts".
// The proof is tests/ui/line-break.test.ts: the record's lines of every string of the carried layouts that
// stands on two lines (tests/ui/breaks/record-lines.json, made by the record's tool), every row equal here.
//
// Pure: no clock, no window, nothing of pixi. The widths are the table's (src/ui/face-widths.json through
// own-words.ts `lineMeasure`); until the table has come the answer is null and the page wraps as it did.
// No word and no number of the game is typed here: the rules are src/data/ui/rules.json, the styles
// src/data/ui/styles.json, the names the catalogue's, and the two lists the record's code holds in itself (the
// little words, the keys marked "each sentence starts a line") are the data's `views.lineBreakRules`, made from
// the record by the data's maker (DV27; the lead's ruling of Dec 3, 2026, 1:58 PM MT).
import { catalogue, relics, strings, views } from '../data/index';
import rules from '../data/ui/rules.json';
import styles from '../data/ui/styles.json';
import type { LayoutElement, LayoutFile } from './layouts';
import namePlateRooms from './name-plates.json';
import { LINE_HEIGHT, NBSP, WJ, breaks, clean, lineMeasure, linesBy, over } from './own-words';
import { sizeAt } from './text-size';

/** A line and its width, in the layout's units. */
type Line = [string, number];
/** The words for a browser (a line feed at each forced line end) and their lines. */
type Laid = [string, Line[]];
/** The width of one line; `hangs` when a space that hangs follows it (dk/measure.py _w). */
type Measure = (line: string, hangs?: boolean) => number;

/** What the record's element may carry beside the page's own type (research/round7/compose/SCHEMA.md). */
type Told = LayoutElement & { break?: string; hl?: string[]; tracking_em?: number; weight?: number; fixed_size?: boolean; padlock?: boolean };

interface Shape { scale?: number; tab_label_inset?: number; sizes: { stepper: { h: number } }; gap_min?: number; design_box?: number[]; pt?: number[] }
const R = rules as unknown as {
  pair_last_word?: boolean | string; sentence_first?: boolean; sentence_even?: boolean; sentence_line_more?: boolean;
  separator_dot_rule?: boolean; hyphen_whole?: boolean; label_inset_pt: number; tab_label_inset_pt: number;
  shapes: Record<string, Shape | undefined>;
};
const S = styles as unknown as {
  styles: Record<string, { scales?: boolean } | undefined>;
  states?: Record<string, { padlock?: boolean } | string | undefined>;
};

/** compose.py l.26: the controls whose label keeps the plate's inset. */
const PAD_ROLES: readonly string[] = ['primary', 'secondary', 'tab', 'small', 'chip', 'field'];
/** dk/measure.py LITTLE: the little words a line does not end on, where a way without it holds. */
const LITTLE: ReadonlySet<string> = new Set(views.lineBreakRules.little);

const DOTS = '\u2022\u00b7';
const SP = ' ' + NBSP;
const DASHES = '-\u2013\u2014';
/** dk/measure.py _DOT: the separator dot, a bullet or a middle dot with a space or a no-break space each side. */
const DOT = /([ \u00a0][\u2022\u00b7][ \u00a0])/;
/** dk/measure.py _SENT: a sentence's end before a blank. */
const SENT = /[.?!]["\u201d\u2019)]?(?= )/;
const SENT_ALL = /[.?!]["\u201d\u2019)]?(?= )/g;
const SENT_END = /[.?!]["\u201d\u2019)]?$/;
/** dk/measure.py _NAME_END: a word that ends on a comma, a semicolon or a colon closes a name as a sentence end does. */
const NAME_END = /[.?!,;:]["\u201d\u2019)]?$/;

const plain = (s: string): string => s.split(NBSP).join(' ');
const glued = (s: string): string => s.split(' ').join(NBSP);
const bare = (s: string): string => s.split(WJ).join('');
const same = (a: readonly string[], b: readonly string[]): boolean => a.length === b.length && a.every((x, i) => x === b[i]);
const rfind = (t: string, c: string, end: number): number => (end <= 0 ? -1 : t.lastIndexOf(c, end - 1));
const sentenceEnds = (t: string): number[] => [...t.matchAll(SENT_ALL)].map((m) => m.index + m[0].length);
/** P2C-61 (g): a separator dot right after a forced line end is not drawn. */
const lessDot = (p: string): string => (p.length > 2 && DOTS.includes(p[0]!) && SP.includes(p[1]!) ? p.slice(2) : p);
/** The word begins with a capital letter: its first letter or figure is one. */
const capital = (x: string): boolean => /^\p{Lu}/u.test([...x].find((c) => /[\p{L}\p{N}]/u.test(c)) ?? '');

/** The record's tool would have raised here; compose.py then draws the words as they are. */
class NotMade extends Error {}

// ---------- the names of the catalogue (dk/strings.py `names`, l.1055)

/** Every shown name the record's `names` holds: the catalogue's tables, the lands' headings, the relics, the mutation stages. */
export function catalogueNames(): string[] {
  const out = new Set<string>();
  for (const [heading, group] of Object.entries(catalogue)) {
    const land = /(?:^| )LA\d+: (.+)$/.exec(heading);
    if (land) out.add(land[1]!);
    const low = group.header.map((h) => h.toLowerCase());
    const pairs: Array<[string, string]> = [];
    low.forEach((h, j) => {
      // dk/strings.py l.1083: an id column is "id" or ends in " id" (the reward's is not one); its name is the next column with "name" in it.
      if (!(h === 'id' || (h.endsWith(' id') && h !== 'reward id'))) return;
      const k = low.findIndex((n, q) => q > j && n.includes('name'));
      if (k >= 0) pairs.push([group.header[j]!, group.header[k]!]);
    });
    for (const row of Object.values(group.items as Record<string, Record<string, { raw?: string } | undefined>>)) {
      for (const [id, name] of pairs) {
        const n = (row[name]?.raw ?? '').replace(/^`+|`+$/g, '').trim();
        // the table's own id is the row's key, not a cell of it; a second id (an evolved weapon's) is a cell
        if ((id === group.idColumn || (row[id]?.raw ?? '') !== '') && n !== '') out.add(n);
      }
    }
  }
  for (const id of relics.order) out.add(relics.items[id].name);
  for (const [key, text] of Object.entries(strings as Record<string, string>)) if (/^card\.mutation\.mutation_[a-z0-9_]+\.name$/.test(key)) out.add(text);
  return [...out].map((n) => plain(n).trim()).filter((n) => n !== '');
}

/** One pattern for a set of names, the longest first; null where the set is empty. It is tried at a place only (sticky): `spans` walks the text. */
function patternOf(names: string[]): RegExp | null {
  const sorted = [...new Set(names)].sort((a, b) => b.length - a.length || (a < b ? -1 : a > b ? 1 : 0));
  if (sorted.length === 0) return null;
  return new RegExp('(?:' + sorted.map((n) => n.replace(/[.*+?^${}()|[\]\\\-]/g, '\\$&')).join('|') + ')(?![A-Za-z0-9])', 'y');
}

/** Python's finditer of `(?<![A-Za-z0-9])(?:names)(?![A-Za-z0-9])`: the spans [start, end) of the names in the text, left to right, none over another. */
function spans(pattern: RegExp, text: string): Array<[number, number]> {
  const out: Array<[number, number]> = [];
  let at = 0;
  while (at < text.length) {
    if (at > 0 && /[A-Za-z0-9]/.test(text[at - 1]!)) { at += 1; continue; }
    pattern.lastIndex = at;
    const m = pattern.exec(text);
    if (m === null || m[0].length === 0) { at += 1; continue; }
    out.push([at, at + m[0].length]);
    at += m[0].length;
  }
  return out;
}

let named: { many: RegExp | null; hyphened: RegExp | null } | null = null;
function names(): { many: RegExp | null; hyphened: RegExp | null } {
  if (named === null) {
    const all = catalogueNames();
    named = { many: patternOf(all.filter((n) => n.includes(' '))), hyphened: patternOf(all.filter((n) => /[A-Za-z]-[A-Za-z]/.test(n))) };
  }
  return named;
}

let markedWords: Set<string> | null = null;
/** dk/measure.py _marked: do the words carry the mark "each sentence starts a line" (dk/strings.py sentence_lines)? */
function marked(t: string): boolean {
  if (markedWords === null) {
    markedWords = new Set();
    for (const key of views.lineBreakRules.sentenceKeys) { const text = (strings as Record<string, string>)[key]; if (text !== undefined) markedWords.add(text); }
  }
  return markedWords.has(bare(plain(t)));
}

// ---------- the breaker (dk/measure.py l.184 to l.269)

/** dk/measure.py _wrap_ends: [line, width, where the next line starts] for cleaned words: what a browser does with them and no help. */
function wrapEnds(t: string, w: Measure, room: number): Array<[string, number, number]> {
  if (t === '') return [['', 0, 0]];
  const out: Array<[string, number, number]> = [];
  const stops = [...breaks(t), t.length];
  let start = 0;
  while (start < t.length) {
    let best: [string, number, number] | null = null;
    for (const e of stops) {
      if (e <= start) continue;
      const line = t.slice(start, e).replace(/ +$/, '');
      const width = w(line, line.length < e - start);
      const wide = over(width, room);
      if (best === null || !wide) best = [line, width, e];          // one word wider than the line stays whole
      if (wide) break;
    }
    out.push(best!);
    start = best![2];
  }
  return out;
}

const wrap = (t: string, w: Measure, room: number): Line[] => wrapEnds(t, w, room).map(([l, x]) => [l, x]);

const oneWord = (line: string): boolean => { const l = line.replace(/^ +| +$/g, ''); return l !== '' && !l.includes(' ') && !l.includes(NBSP); };

// PICK J103 (LR512 (6): "the word before comes down with it, and the line count never changes"; the keeper's row
// O3548): the paired words are wrapped as the record wraps them, so a text whose pair is narrower than its plain
// words by the face's kerning may stand on ONE LINE FEWER than its plain words fall on (one name of the catalogue,
// whole on one line in the room of an item's name on the Pause's build list). The count is never more; the lone
// last word is gone; the painter draws the paired line (pick J94). Held by tests/ui/told-count-glued.test.ts. To
// undo: hand `t` back here where `lw` is of fewer lines than `wrap(t, w, room)`.
/** dk/measure.py _glue (G2R-13 point 41, P2C-114 (a), P2C-193): a no-break space for the last space, where the last two words hold one line. */
function glue(t: string, w: Measure, room: number): string {
  const i = t.lastIndexOf(' ');
  if (i < 0) return t;
  if (t.slice(i + 1).includes(NBSP)) return t;
  let j = rfind(t, ' ', i);
  let out = t.slice(0, i) + NBSP + t.slice(i + 1);
  if (i > 0 && DASHES.includes(t[i - 1]!)) {
    if (j < 0 || j !== i - 2) return t;
    out = out.slice(0, j) + NBSP + out.slice(j + 1);
    j = rfind(t, ' ', j);
  }
  if (over(w(out.slice(j + 1)), room)) return t;
  const lw = wrap(out, w, room);
  if (lw.length >= 3 && oneWord(lw[lw.length - 2]![0])) return t;          // P2C-193: no hole in the middle of a longer paragraph
  return out;
}

/** dk/measure.py _lay: the breaker's lines, and P2C-61 (g) on top: a line never begins or ends with the separator dot. */
function lay(t: string, w: Measure, room: number, pair = false): Laid {
  const rows: string[] = [];
  let rest = t;
  for (;;) {
    const g = pair ? glue(rest, w, room) : rest;
    let cut: [number, number] | null = null;
    if (DOT.test(rest)) {
      if (pair) {
        const one = wrap(rest, w, room);
        if (one.length === 1 && !over(one[0]![1], room)) { rows.push(rest); break; }
      }
      for (const [, , e] of wrapEnds(g, w, room).slice(0, -1)) {
        if (g[e - 1] !== ' ') continue;
        if (e - 3 > 0 && DOTS.includes(g[e - 2]!) && SP.includes(g[e - 3]!)) { cut = [e - 3, e]; break; }
        if (e + 2 < g.length && DOTS.includes(g[e]!) && SP.includes(g[e + 1]!) && e - 1 > 0) { cut = [e - 1, e + 2]; break; }
      }
    }
    if (cut === null) { rows.push(g); break; }
    const head = rest.slice(0, cut[0]);
    rows.push(pair ? glue(head, w, room) : head);
    rest = rest.slice(cut[1]);
  }
  return [rows.join('\n'), rows.flatMap((r) => wrap(r, w, room))];
}

const plainLaid = (r: Laid): Laid => [r[0], r[1].map(([l, x]) => [plain(l), x])];

// ---------- the sentence's end (dk/measure.py l.286 to l.349)

/** dk/measure.py sentence_break and _sentence_lines: the words glued so that a browser breaks at the sentence end alone; null where the breaker's lines stand. */
function sentenceBreak(t: string, w: Measure, room: number): string | null {
  const n = lay(t, w, room)[1].length;
  if (n > 2) {
    let parts: string[] = [];
    let i = 0;
    for (const e of sentenceEnds(t)) { parts.push(t.slice(i, e)); i = e + 1; }
    if (i < t.length) parts.push(t.slice(i));
    if (parts.length !== n) return null;
    const g = parts.map(glued).join(' ');
    parts = parts.map(lessDot);
    if (parts.some((p) => over(Math.max(w(clean(glued(p))), w(clean(p))), room))) return null;
    const [words, got] = lay(g, w, room);
    return same(got.map(([l]) => plain(l)), parts.map(plain)) ? words : null;          // a hyphen inside a sentence lets the browser pull a piece of it up
  }
  if (n !== 2) return null;
  let best: { wa: number; wb: number; g: string } | null = null;
  for (const e of sentenceEnds(t)) {
    const a = t.slice(0, e);
    let b = t.slice(e + 1);
    if (b === '') continue;
    const ga = glued(a);
    let gb = glued(b);
    const g = ga + ' ' + gb;
    if (b.length > 2 && DOTS.includes(b[0]!) && SP.includes(b[1]!)) { b = b.slice(2); gb = gb.slice(2); }
    const wa = Math.max(w(clean(ga)), w(clean(a)));
    const wb = Math.max(w(clean(gb)), w(clean(b)));
    if (over(wa, room) || over(wb, room)) continue;
    const [words, got] = lay(g, w, room);
    if (!same(got.map(([l]) => plain(l)), [plain(a), plain(b)])) continue;
    if (best === null || Math.abs(wa - wb) < Math.abs(best.wa - best.wb)) best = { wa, wb, g: words };
  }
  return best === null ? null : best.g;
}

// ---------- the line rule and the names (dk/measure.py l.352 to l.455)

/** dk/measure.py ends_little: does the line end on a little word (the word alone, in any case; not one a no-break space joins to the word before)? */
function endsLittle(line: string): boolean {
  const word = line.slice(line.lastIndexOf(' ') + 1);
  return !word.includes(NBSP) && LITTLE.has(bare(word).toLowerCase());
}

/** dk/measure.py _name_cuts: for each word, would a line that begins with it part a name? [two capitals, or inside one name of the catalogue]. */
function nameCuts(tok: readonly string[]): [boolean[], boolean[]] {
  const k = tok.length;
  const up = tok.map(capital);
  const two = tok.map((_, i) => i > 0 && up[i - 1]! && up[i]! && !NAME_END.test(tok[i - 1]!));
  const whole = [...two];
  const pattern = names().many;
  if (pattern !== null && k > 1) {
    const tk = tok.map(bare);
    const flat = plain(tk.join(' '));
    const at: number[] = [];
    tk.forEach((x, i) => { for (let c = 0; c <= x.length; c++) at.push(i); });
    for (const [from, to] of spans(pattern, flat)) for (let i = at[from]! + 1; i <= at[to - 1]!; i++) whole[i] = true;
  }
  return [two, whole];
}

/** dk/measure.py _whole_hyphens: a word joiner after each hyphen between two letters inside a name of the catalogue. */
function wholeHyphens(t: string): string {
  if (!t.includes('-')) return t;
  const pattern = names().hyphened;
  if (pattern === null) return t;
  let out = '';
  let i = 0;
  for (const [from, to] of spans(pattern, plain(t))) {
    out += t.slice(i, from) + t.slice(from, to).replace(/([A-Za-z])-(?=[A-Za-z])/g, '$1-' + WJ);
    i = to;
  }
  return out + t.slice(i);
}

interface Trial { names: boolean[] | null; little: boolean; two: boolean }
/** dk/measure.py _trials: whole names with the line rule; whole names alone; two capitals with the line rule; two capitals alone; the line rule alone; neither. */
function trials(two: boolean[], whole: boolean[], withNone: boolean): Trial[] {
  const out: Trial[] = same(whole.map(String), two.map(String)) ? [] : [{ names: whole, little: true, two: false }, { names: whole, little: false, two: false }];
  out.push({ names: two, little: true, two: true }, { names: two, little: false, two: true }, { names: null, little: true, two: false });
  if (withNone) out.push({ names: null, little: false, two: false });
  return out;
}

/** dk/measure.py _turn: the line rule and the capital line for words that keep the breaker's lines; null where they stand. */
function turn(p: string, w: Measure, room: number, pair: boolean): Laid | null {
  if (DOT.test(p)) return null;
  const [words, base] = lay(p, w, room, pair);
  const m = base.length;
  if (m < 2 || words.includes('\n')) return null;
  const tok = p.split(' ');
  const k = tok.length;
  const s0: number[] = [];
  let at = 0;
  for (const [l] of base) {          // where each line of the breaker's starts, in words
    s0.push(at);
    const want = plain(l);
    let acc = '';
    while (at < k && acc.length < want.length) { acc = (acc !== '' ? acc + ' ' : '') + plain(tok[at]!); at += 1; }
    if (acc !== want) return null;
  }
  if (at !== k) return null;
  if (tok.every(capital)) return null;
  const [two, cap] = nameCuts(tok);
  const lit = tok.map((_, i) => i > 0 && endsLittle(tok[i - 1]!));
  if (!s0.slice(1).some((a) => cap[a]! || lit[a]!)) return null;
  const ends = [...s0.slice(1), k];
  const own = new Set(s0.map((a, j) => a + ',' + ends[j]!));
  const line0: number[] = new Array<number>(k).fill(0);
  s0.forEach((a, j) => { for (let i = a; i < ends[j]!; i++) line0[i] = j; });
  const widths = new Map<number, number>();
  const wide = (a: number, b: number): number => {
    const key = a * (k + 1) + b;
    let x = widths.get(key);
    if (x === undefined) { x = w(tok.slice(a, b).join(' ')); widths.set(key, x); }
    return x;
  };
  const ok = (a: number, b: number): boolean => own.has(a + ',' + b) || ((b - a >= 2 || tok[a]!.includes(NBSP)) && !over(wide(a, b), room));
  type Way = [number, number, number[]];
  const less = (a: Way, b: Way | null): boolean => {
    if (b === null) return true;
    if (a[0] !== b[0]) return a[0] < b[0];
    if (a[1] !== b[1]) return a[1] < b[1];
    for (let i = 0; i < a[2].length && i < b[2].length; i++) if (a[2][i] !== b[2][i]) return a[2][i]! < b[2][i]!;
    return a[2].length < b[2].length;
  };
  /** The way on m lines that moves the fewest words, then the earliest first moved word: the line starts, or null. */
  const fewest = (shut: boolean[]): number[] | null => {
    const dp: Array<Array<Way | null>> = Array.from({ length: m + 1 }, () => new Array<Way | null>(k + 1).fill(null));
    dp[0]![0] = [0, k, []];
    for (let j = 1; j <= m; j++) {
      for (let b = j; b <= k; b++) {
        for (let a = j - 1; a < b; a++) {
          const before = dp[j - 1]![a]!;
          if (before === null || shut[a]! || !ok(a, b)) continue;
          let moved = 0;
          let first = -1;
          for (let i = a; i < b; i++) if (line0[i] !== j - 1) { moved += 1; if (first < 0) first = i; }
          const way: Way = [before[0] + moved, first < 0 ? before[1] : Math.min(before[1], first), [...before[2], a]];
          if (less(way, dp[j]![b]!)) dp[j]![b] = way;
        }
      }
    }
    return dp[m]![k] === null ? null : dp[m]![k]![2];
  };
  let got: number[] | null = null;
  for (const trial of trials(two, cap, false)) {
    const inside = trial.two && !trial.little;          // a turn made for a name alone ends no new line on a little word of a name of the catalogue
    got = fewest(tok.map((_, i) => (trial.names !== null && trial.names[i]!) || (trial.little && lit[i]!) || (inside && cap[i]! && lit[i]! && !s0.includes(i))));
    if (got !== null) break;
  }
  if (got === null || same(got.map(String), s0.map(String))) return null;
  const starts = [...got, k];
  const lines: Line[] = got.map((a, j) => [tok.slice(a, starts[j + 1]!).join(' '), wide(a, starts[j + 1]!)]);
  // a line of the breaker's own may be wider than the room (one long word): it stands as it stood
  if (lines.some(([l, x], j) => !own.has(starts[j]! + ',' + starts[j + 1]!) && (wrap(l, w, room).length !== 1 || over(x, room)))) return null;
  return [lines.map(([l]) => l).join('\n'), lines];
}

/** dk/measure.py _even_ways: the line starts of the evenest way to set the words on m lines; null where no way holds. */
function evenWays(k: number, m: number, wide: (a: number, b: number) => number, two: (a: number, b: number) => boolean, room: number, shut: boolean[]): number[] | null {
  const best = (cap: number, square: boolean): number[] | null => {
    const cost: number[][] = Array.from({ length: m + 1 }, () => new Array<number>(k + 1).fill(Infinity));
    const from: number[][] = Array.from({ length: m + 1 }, () => new Array<number>(k + 1).fill(-1));
    cost[0]![0] = 0;
    for (let j = 1; j <= m; j++) {
      for (let b = 1; b <= k; b++) {
        for (let a = j - 1; a < b; a++) {
          if (cost[j - 1]![a] === Infinity || !two(a, b) || shut[a]!) continue;
          const x = wide(a, b);
          if (over(x, cap)) continue;
          const c = cost[j - 1]![a]! + (square ? x * x : 0);
          if (c < cost[j]![b]! - 1e-9) { cost[j]![b] = c; from[j]![b] = a; }
        }
      }
    }
    if (cost[m]![k] === Infinity) return null;
    const cuts: number[] = [];
    let b = k;
    for (let j = m; j > 0; j--) { const a = from[j]![b]!; cuts.push(a); b = a; }
    return cuts.reverse();
  };
  if (best(room, false) === null) return null;
  const all = new Set<number>();
  for (let a = 0; a < k; a++) for (let b = a + 1; b <= k; b++) { const x = wide(a, b); if (!over(x, room)) all.add(x); }
  const caps = [...all].sort((a, b) => a - b);
  let lo = 0;
  let hi = caps.length - 1;          // the narrowest widest line: the least cap that still holds the words on m lines
  while (lo < hi) {
    const mid = Math.floor((lo + hi) / 2);
    if (best(caps[mid]!, false) === null) lo = mid + 1;
    else hi = mid;
  }
  return best(caps[lo]!, true);
}

/** dk/measure.py _even: one sentence on two lines or more, broken evenly inside its own count of lines; null where the breaker's lines stand. */
function even(p: string, w: Measure, room: number, pair: boolean): Laid | null {
  if (SENT.test(p) || DOT.test(p)) return null;
  const [words, base] = lay(p, w, room, pair);
  const m = base.length;
  if (m < 2 || words.includes('\n')) return null;
  const tok = p.split(' ');
  const k = tok.length;
  if (k < 2 * m) return null;
  const widths = new Map<number, number>();
  const wide = (a: number, b: number): number => {
    const key = a * (k + 1) + b;
    let x = widths.get(key);
    if (x === undefined) { x = w(tok.slice(a, b).join(' ')); widths.set(key, x); }
    return x;
  };
  const two = (a: number, b: number): boolean => b - a >= 2 || tok[a]!.includes(NBSP);          // no line of one word alone (P2C-114 (a))
  if (tok.every(capital)) return null;
  const low = tok.map(endsLittle);
  const [twoCaps, whole] = nameCuts(tok);
  let got: number[] | null = null;
  for (const trial of trials(twoCaps, whole, true)) {
    got = evenWays(k, m, wide, two, room, tok.map((_, i) => i > 0 && ((trial.names !== null && trial.names[i]!) || (trial.little && low[i - 1]!))));
    if (got !== null) break;
  }
  if (got === null) return null;
  const starts = [...got, k];
  const lines: Line[] = got.map((a, j) => [tok.slice(a, starts[j + 1]!).join(' '), wide(a, starts[j + 1]!)]);
  if (same(lines.map(([l]) => plain(l)), base.map(([l]) => plain(l)))) return null;
  if (lines.some(([l]) => wrap(l, w, room).length !== 1)) return null;
  return [lines.map(([l]) => l).join('\n'), lines];
}

function* combinations(of: readonly number[], k: number): Generator<number[]> {
  const at = Array.from({ length: k }, (_, i) => i);
  if (k > of.length) return;
  for (;;) {
    yield at.map((i) => of[i]!);
    let i = k - 1;
    while (i >= 0 && at[i] === i + of.length - k) i -= 1;
    if (i < 0) return;
    at[i]! += 1;
    for (let j = i + 1; j < k; j++) at[j] = at[j - 1]! + 1;
  }
}

/** dk/measure.py by_sentence: the sentence-end break for words on any count of lines; null where the breaker's lines stand. */
function bySentence(t: string, w: Measure, room: number, pair: boolean, maxLines: number | null, evenly: boolean): Laid | null {
  const base = lay(t, w, room, pair)[1].map(([l]) => plain(l));
  const n = base.length;
  const ends = sentenceEnds(t).filter((e) => t.slice(e + 1) !== '');
  if (n < 2 || ends.length === 0) return null;
  const layAt = (sub: readonly number[], ev = false): Laid => {
    const parts: string[] = [];
    let i = 0;
    for (const e of sub) { parts.push(t.slice(i, e)); i = e + 1; }
    parts.push(t.slice(i));
    const outs = parts.map(lessDot).map((p) => (ev ? (even(p, w, room, pair) ?? turn(p, w, room, pair)) : null) ?? lay(p, w, room, pair));
    return [outs.map((o) => o[0]).join('\n'), outs.flatMap((o) => o[1])];
  };
  const fits = (ls: Line[]): boolean => !ls.some(([, x]) => over(x, room));
  const widest = (ls: Line[]): number => Math.max(...ls.map(([, x]) => x));
  if (maxLines !== null && marked(t)) {          // each sentence starts a line (the lead's mail of 3:05 AM MT, Dec 2, 2026, point 6)
    const all = layAt(ends, evenly);
    if (n < all[1].length && all[1].length <= maxLines && fits(all[1])) return all;
  }
  for (let k = Math.min(ends.length, n - 1); k > 0; k--) {
    let best: { widest: number; sub: number[]; laid: Laid } | null = null;
    for (const sub of combinations(ends, k)) {
      const laid = layAt(sub);
      if (laid[1].length === n && fits(laid[1]) && (best === null || widest(laid[1]) < best.widest - 1e-9)) best = { widest: widest(laid[1]), sub, laid };
    }
    if (best !== null) {
      if (!evenly) return best.laid;
      const laid = layAt(best.sub, true);
      if (!(laid[1].length === n && fits(laid[1]))) throw new NotMade();
      return laid;
    }
  }
  if (maxLines === null || n + 1 > maxLines) return null;
  // the sentence ends the breaker's lines part from their sentence: a line (not the last) that ends with the first word of a sentence that goes on
  const parted = new Set<number>();
  for (let i = 0; i < n - 1; i++) {
    const ws = base[i]!.split(' ');
    if (ws.length >= 2 && SENT_END.test(ws[ws.length - 2]!) && !SENT_END.test(ws[ws.length - 1]!)) {
      const k = sentenceEnds(base.slice(0, i + 1).join(' ') + ' ').length;
      if (k > 0 && k <= ends.length) parted.add(ends[k - 1]!);
    }
  }
  if (parted.size === 0) return null;
  const sub = [...parted].sort((a, b) => a - b);
  const laid = layAt(sub);
  if (!(laid[1].length === n + 1 && fits(laid[1]))) return null;
  if (!evenly) return laid;
  const evened = layAt(sub, true);
  if (!(evened[1].length === n + 1 && fits(evened[1]))) throw new NotMade();
  return evened;
}

// ---------- the "break" key (dk/measure.py l.688 to l.777)

interface How { how: string | null; hl: readonly string[]; pair: boolean; maxLines: number | null; evenly: boolean }

/** dk/measure.py _broken: broken() for the cleaned words, as they stand. */
function brokenAsIs(t: string, w: Measure, room: number, by: How): Laid {
  if (by.how === 'sentence') {
    const sb = sentenceBreak(t, w, room);
    if (sb !== null) return [sb, sb.split('\n').flatMap((r) => wrap(r, w, room)).map(([l, x]): Line => [plain(l), x])];
    const bs = bySentence(t, w, room, by.pair, by.maxLines, by.evenly);
    if (bs !== null) return plainLaid(bs);
    if (by.evenly) {          // the line rule reaches every text on two lines or more
      const tr = turn(t, w, room, by.pair);
      if (tr !== null) return plainLaid(tr);
    }
  } else if (by.how === 'hl') {
    const tail = by.hl.map((x) => clean(String(x))).map((h, i) => ({ h, i })).sort((a, b) => b.h.length - a.h.length || a.i - b.i).map(({ h }) => h).find((h) => h !== '' && t.endsWith(' ' + h));
    if (tail !== undefined) {
      const a = plainLaid(lay(t.slice(0, t.length - tail.length - 1), w, room, by.pair));
      const b = plainLaid(lay(tail, w, room));
      return [a[0] + '\n' + b[0], [...a[1], ...b[1]]];
    }
  } else if (by.how === 'dot') {
    const bits = t.split(DOT);          // part, dot, part, dot, part
    const one = wrap(t, w, room);
    if (bits.length > 1 && (one.length > 1 || over(one[0]![1], room))) {
      let rows = [bits[0]!];
      for (let i = 1; i + 1 < bits.length; i += 2) {
        const cand = rows[rows.length - 1]! + bits[i]! + bits[i + 1]!;
        const cw = wrap(cand, w, room);
        if (cw.length === 1 && !over(cw[0]![1], room)) rows[rows.length - 1] = cand;
        else rows.push(bits[i + 1]!);
      }
      if (by.pair) rows = rows.map((r) => glue(r, w, room));
      return [rows.join('\n'), rows.flatMap((r) => wrap(r, w, room)).map(([l, x]): Line => [plain(l), x])];
    }
  }
  return plainLaid(lay(t, w, room, by.pair));
}

/**
 * dk/measure.py broken: a text element's "break" key; the words for a browser and their lines.
 *
 * A HYPHENED WORD OF A NAME STAYS WHOLE (dk/measure.py _whole_hyphens): where that costs no line, as the record's
 * tool has it; and at ONE LINE MORE where the element's room holds that line (`by.maxLines`, the element's `lines`
 * and its box's height by `lineCap`) and the line more parts fewer words after a hyphen than the words as they stand.
 * PICK (game-plan/rulings/LR496.md l.13: "A hyphened word of a name stays whole where the name has a space to
 * break at, so a first word may stand alone over the name"; the record's tool keeps the word whole "only where
 * that keeps the count of lines", research/round7/compose/look/boss_bar/RULES.md l.124, and the plan names no room
 * for the line more but the got-away plate's, l.167: "the name breaks at its space and the plate grows by one line
 * of its words"): the line more is taken wherever the element is told it and is as high as it, and nowhere else,
 * so no carried box holds a line more than it has room for (tests/ui/line-break-hyphen-name.test.ts). The keepers'
 * row O1844; the screens app builder's rule of Dec 10, 2026, 2:01 AM MT. To undo: take `oneMore` out.
 */
function broken(text: string, w: Measure, room: number, by: How): Laid {
  const t = clean(text);
  const r = brokenAsIs(t, w, room, by);
  if (by.how === 'sentence' && t.includes('-') && by.evenly && (R.hyphen_whole ?? true)) {          // a hyphened word of a name stays whole
    const t2 = wholeHyphens(t);
    if (t2 !== t) {
      const r2 = brokenAsIs(t2, w, room, by);
      const l2 = r2[1].map(([l, x]): Line => [bare(l), x]);
      /** The lines that end after a hyphen: a word parted there. */
      const parted = (lines: Line[]): number => lines.slice(0, -1).filter(([l]) => bare(l).endsWith('-')).length;
      const oneMore = l2.length === r[1].length + 1 && by.maxLines !== null && l2.length <= by.maxLines && parted(l2) < parted(r[1]);
      if ((l2.length === r[1].length || oneMore) && !same(l2.map(([l]) => l), r[1].map(([l]) => l)) && !l2.some(([, x]) => over(x, room))) return [r2[0], l2];
    }
  }
  return r;
}

/** dk/measure.py line_cap: the most lines a text may take by the line more of by_sentence; null for no line more. */
function lineCap(lines: number | undefined, how: string | undefined, roomH: number, lineH: number): number | null {
  if (!(how === 'sentence' && lines !== undefined && lines > 0 && R.sentence_line_more === true)) return null;
  const cap = Math.trunc(lines);
  return lineH > 0 ? Math.min(cap, Math.floor((roomH + 0.5) / lineH)) : cap;
}

// ---------- the path of the composer (compose.py text_html l.931, glue_last l.801, the room l.1373)

/** compose.py grows (l.775): the element's `scales`, then the old `fixed_size`, then the style's `scales` (absent: it grows). */
function grows(el: Told): boolean {
  if (el.scales !== undefined) return el.scales;
  if (el.fixed_size === true) return false;
  return S.styles[el.style ?? '']?.scales ?? true;
}

/** The words of a text as compose.py's comparison reads them: split at every blank, the joiner no letter, the separator dot left out. */
const wordsOf = (text: string, dots: boolean): string[] => bare(text).split(/\s+/).filter((q) => q !== '' && !(dots && q.length === 1 && DOTS.includes(q)));

const known = new Map<string, string[]>();
/**
 * By the same key as `known`: the lines of a text as the record hands them to a browser, where one of them is
 * not the told line (`linesDrawn`). Empty for nearly every text.
 */
const handed = new Map<string, string[]>();
/** The most answers kept: a count of entries of this module's own memory, no number of the game. */
const KEPT = 16384;

/**
 * The lines the record's tool gives the words `said` of an element in its box, in a file composed for a window
 * and a Text size: the breaker's, the sentence's end, the even break, the line rule, the names kept whole, the
 * last two words paired, the separator dot not drawn at a line's end. Null where the element's words stand on
 * one line by the file (the composer does not wrap them), where its style, box or room is not known, or while
 * the widths' table has not come (own-words.ts `widthsOwed`), or where an icon stands beside the words and the
 * room it takes is not told; the page then wraps as it did.
 * `taken`: the width that an icon beside the words and its gap take of the words' room, in the layout's own
 * units (nothing for an icon over the words). The record's tool does not know that room (compose.py l.1391) and
 * hands a browser the words as they are; told here, the words are broken in what the icon leaves by the same
 * rules as any (the lead's ruling of Dec 4, 2026, 6:22 AM MT: a name was broken over two lines beside an icon).
 * A line holds the string's own letters: a no-break space the string carries stays, a word joiner is left out.
 */
export function linesTold(el: LayoutElement, file: Pick<LayoutFile, 'shape' | 'text_scale'>, said: string, taken?: number): string[] | null {
  // A name laid on its plate's own two lines (`platedWords`): those lines, not the breaker's.
  const plated = PLATED.get(el);
  if (plated !== undefined && plated.join(' ') === said) return [...plated];
  return told(el, file, said, false, taken);
}

/**
 * THE LINES AS THE PAINTER DRAWS THEM (pick J94): `linesTold`'s lines, each as the record hands it to a browser
 * (its no-break spaces kept: the last two words paired, a sentence's end glued) where the line with plain spaces
 * is wider than the words' room and the record's own line is not. The record measures the words it hands on
 * (dk/measure.py `_glue`), and a face may kern a letter and a space apart and the same letter and a no-break
 * space not (the display face: an f and a space); such a line, told plain, is wider than its room on the canvas
 * and the painter, which fits a line wider than its room by drawing it smaller, drew a name under its size that
 * the record draws whole. Every other line is `linesTold`'s own, letter for letter, and the lines' count and
 * words never differ: a binder that counts or measures by `linesTold` is not moved.
 * PICK J94 (the record's own way is the reason, compose.py handing a browser the glued words; no line of the
 * plan names the space a told line carries): a line is told as the record hands it only where the plain line
 * does not hold its room, and to the painter alone; `linesTold` stays as it was.
 * To undo: let the composer ask `linesTold` again (src/ui/compose.ts, the painter's `told`).
 */
export function linesDrawn(el: LayoutElement, file: Pick<LayoutFile, 'shape' | 'text_scale'>, said: string, taken?: number): string[] | null {
  const plated = PLATED.get(el);
  if (plated !== undefined && plated.join(' ') === said) return [...plated];
  return told(el, file, said, false, taken, true);
}

// The grower of a row counts these lines (src/ui/own-words.ts `needOf`; the keeper's row O3253).
// PICK J87 (O3253 names the fault and no way): the teller names itself there as this module loads, since this
// module reads own-words and its constants as it loads and own-words cannot read it back. A test that loads
// own-words and never this module counts by the breaker, as before the cure. To undo: take `teller` out of
// `needOf`.
linesBy(linesTold);

/** The breaker alone, with none of the record's rules on top (dk/measure.py `wrap`): what a browser makes of the words in the same room. For a proof's control. */
export function linesFallen(el: LayoutElement, file: Pick<LayoutFile, 'shape' | 'text_scale'>, said: string): string[] | null {
  return told(el, file, said, true);
}

/** What two boxes that only touch may share, in the layout's units: a sum's rounding. */
const MEET = 1e-3;

/** A box in the layout's units. */
interface Block { x: number; y: number; width: number; height: number }

/**
 * The box of a word's lines as the painter lays them (src/ui/paint.ts `word`): each line as tall as the word's
 * size times its line height, the whole made smaller until its widest line is as wide as its room (and, given
 * more lines than one, until it is as tall as its box), set in its box by its `align` and `valign`. In the
 * layout's units; the room is the box less the element's own `pad`. Null where the word's measure is not known.
 */
function linesBlock(el: LayoutElement, file: Pick<LayoutFile, 'shape' | 'text_scale'>, lines: readonly string[], given: number): Block | null {
  const e: Told = el;
  if (e.box === undefined || e.size === undefined) return null;
  const measure = lineMeasure(e.style, e.weight, e.tracking_em);
  if (measure === null) return null;
  const [x, top, width, height] = e.box as [number, number, number, number];
  const size = sizeAt(e, file);
  const pad = e.pad ?? 0;
  const left = typeof pad === 'number' ? pad : pad[0] ?? 0;
  const right = typeof pad === 'number' ? pad : pad[1] ?? left;
  const room = Math.max(0, width - left - right);
  const widest = Math.max(0, ...lines.map((line) => measure(line, size)));
  const tall = size * Math.max(e.line_height ?? LINE_HEIGHT, 1) * lines.length;
  const fit = Math.min(1, room > 0 && widest > 0 ? room / widest : 1, given > 1 && height > 0 && tall > 0 ? Math.max(height, size * given) / tall : 1);
  const w = widest * fit;
  const h = tall * fit;
  return {
    x: e.align === 'left' ? x + left : e.align === 'right' ? x + width - right - w : x + left + (room - w) / 2,
    y: e.valign === 'top' ? top : e.valign === 'bottom' ? top + height - h : top + (height - h) / 2,
    width: w, height: h,
  };
}

/**
 * Whether the `lines` told of a word that is given `given` lines, fewer than its own (compose.ts `clearLines`: a
 * word under it starts inside its box), meet a word under it as the painter lays both: box of lines on box of
 * lines. The words under it are `clearLines`' own choice of them, and of those the ones on the word's own
 * ground: nothing set between the two in the file covers the word's whole box (a dim layer under a prompt: the
 * word behind it stands as it stood before the prompt came; the prompt's words are not its neighbours).
 * The lead's rule of Dec 5, 2026, 7:04 PM MT: "a word that stood whole and clear of its neighbours before the
 * cure is NOT set smaller by it; only a word whose told lines met the piece under it is moved", "by their boxes".
 * `said`: the words an element shows, null where it shows none.
 */
export function toldMeet(el: LayoutElement, siblings: readonly LayoutElement[], file: Pick<LayoutFile, 'shape' | 'text_scale'>, lines: readonly string[], given: number, said: (other: LayoutElement) => string | null): boolean {
  const mine = linesBlock(el, file, lines, given);
  if (mine === null || el.box === undefined) return false;
  const [x, top, width, height] = el.box as [number, number, number, number];
  const at = siblings.indexOf(el);
  const covers = (other: LayoutElement): boolean => other.box !== undefined && other.hidden !== true
    && other.box[0]! <= x && other.box[1]! <= top && other.box[0]! + other.box[2]! >= x + width && other.box[1]! + other.box[3]! >= top + height;
  return siblings.some((other, index) => {
    if (other === el || other.box === undefined || other.size === undefined || other.hidden === true) return false;
    const words = said(other);
    if (words === null) return false;
    const [ox, oTop, oWidth, oHeight] = other.box as [number, number, number, number];
    if (oTop <= top || oTop >= top + height || ox >= x + width || ox + oWidth <= x) return false;
    if (siblings.slice(Math.min(at, index) + 1, Math.max(at, index)).some(covers)) return false;
    const own = other.lines ?? 1;
    const theirs = linesBlock(other, file, linesTold(other, file, words) ?? (own > 1 ? linesFallen(other, file, words) : null) ?? [words], own) ?? { x: ox, y: oTop, width: oWidth, height: oHeight };
    return Math.min(mine.x + mine.width, theirs.x + theirs.width) - Math.max(mine.x, theirs.x) > MEET
      && Math.min(mine.y + mine.height, theirs.y + theirs.height) - Math.max(mine.y, theirs.y) > MEET;
  });
}

function told(el: LayoutElement, file: Pick<LayoutFile, 'shape' | 'text_scale'>, said: string, alone: boolean, taken?: number, drawn = false): string[] | null {
  const e: Told = el;
  const lines = e.lines ?? 1;
  if (!(lines > 1 || (file.text_scale > 1 && grows(e)))) return null;          // compose.py l.936: these words do not wrap
  if (e.style === undefined || S.styles[e.style] === undefined || e.box === undefined || e.size === undefined) return null;
  const measure = lineMeasure(e.style, e.weight, e.tracking_em);
  const shape = R.shapes[file.shape];
  if (measure === null || shape === undefined) return null;
  const width = e.box[2]!;
  const height = e.box[3]!;
  const size = sizeAt(e, file);
  // compose.py l.1374: the room is the box less its pad; a control with a plate keeps the plate's inset, a stepper its arrows
  const pad = e.pad ?? (e.role !== undefined && PAD_ROLES.includes(e.role) && e.part !== undefined
    ? (e.role === 'tab' ? shape.tab_label_inset ?? R.tab_label_inset_pt * (shape.scale ?? 1) : R.label_inset_pt)
    : e.role === 'stepper' ? Math.min(height, shape.sizes.stepper.h) : 0);
  const left = typeof pad === 'number' ? pad : pad[0] ?? 0;
  const right = typeof pad === 'number' ? pad : pad[1] ?? left;
  // compose.py l.1391: with an icon beside the words (or a padlock, in a state that shows one) the tool does not know the
  // room; it hands a browser the words as they are and they break as they fall in what the icon leaves. So does the page:
  // the painter knows its icon's picture and wraps the words in the room that leaves (src/ui/beside.ts `wordsRoom`),
  // unless the composer tells that room here (`taken`): then the words are broken in it by the rules below.
  const state = e.state === undefined ? undefined : S.states?.[e.state];
  if (taken === undefined && (e.icon !== undefined || (typeof state === 'object' && state.padlock === true && e.padlock !== false))) return null;
  const room = width - left - right - (taken ?? 0);
  const pairs = R.pair_last_word;
  const pair = pairs === 'all' || (pairs === true && (e.align ?? 'center') === 'center');
  const how = !alone && room > 0 ? e.break ?? (R.sentence_first === true ? 'sentence' : null) : null;
  const dot = !alone && R.separator_dot_rule === true && room > 0 && (said.includes(DOTS[0]!) || said.includes(DOTS[1]!));
  const cap = how !== null || dot ? lineCap(e.lines, e.break, height, size * (e.line_height ?? LINE_HEIGHT)) : null;
  const key = [e.style, e.weight, e.tracking_em, size, room, how, (e.hl ?? []).join('\u0001'), pair, dot, cap, alone, said].join('\u0002');
  const had = known.get(key);
  if (had !== undefined) return drawn ? handed.get(key) ?? had : had;
  const w: Measure = (line, hangs) => measure(line, size, hangs);
  const fallen = (): string[] => lay(clean(said), w, room)[1].map(([l]) => bare(l));
  let out: string[];
  if (alone || (how === null && !dot && (!pair || !(room > 0)))) out = fallen();
  else {
    let laid: Laid | null = null;
    try {
      laid = how !== null || dot
        ? broken(said, w, room, { how, hl: e.hl ?? [], pair, maxLines: cap, evenly: R.sentence_even === true })
        : (() => { const g = glue(clean(said), w, room); return [g, wrap(g, w, room).map(([l, x]): Line => [plain(l), x])] as Laid; })();
    } catch (fault) {
      if (!(fault instanceof NotMade)) throw fault;
    }
    // compose.py l.840: nothing but the separator dot at a line's end may differ from the words given
    const kept = laid !== null && same(wordsOf(plain(laid[0]), how !== null || dot), wordsOf(said, how !== null || dot));
    out = kept ? laid![1].map(([l]) => bare(l)) : fallen();
    // The record's own lines (the words it hands a browser, wrapped as it wraps them): kept for a line that is
    // wider than the room with its plain spaces and not with the record's (`linesDrawn`).
    if (kept && out.some((l) => over(w(l), room))) {
      const record = laid![0].split('\n').flatMap((r) => wrap(r, w, room));
      if (same(record.map(([l]) => plain(bare(l))), out)) handed.set(key, out.map((l, i) => (over(w(l), room) && !over(record[i]![1], room) ? bare(record[i]![0]) : l)));
    }
  }
  if (known.size >= KEPT) { known.clear(); handed.clear(); }
  known.set(key, out);
  return drawn ? handed.get(key) ?? out : out;
}

// ---------- a plate that holds a name and its kind word (the two-line warning plate)

/**
 * A PLATE THAT GROWS WITH ITS NAME INSIDE A ROOM OF THE WINDOW (src/ui/name-plates.json): by plate, then window,
 * the air the carry keeps between a corner stud and a name on one line (`clear`), the width the plate is never
 * shorter than (`least`: the boss's bar), and the windows where a name may stand one step down (`step`).
 */
const GROWN = namePlateRooms as unknown as {
  clear: Record<string, Record<string, number> | undefined>;
  least?: Record<string, Record<string, number> | undefined>;
  step?: Record<string, readonly string[] | undefined>;
};
/** The carry lays its boxes on half units. */
const GRID = 2;
/** What a sum of the file's units may be off by before it is taken up to the half unit or called too wide: a sum's rounding. */
const SUM = 1e-9;
const upHalf = (v: number): number => Math.ceil(v * GRID - SUM) / GRID;
const toHalf = (v: number): number => Math.round(v * GRID) / GRID;
/** The lines of a name on the taller plate: one more than the plate made for one. */
const TWO_LINES = 2;

/**
 * The rooms a plate keeps for its words, as the kit's register names them (src/ui/kit-register.ts `plateRooms`),
 * in the units of the box asked: the name's lines, the kind word's line, and the plate made for one line more
 * (its part's name and how tall it stands beside this one).
 */
export interface WordRooms { lines: number; name: Block; kind: Block; studs?: readonly Block[]; taller: { part: string; height: number } | null }

/** The lines a plate's own laying has told of a word (`platedWords`): read by `linesTold` before the breaker. */
const PLATED = new WeakMap<LayoutElement, readonly string[]>();

/**
 * A name on two lines: broken at a space only, so never inside a hyphened word; first at no space that would
 * end the upper line on a little word (the game's own rule of lines, `LITTLE`) where another space is to be had;
 * then, of the spaces left, the one that leaves the widest line the least, so the two lines are as near equal
 * as its words allow (the lead's order of Dec 5, 2026, 7:55 PM MT: "never inside a hyphened word where a space
 * is to be had; the two lines near equal"; ruled at 8:05 PM MT; the little words by his ruling of 8:58 PM MT:
 * "first no line ends on a little word where another space is to be had, then the widest line the least").
 * The first such space where two leave the same. Null for a name of one word.
 */
export function twoLines(name: string, wide: (line: string) => number): { lines: [string, string]; width: number } | null {
  const parts = name.split(' ').filter((part) => part.length > 0);
  let best: { lines: [string, string]; width: number; little: boolean } | null = null;
  for (let i = 1; i < parts.length; i += 1) {
    const lines: [string, string] = [parts.slice(0, i).join(' '), parts.slice(i).join(' ')];
    const width = Math.max(wide(lines[0]), wide(lines[1]));
    const little = endsLittle(lines[0]);
    if (best === null || (best.little && !little) || (best.little === little && width < best.width)) best = { lines, width, little };
  }
  return best === null ? null : { lines: best.lines, width: best.width };
}

/**
 * THE ROOM OF A PLATE THAT GROWS WITH ITS NAME (the planner's module research/round7/compose/screens/boss_warning.py
 * `room`: "where the banner may stand and how wide it may grow": the room of the boss's block between the slots on
 * the three wide windows, the design box under the slots on the upright phone). Read from the file itself, so no
 * width is typed: about the window's middle, inside the design box, clear by the shape's least gap
 * (src/data/ui/rules.json `gap_min`) of every other piece of the file's top row pinned to a side of the window
 * that stands in the rows the plate takes at its tallest (`tall`). A piece is counted hidden or shown: the room
 * is the screen's, not the moment's. Null where the shape's row does not say its width, its design box and its gap.
 */
function roomAbout(file: Pick<LayoutFile, 'shape'> & { elements: LayoutElement[] }, plate: LayoutElement, tall: number): number | null {
  const shape = R.shapes[file.shape];
  const wide = shape?.pt?.[0];
  const gap = shape?.gap_min;
  if (shape?.design_box === undefined || wide === undefined || gap === undefined || plate.box === undefined) return null;
  const [x0, , x1] = shape.design_box as [number, number, number, number];
  const top = plate.box[1]!;
  let reach = Math.max(x0, wide - x1);
  for (const el of file.elements) {
    if (el === plate || el.box === undefined || el.pin === undefined || el.pin === plate.pin) continue;
    const [x, y, w, h] = el.box as [number, number, number, number];
    if (y >= top + tall || y + h <= top) continue;
    const from = el.pin.includes('left') ? x + w : el.pin.includes('right') ? wide - x : 0;
    if (from > 0) reach = Math.max(reach, from + gap);
  }
  return wide - 2 * reach;
}

/** How far the corner studs of a plate laid from 0 reach in from an end of it: the farthest of them. */
const studEnd = (studs: readonly Block[], wide: number): number => studs.reduce((most, stud) => Math.max(most, stud.x + stud.width / 2 < wide / 2 ? stud.x + stud.width : wide - stud.x), 0);

/**
 * THE WARNING PLATE AND ITS NAME (the lead's order of Dec 5, 2026, 7:55 PM MT, T50; the width and the sizes by
 * his order of Dec 6, 2026, 7:30 and 8:19 PM MT: "the plan as written", game-plan/SCREENS-run.md, Screen 17, the
 * kind word's row, LR345, LR496). A plate whose row of the kit's
 * register names the rooms of its words (`rooms`; today the boss warning's banner, in the warning and under the
 * lesson of the first boss) lays its two words by those rooms, whatever the name is:
 *  - "the name is never shortened and never under its size; the room grows, then wraps to a second line": a name
 *    on ONE line stands at its full size on the file's own plate, the plate "as wide as its name asks, never
 *    shorter than the bar that replaces it, never wider than its room" (the planner's module, ruled P2C-143 (c),
 *    item 42): the name or the kind word's row, whichever is wider, and at each end the plate's corner studs
 *    and the air the carry keeps between a stud and a name (`GROWN.clear`), up to the half unit, about the
 *    file's middle; the least is the bar's width (`GROWN.least`), the most the room (`roomAbout`);
 *  - "On the iPad alone a name that misses one line at its size and holds on one line one step down the display
 *    face's ladder (26 pt, the kind word's size) stands there on one line" (`GROWN.step`: the windows; the size is
 *    the kind word's own, read from the file);
 *  - a name the room holds on no one line goes on two lines (`twoLines`) at its full size on the plate made for
 *    one line more: the same top, as much taller as that picture is at the same scale (so its ends and studs are
 *    the size of the file's plate's), about the same middle, as wide as the room ("grown to the room, then wrapped");
 *  - a plate with no row of those tables keeps the file's width: one line where its room holds the name, else two
 *    lines on the taller plate, wider only where the wider line needs it;
 *  - what hangs under the plate from the same side of the window moves down by as much as the plate has grown;
 *  - the kind word stands in the room the record names for it, in a box as wide as the word at its full size
 *    (never narrower than the file's), so every kind word is one size; the rules beside it keep their length
 *    and their gap to that box, and move with it.
 * The file is not changed: a copy is laid. The file itself comes back where no plate of it names rooms, where
 * the two words of a plate are not found (exactly two words of the file's top row stand with their middles on
 * the plate; the upper is the name), or while the widths' table has not come.
 * `said`: the words an element shows, null where it shows none. `rooms`: the plate's rooms in a box, null for
 * a part with none.
 */
export function platedWords<F extends Pick<LayoutFile, 'shape' | 'text_scale'> & { elements: LayoutElement[] }>(
  file: F, said: (el: LayoutElement) => string | null, rooms: (el: LayoutElement, box: Block) => WordRooms | null,
): F {
  let laid: LayoutElement[] | null = null;
  const middleIn = (el: LayoutElement, box: readonly number[]): boolean => {
    const x = el.box![0]! + el.box![2]! / 2;
    const y = el.box![1]! + el.box![3]! / 2;
    return x >= box[0]! && x <= box[0]! + box[2]! && y >= box[1]! && y <= box[1]! + box[3]!;
  };
  file.elements.forEach((plate, at) => {
    if (plate.part === undefined || plate.box === undefined || plate.hidden === true) return;
    const [px, py, pw, ph] = plate.box as [number, number, number, number];
    if (!(pw > 0 && ph > 0)) return;
    const own = rooms(plate, { x: 0, y: 0, width: pw, height: ph });
    if (own === null) return;
    const on = file.elements.map((el, index) => ({ el: el as Told, index })).filter(({ el, index }) => index > at && el.box !== undefined && el.hidden !== true
      && el.size !== undefined && el.style !== undefined && said(el) !== null && middleIn(el, plate.box!));
    if (on.length !== TWO_LINES) return;
    const [name, kind] = on.slice().sort((a, b) => a.el.box![1]! + a.el.box![3]! / 2 - (b.el.box![1]! + b.el.box![3]! / 2)) as [typeof on[number], typeof on[number]];
    const nameWide = lineMeasure(name.el.style, name.el.weight, name.el.tracking_em);
    const kindWide = lineMeasure(kind.el.style, kind.el.weight, kind.el.tracking_em);
    if (nameWide === null || kindWide === null) return;
    const text = said(name.el)!;
    const size = sizeAt(name.el, file);
    const one = nameWide(text, size);
    const [kx, ky, kw, kh] = kind.el.box as [number, number, number, number];
    // The kind word's row as the file lays it: the word's box, never narrower than the word, and the rules at their gaps.
    let before = 0;
    let after = 0;
    file.elements.forEach((rule, index) => {
      if (index <= at || index === name.index || index === kind.index || rule.box === undefined || rule.hidden === true || said(rule) !== null || rule.children !== undefined) return;
      const [rx, ry, rw, rh] = rule.box as [number, number, number, number];
      if (!middleIn(rule, plate.box!) || ry < ky || ry + rh > ky + kh) return;
      if (rx + rw <= kx) before = Math.max(before, kx - rx);
      else if (rx >= kx + kw) after = Math.max(after, rx + rw - kx - kw);
    });
    const span = Math.max(kw, kindWide(said(kind.el)!, sizeAt(kind.el, file))) + before + after;
    const air = GROWN.clear[plate.part]?.[file.shape];
    const least = GROWN.least?.[plate.part]?.[file.shape];
    const room = air !== undefined && least !== undefined ? roomAbout(file, plate, own.taller?.height ?? ph) : null;
    // The plate as laid: the file's own as wide as the name asks, or the taller one as wide as the room; about the same middle, from the same top.
    let part = plate.part;
    let box: Block = { x: px, y: py, width: pw, height: ph };
    let got = own;
    let lines: [string, string] | null = null;
    let stepped: number | null = null;
    const taller = (width: number): boolean => {
      if (own.taller === null) return false;
      const grown = rooms({ ...plate, part: own.taller.part }, { x: 0, y: 0, width, height: own.taller.height });
      if (grown === null) return false;
      part = own.taller.part; box = { x: toHalf(px + (pw - width) / 2), y: py, width, height: own.taller.height }; got = grown;
      return true;
    };
    if (room !== null && air !== undefined && least !== undefined) {
      // The side a name keeps from an end of the plate: the studs and the air, on the carry's half unit as every box of the carry is
      // (the planner's module lays the side so: `side`), and never less than the room the register names for the name.
      const side = Math.max(toHalf(air + studEnd(own.studs ?? [], pw)), own.name.x, pw - own.name.x - own.name.width);
      // The kind word at its size in the room the register names for it: the plate is never too narrow for it.
      const kindAsks = kindWide(said(kind.el)!, sizeAt(kind.el, file)) + 2 * Math.max(own.kind.x, pw - own.kind.x - own.kind.width);
      const asks = (wide: number): number => Math.max(Math.max(wide, span) + 2 * side, kindAsks);
      let wide: number | null = asks(one) <= room + SUM ? one : null;
      if (wide === null && kind.el.size !== undefined && (GROWN.step?.[plate.part] ?? []).includes(file.shape)) {
        const down = nameWide(text, sizeAt({ ...name.el, size: kind.el.size }, file));
        if (asks(down) <= room + SUM) { wide = down; stepped = kind.el.size; }
      }
      const two = wide === null ? twoLines(text, (line) => nameWide(line, size)) : null;
      if (two !== null && taller(room)) lines = two.lines;
      else {
        const width = Math.min(room, Math.max(least, upHalf(asks(wide ?? one))));
        const laidRooms = rooms(plate, { x: 0, y: 0, width, height: ph });
        if (laidRooms !== null) { box = { x: toHalf(px + (pw - width) / 2), y: py, width, height: ph }; got = laidRooms; }
      }
    } else if (one > own.name.width + SUM && own.taller !== null) {
      const two = twoLines(text, (line) => nameWide(line, size));
      const first = two === null ? null : rooms({ ...plate, part: own.taller.part }, { x: 0, y: 0, width: pw, height: own.taller.height });
      if (two !== null && first !== null && taller(Math.max(pw, two.width + (pw - first.name.width)))) lines = two.lines;
    }
    // The name's box: the room the record names; never lower than its lines at their full size, about the room's middle.
    const count = lines === null ? 1 : lines.length;
    const need = size * Math.max(name.el.line_height ?? LINE_HEIGHT, 1) * count;
    const nameTall = Math.max(got.name.height, need);
    const nameBox = [box.x + got.name.x, box.y + got.name.y + (got.name.height - nameTall) / 2, got.name.width, nameTall];
    // The kind word's box: as wide as the word at its full size, never narrower than the file's nor wider than its room, about the room's middle.
    const kindWidth = Math.min(got.kind.width, Math.max(kw, kindWide(said(kind.el)!, sizeAt(kind.el, file))));
    const kindBox = [box.x + got.kind.x + (got.kind.width - kindWidth) / 2, box.y + got.kind.y, kindWidth, got.kind.height];
    const out = laid ?? (laid = file.elements.slice());
    out[at] = { ...plate, part, box: [box.x, box.y, box.width, box.height] };
    const named: LayoutElement = { ...name.el, box: nameBox, lines: count, ...(stepped !== null ? { size: stepped } : {}) };
    delete (named as { pad?: unknown }).pad;
    if (lines !== null) PLATED.set(named, lines);
    out[name.index] = named;
    out[kind.index] = { ...kind.el, box: kindBox };
    // The rules beside the kind word (a piece with no words, level with the kind word's box and wholly to one side of it, its middle on the plate): each keeps its length and its gap to the box.
    file.elements.forEach((rule, index) => {
      if (index <= at || index === name.index || index === kind.index || rule.box === undefined || rule.hidden === true || said(rule) !== null || rule.children !== undefined) return;
      const [rx, ry, rw, rh] = rule.box as [number, number, number, number];
      if (!middleIn(rule, plate.box!) || ry < ky || ry + rh > ky + kh) return;
      const down = kindBox[1]! + (kindBox[3]! - kh) / 2 - ky;
      if (rx + rw <= kx) out[index] = { ...rule, box: [kindBox[0]! - (kx - rx), ry + down, rw, rh] };
      else if (rx >= kx + kw) out[index] = { ...rule, box: [kindBox[0]! + kindBox[2]! + (rx - kx - kw), ry + down, rw, rh] };
    });
    // What hangs under the plate from the same side of the window (a lesson's plate under the banner on the upright
    // phone) keeps the gap the file gives it: it moves down by as much as the plate has grown, its children with it.
    const more = box.height - ph;
    if (more > 0) {
      file.elements.forEach((under, index) => {
        if (index <= at || out[index] !== under || under.box === undefined || under.hidden === true || under.pin !== plate.pin) return;
        const [ux, uy, uw, uh] = under.box as [number, number, number, number];
        if (uy < py + ph || ux >= box.x + box.width || ux + uw <= box.x) return;
        out[index] = { ...under, box: [ux, uy + more, uw, uh] };
      });
    }
  });
  return laid === null ? file : { ...file, elements: laid };
}
