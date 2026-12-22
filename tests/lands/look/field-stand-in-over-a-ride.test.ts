// THE COMPOSING TOOL'S FIELD IS DRAWN ON NO SCREEN OVER A RIDE, A MEASURE AND NO LOOK (the look sample's lines
// hud.159, title.103 and victory.105; the lead's word of Dec 10, 2026, 10:44 AM MT, sm31: "Go on with the sample
// lines").
//
// THE PICK (mine, rule 24, inside the keeping of the sample; no line of the plan): of the lines of
// work/reports/look-sample.md whose proof names no test, these three are one part. The stand-in list
// (research/round7/compose/STAND-INS.md, the rows `hud 159`, `title 103`, `victory 105`) names it: "tiles of the
// Round 5 field with no HUD in them", "the Round 5 field's tiles, drawn with foes", "Tiles of the Round 5 field,
// laid by the HUD's code". The carried files hold that field at their top as one piece with its tiles and its
// sample foes as children, named by the composing tool "the field (stand-in: ...". The sample says of the three
// that the piece is GONE from the game on the word and the stills of the screens' builders: a player sees the
// live scene. The line settings.171 (the stopped run round the Settings opened from Pause) is another piece, the
// menu landscape's placeholder, and tests/app/menu-landscape.test.ts holds it; the Defeat's is held by
// tests/app/results.test.ts. Neither is measured again here.
//
// WHAT IS MEASURED AND HELD, each needing no eye:
//   1. THE CARRIED FILES: every carried layout whose top holds the field, composed in its family's own window
//      as the app composes it over a ride (src/app/game.ts: `overScene` while a run is on), draws exactly what
//      the same file with the field taken out draws: no tile, no sample foe, no sample hit. And the case is not
//      empty: composed as the tool laid it (no ride under it) the field does draw. The folders of the three
//      lines' screens (the HUD, the Title, the Victory) and the Pause hold it.
//   2. THE APP'S OWN ROAD in each judged window (a ride from the Title, its first step, then the Pause, composed
//      as the page composes them: tests/app/helpers.ts): the screen at the first step is one of the ride's own
//      (src/ui/flow.ts `LIVE_SCREENS`), a run is held, and nothing the field of that screen's file would draw is
//      among the things the page draws; so of the Pause. THE CONTROL: the same file composed with no ride under
//      it draws every one of them, so the count can see them.
// PRINTED, not held (no rule names it): the count of foes in the run at the ride's first step (title.103: "no
// clean first-frame field exists" was the tool's lack; the game's first frame is the run's own).
// What is NOT held: the look of the scene under the screens. No painted look is called finished before Brandon
// approves the sample (addendum 052).
//
// No number of the game is typed: files, windows and screens are read by name. No file of src is touched by
// this file.
import { readFileSync } from 'node:fs';
import { parseSync, type ESTree } from 'vite';
import { describe, expect, it } from 'vitest';
import showcase from '../../../config/showcase.json';
import { compose } from '../../../src/ui/compose';
import { LIVE_SCREENS } from '../../../src/ui/flow';
import type { LayoutElement, LayoutFile } from '../../../src/ui/layouts';
import { layoutWindow, referenceInsets, referenceSize } from '../../../src/ui/window-rule';
import type { Family } from '../../../src/ui/window-rule';
import { nameOf, words } from '../../../src/ui/words';
import { WINDOW_NAMES, composed, layoutFile, makeCore } from '../../app/helpers';
import { layoutsOf, screenFolders } from '../../ui/fit/walk';

/** The test's own patience, not a number of the game: every carried file is composed three times. */
const WALK_MS = 240_000;
/** The look sample's lines measured here. */
const LINES = 'hud.159, title.103, victory.105';
/** What the composing tool's name of its field begins with (every carried file that holds it says so). */
const FIELD = 'the field (stand-in';
/** The folders of the three lines' screens, and the Pause, which the road below opens. */
const HUD = 'hud';
const TITLE = 'title';
const VICTORY = 'victory';
const PAUSE = 'pause';
/** The road of the app (tests/app/road.test.ts rides the same): the Title's ride, then the Pause. */
const RIDE = 'menu.title.ride';
const TO_PAUSE = 'pause';
/** A count of nothing. */
const NONE = 0;
/** The page's file and the helper's the road reads, by path from the top of the tree; read as words, never turned. */
const PAGE = 'src/app/game.ts';
const HELPER = 'tests/app/helpers.ts';
/** The flag as both say it while a run is held. */
const HELD = 'core.state() !== null';
const here = (path: string): URL => new URL(`../../../${path}`, import.meta.url);
/** The windows of the showcase (its `note` is a line of words, no window). */
const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');

/** True for the composing tool's field at a file's top. */
const isField = (el: LayoutElement): boolean => typeof el.name === 'string' && el.name.startsWith(FIELD);
/** The file with no field at its top; and the file's field alone. */
const without = (file: LayoutFile): LayoutFile => ({ ...file, elements: file.elements.filter((el) => !isField(el)) });
const alone = (file: LayoutFile): LayoutFile => ({ ...file, elements: file.elements.filter(isField) });

interface Folder { screen: string; files: number; held: number; drawnOverRide: string[]; emptyOffRide: string[] }

/** Every carried file that holds the field, composed over a ride with and without it, and with no ride under it. */
function walk(): Folder[] {
  const out: Folder[] = [];
  for (const screen of screenFolders()) {
    const folder: Folder = { screen, files: NONE, held: NONE, drawnOverRide: [], emptyOffRide: [] };
    for (const held of layoutsOf(screen)) {
      folder.files += 1;
      const file = held.file as LayoutFile;
      if (!file.elements.some(isField)) continue;
      folder.held += 1;
      const family = file.shape as Family;
      const ref = referenceSize(family);
      const win = { name: null, width: ref.width * ref.pxPerPt, height: ref.height * ref.pxPerPt, deviceScale: ref.pxPerPt, touch: family !== 'computer', insets: referenceInsets(family) };
      const lay = layoutWindow(win);
      const how = { words, nameOf, deviceScale: win.deviceScale };
      const over = compose(file, lay, { ...how, overScene: true }).items;
      const bare = compose(without(file), lay, { ...how, overScene: true }).items;
      if (JSON.stringify(over) !== JSON.stringify(bare)) folder.drawnOverRide.push(`${held.name}: ${over.length} things drawn, ${bare.length} with the field taken out`);
      if (compose(alone(file), lay, { ...how, overScene: false }).items.length === NONE) folder.emptyOffRide.push(held.name);
    }
    if (folder.held > NONE) out.push(folder);
  }
  return out;
}

let kept: Folder[] | null = null;
const walked = (): Folder[] => (kept ??= walk());

interface Stop { window: string; at: string; screen: string; moment: string; run: boolean; foes: number; field: number; shown: number; drawn: number; control: number }

/** The app's own road in each judged window: the ride's first step and the Pause, and what of the file's field the page draws. */
function road(): Stop[] {
  const out: Stop[] = [];
  for (const window of WINDOWS) {
    const core = makeCore(window);
    const stop = (at: string): void => {
      const now = core.screen();
      const moment = now.moment ?? now.id;
      const lay = core.layout();
      const file = layoutFile(now.id, moment, lay.family);
      // What the file's field would draw with no ride under it, each thing as its own words.
      const how = { overScene: false, words, nameOf, deviceScale: core.window().deviceScale };
      const field = new Set(compose(alone(file), lay, how).items.map((item) => JSON.stringify(item)));
      const page = composed(core).items;
      // THE CONTROL: the same file composed whole with no ride under it does draw them, so the count below can see them.
      const control = compose(file, lay, how).items.filter((item) => field.has(JSON.stringify(item))).length;
      out.push({ window, at, screen: now.id, moment, run: core.state() !== null, foes: core.state()?.enemies.length ?? NONE, field: field.size, shown: page.length, drawn: page.filter((item) => field.has(JSON.stringify(item))).length, control });
    };
    core.act(RIDE);
    core.step();
    stop('the ride\'s first step');
    core.act(TO_PAUSE);
    core.step();
    stop('the Pause');
  }
  return out;
}

// Read statements in their own blocks, not comments, other screens' flags or unused nested functions.
// As in tools/lib/import-rings.mjs, Vite supplies the syntax and the file itself supplies the words.
function laidFlag(path: string, source: string): string | undefined {
  const parsed = parseSync(path, source, { preserveParens: false, showSemanticErrors: true });
  expect(parsed.errors, path).toEqual([]);
  const wordsOf = (node: ESTree.Span) => source.slice(node.start, node.end);
  type Body = ESTree.FunctionBody['body'];
  function bodyOf(body: Body, name: string): Body {
    return body.flatMap((statement) => {
      const fn = statement.type === 'ExportNamedDeclaration' ? statement.declaration : statement;
      return fn?.type === 'FunctionDeclaration' && fn.id?.name === name ? fn.body?.body ?? [] : [];
    });
  }
  function constant(body: Body, name: string) {
    const found = body.flatMap((s) => s.type === 'VariableDeclaration' && s.kind === 'const' ? s.declarations : [])
      .filter((d) => d.id.type === 'Identifier' && d.id.name === name);
    return found.length === 1 ? found[0].init : null;
  }
  function flag(options: ESTree.Node) {
    if (options.type !== 'ObjectExpression') return;
    const flags: string[] = [];
    for (const p of options.properties) {
      // The helper's optional scroll is the only spread; nothing may replace the flag.
      if (path === HELPER && p.type === 'SpreadElement' && wordsOf(p.argument) === 'scroll === undefined ? {} : { scroll }') continue;
      if (p.type !== 'Property' || p.computed || p.key.type !== 'Identifier') return;
      if (p.key.name === 'overScene') flags.push(wordsOf(p.value));
    }
    return flags.length === 1 ? flags[0] : undefined;
  }
  const top = parsed.program.body;
  const shadows = (body: Body, names: RegExp) => body.some((s) =>
    s.type === 'VariableDeclaration' ? s.declarations.some((d) => d.id.type === 'Identifier' && names.test(d.id.name))
      : s.type === 'FunctionDeclaration' && s.id && names.test(s.id.name));
  if (path === HELPER) {
    const now = constant(bodyOf(top, 'composed'), 'now');
    if (now?.type !== 'CallExpression' || wordsOf(now.callee) !== 'composedAs') return;
    const body = bodyOf(top, 'composedAs');
    const page = constant(body, 'page');
    if (shadows(body, /^compose$/) || page?.type !== 'CallExpression' || page.optional || wordsOf(page.callee) !== 'compose'
      || page.arguments.length !== 3 || wordsOf(page.arguments[0]) !== 'laid' || wordsOf(page.arguments[1]) !== 'lay'
      || wordsOf(body[body.length - 1]) !== 'return page;') return;
    return flag(page.arguments[2]);
  }
  const app = bodyOf(top, 'createAppGame');
  const refresh = bodyOf(app, 'refresh');
  if (shadows(refresh, /^layScreen$/) || !refresh.some((s) => wordsOf(s) === 'layScreen();')) return;
  const screen = bodyOf(app, 'layScreen');
  if (shadows(app, /^compose$/) || shadows(screen, /^(compose|core)$/)) return;
  const options = constant(screen, 'pageOptions');
  const composer = constant(screen, 'composePage');
  if (options?.type !== 'ArrowFunctionExpression' || options.async || options.params.length
    || composer?.type !== 'ArrowFunctionExpression' || composer.async || composer.params.length !== 1
    || composer.params[0].type !== 'Identifier' || composer.params[0].name !== 'host'
    || wordsOf(composer.body) !== 'compose(host, lay, pageOptions())') return;
  // The ordinary page and the retry after a failed fit must both hand the laid file to that composer.
  const ordinary = screen.flatMap((s) => s.type === 'IfStatement' && wordsOf(s.test) === "portrait?.kind === 'install'"
    && s.alternate?.type === 'BlockStatement' ? s.alternate.body : []);
  const retry = ordinary.flatMap((s) => s.type === 'IfStatement' && wordsOf(s.test) === 'fittedPlan && !receipt'
    && s.consequent.type === 'BlockStatement' ? s.consequent.body : []);
  const writes = (block: Body, name: string) => block.filter((s) => s.type === 'ExpressionStatement'
    && s.expression.type === 'AssignmentExpression' && wordsOf(s.expression.left) === name).map(wordsOf);
  for (const block of [ordinary, retry]) {
    if (shadows(block, /^(composePage|laid|next)$/) || writes(block, 'next').join() !== 'next = composePage(laid);') return;
  }
  if (writes(screen, 'next').length || writes(screen, 'composed').join() !== 'composed = next;') return;
  return flag(options.body);
}

describe(`the composing tool's field over a ride (the look sample's lines ${LINES})`, () => {
  it('the carried files: every file whose top holds the field draws over a ride exactly what it draws with the field taken out, and the field does draw where no ride is under it', () => {
    const read = walked();
    console.info([
      `the composing tool's field ("${FIELD} ...") in the carried files, ${read.reduce((n, f) => n + f.held, NONE)} files of ${read.length} folders hold it:`,
      ...read.map((f) => `  ${f.screen}: ${f.held} of ${f.files} files; drawn over a ride in ${f.drawnOverRide.length}; drawing nothing with no ride under it in ${f.emptyOffRide.length}`),
    ].join('\n'));
    const folders = read.map((f) => f.screen);
    for (const screen of [HUD, TITLE, VICTORY, PAUSE]) expect(folders, `the folder ${screen} holds the field`).toContain(screen);
    expect(read.flatMap((f) => f.drawnOverRide.map((line) => `${f.screen}/${line}`)), 'files that draw something of the field over a ride').toEqual([]);
    expect(read.flatMap((f) => f.emptyOffRide.map((name) => `${f.screen}/${name}`)), 'files whose field draws nothing even with no ride under it (the case would be empty)').toEqual([]);
  }, WALK_MS);

  it('the app\'s own road in each judged window: at the ride\'s first step and at the Pause a run is held and nothing of the file\'s field is among the things the page draws', () => {
    const stops = road();
    console.info([
      'the app\'s road (a ride from the Title, its first step, the Pause), what the page draws:',
      ...stops.map((s) => `  ${s.window}, ${s.at}: ${s.screen}/${s.moment}; ${s.shown} things drawn, ${s.drawn} of the ${s.field} of the file's field (${s.control} with no ride under it); foes in the run ${s.foes}`),
    ].join('\n'));
    expect(stops.length).toBeGreaterThan(NONE);
    const where = (s: Stop): string => `${s.window}, ${s.at} (${s.screen}/${s.moment})`;
    expect(stops.filter((s) => !s.run).map(where), 'stops with no run held').toEqual([]);
    expect(stops.filter((s) => s.shown === s.drawn).map(where), 'stops where the page draws nothing of its own').toEqual([]);
    expect(stops.filter((s) => s.drawn !== NONE).map((s) => `${where(s)}: ${s.drawn} things of the file's field`), 'stops where the page draws something of the file\'s field').toEqual([]);
    const first = stops.filter((s) => s.at !== 'the Pause');
    expect(first.map((s) => s.screen).filter((id) => !LIVE_SCREENS.includes(id)), 'the screen at the first step is one of the ride\'s own').toEqual([]);
    expect(stops.filter((s) => s.at === 'the Pause').map((s) => s.screen).filter((id) => id !== PAUSE), 'the Pause stands after its press').toEqual([]);
    // The case is not empty: the file of every stop holds the field, and composed with no ride under it the file draws every thing of it.
    expect(stops.filter((s) => s.field === NONE || s.control < s.field).map((s) => `${where(s)}: ${s.control} of ${s.field}`), 'stops whose file holds no field, or whose field the count cannot see').toEqual([]);
    for (const window of WINDOWS) expect(stops.filter((s) => s.window === window).reduce((n, s) => n + s.field, NONE), `${window}: the field held by the files of the road's stops`).toBeGreaterThan(NONE);
  }, WALK_MS);
  // THE PAGE'S OWN ROAD (row O3957). Node rides the helper, not the page. Hold the words of the page's
  // composing through its options factory and the helper's inline options; this does not judge the drawing.
  it('the page\'s own composing of the laid file says the flag as the helper the road reads says it: over a scene while a run is held', () => {
    const helper = readFileSync(here(HELPER), 'utf8');
    const page = readFileSync(here(PAGE), 'utf8');
    expect(laidFlag(HELPER, helper), HELPER).toBe(HELD);
    expect(laidFlag(PAGE, page), PAGE).toBe(HELD);
    // Controls on copies only: other valid flags must not mask a broken call or an unused factory.
    expect(laidFlag(HELPER, helper.replace('compose(laid, lay, { overScene:', 'compose(laid, lay, { other:'))).not.toBe(HELD);
    expect(laidFlag(PAGE, page.replace(`pageOptions = () => ({ overScene: ${HELD}`, 'pageOptions = () => ({ overScene: core.state() === null'))).not.toBe(HELD);
    expect(laidFlag(PAGE, page.replace('compose(host, lay, pageOptions())', 'compose(host, lay, {})'))).not.toBe(HELD);
    expect(laidFlag(PAGE, page.replace('next = composePage(laid);', 'next = composePage(file);'))).not.toBe(HELD);
  });
});
