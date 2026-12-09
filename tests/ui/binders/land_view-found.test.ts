// THE FOUND WEAPON ROW OF THE LAND PANEL (the lead's order of Dec 8, 2026, 3:07 AM MT: "(a) on a level that holds
// no weapon to find, the row and its badge do not stand and their room closes as a missing boss rows does now;
// (b) on a level that holds one the row stands by l.430 ... Which level holds one is read from the data, not
// typed"). game-plan/GAME-PLAN-text.md l.430: "A found weapon is told by this row with the seal's badge ... on
// every level that holds one".
// THE FAULT (a fault of look in the first ten minutes: a new player opens a locked level's panel before his
// first ride): the twelve carried files of the locked moment hold the row, composed for their sample level, and
// the binder never touched it: every locked panel said a weapon can be found on its level.
// THE OPEN AND THE CLEARED PANEL (the lead's ruling of Dec 8, 2026, 5:56 AM MT: "game-plan/GAME-PLAN-text.md l.430
// wants the row on every level that holds a weapon, and today an open or a cleared level says nothing ...
// found_hint ONLY NOW"): the files of an open and of a cleared level held no row, so the binder had none to
// show. The build composes the two moments (pipeline/compose/moments/land_view.py) and `momentOf` gives them
// for a level that holds a weapon. STANDS UNTIL THE REVEAL FACT REACHES THE LAND VIEW: after the reveal the
// panel still gives the hint and the seal still wears the dark shape (`menu.land.found_named`, LR418).
// WHAT IS READ: every carried file of the Land view, every level of every land of the data, the rules' own
// reveal schedule (src/sim/cards/pool.ts, exact-rules E1). No level, land, weapon or word is typed here.
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { levels } from '../../../src/data/index';
import { REVEAL_SCHEDULE } from '../../../src/sim/cards/pool';
import { buildData } from '../../../src/sim/contract/index';
import type { LevelData } from '../../../src/sim/contract/index';
import { bind, featuredKey, momentOf, screens } from '../../../src/ui/binders/land_view';
import type { LandView } from '../../../src/ui/binders/land_view';
import { levelName } from '../../../src/ui/binders/g2/account';
import type { LayoutElement } from '../../../src/ui/layouts';
import { each, kids, named } from '../../../src/ui/bind';
import { widths } from '../../../src/ui/own-words';
import { words } from '../../../src/ui/words';
import { G2_READS_FILES_MS, boundOf, carried, said, rulesClosed } from './g2-kit';
import type { Carried } from './g2-kit';

// The time limit of every test of this file, by its name (tests/ui/binders/g2-kit.ts; the lead's rule 1 of Dec 4, 2026, 1:22 AM MT).
vi.setConfig({ testTimeout: G2_READS_FILES_MS });

const SCREEN = screens[0];
const FILES = carried(SCREEN);
const NONE = [].length;
const ONE = [SCREEN].length;
const [LEFT, TOP, WIDE, TALL] = [NONE, ONE, ONE + ONE, ONE + ONE + ONE];
const ROWS = 'level panel rows';
const RULE = 'block rule';
const LINE = 'found weapon line';
const BADGE = 'found weapon badge';
const HINT = 'menu.land.found_hint';
const WON = 'menu.land.cleared';
const START = 'menu.land.start';

type Boxed = LayoutElement & { box: number[] };
type Pane = Boxed & { content_h?: number };
const paneOf = (elements: LayoutElement[]): Pane => named(elements, ROWS) as Pane;
/** What a pane shows, from its top down: its own boxes that are not hidden. */
const seenIn = (pane: Pane): Boxed[] => (kids(pane).filter((k) => k.box !== undefined && k.hidden !== true) as Boxed[]).sort((a, b) => a.box[TOP]! - b.box[TOP]!);
const footOf = (el: Boxed): number => el.box[TOP]! + el.box[TALL]!;
/** The empty room between what a pane shows, from its top down: every stretch no shown box stands in. */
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
const isRow = (el: LayoutElement): boolean => el.name === LINE || el.name === BADGE;
/** The row of a pane: its line and its badge, and the rule the file composes next under them. */
function rowOf(pane: Pane): { line: Boxed; badge: Boxed; rule: Boxed } {
  const [line, badge] = [named(kids(pane), LINE) as Boxed, named(kids(pane), BADGE) as Boxed];
  const rule = (kids(pane) as Boxed[]).filter((k) => k.name === RULE && k.box[TOP]! >= Math.max(footOf(line), footOf(badge))).sort((a, b) => a.box[TOP]! - b.box[TOP]!)[NONE]!;
  return { line, badge, rule };
}
/** The badge a file's lane lays on the seal of a level, if it lays one. */
const sealBadge = (elements: LayoutElement[], level: number): LayoutElement | undefined => [...each(elements)].find((el) => el.name === `seal ${level} badge`);

/** The levels the rules' schedule lends a weapon on: every level that holds one to find. */
const HOLDS = new Set<string>(REVEAL_SCHEDULE.map((r) => r.level));
/** The files that hold the row, and of them the files of the moment of a level under its lock. */
const HELD = FILES.filter((of) => [...each(of.file.elements)].some((el) => el.name === LINE));
const UNDER_LOCK = momentOf({ gold: NONE, land: levels[NONE]!.code!, level: levels[NONE]!.levels.at(-ONE)!.level, cleared: [] });
const LOCKED = HELD.filter((of) => of.moment === UNDER_LOCK);

/** The three states a level stands in on a save, each with the levels the save has won for it. */
const STATES = {
  locked: (): number[] => [],
  open: (all: number[], level: number): number[] => all.filter((n) => n < level),
  cleared: (all: number[], level: number): number[] => all.filter((n) => n <= level),
} as const;
type Stand = keyof typeof STATES;
const FREE: Stand[] = ['open', 'cleared'];
const viewOn = (land: string, all: number[], level: number, stand: Stand): LandView => ({ gold: NONE, land, level, cleared: STATES[stand](all, level) });
const holdsRow = (of: Carried): boolean => HELD.includes(of);

// THE RULE ROWS AND THE WINDOW ARE THE PLAN'S (the lead's order of Dec 8, 2026, 10:03 AM MT, LR502 (4)): the binder
// sets the height of every rule row and the window's own height by the plan's rules of the panel (src/ui/binders/
// g2/level-panel.ts; held by ./land_view-panel.test.ts). The row's own place is read with the rule rows closed
// (g2-kit.ts `rulesClosed`), in the page's rows (`pane`) and in the file's (`was`) alike.
interface Laid { of: Carried; what: string; land: string; level: number; holds: boolean; elements: LayoutElement[]; pane: Pane; was: Pane }
const LAID: Laid[] = [];
/** The panels of a level that holds a weapon, open and cleared: every file of the moment `momentOf` gives it. */
const FREED: (Laid & { stand: Stand })[] = [];

describe('the found weapon row of the land panel', () => {
  // The table of widths is a chunk of its own (src/ui/own-words.ts): the rows are composed once it has come.
  // THE HOOK'S OWN TIME LIMIT (the lead's order of Dec 9, 2026, 3:31 AM MT: "give the hook its own limit, as files of
  // that weight carry theirs"): it binds every carried file of the row on every level of the data and stood on
  // vitest's own limit, at whose brink it ran in a whole run of tests/ui and tests/app (the third helper's measure
  // of that night on his head 3463cb00: the hook timed out and the nine tests were skipped). The limit is the named
  // one of a test that reads carried files, as the hooks of ./land_view-rows.test.ts and ./land_view-panel.test.ts
  // carry it: the hook reads the same files and no more.
  beforeAll(async () => {
    await widths();
    for (const of of LOCKED) {
      for (const land of levels) {
        const all = land.levels.map((l) => l.level);
        // A save that has won nothing of the land: every level past its first is locked.
        for (const level of all.slice(ONE)) {
          const view: LandView = { gold: NONE, land: land.code!, level, cleared: [] };
          expect(momentOf(view)).toBe(of.moment);
          const elements = boundOf(bind, SCREEN, of, view);
          LAID.push({ of, what: `${of.name}, ${land.code} level ${level}`, land: land.code!, level, holds: HOLDS.has(levelName(land.code!, level)), elements, pane: rulesClosed(paneOf(elements)), was: rulesClosed(paneOf(of.file.elements)) });
        }
      }
    }
    for (const land of levels) {
      const all = land.levels.map((l) => l.level);
      for (const level of all.filter((n) => HOLDS.has(levelName(land.code!, n)))) {
        for (const stand of FREE) {
          const view = viewOn(land.code!, all, level, stand);
          // A file that holds no row has no pane to read the row of: the routing case below names it.
          for (const of of FILES.filter((f) => f.moment === momentOf(view) && holdsRow(f))) {
            const elements = boundOf(bind, SCREEN, of, view);
            FREED.push({ of, stand, what: `${of.name}, ${land.code} level ${level} ${stand}`, land: land.code!, level, holds: true, elements, pane: rulesClosed(paneOf(elements)), was: rulesClosed(paneOf(of.file.elements)) });
          }
        }
      }
    }
  }, G2_READS_FILES_MS);

  it('reads a schedule of the data\'s own levels, files of the locked moment that begin their rows with the row, its badge and a rule, and locked levels that hold a weapon and locked levels that hold none', () => {
    const all = new Set(levels.flatMap((land) => land.levels.map((l) => levelName(land.code!, l.level))));
    expect(HOLDS.size).toBeGreaterThan(NONE);
    expect(HOLDS.size).toBe(REVEAL_SCHEDULE.length);
    for (const id of HOLDS) expect(all.has(id), id).toBe(true);
    expect(HOLDS.size).toBeLessThan(all.size);
    // The files that hold the row are whole moments, each in every window at every Text size; the locked moment is one.
    expect(LOCKED.length).toBeGreaterThan(NONE);
    for (const moment of new Set(HELD.map((of) => of.moment))) expect(HELD.filter((of) => of.moment === moment).length, moment).toBe(FILES.filter((of) => of.moment === moment).length);
    expect(new Set(HELD.map((of) => of.moment)).size).toBeLessThan(new Set(FILES.map((of) => of.moment)).size);
    for (const of of LOCKED) {
      const pane = paneOf(of.file.elements);
      const { line, badge, rule } = rowOf(pane);
      expect(line.text_key, of.name).toBe(HINT);
      expect(badge.icon, of.name).toBeDefined();
      expect(rule, of.name).toBeDefined();
      // The row begins the rows: nothing of the pane stands over it.
      expect(Math.min(line.box[TOP]!, badge.box[TOP]!), of.name).toBe(seenIn(pane)[NONE]!.box[TOP]);
      expect(seenIn(pane).slice(NONE, ONE + ONE).every(isRow), of.name).toBe(true);
    }
    // A file that does not hold the row holds nothing of it: no badge alone, none of its words.
    for (const of of FILES.filter((f) => !holdsRow(f))) expect([...each(of.file.elements)].some((el) => isRow(el) || el.text_key === HINT), of.name).toBe(false);
    expect(LAID.length).toBeGreaterThan(NONE);
    expect(LAID.some((l) => l.holds)).toBe(true);
    expect(LAID.some((l) => !l.holds)).toBe(true);
  });

  it('(a) on a level that holds no weapon to find the row and its badge do not stand, and the rule under them goes with them', () => {
    const misses: string[] = [];
    const bare = LAID.filter((l) => !l.holds);
    for (const { what, pane } of bare) {
      const { line, badge } = rowOf(pane);
      if (line.hidden !== true || badge.hidden !== true) misses.push(`${what}: the row stands (${said(line)})`);
      const shown = seenIn(pane);
      if (shown[NONE]!.name === RULE) misses.push(`${what}: a rule begins the rows`);
      if (shown.some((k, at) => k.name === RULE && shown[at + ONE]?.name === RULE)) misses.push(`${what}: two rules with nothing between`);
    }
    expect(misses.length, `${misses.length} faults on ${bare.length} locked panels of a level that holds no weapon; the first: ${misses[NONE]}`).toBe(NONE);
  });

  it('(a) its room closes as a missing boss row\'s does: what stood under the row begins where the row began, and no stretch of the pane stands emptier than the file composed its widest', () => {
    const misses: string[] = [];
    const bare = LAID.filter((l) => !l.holds);
    for (const { what, pane, was } of bare) {
      const began = Math.min(...kids(was).filter(isRow).map((k) => k.box![TOP]!));
      const first = seenIn(pane).filter((k) => !isRow(k))[NONE]!;
      if (first.box[TOP] !== began) misses.push(`${what}: ${first.name} begins at ${first.box[TOP]}, the row began at ${began}`);
      const [room, most] = [widest(roomsOf(pane)), widest(roomsOf(was))];
      if (room > most) misses.push(`${what}: an empty stretch of ${room}, the file's widest is ${most}`);
      if (JSON.stringify([pane.box[LEFT], pane.box[WIDE]]) !== JSON.stringify([was.box[LEFT], was.box[WIDE]])) misses.push(`${what}: the pane moved across`);
    }
    expect(misses.length, `${misses.length} faults on ${bare.length} locked panels of a level that holds no weapon; the first: ${misses[NONE]}`).toBe(NONE);
  });

  it('(b) on a level that holds one the row stands as the file composed it, with the hint\'s words, its rule under it, and the rows begin with it', () => {
    const misses: string[] = [];
    const held = LAID.filter((l) => l.holds);
    for (const { what, pane, was } of held) {
      const [now, then] = [rowOf(pane), rowOf(was)];
      for (const part of [now.line, now.badge, now.rule]) if (part.hidden === true) misses.push(`${what}: ${part.name} does not stand`);
      if (JSON.stringify([now.line.box, now.badge.box, now.rule.box]) !== JSON.stringify([then.line.box, then.badge.box, then.rule.box])) misses.push(`${what}: the row is not where the file composed it`);
      if (now.line.text_key !== HINT || said(now.line) !== words(HINT)) misses.push(`${what}: the row says ${said(now.line)}`);
      if (!seenIn(pane).slice(NONE, ONE + ONE).every(isRow)) misses.push(`${what}: the rows do not begin with the row`);
    }
    expect(held.length).toBeGreaterThan(NONE);
    expect(misses.length, `${misses.length} faults on ${held.length} locked panels of a level that holds a weapon; the first: ${misses[NONE]}`).toBe(NONE);
    // The lands differ: a land's levels that hold one are the schedule's, and some land holds none.
    const byLand = new Map(levels.map((land) => [land.code!, held.filter((l) => l.land === land.code && l.of === LOCKED[NONE]).map((l) => l.level)]));
    expect(new Set([...byLand.values()].map((ls) => ls.join())).size).toBeGreaterThan(ONE);
    console.log(`land_view-found: the locked levels whose panel tells a weapon, by land: ${[...byLand].map(([code, ls]) => `${code} ${ls.length === NONE ? 'none' : ls.join(' and ')}`).join('; ')}; ${LAID.length} locked panels read, ${held.length} tell one`);
  });

  it('(b) the row\'s badge is the seal\'s badge (GAME-PLAN-text.md l.430): where the lane lays a badge on the level\'s seal the panel shows that badge, and two levels of one land whose seals differ show two badges', () => {
    const misses: string[] = [];
    const held = LAID.filter((l) => l.holds);
    const shownBy = new Map<string, Set<string>>();
    let seen = NONE;
    for (const { of, what, land, level, elements, pane } of held) {
      const seal = sealBadge(elements, level);
      if (seal?.icon === undefined) continue;
      seen += ONE;
      const { badge } = rowOf(pane);
      if (badge.icon !== seal.icon) misses.push(`${what}: the panel's badge is ${badge.icon}, the seal's is ${seal.icon}`);
      const key = `${of.name} ${land}`;
      shownBy.set(key, (shownBy.get(key) ?? new Set()).add(seal.icon));
    }
    expect(seen).toBeGreaterThan(NONE);
    expect(misses.length, `${misses.length} of ${seen} panels do not show their seal's badge; the first: ${misses[NONE]}`).toBe(NONE);
    expect([...shownBy.values()].some((icons) => icons.size > ONE)).toBe(true);
  });

  it('(b) every level that holds a weapon is shown on files that hold the row, locked, open or cleared, in every window at every Text size; an open level that holds none, and a level won that holds none and has no featured event, is shown on files that hold none', () => {
    const misses: string[] = [];
    const sizes = new Set(FILES.map((of) => `${of.family}${of.size}`));
    let [held, bare, told] = [NONE, NONE, NONE];
    for (const land of levels) {
      const all = land.levels.map((l) => l.level);
      for (const level of all) {
        const holds = HOLDS.has(levelName(land.code!, level));
        for (const stand of Object.keys(STATES) as Stand[]) {
          // The first level of a land is under no lock: nothing is before it.
          if (stand === 'locked' && level === all[NONE]) continue;
          const moment = momentOf(viewOn(land.code!, all, level, stand));
          const files = FILES.filter((of) => of.moment === moment);
          const what = `${land.code} level ${level} ${stand}, ${moment}`;
          if (new Set(files.map((of) => `${of.family}${of.size}`)).size !== sizes.size) misses.push(`${what}: ${files.length} carried files, not one of each window and Text size`);
          if (holds) { held += ONE; if (!files.every(holdsRow) || files.length === NONE) misses.push(`${what}: its files hold no row`); }
          // A level won that has a featured event is shown on the files of a level won that holds a weapon, its found
          // row taken off (the lead's ruling of Dec 8, 2026, 7:49 AM MT, LR129; held by land_view-event.test.ts).
          else if (stand === 'cleared' && featuredKey(buildData().level(levelName(land.code!, level) as LevelData['id'])) !== null) told += ONE;
          else if (stand !== 'locked') { bare += ONE; if (files.some(holdsRow)) misses.push(`${what}: its files hold the row of a level that holds a weapon`); }
        }
      }
    }
    expect(held).toBeGreaterThan(NONE);
    expect(bare).toBeGreaterThan(NONE);
    expect(told).toBeGreaterThan(NONE);
    expect(misses.length, `${misses.length} faults on ${held} stands of a level that holds a weapon and ${bare} of an open level, or of a level won that has no featured event, that holds none; the first: ${misses[NONE]}`).toBe(NONE);
  });

  it('(b) on an open and on a cleared level that holds one the row stands as its file composed it, with the hint\'s words and its rule under it, over everything but the line of a level won; START stands', () => {
    const misses: string[] = [];
    for (const { what, pane, was, elements } of FREED) {
      const [now, then] = [rowOf(pane), rowOf(was)];
      for (const part of [now.line, now.badge, now.rule]) if (part.hidden === true) misses.push(`${what}: ${part.name} does not stand`);
      if (JSON.stringify([now.line.box, now.badge.box, now.rule.box]) !== JSON.stringify([then.line.box, then.badge.box, then.rule.box])) misses.push(`${what}: the row is not where the file composed it`);
      if (now.line.text_key !== HINT || said(now.line) !== words(HINT)) misses.push(`${what}: the row says ${said(now.line)}`);
      const top = Math.min(now.line.box[TOP]!, now.badge.box[TOP]!);
      const over = seenIn(pane).filter((k) => !isRow(k) && k.box[TOP]! < top && k.name !== RULE);
      if (over.some((k) => k.text_key !== WON)) misses.push(`${what}: ${over.map((k) => k.name).join(', ')} stands over the row`);
      const start = [...each(elements)].find((el) => el.text_key === START);
      if (start === undefined || start.hidden === true) misses.push(`${what}: START does not stand`);
    }
    // Both stands are read, on every level the schedule names, on every file of their moments.
    for (const stand of FREE) expect(new Set(FREED.filter((l) => l.stand === stand).map((l) => levelName(l.land, l.level))).size, stand).toBe(HOLDS.size);
    expect(new Set(FREED.filter((l) => l.stand === FREE[NONE]).map((l) => l.of.moment)).size).toBe(ONE);
    expect(FREED.filter((l) => l.stand === FREE[NONE]).some((l) => FREED.some((o) => o.stand !== l.stand && o.of.moment === l.of.moment))).toBe(false);
    // The cleared level says it is won over the row; the open one says nothing over it.
    const wonOver = (l: Laid): boolean => seenIn(l.pane).some((k) => k.text_key === WON && k.box[TOP]! < rowOf(l.pane).line.box[TOP]!);
    expect(FREED.filter((l) => l.stand === 'cleared').every(wonOver)).toBe(true);
    expect(FREED.filter((l) => l.stand === 'open').some(wonOver)).toBe(false);
    expect(misses.length, `${misses.length} faults on ${FREED.length} open and cleared panels of a level that holds a weapon; the first: ${misses[NONE]}`).toBe(NONE);
    console.log(`land_view-found: ${FREED.length} open and cleared panels of a level that holds a weapon read, on the moments ${[...new Set(FREED.map((l) => l.of.moment))].join(' and ')}`);
  });

  it('the files of the open and of the cleared level that holds a weapon are the locked moment\'s files but for the panel\'s rows and START: one lane, one fog, one header, whichever seal is picked', () => {
    // The binder lays the save's lane over a file's own (bindLane); a file composed for another level to win
    // would show another fog and another way when the player picks another seal.
    const free = HELD.filter((of) => !LOCKED.includes(of));
    expect(free.length).toBeGreaterThan(NONE);
    for (const of of free) {
      const twin = LOCKED.find((l) => l.family === of.family && l.size === of.size)!;
      expect(twin, of.name).toBeDefined();
      const theirs = new Map(twin.file.elements.map((el) => [el.name, el]));
      const shared = of.file.elements.filter((el) => el.name !== ROWS && theirs.has(el.name));
      for (const el of shared) expect(JSON.stringify(el), `${of.name}: ${el.name}`).toBe(JSON.stringify(theirs.get(el.name)));
      // All of the file but its rows and START is shared, every seal among it.
      expect(of.file.elements.filter((el) => el.name !== ROWS && !theirs.has(el.name)).map((el) => el.text_key), of.name).toEqual([START]);
      expect(shared.filter((el) => el.state !== undefined).length, of.name).toBe(twin.file.elements.filter((el) => el.state !== undefined).length);
    }
  });

  it('(b) the open and the cleared panel show their seal\'s badge too, where the lane lays one on the level\'s seal', () => {
    const misses: string[] = [];
    let seen = NONE;
    for (const { what, level, elements, pane } of FREED) {
      const seal = sealBadge(elements, level);
      if (seal?.icon === undefined) continue;
      seen += ONE;
      const { badge } = rowOf(pane);
      if (badge.icon !== seal.icon) misses.push(`${what}: the panel's badge is ${badge.icon}, the seal's is ${seal.icon}`);
    }
    expect(seen).toBeGreaterThan(NONE);
    expect(misses.length, `${misses.length} of ${seen} panels do not show their seal's badge; the first: ${misses[NONE]}`).toBe(NONE);
  });
});
