// MARKS 160: EVEN IS THE WAY OF THE GAME'S OWN ROW OVER A FOE (status.ts, layStatusRow; the lead's ruling of
// Dec 8, 2026, 5:48 AM MT on the sheet of MARKS 159: "EVEN IS THE WAY of the row over a foe: YES ... lay EVEN
// in the games row").
// THE FAULT it mends, read back from the drawn pictures on the sheets of MARKS 158 and 159: the marks stood a
// step apart by their middles and are not as broad as each other: beside the narrow drop about twice the bare
// room there was between the others, and a row that began with the drop stood to the right of its foe.
// THE RULE: one length between the rooms of two neighbours, and the rooms of the row, from the first's left
// edge to the last's right, with their middle over the body. The row before the ruling is kept by name
// (`step`): the dev page's rows under a boss's bar are built on it.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { layFoeRow } from '../../../src/world/marks/dev/status-foe-row';
import { STATUS_MARK, STATUS_MARK_LOOKS, STATUS_PIP, STATUS_PIP_WAYS, STATUS_ROW, STATUS_ROW_WAYS, layStatusRow, statusMarkSizeL, statusRowGap, statusRowPlaces, statusRowRoom, type StatusMarkLook, type StatusStacks } from '../../../src/world/marks/status';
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
type Sink = Parameters<typeof layStatusRow>[0];
/** A sink that keeps what is laid, the parts and the pictures in the order laid; `pictures` false: one that lays no picture. */
function keeper(pictures = true): { sink: Sink; laid: Kept[] } {
  const laid: Kept[] = [];
  const add: Sink['add'] = (shape, x, y, sx, sy, rot, colour, alpha) => { laid.push(['part', shape, x, y, sx, sy, rot, colour, alpha]); };
  return { laid, sink: pictures ? { add, picture(name, x, y, sx, sy) { laid.push(['picture', String(name), x, y, sx, sy]); } } : { add } };
}

/** Every row of one mark and more, in the row's order. */
function rows(): StatusMarkLook[][] {
  const out: StatusMarkLook[][] = [];
  for (let bits = 1; bits < 1 << STATUS_MARK_LOOKS.length; bits += 1) out.push(STATUS_MARK_LOOKS.filter((_, i) => (bits >> i) & 1));
  return out;
}
/** The left edge of the first room and the right edge of the last of a row's places, in L. */
function ends(places: { look: StatusMarkLook; x: number }[], pictured: boolean): { left: number; right: number } {
  return { left: places[0]!.x + statusRowRoom(places[0]!.look, pictured).x0 * SIZE, right: places[places.length - 1]!.x + statusRowRoom(places[places.length - 1]!.look, pictured).x1 * SIZE };
}

/** The cut's list of the five pictures, in the packs' own form: entered by hand, as the dev page enters it. */
const LIST = 'assets-src/marks/status/pack.json';
let held: PackJson | null = null;
afterEach(() => { if (held) drop(held); held = null; });
function holdCut(): void { held = JSON.parse(readFileSync(join(ROOT, LIST), 'utf8')) as PackJson; hold(held); }

describe('the game\'s own row over a foe is laid with the gaps even (MARKS 160)', () => {
  it('the ways of a row are two by name and the working way is `even`; the one length is the least room the row of `step` leaves between two different marks, and it is some', { timeout: LIMIT_MS }, () => {
    expect([...STATUS_ROW_WAYS]).toEqual(['even', 'step']);
    expect(STATUS_ROW.way).toBe('even');
    holdCut();
    for (const pictured of [false, true]) {
      let least = Infinity;
      for (const a of STATUS_MARK_LOOKS) for (const b of STATUS_MARK_LOOKS) if (a !== b) least = Math.min(least, 1 + STATUS_MARK.gap - statusRowRoom(a, pictured).x1 + statusRowRoom(b, pictured).x0);
      expect(statusRowGap(pictured), `${pictured}`).toBe(least);
      expect(least, `${pictured}`).toBeGreaterThan(0);
    }
  });

  it('`step` is the row before the ruling: a step of one size and the gap from middle to middle, the middles\' middle over the body; laid, each mark is a row of one of `step` at its place, part for part', { timeout: LIMIT_MS }, () => {
    holdCut();
    const pitch = SIZE * (1 + STATUS_MARK.gap);
    for (const pictured of [false, true]) for (const stacks of HANDED) for (const shown of rows()) {
      const said = `${pictured}, ${stacks.chill}, ${shown.join(' ')}`;
      const places = statusRowPlaces(shown, AT.x, SIZE, pictured, STATUS_PIP.look, 'step');
      expect(places.map((m) => m.look), said).toEqual(shown);
      places.forEach((m, i) => expect(Math.abs(m.x - (AT.x + pitch * (i - (shown.length - 1) / 2))), `${said}: ${m.look}`).toBeLessThan(NEAR));
      const whole = keeper();
      expect(layStatusRow(whole.sink, shown, AT.x, AT.foot, SIZE, 1, pictured, stacks, STATUS_PIP.way, STATUS_PIP.look, 'step'), said).toBe(shown.length);
      const each = keeper();
      for (const m of places) layStatusRow(each.sink, [m.look], m.x, AT.foot, SIZE, 1, pictured, stacks, STATUS_PIP.way, STATUS_PIP.look, 'step');
      expect(whole.laid, said).toEqual(each.laid);
      expect(whole.laid.length, said).toBeGreaterThan(0);
    }
  });

  it('the row with no word of a way is `even`: between the rooms of two neighbours stands the one length, and the rooms of the row stand with their middle over the body, in every row of one mark and more, by code and from the pictures; the row of `step` holds neither in every row', { timeout: LIMIT_MS }, () => {
    holdCut();
    for (const pictured of [false, true]) {
      const gap = statusRowGap(pictured) * SIZE;
      let uneven = 0;
      let aside = 0;
      for (const shown of rows()) {
        const said = `${pictured}, ${shown.join(' ')}`;
        const places = statusRowPlaces(shown, AT.x, SIZE, pictured);
        expect(places, said).toEqual(statusRowPlaces(shown, AT.x, SIZE, pictured, STATUS_PIP.look, 'even'));
        expect(places.map((m) => m.look), said).toEqual(shown);
        for (let i = 1; i < places.length; i += 1) {
          const between = places[i]!.x + statusRowRoom(places[i]!.look, pictured).x0 * SIZE - (places[i - 1]!.x + statusRowRoom(places[i - 1]!.look, pictured).x1 * SIZE);
          expect(Math.abs(between - gap), `${said}: before ${places[i]!.look}`).toBeLessThan(NEAR);
        }
        const now = ends(places, pictured);
        expect(Math.abs((now.left + now.right) / 2 - AT.x), said).toBeLessThan(NEAR);
        const step = statusRowPlaces(shown, AT.x, SIZE, pictured, STATUS_PIP.look, 'step');
        for (let i = 1; i < step.length; i += 1) if (Math.abs(step[i]!.x + statusRowRoom(step[i]!.look, pictured).x0 * SIZE - (step[i - 1]!.x + statusRowRoom(step[i - 1]!.look, pictured).x1 * SIZE) - gap) > NEAR) uneven += 1;
        const was = ends(step, pictured);
        if (Math.abs((was.left + was.right) / 2 - AT.x) > NEAR) aside += 1;
        // No row is broader than it was, and no two marks stand nearer than the nearest two did.
        expect(now.right - now.left, said).toBeLessThanOrEqual(was.right - was.left + NEAR);
      }
      // The fault was there to mend.
      expect(uneven, `${pictured}`).toBeGreaterThan(0);
      expect(aside, `${pictured}`).toBeGreaterThan(0);
    }
  });

  it('laid with no word of a way, each mark is a row of one of `step` at its place of `even`, part for part, with every way of the pips and with none; a sink that lays no picture gets the rooms by code; a row of none and a size of none lay nothing', { timeout: LIMIT_MS }, () => {
    holdCut();
    for (const pictures of [true, false]) for (const pictured of [false, true]) for (const stacks of HANDED) for (const pips of STATUS_PIP_WAYS) for (const shown of rows()) {
      const said = `${pictures}, ${pictured}, ${stacks.chill}, ${pips}, ${shown.join(' ')}`;
      const whole = keeper(pictures);
      expect(layStatusRow(whole.sink, shown, AT.x, AT.foot, SIZE, 1, pictured, stacks, pips), said).toBe(shown.length);
      const each = keeper(pictures);
      for (const m of statusRowPlaces(shown, AT.x, SIZE, pictured && pictures)) layStatusRow(each.sink, [m.look], m.x, AT.foot, SIZE, 1, pictured, stacks, pips, STATUS_PIP.look, 'step');
      expect(whole.laid, said).toEqual(each.laid);
      expect(whole.laid.length, said).toBeGreaterThan(0);
    }
    for (const way of STATUS_ROW_WAYS) {
      const none = keeper();
      expect(layStatusRow(none.sink, [], AT.x, AT.foot, SIZE, 1, false, {}, STATUS_PIP.way, STATUS_PIP.look, way)).toBe(0);
      expect(layStatusRow(none.sink, [...STATUS_MARK_LOOKS], AT.x, AT.foot, 0, 1, false, {}, STATUS_PIP.way, STATUS_PIP.look, way)).toBe(0);
      expect(statusRowPlaces([], AT.x, SIZE, false, STATUS_PIP.look, way)).toEqual([]);
      expect(none.laid).toEqual([]);
    }
  });

  it('no mark but Chill is laid another as Chill\'s stacks grow: of the row laid whole, what is not Chill\'s own is the same with no stack, with one and with two, in every row, by code and from the pictures', { timeout: LIMIT_MS }, () => {
    holdCut();
    for (const pictured of [false, true]) for (const shown of rows()) {
      const others: Kept[][] = [];
      for (const stacks of HANDED) {
        const whole = keeper();
        layStatusRow(whole.sink, shown, AT.x, AT.foot, SIZE, 1, pictured, stacks);
        // Chill's own, with these stacks: a row of one of `step` at its place of the row.
        const chill = keeper();
        for (const m of statusRowPlaces(shown, AT.x, SIZE, pictured)) if (m.look === 'chill') layStatusRow(chill.sink, [m.look], m.x, AT.foot, SIZE, 1, pictured, stacks, STATUS_PIP.way, STATUS_PIP.look, 'step');
        const own = new Set(chill.laid.map((part) => JSON.stringify(part)));
        const rest = whole.laid.filter((part) => !own.has(JSON.stringify(part)));
        expect(rest.length, `${pictured}, ${stacks.chill}, ${shown.join(' ')}`).toBe(whole.laid.length - chill.laid.length);
        others.push(rest);
      }
      for (const o of others) expect(o, `${pictured}, ${shown.join(' ')}`).toEqual(others[0]);
    }
  });

  it('the row the game lays is the EVEN of the sheet of MARKS 159: the dev page\'s `even` (dev/status-foe-row.ts), part for part, and its `step` is the row before the ruling', { timeout: LIMIT_MS }, () => {
    holdCut();
    for (const pictured of [false, true]) for (const stacks of HANDED) for (const shown of rows()) {
      const said = `${pictured}, ${stacks.chill}, ${shown.join(' ')}`;
      const game = keeper();
      layStatusRow(game.sink, shown, AT.x, AT.foot, SIZE, 1, pictured, stacks);
      const dev = keeper();
      expect(layFoeRow(dev.sink, shown, AT.x, AT.foot, SIZE, 'even', pictured, stacks), said).toBe(shown.length);
      expect(game.laid, said).toEqual(dev.laid);
      const before = keeper();
      layStatusRow(before.sink, shown, AT.x, AT.foot, SIZE, 1, pictured, stacks, STATUS_PIP.way, STATUS_PIP.look, 'step');
      const devStep = keeper();
      layFoeRow(devStep.sink, shown, AT.x, AT.foot, SIZE, 'step', pictured, stacks);
      expect(devStep.laid, said).toEqual(before.laid);
    }
  });
});
