// THE LEVEL PANEL'S WINDOW BY THE PLAN'S OWN RULES, WHEN THE GAME LAYS THE ROWS (the lead's order of Dec 8, 2026,
// 10:03 AM MT; game-plan/LEAD-RULINGS.md l.661, LR502 (4)).
// THE FAULT: the carried files are composed for a sample level. The binder lays another level's rows into them
// (../land_view.ts `ownPane`: a boss row as high as its own name, a row or a block the level has not takes no
// room), and the pane and the panel kept the file's size: the window's edges gave nothing, the spare height
// stood in one place, the upright phone's panel stayed as high as the sample's rows, and where the rows scrolled
// the window's foot cut what it met.
// THE CURE: the planning's own rules of the window (research/round7/compose/screens/land_view.py `level_panel`,
// l.896 to l.1120, read on Dec 8, 2026), run here on the rows as laid. In its order:
//   1. the rule rows between the blocks are set to their least (a diamond and a gap);
//   2. THE UPRIGHT PHONE: "the panel is as high as its rows, up to the room under the route, and its foot is
//      fixed";
//   3. THE GIVES: "Where the rows ask little more than their window, its edges give, 6 pt each at the most, then
//      the rule rows, equal parts, each keeping its diamond and half its air, and nothing scrolls";
//   4. THE SPARE: "On the iPad and the computer the panel's spare height ... is shared at the rules between the
//      blocks, each gap at most three times its least; the rest stands over START";
//   5. THE REST, where the rows scroll: "a head or a line of words shows whole or not at all at the window's
//      foot and top", a head only with a third of its group's first row and one whole text of it, a rule's
//      diamond and the reward's row whole or not at all, any other thing a third or more or nothing: the edges
//      give, then the gaps at the rules grow by half units, each up to twice its least, then a tail of bare
//      ground stands at the list's end, and last the window's foot moves up (on the upright phone the panel is
//      then that much lower).
// EVERY FIGURE is the planning's, read from ./level-panel.json (made by pipeline/compose/panel_rules.py); the
// numbers typed here are the arithmetic's own (a half unit, a whole one).
// THE LETTERS' INK is read as the planning's library reads it (dk/widgets.py `_text_ink`, `ink_lines`; the
// module's `_ink`): each line's baseline on a whole unit of the page, the highest and the lowest ink of the
// line's own signs at the weight drawn, the layers a style draws over and under its letters, out to the device's
// pixel and one more; once with the list on a whole unit and once on a half, the higher top and the lower foot
// taken, out to the half unit. The signs, the layers and the pixel are the table's (`ink`, `px`).
// PICK (the lead: "whether the plan's rules run when the rows are laid or more files are composed is your pick,
// with its cost"): the rules run here. Cost: a change of the planning's rules is made in two places; the test
// tests/ui/binders/land_view-panel.test.ts holds the files as composed and every level laid to one reading.
// To undo: do not call `panelRules` in ../land_view.ts `ownPane`.
import styles from '../../../data/ui/styles.json';
import { kids, named } from '../../bind';
import type { LayoutElement, LayoutFile } from '../../layouts';
import { linesTold } from '../../line-break';
import { LINE_HEIGHT, saidBy } from '../../own-words';
import { sizeAt } from '../../text-size';
import table from './level-panel.json';

type Room = Pick<LayoutFile, 'shape' | 'text_scale'>;
interface Figures { gap: number; pip: number; pad: number; tap: number; head: number; most: number[]; as_rows: boolean; px: number }
/** What the planning's library reads a line's ink with (pipeline/compose/panel_rules.py `ink`). */
interface Ink { parts: number; pixel: number; pixel_over: number; rise: number; fall: number; signs: Record<string, Record<string, number[] | undefined> | undefined>; layers: Record<string, number[] | undefined> }
/** What the planning's module lays a revealed weapon with (pipeline/compose/panel_rules.py `found`): its `badge()` and `_found()`. */
export interface FoundRules { plate: string; share: number; fit: string; more: number }
const RULES = table as unknown as { found: FoundRules; ink: Ink; edge: number; gap_most: number; rule_most: number; shown_part: number; give: string[]; share: string[]; shapes: Record<string, Record<string, Figures | undefined> | undefined> };
const INK = RULES.ink;
/**
 * THE FOUND WEAPON ONCE REVEALED (game-plan/LEAD-RULINGS.md l.541, LR418), as the planning's module lays it: the
 * plate of the weapon's own picture, the picture's share of the plate and how it lies in it, and the room the
 * module adds to the widest line of the named row before it sets the badge (the made table's `found`).
 */
export const FOUND_RULES: Readonly<FoundRules> = RULES.found;
/** The small pad of a file's shape at its Text size: what stands between the found row's badge and its words (the module's `S.pad_s`). Null where the table holds no such file. */
export const smallPad = (file: Room): number | null => RULES.shapes[file.shape]?.[String(file.text_scale)]?.pad ?? null;
const STYLES = (styles as unknown as { styles: Record<string, { weight?: number } | undefined> }).styles;

const [Y, H] = [1, 3] as const;
const HALF = 2;
/** The step the gaps grow by and a tail grows by: half a unit, as the files are laid. */
const STEP = 1 / HALF;
/** Less than this of a unit is the arithmetic's own (the planning's 0.01). */
const HAIR = 0.01;
/** A box no higher than this is a hairline: it is never a thing the window's foot may cut (the planning's 1.01). */
const HAIRLINE = 1 + HAIR;

const PANEL = 'level panel';
const ROWS = 'level panel rows';
const FEET: readonly string[] = ['START', 'lock line'];
/** What stands at the top level in the panel's head and moves with the panel's top. */
const WITH_HEAD: readonly string[] = ['locked level padlock'];
const RULE = 'block rule';
const HEAD = / head$/;
const REWARD = /^first clear (coins|rule|reward)$/;
const BOSS = /^boss (\d+)$/;
const CLOCK = /^boss (\d+) clock$/;
/**
 * The marks of the best lord fight bar (row O2012): the planning's module lays the bar in a row that ends half
 * its small pad under the marks (research/round7/compose/screens/land_view.py `_lord_bar`: the row is the bar,
 * the marks' rise at top and foot and `S.pad_s`, the bar in its middle), so a rule row under the bar begins there.
 */
const NOTCH = /^phase notch/;
/**
 * The best lord fight and its bar (row O2012), by the planning's ruling (the same module, `BAR_WHOLE`: `the best
 * lord bar at a foot is whole or not there`; the line `Best lord fight` does not stand at the foot without its
 * bar): the bar and its marks are one thing, whole or not at all as a line of words is, and the line over it is
 * a head whose first row is the bar's.
 */
const LORD_BAR = 'best lord fight bar';
const LORD_LINE = 'best lord fight';

type Boxed = LayoutElement & { box: number[] };
type Pane = Boxed & { content_h?: number };
const topOf = (el: Boxed): number => el.box[Y]!;
const footOf = (el: Boxed): number => el.box[Y]! + el.box[H]!;
const moved = (el: Boxed, to: number): void => { el.box = el.box.map((n, i) => (i === Y ? to : n)); };
const downHalf = (n: number): number => Math.floor(n * HALF + HAIR) / HALF;
const upHalf = (n: number): number => Math.ceil(n * HALF - HAIR) / HALF;
/** To the nearest half unit, a tie to the even one: as the planning's tool sets a box (its `r05`). */
export function nearHalf(n: number): number {
  const twice = n * HALF;
  const low = Math.floor(twice);
  const part = twice - low;
  if (Math.abs(part - STEP) > HAIR * HAIR) return Math.round(twice) / HALF;
  return (low % HALF === 0 ? low : low + 1) / HALF;
}

/** The arithmetic's own of the planning's library where it rounds a pixel or a part (its 1e-6). */
const GRAIN = 1e-6;
/** To the nearest whole, a half up (the library's `_half_up`). */
const halfUp = (n: number): number => Math.floor(n + STEP);
/**
 * The letters' ink of a text of the pane, from its first line's top to its last line's foot, out to the half
 * unit (the head of this file). Null where no sign of its words has ink the table knows: the text is then read
 * by its box, as the planning's module reads it.
 */
function inkOf(el: Boxed, file: Room, px: number): [number, number] | null {
  const size = sizeAt(el, file);
  const said = saidBy(el);
  const lines = linesTold(el, file, said) ?? [said];
  const weight = (el as { weight?: number }).weight ?? STYLES[el.style ?? '']?.weight ?? 0;
  const signs = INK.signs[String(weight)];
  if (signs === undefined) return null;
  const [over, under] = INK.layers[el.style ?? ''] ?? [0, 0];
  const line = Math.floor(size * (el.line_height ?? LINE_HEIGHT) * INK.parts + GRAIN * GRAIN) / INK.parts;
  const block = lines.length * line;
  const from = el.valign === 'top' ? 0 : el.valign === 'bottom' ? el.box[H]! - block : (el.box[H]! - block) / HALF;
  const [rise, fall] = [halfUp(INK.rise * size), halfUp(INK.fall * size)];
  const lead = Math.floor((line - rise - fall) / HALF);
  const up = (v: number): number => (Math.ceil(v * size * px - GRAIN) + (v > INK.pixel_over ? INK.pixel : 0)) / px;
  let [top, low] = [Infinity, -Infinity];
  for (const at of [topOf(el), topOf(el) + STEP]) {
    for (const [i, words] of lines.entries()) {
      const ys = [...words].flatMap((ch) => { const y = signs[ch]; return y === undefined ? [] : [y]; });
      if (ys.length === 0) continue;
      const base = halfUp(at + from + i * line + lead) + rise - at + topOf(el);
      top = Math.min(top, base - up(Math.max(...ys.map((y) => y[1]!)) + over!));
      low = Math.max(low, base + up(under! - Math.min(...ys.map((y) => y[0]!))));
    }
  }
  if (top === Infinity) return null;
  return [Math.floor(top * HALF + GRAIN) / HALF, Math.ceil(low * HALF - GRAIN) / HALF];
}

type Kind = 'words' | 'rule' | 'thing';
/** A thing the window may cut, with every rule row at its least: its top and foot, how many rule rows stand over it (a rule: its own place among them). */
interface Thing { top: number; foot: number; kind: Kind; over: number }
/** A head with its group's first row: the row's top and height, and the texts of that row. */
interface Headed { head: number; over: number; rowTop: number; rowTall: number; words: number[] }
/** The rows of a level as the rules read them. */
interface Rows { things: Thing[]; heads: Headed[]; ruleTops: number[]; end: number; least: number; tallest: number }
/** The rows with a set of rule rows: every thing's place, where each rule row begins, where the rows end. */
interface Laid { hs: number[]; tops: number[]; feet: number[]; at: number[]; shift: number[]; total: number }

function layRows(rows: Rows, hs: number[]): Laid {
  const shift: number[] = [0];
  for (const h of hs) shift.push(shift[shift.length - 1]! + h - rows.least);
  const own = (t: Thing): number => shift[t.over]! + (t.kind === 'rule' ? (hs[t.over]! - rows.least) / HALF : 0);
  return {
    hs, shift,
    tops: rows.things.map((t) => t.top + own(t)),
    feet: rows.things.map((t) => t.foot + own(t)),
    at: rows.ruleTops.map((top, j) => top + shift[j]!),
    total: rows.end + shift[hs.length]!,
  };
}

/** Nothing stands against the rules with the window's foot at y and the list at its top (the planning's `clean`). */
function clean(rows: Rows, v: Laid, y: number): boolean {
  if (y >= v.total - HAIR) return true;
  for (const [i, t] of rows.things.entries()) {
    const [a, b] = [v.tops[i]!, v.feet[i]!];
    if (a < y - HAIR && b > y + HAIR && (t.kind !== 'thing' || y - a < (b - a) / RULES.shown_part - HAIR)) return false;
  }
  for (const h of rows.heads) {
    if (v.tops[h.head]! >= y - HAIR) continue;
    const feet = h.words.map((i) => v.feet[i]!);
    if (y - (h.rowTop + v.shift[h.over]!) < h.rowTall / RULES.shown_part - HAIR || (feet.length > 0 && Math.min(...feet) > y + HAIR)) return false;
  }
  return true;
}
/** The window's top at t in the list cuts no letters (`top_clean`). */
const topClean = (rows: Rows, v: Laid, t: number): boolean => t <= HAIR || !rows.things.some((th, i) => th.kind === 'words' && v.tops[i]! < t - HAIR && v.feet[i]! > t + HAIR);
/** The window y high holds at both rests: its foot with the list at its top, its top with the list at its end. */
const rest = (rows: Rows, v: Laid, y: number): boolean => clean(rows, v, y) && topClean(rows, v, v.total - y);

/** What the rules make of a level's rows in a panel: the rule rows, the window and the panel. */
interface Made { hs: number[]; tall: number; lift: number; windowTall: number; full: number; trim: number }

/**
 * The planning's rules of the window on these rows (`level_panel`, from "wh0 = wh" to "full = max(total + tail,
 * win.h)"): `room` is the window's height in the panel at its most, less nothing; `tall` the panel's height
 * (the upright phone's: as its rows ask, up to its most). Null where the panel gives the rows less than a
 * press's height: the file stands as composed.
 */
function made(rows: Rows, f: Figures, shape: string, mostTall: number, fixed: number): Made | null {
  const n = rows.ruleTops.length;
  const least = rows.least;
  let hs: number[] = rows.ruleTops.map(() => least);
  let total = rows.end;
  const tall = f.as_rows ? Math.min(mostTall, upHalf(f.head + total + fixed)) : mostTall;
  let wh = tall - f.head - fixed;
  if (wh < f.tap) return null;
  const give = Math.floor(f.gap * RULES.edge + HAIR * HAIR);
  let lift0 = 0;
  if (total - wh > 0 && total - wh <= give + HAIR * HAIR) wh = total;
  else if (total - wh > give && total - wh <= HALF * give + HAIR * HAIR) { wh += give; lift0 = Math.ceil(total - wh - HAIR * HAIR); }
  else if (n > 0 && RULES.give.includes(shape) && total - wh > HALF * give + HAIR * HAIR) {
    const each = Math.ceil(((total - wh - HALF * give) / n) * HALF - HAIR * HAIR) / HALF;
    if (each <= least - Math.max(f.pad, f.pip + f.gap / HALF) + HAIR * HAIR) {
      hs = hs.map(() => least - each);
      total -= each * n; wh += give; lift0 = Math.max(0, Math.ceil(total - wh - HAIR * HAIR));
    }
  }
  const spare = wh - total;
  if (RULES.share.includes(shape) && spare > 0 && n > 0) {
    const more = Math.min(Math.floor((spare / n) * HALF + HAIR * HAIR) / HALF, (RULES.rule_most - 1) * hs[0]!);
    hs = hs.map((h) => h + more);
    total += more * n;
  }
  let v = layRows(rows, hs);
  let [edge, lift, trim, tail] = [0, lift0, 0, 0];
  if (total > wh + lift0 + HAIR && !rest(rows, v, wh)) {
    /** The next set of gaps: half a unit more on the least grown rule row in view (or under the foot). */
    const more = (v0: Laid, inView: boolean): Laid | null => {
      const live = v0.hs.flatMap((h, j) => ((v0.at[j]! < wh - HAIR) === inView && h < RULES.gap_most * least - HAIR ? [j] : []));
      if (live.length === 0) return null;
      const pick = live.reduce((best, j) => (v0.hs[j]! < v0.hs[best]! ? j : best));
      return layRows(rows, v0.hs.map((h, j) => (j === pick ? h + STEP : h)));
    };
    const inView: (Laid | null)[] = [v];
    const under = new Map<number, (Laid | null)[]>();
    const gapset = (a: number, b: number): Laid | null => {
      while (inView.length <= a) {
        const last = inView[inView.length - 1]!;
        if (last === null) return null;
        inView.push(more(last, true));
      }
      const first = inView[a]!;
      if (first === null) return null;
      let chain = under.get(a);
      if (chain === undefined) { chain = [first]; under.set(a, chain); }
      while (chain.length <= b) {
        const last = chain[chain.length - 1]!;
        if (last === null) return null;
        chain.push(more(last, false));
      }
      return chain[b]!;
    };
    const seen: Laid[] = [];
    let got: { v: Laid; k: number } | null = null;
    for (let g = 0; got === null; g += 1) {
      let some = false;
      for (let a = 0; a <= g && got === null; a += 1) {
        const t = gapset(a, g - a);
        if (t === null) continue;
        some = true; seen.push(t);
        for (let k = 0; k <= HALF * give; k += 1) if (rest(rows, t, wh + k)) { got = { v: t, k }; break; }
      }
      if (!some) break;
    }
    if (got !== null) { v = got.v; edge = Math.min(got.k, give); lift = got.k - edge; }
    else {
      // A tail of bare ground under the last row, at the list's end: the least that sets the window's top
      // between two lines, less than the highest row; then the least given edge, then the least grown gaps.
      const mostTail = rows.tallest;
      const tailOf = (t: Laid, y: number): number | null => {
        for (let more_ = 0; more_ < mostTail; more_ += STEP) if (topClean(rows, t, t.total + more_ - y)) return more_;
        return null;
      };
      let best: { key: number[]; v: Laid } | null = null;
      const less = (a: number[], b: number[]): boolean => { for (const [i, x] of a.entries()) if (x !== b[i]!) return x < b[i]!; return false; };
      for (const [order, t] of seen.entries()) {
        for (let k = 0; k <= HALF * give; k += 1) {
          if (!clean(rows, t, wh + k)) continue;
          const bare = tailOf(t, wh + k);
          if (bare !== null && (best === null || less([bare, k, order], best.key))) best = { key: [bare, k, order], v: t };
        }
      }
      if (best !== null) { v = best.v; tail = best.key[0]!; edge = Math.min(best.key[1]!, give); lift = best.key[1]! - edge; }
      else {
        // The window's foot moves up to the nearest place that cuts nothing.
        let y = downHalf(wh) - STEP;
        while (y >= f.tap) {
          for (const [order, t] of seen.entries()) {
            if (!clean(rows, t, y)) continue;
            const bare = tailOf(t, y);
            if (bare !== null && (best === null || less([bare, order], best.key))) best = { key: [bare, order], v: t };
          }
          if (best !== null) break;
          y -= STEP;
        }
        // No window cuts nothing: the rows scroll in the window as counted, the file's own way.
        if (best !== null) { v = best.v; tail = best.key[0]!; trim = wh - y; }
      }
    }
  }
  total = v.total;
  let windowTall = wh + lift + edge - trim;
  if (total - windowTall > 0 && total - windowTall <= give - edge + HAIR * HAIR && trim === 0 && tail === 0) windowTall = total;
  return { hs: v.hs, tall: f.as_rows ? tall - trim : tall, lift, windowTall, full: Math.max(total + tail, windowTall), trim };
}

/** The answers kept: a level's rows in a window, laid again and again by the page, are counted once. */
const KEPT = new Map<string, Made | null>();
const KEPT_MOST = 4096;

/**
 * The panel, its window and its rows by the plan's rules (the head of this file). Called when the rows hold the
 * level's own words (../land_view.ts `ownPane`); nothing where the file has no panel, no window or no fixed
 * foot, or the table holds no figures for its window and Text size.
 */
export function panelRules(elements: LayoutElement[], file: Room): void {
  const f = RULES.shapes[file.shape]?.[String(file.text_scale)];
  const panel = named(elements, PANEL) as Boxed | null;
  const pane = named(elements, ROWS) as Pane | null;
  const foot = FEET.map((name) => named(elements, name)).find((el) => el !== null && el.hidden !== true && el.box !== undefined) as Boxed | undefined;
  if (f === undefined || panel === null || panel.box === undefined || pane === null || pane.box === undefined || foot === undefined) return;
  const all = kids(pane).filter((k): k is Boxed => k.box !== undefined);
  const shown = (): Boxed[] => all.filter((k) => k.hidden !== true).sort((a, b) => topOf(a) - topOf(b));
  if (shown().length === 0) return;

  // 1. The rows begin at the window's top, and every rule row is set to its least: what stands under it moves.
  const least = f.pip + f.gap;
  const first = Math.min(...shown().filter((k) => !CLOCK.test(k.name)).map(topOf));
  if (Math.abs(first) > HAIR) for (const k of all) moved(k, topOf(k) - first);
  const rules = shown().filter((k) => k.name === RULE);
  const ruleTops: number[] = [];
  for (const rule of rules) {
    const seen = shown();
    const over = Math.max(0, ...seen.filter((k) => k !== rule && topOf(k) < topOf(rule)).map((k) => footOf(k) + (NOTCH.test(k.name) ? f.pad / HALF : 0)));
    const below = seen.filter((k) => k !== rule && topOf(k) > topOf(rule));
    const under = below.length === 0 ? footOf(rule) : Math.min(...below.map(topOf));
    const by = least - (under - over);
    for (const k of all) if (k !== rule && topOf(k) >= under - HAIR && topOf(k) > topOf(rule)) moved(k, topOf(k) + by);
    moved(rule, over + (least - f.pip) / HALF);
    ruleTops.push(over);
  }

  // The things the window's foot may cut, as the planning reads them.
  const seen = shown();
  const overOf = (k: Boxed): number => rules.filter((r) => topOf(r) < topOf(k)).length;
  const things: Thing[] = [];
  const of: Boxed[][] = [];
  const reward = seen.filter((k) => REWARD.test(k.name));
  // The reward's coins, its upright rule and its figure are one line: the figure by its letters, the others by their boxes.
  const span = (k: Boxed): [number, number] => (k.text_key !== undefined || k.text !== undefined ? inkOf(k, file, f.px) : null) ?? [topOf(k), footOf(k)];
  const spans = reward.filter((k) => k.text_key !== undefined || k.text !== undefined || k.box[H]! > HAIRLINE).map(span);
  if (spans.length > 0) { things.push({ top: Math.min(...spans.map((x) => x[0])), foot: Math.max(...spans.map((x) => x[1])), kind: 'words', over: overOf(reward[0]!) }); of.push(reward); }
  // The lord's bar and its marks are one thing, whole or not there (the planning's `BAR_WHOLE`).
  const lord = seen.filter((k) => k.name === LORD_BAR || NOTCH.test(k.name));
  if (lord.length > 0) { things.push({ top: Math.min(...lord.map(topOf)), foot: Math.max(...lord.map(footOf)), kind: 'words', over: overOf(lord[0]!) }); of.push(lord); }
  for (const k of seen) {
    if (REWARD.test(k.name) || lord.includes(k)) continue;
    if (k.name === RULE) things.push({ top: topOf(k) - STEP, foot: footOf(k) + STEP, kind: 'rule', over: rules.indexOf(k) });
    else if (k.text_key !== undefined || k.text !== undefined) { const [top, low] = span(k); things.push({ top, foot: low, kind: 'words', over: overOf(k) }); }
    else if (k.box[H]! > HAIRLINE) things.push({ top: topOf(k), foot: footOf(k), kind: 'thing', over: overOf(k) });
    else continue;
    of.push([k]);
  }
  const heads: Headed[] = [];
  for (const [i, els] of of.entries()) {
    const head = els[0]!;
    // The line `Best lord fight` is a head over its bar: the bar's row is the bar, its marks and the small pad round them.
    if (head.name === LORD_LINE && lord.length > 0) {
      const at = of.indexOf(lord);
      heads.push({ head: i, over: things[i]!.over, rowTop: things[at]!.top - f.pad / HALF, rowTall: things[at]!.foot - things[at]!.top + f.pad, words: [at] });
      continue;
    }
    if (things[i]!.kind !== 'words' || !HEAD.test(head.name)) continue;
    const under = seen.filter((k) => !HEAD.test(k.name) && !CLOCK.test(k.name) && k.name !== RULE && k.box[H]! > HAIRLINE && topOf(k) >= footOf(head) - HAIR && overOf(k) === things[i]!.over);
    if (under.length === 0) continue;
    const rowTop = Math.min(...under.map(topOf));
    const row = under.filter((k) => topOf(k) <= rowTop + HAIR);
    const bosses = row.flatMap((k) => { const m = BOSS.exec(k.name); return m === null ? [] : [m[1]!]; });
    const mine = seen.filter((k) => row.includes(k) || bosses.includes(CLOCK.exec(k.name)?.[1] ?? ''));
    const words = [...of.entries()].flatMap(([j, group]) => (things[j]!.kind === 'words' && group.some((k) => mine.includes(k)) ? [j] : []));
    heads.push({ head: i, over: things[i]!.over, rowTop, rowTall: Math.max(...mine.map(footOf)) - rowTop, words });
  }
  const rows: Rows = { things, heads, ruleTops, end: Math.max(...seen.map(footOf)), least, tallest: Math.max(...seen.map((k) => k.box[H]!)) };

  // 2 to 5. The panel as high as its rows on the upright phone, the gives, the spare, the rest.
  const mostTall = f.as_rows ? f.most[1]! : panel.box[H]!;
  const fixed = footOf(panel) - topOf(foot) + f.gap;
  const key = JSON.stringify([file.shape, file.text_scale, mostTall, fixed, rows]);
  let m = KEPT.get(key);
  if (m === undefined) {
    m = made(rows, f, file.shape, mostTall, fixed);
    if (KEPT.size >= KEPT_MOST) KEPT.clear();
    KEPT.set(key, m);
  }
  if (m === null) { if (typeof pane.content_h === 'number') pane.content_h = Math.max(pane.box[H]!, rows.end); return; }

  // The rule rows as made: each rule in the middle of its row, what stands under a row under it.
  let grown = 0;
  for (const [j, rule] of rules.entries()) {
    const h = m.hs[j]!;
    for (const k of all) if (k !== rule && topOf(k) > topOf(rule)) moved(k, topOf(k) + h - least);
    moved(rule, nearHalf(ruleTops[j]! + grown + (h - f.pip) / HALF));
    grown += h - least;
  }
  // The panel: its foot fixed, its top where its height sets it; what stands in its head moves with its top.
  const top = footOf(panel) - m.tall;
  const by = top - topOf(panel);
  if (Math.abs(by) > HAIR * HAIR) {
    panel.box = panel.box.map((n, i) => (i === Y ? top : i === H ? m.tall : n));
    for (const name of WITH_HEAD) { const el = named(elements, name) as Boxed | null; if (el !== null && el.box !== undefined) moved(el, topOf(el) + by); }
  }
  // The window: under the head's rule, less what its top edge gives; as high as the rules made it.
  pane.box = pane.box.map((n, i) => (i === Y ? top + f.head - m.lift : i === H ? m.windowTall : n));
  if (typeof pane.content_h === 'number' || m.full > m.windowTall + HAIR * HAIR) pane.content_h = m.full;
}
