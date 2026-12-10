// THE FOUND WEAPON ONCE IT IS REVEALED: THE SEAL'S ICON AND THE NAMED ROW (the lead's order of Dec 8, 2026,
// 11:41 AM MT: "found_named and the seals icon of LR418, on the fact the app builder hands the Land view
// (LandView.revealed, O2049)").
// THE PLAN, as it stands. game-plan/LEAD-RULINGS.md l.541, LR418: "Once the weapon of a level is revealed, the
// dark shape on that level's seal becomes the weapon's own icon and stays, bought or not. In the Level Panel
// `menu.land.found_hint` gives way to `Found here: {weapon}` (new key `menu.land.found_named`, 312/16/2)."
// game-plan/GAME-PLAN-text.md l.431, `menu.land.found_named`: "Takes the place of `menu.land.found_hint` once
// the level's weapon is revealed"; l.430: "A found weapon is told by this row with the seal's badge, then by
// `menu.land.found_named` once revealed, on every level that holds one".
// THE FAULT: the view carries the fact since O2049 (`LandView.revealed`) and the binder binds nothing to it: a
// level whose weapon the player has revealed still says a weapon can be found on it and its seal still wears
// the dark shape.
// HOW THE ICON IS LAID: no carried file holds the revealed case (the planning's moment `found_mark_revealed`
// was never drawn); the planning's module lays it so (research/round7/compose/screens/land_view.py `badge`):
// the kit's gold plate with the weapon's own picture in its middle, at a share of the plate; the row
// (`_found`): the badge directly before the words, the two centred together. The share, the plate and the
// room are the made table's (src/ui/binders/g2/level-panel.json `found`, pipeline/compose/panel_rules.py).
// WHAT IS READ: every carried file of the Land view, every level of the rules' own reveal schedule
// (src/sim/cards/pool.ts, exact-rules E1), open and won. No level, land, weapon or word is typed here.
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { levels } from '../../../src/data/index';
import { REVEAL_SCHEDULE } from '../../../src/sim/cards/pool';
import { each, kids, named } from '../../../src/ui/bind';
import { levelName } from '../../../src/ui/binders/g2/account';
import rulesOf from '../../../src/ui/binders/g2/level-panel.json';
import { bind, momentOf, screens } from '../../../src/ui/binders/land_view';
import type { LandView } from '../../../src/ui/binders/land_view';
import { ITEM_IDS, itemAddress, itemOf } from '../../../src/ui/item-art';
import type { LayoutElement } from '../../../src/ui/layouts';
import { linesTold } from '../../../src/ui/line-break';
import { needOf, widths, wordWidth } from '../../../src/ui/own-words';
import { hasWords, nameOf, words } from '../../../src/ui/words';
import { G2_READS_FILES_MS, artsTold, boundOf, carried, said } from './g2-kit';
import type { Carried } from './g2-kit';

// The time limit of every test of this file, by its name (tests/ui/binders/g2-kit.ts; the lead's rule 1 of Dec 4, 2026, 1:22 AM MT).
vi.setConfig({ testTimeout: G2_READS_FILES_MS });

const SCREEN = screens[0];
const FILES = carried(SCREEN);
const NONE = [].length;
const ONE = [SCREEN].length;
const TWO = ONE + ONE;
const HALF = ONE / TWO;
const [LEFT, TOP, WIDE, TALL] = [NONE, ONE, TWO, TWO + ONE];
const ROWS = 'level panel rows';
const LINE = 'found weapon line';
const BADGE = 'found weapon badge';
const HINT = 'menu.land.found_hint';
const NAMED = 'menu.land.found_named';
const BLANK = 'weapon';
const SITE = fileURLToPath(new URL('../../../public/', import.meta.url));

/** The made table's figures of the revealed badge and of the row (pipeline/compose/panel_rules.py). */
interface Found { plate: string; share: number; fit: string; more: number }
const RULES = rulesOf as unknown as { found?: Found; shapes: Record<string, Record<string, { pad: number }>> };
const FOUND = RULES.found;
const padOf = (of: Carried): number => RULES.shapes[of.file.shape]![String(of.file.text_scale)]!.pad;

type Boxed = LayoutElement & { box: number[] };
const footOf = (el: Boxed): number => el.box[TOP]! + el.box[TALL]!;
const rightOf = (el: Boxed): number => el.box[LEFT]! + el.box[WIDE]!;
const midOf = (el: Boxed): number => el.box[TOP]! + el.box[TALL]! / TWO;
const paneOf = (elements: LayoutElement[]): Boxed => named(elements, ROWS) as Boxed;
const rowOf = (elements: LayoutElement[]): { line: Boxed; badge: Boxed } => ({ line: named(kids(paneOf(elements)), LINE) as Boxed, badge: named(kids(paneOf(elements)), BADGE) as Boxed });
const sealBadge = (elements: LayoutElement[], level: number): Boxed | undefined => [...each(elements)].find((el) => el.name === `seal ${level} badge`) as Boxed | undefined;
/** The weapon a badge shows by its own picture, or null where it shows none. */
const shownOn = (badge: LayoutElement | undefined): string | null => {
  const picture = badge === undefined ? undefined : kids(badge).find((k) => k.picture !== undefined)?.picture;
  return picture === undefined ? null : itemOf(picture);
};
const shownEls = (elements: LayoutElement[]): LayoutElement[] => [...each(elements)].filter((el) => el.hidden !== true);

/** The two states a level whose weapon is revealed can stand in: the reveal is written in a ride of the level (exact-rules E3). */
const STANDS = {
  open: (all: number[], level: number): number[] => all.filter((n) => n < level),
  won: (all: number[], level: number): number[] => all.filter((n) => n <= level),
} as const;
type Stand = keyof typeof STANDS;

interface Lent { land: string; all: number[]; level: number; weapon: string }
/** Every level the schedule lends a weapon on, with its land's levels. */
const LENT: Lent[] = levels.flatMap((land) => {
  const all = land.levels.map((l) => l.level);
  return all.flatMap((level) => {
    const row = REVEAL_SCHEDULE.find((r) => String(r.level) === levelName(land.code!, level));
    return row === undefined ? [] : [{ land: land.code!, all, level, weapon: String(row.weapon) }];
  });
});

interface Laid extends Lent { of: Carried; stand: Stand; what: string; elements: LayoutElement[]; dark: LayoutElement[] }
const LAID: Laid[] = [];

describe('the found weapon once it is revealed: the seal\'s icon and the named row (LR418)', () => {
  // The hook's own time limit, by its name (the lead's ruling of Dec 9, 2026, 3:57 AM MT: "Every beforeAll of
  // tests/ui/binders that READS THE CARRIED FILES carries the named limit G2_READS_FILES_MS as its second argument"):
  // it binds the carried files, as the tests do.
  beforeAll(async () => {
    await widths();
    for (const lent of LENT) {
      for (const stand of Object.keys(STANDS) as Stand[]) {
        const dark: LandView = { gold: NONE, land: lent.land, level: lent.level, cleared: STANDS[stand](lent.all, lent.level) };
        const view: LandView = { ...dark, revealed: [lent.weapon] };
        for (const of of FILES.filter((f) => f.moment === momentOf(view))) {
          LAID.push({ ...lent, of, stand, what: `${of.name}, ${lent.land} level ${lent.level} ${stand}`, elements: boundOf(bind, SCREEN, of, view), dark: boundOf(bind, SCREEN, of, dark) });
        }
      }
    }
  }, G2_READS_FILES_MS);

  it('reads the plan\'s words of the named row with their blank, the made figures of the revealed badge, and every level of the schedule open and won on a file of each window at each Text size; each weapon has a picture of the site', () => {
    expect(hasWords(NAMED)).toBe(true);
    expect(words(NAMED)).toContain(`{${BLANK}}`);
    expect(FOUND, 'the made table names the revealed badge').toBeDefined();
    expect(LENT.length).toBe(REVEAL_SCHEDULE.length);
    expect(LENT.length).toBeGreaterThan(NONE);
    const windows = new Set(FILES.map((f) => `${f.family}${f.size}`)).size;
    expect(LAID.length).toBe(LENT.length * Object.keys(STANDS).length * windows);
    // A view that reveals nothing moves no moment: the same files as the dark row's.
    for (const { land, level, all, weapon } of LENT) {
      for (const stand of Object.keys(STANDS) as Stand[]) {
        const dark: LandView = { gold: NONE, land, level, cleared: STANDS[stand](all, level) };
        expect(momentOf({ ...dark, revealed: [weapon] })).toBe(momentOf(dark));
      }
      expect(ITEM_IDS.has(weapon), weapon).toBe(true);
      expect(existsSync(`${SITE}${itemAddress(weapon)}`), itemAddress(weapon)).toBe(true);
    }
  });

  it('the row says the plan\'s words with the weapon\'s own name, no brace left open, and the hint stands nowhere on the screen', () => {
    const misses: string[] = [];
    for (const { what, weapon, elements } of LAID) {
      const { line } = rowOf(elements);
      const want = words(NAMED, { [BLANK]: nameOf(weapon) });
      if (line.hidden === true) misses.push(`${what}: the row is hidden`);
      if (line.text_key !== NAMED || said(line) !== want) misses.push(`${what}: the row says "${said(line)}" for "${want}"`);
      if (/[{}]/.test(said(line))) misses.push(`${what}: a brace stands open`);
      if (shownEls(elements).some((el) => el.text_key === HINT)) misses.push(`${what}: the hint still stands`);
    }
    expect(misses.slice(NONE, TWO + TWO), `${misses.length} of ${LAID.length}`).toEqual([]);
  });

  it('the seal of the level bears the weapon\'s own icon and no dark shape: the kit\'s plate, the weapon\'s picture whole in its middle at the made share, and the screen as composed tells the picture\'s file of the site', () => {
    const misses: string[] = [];
    for (const { what, of, level, weapon, elements, dark } of LAID) {
      const [badge, was] = [sealBadge(elements, level), sealBadge(dark, level)];
      if (was?.icon === undefined) misses.push(`${what}: the dark seal bears no dark shape to begin with`);
      if (badge === undefined) { misses.push(`${what}: the seal bears no badge`); continue; }
      if (badge.icon !== undefined) misses.push(`${what}: the seal still wears the dark shape ${badge.icon}`);
      if (shownOn(badge) !== weapon) { misses.push(`${what}: the seal shows ${shownOn(badge)} for ${weapon}`); continue; }
      if (badge.part !== FOUND?.plate) misses.push(`${what}: the badge's plate is ${badge.part}`);
      // The badge stands where the dark shape stood, as large.
      if (was !== undefined && JSON.stringify(badge.box) !== JSON.stringify(was.box)) misses.push(`${what}: the badge stands at ${badge.box} for ${was.box}`);
      const picture = kids(badge).find((k) => k.picture !== undefined) as Boxed;
      if (picture.fit !== FOUND?.fit) misses.push(`${what}: the picture lies ${picture.fit}`);
      const [w, h] = [picture.box[WIDE]!, picture.box[TALL]!];
      if (Math.abs(w - badge.box[WIDE]! * (FOUND?.share ?? NONE)) > HALF || Math.abs(h - badge.box[TALL]! * (FOUND?.share ?? NONE)) > HALF) misses.push(`${what}: the picture is ${w} by ${h} in a plate of ${badge.box[WIDE]}`);
      if (Math.abs(picture.box[LEFT]! + w / TWO - badge.box[WIDE]! / TWO) > HALF / TWO || Math.abs(picture.box[TOP]! + h / TWO - badge.box[TALL]! / TWO) > HALF / TWO) misses.push(`${what}: the picture is not in the plate's middle`);
      if (!artsTold(of.file, elements).includes(itemAddress(weapon))) misses.push(`${what}: the composed screen does not tell ${itemAddress(weapon)}`);
    }
    expect(misses.slice(NONE, TWO + TWO), `${misses.length} of ${LAID.length}`).toEqual([]);
  });

  it('the row\'s badge is the seal\'s badge (GAME-PLAN-text.md l.430): the same plate with the same picture', () => {
    const misses: string[] = [];
    for (const { what, level, weapon, elements } of LAID) {
      const [seal, { badge }] = [sealBadge(elements, level), rowOf(elements)];
      if (badge.hidden === true || badge.icon !== undefined || shownOn(badge) !== weapon || badge.part !== seal?.part) misses.push(`${what}: the row's badge shows ${badge.icon ?? shownOn(badge)} on ${badge.part}; the seal's ${shownOn(seal)} on ${seal?.part}`);
    }
    expect(misses.slice(NONE, TWO + TWO), `${misses.length} of ${LAID.length}`).toEqual([]);
  });

  it('the icon is the level\'s own and stays: in a land of two found weapons with one revealed, the other level keeps the hint and its dark shape, and its panel shows the revealed level\'s seal with the weapon\'s own icon', () => {
    const lands = [...new Set(LENT.map((l) => l.land))].filter((land) => LENT.filter((l) => l.land === land).length > ONE);
    expect(lands.length).toBeGreaterThan(NONE);
    const misses: string[] = [];
    let read = NONE;
    for (const land of lands) {
      const [a, b] = LENT.filter((l) => l.land === land);
      for (const [shown, other] of [[a!, b!], [b!, a!]] as const) {
        // The other level's panel, both levels won, the shown one's weapon revealed alone.
        const view: LandView = { gold: NONE, land, level: other.level, cleared: other.all.filter((n) => n <= Math.max(shown.level, other.level)), revealed: [shown.weapon] };
        for (const of of FILES.filter((f) => f.moment === momentOf(view))) {
          read += ONE;
          const elements = boundOf(bind, SCREEN, of, view);
          const what = `${of.name}, ${land} level ${other.level} with ${shown.weapon} revealed`;
          const { line, badge } = rowOf(elements);
          if (line.text_key !== HINT || badge.icon === undefined) misses.push(`${what}: the row says "${said(line)}"`);
          if (sealBadge(elements, other.level)?.icon === undefined) misses.push(`${what}: the level's own seal lost its dark shape`);
          if (shownOn(sealBadge(elements, shown.level)) !== shown.weapon) misses.push(`${what}: the seal of level ${shown.level} shows ${shownOn(sealBadge(elements, shown.level))}`);
        }
      }
    }
    expect(read).toBeGreaterThan(NONE);
    expect(misses.slice(NONE, TWO + TWO), `${misses.length} of ${read}`).toEqual([]);
  });

  it('a view that names nothing revealed, or a weapon of another land alone, is laid as the view with no such key', () => {
    let read = NONE;
    for (const lent of LENT) {
      const elsewhere = LENT.find((l) => l.land !== lent.land)!;
      const dark: LandView = { gold: NONE, land: lent.land, level: lent.level, cleared: STANDS.open(lent.all, lent.level) };
      for (const of of FILES.filter((f) => f.moment === momentOf(dark))) {
        read += ONE;
        const was = JSON.stringify(boundOf(bind, SCREEN, of, dark));
        expect(JSON.stringify(boundOf(bind, SCREEN, of, { ...dark, revealed: [] })), `${of.name}, ${lent.land} level ${lent.level}: none revealed`).toBe(was);
        expect(JSON.stringify(boundOf(bind, SCREEN, of, { ...dark, revealed: [elsewhere.weapon] })), `${of.name}, ${lent.land} level ${lent.level}: ${elsewhere.weapon} revealed`).toBe(was);
      }
    }
    expect(read).toBeGreaterThan(NONE);
  });

  it('the named row is laid to its own words: the line holds the lines its words take and is as high as they are, the badge stands in the row\'s middle directly before the widest line of the words with the made room between, inside the pane, and nothing shown begins over the row\'s foot', () => {
    const misses: string[] = [];
    let [oneLine, manyLines] = [NONE, NONE];
    for (const { what, of, elements } of LAID) {
      const pane = paneOf(elements);
      const { line, badge } = rowOf(elements);
      const need = needOf(line, of.file);
      if (need === null) { misses.push(`${what}: the line's words are not measured`); continue; }
      if ((line.lines ?? ONE) !== need.lines) misses.push(`${what}: the line is laid for ${line.lines ?? ONE} lines, its words take ${need.lines}`);
      if (line.box[TALL]! < need.height - HALF / TWO) misses.push(`${what}: the line is ${line.box[TALL]} high for words of ${need.height}`);
      if (Math.abs(midOf(badge) - midOf(line)) > HALF) misses.push(`${what}: the badge's middle stands at ${midOf(badge)}, the line's at ${midOf(line)}`);
      if (badge.box[LEFT]! < NONE || rightOf(line) > pane.box[WIDE]! + HALF / TWO) misses.push(`${what}: the row stands out of its pane`);
      // The words stand centred in their box, each line of them: the widest line's own left edge, and the badge
      // directly before it by the made room (the box of the words itself reaches under the badge, as composed).
      const pad = padOf(of);
      const told = linesTold(line, of.file, said(line)) ?? [said(line)];
      if (told.length !== need.lines) misses.push(`${what}: ${told.length} lines told for ${need.lines} counted`);
      if (told.length === ONE) oneLine += ONE; else manyLines += ONE;
      const widest = Math.max(...told.map((one) => wordWidth(line, of.file, one) ?? NONE));
      const room = line.box[LEFT]! + line.box[WIDE]! / TWO - widest / TWO - rightOf(badge);
      if (room < pad - HALF || room > pad + (FOUND?.more ?? NONE) + ONE) misses.push(`${what}: ${room} between the badge and the words for ${pad}`);
      const foot = Math.max(footOf(line), footOf(badge));
      const top = Math.min(line.box[TOP]!, badge.box[TOP]!);
      const under = (kids(pane) as Boxed[]).filter((k) => k.box !== undefined && k.hidden !== true && k !== line && k !== badge && footOf(k) > top + HALF / TWO && k.box[TOP]! < foot - HALF / TWO && k.box[TOP]! >= top);
      if (under.length > NONE) misses.push(`${what}: ${under[NONE]!.name} begins inside the row`);
    }
    // Both cases are read: a name that stands on one line with the words and one that takes a line more.
    expect(oneLine).toBeGreaterThan(NONE);
    expect(manyLines).toBeGreaterThan(NONE);
    expect(misses.slice(NONE, TWO + TWO), `${misses.length} of ${LAID.length}`).toEqual([]);
  });
});
