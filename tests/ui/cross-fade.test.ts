// ONE SCREEN FADING INTO THE NEXT (src/ui/cross-fade.ts; game-plan/GAME-PLAN-settings.md l.98: "a calm open-chest
// frame and a 0.20 s opacity fade straight into the chest summary"). The boxes and the names of this file are
// made up: no number of the game.
import './fit/limit-files';
import { describe, expect, it, vi } from 'vitest';
import type { Composed, Control, Depth, Item } from '../../src/ui/compose';
import { crossFade } from '../../src/ui/cross-fade';
import type { Rect } from '../../src/ui/window-rule';

// The time limit of this file's tests is a named number of its own (the lead's rule of Dec 4, 2026, 1:22 AM MT: none stands on vitest's own).
const OWN_LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: OWN_LIMIT_MS });

const INK = { color: 0, alpha: 1 };
const box = (x: number, y: number, width: number, height: number): Rect => ({ x, y, width, height });
const shape = (rect: Rect, alpha = 1): Item => ({ kind: 'rect', rect, fill: INK, stroke: null, strokeW: 0, radius: 0, alpha });
const word = (text: string, rect: Rect, alpha = 1): Item => ({ kind: 'text', rect, text, color: INK, sizePx: 20, weight: 700, align: 'left', valign: 'top', lines: 1, lineHeight: 1, alpha });

const GROUND = shape(box(0, 0, 800, 600), 0.5);
const HEAD = word('HEAD', box(300, 20, 200, 60));
const BIG = shape(box(250, 300, 300, 250));
const SMALL = shape(box(300, 400, 200, 150));
const CARD = shape(box(300, 100, 200, 250));
const NAME = word('card', box(310, 110, 180, 40), 0.8);
const BUTTON = shape(box(350, 520, 100, 60));
const control: Control = { id: 'made.up', name: 'BUTTON', drawn: BUTTON.rect, hit: BUTTON.rect, enabled: true, over: [], aside: false, unseen: false };
const depth = (name: string, at: number, from = at, to = at): Depth => ({ name, at, from, to, rect: BIG.rect });
const MARK = 'made.up.mark';
const OWN = 'made.up.own';
/** The screen before: the ground, the head, a big thing with a mark straight after it. */
const BEFORE: Composed = { items: [GROUND, BIG, HEAD], controls: [], scrolls: [], depths: [depth(MARK, 2), depth(OWN, 1, 1, 2)] };
/** The next: the same ground and head, a small thing in the big one's place, a card with its name, a button. */
const NEXT: Composed = { items: [GROUND, SMALL, HEAD, CARD, NAME, BUTTON], controls: [control], scrolls: [], depths: [depth(OWN, 3, 3, 5)] };
const SHARES = [0, 0.25, 0.5, 0.75];

describe('one screen fading into the next (crossFade)', () => {
  it('at its end the picture is the next screen itself', () => {
    expect(crossFade(BEFORE, NEXT, 1)).toBe(NEXT);
    expect(crossFade(BEFORE, NEXT, 2)).toBe(NEXT);
  });

  it('what both hold alike stands as it is; what the next alone holds comes by the share; what the screen before alone held goes by what is left, laid after', () => {
    for (const share of SHARES) {
      const { items } = crossFade(BEFORE, NEXT, share);
      const lit = (item: Item, by: number): Item => ({ ...item, alpha: item.alpha * by });
      expect(items, `at ${share}`).toEqual([GROUND, lit(SMALL, share), HEAD, lit(CARD, share), lit(NAME, share), lit(BUTTON, share), lit(BIG, 1 - share)]);
    }
    // Nothing moves: every item stands where its own screen laid it.
    const all = [...BEFORE.items, ...NEXT.items].map((item) => JSON.stringify(item.rect));
    for (const item of crossFade(BEFORE, NEXT, 0.5).items) expect(all).toContain(JSON.stringify(item.rect));
  });

  it('the next screen\'s controls, lists and depths stand as composed: its items keep their places', () => {
    for (const share of SHARES) {
      const faded = crossFade(BEFORE, NEXT, share);
      expect(faded.controls).toBe(NEXT.controls);
      expect(faded.scrolls).toBe(NEXT.scrolls);
      expect(faded.depths).toEqual(NEXT.depths);
      NEXT.items.forEach((item, i) => expect(faded.items[i]!.rect).toBe(item.rect));
    }
  });

  it('a depth of the screen before that is named to carry stands among its fading items; one the next names itself is the next\'s', () => {
    const faded = crossFade(BEFORE, NEXT, 0.5, [MARK, OWN]);
    // The mark stood straight after the big thing: it stands straight after it still, at the list's end.
    expect(faded.depths).toEqual([...NEXT.depths!, { ...depth(MARK, 0), at: faded.items.length, from: faded.items.length, to: faded.items.length }]);
    expect(faded.items[faded.items.length - 1]!.rect).toBe(BIG.rect);
    // A screen with no depth and none carried names none.
    const plain = crossFade({ ...BEFORE }, { items: NEXT.items, controls: [], scrolls: [] }, 0.5);
    expect('depths' in plain).toBe(false);
  });

  it('two alike in one screen answer two of the other, no more', () => {
    const twice: Composed = { items: [CARD, CARD], controls: [], scrolls: [] };
    const once: Composed = { items: [CARD], controls: [], scrolls: [] };
    expect(crossFade(twice, once, 0.25).items).toEqual([CARD, { ...CARD, alpha: 0.75 }]);
    expect(crossFade(once, twice, 0.25).items).toEqual([CARD, { ...CARD, alpha: 0.25 }]);
  });
});
