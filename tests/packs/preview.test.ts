// The previews and the keys (PACKS.md section 5; the composed `thing_tapped`, `thing_in_focus` and
// `opened_with_controller`): a thing tapped, a thing in focus and the page opened with keys or a controller,
// laid by the binder from the page's own state, are the composed pages, element for element.
import { describe, expect, it, vi } from 'vitest';
import { CONTROL } from '../../src/packs/view';
import { kindKey } from '../../src/packs/list';
import { A, SHAPES, TEXT_PCTS, carried, each, laid, launched, named, pack, plain, toPack } from './helpers';

// The file's own patience (no number of the game; the lead's rule of Dec 4, 2026, 1:22 AM MT: a test that
// reads a pack or a carried file names its own limit, of a minute at least, and stands on no default).
const READ_MS = 60_000;
vi.setConfig({ testTimeout: READ_MS });

const WEAPON = 'menu.packs.kind_weapon';
const things = pack(A).gives;
const look = things.find((t) => kindKey(t) !== WEAPON)!;
const weapon = things.find((t) => kindKey(t) === WEAPON)!;
/** The shapes whose page holds the preview always (the composed page at rest shows one), and the two phones. */
const roomy = (family: string): boolean => carried('pack_page', 's06_cancelled', family).elements.some((el) => el.name.startsWith('preview art '));

describe('the previews and the keys of a pack\'s page', () => {
  it('a look tapped is the composed page of a thing tapped, on the four shapes at the three Text sizes', async () => {
    const p = await launched();
    await toPack(p, A);
    expect(p.pages.act(CONTROL.thing(look))).toBe(true);
    for (const shape of SHAPES) for (const pct of TEXT_PCTS) {
      expect(plain(await laid(p, shape.family, pct)), `${shape.family} ${pct}`).toEqual(plain(carried('pack_page', 'thing_tapped', shape.family, pct)));
    }
  });
  it('a look in the focus of the keys is the composed page of a thing in focus', async () => {
    const p = await launched();
    await toPack(p, A);
    p.pages.focus(CONTROL.thing(look));
    for (const shape of SHAPES) for (const pct of TEXT_PCTS) {
      expect(plain(await laid(p, shape.family, pct)), `${shape.family} ${pct}`).toEqual(plain(carried('pack_page', 'thing_in_focus', shape.family, pct)));
    }
  });
  it('the page opened with keys or a controller is the composed page, the focus on the control it was composed on', async () => {
    const p = await launched();
    await toPack(p, A);
    for (const shape of SHAPES) for (const pct of TEXT_PCTS) {
      const order = await p.pages.focusOrder(shape.family, pct);
      p.pages.focus(order[0]!);
      expect(plain(await laid(p, shape.family, pct)), `${shape.family} ${pct}`).toEqual(plain(carried('pack_page', 'opened_with_controller', shape.family, pct)));
    }
  });
  it('on the two phones a tap on the frame puts the pack\'s picture back, and the frame takes no other press', async () => {
    const p = await launched();
    await toPack(p, A);
    expect(p.pages.act(CONTROL.frame)).toBe(false);
    p.pages.act(CONTROL.thing(look));
    expect(p.pages.act(CONTROL.frame)).toBe(true);
    for (const shape of SHAPES) for (const pct of TEXT_PCTS) {
      const rest = roomy(shape.family) ? 'thing_tapped' : 's06_cancelled';
      expect(plain(await laid(p, shape.family, pct)), `${shape.family} ${pct}`).toEqual(plain(carried('pack_page', rest, shape.family, pct)));
    }
  });
  it('the focus leaving the tiles takes the preview with it on the two phones', async () => {
    const p = await launched();
    await toPack(p, A);
    p.pages.focus(CONTROL.thing(look));
    p.pages.focus(CONTROL.back);
    for (const shape of SHAPES.filter((s) => !roomy(s.family))) {
      const file = await laid(p, shape.family);
      expect(named(file, 'plinth'), shape.family).toBeNull();
      expect(named(file, 'key legend'), shape.family).not.toBeNull();
      expect([...each(file.elements)].filter((el) => (el as { focus?: boolean }).focus === true).map((el) => el.control), shape.family).toEqual([CONTROL.back]);
    }
  });
  it('a weapon stands in its medallion: no plinth and no turn, tapped or in focus', async () => {
    for (const by of ['tap', 'keys'] as const) {
      const p = await launched();
      await toPack(p, A);
      p.pages.act(CONTROL.thing(look));
      if (by === 'tap') p.pages.act(CONTROL.thing(weapon)); else p.pages.focus(CONTROL.thing(weapon));
      for (const shape of SHAPES) for (const pct of TEXT_PCTS) {
        const file = await laid(p, shape.family, pct);
        const names = [...each(file.elements)].map((el) => el.name);
        expect(names.filter((n) => n === 'plinth' || n.startsWith('Turn ') || n.startsWith('turn cap ')), `${by} ${shape.family} ${pct}`).toEqual([]);
        expect(names.some((n) => n.startsWith('preview art ')), `${by} ${shape.family} ${pct}`).toBe(true);
      }
    }
  });
  it('the plinth\'s two turns are controls of the page, and a turn is counted until another thing is selected', async () => {
    const p = await launched();
    await toPack(p, A);
    p.pages.act(CONTROL.thing(look));
    for (const shape of SHAPES) {
      const file = await laid(p, shape.family);
      expect(named(file, 'Turn left')?.control, shape.family).toBe(CONTROL.turnLeft);
      expect(named(file, 'Turn right')?.control, shape.family).toBe(CONTROL.turnRight);
    }
    const turns = (): number => { const v = p.pages.view(); return v !== null && v.page === 'pack' ? v.turns : NaN; };
    const before = turns();
    expect(p.pages.act(CONTROL.turnRight)).toBe(true);
    expect(turns()).toBeGreaterThan(before);
    expect(p.pages.act(CONTROL.turnLeft)).toBe(true);
    expect(turns()).toBe(before);
    p.pages.act(CONTROL.turnRight);
    p.pages.act(CONTROL.thing(weapon));
    expect(turns()).toBe(before);
  });
  it('the action\'s place under a preview and under the keys holds the parts of its own composed page, moved as the price moved', async () => {
    type Box = [number, number, number, number];
    const boxes = (els: { name: string; box?: number[] }[]): Map<string, Box> => new Map(els.map((el) => [el.name, el.box as Box]));
    const cases = [
      { start: { owned: [A] }, moment: 's05_bought' },   // owned
      { start: { prices: {} }, moment: 's02_store_not_reached' }, // no price read: try again, with its line over the action
    ];
    for (const { start, moment } of cases) {
      const p = await launched(start);
      await p.pages.settled();
      await toPack(p, A);
      for (const shape of SHAPES) for (const pct of TEXT_PCTS) {
        const [rest, price] = [boxes(carried('pack_page', moment, shape.family, pct).elements), boxes(carried('pack_page', 's06_cancelled', shape.family, pct).elements)];
        const own = [...rest.keys()].filter((n) => !price.has(n) && !n.startsWith('notice '));
        expect(own.length, `${moment} ${shape.family} ${pct}`).toBeGreaterThan(0);
        for (const arrangement of ['thing_tapped', 'thing_in_focus'] as const) {
          p.pages.focus(null);
          if (arrangement === 'thing_tapped') p.pages.act(CONTROL.thing(look)); else p.pages.focus(CONTROL.thing(look));
          const file = await laid(p, shape.family, pct);
          const [from, to] = [price.get('price')!, boxes(carried('pack_page', arrangement, shape.family, pct).elements).get('price')!];
          const mine = boxes(file.elements);
          const at = `${moment} ${arrangement} ${shape.family} ${pct}`;
          for (const n of own) {
            const [x, y, w, h] = rest.get(n)!;
            expect(mine.get(n), `${at} ${n}`).toEqual([x + to[0] - from[0], y + to[1] - from[1], w, h]);
          }
          expect(mine.has('price'), at).toBe(false);
          expect(mine.has('plinth'), at).toBe(true);
        }
      }
    }
  });
});
