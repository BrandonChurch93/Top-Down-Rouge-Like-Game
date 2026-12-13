// The lists of Defeat and of Victory where they scroll (the lead's rows of Dec 6, 2026, 8:51 AM MT, after the
// Pause line): "(1) THE SUM ALWAYS IN VIEW: on the sideways phone the first view hides the gold's sum plate (the
// plus figure and Already in your purse) under the button row; rule: on every window the sum plate stands
// outside what scrolls, in view from the first step of the screen. (2) NO ROW CUT THROUGH ITS WORDS at rest:
// sideways phone, the button row cuts the damage list through the words of Knight's Lance and the gold list
// under its third row; rule: what scrolls rests on whole rows at its start and its end, and where rows lie out
// of sight the cut edge fades softly so the eye knows more is there; the one bar at the right may stay as it
// is. (3) UPRIGHT PHONE: the first view holds gold and sum and no weapon row: ACCEPTED as built, with rule (2)'s
// fade at the lower edge."
// Held here on the binder as the page calls it, in every carried file of the two screens, each bound to an ended
// ride with a weapon on every row the file has (a defeat inside a ring with its form at hand), and composed in
// the window of its family: what scrolls and how far is the composer's own account (`scrolls`), not this test's.
// No number of the game is typed: the totals are the test's own figures.
import '../fit/limit-loop';
import { beforeAll, describe, expect, it } from 'vitest';
import { makeCore, WINDOW_NAMES, toDefeat } from '../../app/helpers';
import { weapons } from '../../../src/data/index';
import { stepHz } from '../../../src/sim/contract/ticks';
import { each, kids } from '../../../src/ui/bind';
import { DEEDS_FORM, bind as bindResults, screens } from '../../../src/ui/binders/results';
import type { Composed } from '../../../src/ui/compose';
import { widths } from '../../../src/ui/own-words';
import { ITEMS } from '../../../src/ui/binders/store';
import type { LayoutElement, LayoutFile } from '../../../src/ui/layouts';
import type { State } from '../../../src/sim/contract/index';
import { carried, composedOf, FAMILIES, G2_READS_FILES_MS, inRoomOf, isRing, roadOf, wonOf } from './g2-kit';

/** The moments of a weapon revealed, by the ending of their names (victory_weapon_revealed, defeat_weapon_revealed). */
const REVEALED = /weapon_revealed$/;
const ROWS_FORM = 'defeat_standard';
const [, , UPRIGHT] = FAMILIES;
/** The time every weapon is held and the step between two totals, the test's own. */
const TEN = '0123456789'.length;
const HELD_S = TEN * TEN * TEN;
/** Less than this of a unit of the layout is the arithmetic's own; a pixel is the composer's own least (src/ui/compose.ts: "Less than a pixel below the box is the stroke of a face, not a row"). */
const HAIR = 1e-3;
const PIXEL = 1;
/**
 * No file is left out: the two that were (the sideways phone at the largest Text size with a weapon revealed, of
 * Victory and of Defeat, whose list holds the three stats and the things won over its two boxes) stand with the
 * sum beside the list and the things won inside the list (the lead's word of Dec 6, 2026, 10:44 AM MT, question 2).
 */
const NOT_BUILT: string[] = [];

function ended(): { state: State; ui: ReturnType<ReturnType<typeof makeCore>['ui']> } {
  const core = makeCore(WINDOW_NAMES[0]!);
  core.act('menu.title.ride');
  core.step();
  toDefeat(core);
  const state = core.state()!;
  expect(state.run.end).not.toBeNull();
  return { state: structuredClone(state), ui: core.ui() };
}

const isRow = (el: LayoutElement): boolean => /^damage row [^,]*$/.test(el.name) && kids(el).length > 0;
const isArt = (el: LayoutElement): boolean => /^damage art /.test(el.name) && el.picture !== undefined && el.box !== undefined;
const isLine = (el: LayoutElement): boolean => /^line /.test(el.name) && !/ amount$/.test(el.name);
const isPane = (el: LayoutElement): boolean => el.clip === 'y' || el.clip === true;
const isSum = (el: LayoutElement): boolean => /^total gold: /.test(el.name);
const isStat = (el: LayoutElement): boolean => /^stat plate /.test(el.name) && el.box !== undefined;
/** The stats a results screen shows: TIME, KILLS and LEVEL (a count of this file). */
const STATS = ['TIME', 'KILLS', 'LEVEL'].length;
const isButton = (el: LayoutElement): boolean => el.role === 'primary' || el.role === 'secondary';
const worded = (el: LayoutElement): boolean => el.text_key !== undefined || el.text !== undefined || el.name_id !== undefined;
const IDS = Object.keys(weapons).sort();
/** A weapon the Store sells at a price: the first of the Store's own list (src/ui/binders/store.ts). */
const SOLD = ITEMS.find((i) => i.price !== null && IDS.includes(i.id))!.id;
interface Box { x: number; y: number; w: number; h: number }
const boxOf = (el: LayoutElement, dx = 0, dy = 0): Box => ({ x: (el.box?.[0] ?? 0) + dx, y: (el.box?.[1] ?? 0) + dy, w: el.box?.[2] ?? 0, h: el.box?.[3] ?? 0 });
const laps = (a: Box, b: Box): boolean => a.x < b.x + b.w - HAIR && b.x < a.x + a.w - HAIR && a.y < b.y + b.h - HAIR && b.y < a.y + a.h - HAIR;
/** The rows of a window, in the window's own units from its top: a row of the damage whole, every other shown thing with words by itself. */
function rowsIn(pane: LayoutElement): { name: string; top: number; foot: number }[] {
  const out: { name: string; top: number; foot: number }[] = [];
  const walk = (el: LayoutElement, dy: number): void => {
    if (el.hidden === true) return;
    const box = boxOf(el, 0, dy);
    if (isRow(el) || worded(el)) { out.push({ name: el.name, top: box.y, foot: box.y + box.h }); return; }
    for (const k of kids(el)) walk(k, box.y);
  };
  for (const k of kids(pane)) walk(k, 0);
  return out;
}

interface Bound { at: string; family: string; elements: LayoutElement[]; composed: Composed; composedAs: LayoutElement[][] }
function boundAll(): Bound[] {
  const { state, ui } = ended();
  // The form of a deed's row (row O1789) is no tree a player sees: the binder takes its row alone
  // (src/ui/binders/results.ts `DEEDS_FORM`; tests/ui/binders/results-deed-lines.test.ts holds what it lays).
  const all = screens.flatMap((screen) => carried(screen).filter((c) => !Object.values(DEEDS_FORM).includes(c.moment)).map((c) => ({ screen, ...c })));
  const formOf = (family: string, size: string, like: string): LayoutFile | null => all.find((c) => c.moment === inRoomOf(like, ROWS_FORM) && c.family === family && c.size === size)?.file ?? null;
  return all.map((c) => {
    const most = [...each(c.file.elements)].filter(isRow).length;
    const own = structuredClone(state);
    const end = own.run.end!;
    const slot = own.build.weapons[0]!;
    own.stats.damageByWeapon = Object.fromEntries(IDS.slice(0, most).map((id, i) => [id, (most - i) * HELD_S]));
    own.build.weapons = IDS.slice(0, most).map((id) => ({ ...structuredClone(slot), item: id, since: end.tick - HELD_S * stepHz() }));
    const elements = structuredClone(c.file.elements);
    const form = isRing(c.moment) ? formOf(c.family, c.size, c.moment) : null;
    // A file of a weapon revealed is bound to a ride that revealed one the Store sells, as the page asks for it
    // (src/ui/flow.ts): both lines of the things won stand, the name and the price.
    // A strip's form (the keeper's row O3331) is bound as the page lays it: to the ride of the road's moment it
    // is laid over, which won as many things as the form has lines for (./g2-kit.ts `roadOf`, `wonOf`).
    const won = wonOf(c.screen, c.moment);
    const told = { ...ui, ...(REVEALED.test(roadOf(c.moment)) ? { revealedNow: SOLD } : {}), ...(won === null ? {} : { settled: won }) } as typeof ui;
    bindResults(elements, { screen: c.screen, state: own, ui: told, file: c.file, ...(form === null ? {} : { sibling: (m: string) => (m === ROWS_FORM ? form : null) }) });
    return { at: `${c.screen} ${c.moment} ${c.family}${c.size}`, family: c.family, elements, composed: composedOf(c.file, elements), composedAs: [c.file.elements, ...(form === null ? [] : [form.elements])] };
  });
}
let kept: Bound[] | null = null;
const bound = (): Bound[] => (kept ??= boundAll());
/** The window of the bound file a scroll of the composer's account is: by its name. */
const paneOf = (b: Bound, name: string): LayoutElement => [...each(b.elements)].find((el) => el.name === name && isPane(el))!;
/** The list a window stands in, and the fill of a band that fades up from a foot (src/ui/compose.ts, `edgeBands`). */
const homeOf = (b: Bound, pane: LayoutElement): LayoutElement[] => [b.elements, ...[...each(b.elements)].map(kids)].find((l) => l.includes(pane))!;
const BAND = /^linear-gradient\(to top,/;

describe('the lists of Victory and of Defeat where they scroll', () => {
  // The words are measured as the page measures them: a row grows where its words ask a line more.
  beforeAll(async () => { await widths(); });
  it('THE SUM ALWAYS IN VIEW: the sum plate stands in no window that scrolls, on the page, under no button (the upright phone as built)', () => {
    const faults: string[] = [];
    let seen = 0;
    for (const b of bound()) {
      if (b.family === UPRIGHT) continue;
      const sum = b.elements.find(isSum);
      seen++;
      if (sum === undefined) { faults.push(b.at); continue; }
      const box = boxOf(sum);
      if (b.elements.filter(isButton).some((button) => laps(box, boxOf(button)))) faults.push(b.at);
    }
    console.log(`the sum always in view: ${seen} files of the computer, the iPad and the sideways phone; the sum in a window that scrolls or under a button in ${faults.length}: ${faults.join(', ')}`);
    expect(seen).toBeGreaterThan(0);
    expect(faults).toEqual(NOT_BUILT);
  }, G2_READS_FILES_MS);

  // My own find of Dec 11, 2026 (row O3042, the room under the save's banner): where the three stats head the
  // list beside the sum (a defeat inside a ring on the sideways phone under the banner) they were laid one on
  // another, each as wide as the list. Held in every carried file, as bound: the three stand in one list of the
  // file (the page's, or a window's) and no two of them meet.
  it('THE THREE STATS STAND APART: wherever the binder lays them, on the page or at the head of a list, no two of them meet', () => {
    const faults: string[] = [];
    let files = 0;
    for (const b of bound()) {
      const homes = [b.elements, ...[...each(b.elements)].map(kids)].map((list) => list.filter((el) => isStat(el) && el.hidden !== true)).filter((list) => list.length > 0);
      files++;
      if (homes.length !== 1) { faults.push(`${b.at}: the stats stand in ${homes.length} lists`); continue; }
      const stats = homes[0]!;
      if (stats.length !== STATS) faults.push(`${b.at}: ${stats.length} stats`);
      stats.forEach((a, i) => stats.slice(i + 1).forEach((o) => { if (laps(boxOf(a), boxOf(o))) faults.push(`${b.at}: ${a.name} [${a.box!.join(', ')}] meets ${o.name} [${o.box!.join(', ')}]`); }));
    }
    console.log(`the three stats stand apart: ${files} files, ${faults.length} faults`);
    expect(files).toBeGreaterThan(0);
    expect(faults, faults.slice(0, 8).join('\n')).toEqual([]);
  }, G2_READS_FILES_MS);

  // In every window (the lead's word of Dec 6, 2026, 4:12 PM MT, on two rows of reader 6: "by my rule of 8:50 AM
  // (what scrolls rests on whole rows) [...] on the upright phone the fold of the scrolling list cuts the gold
  // total through its figures [...]; at Text 100 a damage row cut"), not on the sideways phone alone.
  it('NO ROW CUT THROUGH ITS WORDS at rest: in every window what scrolls rests on whole rows at its start and at its end', () => {
    const faults: string[] = [];
    let [files, windows] = [0, 0];
    const families = new Set<string>();
    for (const b of bound()) {
      if (NOT_BUILT.includes(b.at)) continue;
      files++;
      if (b.composed.scrolls.length > 0) families.add(b.family);
      for (const s of b.composed.scrolls) {
        const pane = paneOf(b, s.name);
        windows++;
        const room = pane.box![3]!;
        const over = s.over / (s.rect.height / room);
        for (const row of rowsIn(pane)) {
          if (row.top < room - HAIR && row.foot > room + HAIR) faults.push(`${b.at}: ${s.name}, at its start the foot cuts ${row.name} (${row.top} to ${row.foot}, the window ${room})`);
          if (row.top < over - HAIR && row.foot > over + HAIR) faults.push(`${b.at}: ${s.name}, at its end the top cuts ${row.name} (${row.top} to ${row.foot}, the list moved ${over})`);
        }
      }
    }
    console.log(`no row cut at rest: ${files} files, ${windows} windows that scroll in ${families.size} families, ${faults.length} rows cut`);
    expect(windows).toBeGreaterThan(0);
    // A list scrolls in every window: the computer, the iPad and both phones.
    expect([...families].sort()).toEqual([...FAMILIES].sort());
    expect(faults, faults.slice(0, 8).join('\n')).toEqual([]);
  }, G2_READS_FILES_MS);

  // The lead's word of Dec 6, 2026, 4:12 PM MT, the second row of reader 6: "on the computer Defeat at 150 keeps
  // Base pay 10 under the fold with about 60 bare rows beneath the list."
  it('NO BARE BAND UNDER A LIST THAT HIDES A LINE: a window of the gold\'s lines that scrolls ends where the block of the sum under it begins', () => {
    const faults: string[] = [];
    let [windows, files] = [0, 0];
    const families = new Set<string>();
    for (const b of bound()) {
      const sum = b.elements.find(isSum);
      if (sum === undefined || NOT_BUILT.includes(b.at)) continue;
      const mine = b.composed.scrolls.map((s) => paneOf(b, s.name)).filter((pane) => kids(pane).some((k) => kids(k).some(isLine)) && b.elements.includes(pane));
      if (mine.length > 0) files++;
      for (const pane of mine) {
        const [its, under] = [boxOf(pane), boxOf(sum)];
        if (!(under.x < its.x + its.w - HAIR && its.x < under.x + under.w - HAIR) || under.y < its.y) continue;
        windows++;
        families.add(b.family);
        const bare = under.y - (its.y + its.h);
        if (Math.abs(bare) > HAIR) faults.push(`${b.at}: ${pane.name} ends ${bare} over the sum's block`);
      }
    }
    console.log(`no bare band under a list that hides a line: ${windows} windows of the gold's lines over a sum in ${files} files, ${[...families].join(', ')}; ${faults.length} with a bare band: ${faults.slice(0, 30).join(' | ')}`);
    expect(windows).toBeGreaterThan(0);
    expect(faults, faults.slice(0, 8).join('\n')).toEqual([]);
  }, G2_READS_FILES_MS);

  // The lead's yes of Dec 6, 2026, 3:52 PM MT to my question (b): "YES, the picture keeps its size in a grown
  // row, with the next row of results.ts, red first."
  it('A ROW THAT GREW KEEPS ITS PICTURE: the picture of every row of the damage is of a size its file, or the form its rows are laid in, composes; it stands inside its row and across the row\'s middle', () => {
    const faults: string[] = [];
    const sizeOf = (el: LayoutElement): string => `${el.box![2]} x ${el.box![3]}`;
    let [rows, grown] = [0, 0];
    for (const b of bound()) {
      const composed = b.composedAs.map((list) => [...each(list)]);
      const sizes = new Set(composed.flatMap((list) => list.filter(isArt).map(sizeOf)));
      const tall = Math.max(...composed.flatMap((list) => list.filter(isRow).map((row) => row.box![3]!)));
      for (const row of [...each(b.elements)].filter((el) => isRow(el) && el.hidden !== true)) {
        const art = kids(row).find(isArt);
        if (art === undefined) continue;
        rows++;
        if (row.box![3]! > tall + HAIR) grown++;
        if (!sizes.has(sizeOf(art))) faults.push(`${b.at}: ${row.name}, ${row.box![3]} high: its picture is ${sizeOf(art)}, composed ${[...sizes].join(', ')}`);
        const [top, foot, middle] = [art.box![1]!, art.box![1]! + art.box![3]!, row.box![3]! / (PIXEL + PIXEL)];
        if (top < -HAIR || foot > row.box![3]! + HAIR || top > middle || foot < middle) faults.push(`${b.at}: ${row.name}, ${row.box![3]} high: its picture stands from ${top} to ${foot}`);
      }
    }
    console.log(`a grown row keeps its picture: ${rows} rows with a picture, ${grown} higher than any row composed, ${faults.length} faults`);
    expect(grown).toBeGreaterThan(0);
    expect(faults, faults.slice(0, 8).join('\n')).toEqual([]);
  }, G2_READS_FILES_MS);

  it('THE CUT EDGE FADES: every window that scrolls has a soft band at its foot, in the window and on no bar, and no window that does not scroll has one', () => {
    const faults: string[] = [];
    let [windows, still] = [0, 0];
    for (const b of bound()) {
      if (NOT_BUILT.includes(b.at)) continue;
      const washes = b.composed.items.filter((item) => item.kind === 'rect' && item.wash !== undefined);
      for (const s of b.composed.scrolls) {
        windows++;
        const pane = paneOf(b, s.name);
        const home = homeOf(b, pane);
        const band = home[home.indexOf(pane) + 1];
        if (band?.fill === undefined || !BAND.test(band.fill)) { faults.push(`${b.at}: ${s.name} scrolls and no band stands after it`); continue; }
        // The band as the composer draws it: the element's box in the window's own pixels, a fade and no flat colour.
        const scale = s.rect.height / pane.box![3]!;
        const [mine, its] = [boxOf(band), boxOf(pane)];
        const want = { x: s.rect.x + (mine.x - its.x) * scale, y: s.rect.y + (mine.y - its.y) * scale, width: mine.w * scale, height: mine.h * scale };
        const drawn = washes.filter((w) => Math.abs(w.rect.x - want.x) < PIXEL && Math.abs(w.rect.y - want.y) < PIXEL && Math.abs(w.rect.width - want.width) < PIXEL && Math.abs(w.rect.height - want.height) < PIXEL);
        if (drawn.length !== 1) faults.push(`${b.at}: the band of ${s.name} is drawn as ${drawn.length} fades`);
        if (Math.abs(want.y + want.height - (s.rect.y + s.rect.height)) >= PIXEL || want.x < s.rect.x - PIXEL || want.height <= 0) faults.push(`${b.at}: the band of ${s.name} does not stand on its foot`);
        if (want.x + want.width > (s.bar?.x ?? s.rect.x + s.rect.width) + PIXEL) faults.push(`${b.at}: the band of ${s.name} lies on its bar`);
      }
      const scrolls = new Set(b.composed.scrolls.map((s) => s.name));
      for (const pane of [...each(b.elements)].filter((el) => isPane(el) && !scrolls.has(el.name))) {
        still++;
        const home = homeOf(b, pane);
        const next = home[home.indexOf(pane) + 1];
        if (next?.fill !== undefined && BAND.test(next.fill)) faults.push(`${b.at}: ${pane.name} does not scroll and has a band`);
      }
    }
    console.log(`the cut edge fades: ${windows} windows that scroll, ${still} that do not, ${faults.length} faults`);
    expect(windows).toBeGreaterThan(0);
    expect(faults, faults.slice(0, 8).join('\n')).toEqual([]);
  }, G2_READS_FILES_MS);
});
