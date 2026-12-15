// THE ICONS OF THE PAUSE, A MEASURE AND NO LOOK (the look sample's lines pause.143, pause.144, pause.145,
// restart_confirm.93 and settings.174; the lead's order of Dec 10, 2026, 10:21 AM MT, sm30: "measure the next
// part of the look sample that has no measure yet, a failing test first where a rule is owed").
//
// THE PICK (mine, rule 24, inside the keeping of the sample; no line of the plan): of the lines of
// work/reports/look-sample.md whose proof names no test, these five come first because they are one part: four
// icons of the kit (icon.resume, icon.restart, icon.quit, icon.boss_skull) that the stand-in list
// (research/round7/compose/STAND-INS.md, the rows `pause 142` to `pause 145`, `restart_confirm 93`,
// `settings 174`) names "the kit's placeholder", and that the sample says are BUILT on the word and the stills
// of the screens' second helper. icon.resume (pause.142) is measured with them: it stands on the same buttons.
//
// WHAT IS MEASURED. Every carried layout that names one of the four is composed in its family's own window, the
// four judged ones, as the app composes it over a ride (src/app/game.ts: `overScene` while a run is on, the
// register's `cut`, `well` and `iconWidth`), and once more as the composing tool laid it (no ride under it: the
// picture the stand-in list was read off). Each place an icon is laid is counted: beside a line of words (the
// line's `icon`, as high as the file says) or in a box of its own; and ITS SCALE, a px of its picture drawn as
// so many px of the window (the painter's own laying, src/ui/kit-register.ts `lay`).
//
// WHAT IS HELD, each needing no eye:
//   1. NO PLACEHOLDER: each of the four is a row of the committed register whose picture is carried, of the
//      size the row says; so the composer is told it is cut and lays no stand-in face for it.
//   2. THE LINES: where the stand-in list said a placeholder stood, the game composes the kit's picture: the
//      three action icons in every Pause file of the windows whose actions carry icons that bears no banner of
//      the save, the lord's mark in every Pause file of every window, the restart icon on the confirm of the
//      upright phone.
//      A CLAUSE TURNED (row O4118, under the lead's pr238). BEFORE, it asked the three of EVERY Pause file of
//      those windows: so it stood while every such file was a calm one. Under a banner of the save (a part
//      `banner.save` in the file) the room is shorter, and the planning's own order for a short room
//      (research/round7/compose/screens/pause.py at main, l.404 to l.409 and l.524 to l.536, with the lead's
//      ruling of Dec 1, 2026, 9:12 PM MT, point 1, as that file quotes it) lets the four actions "lose their
//      icons"; the stand-in list's own words are "where the actions carry icons". NOW it asks: the three stand
//      ALL OR NONE in a file; a file with no banner lays all three; a file that lays none is under the banner,
//      and each of its three actions still stands with its word and names no picture at all (so no stand-in
//      face); and in each of the three windows some file lays all three. Its teeth are shown by made cases in
//      a clause of their own. NOT HELD: the order of that ruling (the head's rule gives FIRST, before the four
//      lose their icons) is not asked of a file that lays none; and whether Brandon wants the Pause under a
//      banner to give its icons up.
//   3. settings.174 ("The HUD's lord mark under the dim"): MEASURED ON THE APP'S OWN ROAD (a ride, the Pause, its
//      Settings, every tab of the rail, composed as the page composes them: tests/app/helpers.ts). The sample's
//      word "from Pause the Settings draws no HUD" holds of every tab but one: the Save group has a moment
//      composed for a paused run (`save_from_pause`, src/app/core.ts `settingsMoment`), and where a window
//      holds it with the HUD under the dim, the page lays that HUD with the lord's mark. Held: the HUD is laid
//      by a tab composed for a paused run alone.
//      THE CLAUSE THAT FAILED UNTIL ITS CURE (an expected fail under the screens' second helper until his cure
//      in src/ui/binders/settings.ts, `bindHud` where the page holds a ride; the mark and its row of
//      tests/tools/skips.list.ts are taken out in this sha, which rides only where that cure lies): the readings of
//      that HUD are the run's own. Before the cure they were not: the page showed the health, level, clock, gold and kills the
//      file was composed with, over a run that holds none of them (the binder of the Settings binds no HUD,
//      src/ui/binders/settings.ts; the binder of the Credits does for the same viewing, src/ui/binders/credits.ts:
//      "Over a paused run ... the HUD under the dim is the run's own"; the Settings opened from Pause lie "over
//      the frozen run under Pause's dim", game-plan/LEAD-RULINGS.md LR398 with LR308 (e)). A measure and no
//      look: words against words. The cure is the screens' second helper's and none is made here; whether it
//      is the run's own HUD bound or no HUD under the Settings is his and the lead's.
//   4. THE KIT'S RULE of a picture drawn soft (the lead's ruling of Dec 5, 2026, 5:03 AM MT, as
//      pipeline/art/ui_kit.trim.mjs carries it: no picture is drawn "larger than it is cut" in a judged
//      window): none of the four is, in any place.
// What is NOT held: the look. The register's status of each (printed) is the kit's and the lead's; no painted
// look is called finished before Brandon approves the sample (addendum 052).
// SINCE (row O3973, the sample mapper's own FIND 9; Dec 15, 2026): the walk takes up only the files that name one
// of the four icons, and the clauses of pause.145 and restart_confirm.93 read the walked files alone: a file that
// lost its last icon was passed by unseen. A last clause asks now that every carried Pause file of every window
// and every confirm of the upright phone is among the walked files.
// SINCE (row O3974, the sample mapper's own FIND 10; Dec 15, 2026): a reading counted as the run's own where the
// run's words stand anywhere on the page, so one reading's word could stand in for another's (the gold and the kills
// of a fresh run say the same). The clause of the readings asks now, too, that no reading shows the words its file
// was composed with. Not held by it: a reading that shows neither the run's words nor its file's.
//
// No number of the game is typed: sizes, boxes and windows are read by name. No file of the kit's or of src is
// touched by this file.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import showcase from '../../../config/showcase.json';
import { PAUSE_SETTINGS, type Core } from '../../../src/app/core';
import { iconWidth } from '../../../src/ui/beside';
import { bindHud, each } from '../../../src/ui/bind';
import { compose } from '../../../src/ui/compose';
import { COMMITTED, lay, REGISTER_FILE, wellOf, type KitRegister, type Piece } from '../../../src/ui/kit-register';
import type { LayoutElement, LayoutFile } from '../../../src/ui/layouts';
import { FAMILIES, layoutWindow, referenceInsets, referenceSize } from '../../../src/ui/window-rule';
import type { Family, Rect } from '../../../src/ui/window-rule';
import { nameOf, words } from '../../../src/ui/words';
import { WINDOW_NAMES, composed, layoutFile, makeCore } from '../../app/helpers';
import { layoutsOf, screenFolders, type Held } from '../../ui/fit/walk';

/** The time the walk of every carried file that names one of the icons may take, in ms: each is composed twice. A test's patience, not a number of the game. */
const WALK_MS = 240_000;
/** The slack of a sum of floats. A fineness of the test's own. */
const FINE = 1e-9;
/** The lines of the look sample this file measures. */
const LINES = 'pause.142 to pause.145, restart_confirm.93, settings.174';
/** The four icons by their names in the register, and the three that stand on the Pause's actions. */
const RESUME = 'icon.resume';
const RESTART = 'icon.restart';
const QUIT = 'icon.quit';
const LORD = 'icon.boss_skull';
const ACTIONS = [RESUME, RESTART, QUIT];
const ICONS = [...ACTIONS, LORD];
/** The screens the lines name, by their folders (the Settings are met on the app's road, not by their folder). */
const PAUSE = 'pause';
const CONFIRM = 'restart_confirm';
/** The banner of the save, by the name of its part in a layout. */
const BANNER = 'banner.save';
/** The window whose Pause carries no icons on its actions and whose confirm carries one (the stand-in list's own words: "where the actions carry icons (computer, iPad, sideways phone)"; "the upright phone"). */
const UPRIGHT: Family = 'upright_phone';
/** A picture drawn px for px. */
const AS_CUT = 1;
/** The road of the app to the Settings over a paused run (tests/app/road.test.ts rides the same): the Title's ride, the Pause, its Settings, the rail's tabs. */
const RIDE = 'menu.title.ride';
const TO_PAUSE = 'pause';
const TABS = 'menu.settings.group_';
/** The end of the moment composed for a group over a paused run (src/app/core.ts, `FROM_PAUSE`: `save_from_pause`). */
const FROM_PAUSE = '_from_pause';
/** The text keys of the HUD's readings (src/ui/bind.ts `bindHud` sets them by these names). */
const READINGS = 'run.hud.';
/** The windows of the showcase (its `note` is a line of words, no window). */
const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
/** The register's own words of a row that this file prints and src does not type. */
interface Told { status?: string; from?: string }
const TOLD = (JSON.parse(readFileSync(new URL(`../../../${REGISTER_FILE}`, import.meta.url), 'utf8')) as { parts: Record<string, Told> }).parts;
/** Where the carried pictures lie beside the register. */
const PICTURES = REGISTER_FILE.slice(0, REGISTER_FILE.lastIndexOf('/', REGISTER_FILE.lastIndexOf('/') - 1) + 1);

/** One icon laid in one place. Lengths in px of the family's reference window. */
interface Place { family: Family; screen: string; file: string; icon: string; how: 'beside' | 'box'; high: number; scale: number; ride: boolean }
interface Walk { places: Place[]; files: Held[]; lost: string[] }

/** One tab of the Settings opened from Pause, as the app composes it over the held run. */
interface Reading { key: string; run: string; file: string; shownRun: boolean; shownFile: boolean }
interface Tab { window: string; family: Family; tab: string; moment: string; marks: number; readings: Reading[] }

/** Press a control the screen shows; the walk fails where the screen holds none of that id. */
function press(core: Core, id: string): void {
  expect(composed(core).controls.some((c) => c.id === id), `${core.screen().id}/${core.screen().moment}: the control "${id}"`).toBe(true);
  expect(core.act(id), `${core.screen().id}: "${id}" is taken`).toBe('screen');
}

/**
 * The app's own road in each judged window: a ride, the Pause, the Settings, each tab of the rail. Of each tab:
 * the moment the app shows, the places of the lord's mark as the page composes them, and, where the mark is
 * laid, each reading of the HUD the carried file holds: the words the run under it would give (the file bound
 * by `bindHud` to the held run) and the words the file was composed with, and which of the two the page shows.
 */
function road(): Tab[] {
  const out: Tab[] = [];
  for (const window of WINDOWS) {
    const core = makeCore(window);
    core.act(RIDE);
    core.step();
    core.act(TO_PAUSE);
    core.step();
    press(core, PAUSE_SETTINGS);
    const state = core.state();
    expect(state, `${window}: the run is held under the Settings`).not.toBeNull();
    const family = core.layout().family as Family;
    const tabs = composed(core).controls.filter((c) => c.id.startsWith(TABS)).map((c) => c.id);
    for (const tab of tabs) {
      press(core, tab);
      const now = core.screen();
      const moment = now.moment ?? '';
      const page = composed(core);
      const texts = page.items.flatMap((item) => (item.kind === 'text' ? [item.text] : []));
      const marks = page.items.filter((item) => (item.kind === 'text' ? item.icon?.piece.part : item.piece?.part) === LORD).length;
      const readings: Reading[] = [];
      if (marks > 0) {
        const file = layoutFile(now.id, moment, family);
        const bound = structuredClone(file.elements);
        bindHud(bound, state!);
        const raw = [...each(file.elements)];
        [...each(bound)].forEach((el, i) => {
          if (el.text_key === undefined || !el.text_key.startsWith(READINGS) || el.hidden === true) return;
          const [run, own] = [words(el.text_key, el.vars), words(el.text_key, raw[i]!.vars)];
          readings.push({ key: el.text_key.slice(READINGS.length), run, file: own, shownRun: texts.includes(run), shownFile: texts.includes(own) });
        });
      }
      out.push({ window, family, tab: tab.slice(TABS.length), moment, marks, readings });
    }
  }
  return out;
}

/** The width and height a PNG says of itself (its first chunk). */
function sizeOfPng(path: URL): [number, number] {
  const bytes = readFileSync(path);
  const at = bytes.indexOf('IHDR', 0, 'latin1') + 'IHDR'.length;
  return [bytes.readUInt32BE(at), bytes.readUInt32BE(at + Uint32Array.BYTES_PER_ELEMENT)];
}

/** The scale a piece is drawn at in a box: the painter's own laying; null where it is not laid whole. */
function scaleOf(register: KitRegister, piece: Piece, rect: Rect): number | null {
  const drawn = lay(register, piece, rect);
  if (drawn.kind !== 'whole') return null;
  const row = register.parts[drawn.part];
  if (row === undefined) return null;
  return drawn.width / row.size[0];
}

function walk(all: Held[] = screenFolders().flatMap((folder) => layoutsOf(folder))): Walk {
  const register: KitRegister = COMMITTED;
  const out: Walk = { places: [], files: [], lost: [] };
  for (const held of all) {
    const text = JSON.stringify(held.file);
    if (!ICONS.some((icon) => text.includes(`"${icon}"`))) continue;
    out.files.push(held);
    const family = held.file.shape as Family;
    const ref = referenceSize(family);
    const win = { name: null, width: ref.width * ref.pxPerPt, height: ref.height * ref.pxPerPt, deviceScale: ref.pxPerPt, touch: family !== 'computer', insets: referenceInsets(family) };
    for (const ride of [true, false]) {
      const items = compose(held.file as LayoutFile, layoutWindow(win), {
        overScene: ride, words, nameOf, deviceScale: win.deviceScale,
        cut: (part: string): boolean => register.parts[part] !== undefined,
        well: (piece: Piece, rect: Rect): Rect => wellOf(register, piece, rect),
        iconWidth: (piece: Piece, h: number): number => iconWidth(register, piece, h),
      }).items;
      for (const item of items) {
        const beside = item.kind === 'text' ? item.icon : undefined;
        const piece = beside?.piece ?? (item.kind === 'text' ? undefined : item.piece);
        if (piece === undefined || !ICONS.includes(piece.part)) continue;
        const rect: Rect = beside === undefined ? item.rect : { x: 0, y: 0, width: iconWidth(register, piece, beside.h), height: beside.h };
        const scale = scaleOf(register, piece, rect);
        const where = `${held.screen}/${held.name}`;
        if (scale === null) { out.lost.push(`${where}: ${piece.part} is not laid whole`); continue; }
        out.places.push({ family, screen: held.screen, file: held.name, icon: piece.part, how: beside === undefined ? 'box' : 'beside', high: rect.height, scale, ride });
      }
    }
  }
  return out;
}

describe(`the look sample, ${LINES}: the icons of the Pause are the kit's own pictures in the four judged windows`, () => {
  /** The walk, made once by the first clause that asks it, inside that clause's own time limit. */
  let made: Walk | null = null;
  const walked = (): Walk => (made ??= walk());
  let ridden: Tab[] | null = null;
  const roadWalked = (): Tab[] => (ridden ??= road());
  const fix = (n: number, places = 3): string => n.toFixed(places);
  const span = (ns: number[], places = 3): string => { const [lo, hi] = [Math.min(...ns), Math.max(...ns)]; return fix(lo, places) === fix(hi, places) ? fix(lo, places) : `${fix(lo, places)} to ${fix(hi, places)}`; };
  const filesOf = (read: Walk, screen: string, family: Family): Held[] => read.files.filter((h) => h.screen === screen && h.file.shape === family);
  /** Row O3973: the carried files of a screen's folder (of one window, where one is named) that the walk did not take up, a line a file. */
  const passedBy = (read: Walk, screen: string, family?: Family): string[] => layoutsOf(screen)
    .filter((h) => (family === undefined || h.file.shape === family) && !read.files.some((w) => w.screen === h.screen && w.name === h.name))
    .map((h) => `${screen}/${h.name}: is not walked (it names none of the four icons)`);
  const laidIn = (read: Walk, held: Held, icon: string, ride = true): number => read.places.filter((p) => p.screen === held.screen && p.file === held.name && p.icon === icon && p.ride === ride).length;
  /** Every element of a file, the children with them. */
  const elementsOf = (file: LayoutFile): LayoutElement[] => {
    const out: LayoutElement[] = [];
    const into = (els: LayoutElement[]): void => { for (const el of els) { out.push(el); into(el.children ?? []); } };
    into(file.elements);
    return out;
  };
  /** The elements of a file that are shown: none hidden itself, none under a hidden parent. */
  const shownOf = (file: LayoutFile): LayoutElement[] => {
    const out: LayoutElement[] = [];
    const into = (els: LayoutElement[]): void => { for (const el of els) { if (el.hidden === true) continue; out.push(el); into(el.children ?? []); } };
    into(file.elements);
    return out;
  };
  /** Whether a file bears the banner of the save, shown. */
  const underBanner = (held: Held): boolean => shownOf(held.file).some((el) => el.part === BANNER);
  /** An action by its own two names in a file: the part it is drawn with and the key of its word. */
  const actionOf = (el: LayoutElement): string => `${el.part ?? 'no part'} with the word ${el.text_key ?? 'none'}`;
  /** The action each of the three icons stands on, read off the files that bear it (no name of a word is typed here). */
  const actionsOf = (files: Held[]): Map<string, Set<string>> => {
    const out = new Map<string, Set<string>>(ACTIONS.map((icon) => [icon, new Set<string>()]));
    for (const held of files) for (const el of elementsOf(held.file)) if (el.icon !== undefined && el.text_key !== undefined) out.get(el.icon)?.add(actionOf(el));
    return out;
  };
  /**
   * What pause.142 to pause.145 hold of the Pause files of a walk (the turned clause, row O4118): the faults, the
   * files seen, and by window how many files lay all three. A window with no file in the walk is passed over here.
   */
  const pauseFaults = (read: Walk): { faults: string[]; seen: number; whole: Map<Family, number> } => {
    const faults: string[] = [];
    const whole = new Map<Family, number>();
    let seen = 0;
    for (const family of FAMILIES) {
      const files = filesOf(read, PAUSE, family);
      if (files.length === 0) continue;
      const known = actionsOf(files);
      let all = 0;
      for (const held of files) {
        seen += 1;
        if (laidIn(read, held, LORD) === 0) faults.push(`${family} ${held.name}: no ${LORD}`);
        if (family === UPRIGHT) continue;
        const laid = ACTIONS.filter((icon) => laidIn(read, held, icon) > 0);
        if (laid.length === ACTIONS.length) { all += 1; continue; }
        if (laid.length > 0) {
          for (const icon of ACTIONS) if (!laid.includes(icon)) faults.push(`${family} ${held.name}: no ${icon}, while ${laid.join(', ')} stand (all or none)`);
          continue;
        }
        if (!underBanner(held)) {
          for (const icon of ACTIONS) faults.push(`${family} ${held.name}: no ${icon}, and no ${BANNER}`);
          continue;
        }
        const shown = shownOf(held.file);
        for (const icon of ACTIONS) {
          const names = known.get(icon) ?? new Set<string>();
          const stand = shown.filter((el) => names.has(actionOf(el)));
          if (stand.length === 0) faults.push(`${family} ${held.name}: under ${BANNER} the action of ${icon} does not stand (${[...names].join('; ') || 'no file of the window bears that icon'})`);
          for (const el of stand) if (el.icon !== undefined) faults.push(`${family} ${held.name}: under ${BANNER} the action of ${icon} names ${el.icon} and none is laid`);
        }
      }
      if (family !== UPRIGHT) {
        whole.set(family, all);
        if (all === 0) faults.push(`${family}: no Pause file lays the three`);
      }
    }
    return { faults, seen, whole };
  };

  it('prints, by screen, window and icon: the places, how high each is drawn and its scale against its cut, over a ride and as the composing tool laid it', () => {
    const read = walked();
    const lines: string[] = ICONS.map((icon) => `${icon}: cut ${COMMITTED.parts[icon]?.size.join(' x ') ?? 'NOT IN THE REGISTER'} px, the register's status "${TOLD[icon]?.status ?? 'none'}", from ${TOLD[icon]?.from ?? 'no file named'}`);
    for (const screen of [...new Set(read.files.map((h) => h.screen))].sort()) {
      for (const family of FAMILIES) {
        const files = filesOf(read, screen, family);
        if (files.length === 0) continue;
        const told: string[] = [];
        for (const icon of ICONS) {
          const [over, bare] = [true, false].map((ride) => read.places.filter((p) => p.screen === screen && p.family === family && p.icon === icon && p.ride === ride));
          if (over!.length === 0 && bare!.length === 0) continue;
          const one = (ps: Place[]): string => ps.length === 0 ? 'none' : `${ps.length} places in ${new Set(ps.map((p) => p.file)).size} files (${[...new Set(ps.map((p) => p.how))].sort().join(' and ')}), ${span(ps.map((p) => p.high), 1)} px high, scale ${span(ps.map((p) => p.scale))}`;
          told.push(`    ${icon}: over a ride ${one(over!)}${bare!.length === over!.length ? '' : `; with no ride under it ${one(bare!)}`}`);
        }
        lines.push(`${screen}, ${family} (${referenceSize(family).pxPerPt} px per pt), ${files.length} files that name one:${told.length === 0 ? ' none is laid' : `\n${told.join('\n')}`}`);
      }
    }
    console.log(`THE LOOK SAMPLE, ${LINES}, MEASURED:\n${lines.join('\n')}`);
    expect(read.lost).toEqual([]);
    expect(read.places.length).toBeGreaterThan(0);
  }, WALK_MS);

  it('no placeholder: each of the four icons is a row of the committed register whose picture is carried at the size the row says', () => {
    for (const icon of ICONS) {
      const row = COMMITTED.parts[icon];
      expect(row, `${icon} is a row of the register`).toBeDefined();
      expect(sizeOfPng(new URL(`../../../${PICTURES}${row!.file}`, import.meta.url)), `${icon}: the carried picture ${row!.file}`).toEqual(row!.size);
    }
  }, WALK_MS);

  it('pause.142 to pause.144: in a window whose actions carry icons a Pause file lays the three or none; none only under a banner of the save, where each action still stands with its word and names no picture; pause.145: every Pause file of every window lays the lord\'s mark', () => {
    const read = walked();
    for (const family of FAMILIES) expect(filesOf(read, PAUSE, family).length, `${family}: Pause files that name an icon`).toBeGreaterThan(0);
    const held = pauseFaults(read);
    expect(held.seen).toBeGreaterThan(0);
    expect(held.faults).toEqual([]);
  }, WALK_MS);

  it('the teeth of the turned clause (row O4118), by made files composed as the stored ones are: an icon struck, all three struck with no banner, the lord\'s mark struck, an action taken from under the banner', () => {
    const stored = walked();
    /** A stored file made anew in memory under a name of its own, with a turn of its elements; nothing is written. */
    const remade = (from: Held, how: string, turn: (els: LayoutElement[]) => void): Held => {
      const file = structuredClone(from.file);
      turn(elementsOf(file));
      return { screen: from.screen, name: `${from.name} (made: ${how})`, file };
    };
    const strike = (icons: string[]) => (els: LayoutElement[]): void => {
      for (const el of els) {
        if (el.icon !== undefined && icons.includes(el.icon)) { delete el.icon; delete el.icon_h; }
        if (el.part !== undefined && icons.includes(el.part)) el.hidden = true;
      }
    };
    let calms = 0;
    let bares = 0;
    for (const family of FAMILIES) {
      if (family === UPRIGHT) continue;
      const files = filesOf(stored, PAUSE, family);
      const none = (h: Held): boolean => ACTIONS.every((icon) => laidIn(stored, h, icon) === 0);
      const three = (h: Held): boolean => ACTIONS.every((icon) => laidIn(stored, h, icon) > 0);
      const calm = files.find((h) => !underBanner(h) && three(h));
      expect(calm, `${family}: a Pause file with no banner that lays the three`).toBeDefined();
      if (calm === undefined) continue;
      calms += 1;
      const judged = (file: Held): string[] => pauseFaults(walk([calm, file])).faults;
      // The premise: the calm file beside itself under another name is sound.
      expect(judged(remade(calm, 'as it lies', () => undefined)), `${family}: the calm file as it lies`).toEqual([]);
      // One icon struck: all or none.
      const one = remade(calm, `no ${RESTART}`, strike([RESTART]));
      expect(judged(one), `${family}: one icon struck`).toEqual([`${family} ${one.name}: no ${RESTART}, while ${RESUME}, ${QUIT} stand (all or none)`]);
      // All three struck where no banner stands.
      const bald = remade(calm, 'no action icon', strike(ACTIONS));
      expect(judged(bald), `${family}: all three struck, no banner`).toEqual(ACTIONS.map((icon) => `${family} ${bald.name}: no ${icon}, and no ${BANNER}`));
      // The lord's mark struck.
      const unmarked = remade(calm, `no ${LORD}`, strike([LORD]));
      expect(judged(unmarked), `${family}: the lord's mark struck`).toEqual([`${family} ${unmarked.name}: no ${LORD}`]);
      // Under the banner, where the window holds a file that lays none: sound as it lies; red where an action is taken away.
      const bare = files.find((h) => underBanner(h) && none(h));
      if (bare === undefined) continue;
      bares += 1;
      expect(judged(remade(bare, 'as it lies', () => undefined)), `${family}: the file under the banner as it lies`).toEqual([]);
      const action = [...(actionsOf([calm]).get(RESTART) ?? [])];
      expect(action.length, `${family}: the action the ${RESTART} stands on in the calm file`).toBe(1);
      const short = remade(bare, 'the restart taken away', (els) => { for (const el of els) if (actionOf(el) === action[0]) el.hidden = true; });
      expect(judged(short), `${family}: an action taken from under the banner`).toEqual([`${family} ${short.name}: under ${BANNER} the action of ${RESTART} does not stand (${action[0]})`]);
    }
    // No vacuous pass: a calm file in each of the three windows, and a file under the banner that lays none in one at least.
    expect(calms).toBe(FAMILIES.filter((family) => family !== UPRIGHT).length);
    expect(bares).toBeGreaterThan(0);
  }, WALK_MS);

  it('restart_confirm.93: every confirm of the upright phone lays the restart icon', () => {
    const read = walked();
    const files = filesOf(read, CONFIRM, UPRIGHT);
    expect(files.length).toBeGreaterThan(0);
    expect(files.filter((held) => laidIn(read, held, RESTART) === 0).map((held) => held.name)).toEqual([]);
  }, WALK_MS);

  it('the walk passes no file by (row O3973): every carried Pause file of every window and every confirm of the upright phone is among the walked files, so that neither pause.145 nor restart_confirm.93 is content beside a file that names no icon', () => {
    const read = walked();
    // The premise of the ask below: both folders carry such files at all.
    expect(Math.min(layoutsOf(PAUSE).length, layoutsOf(CONFIRM).filter((h) => h.file.shape === UPRIGHT).length)).toBeGreaterThan(0);
    // THE ASK (row O3973): no file the two lines speak of is passed by.
    expect([...passedBy(read, PAUSE), ...passedBy(read, CONFIRM, UPRIGHT)]).toEqual([]);
  }, WALK_MS);

  it('settings.174, on the app\'s own road (a ride, Pause, the Settings, every tab): which tabs lay the HUD\'s lord mark under the dim is printed, and the HUD is laid by a tab composed for a paused run alone', () => {
    const read = roadWalked();
    const lines = read.map((t) => `${t.window} (${t.family}), ${t.tab}: the moment ${t.moment}; ${LORD} ${t.marks === 0 ? 'not laid' : `laid in ${t.marks} places`}${t.readings.length === 0 ? '' : `; the HUD's readings: ${t.readings.map((r) => `${r.key} the run's "${r.run}" ${r.shownRun ? 'SHOWN' : 'not shown'}, the file's "${r.file}" ${r.shownFile ? 'SHOWN' : 'not shown'}`).join('; ')}`}`);
    console.log(`settings.174, MEASURED on the app's road:\n${lines.join('\n')}`);
    expect(read.length).toBeGreaterThan(0);
    expect(new Set(read.map((t) => t.family)).size, 'every judged window is ridden').toBe(FAMILIES.length);
    for (const t of read) if (t.marks > 0) expect(t.moment.endsWith(FROM_PAUSE), `${t.window}, ${t.tab}: the moment ${t.moment} lays the HUD`).toBe(true);
    expect(read.some((t) => t.marks > 0), 'a tab composed for a paused run lays the mark').toBe(true);
    // The clause after this one was an expected fail until its cure: that it reads readings at all is held here.
    expect(read.filter((t) => t.marks > 0).every((t) => t.readings.length > 0), 'each such tab holds readings of the HUD').toBe(true);
  }, WALK_MS);

  // Until its cure this clause was an expected fail (the lead's word of Dec 10, 2026, 10:13 AM MT, sm29); the cure is
  // the screens' second helper's (src/ui/binders/settings.ts binds the HUD where the page holds a ride), and the
  // mark and its row of tests/tools/skips.list.ts are out: a plain test.
  it('settings.174 (game-plan/LEAD-RULINGS.md LR398, the Settings opened from Pause lie over the frozen run): where the Settings opened from Pause lay the HUD under the dim, its readings are the run\'s own', () => {
    const read = roadWalked();
    const faults: string[] = [];
    /** Row O3974: the readings whose file's own words the page shows; and those whose file's words are the run's (nothing to tell apart). */
    const stale: string[] = [];
    const alike: string[] = [];
    let told = 0;
    for (const t of read) {
      for (const r of t.readings) {
        told += 1;
        if (!r.shownRun) faults.push(`${t.window}, ${t.moment}: ${r.key} shows the file's "${r.file}", not the run's "${r.run}"`);
        if (r.file === r.run) alike.push(`${t.window}, ${t.moment}: ${r.key}: the file's words are the run's, "${r.run}"`);
        else if (r.shownFile) stale.push(`${t.window}, ${t.moment}: ${r.key}: the page shows the file's "${r.file}"`);
      }
    }
    expect(told).toBeGreaterThan(0);
    expect(faults).toEqual([]);
    // The premise of the ask below (row O3974): the file's words of every reading told are other than the run's.
    expect(alike).toEqual([]);
    // THE ASK (row O3974): no reading shows the words its file was composed with.
    expect(stale).toEqual([]);
  }, WALK_MS);

  it('the kit\'s rule of a picture drawn soft: none of the four is drawn larger than it is cut in a judged window', () => {
    const read = walked();
    const faults: string[] = [];
    for (const family of FAMILIES) {
      for (const icon of ICONS) {
        const over = read.places.filter((p) => p.family === family && p.icon === icon && p.scale > AS_CUT + FINE);
        if (over.length === 0) continue;
        const most = over.reduce((a, p) => (p.scale > a.scale ? p : a));
        faults.push(`${family}: ${icon} drawn larger than cut in ${over.length} places, at most ${fix(most.scale)} (${most.screen}/${most.file}, ${fix(most.high, 1)} px high)`);
      }
    }
    expect(faults).toEqual([]);
  }, WALK_MS);
});
