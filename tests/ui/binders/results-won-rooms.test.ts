// THE THINGS WON STAND IN THE STRIP ON EVERY FILE A ROAD NAMES, CALM AND UNDER THE SAVE'S BANNER (the keeper's row
// O3331).
//
// THE PLAN: game-plan/SCREENS-run.md l.822: "`Mount won: {mount}`, `{land} is open.`, `Weapon revealed: {weapon}`
// with its price line, and `Look won: {look}` stand in one strip directly under the title and the header's values
// ... They are never in the scrolling rows. Each is one line in `name` (18 pt, gold) ... No cap on their number
// (LR371)"; l.861, of the Defeat: the strip stands "directly under the title and the header's values, as on
// Victory, with any `Look won: {look}` line (LR371)". game-plan/LEAD-RULINGS.md l.658, LR499 (1): each screen's
// arrangement "is that of its layouts ... built by `research/round7/compose/screens/<module>.py`".
//
// THE FAULT (MEASURED by this file before the cure): a Defeat inside a ring, a boss's or a lord's, or with a
// weapon revealed, and every Defeat and Victory under the save's banner, said a look won, a mount won and a land
// open as rows of the deeds' lines, in the rows that scroll, in the deeds' small letters: no strip's form stood
// for those moments and none in the room under a banner (tests/ui/binders/results-deed-lines.test.ts held it so,
// as a PICK of the row O1789).
//
// WHAT IS HELD, on every carried file of the Defeat and of the Victory that a road names, in each of its rooms,
// bound as the page binds it (src/ui/binders/results.ts `layWon`; src/app/game.ts `sibling`):
//   (1) the moment has a strip's form, and each of its forms is carried in the calm room and under each banner,
//       for every family and Text size;
//   (2) for every count its forms hold, each thing the ride won stands ONCE, in the strip of the form of its own
//       room (the element that holds the form's own lines), in the form's style, no row of the deeds' lines, in
//       the room of its own words, the mount, the land, then the looks, clear of every other word; where the
//       module holds the strip on the page it stands on the page;
//   (3) a file under a banner keeps its banner with the things won.
//   (4) with the things won AND every deed of the game moved, each deed's line stands once, in order, under the
//       gold's lines, as high as its words, clear of every other word: the form's tree holds them as the road's.
//   (5) THE HEAD PAYS FOR THE STRIP (PICK P20; the app builder's term (2) of Dec 12, 2026, 7:27 AM MT, when the rig
//       of tests/app/banner-over-head.test.ts was turned to win no look): under a banner the form of a thing won
//       follows the order of O3042 (pipeline/compose/banner_room.py `build`: "The head then gives up its rule, then
//       its seal"), so a file whose own head stands with its crest may stand with none once a thing is won (MEASURED
//       first on the troubled Victory of the first road, one look won, sideways phone, Text 100). Held at Text 100:
//       wherever a thing won costs the head pieces of its crest, the crest buys what l.822 asks: the thing's line
//       stands on the page, in no window that scrolls, and every stat plate with it. At the larger Text sizes the
//       room may hold neither (`build`: "where no view holds, the last stands"): counted and said, not held.
// A count past the last form is not held here (results-deed-lines.test.ts: the rest head the deeds' lines).
// No number and no name of the game is typed: the looks, the mounts and the lands are the data's.
import '../fit/limit-loop';
import { beforeAll, describe, expect, it } from 'vitest';
import { makeCore, WINDOW_NAMES, toDefeat } from '../../app/helpers';
import { dataTableIds } from '../../../src/data/tables';
import type { State } from '../../../src/sim/contract/index';
import { count, kids } from '../../../src/ui/bind';
import { BANNER_FORM, roomedMoment } from '../../../src/ui/binders/g2/banner-room';
import type { Banner } from '../../../src/ui/binders/g2/trouble';
import type { Settled } from '../../../src/ui/binders/g2/settled';
import { LAND_OPEN, LOOK_WON, MOUNT_WON, MOVED, SETTLED_FORMS, WON_FORMS, bind as bindResults, screens as SCREENS } from '../../../src/ui/binders/results';
import { ITEMS, deedTarget } from '../../../src/ui/binders/store';
import { LANDS } from '../../../src/ui/binders/world_map';
import type { RunUi } from '../../../src/ui/flow';
import type { LayoutElement, LayoutFile } from '../../../src/ui/layouts';
import { needOf, widths } from '../../../src/ui/own-words';
import { nameOf, words } from '../../../src/ui/words';
import { calmOf, carried, G2_READS_FILES_MS, inRoomOf, TEXT_SIZES } from './g2-kit';
import type { Carried } from './g2-kit';

const [VICTORY] = SCREENS;
const [X, Y, W, H] = [0, 1, 2, 3] as const;
/** Less than this of a unit of the layout is the arithmetic's own. */
const HAIR = 1e-3;
const [NONE, ONE] = [Number(false), Number(true)];
const TWO = [NONE, ONE].length;
const TROUBLES = Object.keys(BANNER_FORM) as Banner[];
const LOOKS = ITEMS.flatMap((item) => (item.lock.kind === 'deed' ? [item.id] : []));
const MOUNTS = dataTableIds('mounts') as string[];
const CODES = LANDS.map((land) => land.code);
const WON = [MOUNT_WON, LAND_OPEN, LOOK_WON];
/** The deeds of the game that have a target, in the data's order, each moved by one. */
const DEEDS = (dataTableIds('achievements') as string[]).filter((deed) => deedTarget(deed) !== null);
const deedLine = (deed: string): string => words(MOVED, { achievement: nameOf(deed), done: count(ONE), count: count(deedTarget(deed)!) });
const GOLD_LINE = /^line (?!.* amount$)/;
const won = (mounts: string[], lands: string[], looks: string[]): Settled => ({ deeds: [], mounts, lands, looks });
const linesOf = (s: Settled): string[] => [
  ...s.mounts.map((mount) => words(MOUNT_WON, { mount: nameOf(mount) })),
  ...s.lands.map((code) => words(LAND_OPEN, { land: LANDS.find((land) => land.code === code)!.name })),
  ...s.looks.map((look) => words(LOOK_WON, { look: nameOf(look) })),
];

/** An element as the page shows it: its box from its window's content (or from the page), the window it scrolls in, whether it or one that holds it is hidden, and what holds it. */
interface Shown { el: LayoutElement; box: [number, number, number, number]; pane: LayoutElement | null; hidden: boolean; holder: LayoutElement | null }
function* shown(list: LayoutElement[], x = NONE, y = NONE, pane: LayoutElement | null = null, hidden = false, holder: LayoutElement | null = null): Generator<Shown> {
  for (const el of list) {
    if (el.box === undefined) continue;
    const box: [number, number, number, number] = [x + el.box[X]!, y + el.box[Y]!, el.box[W]!, el.box[H]!];
    const gone = hidden || el.hidden === true;
    yield { el, box, pane, hidden: gone, holder };
    const window = el.clip === 'y' || el.clip === true;
    yield* shown(kids(el), window ? NONE : box[X], window ? NONE : box[Y], window ? el : pane, gone, el);
  }
}
const said = (el: LayoutElement): string => (el.text_key !== undefined ? words(el.text_key, el.vars) : el.text ?? '');
const speaks = (el: LayoutElement): boolean => el.text_key !== undefined || el.text !== undefined || el.name_id !== undefined;
/** The kit's parts of a prompt's crest (tests/app/banner-over-head.test.ts, the same reading). */
const isCrest = (part: string): boolean => part === 'panel.crest' || part === 'seal' || part.startsWith('seal.');
/** The kit's part of a stat plate (READ in the carried forms: "stat plate TIME"). */
const STAT_PLATE = 'plate.stat';
/** The carried files' own mark of Text 100: no mark (tests/ui/binders/g2-kit.ts, TEXT_SIZES). */
const [TEXT_100] = TEXT_SIZES;
const meet = (a: Shown, b: Shown): boolean => a.box[X] < b.box[X] + b.box[W] - HAIR && b.box[X] < a.box[X] + a.box[W] - HAIR && a.box[Y] < b.box[Y] + b.box[H] - HAIR && b.box[Y] < a.box[Y] + a.box[H] - HAIR;

describe.each(SCREENS)('%s: the things won stand in the strip on every file a road names, calm and under the save\'s banner (SCREENS-run.md l.822, l.861; row O3331)', (SCREEN) => {
  const strips = WON_FORMS[SCREEN]!;
  /** The settlements of `n` things a ride of the screen may win: looks alone; on the Victory also a mount, a land and looks. */
  const settlements = (n: number): Settled[] => [
    won([], [], LOOKS.slice(NONE, n)),
    ...(SCREEN === VICTORY && n >= TWO ? [won(MOUNTS.slice(NONE, ONE), CODES.slice(NONE, ONE), LOOKS.slice(NONE, n - TWO))] : []),
  ];
  let state: State;
  let ui: RunUi;
  let all: Carried[];
  let roads: Carried[];
  const heldIn = (c: Carried, moment: string): LayoutFile | null => all.find((o) => o.moment === moment && o.family === c.family && o.size === c.size)?.file ?? null;
  /** The page's own way to another moment's file: the one in the same room under the save's banner, else the calm one (src/ui/binders/g2/banner-room.ts). */
  const siblingOf = (c: Carried) => (moment: string): LayoutFile | null => heldIn(c, inRoomOf(c.moment, moment)) ?? heldIn(c, moment);
  /** The parts a file under a banner lays on the page that the calm file of its moment does not: the banner's. */
  const bannerParts = (c: Carried): string[] => {
    const calm = heldIn(c, calmOf(c.moment));
    return calm === null || calmOf(c.moment) === c.moment ? [] : c.file.elements.flatMap((el) => (el.part !== undefined && !calm.elements.some((o) => o.part === el.part) ? [el.part] : []));
  };
  const boundWith = (c: Carried, settled: Settled): Shown[] => {
    const elements = structuredClone(c.file.elements);
    bindResults(elements, { screen: SCREEN, state: structuredClone(state), ui: { ...ui, settled } as RunUi, file: c.file, sibling: siblingOf(c) });
    return [...shown(elements)].filter((s) => !s.hidden);
  };

  beforeAll(async () => {
    await widths();
    const core = makeCore(WINDOW_NAMES[NONE]!);
    core.act('menu.title.ride');
    core.step();
    toDefeat(core);
    state = structuredClone(core.state()!);
    ui = core.ui();
    all = carried(SCREEN);
    roads = all.filter((c) => !SETTLED_FORMS.includes(c.moment));
  }, G2_READS_FILES_MS);

  it('the bed: the data holds looks, mounts and lands; files a road names are carried, calm and under each banner', () => {
    expect(LOOKS.length).toBeGreaterThan(TWO);
    expect(MOUNTS.length).toBeGreaterThan(NONE);
    expect(CODES.length).toBeGreaterThan(NONE);
    expect(roads.filter((c) => calmOf(c.moment) === c.moment).length).toBeGreaterThan(NONE);
    expect(roads.filter((c) => calmOf(c.moment) !== c.moment).length).toBeGreaterThan(NONE);
    for (const c of roads.filter((o) => calmOf(o.moment) !== o.moment)) expect(bannerParts(c).length, c.name).toBeGreaterThan(NONE);
  });

  it('every moment a road names has a strip\'s form, and each form is carried in the calm room and under each banner, for every family and Text size', () => {
    const lacks: string[] = [];
    for (const moment of new Set(roads.map((c) => calmOf(c.moment)))) {
      const forms = strips[moment] ?? [];
      if (forms.length === NONE) lacks.push(`${moment}: no strip's form`);
      for (const form of forms) {
        for (const room of [form, ...TROUBLES.map((trouble) => roomedMoment(form, trouble))]) {
          const absent = roads.filter((c) => c.moment === moment && heldIn(c, room) === null);
          if (absent.length > NONE) lacks.push(`${room}: not carried for ${absent.length} of the windows of ${moment}`);
        }
      }
    }
    expect(lacks.length, lacks.slice(NONE, TWO * TWO * TWO).join('\n')).toBe(NONE);
  });

  it('every count a moment has a form for, in every room: each thing stands once in the strip of the form of its own room, in the form\'s style, no row of the deeds\' lines, in the room of its words', () => {
    const faults: string[] = [];
    let [bindings, bare, onPage] = [NONE, NONE, NONE];
    /** Where the form of the planning's module lays everything in one window that scrolls, the strip scrolls with it: said by family. */
    const scrolls = new Map<string, number>();
    for (const c of roads) {
      const forms = strips[calmOf(c.moment)] ?? [];
      if (forms.length === NONE) {
        // No form: the fault this file is for. One look, bound as the page binds it: where does it stand?
        bare += ONE;
        const [settled] = settlements(ONE);
        const line = boundWith(c, settled!).find((s) => said(s.el) === linesOf(settled!)[NONE]);
        faults.push(`${c.name}: no strip's form; "${linesOf(settled!)[NONE]}" stands in "${line?.holder?.name}"${line?.pane != null ? ', in the rows that scroll' : ''}`);
        continue;
      }
      forms.forEach((calm, i) => {
        const n = i + ONE;
        const form = heldIn(c, inRoomOf(c.moment, calm));
        if (form === null) { faults.push(`${c.name}: the form of ${n} thing(s) of its own room (${inRoomOf(c.moment, calm)}) is not carried`); return; }
        const theirs = [...shown(form.elements)].filter((s) => WON.includes(s.el.text_key ?? ''));
        const model = theirs[NONE];
        if (model === undefined) { faults.push(`${c.name}: the form ${inRoomOf(c.moment, calm)} holds no line of a thing won`); return; }
        for (const settled of settlements(n)) {
          bindings += ONE;
          const laid = boundWith(c, settled);
          const texts = linesOf(settled);
          const found = texts.map((text) => laid.filter((s) => said(s.el) === text));
          const missing = texts.filter((_, k) => found[k]!.length !== ONE);
          if (missing.length > NONE) { faults.push(`${c.name}, ${n} thing(s): ${missing.length} do not stand once (the first: "${missing[NONE]}")`); continue; }
          const lines = found.map((f) => f[NONE]!);
          if (lines.every((line) => line.pane === null)) onPage += ONE; else scrolls.set(c.family, (scrolls.get(c.family) ?? NONE) + ONE);
          lines.forEach((line, k) => {
            const told = `${c.name}, ${n} thing(s): "${said(line.el)}"`;
            if (line.holder?.name !== model.holder?.name) faults.push(`${told} stands in "${line.holder?.name}", the form's strip is "${model.holder?.name}"`);
            if (line.el.style !== model.el.style) faults.push(`${told} is in the style ${line.el.style}, the strip's lines in ${model.el.style}`);
            if (/^detail /.test(line.el.name)) faults.push(`${told} is a row of the deeds' lines`);
            // The binder's own form of the sideways phone (`sumOutside`) holds on the page a strip the module scrolls; never the other way.
            if (line.pane !== null && theirs[k]!.pane === null) faults.push(`${told} scrolls, and the form's line stands on the page`);
            const need = needOf(line.el, c.file);
            if (need === null || need.height > line.box[H] + HAIR) faults.push(`${told} is ${line.box[H]} high and its words ask ${need?.height}`);
            if (k > NONE && line.box[Y] < lines[k - ONE]!.box[Y] + lines[k - ONE]!.box[H] - HAIR) faults.push(`${told} does not stand under the thing before it`);
            for (const other of laid) if (other !== line && other.pane === line.pane && speaks(other.el) && meet(line, other)) faults.push(`${told} at ${JSON.stringify(line.box)} stands on "${other.el.name}" at ${JSON.stringify(other.box)}`);
          });
          // A file under a banner keeps its banner: the parts it lays on the page that its calm file does not.
          for (const part of bannerParts(c)) if (!laid.some((s) => s.holder === null && s.el.part === part)) faults.push(`${c.name}, ${n} thing(s): the part ${part} of the file under the banner is gone with the things won`);
        }
      });
    }
    console.log(`the things won in every room, ${SCREEN}: ${roads.length} files a road names, ${bare} with no strip's form, ${bindings} bindings, the strip whole on the page in ${onPage}, in the form's one window that scrolls in ${JSON.stringify(Object.fromEntries(scrolls))}, ${faults.length} faults`);
    expect(roads.length).toBeGreaterThan(NONE);
    expect(faults.length, faults.slice(NONE, TWO * TWO * TWO).join('\n')).toBe(NONE);
  }, G2_READS_FILES_MS);

  it('with things won and every deed of the game moved, in every room: each deed has its line once, in order, under the gold\'s lines, as high as its words, clear of every other word', () => {
    const faults: string[] = [];
    let bindings = NONE;
    for (const c of roads) {
      const most = (strips[calmOf(c.moment)] ?? []).length;
      for (let n = ONE; n <= most; n += ONE) {
        for (const settled of settlements(n)) {
          bindings += ONE;
          const laid = boundWith(c, { ...settled, deeds: DEEDS.map((deed) => ({ deed, done: ONE })) });
          const rows = DEEDS.map((deed) => laid.filter((s) => said(s.el) === deedLine(deed)));
          if (rows.some((r) => r.length !== ONE)) { faults.push(`${c.name}, ${n} thing(s): ${rows.filter((r) => r.length !== ONE).length} of ${DEEDS.length} deeds' lines do not stand once`); continue; }
          const lines = rows.map((r) => r[NONE]!);
          const first = lines[NONE]!;
          lines.forEach((line, i) => {
            const told = `${c.name}, ${n} thing(s): "${said(line.el)}"`;
            const need = needOf(line.el, c.file);
            if (need === null || need.height > line.box[H] + HAIR) faults.push(`${told} is ${line.box[H]} high and its words ask ${need?.height}`);
            if (i > NONE && line.box[Y] < lines[i - ONE]!.box[Y] + lines[i - ONE]!.box[H] - HAIR) faults.push(`${told} does not stand under the line before it`);
            if (line.pane !== first.pane) faults.push(`${told} stands in another window than the first line`);
            for (const other of laid) if (other !== line && other.pane === line.pane && speaks(other.el) && meet(line, other)) faults.push(`${told} at ${JSON.stringify(line.box)} stands on "${other.el.name}" at ${JSON.stringify(other.box)}`);
          });
          const gold = laid.filter((s) => GOLD_LINE.test(s.el.name) && s.pane === first.pane);
          if (gold.length === NONE) faults.push(`${c.name}, ${n} thing(s): no line of the gold stands where the deeds' lines scroll`);
          for (const g of gold) if (g.box[Y] + g.box[H] > first.box[Y] + HAIR) faults.push(`${c.name}, ${n} thing(s): the first deed's line stands at ${first.box[Y]}, over the foot of "${g.el.name}" (${g.box[Y] + g.box[H]})`);
          // The things won with them: each still once, and no row of the deeds' lines.
          for (const text of linesOf(settled)) {
            const found = laid.filter((s) => said(s.el) === text);
            if (found.length !== ONE || /^detail /.test(found[NONE]!.el.name)) faults.push(`${c.name}, ${n} thing(s): "${text}" stands ${found.length} times${found.length === ONE ? ', a row of the deeds\' lines' : ''}`);
          }
        }
      }
    }
    console.log(`the things won and every deed moved, ${SCREEN}: ${bindings} bindings, ${faults.length} faults`);
    expect(bindings).toBeGreaterThan(NONE);
    expect(faults.length, faults.slice(NONE, TWO * TWO * TWO).join('\n')).toBe(NONE);
  }, G2_READS_FILES_MS);

  it('under a banner at Text 100, where a thing won costs the head its crest, the crest buys the strip: the thing\'s line and every stat plate stand on the page', () => {
    const faults: string[] = [];
    const paid: string[] = [];
    let [larger, largerOnPage] = [NONE, NONE];
    const crest = (laid: Shown[]): number => laid.filter((s) => isCrest(s.el.part ?? '')).length;
    const plates = (laid: Shown[], onPage: boolean): number => laid.filter((s) => s.el.part === STAT_PLATE && (!onPage || s.pane === null)).length;
    for (const c of roads) {
      if (calmOf(c.moment) === c.moment || (strips[calmOf(c.moment)] ?? []).length === NONE) continue;
      const [settled] = settlements(ONE);
      const [bare, laid] = [boundWith(c, won([], [], [])), boundWith(c, settled!)];
      // The head pays: the file's own head stands with its crest, and with one thing won it stands with less.
      if (crest(bare) === NONE || crest(laid) >= crest(bare)) continue;
      const line = laid.find((s) => said(s.el) === linesOf(settled!)[NONE]);
      const bought = line !== undefined && line.pane === null && plates(laid, true) === plates(bare, false) && plates(laid, true) > NONE;
      if (c.size !== TEXT_100) { larger += ONE; if (bought) largerOnPage += ONE; continue; }
      paid.push(c.name);
      if (line === undefined) { faults.push(`${c.name}: the thing won has no line`); continue; }
      if (line.pane !== null) faults.push(`${c.name}: the head gave up ${crest(bare) - crest(laid)} piece(s) of its crest and "${said(line.el)}" still scrolls, in "${line.pane.name}"`);
      if (plates(laid, true) !== plates(bare, false) || plates(laid, true) === NONE) faults.push(`${c.name}: the head gave up its crest and ${plates(laid, true)} of ${plates(bare, false)} stat plates stand on the page`);
    }
    console.log(`the head pays for the strip, ${SCREEN}: at Text 100 ${paid.length} files under a banner give up the crest with a thing won (${paid.join(', ')}), ${faults.length} faults; at the larger Text sizes ${larger} give it up, the strip and the plates on the page in ${largerOnPage}`);
    expect(paid.length).toBeGreaterThan(NONE);
    expect(faults.length, faults.slice(NONE, TWO * TWO * TWO).join('\n')).toBe(NONE);
  }, G2_READS_FILES_MS);
});
