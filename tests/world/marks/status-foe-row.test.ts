// MARKS 159: THE ROW OVER A FOE WITH THE GAPS EVEN, AND WITH THE GAPS EVEN AND THE FEET LEVEL (two offers on
// the dev page alone; the painter's own row, named to the lead in the mail of MARKS 158, 5:12 AM MT Dec 8,
// 2026). The game's row (status.ts, layStatusRow) is not touched: the first clause holds that `step` is it.
// THE FAULT, read back from the drawn pictures on the sheet of MARKS 158: over a foe the marks stand a step
// apart by their middles and are not as broad as each other: beside the narrow drop about twice the bare room
// there is between the others, and a row that begins with the drop stands off the middle of its foe.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { barEvenGap, barMarkBox, barMarkRoom } from '../../../src/world/marks/dev/status-bar';
import { FOE_ROW_WAYS, foeRowDrop, foeRowPlaces, layFoeRow } from '../../../src/world/marks/dev/status-foe-row';
import { STATUS_MARK_LOOKS, STATUS_PIP, STATUS_ROW, layStatusRow, statusMarkSizeL, type StatusStacks } from '../../../src/world/marks/status';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import { READ_LIMIT_MS } from './limits';

vi.setConfig({ testTimeout: READ_LIMIT_MS });

/** The time one clause may take, in milliseconds: a named number of this file's own. */
const LIMIT_MS = 30000;
const ROOT = join(__dirname, '../../..');
/** Where the body stands across and where its row's foot, in L: the test's own, on no whole number. */
const AT = { x: 31.37, foot: -17.21 };
/** The stacks handed to a row: none, one and two. */
const HANDED: StatusStacks[] = [{}, { chill: 1 }, { chill: 2 }];
/** How near two lengths in L are to be one: the places are sums of floats. */
const NEAR = 1e-9;
/** The size of a mark over a foe in a picture drawn for no screen: the plan's, read by name. */
const SIZE = statusMarkSizeL({});

type Kept = (string | number)[];
/** A sink that keeps what is laid, the parts and the pictures in the order laid. */
function keeper(): { sink: Parameters<typeof layFoeRow>[0]; laid: Kept[] } {
  const laid: Kept[] = [];
  return { laid, sink: { add(shape, x, y, sx, sy, rot, colour, alpha) { laid.push(['part', shape, x, y, sx, sy, rot, colour, alpha]); }, picture(name, x, y, sx, sy) { laid.push(['picture', String(name), x, y, sx, sy]); } } };
}

/** Every row of one mark and more, in the row's order. */
function rows(): string[][] {
  const out: string[][] = [];
  for (let bits = 1; bits < 1 << STATUS_MARK_LOOKS.length; bits += 1) out.push(STATUS_MARK_LOOKS.filter((_, i) => (bits >> i) & 1));
  return out;
}

/** The cut's list of the five pictures, in the packs' own form: entered by hand, as the dev page enters it. */
const LIST = 'assets-src/marks/status/pack.json';
let held: PackJson | null = null;
afterEach(() => { if (held) drop(held); held = null; });
function holdCut(): void { held = JSON.parse(readFileSync(join(ROOT, LIST), 'utf8')) as PackJson; hold(held); }

describe('dev: the row over a foe with the gaps even, and with the feet level (MARKS 159)', () => {
  it('the ways are three by name; with none and with a word that is none the row is the game\'s own, and with `step` and `even` the game\'s row in that way of its own (MARKS 160), part for part, by code and from the pictures, with and without stacks and pips', { timeout: LIMIT_MS }, () => {
    expect([...FOE_ROW_WAYS]).toEqual(['step', 'even', 'foot']);
    holdCut();
    for (const way of [undefined, 'step', 'even', 'no such way']) for (const pictured of [false, true]) for (const stacks of HANDED) for (const pips of [null, STATUS_PIP.way]) for (const shown of rows()) {
      const game = keeper();
      const row = way === 'step' || way === 'even' ? way : STATUS_ROW.way;
      const n = pips === null ? layStatusRow(game.sink, shown, AT.x, AT.foot, SIZE, 1, pictured, {}, STATUS_PIP.way, STATUS_PIP.look, row) : layStatusRow(game.sink, shown, AT.x, AT.foot, SIZE, 1, pictured, stacks, pips, STATUS_PIP.look, row);
      const dev = keeper();
      expect(layFoeRow(dev.sink, shown, AT.x, AT.foot, SIZE, way, pictured, stacks, pips), `${way}, ${pictured}, ${stacks.chill}, ${pips}, ${shown.join(' ')}`).toBe(n);
      expect(dev.laid, `${way}, ${pictured}, ${stacks.chill}, ${pips}, ${shown.join(' ')}`).toEqual(game.laid);
      expect(game.laid.length).toBeGreaterThan(0);
    }
  });

  it('`even` and `foot`: between the rooms of two neighbours stands the one length, in every row of two marks and more; the game\'s own row does not hold it', { timeout: LIMIT_MS }, () => {
    holdCut();
    for (const pictured of [false, true]) {
      const gap = barEvenGap(pictured) * SIZE;
      expect(gap).toBeGreaterThan(0);
      let uneven = 0;
      for (const shown of rows().filter((r) => r.length > 1)) {
        for (const way of ['even', 'foot']) {
          const places = foeRowPlaces(shown, AT.x, SIZE, way, pictured);
          expect(places.map((m) => m.look), `${way}, ${pictured}, ${shown.join(' ')}`).toEqual(shown);
          for (let i = 1; i < places.length; i += 1) {
            const between = places[i]!.x + barMarkRoom(places[i]!.look, pictured).x0 * SIZE - (places[i - 1]!.x + barMarkRoom(places[i - 1]!.look, pictured).x1 * SIZE);
            expect(Math.abs(between - gap), `${way}, ${pictured}, ${shown.join(' ')}: before ${places[i]!.look}`).toBeLessThan(NEAR);
          }
        }
        const game = foeRowPlaces(shown, AT.x, SIZE, 'step', pictured);
        for (let i = 1; i < game.length; i += 1) if (Math.abs(game[i]!.x + barMarkRoom(game[i]!.look, pictured).x0 * SIZE - (game[i - 1]!.x + barMarkRoom(game[i - 1]!.look, pictured).x1 * SIZE) - gap) > NEAR) uneven += 1;
      }
      // The fault is there to mend.
      expect(uneven, `${pictured}`).toBeGreaterThan(0);
    }
  });

  it('`even` and `foot`: the rooms of a row, from the first\'s left edge to the last\'s right, stand with their middle over the body, in every row of one mark and more; the game\'s own row does not in every row', { timeout: LIMIT_MS }, () => {
    holdCut();
    for (const pictured of [false, true]) {
      let aside = 0;
      const middle = (places: { look: (typeof STATUS_MARK_LOOKS)[number]; x: number }[]): number => (places[0]!.x + barMarkRoom(places[0]!.look, pictured).x0 * SIZE + places[places.length - 1]!.x + barMarkRoom(places[places.length - 1]!.look, pictured).x1 * SIZE) / 2;
      for (const shown of rows()) {
        for (const way of ['even', 'foot']) expect(Math.abs(middle(foeRowPlaces(shown, AT.x, SIZE, way, pictured)) - AT.x), `${way}, ${pictured}, ${shown.join(' ')}`).toBeLessThan(NEAR);
        if (Math.abs(middle(foeRowPlaces(shown, AT.x, SIZE, 'step', pictured)) - AT.x) > NEAR) aside += 1;
      }
      expect(aside, `${pictured}`).toBeGreaterThan(0);
    }
  });

  it('`foot`: across as `even`; the foot of what is drawn of each mark alone stands at the row\'s foot, and not every mark\'s does in `even`; no mark is lifted', { timeout: LIMIT_MS }, () => {
    holdCut();
    for (const pictured of [false, true]) {
      let high = 0;
      for (const look of STATUS_MARK_LOOKS) {
        const down = foeRowDrop(look, pictured);
        expect(down, `${pictured}, ${look}`).toBeGreaterThanOrEqual(0);
        // A mark stands on the middle of its square: its foot is its box's lower edge under that middle.
        expect(Math.abs(barMarkBox(look, pictured).y1 + down - 1 / 2), `${pictured}, ${look}`).toBeLessThan(NEAR);
        if (down > NEAR) high += 1;
      }
      expect(high, `${pictured}`).toBeGreaterThan(0);
      for (const shown of rows()) {
        const even = foeRowPlaces(shown, AT.x, SIZE, 'even', pictured);
        const foot = foeRowPlaces(shown, AT.x, SIZE, 'foot', pictured);
        expect(foot.map((m) => [m.look, m.x]), `${pictured}, ${shown.join(' ')}`).toEqual(even.map((m) => [m.look, m.x]));
        for (const m of even) expect(m.drop, `${pictured}, ${shown.join(' ')}: ${m.look}`).toBe(0);
        for (const m of foot) expect(m.drop, `${pictured}, ${shown.join(' ')}: ${m.look}`).toBe(foeRowDrop(m.look, pictured) * SIZE);
      }
    }
  });

  it('`even` and `foot` lay each mark as the game lays a row of one of `step` (the mark\'s middle at its place) about its place, part for part, and give the marks laid; no mark but Chill is laid another as Chill\'s stacks grow; a row of none and a size of none lay nothing', { timeout: LIMIT_MS }, () => {
    holdCut();
    for (const way of ['even', 'foot']) for (const pictured of [false, true]) for (const pips of [null, STATUS_PIP.way]) for (const shown of rows()) {
      const others: Kept[][] = [];
      for (const stacks of HANDED) {
        const said = `${way}, ${pictured}, ${stacks.chill}, ${pips}, ${shown.join(' ')}`;
        const game = keeper();
        const each: Kept[][] = [];
        for (const m of foeRowPlaces(shown, AT.x, SIZE, way, pictured)) {
          const from = game.laid.length;
          if (pips === null) layStatusRow(game.sink, [m.look], m.x, AT.foot + m.drop, SIZE, 1, pictured, {}, STATUS_PIP.way, STATUS_PIP.look, 'step');
          else layStatusRow(game.sink, [m.look], m.x, AT.foot + m.drop, SIZE, 1, pictured, stacks, pips, STATUS_PIP.look, 'step');
          if (m.look !== 'chill') each.push(...[game.laid.slice(from)]);
        }
        const dev = keeper();
        expect(layFoeRow(dev.sink, shown, AT.x, AT.foot, SIZE, way, pictured, stacks, pips), said).toBe(shown.length);
        expect(dev.laid, said).toEqual(game.laid);
        others.push(each.flat());
      }
      for (const o of others) expect(o, `${way}, ${pictured}, ${pips}, ${shown.join(' ')}`).toEqual(others[0]);
    }
    for (const way of FOE_ROW_WAYS) {
      const none = keeper();
      expect(layFoeRow(none.sink, [], AT.x, AT.foot, SIZE, way)).toBe(0);
      expect(layFoeRow(none.sink, [...STATUS_MARK_LOOKS], AT.x, AT.foot, 0, way)).toBe(0);
      expect(foeRowPlaces([], AT.x, SIZE, way)).toEqual([]);
      expect(none.laid).toEqual([]);
    }
  });
});
