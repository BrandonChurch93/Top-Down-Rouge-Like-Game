// THE GOLD'S LINES IN THE FIRST VIEW OF THE LIST BESIDE THE SUM (row O2520, my own found row of Dec 9, 2026:
// Victory on the sideways phone at Text 150 with chests left unopened; the list at rest showed the GOLD strip
// and ONE line, with bare room over the strip and between the lines).
//
// THE CAUSE, READ. Where the sum stands beside the list (src/ui/binders/results.ts, `sumOutside`, the second
// form), the strip and the gold's lines head the damage's list with the leads the file gave them in its gold
// box. One file (victory_unopened_chests_sideways_phone_t150) lays them loose in a box far higher than the
// list's window: 17 over the strip, 23.5 and 12 under it, 32 and 10.5 between lines whose least gap is 4.
//
// THE RULE HELD HERE: in every carried file of Victory and of Defeat on the sideways phone where the sum stands
// beside the list, bound to an ended ride as the page binds it: WHERE THE WINDOW HAS THE ROOM for what heads
// the list, the strip and the first two of the gold's lines, each no farther from the one before it than the
// lines' own least gap, the first view shows the strip and those two lines whole.
//
// No number of the game is typed: the gaps and the room are the bound page's own.
import '../fit/limit-loop';
import { beforeAll, describe, expect, it } from 'vitest';
import { makeCore, WINDOW_NAMES, toDefeat } from '../../app/helpers';
import { weapons } from '../../../src/data/index';
import { stepHz } from '../../../src/sim/contract/ticks';
import { each, kids } from '../../../src/ui/bind';
import { bind as bindResults, screens } from '../../../src/ui/binders/results';
import { widths } from '../../../src/ui/own-words';
import type { LayoutElement, LayoutFile } from '../../../src/ui/layouts';
import { carried, FAMILIES, G2_READS_FILES_MS, calmOf, inRoomOf } from './g2-kit';

const [, , , SIDEWAYS] = FAMILIES;
const RING = 'defeat_boss_ring';
const ROWS_FORM = 'defeat_standard';
const [Y, H] = [1, 3] as const;
/** Less than this of a unit of the layout is the arithmetic's own. */
const HAIR = 1e-3;
/** The time every weapon is held, the test's own. */
const TEN = '0123456789'.length;
const HELD_S = TEN * TEN * TEN;
const IDS = Object.keys(weapons).sort();
const isRow = (el: LayoutElement): boolean => /^damage row [^,]*$/.test(el.name) && kids(el).length > 0;
const isLine = (el: LayoutElement): boolean => /^line /.test(el.name) && !/ amount$/.test(el.name);
const isPane = (el: LayoutElement): boolean => el.clip === 'y' || el.clip === true;
const isStrip = (el: LayoutElement): boolean => /^strip /.test(el.name);
const isLines = (el: LayoutElement): boolean => kids(el).some(isLine);
const seen = (el: LayoutElement): boolean => el.hidden !== true && el.box !== undefined;
const footOf = (el: LayoutElement): number => el.box![Y]! + el.box![H]!;

describe('the list beside the sum, at rest', () => {
  beforeAll(async () => { await widths(); });
  it('where the window has the room for the strip and two of the gold\'s lines at the lines\' own least gap, the first view shows them whole', () => {
    const core = makeCore(WINDOW_NAMES[0]!);
    core.act('menu.title.ride');
    core.step();
    toDefeat(core);
    const state = structuredClone(core.state()!);
    const ui = core.ui();
    expect(state.run.end).not.toBeNull();
    const all = screens.flatMap((screen) => carried(screen).map((c) => ({ screen, ...c })));
    const formOf = (family: string, size: string, like: string): LayoutFile | null => all.find((c) => c.moment === inRoomOf(like, ROWS_FORM) && c.family === family && c.size === size)?.file ?? null;
    const faults: string[] = [];
    let [beside, asked] = [0, 0];
    for (const c of all.filter((o) => o.family === SIDEWAYS)) {
      const most = [...each(c.file.elements)].filter(isRow).length;
      const own = structuredClone(state);
      const end = own.run.end!;
      const slot = own.build.weapons[0]!;
      own.stats.damageByWeapon = Object.fromEntries(IDS.slice(0, most).map((id, i) => [id, (most - i) * HELD_S]));
      own.build.weapons = IDS.slice(0, most).map((id) => ({ ...structuredClone(slot), item: id, since: end.tick - HELD_S * stepHz() }));
      const elements = structuredClone(c.file.elements);
      const form = calmOf(c.moment) === RING ? formOf(c.family, c.size, c.moment) : null;
      bindResults(elements, { screen: c.screen, state: own, ui, file: c.file, ...(form === null ? {} : { sibling: (m: string) => (m === ROWS_FORM ? form : null) }) });
      // The sum beside the list: one window on the page whose own things hold the strip and the gold's lines.
      const pane = elements.find((el) => isPane(el) && seen(el) && kids(el).some(isStrip) && kids(el).some(isLines));
      if (pane === undefined) continue;
      beside += 1;
      const things = kids(pane).filter(seen);
      const strip = things.find(isStrip)!;
      const lines = things.find(isLines)!;
      const labels = kids(lines).filter((k) => seen(k) && isLine(k)).sort((a, b) => a.box![Y]! - b.box![Y]!);
      if (labels.length <= 1) continue;
      const gaps = labels.slice(1).map((l, i) => l.box![Y]! - footOf(labels[i]!)).filter((g) => g > HAIR);
      const gap = gaps.length === 0 ? 0 : Math.min(...gaps);
      // What heads the list over the strip (the things won, at the largest Text size) keeps its place.
      const heads = things.filter((k) => k !== strip && k !== lines && footOf(k) <= strip.box![Y]! + HAIR);
      const over = heads.length === 0 ? 0 : Math.max(...heads.map(footOf));
      const [first, second] = [labels[0]!, labels[1]!];
      const need = over + gap + strip.box![H]! + gap + first.box![H]! + gap + second.box![H]!;
      const room = pane.box![H]!;
      if (need > room + HAIR) continue;
      asked += 1;
      const foot = lines.box![Y]! + footOf(second);
      if (foot > room + HAIR) faults.push(`${c.screen} ${c.name}: the window is ${room} high and the strip with two lines asks ${need}, yet the second line ("${second.name}") ends at ${foot}: the strip stands at ${strip.box![Y]!}, the lines at ${lines.box![Y]!}, the first line ${first.box![Y]!} under their top, the second ${second.box![Y]! - footOf(first)} under the first, where the lines' least gap is ${gap}`);
    }
    console.log(`the list beside the sum: ${beside} files of the sideways phone, ${asked} with the room for the strip and two lines, ${faults.length} that do not show them at rest`);
    expect(asked).toBeGreaterThan(0);
    expect(faults.length, faults.join('\n')).toBe(0);
  }, G2_READS_FILES_MS);
});
