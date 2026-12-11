// THE ROOM UNDER THE SAVE'S BANNER ON THE PAUSE AND ON THE PROMPTS OVER IT (the keeper's rows O3033 and O2870 (b), and the Pause's half of
// O3019; the lead's sb43: the banner's law "ruled to stay as built for the round, the room under it owed by the
// composer of those panels"; src/ui/binders/g2/banner-room.ts; pipeline/compose/banner_room.py).
//
// THE FAULT, as the floor reader's tests of the page held it red (tests/app/banner-over-head.test.ts,
// banner-over-frame.test.ts): the banner the law lays on a file that holds none lay over the crest of the Pause's
// panel in every window, over its frame, and over the head's word on the sideways phone.
// THE CURE is composed: every carried moment of the Pause stands a second and a third time, once under each
// banner, the panel laid in the room under it; the page lays the Pause under a trouble from that file. The
// three prompts that open over the Pause hold it whole under their dim layer: each stands again under each
// banner, over the Pause as it stands in that room and with the banner where the Pause holds it, so that
// nothing hops when a prompt opens or shuts.
// NOT HERE: the Victory and the Defeat (row O3042 and the Victory's half of O3019); `ROOMED` names what is.
//
// HELD HERE:
//   1  THE FILES: every calm carried moment of the screens of `ROOMED` has, for each banner, its file in every
//      family and at every Text size, and those screens hold no other file;
//   2  THE BANNER IS THE FILE'S OWN: one banner, with the trouble's sentence and its offers each once; the
//      banner's law leaves the file as it is and asks for no form; the storage banner takes its changed state;
//   3  NOTHING STANDS WHERE THE BANNER DOES, in the file as composed and after its binder's work on the Pause
//      of the first ride and on each prompt over it: nothing but a ground or a dim layer (the files' `bleed`), a thing that covers the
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
// ON THE PAGE the floor reader's tests hold it, on the real core with the storage refusing and with the profile
// taken by another page, in every window (tests/app/banner-over-head.test.ts, banner-over-frame.test.ts,
// old-tab-pause.test.ts).
// No word and no number of the game is typed here.
import '../fit/limit-loop';
import { describe, expect, it } from 'vitest';
import showcase from '../../../config/showcase.json';
import { createCore } from '../../../src/app/core';
import type { Core } from '../../../src/app/core';
import { BANNER_FORM, ROOMED, roomUnderBanner, roomedMoment } from '../../../src/ui/binders/g2/banner-room';
import { BANNERS } from '../../../src/ui/binders/g2/trouble';
import type { Banner } from '../../../src/ui/binders/g2/trouble';
import { bind as bindPause, screens as PAUSE_SCREENS } from '../../../src/ui/binders/pause';
import { CHANGED_SAYS, OFFERS, SAYS } from '../../../src/ui/binders/save_notices';
import type { LayoutElement, LayoutFile } from '../../../src/ui/layouts';
import { BANNER_PART, inChangedState, standBanner, underSaveBanner } from '../../../src/ui/save-banner';
import type { Item } from '../../../src/ui/compose';
import { composed, makeCore, quietField, SEED, WINDOW_NAMES, windowOf } from '../../app/helpers';
import { faultyDoor, lastingStore } from '../../app/save/kit';
import { browser, openPage } from '../../app/save/web';
import { RIDES_LOOP_MS } from '../fit/patience';
import { carried, FAMILIES, TEXT_SIZES } from './g2-kit';
import type { Carried } from './g2-kit';

const NONE = [].length;
const ONE = [NONE].length;
const [X, Y, W, H] = [NONE, ONE, ONE + ONE, ONE + ONE + ONE];
/** Less than this of a unit of the layout is the arithmetic's own. */
const HAIR = 1e-6;
const [PAUSE] = ROOMED;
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
const ALL = ROOMED.flatMap((screen) => carried(screen).map((c) => ({ screen, ...c })));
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

describe('the room under the save\'s banner on the Pause and the prompts over it (rows O3033 and O2870 (b), and the Pause\'s half of O3019)', () => {
  it('1. every calm moment has its file under each banner, in every family and at every Text size, and no other file stands', () => {
    expect(CALM.length).toBeGreaterThan(NONE);
    const owed = CALM.flatMap((c) => BANNERS.map((trouble) => at({ ...c, moment: roomedMoment(c.moment, trouble) })));
    expect(UNDER.map(at).sort()).toEqual(owed.sort());
    expect(ALL.length).toBe(CALM.length + UNDER.length);
    expect(new Set(CALM.map((c) => `${c.family}${c.size}`)).size).toBe(FAMILIES.length * TEXT_SIZES.length);
    for (const screen of ROOMED) expect(CALM.some((c) => c.screen === screen), screen).toBe(true);
    expect(Object.keys(BANNER_FORM).sort()).toEqual([...BANNERS].sort());
    expect([...ROOMED].sort()).toEqual([...PAUSE_SCREENS].sort());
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

  it('3b. nor after the binder\'s work on a ride: the Pause of the first ride, and each prompt over it', () => {
    const paused = makeCore();
    paused.act(RIDE); paused.step(); paused.act(PAUSE); paused.step();
    expect(paused.screen().id).toBe(PAUSE);
    const faults: string[] = [];
    for (const c of UNDER) {
      const elements = structuredClone(c.file.elements);
      const sibling = (m: string): LayoutFile | null => UNDER.find((k) => k.screen === c.screen && k.trouble === c.trouble && k.calm.moment === m && k.family === c.family && k.size === c.size)?.file ?? null;
      bindPause(elements, { screen: c.screen, state: structuredClone(paused.state()!), ui: paused.ui(), file: { ...c.file, elements }, sibling });
      if (banners(elements).length !== ONE) faults.push(`${at(c)}: the binder left ${banners(elements).length} banners`);
      else faults.push(...underBanner(elements).map((name) => `${at(c)}: ${name}`));
    }
    expect(faults).toEqual([]);
  });

  it('4. nothing of the panel is lost: every key of the calm file stands as often, save the kills under the banner on the upright phone; the banner\'s keys are added, and over the Pause a word of the Pause alone', () => {
    const faults: string[] = [];
    for (const c of UNDER) {
      const gone = c.family === UPRIGHT ? [KILLS] : [];
      const calm = keysOf(c.calm.file.elements).filter((k) => !gone.includes(k));
      const added = [SAYS[c.trouble]!, ...OFFERS[c.trouble]];
      // A prompt's calm file may leave out a word of the Pause's head that its seal would cut (row O2659); in the
      // room under the banner the Pause stands lower and may keep it: a word of the Pause of that room, no other.
      const ofPause = c.screen === PAUSE ? [] : UNDER.filter((k) => k.screen === PAUSE && k.trouble === c.trouble && k.family === c.family && k.size === c.size).flatMap((k) => keysOf(k.file.elements));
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
    expect([calm.file, calm.sibling, asked.length]).toEqual([sample.calm.file, sibling, NONE]);
    // Another screen than those of `ROOMED`: the same, whatever its files are named.
    for (const trouble of BANNERS) {
      const elsewhere = roomUnderBanner(HUD, sample.calm.file, sample.calm.moment, trouble, sibling);
      expect([elsewhere.file, elsewhere.sibling, asked.length]).toEqual([sample.calm.file, sibling, NONE]);
    }
    // No file with the room (not carried, or not come yet): the calm file.
    expect(roomUnderBanner(sample.screen, sample.calm.file, sample.calm.moment, sample.trouble, none).file).toBe(sample.calm.file);
    // The file with the room, and the sibling of the same room; a sibling with no such file is the calm one.
    const roomed = roomUnderBanner(sample.screen, sample.calm.file, sample.calm.moment, sample.trouble, sibling);
    expect(roomed.file).toBe(sample.file);
    expect(roomed.sibling(OTHER)).toBe(other.file);
    const lone = roomUnderBanner(sample.screen, sample.calm.file, sample.calm.moment, sample.trouble, (m) => (m === other.moment ? null : sibling(m)));
    expect(lone.sibling(OTHER)).toBe(calmForm);
    // A screen whose moment is its own name (the flow's `at`): the name is the moment.
    expect(roomUnderBanner(sample.screen, sample.calm.file, null, sample.trouble, (m) => (m === roomedMoment(sample.screen, sample.trouble) ? sample.file : null)).file).toBe(sample.file);
  });

  it('6. nothing hops when a prompt opens, in the files: a prompt under the banner holds every piece of the Pause of that room where the Pause holds it, and the banner in the same box with the same words', () => {
    const told = (list: LayoutElement[]): string[] => placed(list).map(({ el, box }) => `${el.name} ${el.part ?? ''} ${box.join(' ')}`);
    const prompts = UNDER.filter((c) => c.screen !== PAUSE);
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

