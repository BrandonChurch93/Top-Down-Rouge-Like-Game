// O2051, A MEASURE AND NO CURE (work/OWED.md: "THE SIX LAND BADGES OF KIT 118 ARE DRAWN LARGER THAN CUT ON THE
// IPAD AND BOTH PHONES, AS THE TWO THAT STAND ARE: A ROW UNDER THE KIT'S BUILDER, NOTHING ORDERED"). Asked by the
// kit's builder (his line to me of Dec 10, 2026, 9:54 AM MT: "a test that MEASURES (failing first where it is so,
// no cure by you)"), under the lead's pairing of 9:50 AM MT.
//
// WHAT IS MEASURED. Every carried layout that lays a land badge (a row of the committed register under
// `icon.land_badge.`) is composed in its family's own window, the four judged ones, as the app composes it, and
// the badge is laid in its box as the painter lays it (src/ui/kit-register.ts `lay`: a piece whole, at its own
// shape, as large as the box holds). ITS SCALE is a px of its picture drawn as so many px of the window: over 1
// it is drawn larger than it is cut. The kit's own measure of the page says the same of the two that stand
// (`node pipeline/art/ui_kit.trim.mjs --where icon.land_badge.flame icon.land_badge.tower`, run by me beside this
// file and not by it: that measure reads the composer through vite and is no test of `npm test`, by the kit's
// own tests/world/kit/ui_kit.redrawn.test.ts).
//
// THE SIX no carried layout lays: the Land view's binder is to lay them by code on the seal of the level where a
// land's weapon is found (pipeline/art/ui_kit.mjs LAID_BY_CODE; tests/world/kit/ui_kit.land_badges.test.ts), and
// today "lands 2 to 8 draw Land 1s two badges" (the lead's order of Dec 8, 2026, 4:39 AM MT). PICK (mine, the
// row's own words "as the two that stand"): a badge no layout lays is measured IN THE PLACES OF THOSE THAT STAND,
// every one of them: no line of a carried file says which seal's place a land's badge takes, and each is a
// seal's badge place. Where a carried layout comes to lay one itself, it is measured where it lies, like the two.
//
// THE CLAUSE THAT FAILED UNTIL KIT 176 (an expected fail, counted in tests/tools/skips.list.ts): "no land badge is
// drawn larger than it is cut in a judged window", by the kit's own rule of a picture made anew (the lead's ruling
// of Dec 5, 2026, 5:03 AM MT, as pipeline/art/ui_kit.trim.mjs carries it: such a picture is made "so that the new
// picture is itself drawn soft in no judged window"). The cure was the kit's builder's and the lead's, "nothing
// ordered".
//
// THE KIT'S BUILDER'S RULING ON THE ROW (rule 24; KIT 147, KIT 163 and KIT 176, Dec 12, 2026): THE BADGES STAND AS
// DRAWN. The same ruling of the lead has a bar, its (c): a picture a judged window draws at ONE AND A HALF TIMES
// ITS CUT OR MORE is owed a larger cut; everything under it stands (`OWED_LARGER_AT` of pipeline/art/ui_kit.trim.mjs).
// The badges are drawn at most 1.222 times their cut (the iPad; printed by the first clause). No larger source of
// them exists: the kept originals of the two that stand are the files' own size, and the six are that coin with a
// weapon's shape laid on it (assets-src/ui-kit/badges/make.py). So the clause is now a plain test AT THE BAR: no
// land badge is drawn at the bar or over in a judged window. It turns red when a badge is cut smaller, or a
// carried file lays one in a box so large that a window draws it at the bar. The first clause still prints every
// scale and says LARGER THAN CUT where it is so: the measure is told as before, and no figure of it is hidden.
//
// No number of the game is typed: the badges' sizes, the boxes and the windows are read by name. No file of the
// kit's or of src is touched by this file.
import { describe, expect, it } from 'vitest';
import { compose } from '../../../src/ui/compose';
import { OWED_LARGER_AT } from '../../../pipeline/art/ui_kit.trim.mjs';
import { COMMITTED, lay, wellOf, type KitRegister, type Piece } from '../../../src/ui/kit-register';
import type { LayoutFile } from '../../../src/ui/layouts';
import { FAMILIES, layoutWindow, referenceInsets, referenceSize } from '../../../src/ui/window-rule';
import type { Family, Rect } from '../../../src/ui/window-rule';
import { nameOf, words } from '../../../src/ui/words';
import { layoutsOf, screenFolders, type Held } from '../../ui/fit/walk';

/** The time the walk of every carried file that names a land badge may take, in ms: each is composed once. A test's patience, not a number of the game. */
const WALK_MS = 240_000;
/** The slack of a sum of floats. A fineness of the test's own. */
const FINE = 1e-9;
/** The row of OWED this file measures, and the names the land badges stand under in the register. */
const ROW = 'O2051';
const BADGES = 'icon.land_badge.';
/** A picture drawn px for px. */
const AS_CUT = 1;
/** The bar: a px of a picture drawn as this many px of a judged window, or more, is owed a larger cut (the lead's ruling of Dec 5, 2026, (c); the kit's name for it). */
const BAR: number = OWED_LARGER_AT;

/** One badge laid in one place. Lengths in px of the family's reference window. */
interface Place { family: Family; file: string; badge: string; box: [number, number]; scale: number; laidBy: 'layout' | 'code' }
interface Walk { places: Place[]; badges: string[]; standing: string[]; byCode: string[]; lost: string[]; beside: number }

/** The scale a piece is drawn at in a box: the painter's own laying; null where it is not laid whole. */
function scaleOf(register: KitRegister, piece: Piece, rect: Rect): number | null {
  const row = register.parts[piece.part];
  const drawn = lay(register, piece, rect);
  if (row === undefined || drawn.kind !== 'whole') return null;
  const wide = row.turned === true ? row.size[1] : row.size[0];
  return drawn.width / wide;
}

function walk(): Walk {
  const register: KitRegister = COMMITTED;
  const badges = Object.keys(register.parts).filter((part) => part.startsWith(BADGES)).sort();
  const out: Walk = { places: [], badges, standing: [], byCode: [], lost: [], beside: 0 };
  const boxes: { family: Family; file: string; piece: Piece; rect: Rect }[] = [];
  const all: Held[] = screenFolders().flatMap((folder) => layoutsOf(folder));
  for (const held of all) {
    if (!JSON.stringify(held.file).includes(BADGES)) continue;
    const family = held.file.shape as Family;
    const name = `${held.screen}/${held.name}`;
    const ref = referenceSize(family);
    const win = { name: null, width: ref.width * ref.pxPerPt, height: ref.height * ref.pxPerPt, deviceScale: ref.pxPerPt, touch: family !== 'computer', insets: referenceInsets(family) };
    const items = compose(held.file as LayoutFile, layoutWindow(win), {
      overScene: false, words, nameOf, deviceScale: win.deviceScale,
      cut: (part: string): boolean => register.parts[part] !== undefined,
      well: (piece: Piece, rect: Rect): Rect => wellOf(register, piece, rect),
    }).items;
    for (const item of items) {
      // A badge beside a line of words is laid by the line's height, not in a box of its own: counted, not measured here.
      if (item.kind === 'text') { if (item.icon?.piece.part.startsWith(BADGES) === true) out.beside += 1; continue; }
      if (item.piece === undefined || !item.piece.part.startsWith(BADGES)) continue;
      const scale = scaleOf(register, item.piece, item.rect);
      if (scale === null) { out.lost.push(`${name}: ${item.piece.part} is not laid whole in its box`); continue; }
      boxes.push({ family, file: name, piece: item.piece, rect: item.rect });
      out.places.push({ family, file: name, badge: item.piece.part, box: [item.rect.width, item.rect.height], scale, laidBy: 'layout' });
    }
  }
  out.standing = badges.filter((badge) => out.places.some((p) => p.badge === badge));
  out.byCode = badges.filter((badge) => !out.standing.includes(badge));
  // THE PICK: a badge no layout lays, in every place of those that stand.
  for (const badge of out.byCode) {
    for (const box of boxes) {
      const scale = scaleOf(register, { ...box.piece, part: badge }, box.rect);
      if (scale === null) { out.lost.push(`${box.file}: ${badge} would not be laid whole in the place of ${box.piece.part}`); continue; }
      out.places.push({ family: box.family, file: box.file, badge, box: [box.rect.width, box.rect.height], scale, laidBy: 'code' });
    }
  }
  return out;
}

describe(`${ROW}: the land badges, how large each is drawn against its cut in the four judged windows`, () => {
  /** The walk, made once by the first clause that asks it, inside that clause's own time limit. */
  let made: Walk | null = null;
  const walked = (): Walk => (made ??= walk());
  const fix = (n: number, places = 3): string => n.toFixed(places);
  const short = (badge: string): string => badge.slice(BADGES.length);

  it('prints the scale by window, badge and box (the figures the row owes), and names every window', () => {
    const read = walked();
    const lines: string[] = [];
    lines.push(`the register holds ${read.badges.length} land badges: ${read.standing.length} a carried layout lays (${read.standing.map(short).join(', ')}), ${read.byCode.length} none lays (${read.byCode.map(short).join(', ')}; measured in the places of those that stand)`);
    for (const family of FAMILIES) {
      const mine = read.places.filter((p) => p.family === family);
      if (mine.length === 0) { lines.push(`${family}: no carried file of this window lays a land badge in a box`); continue; }
      lines.push(`${family} (${referenceSize(family).pxPerPt} px per pt):`);
      for (const laidBy of ['layout', 'code'] as const) {
        const groups = new Map<string, Place[]>();
        for (const p of mine.filter((q) => q.laidBy === laidBy)) { const key = `${fix(p.box[0], 1)} x ${fix(p.box[1], 1)} px`; groups.set(key, [...(groups.get(key) ?? []), p]); }
        for (const [key, group] of [...groups].sort()) {
          const scales = [...new Set(group.map((p) => fix(p.scale)))].sort();
          const names = [...new Set(group.map((p) => short(p.badge)))].sort();
          const cut = [...new Set(group.map((p) => COMMITTED.parts[p.badge]!.size.join(' x ')))].sort();
          lines.push(`  ${laidBy === 'layout' ? 'laid by the carried files' : 'in those places, laid by none today'}: box ${key}, ${group.length} places in ${new Set(group.map((p) => p.file)).size} files (${names.join(', ')}; cut ${cut.join(' and ')} px): SCALE ${scales.join(' and ')}${group.some((p) => p.scale > AS_CUT + FINE) ? ', LARGER THAN CUT' : ', no larger than cut'}`);
        }
      }
    }
    if (read.beside > 0) lines.push(`not measured: ${read.beside} places where a land badge stands beside a line of words`);
    console.log(`${ROW}, MEASURED:\n${lines.join('\n')}`);
    expect(read.lost).toEqual([]);
    expect(read.places.length).toBeGreaterThan(0);
  }, WALK_MS);

  it('finds badges that stand in the carried files and measures each in every window that lays it; a badge no layout lays is cut to the size of one that stands, so the place draws it alike', () => {
    const read = walked();
    expect(read.badges.length).toBeGreaterThan(0);
    expect(read.standing.length).toBeGreaterThan(0);
    for (const badge of read.standing) expect(read.places.some((p) => p.badge === badge && p.laidBy === 'layout'), badge).toBe(true);
    const sizes = read.standing.map((badge) => COMMITTED.parts[badge]!.size.join(' x '));
    for (const badge of read.byCode) {
      expect(sizes, `${badge}: its cut is that of a badge that stands`).toContain(COMMITTED.parts[badge]!.size.join(' x '));
      expect(read.places.some((p) => p.badge === badge && p.laidBy === 'code'), badge).toBe(true);
    }
  }, WALK_MS);

  // UNTIL KIT 176 AN EXPECTED FAIL at "larger than it is cut" (the lead's word of Dec 10, 2026, 10:13 AM MT, sm29: "a
  // plain red cannot ride in a round ... make it an expected fail with a row in the list of skips under the kit
  // builder"; "the owner of the cure takes the mark and the row of tests/tools/skips.list.ts out"). The kit's
  // builder ruled that the badges stand under the lead's bar (the head of this file): the clause is a plain test
  // at the bar, and its row is out of the list.
  it('no land badge is drawn at the bar or over in a judged window (the lead\'s bar of a picture owed a larger cut, by the kit\'s name; O2051 ruled by the kit\'s builder: under it the badges stand as drawn)', () => {
    const read = walked();
    expect(BAR).toBeGreaterThan(AS_CUT);
    expect(read.places.length).toBeGreaterThan(0);
    const faults: string[] = [];
    for (const family of FAMILIES) {
      for (const laidBy of ['layout', 'code'] as const) {
        const over = read.places.filter((p) => p.family === family && p.laidBy === laidBy && p.scale > BAR - FINE);
        if (over.length === 0) continue;
        const most = over.reduce((a, p) => (p.scale > a.scale ? p : a));
        faults.push(`${family}: ${[...new Set(over.map((p) => short(p.badge)))].sort().join(', ')} ${laidBy === 'layout' ? 'drawn' : 'would be drawn in the places of those that stand'} at the bar of ${fix(BAR)} or over in ${over.length} places, at most ${fix(most.scale)} of its cut (${short(most.badge)}, cut ${COMMITTED.parts[most.badge]!.size.join(' x ')} px, in a box ${fix(most.box[0], 1)} x ${fix(most.box[1], 1)} px of ${most.file})`);
      }
    }
    expect(faults).toEqual([]);
  }, WALK_MS);
});
