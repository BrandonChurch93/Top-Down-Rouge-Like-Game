// THE FOUND WEAPON ROW OF THE LAND PANEL (the lead's order of Dec 8, 2026, 3:07 AM MT: "(a) on a level that holds
// no weapon to find, the row and its badge do not stand and their room closes as a missing boss rows does now;
// (b) on a level that holds one the row stands by l.430 ... Which level holds one is read from the data, not
// typed"). game-plan/GAME-PLAN-text.md l.430: "A found weapon is told by this row with the seal's badge ... on
// every level that holds one".
// THE FAULT (a fault of look in the first ten minutes: a new player opens a locked level's panel before his
// first ride): the twelve carried files of the locked moment hold the row, composed for their sample level, and
// the binder never touched it: every locked panel said a weapon can be found on its level.
// WHAT IS READ: every carried file of the Land view, every level of every land of the data, the rules' own
// reveal schedule (src/sim/cards/pool.ts, exact-rules E1). No level, land, weapon or word is typed here.
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { levels } from '../../../src/data/index';
import { REVEAL_SCHEDULE } from '../../../src/sim/cards/pool';
import { bind, momentOf, screens } from '../../../src/ui/binders/land_view';
import type { LandView } from '../../../src/ui/binders/land_view';
import { levelName } from '../../../src/ui/binders/g2/account';
import type { LayoutElement } from '../../../src/ui/layouts';
import { each, kids, named } from '../../../src/ui/bind';
import { widths } from '../../../src/ui/own-words';
import { words } from '../../../src/ui/words';
import { G2_READS_FILES_MS, boundOf, carried, said } from './g2-kit';
import type { Carried } from './g2-kit';

// The time limit of every test of this file, by its name (tests/ui/binders/g2-kit.ts; the lead's rule 1 of Dec 4, 2026, 1:22 AM MT).
vi.setConfig({ testTimeout: G2_READS_FILES_MS });

const SCREEN = screens[0];
const FILES = carried(SCREEN);
const NONE = [].length;
const ONE = [SCREEN].length;
const [TOP, TALL] = [ONE, ONE + ONE + ONE];
const ROWS = 'level panel rows';
const RULE = 'block rule';
const LINE = 'found weapon line';
const BADGE = 'found weapon badge';
const HINT = 'menu.land.found_hint';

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
const LOCKED = FILES.filter((of) => [...each(of.file.elements)].some((el) => el.name === LINE));

interface Laid { of: Carried; what: string; land: string; level: number; holds: boolean; elements: LayoutElement[]; pane: Pane; was: Pane }
const LAID: Laid[] = [];

describe('the found weapon row of the land panel', () => {
  // The table of widths is a chunk of its own (src/ui/own-words.ts): the rows are composed once it has come.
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
          LAID.push({ of, what: `${of.name}, ${land.code} level ${level}`, land: land.code!, level, holds: HOLDS.has(levelName(land.code!, level)), elements, pane: paneOf(elements), was: paneOf(of.file.elements) });
        }
      }
    }
  });

  it('reads a schedule of the data\'s own levels, files of one moment that begin their rows with the row, its badge and a rule, and locked levels that hold a weapon and locked levels that hold none', () => {
    const all = new Set(levels.flatMap((land) => land.levels.map((l) => levelName(land.code!, l.level))));
    expect(HOLDS.size).toBeGreaterThan(NONE);
    expect(HOLDS.size).toBe(REVEAL_SCHEDULE.length);
    for (const id of HOLDS) expect(all.has(id), id).toBe(true);
    expect(HOLDS.size).toBeLessThan(all.size);
    // The files that hold the row are the files of one moment, in every window at every Text size.
    expect(LOCKED.length).toBeGreaterThan(NONE);
    expect(new Set(LOCKED.map((of) => of.moment)).size).toBe(ONE);
    expect(LOCKED.length).toBe(FILES.filter((of) => of.moment === LOCKED[NONE]!.moment).length);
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
    // WHAT THE OPEN PANEL WAITS ON (the lead's order, (b)): no file of another moment holds the row or its words.
    // When the composed files of those moments bring it, this line says so and the binder lays it.
    for (const of of FILES.filter((f) => !LOCKED.includes(f))) expect([...each(of.file.elements)].some((el) => isRow(el) || el.text_key === HINT), of.name).toBe(false);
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
      if (JSON.stringify(pane.box) !== JSON.stringify(was.box)) misses.push(`${what}: the pane's own box moved`);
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
});
