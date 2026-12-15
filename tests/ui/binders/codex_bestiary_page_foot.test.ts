// THE PAGE OF A BODY THAT IS MET TURNS AS FAR AS ITS FOOT, AND EVERY WORD OF IT COMES IN SIGHT (the lead's ask
// pr280 of Dec 13, 2026, 3:51 AM MT: "whether SLAIN and the description can be reached at 125 and at 150 [...]
// and which test of yours shows it"; game-plan/GAME-PLAN-text.md l.34, the words that grow; game-plan/
// LEAD-RULINGS.md LR363, "whole rows and one cut row; rows and text never shrink", which names Build and Stats
// and no Bestiary: read here by likeness, floor reader 5's word of Dec 13, 2026, 4:11 AM MT).
// tests/ui/binders/codex_bestiary_unmet.test.ts
// holds the pane's end for a body not met; this holds, for every body met and opened, on every carried file of
// its page kind, in every family and at every Text size:
// (1) THE BINDER'S OWN WORD: a pane's travel as the laid file says it (its `content_h`, or its own height where
//     it does not turn) ends at or under the foot of the lowest thing it shows;
// (2) THROUGH THE COMPOSER, as the page calls it, in the family's judged window: each list of the page that
//     turns is walked from its top to its end, and every row of pixels of every word it shows comes in sight at
//     some stop; every word the binder laid in it is shown at one stop at least;
// (3) THE WALK PASSES NOTHING BY (floor reader 5's word of Dec 13, 2026, 4:11 AM MT: "a pane with none is passed
//     by in silence"): every pane of the page that holds a thing under its window's foot is a list that turns
//     by the composer, so the walk of (2) takes it, and the lists walked are as many as the panes that hold.
// Each clause has its tooth: a made case through the same reader. Every expectation is read from the data, the
// layouts as carried and the composer's own answer; no page is drawn, no number of the game is typed.
import '../fit/limit-files';
import { describe, expect, it } from 'vitest';
import showcase from '../../../config/showcase.json';
import { each, kids } from '../../../src/ui/bind';
import { PAGES, bestiaryMoment, bodyIds, pageOf, show, shownView } from '../../../src/ui/binders/codex_bestiary';
import { compose } from '../../../src/ui/compose';
import type { Composed } from '../../../src/ui/compose';
import { panesOf, widths } from '../../../src/ui/own-words';
import type { LayoutElement, LayoutFile } from '../../../src/ui/layouts';
import { layoutWindow } from '../../../src/ui/window-rule';
import { nameOf, words } from '../../../src/ui/words';
import { WINDOW_NAMES, windowOf } from '../../app/helpers';
import { everyFile, said, showing } from './screens3_helpers';

await widths();

const SCREEN = 'codex_bestiary';
const HAIR = 1e-6;
/** Every body on every file of a page kind, in the four families at the three Text sizes: a long walk. */
const WALKS_EVERY_BODY_MS = 240_000;
const [Y, H] = [1, 3] as const;
type Pane = LayoutElement & { content_h?: number };

/** A pane as laid: how far it turns, and the foot of the lowest thing it shows (both in the pane's own units). */
interface Laid { at: string; pane: string; travel: number; foot: number; turns: boolean }
const footOf = (pane: LayoutElement): number => Math.max(0, ...kids(pane).filter((k) => k.box !== undefined && k.hidden !== true).map((k) => k.box![Y]! + k.box![H]!));
const laidOf = (els: LayoutElement[], at: string): Laid[] =>
  panesOf(els).map((pane: Pane) => ({ at, pane: pane.name, travel: Math.max(pane.content_h ?? 0, pane.box![H]!), foot: footOf(pane), turns: (pane.content_h ?? 0) > pane.box![H]! + HAIR }));
/** THE READER: the panes whose travel ends over the foot of what they show. */
const short = (rows: readonly Laid[]): string[] => rows.filter((r) => r.travel < r.foot - HAIR).map((r) => `${r.at} ${r.pane}: turns to ${r.travel}, holds to ${r.foot}`);

// THROUGH THE COMPOSER (src/ui/compose.ts, as the page calls it): a list that turns is walked from its top to its
// end, and every row of pixels of every word it shows must come in sight at some stop.
const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
const windowFor = (file: LayoutFile) => WINDOWS.map(windowOf).find((win) => layoutWindow(win).family === file.shape)!;
/** A list is walked in steps of this part of its window's height: every row of it stands in sight at one stop at least. */
const PART = 2;
/** The composer's own least of a row ("less than a pixel below the box is the stroke of a face, not a row"). */
const PIXEL = 1;
/** A word a list showed on the walk: how many of its rows of pixels never came in sight; `laid` false: a word the binder laid in the pane that no stop showed. */
interface Seen { at: string; list: string; word: string; lost: number; laid: boolean }
type Span = [number, number];
/** How much of `whole` the spans leave uncovered. */
function uncovered(whole: Span, spans: Span[]): number {
  let from = whole[0], lost = 0;
  for (const [a0, a1] of [...spans].sort((p, q) => p[0] - q[0])) {
    if (a0 > from) lost += Math.min(a0, whole[1]) - from;
    from = Math.max(from, a1);
    if (from >= whole[1]) break;
  }
  return lost + Math.max(0, whole[1] - from);
}
/** The composer's list that turns for a pane, or none: the one find of the walk and of the count of what it passes by. */
const listOf = (rest: Composed, pane: LayoutElement) => rest.scrolls.find((sc) => sc.name === pane.name && sc.axis !== 'x' && sc.over > 0);
/** Whether a pane holds a thing under its window's foot, as the binder laid it. */
const holds = (pane: LayoutElement): boolean => footOf(pane) > pane.box![H]! + HAIR;
/** The composer's answer for a page at rest, as the page calls it in the family's judged window. */
function atRest(file: LayoutFile, els: LayoutElement[]): Composed {
  const win = windowFor(file);
  return compose({ ...file, elements: els }, layoutWindow(win), { overScene: false, words, nameOf, deviceScale: win.deviceScale, scroll: {} });
}
/** THE READER: the panes of the page that hold a thing under their window's foot and are no list that turns by the composer: what the walk would pass by. */
const passedBy = (file: LayoutFile, els: LayoutElement[], at: string): string[] => {
  const rest = atRest(file, els);
  return panesOf(pageOf(els)).filter((pane) => holds(pane) && listOf(rest, pane) === undefined).map((pane) => `${at} ${pane.name}: holds to ${footOf(pane)} in a window of ${pane.box![H]!} and is no list that turns`);
};
/** The page's lists that turn, walked: every word each showed, and every word the binder laid in its pane. */
function walked(file: LayoutFile, els: LayoutElement[], at: string): Seen[] {
  const win = windowFor(file);
  const draw = (scroll: Record<string, number>): Composed => compose({ ...file, elements: els }, layoutWindow(win), { overScene: false, words, nameOf, deviceScale: win.deviceScale, scroll });
  const rest = draw({});
  const out: Seen[] = [];
  for (const pane of panesOf(pageOf(els))) {
    const list = listOf(rest, pane);
    if (list === undefined) continue;
    const found: { word: string; x: number; top: number; height: number; spans: Span[] }[] = [];
    const step = list.rect.height / PART;
    for (let stop = 0; ; stop += step) {
      const to = Math.min(stop, list.over);
      const made = to === 0 ? rest : draw({ [list.name]: to });
      for (const item of made.items) {
        if (item.kind !== 'text') continue;
        const r = item.rect;
        if (!(r.x < list.rect.x + list.rect.width && r.x + r.width > list.rect.x && r.y < list.rect.y + list.rect.height && r.y + r.height > list.rect.y)) continue;
        // A word is known by its words, its place across and its place down the list as the list at rest would show
        // it; a word the window cuts may be laid a little off where it stands whole, so its place down is held to
        // within half its own height, and what was in sight is told from its own top.
        const top = r.y + to;
        const c = item.clip ?? r;
        const span: Span = [Math.max(r.y, c.y) - r.y, Math.min(r.y + r.height, c.y + c.height) - r.y];
        const had = found.find((f) => f.word === item.text && Math.abs(f.x - r.x) < PIXEL && Math.abs(f.top - top) < r.height / PART);
        if (had === undefined) found.push({ word: item.text, x: r.x, top, height: r.height, spans: [span] });
        else had.spans.push(span);
      }
      if (to >= list.over) break;
    }
    for (const f of found) out.push({ at, list: list.name, word: f.word, lost: uncovered([0, f.height], f.spans), laid: true });
    const shown = new Set(showing(els));
    for (const el of each([pane])) {
      const word = shown.has(el) ? said(el) : '';
      if (word !== '' && !found.some((f) => f.word === word)) out.push({ at, list: list.name, word, lost: 0, laid: false });
    }
  }
  return out;
}
/** THE READER: the words of which a row never came in sight, and the words laid that no stop showed. */
const unseen = (rows: readonly Seen[]): string[] => rows.filter((r) => !r.laid || r.lost >= PIXEL).map((r) => `${r.at} ${r.list}: "${r.word}" ${r.laid ? `${r.lost} px never in sight` : 'laid and never shown'}`);

const pages = everyFile(SCREEN).filter((f) => (Object.values(PAGES) as string[]).includes(f.moment));
const a = shownView();

describe('the Bestiary\'s page of a body that is met turns as far as its foot', () => {
  it('on every carried file of its page kind, every body met and opened: each pane\'s travel ends at or under the foot of the lowest thing it shows', () => {
    const rows: Laid[] = [];
    let turning = 0;
    for (const { file, moment, family, size } of pages) {
      // ROW O4112: the bodies laid on this file are counted, so that the title's "every carried file of its page
      // kind" is not asked of a file on which no body is laid.
      let bodies = 0;
      for (const id of bodyIds().filter((body) => bestiaryMoment(body) === moment)) {
        const els = structuredClone(file.elements);
        show(els, { ...a, met: bodyIds(), opened: id }, file);
        const got = laidOf(els, `${id} ${family}${size}`);
        turning += got.filter((r) => r.turns).length;
        rows.push(...got);
        bodies += 1;
      }
      expect(bodies, `${moment} ${family}${size}`).toBeGreaterThan(0);
    }
    console.log(`${pages.length} files of ${new Set(pages.map((p) => p.moment)).size} page kinds; ${rows.length} panes laid, ${turning} of them turn; ${short(rows).length} end over their foot`);
    expect(rows.length).toBeGreaterThan(0);
    expect(turning).toBeGreaterThan(0);
    expect(short(rows)).toEqual([]);
  }, WALKS_EVERY_BODY_MS);

  it('through the composer, each list of the page that turns walked from its top to its end: every row of every word it shows comes in sight at some stop, and every word the binder laid in it is shown', () => {
    const rows: Seen[] = [];
    let lists = 0;
    const began = Date.now();
    for (const { file, moment, family, size } of pages) {
      for (const id of bodyIds().filter((body) => bestiaryMoment(body) === moment)) {
        const els = structuredClone(file.elements);
        show(els, { ...a, met: bodyIds(), opened: id }, file);
        const got = walked(file, els, `${id} ${family}${size}`);
        lists += new Set(got.map((r) => r.list)).size;
        rows.push(...got);
      }
    }
    console.log(`${lists} lists that turn walked; ${rows.length} words shown; ${unseen(rows).length} with a row never in sight or never shown; ${Date.now() - began} ms`);
    for (const line of unseen(rows).slice(0, PART * PART * PART)) console.log(line);
    expect(lists).toBeGreaterThan(0);
    expect(unseen(rows)).toEqual([]);
  }, WALKS_EVERY_BODY_MS);

  it('the walk passes nothing by: every pane of the page that holds a thing under its window\'s foot is a list that turns by the composer, and the lists walked are as many as the panes that hold', () => {
    const named: string[] = [];
    let panes = 0, holding = 0, lists = 0;
    for (const { file, moment, family, size } of pages) {
      for (const id of bodyIds().filter((body) => bestiaryMoment(body) === moment)) {
        const els = structuredClone(file.elements);
        show(els, { ...a, met: bodyIds(), opened: id }, file);
        const rest = atRest(file, els);
        const mine = panesOf(pageOf(els));
        panes += mine.length;
        holding += mine.filter(holds).length;
        lists += mine.filter((pane) => listOf(rest, pane) !== undefined).length;
        named.push(...passedBy(file, els, `${id} ${family}${size}`));
      }
    }
    console.log(`${panes} panes of the page; ${holding} hold a thing under their window's foot; ${lists} are a list that turns by the composer; ${named.length} hold and are passed by`);
    for (const line of named.slice(0, PART * PART * PART)) console.log(line);
    expect(holding).toBeGreaterThan(0);
    expect(named).toEqual([]);
    expect(lists).toBe(holding);
  }, WALKS_EVERY_BODY_MS);

  it('THE TOOTH OF WHAT THE WALK PASSES BY: a page as the binder laid it is not named; the same page with a pane more that holds a thing under its foot of which nothing is drawn is named, by that pane alone', () => {
    const { file, moment, family, size } = pages[0]!;
    const id = bodyIds().find((body) => bestiaryMoment(body) === moment)!;
    const els = structuredClone(file.elements);
    show(els, { ...a, met: bodyIds(), opened: id }, file);
    const at = `${id} ${family}${size}`;
    expect(passedBy(file, els, at)).toEqual([]);
    const pane = panesOf(pageOf(els))[0]!;
    const [, , w, h] = pane.box as [number, number, number, number];
    const more = `${at} more`;
    pane.children!.push({ name: more, box: [0, footOf(pane), w, h / PART], clip: 'y', children: [{ name: `${more} under`, box: [0, h, w, h / PART] }] } as LayoutElement);
    const named = passedBy(file, els, at);
    expect(named).toHaveLength(1);
    expect(named[0]).toContain(more);
  }, WALKS_EVERY_BODY_MS);

  it('THE TOOTH OF THE WALK: a word whole at one stop is not named; a word whose two sightings leave rows between them is named with those rows; less than a pixel left is the stroke of a face and is not named; a word laid and shown at no stop is named', () => {
    const tall = PART * PART * PART * PART;
    const at = 'made';
    const row = (word: string, spans: Span[], laid = true): Seen => ({ at, list: at, word, lost: uncovered([0, tall], spans), laid });
    expect(unseen([row('whole', [[0, tall]])])).toEqual([]);
    expect(unseen([row('whole by two', [[0, tall / PART], [tall / PART, tall]])])).toEqual([]);
    const gap = row('a gap', [[0, tall / PART - PIXEL], [tall / PART + PIXEL, tall]]);
    expect(gap.lost).toBe(PIXEL + PIXEL);
    expect(unseen([gap])).toHaveLength(1);
    expect(unseen([gap])[0]).toContain('a gap');
    expect(unseen([row('its foot never', [[0, tall - PIXEL]])])).toHaveLength(1);
    expect(unseen([row('a hair', [[0, tall - PIXEL / PART]])])).toEqual([]);
    expect(unseen([row('never shown', [[0, tall]], false)])).toHaveLength(1);
  });

  it('THE TOOTH OF THE WALK ON A PAGE: a page as the binder laid it is not named; the same page with one of its own words laid once more under its foot, inside a window half the word\'s height that never turns, is named for that word', () => {
    const { file, moment, family, size } = pages[0]!;
    const id = bodyIds().find((body) => bestiaryMoment(body) === moment)!;
    const els = structuredClone(file.elements);
    show(els, { ...a, met: bodyIds(), opened: id }, file);
    const at = `${id} ${family}${size}`;
    expect(walked(file, els, at).length).toBeGreaterThan(0);
    expect(unseen(walked(file, els, at))).toEqual([]);
    const pane = panesOf(pageOf(els))[0]!;
    const shown = new Set(showing(els));
    const word = kids(pane).filter((k) => shown.has(k) && k.box !== undefined && said(k) !== '').at(-1)!;
    const [x, , w, h] = word.box as [number, number, number, number];
    const again = { ...structuredClone(word), box: [0, 0, w, h] } as LayoutElement;
    pane.children!.push({ name: at, box: [x, footOf(pane), w, h / PART], clip: true, children: [again] } as LayoutElement);
    const named = unseen(walked(file, els, at));
    expect(named).toHaveLength(1);
    expect(named[0]).toContain(said(word));
  }, WALKS_EVERY_BODY_MS);

  it('THE TOOTH OF THE TRAVEL: a page as the binder laid it is not named; the same page with its deepest pane\'s travel cut two hairs over its foot is named, by that pane alone', () => {
    const { file, moment, family, size } = pages[0]!;
    const id = bodyIds().find((body) => bestiaryMoment(body) === moment)!;
    const els = structuredClone(file.elements);
    show(els, { ...a, met: bodyIds(), opened: id }, file);
    const whole = laidOf(els, `${id} ${family}${size}`);
    expect(short(whole)).toEqual([]);
    const deep = whole.reduce((best, r) => (r.foot > best.foot ? r : best));
    const cut = whole.map((r) => (r === deep ? { ...r, travel: r.foot - HAIR - HAIR } : r));
    expect(short(cut)).toHaveLength(1);
    expect(short(cut)[0]).toContain(deep.pane);
  }, WALKS_EVERY_BODY_MS);
});
