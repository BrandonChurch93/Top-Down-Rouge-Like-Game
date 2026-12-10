// WHERE THE GAME BRINGS A MAP TO A LAND (the World Map of the phones; the builder's word of Dec 10, 2026, 4:08 AM
// MT: "the red is tests/ui/map-brought-place.test.ts, ONE new file, the carried files' own places the witnesses,
// no number typed; the soft end of a map is dropped, by the plan's three lines").
//
// THE PLAN'S LINES:
//   - game-plan/LEAD-RULINGS.md l.660 (LR501): "on the upright phone, where the game brings the map to a land,
//     neither edge of the window falls in another land's plaque or count"; "Sideways phone: one row that pans,
//     with its own bar"; "A land is always picked".
//   - research/round7/compose/screens/world_map.py l.440, `offset`: "How far the map is moved (across, down): to
//     its end; or not at all on an axis while land i's site lies wholly in the window there; or so far that land
//     i lies in the middle of the window. So a tap on a land in view never shifts the map."
//   - the same file l.463, `_column_place`: "the nearest place to `at` (the land in the middle of the window) at
//     which the land in hand is whole in view (its plaque, its count, its flag and the knight's place) and
//     neither the window's top nor its foot falls in another land's plaque or count".
//   - src/ui/layouts/world_map/realm_save_a_upright_phone.json, `proposals`: "A tap on a land in view does not
//     move the map; the map moves only to bring a focused or newly opened land into view."
//
// THE WITNESSES are the carried files themselves: a file whose window of lands names its own place (`scroll`,
// `scroll_x`: research/round7/compose/SCHEMA.md l.154 to l.156) with the land PICKED whole in view there was laid
// by the plan's own rule, so the game, opening that file, must stand its map at that place. A file whose picked
// land is out of view at its own place was moved by hand (the `scrolled` moment) and is no witness: printed.
//
// BEFORE THE GREEN the game moved a map the least that showed the PLAQUE alone whole (src/ui/compose.ts, a
// control's `reach`): flush on the window's foot, its flag and the knight out of sight under it, and the
// window's top through the plaque of a land above.
//
// NOT ASKED HERE:
//   - the way DOWN of a map that moves both ways (the iPad at Text size 150%), which the plan rules by other
//     words (world_map.py l.451 to l.459: the least move, and the first row out of view) that ask numbers no
//     file of the game carries: printed where met;
//   - the CLEARANCE of the plan's tool (world_map.py l.82, PAST_EDGE: on the upright phone the window's top
//     stands that far under the foot of the plaque above, "no hairline shows there"): a number no file of the
//     game carries (the builder's word of Dec 10, 2026, 4:15 AM MT: "no number ... a row for the keeper, not a
//     constant in compose.ts"). So a place is asked to lie nearer to the file's own than the shape's least gap
//     (src/data/ui/rules.json shapes.<shape>.gap_min, read), not to be it; and (his word of 4:27 AM MT) a thing
//     may be WHOLE at one of the two places and CUT at the other, by no more than the two lie apart, each
//     printed with what shows of it; never hidden at one and in view at the other; and never a plaque, which
//     is a land's words and its count (LR501).
//
// No number of the game is typed here: every place and every length is read from a carried file.
import './fit/limit-files';
import { describe, expect, it } from 'vitest';
import rules from '../../src/data/ui/rules.json';
import { ACROSS, compose } from '../../src/ui/compose';
import type { Composed, Control, Scroll } from '../../src/ui/compose';
import type { LayoutElement, LayoutFile } from '../../src/ui/layouts';
import { layoutWindow, referenceInsets, referenceSize } from '../../src/ui/window-rule';
import type { Family } from '../../src/ui/window-rule';
import { nameOf, words } from '../../src/ui/words';
import { openedAt, placesFor } from '../../src/app/inputs/lists';
import { screens as MAP_SCREENS } from '../../src/ui/binders/world_map';
import { READS_FILES_MS } from './fit/patience';
import { everyElement, layoutsOf } from './fit/walk';

/** This test's own time limit: it reads every carried file from the disk and composes each map many times over. */
const MAP_PLACE_MS = READS_FILES_MS;
/** Less than this of a layout unit is the arithmetic's own. */
const NEAR = 1e-6;
/** The names the carried files give a land's parts (src/ui/binders/world_map.ts reads the same). */
const PLAQUE = 'plaque ';
const FLAG = 'flag ';

function composedIn(file: LayoutFile, scroll: Record<string, number> = {}): Composed {
  const family = file.shape as Family;
  const ref = referenceSize(family);
  const win = { name: null, width: ref.width * ref.pxPerPt, height: ref.height * ref.pxPerPt, deviceScale: ref.pxPerPt, touch: family !== 'computer', insets: referenceInsets(family) };
  return compose(file, layoutWindow(win), { overScene: false, words, nameOf, deviceScale: win.deviceScale, scroll });
}

/** One way a window of a file moves by the file's own word, as the composer laid it. */
interface Way {
  axis: 'x' | 'y';
  /** How far the window can move, and how much it shows, in the file's units. */
  units: number; room: number;
  /** The file's own place this way, in its units; not there where the file names none. */
  own: number | undefined;
  /** The name the place is kept under, and the pixels of a unit of the window that keeps it. */
  key: string; keyUnit: number;
}
const startOf = (el: LayoutElement, axis: 'x' | 'y'): number => el.box![axis === 'x' ? 0 : 1]!;
const sizeOf = (el: LayoutElement, axis: 'x' | 'y'): number => el.box![axis === 'x' ? 2 : 3]!;

/** The Scroll of one way of a window, in a composed screen. */
function scrollOf(out: Composed, el: LayoutElement, axis: 'x' | 'y'): Scroll | undefined {
  return out.scrolls.find((sc) => sc.place === true && (sc.axis === 'x') === (axis === 'x') && (sc.name === el.name || sc.name === `${el.name}${ACROSS}`));
}
/** The ways a window moves, as the composer laid it at rest; none for a window that does not move. */
function waysOf(out: Composed, el: LayoutElement): Way[] {
  const ways: Way[] = [];
  for (const axis of ['y', 'x'] as const) {
    const content = axis === 'y' ? el.content_h : el.content_w;
    const sc = scrollOf(out, el, axis);
    if (content === undefined || sc === undefined) continue;
    const units = content - sizeOf(el, axis);
    const key = sc.lead ?? sc.name;
    const keeper = out.scrolls.find((other) => other.name === key)!;
    ways.push({ axis, units, room: sizeOf(el, axis), own: axis === 'y' ? el.scroll : el.scroll_x, key, keyUnit: keeper.over / units });
  }
  return ways;
}
/** Where a window stands one way in a composed screen, in the file's units. */
function standsAt(out: Composed, el: LayoutElement, way: Way): number {
  const sc = scrollOf(out, el, way.axis)!;
  return sc.at / (sc.over / way.units);
}
/** What a window shows of a thing laid in it, one way, with the window at `place`: all of it, a part, or nothing. */
function shown(thing: LayoutElement, way: Way, place: number): 'whole' | 'cut' | 'hidden' {
  const from = startOf(thing, way.axis) - place;
  const to = from + sizeOf(thing, way.axis);
  if (to <= NEAR || from >= way.room - NEAR) return 'hidden';
  return from >= -NEAR && to <= way.room + NEAR ? 'whole' : 'cut';
}
/** An edge of the window (at `place` or a window further) falls inside a thing: more than the arithmetic's own from both its ends. */
const fallsIn = (thing: LayoutElement, way: Way, edge: number): boolean => edge > startOf(thing, way.axis) + NEAR && edge < startOf(thing, way.axis) + sizeOf(thing, way.axis) - NEAR;

/**
 * The least gap of a shape, in the layout's units (src/data/ui/rules.json shapes.<shape>.gap_min, read): on the
 * upright phone a plaque's foot and its flag's top stand that far apart, so two places nearer than that stand
 * the window's edges in the same gaps of the column.
 */
const leastGap = (file: LayoutFile): number => (rules.shapes as unknown as Record<string, { gap_min: number }>)[file.shape]!.gap_min;
/** How much of a thing a window shows, one way, with the window at `place`, in the file's units. */
function showsOf(thing: LayoutElement, way: Way, place: number): number {
  const from = startOf(thing, way.axis) - place;
  return Math.max(0, Math.min(from + sizeOf(thing, way.axis), way.room) - Math.max(from, 0));
}

/**
 * A window of a file that moves by the file's own word and holds controls: a map with its lands. The files are
 * those of the screens the World Map's binder binds (src/ui/binders/world_map.ts `screens`): a row of chips
 * that pans is no map, and the plan gives it other words (game-plan/rulings/LR489.md l.456).
 */
interface MapOf { screen: string; name: string; file: LayoutFile; el: LayoutElement; rest: Composed; ways: Way[]; lands: Control[] }
function mapsOf(): MapOf[] {
  const maps: MapOf[] = [];
  for (const screen of MAP_SCREENS) {
    for (const { name, file } of layoutsOf(screen)) {
      const windows = everyElement(file).map(({ el }) => el).filter((el) => (el.content_h !== undefined || el.content_w !== undefined) && (el.children ?? []).length > 0);
      if (windows.length === 0) continue;
      const rest = composedIn(file);
      for (const el of windows) {
        const ways = waysOf(rest, el);
        const lands = rest.controls.filter((c) => c.list !== undefined && ways.some((w) => w.key === c.list) && (el.children ?? []).some((child) => child.name === c.name));
        if (ways.length > 0 && lands.length > 0) maps.push({ screen, name, file, el, rest, ways, lands });
      }
    }
  }
  return maps;
}
const childOf = (map: MapOf, name: string): LayoutElement => (map.el.children ?? []).find((child) => child.name === name)!;
/** The places of a map as the game keeps them (`options.scroll`), for a place in the file's units each way. */
const keptAt = (map: MapOf, place: (way: Way) => number): Record<string, number> => Object.fromEntries(map.ways.map((way) => [way.key, place(way) * way.keyUnit]));
/** A map that moves both ways: its way down is ruled by the plan's other words (this file's head) and is not asked here. */
const asked = (map: MapOf, way: Way): boolean => !(map.ways.length > 1 && way.axis === 'y');

describe('the game stands a map where the plan\'s own files stand it (LR501; world_map.py `offset`, `_column_place`)', () => {
  it('a file that names its map\'s own place with the picked land whole in view there: the game, opening it, stands the map nearer to that place than the shape\'s least gap; no thing of the map is hidden at one of the two places and in view at the other; a thing whole at one and cut at the other is no plaque and is cut by no more than the two places lie apart', () => {
    const maps = mapsOf().filter((map) => map.ways.some((way) => way.own !== undefined));
    const wrong: string[] = [];
    const left: string[] = [];
    const byHand: string[] = [];
    const slivers: string[] = [];
    let witnesses = 0;
    for (const map of maps) {
      const picked = map.lands.filter((c) => c.picked === true);
      const own = composedIn(map.file, keptAt(map, (way) => way.own ?? 0));
      const inView = picked.length > 0 && picked.every((c) => map.ways.every((way) => shown(childOf(map, c.name), way, standsAt(own, map.el, way)) === 'whole'));
      if (!inView) { byHand.push(`${map.name} (${picked.map((c) => c.name).join(', ') || 'no land picked'})`); continue; }
      witnesses++;
      const game = composedIn(map.file, openedAt(map.rest.controls, map.rest.scrolls, {}) ?? {});
      for (const way of map.ways) {
        const file = standsAt(own, map.el, way);
        const here = standsAt(game, map.el, way);
        const apart = Math.abs(file - here);
        const faults: string[] = [];
        if (apart >= leastGap(map.file)) faults.push(`${apart} apart, the shape's least gap ${leastGap(map.file)}`);
        for (const thing of map.el.children ?? []) {
          const [inFile, inGame] = [shown(thing, way, file), shown(thing, way, here)];
          if (inFile === inGame) continue;
          const told = `${thing.name}: ${inFile} in the file, ${inGame} in the game (${showsOf(thing, way, file)} and ${showsOf(thing, way, here)} of ${sizeOf(thing, way.axis)} show)`;
          // Whole at one place and cut at the other: a thing that is no plaque, and what the window cuts off it is
          // no more than the two places lie apart (so less than the shape's least gap, by the bound above). A
          // plaque is a land's words and its count, and no edge falls in it (LR501): shown unlike, it is a fault.
          const cutOff = sizeOf(thing, way.axis) - Math.min(showsOf(thing, way, file), showsOf(thing, way, here));
          const sliver = inFile !== 'hidden' && inGame !== 'hidden' && !thing.name.startsWith(PLAQUE) && cutOff <= apart + NEAR;
          if (!sliver) faults.push(told);
          else if (asked(map, way)) slivers.push(`${map.name}, ${told}`);
        }
        if (faults.length > 0) (asked(map, way) ? wrong : left).push(`${map.name}, ${way.axis === 'y' ? 'down' : 'across'}: the file ${file}, the game ${here}; ${faults.join('; ')}`);
      }
    }
    console.log(`map-brought-place: ${maps.length} files name their map's own place; ${witnesses} are witnesses; moved by hand, no witness: ${byHand.join('; ') || 'none'}; not asked (a map that moves both ways, its way down): ${left.join(' | ') || 'none'}; whole at one place and cut at the other, by less than the two lie apart (the clearance no file carries, this file's head): ${slivers.join(' | ') || 'none'}`);
    expect(witnesses).toBeGreaterThan(0);
    expect(wrong).toEqual([]);
  }, MAP_PLACE_MS);
});

/** The plaques of a map: the lands' own controls, by the name the files give them. */
const plaquesOf = (map: MapOf): LayoutElement[] => (map.el.children ?? []).filter((child) => child.name.startsWith(PLAQUE) && map.lands.some((c) => c.name === child.name));
/** A column: a map that moves up and down alone and whose plaques stand one under another, none beside another (the upright phone's). */
function isColumn(map: MapOf): boolean {
  if (map.ways.length !== 1 || map.ways[0]!.axis !== 'y') return false;
  const plaques = plaquesOf(map);
  return plaques.length > 1 && plaques.every((a) => plaques.every((b) => a === b || startOf(a, 'y') + sizeOf(a, 'y') <= startOf(b, 'y') + NEAR || startOf(b, 'y') + sizeOf(b, 'y') <= startOf(a, 'y') + NEAR));
}

describe('a column of lands, brought to a land (LR501: "on the upright phone, where the game brings the map to a land")', () => {
  it('every land of every such file, brought from the map\'s rest: its plaque, its flag and its pole whole in the window; neither edge of the window in another land\'s plaque; and the land once in view moves the map no further', () => {
    const maps = mapsOf().filter(isColumn);
    const wrong: string[] = [];
    let places = 0;
    let moved = 0;
    let atEnd = 0;
    for (const map of maps) {
      const way = map.ways[0]!;
      const plaques = plaquesOf(map);
      for (const plaque of plaques) {
        const land = map.lands.find((c) => c.name === plaque.name)!;
        const code = plaque.name.slice(PLAQUE.length);
        const site = (map.el.children ?? []).filter((child) => (child.name.startsWith(PLAQUE) || child.name.startsWith(FLAG)) && child.name.split(' ').includes(code));
        const there = composedIn(map.file, placesFor(land, {}) ?? {});
        const at = standsAt(there, map.el, way);
        places++;
        const cut = site.filter((thing) => shown(thing, way, at) !== 'whole').map((thing) => `${thing.name} ${shown(thing, way, at)}`);
        if (cut.length > 0) wrong.push(`${map.name}, ${land.name}, the map at ${at}: ${cut.join(', ')}`);
        const again = there.controls.find((c) => c.name === land.name);
        if (again?.reach !== undefined) wrong.push(`${map.name}, ${land.name}, the map at ${at}: the land in hand moves it on to ${again.reach / way.keyUnit}`);
        // The map's two ends are where a drag leaves it, and the game can bring it no further: the plan's words are of a place between them.
        if (at <= NEAR) continue;
        moved++;
        if (at >= way.units - NEAR) { atEnd++; continue; }
        for (const other of plaques) {
          if (other === plaque) continue;
          for (const [edge, word] of [[at, 'top'], [at + way.room, 'foot']] as const) {
            if (fallsIn(other, way, edge)) wrong.push(`${map.name}, ${land.name}, the map at ${at}: the window's ${word} falls ${edge - startOf(other, way.axis)} of ${sizeOf(other, way.axis)} down ${other.name}`);
          }
        }
      }
    }
    console.log(`map-brought-place: ${maps.length} files hold a column of lands (${[...new Set(maps.map((map) => map.file.shape))].join(', ')}), ${places} lands brought, ${moved} of them move the map, ${atEnd} of those to its end; ${wrong.length} wrong`);
    expect(places).toBeGreaterThan(0);
    expect(moved).toBeGreaterThan(atEnd);
    expect(wrong).toEqual([]);
  }, MAP_PLACE_MS);
});
