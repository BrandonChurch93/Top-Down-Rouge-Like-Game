// THE FEATURED EVENT OF A CLEARED LEVEL (the lead's ruling of Dec 8, 2026, 7:49 AM MT: "a cleared level without
// its FEATURED EVENT row is A FAULT AGAINST LR129, and its cure is YOURS ... (a) a CLEARED level that has a
// featured event by LR129 or holds a weapon is shown on level_cleared_found_not_approved, the found row taken
// off and its room closed where the level holds none, as your binder does already; (b) a cleared level with
// neither ... STAYS on the plannings level_cleared, its composed case (LR502 (1) ...); (c) OPEN levels stay").
// game-plan/LEAD-RULINGS.md l.186 (LR129): the row stands on every level but two of the first land, cleared or
// not; game-plan/GAME-PLAN-systems.md l.547 (the Land view: featured event).
// THE FAULT: the planning's files of a level won hold no row of the event, and `momentOf` showed every level
// won that holds no weapon on them: the level a player has just won no longer told its event.
// WHAT IS READ: every carried file of the Land view, every level of every land of the data, the binder's own
// reading of the plan's table (`featuredKey`), the rules' reveal schedule. No level, land, event or word is typed.
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { landRuleNameKey, levels } from '../../../src/data/index';
import { buildData } from '../../../src/sim/contract/index';
import type { LevelData } from '../../../src/sim/contract/index';
import { REVEAL_SCHEDULE } from '../../../src/sim/cards/pool';
import { bind, featuredKey, featuredVars, momentOf, screens } from '../../../src/ui/binders/land_view';
import type { LandView } from '../../../src/ui/binders/land_view';
import { levelName } from '../../../src/ui/binders/g2/account';
import type { LayoutElement } from '../../../src/ui/layouts';
import { each, kids, named } from '../../../src/ui/bind';
import { widths } from '../../../src/ui/own-words';
import { words } from '../../../src/ui/words';
import { G2_READS_FILES_MS, boundOf, carried, said, rulesClosed } from './g2-kit';
import type { Carried } from './g2-kit';

vi.setConfig({ testTimeout: G2_READS_FILES_MS });

const SCREEN = screens[0];
const FILES = carried(SCREEN);
const NONE = [].length;
const ONE = [SCREEN].length;
const [LEFT, TOP, WIDE, TALL] = [NONE, ONE, ONE + ONE, ONE + ONE + ONE];
const ROWS = 'level panel rows';
const RULE = 'block rule';
const EVENT = 'featured event';
const HEAD = /^featured head/;
const FOUND = /^found weapon /;
const WON = 'menu.land.cleared';

type Boxed = LayoutElement & { box: number[] };
type Pane = Boxed & { content_h?: number };
const paneOf = (elements: LayoutElement[]): Pane => named(elements, ROWS) as Pane;
const seenIn = (pane: Pane): Boxed[] => (kids(pane).filter((k) => k.box !== undefined && k.hidden !== true) as Boxed[]).sort((a, b) => a.box[TOP]! - b.box[TOP]!);
const footOf = (el: Boxed): number => el.box[TOP]! + el.box[TALL]!;
/** The empty room between what a pane shows, from its top down. */
function roomsOf(pane: Pane): number[] {
  const out: number[] = [];
  let foot = NONE;
  for (const k of seenIn(pane)) {
    if (k.box[TOP]! > foot) out.push(k.box[TOP]! - foot);
    foot = Math.max(foot, footOf(k));
  }
  return out;
}
const widest = (rooms: number[]): number => Math.max(NONE, ...rooms);
const holdsEvent = (of: Carried): boolean => [...each(of.file.elements)].some((el) => el.name === EVENT);
const holdsFound = (of: Carried): boolean => [...each(of.file.elements)].some((el) => FOUND.test(el.name));
const saysWon = (of: Carried): boolean => [...each(of.file.elements)].some((el) => el.text_key === WON);

/** The levels the rules' schedule lends a weapon on. */
const HOLDS = new Set<string>(REVEAL_SCHEDULE.map((r) => r.level));
/** The planning's moment of a level won: the files that say it is won and hold neither row. */
const PLANNED = [...new Set(FILES.filter((of) => saysWon(of) && !holdsEvent(of) && !holdsFound(of)).map((of) => of.moment))];

interface Won { land: string; level: number; id: string; event: string | null; weapon: boolean; view: LandView; moment: string }
const WONS: Won[] = [];
for (const land of levels) {
  const all = land.levels.map((l) => l.level);
  for (const level of all) {
    const id = levelName(land.code!, level);
    const view: LandView = { gold: NONE, land: land.code!, level, cleared: all.filter((n) => n <= level) };
    WONS.push({ land: land.code!, level, id, event: featuredKey(buildData().level(id as LevelData['id'])), weapon: HOLDS.has(id), view, moment: momentOf(view) });
  }
}

describe('the featured event of a level won', () => {
  beforeAll(async () => { await widths(); });

  it('reads levels won with an event and no weapon, with an event and a weapon, and with neither; the levels with no event stand in a land that has no rule, and are fewer than its levels', () => {
    expect(PLANNED.length).toBe(ONE);
    expect(WONS.some((w) => w.event !== null && !w.weapon)).toBe(true);
    expect(WONS.some((w) => w.event !== null && w.weapon)).toBe(true);
    const bare = WONS.filter((w) => w.event === null);
    expect(bare.length).toBeGreaterThan(NONE);
    // LR129: the levels that teach a land's rule in the other lands; the first land has no rule to teach.
    for (const w of bare) expect(landRuleNameKey(w.land), w.id).toBeNull();
    for (const code of new Set(bare.map((w) => w.land))) expect(bare.filter((w) => w.land === code).length).toBeLessThan(WONS.filter((w) => w.land === code).length);
    console.log(`land_view-event: ${WONS.length} levels won read; no event on ${bare.map((w) => `${w.land} level ${w.level}`).join(', ')}; an event and no weapon on ${WONS.filter((w) => w.event !== null && !w.weapon).length}, an event and a weapon on ${WONS.filter((w) => w.event !== null && w.weapon).length}`);
  });

  it('(a) a level won that has an event tells it: its files hold the row, in every window at every Text size, and the panel shows the head and the event\'s own words', () => {
    const misses: string[] = [];
    const sizes = new Set(FILES.map((of) => `${of.family}${of.size}`));
    const told = WONS.filter((w) => w.event !== null);
    let panels = NONE;
    for (const w of told) {
      const files = FILES.filter((of) => of.moment === w.moment);
      const what = `${w.id} won, ${w.moment}`;
      if (new Set(files.map((of) => `${of.family}${of.size}`)).size !== sizes.size) misses.push(`${what}: ${files.length} carried files, not one of each window and Text size`);
      if (!files.every(holdsEvent)) { misses.push(`${what}: its files hold no row of the event`); continue; }
      const level = buildData().level(w.id as LevelData['id']);
      for (const of of files) {
        panels += ONE;
        const elements = boundOf(bind, SCREEN, of, w.view);
        const pane = paneOf(elements);
        const row = seenIn(pane).find((k) => k.name === EVENT);
        if (row === undefined) { misses.push(`${what}, ${of.name}: the event does not stand`); continue; }
        if (row.text_key !== w.event || said(row) !== words(w.event!, featuredVars(level))) misses.push(`${what}, ${of.name}: the event says ${said(row)}`);
        if (!seenIn(pane).some((k) => HEAD.test(k.name) && k.text_key !== undefined)) misses.push(`${what}, ${of.name}: the event's head does not stand`);
        if (!seenIn(pane).some((k) => k.text_key === WON)) misses.push(`${what}, ${of.name}: the level does not say it is won`);
      }
    }
    expect(misses.length, `${misses.length} faults on ${told.length} levels won that have an event (${panels} panels); the first: ${misses[NONE]}`).toBe(NONE);
    expect(panels).toBeGreaterThan(NONE);
  });

  it('(a) where such a level holds no weapon the found row is taken off and its room closes: no rule begins the rows, no two rules meet, no stretch stands emptier than the file composed its widest', () => {
    const misses: string[] = [];
    const bare = WONS.filter((w) => w.event !== null && !w.weapon);
    let panels = NONE;
    for (const w of bare) {
      for (const of of FILES.filter((f) => f.moment === w.moment && holdsFound(f))) {
        panels += ONE;
        const what = `${w.id} won, ${of.name}`;
        // The rule rows' height and the window's are the plan's rules of the panel (./land_view-panel.test.ts):
        // the rows are read with the rule rows closed, the page's and the file's alike (g2-kit.ts `rulesClosed`).
        const whole = paneOf(boundOf(bind, SCREEN, of, w.view));
        const pane = rulesClosed(whole);
        const was = rulesClosed(paneOf(of.file.elements));
        const shown = seenIn(pane);
        if (shown.some((k) => FOUND.test(k.name))) misses.push(`${what}: the found row stands`);
        if (shown[NONE]!.name === RULE) misses.push(`${what}: a rule begins the rows`);
        if (shown.some((k, at) => k.name === RULE && shown[at + ONE]?.name === RULE)) misses.push(`${what}: two rules with nothing between`);
        const [room, most] = [widest(roomsOf(pane)), widest(roomsOf(was))];
        if (room > most) misses.push(`${what}: an empty stretch of ${room}, the file's widest is ${most}`);
        if (JSON.stringify([whole.box[LEFT], whole.box[WIDE]]) !== JSON.stringify([was.box[LEFT], was.box[WIDE]])) misses.push(`${what}: the pane moved across`);
      }
    }
    expect(panels).toBeGreaterThan(NONE);
    expect(misses.length, `${misses.length} faults on ${panels} panels of a level won that has an event and holds no weapon; the first: ${misses[NONE]}`).toBe(NONE);
  });

  it('(b) a level won that has neither an event nor a weapon stays on the planning\'s moment of a level won, and (c) a level to win that holds no weapon stays on files that hold no found row', () => {
    const neither = WONS.filter((w) => w.event === null && !w.weapon);
    expect(neither.length).toBeGreaterThan(NONE);
    for (const w of neither) expect(w.moment, w.id).toBe(PLANNED[NONE]);
    // Only they stand there.
    for (const w of WONS.filter((o) => !neither.includes(o))) expect(w.moment, w.id).not.toBe(PLANNED[NONE]);
    let open = NONE;
    for (const land of levels) {
      const all = land.levels.map((l) => l.level);
      for (const level of all.filter((n) => !HOLDS.has(levelName(land.code!, n)))) {
        const moment = momentOf({ gold: NONE, land: land.code!, level, cleared: all.filter((n) => n < level) });
        open += ONE;
        expect(FILES.filter((of) => of.moment === moment).some(holdsFound), `${land.code} level ${level} to win, ${moment}`).toBe(false);
      }
    }
    expect(open).toBeGreaterThan(NONE);
  });
});
