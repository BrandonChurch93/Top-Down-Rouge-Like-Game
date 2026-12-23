// THE ROOM UNDER THE SAVE'S BANNER ON THE PAUSE, ON THE PROMPTS OVER IT, ON THE VICTORY AND ON THE DEFEAT (the
// keeper's rows O3019, O3033, O3042 and O2870 (b); the lead's sb43: the banner's law "ruled to stay as built for the round, the room under it owed by the
// composer of those panels"; src/ui/binders/g2/banner-room.ts; pipeline/compose/banner_room.py).
//
// THE FAULT, as the floor reader's tests of the page held it red (tests/app/banner-over-head.test.ts,
// banner-over-frame.test.ts, banner-over-victory-frame.test.ts): the banner the law lays on a file that holds
// none lay over the crest of the panel in every window, over its frame, and over the head's word on the phones.
// THE CURE is composed: every carried moment of the Pause, the Victory and the Defeat stands a second and a third
// time, once under each banner, the panel laid in the room under it; the page lays the screen under a trouble
// from that file. The
// three prompts that open over the Pause hold it whole under their dim layer: each stands again under each
// banner, over the Pause as it stands in that room and with the banner where the Pause holds it, so that
// nothing hops when a prompt opens or shuts.
//
// HELD HERE:
//   1  THE FILES: every calm carried moment of the screens of `ROOMED` has, for each banner, its file in every
//      family and at every Text size, and those screens hold no other file;
//   2  THE BANNER IS THE FILE'S OWN: one banner, with the trouble's sentence and its offers each once; the
//      banner's law leaves the file as it is and asks for no form; the storage banner takes its changed state;
//   3  NOTHING STANDS WHERE THE BANNER DOES, in the file as composed and after its binder's work on the Pause
//      of the first ride, on each prompt over it and on the two results of an ended ride: nothing but a ground or a dim layer (the files' `bleed`), a thing that covers the
//      window whole, and the banner itself;
//   4  NOTHING OF THE PANEL IS LOST: every key of the calm file stands in the file under the banner as often,
//      save the HUD's count of kills on the upright phone, which the banner covers there as under the Leave
//      prompt (research/round7/compose/screens/leave_prompt.py, P2C-193 (d)); and the file adds the banner's keys alone,
//      and, in a prompt's file, a word of the Pause under it that the calm file leaves out under the prompt's
//      seal (row O2659) and the Pause of that room keeps;
//   5  THE PAGE'S CHOICE (`roomUnderBanner`): the calm file and its siblings with no trouble, on any other
//      screen, and where no file with the room has come; else the file with the room, and a sibling asked
//      for is the one with the same room where there is one;
//   6  NOTHING HOPS WHEN A PROMPT OPENS, in the files: a prompt's file under the banner holds every piece of the
//      Pause's file of that room where that file holds it, and the banner in the same box with the same words;
//   7  NOR ON THE PAGE: on the real core with the storage refusing, in every window, from the Pause through
//      each prompt (Leave, End the run, Restart) the banner's plate and every piece of the Pause's panel stand
//      where they stood on the Pause.
//   8  ON THE PAGE, THE DEFEAT (the floor reader's tests hold the Pause and the Victory): on the real core, on a
//      page whose storage refuses, in every window, the banner's plate meets no piece of the kit, no crest and
//      no word, and is painted last; and the Defeat says the words it says on a calm page, read as a player
//      who scrolls reads them where a list scrolls.
// ON THE PAGE the floor reader's tests hold it, on the real core with the storage refusing and with the profile
// taken by another page, in every window (tests/app/banner-over-head.test.ts, banner-over-frame.test.ts,
// old-tab-pause.test.ts).
// No word and no number of the game is typed here.
import '../fit/limit-loop';
import { describe, expect, it } from 'vitest';
import showcase from '../../../config/showcase.json';
import { createCore } from '../../../src/app/core';
import type { Core } from '../../../src/app/core';
import { BANNER_FORM, LEGEND_CANCEL, LEGEND_RESUME, ROOMED, roomUnderBanner, roomedMoment, underTrouble } from '../../../src/ui/binders/g2/banner-room';
import { BANNERS } from '../../../src/ui/binders/g2/trouble';
import type { Banner } from '../../../src/ui/binders/g2/trouble';
import { bind as bindPause, screens as PAUSE_SCREENS } from '../../../src/ui/binders/pause';
import { ROWS_FORM, SETTLED_FORMS, bind as bindResults, screens as RESULTS } from '../../../src/ui/binders/results';
import { CHANGED_SAYS, OFFERS, SAYS } from '../../../src/ui/binders/save_notices';
import type { LayoutElement, LayoutFile } from '../../../src/ui/layouts';
import { BANNER_PART, inChangedState, standBanner, underSaveBanner } from '../../../src/ui/save-banner';
import { compose, type Composed, type Item } from '../../../src/ui/compose';
import { capsOf } from '../../../src/ui/strip-words';
import { composed, makeCore, quietField, SEED, toDefeat, WINDOW_NAMES, windowOf } from '../../app/helpers';
import { faultyDoor, haltingDoor, lastingStore } from '../../app/save/kit';
import { browser, openPage, turn, within } from '../../app/save/web';
import { settingNumber, settingNumbers } from '../../../src/data/index';
import { coins } from '../../../src/ui/bind';
import { pctOf } from '../../../src/ui/chest-extras';
import { linesTold } from '../../../src/ui/line-break';
import { lineMeasure, needOf, saidBy, widths } from '../../../src/ui/own-words';
import { sizeAt } from '../../../src/ui/text-size';
import { designBox, textScales } from '../../../src/ui/window-rule';
import { nameOf, words } from '../../../src/ui/words';
import { RIDES_LOOP_MS } from '../fit/patience';
import { carried, FAMILIES, TEXT_SIZES } from './g2-kit';
import type { Carried } from './g2-kit';

const NONE = [].length;
const ONE = [NONE].length;
const [X, Y, W, H] = [NONE, ONE, ONE + ONE, ONE + ONE + ONE];
/** Less than this of a unit of the layout is the arithmetic's own. */
const HAIR = 1e-6;
const [PAUSE] = ROOMED;
/** The Defeat, by the results' own list of their screens (src/ui/binders/results.ts). */
const DEFEAT = RESULTS[RESULTS.length - ONE];
const ofThePause = (screen: string): boolean => (PAUSE_SCREENS as readonly string[]).includes(screen);
const [, , UPRIGHT] = FAMILIES;
/** The HUD's count of kills (game-plan/GAME-PLAN-text.md, by its key). */
const KILLS = 'run.hud.kills';
const RIDE = 'menu.title.ride';
const HUD = 'hud';
/** The prompts over the Pause: the screens of the Pause's binder that are not the Pause. */
const PROMPTS = PAUSE_SCREENS.filter((id) => id !== PAUSE);
/** The controls that open them, from the Pause and from the Leave prompt, and the one that shuts each (game-plan/GAME-PLAN-text.md, by their keys). */
const [LEAVE, END, RESTART, CANCEL] = ['run.pause.leave', 'run.pause.leave_end_btn', 'run.pause.restart', 'run.pause.leave_cancel'];
/** The painter sets a piece on whole pixels: two edges nearer than one are held as one edge (the test's own number). */
const ONE_PX = ONE;

type Box = number[];
const foot = (b: Box): number => b[Y]! + b[H]!;
const meets = (a: Box, b: Box): boolean => a[X]! < b[X]! + b[W]! - HAIR && b[X]! < a[X]! + a[W]! - HAIR && a[Y]! < foot(b) - HAIR && b[Y]! < foot(a) - HAIR;
const covers = (a: Box, b: Box): boolean => a[X]! <= b[X]! + HAIR && a[Y]! <= b[Y]! + HAIR && a[X]! + a[W]! >= b[X]! + b[W]! - HAIR && foot(a) >= foot(b) - HAIR;
/** Every element in sight under a list, with its box told from the file's corner (a child's box is told from its parent's). */
function placed(list: LayoutElement[], x = NONE, y = NONE, out: { el: LayoutElement; box: Box }[] = []): { el: LayoutElement; box: Box }[] {
  for (const el of list) {
    if (el.hidden === true) continue;
    const box = el.box === undefined ? null : [el.box[X]! + x, el.box[Y]! + y, el.box[W]!, el.box[H]!];
    if (box !== null) out.push({ el, box });
    placed(el.children ?? [], box === null ? x : box[X]!, box === null ? y : box[Y]!, out);
  }
  return out;
}
const keysOf = (list: LayoutElement[]): string[] => placed(list).flatMap(({ el }) => (el.text_key === undefined ? [] : [el.text_key])).sort();
const banners = (list: LayoutElement[]): LayoutElement[] => list.filter((el) => el.part === BANNER_PART);

/** The trouble a moment's name tells, with the calm moment it is composed of; null for a calm moment. */
function under(moment: string): { trouble: Banner; calm: string } | null {
  for (const trouble of BANNERS) {
    const [head, tail] = roomedMoment('\n', trouble).split('\n') as [string, string];
    if (moment.startsWith(head) && moment.endsWith(tail)) return { trouble, calm: moment.slice(head.length, moment.length - tail.length) };
  }
  return null;
}
interface Roomed extends Carried { screen: string; trouble: Banner; calm: Carried }
// The forms of what a settlement moved (row O1789) are named by no road, so none has a file under a banner: a
// look won under a banner heads the deeds' lines (src/ui/binders/results.ts `layLooks`, its PICK).
const ALL = ROOMED.flatMap((screen) => carried(screen).filter((c) => !SETTLED_FORMS.includes(c.moment)).map((c) => ({ screen, ...c })));
const CALM = ALL.filter((c) => under(c.moment) === null);
const UNDER: Roomed[] = ALL.flatMap((c) => {
  const told = under(c.moment);
  // The calm moment is the one whose roomed name this is: a calm moment of the build's own keeps its one saying of `not approved` (row O3043).
  const calm = told === null ? undefined : CALM.find((k) => k.screen === c.screen && roomedMoment(k.moment, told.trouble) === c.moment && k.family === c.family && k.size === c.size);
  return told === null || calm === undefined ? [] : [{ ...c, trouble: told.trouble, calm }];
});
const at = (c: { screen: string; moment: string; family: string; size: string }): string => `${c.screen} ${c.moment} ${c.family}${c.size}`;

/** What stands where a file's banner does: the names of the pieces, by the composer's own proof (pipeline/compose/banner_room.py `held`). */
function underBanner(elements: LayoutElement[]): string[] {
  const banner = banners(elements)[NONE]!;
  const grounds = elements.filter((el) => el.bleed === true && el.box !== undefined).map((el) => el.box!);
  const whole = (box: Box): boolean => grounds.some((g) => covers(box, g));
  return elements.filter((el) => el !== banner && el.bleed !== true).flatMap((top) => placed([top]).filter(({ box }) => !whole(box) && meets(box, banner.box!)).map(({ el }) => el.name));
}

describe('the room under the save\'s banner on the Pause, the prompts over it, the Victory and the Defeat (rows O3019, O3033, O3042 and O2870 (b))', () => {
  it('1. every calm moment has its file under each banner, in every family and at every Text size, and no other file stands', () => {
    expect(CALM.length).toBeGreaterThan(NONE);
    const owed = CALM.flatMap((c) => BANNERS.map((trouble) => at({ ...c, moment: roomedMoment(c.moment, trouble) })));
    expect(UNDER.map(at).sort()).toEqual(owed.sort());
    expect(ALL.length).toBe(CALM.length + UNDER.length);
    expect(new Set(CALM.map((c) => `${c.family}${c.size}`)).size).toBe(FAMILIES.length * TEXT_SIZES.length);
    for (const screen of ROOMED) expect(CALM.some((c) => c.screen === screen), screen).toBe(true);
    expect(Object.keys(BANNER_FORM).sort()).toEqual([...BANNERS].sort());
    expect([...ROOMED].sort()).toEqual([...PAUSE_SCREENS, ...RESULTS].sort());
  });

  it('2. the banner is the file\'s own: one, with the trouble\'s sentence and its offers each once; the law leaves the file as it is; the storage banner takes its changed state', () => {
    const faults: string[] = [];
    for (const c of UNDER) {
      const own = banners(c.file.elements);
      if (own.length !== ONE || own[NONE] !== c.file.elements[c.file.elements.length - ONE]) { faults.push(`${at(c)}: ${own.length} banners, or not the last piece`); continue; }
      const keys = keysOf(own);
      if (JSON.stringify(keys) !== JSON.stringify([SAYS[c.trouble]!, ...OFFERS[c.trouble]].sort())) faults.push(`${at(c)}: the banner says ${keys.join(', ')}`);
      if (standBanner(c.file, c.trouble, c.calm.file).file !== c.file) faults.push(`${at(c)}: the law changed the file`);
      if (underSaveBanner(c.file, c.trouble, () => { throw new Error(at(c)); }) !== c.file) faults.push(`${at(c)}: the law asked for a form`);
      const changed = inChangedState(c.file);
      if ((c.trouble === BANNERS[NONE]) !== keysOf(banners(changed.elements)).includes(CHANGED_SAYS)) faults.push(`${at(c)}: the changed state`);
    }
    expect(faults).toEqual([]);
  });

  it('3a. nothing but a ground, a dim layer and the banner itself stands where the banner does, in the files as composed', () => {
    expect(UNDER.flatMap((c) => underBanner(c.file.elements).map((name) => `${at(c)}: ${name}`))).toEqual([]);
  });

  it('3b. nor after the binder\'s work on a ride: the Pause of the first ride and each prompt over it, an ended ride for the two results', () => {
    const paused = makeCore();
    paused.act(RIDE); paused.step(); paused.act(PAUSE); paused.step();
    expect(paused.screen().id).toBe(PAUSE);
    const ended = makeCore();
    ended.act(RIDE); ended.step(); toDefeat(ended);
    expect(ended.state()!.run.end).not.toBeNull();
    const faults: string[] = [];
    let results = NONE;
    for (const c of UNDER) {
      const elements = structuredClone(c.file.elements);
      const sibling = (m: string): LayoutFile | null => UNDER.find((k) => k.screen === c.screen && k.trouble === c.trouble && k.calm.moment === m && k.family === c.family && k.size === c.size)?.file ?? null;
      if (ofThePause(c.screen)) bindPause(elements, { screen: c.screen, state: structuredClone(paused.state()!), ui: paused.ui(), file: { ...c.file, elements }, sibling });
      // The results borrow the form of their rows from the same room (src/ui/binders/results.ts `ROWS_FORM`).
      else { results += ONE; bindResults(elements, { screen: c.screen, state: structuredClone(ended.state()!), ui: ended.ui(), file: { ...c.file, elements }, sibling: (m: string) => (m === ROWS_FORM ? sibling(m) : null) }); }
      if (banners(elements).length !== ONE) faults.push(`${at(c)}: the binder left ${banners(elements).length} banners`);
      else faults.push(...underBanner(elements).map((name) => `${at(c)}: ${name}`));
    }
    expect(results).toBeGreaterThan(NONE);
    expect(faults).toEqual([]);
  });

  it('4. nothing of the panel is lost: every key of the calm file stands as often, save the kills under the banner on the upright phone; the banner\'s keys are added, and over the Pause a word of the Pause alone', () => {
    const faults: string[] = [];
    for (const c of UNDER) {
      const gone = ofThePause(c.screen) && c.family === UPRIGHT ? [KILLS] : [];
      const calm = keysOf(c.calm.file.elements).filter((k) => !gone.includes(k));
      const added = [SAYS[c.trouble]!, ...OFFERS[c.trouble]];
      // A prompt's calm file may leave out a word of the Pause's head that its seal would cut (row O2659); in the
      // room under the banner the Pause stands lower and may keep it: a word of the Pause of that room, no other.
      const ofPause = c.screen === PAUSE || !ofThePause(c.screen) ? [] : UNDER.filter((k) => k.screen === PAUSE && k.trouble === c.trouble && k.family === c.family && k.size === c.size).flatMap((k) => keysOf(k.file.elements));
      const more = keysOf(c.file.elements);
      const lost: string[] = [];
      for (const key of [...calm, ...added]) { const i = more.indexOf(key); if (i < NONE) lost.push(key); else more.splice(i, ONE); }
      const strange = more.filter((key) => !ofPause.includes(key));
      if (lost.length > NONE || strange.length > NONE) faults.push(`${at(c)}: lost ${lost.join(', ')}; added ${strange.join(', ')}`);
    }
    expect(faults).toEqual([]);
  });

  it('5. the page\'s choice: the calm file with no trouble, on another screen and where no file with the room has come; else the file with the room and the siblings of the same room', () => {
    // A moment of the Pause under a banner, and another moment of it in the same room, family and Text size.
    const sample = UNDER[NONE]!;
    const other = UNDER.find((c) => c.screen === sample.screen && c.trouble === sample.trouble && c.calm.moment !== sample.calm.moment && c.family === sample.family && c.size === sample.size)!;
    const OTHER = other.calm.moment;
    const calmForm = other.calm.file;
    const asked: string[] = [];
    const sibling = (moment: string): LayoutFile | null => { asked.push(moment); return moment === sample.moment ? sample.file : moment === other.moment ? other.file : moment === OTHER ? calmForm : null; };
    const none = (): LayoutFile | null => null;
    // No trouble: the calm file, its own siblings, and nothing asked.
    const calm = roomUnderBanner(sample.screen, sample.calm.file, sample.calm.moment, null, sibling);
    expect([calm.file, calm.sibling, asked.length, underTrouble(calm.sibling), underTrouble(undefined)]).toEqual([sample.calm.file, sibling, NONE, false, false]);
    // Another screen than those of `ROOMED`: the same, whatever its files are named.
    for (const trouble of BANNERS) {
      const elsewhere = roomUnderBanner(HUD, sample.calm.file, sample.calm.moment, trouble, sibling);
      expect([elsewhere.file, asked.length]).toEqual([sample.calm.file, NONE]);
      // Its siblings answer as the page's and are this file's own: a binder knows by them that a trouble stands (row O3360).
      expect([underTrouble(elsewhere.sibling), underTrouble(sibling), elsewhere.sibling(OTHER)]).toEqual([true, false, calmForm]);
      asked.length = NONE;
    }
    // No file with the room (not carried, or not come yet): the calm file.
    expect(roomUnderBanner(sample.screen, sample.calm.file, sample.calm.moment, sample.trouble, none).file).toBe(sample.calm.file);
    // The file with the room, and the sibling of the same room; a sibling with no such file is the calm one.
    const roomed = roomUnderBanner(sample.screen, sample.calm.file, sample.calm.moment, sample.trouble, sibling);
    expect(roomed.file).toBe(sample.file);
    expect(underTrouble(roomed.sibling)).toBe(true);
    expect(roomed.sibling(OTHER)).toBe(other.file);
    const lone = roomUnderBanner(sample.screen, sample.calm.file, sample.calm.moment, sample.trouble, (m) => (m === other.moment ? null : sibling(m)));
    expect(lone.sibling(OTHER)).toBe(calmForm);
    // A screen whose moment is its own name (the flow's `at`): the name is the moment.
    expect(roomUnderBanner(sample.screen, sample.calm.file, null, sample.trouble, (m) => (m === roomedMoment(sample.screen, sample.trouble) ? sample.file : null)).file).toBe(sample.file);
  });

  it('6. nothing hops when a prompt opens, in the files: a prompt under the banner holds every piece of the Pause of that room where the Pause holds it, and the banner in the same box with the same words', () => {
    // Row O3076: under a prompt the one bare word of the Pause's key legend that says RESUME says the prompts' Cancel, in the
    // same box (pipeline/compose/legend.py; tests/ui/binders/g2-legend-under-prompt.test.ts holds the word): a piece is told
    // by its text key where it has one, that word by the Cancel's.
    const wordOf = (el: LayoutElement): string => (el.part === undefined && el.text_key === LEGEND_RESUME ? LEGEND_CANCEL : el.text_key ?? el.name);
    const told = (list: LayoutElement[]): string[] => placed(list).map(({ el, box }) => `${wordOf(el)} ${el.part ?? ''} ${box.join(' ')}`);
    const prompts = UNDER.filter((c) => c.screen !== PAUSE && ofThePause(c.screen));
    expect(new Set(prompts.map((c) => c.screen)).size).toBe(PROMPTS.length);
    const faults: string[] = [];
    for (const c of prompts) {
      const mine = new Set(told(c.file.elements));
      const [ban] = banners(c.file.elements);
      const pauses = UNDER.filter((k) => k.screen === PAUSE && k.trouble === c.trouble && k.family === c.family && k.size === c.size);
      // The Pause under the prompt is one moment of the Pause: the one whose every piece (the banner apart) the prompt's file holds.
      const lacking = pauses.map((k) => told(k.file.elements.filter((el) => el.part !== BANNER_PART)).filter((piece) => !mine.has(piece)));
      if (!lacking.some((gone) => gone.length === NONE)) faults.push(`${at(c)}: no moment of the Pause of that room stands whole under it; the nearest lacks ${lacking.map((gone) => gone.length).sort((p, q) => p - q)[NONE]} pieces`);
      for (const k of pauses) {
        const [theirs] = banners(k.file.elements);
        if (JSON.stringify(theirs!.box) !== JSON.stringify(ban!.box) || JSON.stringify(keysOf([theirs!])) !== JSON.stringify(keysOf([ban!]))) faults.push(`${at(c)}: the banner stands at ${ban!.box}, on ${k.moment} at ${theirs!.box}`);
      }
    }
    expect(faults).toEqual([]);
  });
});

/** The windows of the showcase: the rows that hold a size (the file also holds a note). */
const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
type Rect = Item['rect'];
/** The kit's parts of a panel begin so (READ in the carried forms: `panel.frame`, `panel.crest`, `panel.rule`). */
const PANEL = 'panel.';
const partOf = (item: Item): string | undefined => (item.kind === 'text' ? undefined : item.piece?.part);
const same = (a: Rect, b: Rect): boolean => Math.abs(a.x - b.x) < ONE_PX && Math.abs(a.y - b.y) < ONE_PX && Math.abs(a.width - b.width) < ONE_PX && Math.abs(a.height - b.height) < ONE_PX;
/** The banner's plate and the pieces of a panel's frame, as the page composes the screen showing. */
function stands(core: Core): { banner: Rect[]; panel: { part: string; rect: Rect }[] } {
  const items = composed(core).items;
  return {
    banner: items.filter((item) => partOf(item) === BANNER_PART).map((item) => item.rect),
    panel: items.flatMap((item) => { const part = partOf(item); return part !== undefined && part.startsWith(PANEL) ? [{ part, rect: item.rect }] : []; }),
  };
}

describe('7. nothing hops on the page when a prompt opens over the Pause under the storage\'s banner', () => {
  for (const window of WINDOWS) {
    it(`${window}: from the Pause through Leave, End the run and Restart the banner's plate and every piece of the Pause's panel stand where they stood`, async () => {
      // A page that saves, with the door made to refuse (tests/app/banner-laid.test.ts, the same making), ridden to its Pause.
      const door = faultyDoor(lastingStore().door());
      const page = await openPage(door, browser().tab());
      door.failWrites = true;
      expect((await page.saves.changeAccount((draft) => { draft.gold += ONE; })).saved).toBe(false);
      const core = createCore({ window: windowOf(window), seed: SEED, saves: page.saves, modules: quietField });
      expect(core.act(RIDE)).not.toBe('none');
      for (let steps = NONE; core.screen().id !== HUD && steps < core.data.stepHz * core.data.stepHz; steps += ONE) core.step();
      expect(core.screen().id).toBe(HUD);
      expect(core.act(PAUSE)).toBe('input');
      core.step();
      expect([core.screen().id, core.banner()]).toEqual([PAUSE, BANNERS[NONE]]);
      const before = stands(core);
      expect(before.banner.length).toBe(ONE);
      expect(before.panel.length).toBeGreaterThan(NONE);
      const [leave, end, restart] = PROMPTS;
      const faults: string[] = [];
      const read = (screen: string): void => {
        expect(core.screen().id).toBe(screen);
        const now = stands(core);
        if (now.banner.length !== ONE || !same(now.banner[NONE]!, before.banner[NONE]!)) faults.push(`${screen}: the banner's plate at ${JSON.stringify(now.banner)}, on the Pause at ${JSON.stringify(before.banner)}`);
        const hopped = before.panel.filter((was) => !now.panel.some((is) => is.part === was.part && same(is.rect, was.rect)));
        if (hopped.length > NONE) faults.push(`${screen}: ${hopped.length} of the ${before.panel.length} pieces of the Pause's panel moved, the first ${hopped[NONE]!.part} from ${JSON.stringify(hopped[NONE]!.rect)}`);
        if (screen !== PAUSE && now.panel.length <= before.panel.length) faults.push(`${screen}: no panel of its own over the Pause's`);
      };
      const press = (control: string): void => { expect(core.act(control), control).not.toBe('none'); core.step(); };
      press(LEAVE!); read(leave!);
      press(END!); read(end!);
      press(CANCEL!); if (core.screen().id !== PAUSE) press(CANCEL!);
      read(PAUSE);
      press(RESTART!); read(restart!);
      press(CANCEL!); read(PAUSE);
      expect(faults).toEqual([]);
    }, RIDES_LOOP_MS);
  }
});

const footOf = (r: Rect): number => r.y + r.height;

// As in kept-prompt-drawn: credit a chest once through the field so kept is not collected.
function withGold(): ReturnType<typeof quietField> {
  const quiet = quietField();
  const [, gold] = settingNumbers('chest_gold');
  return { ...quiet, field: { ...quiet.field, collect(state, ctx) {
    if (state.gold.collected === NONE) ctx.modules.field.addGold(state, ctx, gold!, 'coin');
    quiet.field.collect(state, ctx);
  } } };
}

// A page that loses the claim opens NO prompt. Open the prompt first, then let the second page take over.
// The long figures replace only the retained-gold fact, not the wallet or the ride's income.
describe('the bound Leave crest stays below a save warning', () => {
  for (const opened of ['leave_prompt', 'end_run_confirm']) it(`${opened}: Take over removes the retained-gold promise and confirming pays neither tab`, async () => {
    await widths();
    const store = lastingStore();
    const door = haltingDoor(store.door());
    const web = browser();
    const old = await openPage(door, web.tab());
    const core = createCore({ window: windowOf('phoneSideways'), seed: SEED, saves: old.saves, modules: withGold });
    const press = (id: string) => { expect(core.act(id), id).not.toBe('none'); core.step(); };
    expect(core.act(RIDE)).not.toBe('none');
    for (let steps = NONE; core.screen().id !== HUD && steps < core.data.stepHz * core.data.stepHz; steps += ONE) core.step();
    expect(core.screen().id).toBe(HUD);
    press(PAUSE);
    const collected = core.state()!.gold.collected;
    const kept = Math.floor(collected * settingNumber('gold_kept_on_death'));
    expect(kept).toBeGreaterThan(NONE);
    expect(kept).toBeLessThan(collected);
    expect(core.ui().endKeeps).toBe(kept);
    const promise = words('run.pause.leave_end_desc', { amount: coins(kept) });
    const count = (view: Composed) => view.items.filter((item) => item.kind === 'text' && item.text === promise).length;
    press(LEAVE!);
    expect(count(composed(core))).toBe(ONE);
    if (opened === 'end_run_confirm') press(END!);
    expect([core.screen().id, core.banner(), count(composed(core))]).toEqual([opened, null, ONE]);

    const next = await openPage(store.door(), web.tab());
    expect(next.saves.status()).toBe('elsewhere');
    const taken = await within(next.saves.takeOver());
    expect(taken).toMatchObject({ status: 'saved', local: 'loaded', run: { kind: 'ready' } });
    core.step();
    expect(old.saves.status()).toBe('elsewhere');
    const wallet = () => [old, next].map(({ saves }) => ({ gold: saves.account().gold, receipts: Object.keys(saves.account().receipts) }));
    const before = wallet();
    expect(before).toEqual([{ gold: NONE, receipts: [] }, { gold: NONE, receipts: [] }]);
    const disk = [...store.kept], changes = door.changes();
    const see = (screen: string) => {
      const view = composed(core);
      expect([core.screen().id, core.banner()]).toEqual([screen, 'other_tab']);
      expect(view.items.some((item) => item.kind === 'text' && item.text === words(SAYS.other_tab!))).toBe(true);
      for (const id of [END, CANCEL]) expect(view.controls.find((c) => c.id === id)).toMatchObject({ enabled: true, unseen: false });
      return count(view);
    };
    const shown = [see(opened)];
    if (opened === 'leave_prompt') { press(END!); shown.push(see('end_run_confirm')); }
    press(END!);
    await turn();
    expect(core.screen().id).toBe('main_menu');
    expect(wallet()).toEqual(before);
    expect(door.changes()).toBe(changes);
    expect([...store.kept]).toEqual(disk);
    expect(next.saves.run()).toEqual(taken.run);
    expect(next.saves.canResume()).toBe(true);
    console.info(opened, 'collected / retained / wallets after Confirm', collected, kept, wallet());
    expect(shown, 'other_tab retained gold: ' + opened).toEqual(shown.map(() => NONE));
  }, RIDES_LOOP_MS);

  it('Take over while Leave is open: the old tab cannot save, promises no resumption and cancels back to Pause', async () => {
    await widths();
    const store = lastingStore();
    const door = haltingDoor(store.door());
    const web = browser();
    const old = await openPage(door, web.tab());
    const core = createCore({ window: windowOf('phoneSideways'), seed: SEED, saves: old.saves, modules: quietField });
    expect(core.act(RIDE)).not.toBe('none');
    for (let steps = NONE; core.screen().id !== HUD && steps < core.data.stepHz * core.data.stepHz; steps += ONE) core.step();
    expect(core.screen().id).toBe(HUD);
    core.act(PAUSE); core.step();
    expect(core.screen().id).toBe(PAUSE);
    core.act(LEAVE!); core.step();
    const save = 'run.pause.leave_save_btn';
    const count = (view: Composed, key: string) => view.items.filter((item) => item.kind === 'text' && item.text === words(key)).length;
    const calm = composed(core);
    expect([core.screen().id, core.banner()]).toEqual(['leave_prompt', null]);
    expect(calm.controls.find((c) => c.id === save)?.enabled).toBe(true);
    expect(count(calm, 'run.pause.leave_save_desc')).toBe(ONE);

    const next = await openPage(store.door(), web.tab());
    expect(next.saves.status()).toBe('elsewhere');
    const taken = await within(next.saves.takeOver());
    expect(taken).toMatchObject({ status: 'saved', local: 'loaded', run: { kind: 'ready' } });
    expect(old.saves.status()).toBe('elsewhere');
    core.step();
    const kept = [...store.kept];
    const changes = door.changes();
    const tick = core.state()!.clock.tick;
    const blocked = composed(core);
    expect([core.screen().id, core.banner()]).toEqual(['leave_prompt', 'other_tab']);
    expect(count(blocked, SAYS.other_tab!)).toBe(ONE);
    expect(blocked.controls.find((c) => c.id === save)).toMatchObject({ enabled: false, unseen: false });
    expect(blocked.controls.find((c) => c.id === CANCEL)?.enabled).toBe(true);
    expect(core.act(save)).toBe('none');
    core.step();
    expect([core.screen().id, core.banner()]).toEqual(['leave_prompt', 'other_tab']);
    const ignored = composed(core);
    expect(core.act(CANCEL!)).not.toBe('none');
    core.step();
    await turn();
    expect([core.screen().id, core.banner()]).toEqual([PAUSE, 'other_tab']);
    expect(core.state()!.clock.tick).toBe(tick);
    expect(door.changes()).toBe(changes);
    expect([...store.kept]).toEqual(kept);
    expect(next.saves.run()).toEqual(taken.run);
    expect([blocked, ignored].map((view) => count(view, 'run.pause.leave_save_desc')), 'old tab resumption').toEqual([NONE, NONE]);
  }, RIDES_LOOP_MS);

  it('the seal also clears the actual dimmed Pause head, including its rule where present', async () => {
    await widths();
    const core = makeCore();
    core.act(RIDE); core.step(); core.act(PAUSE); core.step();
    expect(core.screen().id).toBe(PAUSE);
    const faults: string[] = [];
    const files = ALL.filter((c) => ofThePause(c.screen) && c.screen !== PAUSE);
    expect(files.length).toBe(PROMPTS.length * WINDOWS.length * textScales().length * (ONE + BANNERS.length));
    for (const c of files) for (const endKeeps of [ONE, 999999, 1000000, settingNumber('wallet_gold_max')]) {
      const elements = structuredClone(c.file.elements);
      const ui = { ...core.ui(), endKeeps };
      bindPause(elements, { screen: c.screen, state: core.state(), ui, file: { ...c.file, elements } });
      const dim = elements.reduce((last, el, i) => el.dim !== undefined && el.dim !== false ? i : last, -ONE);
      const head = placed(elements.slice(NONE, dim)).filter(({ el }) => el.style === 'title' || / head (word|rule)$/.test(el.name));
      const seals = placed(elements.slice(dim + ONE)).filter(({ el }) => el.part === 'seal');
      expect(seals, at(c)).toHaveLength(ONE);
      for (const { el, box } of head) if (meets(seals[NONE]!.box, box)) faults.push(`${at(c)} ${endKeeps}: ${el.name} ${box} vs ${seals[NONE]!.box}`);
    }
    expect(faults).toEqual([]);
  });

  for (const window of WINDOWS) it(window, async () => {
    await widths();
    const faults: string[] = [];
    const spacing: string[] = [];
    const centres = new Map<number, number[]>();
    const pairs: (Item & { kind: 'text' })[] = [];
    const max = settingNumber('wallet_gold_max');
    const [leave, end, restart] = PROMPTS;
    for (const prompt of PROMPTS) for (const trouble of [null, ...BANNERS]) {
      const store = lastingStore();
      const web = browser();
      const door = faultyDoor(store.door());
      const page = await openPage(door, web.tab());
      if (trouble === 'storage') {
        door.failWrites = true;
        expect((await page.saves.changeAccount((draft) => { draft.gold += ONE; })).saved).toBe(false);
      }
      const core = createCore({ window: windowOf(window), seed: SEED, saves: page.saves, modules: withGold });
      expect(core.act(RIDE)).not.toBe('none');
      for (let steps = NONE; core.screen().id !== HUD && steps < core.data.stepHz * core.data.stepHz; steps += ONE) core.step();
      expect(core.screen().id).toBe(HUD);
      core.act(PAUSE);
      core.step();
      expect(core.screen().id).toBe(PAUSE);
      core.act(prompt === restart ? RESTART! : LEAVE!);
      core.step();
      if (prompt === end) { core.act(END!); core.step(); }
      expect(core.screen().id).toBe(prompt);
      if (trouble === 'other_tab') {
        const next = await openPage(store.door(), web.tab());
        expect((await within(next.saves.takeOver())).status).toBe('saved');
        core.step();
      }
      expect([core.screen().id, core.banner()]).toEqual([prompt, trouble]);
      const kept = Math.floor(core.state()!.gold.collected * settingNumber('gold_kept_on_death'));
      expect(kept).toBeGreaterThan(NONE);
      expect(kept).toBeLessThan(core.state()!.gold.collected);
      expect(core.ui().endKeeps).toBe(kept);
      for (const scale of textScales()) {
        core.setTextSize(pctOf(scale));
        expect(core.store.textSizePct()).toBe(pctOf(scale));
        const normal = composed(core);
        const key = prompt === restart ? 'run.pause.restart_desc' : 'run.pause.leave_end_desc';
        const sentence = (page: Composed, gold: number) => {
          const text = words(key, { amount: coins(gold) });
          expect(text).toContain(coins(gold) + '\u00a0');
            const visible = page.items.filter((item) => item.kind === 'text' && item.text === text);
            const lost = trouble === 'other_tab' && (prompt === leave || prompt === end);
            expect(visible, 'other_tab retained gold: ' + prompt).toHaveLength(lost ? NONE : ONE);
            if (!lost) {
              const item = visible[NONE]!;
              if (item.kind !== 'text') throw new Error(key);
              return item;
            }
            // Check the reserved geometry, not a second visible promise. Bind the actual
            // warning file, then expose only its hidden End line on a separate measurement copy.
            const { file } = UNDER.find((c) => c.screen === prompt && c.trouble === trouble
              && c.file.shape === core.layout().family && c.file.text_scale === scale)!;
            const elements = structuredClone(file.elements);
            const { sibling } = roomUnderBanner(prompt, file, null, trouble, () => null);
            const ui = { ...core.ui(), endKeeps: gold };
            bindPause(elements, { screen: prompt, state: core.state(), ui, file: { ...file, elements }, sibling });
            const line = elements.find((el) => el.text_key === key)!;
            expect(line.hidden).toBe(true);
            const raw = compose({ ...file, elements: elements.map((el) => el === line ? { ...el, hidden: false } : el) },
              core.layout(), { overScene: true, words, nameOf, deviceScale: core.window().deviceScale, shut: core.shut });
            const matches = raw.items.filter((item) => item.kind === 'text' && item.text === text);
          expect(matches).toHaveLength(ONE);
          const item = matches[NONE]!;
          if (item.kind !== 'text') throw new Error(key);
          return item;
        };
        const ordinary = sentence(normal, kept);
        for (const gold of [kept, ONE, 999999, 1000000, 1000001, max - ONE, max]) {
          const view = composed(gold === kept ? core : { ...core, ui: () => ({ ...core.ui(), endKeeps: gold }) });
          const said = sentence(view, gold);
          expect(said.sizePx).toBe(ordinary.sizePx);
          expect(said.fit ?? ONE).toBe(ONE);
          expect(said.clip).toEqual(ordinary.clip);
          const plates = view.items.filter((item) => partOf(item) === BANNER_PART);
          expect(plates).toHaveLength(trouble === null ? NONE : ONE);
          expect(plates).toEqual(normal.items.filter((item) => partOf(item) === BANNER_PART));
          const seal = view.items.filter((item) => partOf(item) === 'seal').at(-ONE)!.rect;
          const panel = view.items.filter((item) => partOf(item) === 'panel.frame').at(-ONE)!.rect;
          const safe = core.layout().block;
          if (seal.y < safe.y - HAIR || footOf(panel) > footOf(safe) + HAIR || panel.x < safe.x - HAIR || panel.x + panel.width > safe.x + safe.width + HAIR) {
            faults.push([prompt, trouble, scale, gold, 'outside block'].join(' '));
          }
          if (plates.length && Math.min(seal.y, panel.y, said.rect.y) < footOf(plates[NONE]!.rect) - HAIR) {
            faults.push([prompt, trouble, scale, gold, seal.y, footOf(plates[NONE]!.rect)].join(' '));
          }
          const widened = panel.width > normal.items.filter((item) => partOf(item) === 'panel.frame').at(-ONE)!.rect.width;
          let rise = NONE, growth = NONE;
          if (prompt === leave) {
            const assurance = (page: Composed) => page.items.filter((item): item is Item & { kind: 'text' } =>
              item.kind === 'text' && item.text === words('run.pause.leave_save_desc'));
            const saved = assurance(view);
            expect(saved, 'Leave resumption: ' + trouble).toHaveLength(trouble === null ? ONE : NONE);
            const centre = (r: Rect) => r.x + r.width / 2;
            const sideways = core.layout().family === 'sideways_phone';
            if (sideways) {
              // Use the original boxes, not the bound width, to distinguish a free third line from a blocked one.
              const { file } = ALL.find((c) => c.screen === prompt && c.file.shape === 'sideways_phone'
                && c.file.text_scale === scale && (under(c.moment)?.trouble ?? null) === trouble)!;
              const dim = file.elements.reduce((last, el, i) => el.dim !== undefined && el.dim !== false ? i : last, -ONE);
              const before = placed(file.elements.slice(NONE, dim));
              const after = placed(file.elements.slice(dim + ONE));
              const raw = after.find(({ el }) => el.text_key === key)!;
              // Even where no Save caption is painted, its reserved box and lines must still
              // clear End. Read the bound elements directly: placed() omits hidden pieces.
              if (trouble !== null) {
                const elements = structuredClone(file.elements);
                const { sibling } = roomUnderBanner(prompt, file, null, trouble, () => null);
                const ui = { ...core.ui(), endKeeps: gold };
                bindPause(elements, { screen: prompt, state: core.state(), ui, file: { ...file, elements }, sibling });
                const save = elements.find((el) => el.text_key === 'run.pause.leave_save_desc')!;
                const endWord = elements.find((el) => el.text_key === key)!;
                expect(save.hidden).toBe(true);
                const middle = (el: LayoutElement) => el.box![X]! + el.box![W]! / 2;
                const measure = (el: LayoutElement, line: string) => lineMeasure(el.style)!(line, sizeAt(el, file));
                const minimum = 2 * Math.max(measure(save, ' '), measure(endWord, ' '));
                const boxGap = endWord.box![X]! - save.box![X]! - save.box![W]!;
                const reserve = linesTold(save, file, saidBy(save))!;
                const rows = linesTold(endWord, file, saidBy(endWord))!;
                expect(reserve).toHaveLength(2);
                const gaps = reserve.map((line, i) => middle(endWord) - middle(save)
                  - (measure(save, line) + measure(endWord, rows[i]!)) / 2);
                expect(Math.min(boxGap, ...gaps) + HAIR, 'reserved Leave spacing').toBeGreaterThanOrEqual(minimum);
              }
              const frame = after.find(({ el }) => el.part === 'panel.frame')!.box;
              const crest = after.find(({ el }) => el.part === 'seal')!.box;
              const design = designBox(file.shape);
              const heads = before.filter(({ el }) => el.style === 'title' || / head (word|rule)$/.test(el.name));
              const stop = Math.max(design.y, ...heads.map(({ box }) => foot(box)), ...banners(file.elements).map((e) => foot(e.box!)));
              const extra = Math.max(NONE, needOf(raw.el, file, said.text)!.height - raw.box[H]!);
              const underFoot = footOf(design) - foot(frame);
              const up = Math.max(Math.round(extra) / 2, extra - underFoot);
              if (extra > NONE && crest[Y]! - up >= stop - HAIR) {
                const unit = ordinary.rect.width / raw.box[W]!;
                growth = extra * unit;
                rise = up * unit;
                const old = normal.items.filter((item) => partOf(item) === 'panel.frame').at(-ONE)!.rect;
                expect(panel).toEqual({ ...old, y: old.y - rise, height: old.height + growth });
                expect(footOf(panel)).toBeCloseTo(footOf(safe), 6);
                expect(said.rect).toEqual({ ...ordinary.rect, y: ordinary.rect.y - rise, height: ordinary.rect.height + growth });
              }
              const actions = ['run.pause.leave_save_btn', END!, CANCEL!].map((id) => view.controls.find((c) => c.id === id)!);
              const [left, right, cancel] = actions;
              expect(left!.enabled).toBe((core.ui() as { leaveSaves?: boolean }).leaveSaves === true);
              expect([right!.enabled, cancel!.enabled]).toEqual([true, true]);
              expect(centre(cancel!.drawn)).toBeCloseTo(centre(panel), 6);
              for (const action of actions) {
                expect(action.unseen).toBe(false);
                expect(action.hit).toEqual(action.drawn);
                expect(view.items.some((item) => partOf(item)?.startsWith('button.') && same(item.rect, action.drawn))).toBe(true);
                expect(view.items.some((item) => item.kind === 'text' && item.text === words(action.id) && same(item.rect, action.drawn))).toBe(true);
              }
              const xy = [centre(left!.drawn), centre(right!.drawn)];
              if (!centres.has(scale)) centres.set(scale, xy);
              if (xy.some((x, i) => Math.abs(x - centres.get(scale)![i]!) > HAIR)) spacing.push([trouble, scale, gold, 'centres moved', ...xy].join(' '));
              expect(left!.drawn.x - panel.x).toBeCloseTo(panel.x + panel.width - right!.drawn.x - right!.drawn.width, 6);
              expect(left!.hit.x + left!.hit.width).toBeLessThan(right!.hit.x);
            }
            const caption = (item: Item & { kind: 'text' }, id: string) => {
              const button = view.controls.find((control) => control.id === id)!;
              const shift = centre(item.rect) - centre(button.drawn);
              if (Math.abs(shift) > HAIR) faults.push([prompt, trouble, scale, gold, id, 'description centre offset', shift].join(' '));
              expect(item.align).toBe('center');
              expect(item.fit ?? ONE).toBe(ONE);
              expect(item.rect.x).toBeGreaterThanOrEqual(panel.x - HAIR);
              expect(item.rect.x + item.rect.width).toBeLessThanOrEqual(panel.x + panel.width + HAIR);
              expect(item.rect.y).toBeGreaterThanOrEqual(panel.y - HAIR);
              expect(footOf(item.rect)).toBeLessThanOrEqual(footOf(panel) + HAIR);
              if (sideways) {
                if (widened) pairs.push(item);
                const lines = item.told!;
                expect(lines).toHaveLength(item === said && growth > NONE ? 3 : 2);
                expect(lines.join(' ').replace(/\s/g, ' ')).toBe(item.text.replace(/\s/g, ' '));
                expect(lines.length).toBeLessThanOrEqual(item.lines);
                expect(lines.length * item.sizePx * item.lineHeight).toBeLessThanOrEqual(item.rect.height + HAIR);
                const measure = lineMeasure('small_bold', item.weight)!;
                for (const line of lines) expect(measure(line, item.sizePx)).toBeLessThanOrEqual(item.rect.width + HAIR);
              }
            };
            caption(said, END!);
            for (const save of saved) {
              caption(save, 'run.pause.leave_save_btn');
              const original = assurance(normal)[NONE]!;
              if (growth > NONE) expect(save.rect).toEqual({ ...original.rect, y: original.rect.y - rise });
              expect([save.sizePx, save.weight, save.clip]).toEqual([original.sizePx, original.weight, original.clip]);
              if (Math.abs(save.rect.y - said.rect.y) < HAIR) {
                expect(save.rect.x + save.rect.width + ONE_PX).toBeLessThan(said.rect.x);
                if (!sideways) continue;
                const measure = (item: Item & { kind: 'text' }, line: string) =>
                  lineMeasure('small_bold', item.weight, item.tracking)!(line, item.sizePx);
                const minimum = 2 * Math.max(measure(save, ' '), measure(said, ' '));
                const boxGap = said.rect.x - save.rect.x - save.rect.width;
                const gaps = save.told!.map((line, i) => centre(said.rect) - centre(save.rect)
                  - (measure(save, line) + measure(said, said.told![i]!)) / 2);
                if (Math.min(boxGap, ...gaps) + HAIR < minimum) spacing.push([trouble, scale, gold, 'box / rows / two spaces', boxGap, ...gaps, minimum].join(' '));
                if (gold === max) console.info(window, trouble, scale, 'Leave box / rows / two spaces', boxGap, gaps, minimum);
              }
            }
          }
          if (widened || (prompt === leave && core.layout().family === 'sideways_phone')) {
            const targets = (page: Composed) => page.controls.map(({ id, hit, drawn, enabled }) => ({ id, hit, drawn, enabled }));
            const expected = targets(normal).map((action) => {
              if (growth === NONE || !['run.pause.leave_save_btn', END!, CANCEL!].includes(action.id)) return action;
              const dy = (action.id === CANCEL ? growth : NONE) - rise;
              const moved = (r: Rect) => ({ ...r, y: r.y + dy });
              return { ...action, hit: moved(action.hit), drawn: moved(action.drawn) };
            });
            expect(targets(view)).toEqual(expected);
            const focus = (page: Composed) => page.controls.map(({ id, aside, picked, unseen, over }) => ({ id, aside, picked, unseen, labels: over.filter((item) => item.kind === 'text') }));
            expect(focus(view)).toEqual(focus(normal));
            const original = normal.items.filter((item) => partOf(item) === 'seal').at(-ONE)!.rect;
            expect(seal).toEqual({ ...original, y: original.y - rise });
            if (gold === max) console.info(prompt, window, trouble, scale, 'max: crest / frame / warning foot', seal.y, panel, plates.length ? footOf(plates[NONE]!.rect) : null);
          }
        }
      }
      if (trouble === 'other_tab' && (prompt === leave || prompt === end)) {
        const before = [...store.kept];
        expect(core.act(CANCEL!)).not.toBe('none');
        core.step();
        await turn();
        expect([core.screen().id, core.banner()]).toEqual([PAUSE, trouble]);
        expect([...store.kept]).toEqual(before);
      }
    }
    expect(faults).toEqual([]);
    expect(spacing, 'Leave spacing: two spaces and stable action centres').toEqual([]);
    for (const item of pairs) {
      const tokens = item.text.split(/\s+/);
      const cut = item.text === words('run.pause.leave_save_desc') ? tokens.findIndex((s) => s.endsWith('.')) + ONE : 5;
      expect(item.told!.map((line) => line.replace(/\s/g, ' '))).toEqual([tokens.slice(0, cut).join(' '), tokens.slice(cut).join(' ')]);
    }
  }, RIDES_LOOP_MS);
});
const lapping = (a: Rect, b: Rect): boolean => a.x < b.x + b.width - ONE_PX && a.x + a.width > b.x + ONE_PX && a.y < footOf(b) - ONE_PX && footOf(a) > b.y + ONE_PX;
/** The ink of a word, up and down: the band of its capitals where it is set by them on one line, else its box (tests/app/banner-over-head.test.ts, the same measure). */
function inkOf(item: Item & { kind: 'text' }): Rect {
  const caps = item.caps === true && item.lines === ONE ? capsOf(item.sizePx, item.weight) : null;
  if (caps === null) return item.rect;
  return { ...item.rect, y: item.rect.y + (item.rect.height - caps) / (ONE + ONE) - (item.lift ?? NONE), height: caps };
}
/** The Defeat of the first ride on a page that saves, its storage refusing or not (tests/app/banner-over-head.test.ts `fresh`, the same making). */
async function defeated(window: string, refuses: boolean): Promise<Core> {
  const door = faultyDoor(lastingStore().door());
  const page = await openPage(door, browser().tab());
  if (refuses) {
    door.failWrites = true;
    expect((await page.saves.changeAccount((draft) => { draft.gold += ONE; })).saved).toBe(false);
  }
  const core = createCore({ window: windowOf(window), seed: SEED, saves: page.saves, modules: quietField });
  expect(core.act(RIDE)).not.toBe('none');
  core.step();
  toDefeat(core);
  for (let wait = NONE; core.screen().id !== DEFEAT && wait < core.data.stepHz * core.data.stepHz; wait += ONE) core.step();
  expect(core.screen().id).toBe(DEFEAT);
  return core;
}
/** The lists of the screen showing that scroll, by the composer's own account. */
const lists = (core: Core): Composed['scrolls'] => composed(core).scrolls.filter((s) => s.over > NONE && s.rect.height > NONE);
/** The words of the screen that are not the banner's: those painted before its plate, all of them where none stands. */
function wordsOf(items: Item[]): string[] {
  const plate = items.findIndex((item) => partOf(item) === BANNER_PART);
  return items.slice(NONE, plate < NONE ? items.length : plate).flatMap((item) => (item.kind === 'text' && item.text.trim() !== '' ? [item.text] : []));
}
/**
 * What the screen says to a player who scrolls: the first view's words, each as often; with `scrolled` every list
 * that scrolls is run in steps of its window to its end, one list at a time, and each word is told once (a word
 * under the fold of a list is on the screen for the player who scrolls it; `composed` holds what the window shows).
 */
function said(core: Core, scrolled: boolean): string[] {
  const first = wordsOf(composed(core).items);
  if (!scrolled) return first.sort();
  const seen = new Set(first);
  for (const list of lists(core)) {
    for (let to = list.rect.height; ; to += list.rect.height) {
      const moved = Math.min(to, list.over);
      for (const word of wordsOf(composed(core, { [list.name]: moved }).items)) seen.add(word);
      if (moved >= list.over) break;
    }
  }
  return [...seen].sort();
}

describe('8. the Defeat on a page whose storage refuses: the banner stands outside the panel (rule BN), as on the Pause and the Victory', () => {
  for (const window of WINDOWS) {
    it(`${window}: the banner stands, painted last, over no piece of the kit, no crest and no word; with no trouble no banner stands and the Defeat says the same words`, async () => {
      const [under, plain] = [await defeated(window, true), await defeated(window, false)];
      const [troubled, calm] = [composed(under).items, composed(plain).items];
      expect(calm.some((item) => partOf(item) === BANNER_PART)).toBe(false);
      const plate = troubled.findIndex((item) => partOf(item) === BANNER_PART);
      expect(plate).toBeGreaterThanOrEqual(NONE);
      const banner = troubled[plate]!.rect;
      const inside = (r: Rect): boolean => r.x >= banner.x - ONE_PX && r.y >= banner.y - ONE_PX && r.x + r.width <= banner.x + banner.width + ONE_PX && footOf(r) <= footOf(banner) + ONE_PX;
      expect(troubled.slice(plate + ONE).filter((item) => !inside(item.rect)).length, 'pieces painted over the banner that are not its own').toBe(NONE);
      const before = troubled.slice(NONE, plate);
      expect(before.filter((item) => partOf(item) !== undefined && lapping(item.rect, banner)).map((item) => partOf(item)), 'the kit\'s parts the banner lies on').toEqual([]);
      const texts = before.filter((item): item is Item & { kind: 'text' } => item.kind === 'text' && item.text.trim() !== '');
      expect(texts.filter((w) => lapping(inkOf(w), banner)).map((w) => w.text), 'words whose ink the banner lies on').toEqual([]);
      // The same words as on the calm page: nothing of the panel is lost under the banner. Where no list of
      // either page scrolls, each as often; where one does, both pages are read as a player who scrolls reads them.
      const scrolled = lists(under).length + lists(plain).length > NONE;
      expect(said(under, scrolled)).toEqual(said(plain, scrolled));
    }, RIDES_LOOP_MS);
  }
});
