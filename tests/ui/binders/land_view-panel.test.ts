// THE LEVEL PANEL LAID BY THE PLAN'S OWN RULES FOR EVERY LEVEL OF THE GAME (the lead's order of Dec 8, 2026,
// 10:03 AM MT: "a test that lays the panel by your binder for every level of the game, the three states, the four
// windows and the three Text sizes, and holds the sentences of LR502 (4) named above, the upright phones and the
// spare heights among them").
// game-plan/LEAD-RULINGS.md l.661, LR502 (4), the sentences held here, each by its name below:
//   WHOLE    "An open level's panel holds whole at 100% on the upright phone, the iPad and the computer".
//            NOT HELD HERE, COUNTED APART (`beyond`): a level whose rows ask more than the two edges and the rule
//            rows can give by the next sentence. The planning's own composer scrolls such a panel (three of its
//            files as composed: the level that holds a weapon, on the iPad and the upright phone), so no rule
//            of the plan holds it whole; the count is printed and is the lead's to rule.
//   GIVES    "Where the rows ask little more than their window, its edges give, 6 pt each at the most, then the
//            rule rows, equal parts, each keeping its diamond and half its air, and nothing scrolls."
//   UPRIGHT  "On the upright phone the panel is as high as its rows, up to the room under the route, and its
//            foot is fixed".
//   SPARE    "On the iPad and the computer the panel's spare height at 100% is shared at the rules between the
//            blocks, each gap at most three times its least; the rest stands over START".
//   REST     "Where the rows scroll, at rest a head or a line of words shows whole or not at all at the window's
//            foot and top ... a head only with a third or more of its group's first row; so do a rule's diamond,
//            the reward's row".
// THE FAULT (the lead's reading of src/ui/binders/land_view.ts, the same mail): the files are composed for a
// sample level; the binder lays another level's rows into them, a hidden row takes no room and what stands under
// moves up, and the pane and the panel keep the file's size: no give, no share and no rest rule when the game
// lays the rows.
// WHAT IS READ: every level of every land of the data in its three states (to win, won, locked), each on the
// file its moment, window and Text size name; the figures of the planning's own rules (src/ui/binders/g2/
// level-panel.json, made from the planning's module by pipeline/compose/panel_rules.py); the face's own ink
// (src/ui/face-ink.json). No level, land, name, word or length is typed here.
// THE LETTERS' INK is this test's own reading by the face's figures (the highest stem over the baseline, the
// deepest hang of the words under it; a text of several lines as one thing); the planning's reading
// (dk/widgets.py ink_lines) also counts a letter's lower layer and the device's pixel. The binder reads the ink
// the planning's way, by the made table (src/ui/binders/g2/level-panel.ts); this reading stays the test's own.
// THE PORT (the lead's terms of Dec 8, 2026, 10:28 AM MT, (a) and (b)), the second group below: the binder,
// given the level each file was composed for, lays the file as the planning's composer laid it, the same rows
// at the same places and heights (PORT_ALLOWANCE); and the made table is what the planning's module gives, by
// the maker's own --check, where the composer answers on the host.
import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import styles from '../../../src/data/ui/styles.json';
import { levels } from '../../../src/data/index';
import { REVEAL_SCHEDULE } from '../../../src/sim/cards/pool';
import { clockText, each, kids, named } from '../../../src/ui/bind';
import { levelName } from '../../../src/ui/binders/g2/account';
import rulesOf from '../../../src/ui/binders/g2/level-panel.json';
import { bind, momentOf, screens } from '../../../src/ui/binders/land_view';
import type { LandView } from '../../../src/ui/binders/land_view';
import ink from '../../../src/ui/face-ink.json';
import type { LayoutElement } from '../../../src/ui/layouts';
import { linesTold } from '../../../src/ui/line-break';
import { LINE_HEIGHT, needOf, widths } from '../../../src/ui/own-words';
import { ascentOf, baseUnder, capsOf, hangOf } from '../../../src/ui/strip-words';
import { sizeAt } from '../fit/measure';
import { G2_READS_FILES_MS, boundOf, carried, g2Patience, said } from './g2-kit';
import type { Carried } from './g2-kit';

vi.setConfig({ testTimeout: G2_READS_FILES_MS });

const SCREEN = screens[0];
const FILES = carried(SCREEN);
const NONE = [].length;
const ONE = [SCREEN].length;
const TWO = ONE + ONE;
const HALF = ONE / TWO;
/** A hair of a half unit: boxes stand on half units, sums of them carry the float's dust. */
const HAIR = HALF / FILES.length / FILES.length;
/** What this reading of a letter's ink may miss either way: a unit, for the device's pixel and the baseline's whole unit (dk/widgets.py _text_ink), which no table of the game holds. A text is cut where an edge stands deeper in its ink than that. */
const SLACK = ONE;
const [TOP, TALL] = [ONE, TWO + ONE];
const PANEL = 'level panel';
const ROWS = 'level panel rows';
const FEET = ['START', 'lock line'];
const RULE = 'block rule';
/** What stands at the top level in the panel's head and moves with the panel's top. */
const PADLOCK = 'locked level padlock';
const HEAD = / head$/;
const REWARD = /^first clear (coins|rule|reward)$/;
const CLOCK = /^boss (\d+) clock$/;
const BOSS = /^boss (\d+)$/;
/** The marks of the best lord fight bar, the line of a level's record and the bar's fill, as the files name them (row O2012). */
const NOTCH = /^phase notch/;
const LONGEST = 'menu.land.longest';
const LORD_FILL = 'best lord fight bar fill';
const LORD_BAR = 'best lord fight bar';
const LORD_LINE = 'best lord fight';

interface Figures { gap: number; pip: number; pad: number; tap: number; head: number; most: number[]; as_rows: boolean }
const RULES = rulesOf as unknown as { edge: number; gap_most: number; rule_most: number; shown_part: number; give: string[]; share: string[]; shapes: Record<string, Record<string, Figures>> };
const figuresOf = (of: Carried): Figures => RULES.shapes[of.file.shape]![String(of.file.text_scale)]!;
const FACE = ink as unknown as { rise: number; fall: number };
const WEIGHTS = (styles as unknown as { styles: Record<string, { weight: number }> }).styles;

type Boxed = LayoutElement & { box: number[] };
type Pane = Boxed & { content_h?: number };
const topOf = (el: Boxed): number => el.box[TOP]!;
const footOf = (el: Boxed): number => el.box[TOP]! + el.box[TALL]!;
const shown = (pane: Pane): Boxed[] => (kids(pane).filter((k) => k.box !== undefined && k.hidden !== true) as Boxed[]).sort((a, b) => topOf(a) - topOf(b));
const isWords = (el: LayoutElement): boolean => el.text_key !== undefined || el.text !== undefined;

/** The letters' ink of a text of the pane, from its first line's top to its last line's foot, down the pane. */
function inkOf(el: Boxed, of: Carried): [number, number] {
  const size = sizeAt(el, of.file.shape, of.file.text_scale);
  // The words of the last line alone hang under it: the breaker's own lines where the words are wrapped.
  const told = linesTold(el, of.file, said(el));
  const lines = told?.length ?? needOf(el, of.file)?.lines ?? el.lines ?? ONE;
  const line = size * (el.line_height ?? LINE_HEIGHT);
  const block = lines * line;
  const from = el.valign === 'top' ? NONE : el.valign === 'bottom' ? el.box[TALL]! - block : (el.box[TALL]! - block) / TWO;
  const base = topOf(el) + from + baseUnder(line, { rise: FACE.rise * size, fall: FACE.fall * size });
  const weight = WEIGHTS[el.style ?? '']?.weight ?? NONE;
  const up = ascentOf(size, weight) ?? capsOf(size, weight) ?? size;
  return [base - up, base + (lines - ONE) * line + (hangOf(told?.[lines - ONE] ?? said(el), size, weight) ?? NONE)];
}

type Kind = 'words' | 'rule' | 'thing';
interface Thing { top: number; foot: number; kind: Kind; els: Boxed[]; head: boolean }
/** What the pane shows, as the planning's rule of the rest reads it (level_panel(), part()): a text by its ink, a rule's diamond with half a unit each way, the reward's coins, rule and figure as one line, any other thing by its box; a hairline is none. */
function thingsOf(pane: Pane, of: Carried): Thing[] {
  const out: Thing[] = [];
  const reward = shown(pane).filter((k) => REWARD.test(k.name));
  if (reward.length > NONE) out.push({ top: Math.min(...reward.map(topOf)), foot: Math.max(...reward.map(footOf)), kind: 'words', els: reward, head: false });
  // The lord's bar and its marks are one thing, whole or not there, and the line over it its head (the planning's `BAR_WHOLE`; row O2012).
  const lord = shown(pane).filter((k) => k.name === LORD_BAR || NOTCH.test(k.name));
  if (lord.length > NONE) out.push({ top: Math.min(...lord.map(topOf)), foot: Math.max(...lord.map(footOf)), kind: 'words', els: lord, head: false });
  for (const k of shown(pane)) {
    if (REWARD.test(k.name) || lord.includes(k)) continue;
    if (k.name === RULE) out.push({ top: topOf(k) - HALF, foot: footOf(k) + HALF, kind: 'rule', els: [k], head: false });
    else if (isWords(k)) { const [top, foot] = inkOf(k, of); out.push({ top, foot, kind: 'words', els: [k], head: HEAD.test(k.name) || k.name === LORD_LINE }); }
    else if (k.box[TALL]! > ONE + HAIR) out.push({ top: topOf(k), foot: footOf(k), kind: 'thing', els: [k], head: false });
  }
  return out;
}

interface Read {
  panel: Boxed; pane: Pane; foot: Boxed; end: number; content: number; scrolls: boolean;
  /** The rule rows, each from the foot of what stands over its rule to the top of what stands under it. */
  rules: number[];
  least: number; keep: number; give: number;
  /** The rows with every rule row at its least. */
  asked: number;
  /** The window the panel gives at its most, before any edge gives. */
  window: number;
  /** Whether the plan's gives hold the rows with no scroll. */
  held: boolean;
}
function read(elements: LayoutElement[], of: Carried): Read {
  const f = figuresOf(of);
  const panel = named(elements, PANEL) as Boxed;
  const pane = named(elements, ROWS) as Pane;
  const foot = FEET.map((name) => named(elements, name)).find((el) => el !== null && el.hidden !== true) as Boxed;
  const seen = shown(pane);
  const end = Math.max(NONE, ...seen.map(footOf));
  const content = pane.content_h ?? end;
  const rules = seen.filter((k) => k.name === RULE).map((r) => {
    // The best lord fight bar's row ends half the small pad under its marks (the planning's `_lord_bar`; row O2012).
    const over = Math.max(NONE, ...seen.filter((k) => k !== r && topOf(k) < topOf(r)).map((k) => footOf(k) + (NOTCH.test(k.name) ? f.pad * HALF : NONE)));
    const under = Math.min(end, ...seen.filter((k) => k !== r && topOf(k) > topOf(r)).map(topOf));
    return under - over;
  });
  const least = f.pip + f.gap;
  const keep = Math.max(f.pad, f.pip + f.gap * HALF);
  const give = Math.floor(f.gap * RULES.edge + HAIR);
  const asked = end - rules.reduce((sum, h) => sum + h - least, NONE);
  const inside = footOf(panel) - footOf(foot);
  const mostTop = f.as_rows ? f.most[NONE]! : topOf(panel);
  const window = footOf(panel) - inside - foot.box[TALL]! - f.gap - (mostTop + f.head);
  const lack = asked - window;
  const each = rules.length === NONE ? Infinity : Math.ceil(((lack - TWO * give) / rules.length) * TWO - HAIR) / TWO;
  const held = lack <= TWO * give + HAIR || (RULES.give.includes(of.file.shape) && each <= least - keep + HAIR);
  return { panel, pane, foot, end, content, scrolls: Math.max(end, content) > pane.box[TALL]! + HAIR, rules, least, keep, give, asked, window, held };
}

/** The sentences, by the names of the head of this file. */
const SENTENCES = ['WHOLE', 'GIVES', 'UPRIGHT', 'SPARE', 'REST'] as const;
type Sentence = (typeof SENTENCES)[number];
type State = 'to win' | 'won' | 'locked';
interface Fault { sentence: Sentence; of: Carried; state: State; what: string; beyond?: boolean }

/** What a laid panel does against the sentences. `last`: the land's last level, the lord's (its rows may scroll). */
function faultsOf(elements: LayoutElement[], of: Carried, state: State, last: boolean, what: string): Fault[] {
  const f = figuresOf(of);
  const r = read(elements, of);
  const out: Fault[] = [];
  const say = (sentence: Sentence, why: string, beyond?: boolean): void => { out.push({ sentence, of, state, what: `${what}: ${why}`, ...(beyond === undefined ? {} : { beyond }) }); };
  const windowTall = r.pane.box[TALL]!;

  // WHOLE: an open level's panel (to win or won; not the lord's level) at the first Text size, but on the sideways phone.
  const first = of.size === '';
  if (state !== 'locked' && !last && first && (f.as_rows || RULES.share.includes(of.file.shape)) && r.scrolls) say('WHOLE', `the rows end at ${r.end} in a window of ${windowTall}`, !r.held);
  // GIVES: where the two edges and the rule rows may give what lacks, nothing scrolls.
  if (r.held && r.scrolls) say('GIVES', `the rows ask ${r.asked} of a window of ${r.window} and scroll`);

  // UPRIGHT: the foot fixed, the top no higher than the room under the route, no bare band over the fixed foot,
  // the window as high as its rows where nothing scrolls, the panel at its most (less than a row short) where they scroll.
  if (f.as_rows) {
    const [mostTop, mostTall] = [f.most[NONE]!, f.most[ONE]!];
    const row = Math.max(...shown(r.pane).map((k) => k.box[TALL]!));
    if (Math.abs(footOf(r.panel) - (mostTop + mostTall)) > HAIR) say('UPRIGHT', `the panel's foot stands at ${footOf(r.panel)}, not at ${mostTop + mostTall}`);
    else if (topOf(r.panel) < mostTop - HAIR) say('UPRIGHT', `the panel's top stands at ${topOf(r.panel)}, over the room under the route (${mostTop})`);
    else if (topOf(r.foot) - footOf(r.pane) > f.gap + HAIR) say('UPRIGHT', `${topOf(r.foot) - footOf(r.pane)} of bare room over the fixed foot, more than the gap of ${f.gap}`);
    else if (!r.scrolls && windowTall - r.end > HALF + HAIR) say('UPRIGHT', `the window is ${windowTall} high and its rows end at ${r.end}`);
    else if (r.scrolls && !r.held && mostTall - r.panel.box[TALL]! >= row - HAIR) say('UPRIGHT', `the rows scroll in a panel ${r.panel.box[TALL]} high where ${mostTall} is the room`);
  }

  // SPARE: on the shapes that share it, where nothing scrolls and the window is higher than its rows at their
  // least, every rule row takes the same part, up to its most; the rows begin at the window's top, which stands
  // under the head's rule: what is left stands over the fixed foot.
  const spare = r.window - r.asked;
  if (RULES.share.includes(of.file.shape) && !r.scrolls && r.rules.length > NONE && spare > HAIR) {
    const more = Math.min(Math.floor((spare / r.rules.length) * TWO + HAIR) / TWO, (RULES.rule_most - ONE) * r.least);
    const off = r.rules.filter((h) => Math.abs(h - (r.least + more)) > HAIR);
    const begins = Math.min(...shown(r.pane).map(topOf));
    if (off.length > NONE) say('SPARE', `the rule rows are ${r.rules.join(', ')} high, each ${r.least + more} by the share of ${spare}`);
    else if (begins > HAIR || Math.abs(topOf(r.pane) - (topOf(r.panel) + f.head)) > HAIR) say('SPARE', `the rows begin ${begins} under a window that begins at ${topOf(r.pane)}`);
  }

  // REST: where the rows scroll, the window's foot with the list at its top, and its top with the list at its end.
  if (r.scrolls) {
    const things = thingsOf(r.pane, of);
    const y = windowTall;
    const deep = (t: Thing, at: number): boolean => { const slack = t.kind === 'words' ? SLACK : HAIR; return t.top < at - slack && t.foot > at + slack; };
    const cut = things.find((t) => deep(t, y) && (t.kind !== 'thing' || y - t.top < (t.foot - t.top) / RULES.shown_part - HAIR));
    if (cut !== undefined) say('REST', `the window's foot at ${y} cuts "${cut.els[NONE]!.name}" (${cut.top.toFixed(TWO)} to ${cut.foot.toFixed(TWO)})`);
    else {
      // A head that shows stands with a third or more of its group's first row, and one whole line of that row's words.
      const lone = things.filter((t) => t.head && t.top < y - HAIR).find((h) => {
        const under = shown(r.pane).filter((k) => !HEAD.test(k.name) && !CLOCK.test(k.name) && k.box[TALL]! > ONE + HAIR && topOf(k) >= footOf(h.els[NONE]!) - HAIR);
        if (under.length === NONE) return false;
        const rowTop = Math.min(...under.map(topOf));
        const row = under.filter((k) => topOf(k) <= rowTop + HAIR);
        const rowTall = Math.max(...row.map((k) => k.box[TALL]!));
        const n = row.flatMap((k) => { const m = BOSS.exec(k.name); return m === null ? [] : [m[ONE]!]; })[NONE];
        const mine = things.filter((t) => t.kind === 'words' && t.els.some((k) => row.includes(k) || (n !== undefined && CLOCK.exec(k.name)?.[ONE] === n)));
        return y - rowTop < rowTall / RULES.shown_part - HAIR || (mine.length > NONE && Math.min(...mine.map((t) => t.foot)) > y + HAIR);
      });
      if (lone !== undefined) say('REST', `the head "${lone.els[NONE]!.name}" stands alone at the window's foot at ${y}`);
    }
    const t = Math.max(r.content, r.end) - windowTall;
    const top = things.find((th) => th.kind === 'words' && deep(th, t));
    if (top !== undefined) say('REST', `with the list at its end the window's top at ${t} cuts "${top.els[NONE]!.name}" (${top.top.toFixed(TWO)} to ${top.foot.toFixed(TWO)})`);
  }
  return out;
}

const STATES: readonly State[] = ['to win', 'won', 'locked'];
/** The states a level stands in once its weapon is revealed: the reveal is written in a ride of the level (exact-rules E3). */
const REVEALED_IN: readonly State[] = ['to win', 'won'];
/** The view of a level in a state: the levels before it won; itself too; none. */
function viewOf(land: string, all: number[], level: number, state: State): LandView {
  return { gold: NONE, land, level, cleared: state === 'locked' ? [] : all.filter((n) => (state === 'won' ? n <= level : n < level)) };
}
/**
 * The records of a level ridden and not won (row O2012; ./land_view-records.test.ts holds what they say): a
 * longest ride of the level, and on a land's last level a fall in its lord's ring. The figures are the test's own:
 * the rows are as high whatever clock and share they show.
 */
const ridden = (view: LandView, lord: boolean): LandView => ({ ...view, longest: { [view.level]: ONE }, ...(lord ? { lordBest: HALF } : {}) });
const stateOfMoment = (moment: string): State => (/locked/.test(moment) ? 'locked' : /cleared/.test(moment) ? 'won' : 'to win');

const BEYOND = ' (beyond the gives)';
const FAULTS: Fault[] = [];
let PANELS = NONE;
/** The count of the faults of a sentence by window, Text size and state: the lines the lead reads. */
function counts(sentence: Sentence): string[] {
  const by = new Map<string, number>();
  for (const f of FAULTS.filter((x) => x.sentence === sentence)) {
    const key = `${f.of.family}${f.of.size} ${f.state}${f.beyond === true ? BEYOND : ''}`;
    by.set(key, (by.get(key) ?? NONE) + ONE);
  }
  return [...by].sort().map(([k, n]) => `${sentence} ${k}: ${n}`);
}

describe('the level panel laid by the plan\'s own rules, every level of the game in its three states, the four windows, the three Text sizes', () => {
  beforeAll(async () => {
    await widths();
    for (const land of levels) {
      const all = land.levels.map((l) => l.level);
      for (const level of all) {
        for (const state of STATES) {
          const view = viewOf(land.code!, all, level, state);
          // A land's first level is never locked: the view of no level won shows it to win.
          if (state === 'locked' && momentOf(view) !== 'level_locked') continue;
          for (const of of FILES.filter((x) => x.moment === momentOf(view))) {
            PANELS += ONE;
            FAULTS.push(...faultsOf(boundOf(bind, SCREEN, of, view), of, state, level === all[all.length - ONE], `${of.name}, ${land.code} level ${level} ${state}`));
          }
        }
        // A level ridden and not won (row O2012): its longest ride under its length; a land's last level once more with the lord's bar.
        const last = level === all[all.length - ONE];
        for (const lord of last ? [false, true] : [false]) {
          const view = ridden(viewOf(land.code!, all, level, 'to win'), lord);
          const files = FILES.filter((x) => x.moment === momentOf(view));
          expect(files.length, `${land.code} level ${level} ridden${lord ? ', the lord\'s bar' : ''}`).toBeGreaterThan(NONE);
          for (const of of files) {
            PANELS += ONE;
            FAULTS.push(...faultsOf(boundOf(bind, SCREEN, of, view), of, 'to win', last, `${of.name}, ${land.code} level ${level} ridden${lord ? ', the lord\'s bar' : ''}`));
          }
        }
        // A level whose found weapon is revealed (LR418): its row names the weapon by its own words and wears its icon; to win and won.
        const lent = REVEAL_SCHEDULE.find((r) => String(r.level) === levelName(land.code!, level));
        if (lent === undefined) continue;
        for (const state of REVEALED_IN) {
          const view: LandView = { ...viewOf(land.code!, all, level, state), revealed: [String(lent.weapon)] };
          for (const of of FILES.filter((x) => x.moment === momentOf(view))) {
            PANELS += ONE;
            FAULTS.push(...faultsOf(boundOf(bind, SCREEN, of, view), of, state, level === all[all.length - ONE], `${of.name}, ${land.code} level ${level} ${state}, ${lent.weapon} revealed`));
          }
        }
      }
    }
  }, g2Patience('landPanelsLaid'));

  it('reads every level in each state it can stand in, on a file of each window at each Text size, and the planning\'s own files hold every sentence by this reading', () => {
    const all = levels.reduce((sum, land) => sum + land.levels.length, NONE);
    const windows = new Set(FILES.map((x) => `${x.family}${x.size}`)).size;
    expect(windows).toBe(Object.values(RULES.shapes).reduce((sum, sizes) => sum + Object.keys(sizes).length, NONE));
    // Every level to win and won; every level but a land's first locked.
    // And every level of the rules' schedule once more to win and won, its weapon revealed.
    // And every level once more ridden and not won, and every land's last level with its lord's bar (row O2012).
    expect(PANELS).toBe((all * STATES.length - levels.length + REVEAL_SCHEDULE.length * REVEALED_IN.length + all + levels.length) * windows);
    // The files as composed, each for its own sample level: the planning's composer laid them by these rules.
    const own = FILES.flatMap((of) => faultsOf(structuredClone(of.file.elements), of, stateOfMoment(of.moment), false, `${of.name} as composed`));
    console.log(`the level panel: ${PANELS} panels laid; the ${FILES.length} files as composed: ${own.length} faults by this reading`);
    for (const line of own.map((f) => `${f.sentence} ${f.what}`)) console.log(line);
    expect(own.filter((f) => f.beyond !== true).map((f) => `${f.sentence} ${f.what}`)).toEqual([]);
  });

  for (const sentence of SENTENCES) {
    it(`${sentence}: no panel of the game stands against the sentence`, () => {
      const all = FAULTS.filter((f) => f.sentence === sentence);
      const mine = all.filter((f) => f.beyond !== true);
      console.log(`${sentence}: ${mine.length} of ${PANELS} panels; counted apart, beyond what the plan's gives hold: ${all.length - mine.length}`);
      for (const line of counts(sentence)) console.log(line);
      for (const f of mine.slice(NONE, TWO + ONE)) console.log(`  e.g. ${f.what}`);
      for (const f of all.filter((x) => x.beyond === true)) console.log(`  beyond: ${f.what}`);
      expect(mine.length, counts(sentence).filter((line) => !line.includes(BEYOND)).join('; ')).toBe(NONE);
    });
  }
});

// THE PORT. What the binder's rules may stand off the composer's, in the layout's units: nothing.
const PORT_ALLOWANCE = NONE;
const ROOT = fileURLToPath(new URL('../../../', import.meta.url));
const MAKER = 'pipeline/compose/panel_rules.py';
/** Whether python3 answers here with the planning's composer and what it reads the faces with (the maker needs all of it; as tests/ui/caps-on-plates.test.ts asks for Pillow). */
const COMPOSER = existsSync(`${ROOT}research/round7/compose/screens/land_view.py`) && spawnSync('python3', ['-c', 'import PIL, uharfbuzz, fontTools'], { encoding: 'utf8' }).status === NONE;

describe('the level panel\'s rules are the planning\'s own: the port held to the files as composed', () => {
  beforeAll(async () => { await widths(); }, G2_READS_FILES_MS);

  /** The level a file was composed for, read from the file: the land its title names, the seal its ring stands on, the state its moment names. */
  function sampleOf(of: Carried): { view: LandView; what: string } {
    const title = [...each(of.file.elements)].find((el) => el.vars?.['land_caps'] !== undefined)!.vars!['land_caps'];
    const land = levels.find((x) => x.name.toUpperCase() === title)!;
    const level = Number(of.file.elements.find((el) => /^selected ring/.test(el.name))!.name.match(/\d+/)![NONE]);
    const state = stateOfMoment(of.moment);
    const view = viewOf(land.code!, land.levels.map((l) => l.level), level, state);
    // The records the file was composed with (row O2012): a line of the longest ride, a bar of the lord's best.
    const all = [...each(of.file.elements)];
    const fill = all.find((el) => el.name === LORD_FILL);
    // The clock the file composes, in the wave clock's ticks: the rule of the rest reads the letters' ink, and a figure may stand over a letter.
    const clock = all.find((el) => el.text_key === LONGEST)?.vars?.['clock'];
    let ticks = NONE;
    if (clock !== undefined) while (clockText(ticks) !== clock) ticks += ONE;
    return { view: { ...view, ...(clock === undefined ? {} : { longest: { [level]: ticks } }), ...(fill?.amount === undefined ? {} : { lordBest: fill.amount }) }, what: `${of.name}, ${land.code} level ${level} ${state}` };
  }

  it('the binder lays each of the files, for the level it was composed for, as the planning\'s composer laid it: the panel, its window, its fixed foot, the lock, every row and rule at the same place and height, the same rows hidden, the list as long', () => {
    const misses: string[] = [];
    let most = NONE;
    for (const of of FILES) {
      const { view, what } = sampleOf(of);
      expect(momentOf(view), what).toBe(of.moment);
      const laid = boundOf(bind, SCREEN, of, view);
      const off = (a: LayoutElement | null, b: LayoutElement | null, name: string): void => {
        if (a === null || b === null) { if (a !== b) misses.push(`${what}: ${name} stands in one alone`); return; }
        if ((a.hidden === true) !== (b.hidden === true)) { misses.push(`${what}: ${name} is ${a.hidden === true ? 'hidden' : 'shown'}, composed ${b.hidden === true ? 'hidden' : 'shown'}`); return; }
        if (a.hidden === true || b.box === undefined) return;
        b.box.forEach((was, i) => {
          const by = Math.abs(a.box![i]! - was);
          most = Math.max(most, by);
          if (by > PORT_ALLOWANCE) misses.push(`${what}: ${name} box[${i}] ${a.box![i]} for ${was}`);
        });
      };
      for (const name of [PANEL, ROWS, ...FEET, PADLOCK]) off(named(laid, name), named(of.file.elements, name), name);
      const [pane, was] = [named(laid, ROWS) as Pane, named(of.file.elements, ROWS) as Pane];
      const long = Math.abs((pane.content_h ?? NONE) - (was.content_h ?? NONE));
      most = Math.max(most, long);
      if (long > PORT_ALLOWANCE) misses.push(`${what}: the list is ${pane.content_h} long for ${was.content_h}`);
      expect(kids(pane).map((k) => k.name), what).toEqual(kids(was).map((k) => k.name));
      kids(pane).forEach((k, at) => off(k, kids(was)[at]!, `${k.name} (${at})`));
    }
    console.log(`the port: ${FILES.length} files, each for its own level; the greatest difference of a place or a height: ${most}; the allowance: ${PORT_ALLOWANCE}; ${misses.length} misses`);
    expect(misses.length, `${misses.length} places stand off the composed files; the first: ${misses[NONE]}`).toBe(NONE);
  });

  it.skipIf(!COMPOSER)('the made table of the rules\' figures is what the planning\'s module gives now: the maker\'s own --check, where python3 answers with the planning\'s composer', () => {
    const ran = spawnSync('python3', ['-B', MAKER, '--check'], { cwd: ROOT, encoding: 'utf8' });
    expect(`${ran.status} ${ran.stdout.trim()}`).toMatch(/^0 panel_rules\.py: /);
  });
});
