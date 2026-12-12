// ROW O3034, THE MEASURE ON THE OTHER SCREENS (the lead's sb48 of Dec 11, 2026, 2:53 AM MT: "your pick stands
// as a WORKING PICK; one measure of it on the other screens is owed before the sixth lands"; his sb49, 3:39 AM
// MT: "the one measure sb48 named on O3034 first if it is still owed").
//
// THE PICK (the scaffold builder, Dec 11, 2026, 1:50 AM MT; src/ui/compose.ts `shutPairs`): the pair of a key
// legend, the cap and its word, is not drawn while the control it names is refused by the app (`Core.shut`);
// the other pairs stand where the file laid them. tests/app/legend-pair-shut.test.ts holds it on the composer
// alone, tests/app/old-tab-pause.test.ts (d) (floor reader 8's) on the Pause of the old page.
// THE PLAN: game-plan/LEAD-RULINGS.md l.329, LR242 (5): "On the computer the key legend names the key with the
// word"; game-plan/GAME-PLAN-exact-rules.md l.129, H6: "starting, resuming, buying, importing, exporting new
// progress or deleting is disabled there".
//
// WHAT THE CARRIED FILES HOLD (READ, src/ui/layouts): a legend pair whose word names a control of its own file
// stands on the Pause, on the three prompts over it (Restart, Leave, End the run) and on the controller-lost
// panel over them (each lays the Pause under itself, its legend with it), and on Mount won, the ending, the
// first viewing of the Credits and the World Map.
//
// HELD HERE, on the real core and the screens composed as the page composes them (tests/app/helpers.ts
// `composed`), on two pages of one browser over one store: page A stands on the screen holding the claim, page
// B takes the profile over, A steps once. THE RULE, one for every screen: for each such pair of the screen's
// carried file, the page that reads only draws the pair if and only if the app does not refuse its control;
// a refused control takes no press, one that is not refused takes it.
//   (1)  the prompts over the Pause, in a window that has its keyboard: Restart, Leave, End the run, each
//        opened by its presses before the claim is lost. CONTROL: the page stays on the prompt, reads only, and
//        the app refuses RESUME there. The pair of RESUME is gone and the other pair stands as far across as
//        on the page that held the claim; RESUME takes no press and the ride's clock stands.
//        SINCE ROW O3076 (the second screens' helper's turn of this clause alone, Dec 11, 2026, with the scaffold
//        builder's yes of 5:31 PM MT): under a prompt the file's pair names the prompts' own Cancel, not RESUME
//        (src/ui/binders/g2/banner-room.ts `LEGEND_CANCEL`). The app does not refuse it on the page that reads
//        only, so by the rule the pair stands with the rest, and it takes its press: the prompt goes, the Pause
//        stands, the ride's clock stands. The Pause itself carries the pair of RESUME as before.
//   (2)  the controller-lost panel over the Pause and over each prompt, in every window (its files carry the
//        caps in every family): the same.
//   (3)  the road after the last lord's first Victory (tests/app/ending-road.test.ts, the same making): Mount
//        won, the ending, the first viewing of the Credits, the World Map, each lost while it stands and taken
//        back after. The rule above; which side of it a screen stands on is logged, not held.
// MEASURED on 6561822b (agent/signs-b-b319), Dec 11, 2026, wide screen: (1) and (2) the pair of RESUME is not
// drawn on the page that reads only, on each of the eight (Pause and the three prompts, with and without the
// lost controller), and the pair of CONFIRM stands; (3) the app refuses none of the four (Mount won's and the
// ending's CONTINUE, the Credits' WORLD MAP and the map's ENTER lead on from a page that reads only), so each
// legend stands whole: the pick takes nothing from them today.
// MEASURED on 4089953c (agent/screens-2-o3076, the cure of row O3076), Dec 11, 2026, 5:27 PM MT, wide screen: (1)
// on each of the three prompts the pair of the prompts' Cancel stands on the page that reads only, with the pair
// of CONFIRM, and Cancel takes its press there; on the Pause the pair of RESUME is not drawn; (2) and (3) as above.
// NOT HELD HERE: what the key Esc does on a prompt (tests/app/legend-pair-under-prompt.test.ts, floor reader 8's,
// holds that the pair under a prompt names what it does); the controller-lost panel's own file over a prompt,
// which lays the Pause's legend with RESUME still;
// whether a page that reads only may ride that road on (the reducers', not this row's); the banner on those
// screens; real keys; the built page. No number and no word of the game is typed here.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import showcase from '../../config/showcase.json';
import { createCore } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { CLEAR } from '../../src/app/settle';
import { lordSection } from '../../src/sim/boss/lords/numbers';
import { levelId } from '../../src/sim/contract/data';
import { CONTINUE as ENDING_CONTINUE, CREDITS, screens as ENDING_SCREENS } from '../../src/ui/binders/campaign_ending';
import { TO_MAP, WORLD_MAP } from '../../src/ui/binders/credits';
import { LEGEND_CANCEL as CANCEL, ROOMED } from '../../src/ui/binders/g2/banner-room';
import { CONTINUE as MOUNT_CONTINUE } from '../../src/ui/binders/mount_won';
import { CONTINUE } from '../../src/ui/binders/results';
import { LANDS } from '../../src/ui/binders/world_map';
import { controlId, takesPress } from '../../src/ui/compose';
import type { Item } from '../../src/ui/compose';
import type { LayoutElement, LayoutFile } from '../../src/ui/layouts';
import { words } from '../../src/ui/words';
import { RIDES_LOOP_MS } from '../ui/fit/patience';
import { composed, layoutFile, quietField, SEED, WINDOW_NAMES, windowOf } from './helpers';
import { faultyDoor, lastingStore } from './save/kit';
import { browser, openPage, within } from './save/web';
import type { Page } from './save/web';

/** The windows of the showcase: the rows that hold a size (the file also holds a note). */
const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
/** The windows that have their own keyboard (src/app/core.ts: "a touch window has what was told it"). */
const KEYED = WINDOWS.filter((name) => !windowOf(name).touch);
const RIDE = 'menu.title.ride';
const HUD = 'hud';
const PAUSE = 'pause';
const RESUME = 'run.pause.resume';
/** The prompts over the Pause, each by the presses that open it from the Pause (the controls' names). */
const PROMPTS: Readonly<Record<string, readonly string[]>> = {
  pause: [],
  restart_confirm: ['run.pause.restart'],
  leave_prompt: ['run.pause.leave'],
  end_run_confirm: ['run.pause.leave', 'run.pause.leave_end_btn'],
};
const LOST = 'controller_lost';
const MOUNT_WON = 'mount_won';
const ENDING = ENDING_SCREENS[0]!;

interface Pair { cap: LayoutElement; word: LayoutElement; key: string }
/** The legend's pairs as a file carries them: in a group that is no control, a plate with its letters and the bare word of a text key just after it. */
function pairsOf(file: LayoutFile): Pair[] {
  const out: Pair[] = [];
  (function read(list: readonly LayoutElement[]): void {
    for (const group of list) {
      const kids = group.children ?? [];
      if (!takesPress(group)) kids.forEach((word, i) => {
        const cap = kids[i - 1];
        if (cap === undefined || cap.part === undefined || cap.text === undefined || cap.role !== undefined) return;
        if (word.text_key === undefined || word.part !== undefined || word.role !== undefined || word.children !== undefined) return;
        out.push({ cap, word, key: word.text_key });
      });
      read(kids);
    }
  })(file.elements);
  return out;
}
/** The ids the controls of a file are pressed by. */
function controlsOf(file: LayoutFile): Set<string> {
  const out = new Set<string>();
  (function read(list: readonly LayoutElement[]): void {
    for (const el of list) { if (takesPress(el)) out.add(controlId(el, 0)); read(el.children ?? []); }
  })(file.elements);
  return out;
}
/** The carried file of the screen showing, at the first Text size (no page here sets another). */
const carried = (core: Core): LayoutFile => layoutFile(core.screen().id, core.screen().moment ?? core.screen().id, core.layout().family);
/** The pairs of the screen showing whose word names a control of its file, and the rest. */
function legendOf(core: Core): { named: Pair[]; rest: Pair[] } {
  const file = carried(core);
  const controls = controlsOf(file);
  const pairs = pairsOf(file);
  return { named: pairs.filter((pair) => controls.has(pair.key)), rest: pairs.filter((pair) => !controls.has(pair.key)) };
}
const isText = (item: Item): item is Extract<Item, { kind: 'text' }> => item.kind === 'text';
/** How often a line is drawn, and how far across each stands. */
const drawn = (core: Core, text: string): number[] => composed(core).items.filter(isText).filter((item) => item.text === text).map((item) => item.rect.x).sort((a, b) => a - b);
/** What a page draws of a pair: its word and its cap's letters, each as often and as far across as it stands. */
const shows = (core: Core, pair: Pair): { word: number[]; cap: number[] } => ({ word: drawn(core, words(pair.key)), cap: drawn(core, pair.cap.text!) });

interface Two { core: Core; a: Page; b: Page }
/** Two pages of one browser over one store; the core is page A's. */
async function two(window: string): Promise<Two> {
  const store = lastingStore();
  const web = browser();
  const a = await openPage(faultyDoor(store.door()), web.tab());
  const b = await openPage(store.door(), web.tab());
  return { core: createCore({ window: windowOf(window), seed: SEED, saves: a.saves, modules: quietField }), a, b };
}
/** Page B takes the profile over and page A steps once: A reads only. */
async function lose(at: Two): Promise<void> {
  expect((await within(at.b.saves.takeOver())).status).toBe('saved');
  at.core.step();
  expect(at.core.saveStands()).toBe('elsewhere');
}
/** Page A takes the profile back and steps once. */
async function takeBack(at: Two): Promise<void> {
  expect((await within(at.a.saves.takeOver())).status).toBe('saved');
  at.core.step();
  expect(at.core.saveStands()).toBe('saved');
}

/**
 * THE RULE on the screen showing, with what the page that held the claim drew of each pair (`before`): a pair
 * whose control the app refuses is drawn once less, word and cap, and one that is not refused as before; every
 * other pair stands as far across as it stood. Returns the keys the app refuses.
 * UNDER A TROUBLE, ON A SCREEN LAID FROM ANOTHER COMPOSED FILE (the second screens' helper's lines, Dec 11, 2026,
 * with the scaffold builder's yes of 6:06 AM MT): a screen of `ROOMED` is laid, while a banner of the save
 * stands, from its file composed with the room under the banner (src/ui/binders/g2/banner-room.ts), whose x is
 * its own: the page before the trouble was laid from the calm file. There the pairs still drawn are held to
 * keep their ORDER across (the first x of each, before against after) and to be drawn as often (the counts,
 * as everywhere). NOT HELD there, and held x by x everywhere else: that nothing is moved into the place of a
 * pair left out.
 */
function holdsRule(core: Core, before: Map<Pair, { word: number[]; cap: number[] }>, at: string): string[] {
  const refused: string[] = [];
  const roomed = (ROOMED as readonly string[]).includes(core.screen().id) && core.banner() !== null;
  for (const [pair, was] of before) {
    const now = shows(core, pair);
    const named = controlsOf(carried(core)).has(pair.key);
    const shut = named && core.shut(pair.key);
    if (shut) refused.push(pair.key);
    const less = shut ? 1 : 0;
    expect(now.word.length, `${at}: the word "${words(pair.key)}" of the pair is drawn ${shut ? 'once less' : 'as before'}`).toBe(was.word.length - less);
    expect(now.cap.length, `${at}: the cap "${pair.cap.text}" of the pair is drawn ${shut ? 'once less' : 'as before'}`).toBe(was.cap.length - less);
    // What still stands, stands where it stood across: nothing is moved into the place of a pair left out.
    if (roomed) continue;
    for (const x of now.word) expect(was.word, `${at}: "${words(pair.key)}" stands as far across as before`).toContain(x);
    for (const x of now.cap) expect(was.cap, `${at}: the cap "${pair.cap.text}" stands as far across as before`).toContain(x);
  }
  if (roomed) {
    // The page is laid from another composed file under the trouble, whose x is its own: the pairs still drawn keep their order across.
    const kept = [...before.keys()].filter((pair) => !refused.includes(pair.key));
    const ordered = (first: (pair: Pair) => number): string[] => [...kept].sort((p, q) => first(p) - first(q)).map((pair) => pair.key);
    expect(ordered((pair) => shows(core, pair).word[0]!), `${at}: every word of a pair still drawn keeps its place in the order across`).toEqual(ordered((pair) => before.get(pair)!.word[0]!));
    expect(ordered((pair) => shows(core, pair).cap[0]!), `${at}: every cap of a pair still drawn keeps its place in the order across`).toEqual(ordered((pair) => before.get(pair)!.cap[0]!));
  }
  return refused;
}
/** The pairs of the screen showing, and what the page draws of each. */
function all(core: Core): { named: Pair[]; rest: Pair[]; before: Map<Pair, { word: number[]; cap: number[] }> } {
  const { named, rest } = legendOf(core);
  return { named, rest, before: new Map([...named, ...rest].map((pair) => [pair, shows(core, pair)])) };
}

/** Page A on the Pause of its first ride, a prompt opened over it, the controller lost over that where asked. */
async function onPrompt(window: string, prompt: string, lost: boolean): Promise<Two> {
  const at = await two(window);
  const { core } = at;
  expect(core.act(RIDE)).not.toBe('none');
  let steps = 0;
  while (core.screen().id !== HUD && steps < core.data.stepHz * core.data.stepHz) { core.step(); steps += 1; }
  expect(core.screen().id).toBe(HUD);
  core.step();
  expect(core.act(PAUSE)).toBe('input');
  core.step();
  for (const press of PROMPTS[prompt]!) { expect(core.act(press), press).not.toBe('none'); core.step(); }
  expect(core.screen().id).toBe(prompt);
  if (lost) { core.setControllerLost(true); core.step(); expect(core.screen().id).toBe(LOST); }
  return at;
}

describe('row O3034, the measure on the other screens: a legend pair is drawn if and only if the app does not refuse its control', () => {
  for (const lost of [false, true]) for (const window of lost ? WINDOWS : KEYED) for (const prompt of Object.keys(PROMPTS)) {
    const where = lost ? `the controller-lost panel over ${prompt}` : prompt;
    // Row O3076 (the lead's word fr8r209): under a prompt the legend's pair names the prompts' own Cancel, not RESUME:
    // the Pause itself and the controller-lost panel over any of them lay the pair of RESUME as before.
    const pairOf = !lost && prompt !== PAUSE ? CANCEL : RESUME;
    it(`${window}, ${where}: (${lost ? '2' : '1'}) the page that reads only stays there; the pair of ${pairOf === RESUME ? 'RESUME is gone, the rest stands' : 'the prompt\'s Cancel stands with the rest and takes its press'}; RESUME takes no press and the ride stands`, async () => {
      const at = await onPrompt(window, prompt, lost);
      const { core } = at;
      const screen = core.screen();
      const { named, rest, before } = all(core);
      // CONTROL: the file carries the one pair that names a control and one pair more, and the page that holds the claim draws them.
      expect(named.map((pair) => pair.key)).toEqual([pairOf]);
      expect(rest.length).toBeGreaterThan(0);
      for (const [pair, was] of before) { expect(was.word.length, `"${words(pair.key)}" is drawn`).toBeGreaterThan(0); expect(was.cap.length, `the cap "${pair.cap.text}" is drawn`).toBeGreaterThan(0); }
      expect(core.shut(RESUME), 'the page that holds the claim is refused no RESUME').toBe(false);

      await lose(at);
      expect(core.screen(), 'the page stays where it stood').toEqual(screen);
      // CONTROL: the app refuses RESUME there, so the rule is asked on its refusing side; the prompts' Cancel it does not refuse.
      expect(core.shut(RESUME), 'the page that reads only is refused RESUME').toBe(true);
      expect(holdsRule(core, before, `${window}, ${where}`)).toEqual(pairOf === RESUME ? [RESUME] : []);
      const tick = core.state()!.clock.tick;
      expect(core.act(RESUME), 'RESUME takes no press').toBe('none');
      for (let n = 0; n < core.data.stepHz; n += 1) core.step();
      expect(core.state()!.clock.tick, 'the ride of the old page stands').toBe(tick);
      expect(core.state()!.run.pause, 'and is paused still').not.toBeNull();
      // The pair that stands names a control that takes its press: the prompt goes and the Pause of the old page stands, its ride held.
      if (pairOf === CANCEL) {
        expect(core.act(CANCEL), 'the prompt\'s Cancel takes its press').not.toBe('none');
        core.step();
        expect(core.screen().id, 'back on the Pause').toBe(PAUSE);
        expect(core.state()!.clock.tick, 'the ride stands still').toBe(tick);
      }
    }, RIDES_LOOP_MS);
  }

  for (const window of KEYED) {
    it(`${window}: (3) Mount won, the ending, the Credits' first viewing and the World Map, each lost while it stands: the rule holds, and a control that is not refused takes its press`, async () => {
      const at = await two(window);
      const { core } = at;
      const saves = at.a.saves;
      // The road of tests/app/ending-road.test.ts `lastWon`: every other level cleared, the last lord fallen for the first time.
      const last = LANDS[LANDS.length - 1]!;
      const lastLevel = last.levels[last.levels.length - 1]!.level;
      await saves.changeAccount((draft) => { for (const land of LANDS) draft.clears[land.code] = land.levels.map((l) => l.level).filter((l) => land !== last || l !== lastLevel); });
      const level = levelId({ land: last.number, level: lastLevel });
      core.rideAt(level, true);
      const lord = lordSection(core.data, last.number);
      core.state()!.stats.lordKilled = { card: lord.name, mount: lord.mount, opensLand: lord.opensLand };
      const limit = core.data.level(level).lengthS * core.data.stepHz * 2;
      for (let n = 0; core.state()!.run.end === null && n < limit; n += 1) if (!core.step()) break;
      expect(core.state()!.run.end?.route).toBe(CLEAR);
      await saves.retry();
      expect(core.act(CONTINUE)).toBe('screen');
      await saves.retry();

      // Each screen with its way on, which is the control its legend names (the binders' own names); the map is the road's end.
      const road: readonly (readonly [string, string | null])[] = [[MOUNT_WON, MOUNT_CONTINUE], [ENDING, ENDING_CONTINUE], [CREDITS, TO_MAP], [WORLD_MAP, null]];
      const seen: string[] = [];
      for (const [id, way] of road) {
        expect(core.screen().id, `the road stands on ${id}`).toBe(id);
        const { named, before } = all(core);
        // CONTROL: the file carries a pair whose word names a control of the file, and the page that holds the claim draws it.
        expect(named.length, `${id} carries a pair that names a control`).toBeGreaterThan(0);
        if (way !== null) expect(named.map((pair) => pair.key), `the way on of ${id} is the control its legend names`).toContain(way);
        for (const pair of named) { expect(before.get(pair)!.word.length, `"${words(pair.key)}" is drawn on ${id}`).toBeGreaterThan(1); expect(core.shut(pair.key)).toBe(false); }

        await lose(at);
        expect(core.screen().id, 'the page stays where it stood').toBe(id);
        const refused = holdsRule(core, before, `${window}, ${id}`);
        seen.push(`${id}: ${refused.length === 0 ? 'none refused, the legend whole' : `refused ${refused.join(', ')}`}`);
        // A refused control takes no press; one that is not refused takes it (the screen it leads to is not this row's).
        for (const pair of named) {
          const took = core.act(pair.key);
          if (refused.includes(pair.key)) expect(took, `${pair.key} is refused on ${id}: it takes no press`).toBe('none');
          else expect(took, `${pair.key} is not refused on ${id}: it takes its press`).not.toBe('none');
        }
        await takeBack(at);
        await saves.retry();
        if (core.screen().id === id && way !== null) { expect(core.act(way)).toBe('screen'); await saves.retry(); }
      }
      console.log(`legend-pair-roads: ${window}: ${seen.join('; ')}`);
    }, RIDES_LOOP_MS);
  }
});
