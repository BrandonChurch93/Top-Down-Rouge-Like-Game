// THE PLAY PROOF BRINGS A CARD ITS LIST CUTS INTO VIEW, AS A PLAYER DOES, BEFORE IT PRESSES IT (row O3119, the
// keeper's of Dec 11, 2026, 6:44 AM MT; his word of 7:16 AM: "the tool does not drag: yours").
//
// WHAT WAS MEASURED on main 567ee9a4's built page (seed 5 of LA1.1, phone upright, --chest-choice last):
// a chest of three changes stands on the moment choice_many_scrolling, its cards in the list "ready changes",
// the third under the list's foot. The page gives a control its list cuts as not enabled (src/app/game.ts, the
// door `controls`: `enabled: c.enabled && !c.unseen`), and the proof presses no control given so: it waited 601
// steps and failed. A player is not stopped there: with keys the focus goes to the card and the page moves the
// list to it at its next picture (src/app/game.ts, showScreen, `placesFor`; MEASURED by me at 7:16 AM: after the
// focus stood on the card and ONE picture the list had moved and the card took a press); with a finger the list
// is dragged (MEASURED by floor reader 6 at 7:11 AM: one drag inside the list, then one tap).
//
// THE PLAN. game-plan/LEAD-RULINGS.md LR363 (a list longer than its box scrolls; the keys and the pad have no
// wheel, so the focus moves the list) and game-plan/rulings/LR487.md l.213 (f) ("with a controller or keys,
// moving the focus opens and confirm takes").
//
// WHAT IS HELD HERE, with no browser and no rule of the game: which list cuts a control, how far that list is
// to move, the roads of the finger that drags it, which answer of the rider's the proof brings into view (a
// card, under the word --chest-choice of another answer than the first: the gate's rides are not touched), and
// the two devices' own `bring` over a stand-in page of this test. Every box and length below is a stand-in of
// this file's, said in parts of one made-up length: none is a number of the game.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { CHEST_CHOICES, SEAM, bringBy, cutByList, cutCardOf, driver, fingerRoads } from '../../tools/playproof.mjs';

/**
 * The time a test of this file may take, in milliseconds, a number of this file's own and no number of the
 * game (the lead's rule of Dec 4, 2026, 1:22 AM MT: at least 60,000 for a test that reads a carried file):
 * each test loads the tool from the disk and one reads its text.
 */
const READS_MS = 60 * 1000;
vi.setConfig({ testTimeout: READS_MS, hookTimeout: READS_MS });
afterEach(() => vi.unstubAllGlobals());

interface Box { x: number; y: number; width: number; height: number }
interface Control extends Box { id: string; enabled: boolean }
interface List extends Box { name: string; over: number; at: number; axis: 'x' | 'y' }
interface Point { x: number; y: number }

/** The made-up length every box of this file is said in. */
const U = [...'a stand-in length of this test'].length;
/** A list that moves up and down: its box, how far it can move and how far it has. */
const list = (at: number, over = U * 4): List => ({ name: 'cards', x: U, y: U, width: U * 4, height: U * 3, over, at, axis: 'y' });
/** A card as wide as the list, `rows` card heights down from the list's head. */
const cardAt = (id: string, rows: number, enabled: boolean): Control => ({ id, x: U, y: U + rows * U * 2, width: U * 4, height: U * 2, enabled });
const [FIRST_WORD, LAST_WORD] = CHEST_CHOICES as [string, string];
const CARD = (at: number): string => SEAM.controls.card(at) as string;
/** A chest's choice of three cards on a list that shows one and a half: the third stands under the foot. */
const three = (): Control[] => [cardAt(CARD(0), 0, true), cardAt(CARD(1), 1, true), cardAt(CARD(2), 2, false), { id: SEAM.controls.notNow as string, x: U, y: U * 5, width: U, height: U, enabled: true }];
const middle = (b: Box, way: 'x' | 'y'): number => (way === 'x' ? b.x + b.width / 2 : b.y + b.height / 2);

describe('the list that cuts a control (cutByList)', () => {
  it('is the list whose foot the control\'s middle lies past, while that list can still move on', () => {
    const [, , third] = three();
    expect(cutByList(third!, [list(0)])?.name).toBe(list(0).name);
  });
  it('is none for a control whose middle the list shows, and none where the list is at its end already', () => {
    const [first, , third] = three();
    expect(cutByList(first!, [list(0)])).toBeNull();
    expect(cutByList(third!, [list(list(0).over)])).toBeNull();
    expect(cutByList(third!, [])).toBeNull();
  });
  it('is the list whose head the control lies above once the list has moved, and none where it stands at its start', () => {
    const above: Control = { ...cardAt(CARD(0), 0, false), y: U - U * 2 };
    expect(cutByList(above, [list(U)])?.name).toBe(list(0).name);
    expect(cutByList(above, [list(0)])).toBeNull();
  });
  it('is none for a control that stands beside the list and not in its row', () => {
    const [, , third] = three();
    expect(cutByList({ ...third!, x: list(0).x + list(0).width + U }, [list(0)])).toBeNull();
  });
  it('reads a row that moves sideways along its own way', () => {
    const row: List = { name: 'row', x: U, y: U, width: U * 3, height: U, over: U * 4, at: 0, axis: 'x' };
    const far: Control = { id: CARD(2), x: U * 5, y: U, width: U, height: U, enabled: false };
    expect(cutByList(far, [row])?.name).toBe(row.name);
    expect(cutByList({ ...far, x: U * 2 }, [row])).toBeNull();
  });
});

describe('how far the list is to move (bringBy)', () => {
  it('brings the control\'s middle to the box\'s middle where the list can move so far', () => {
    const near: Control = { ...cardAt(CARD(2), 0, false), y: list(0).y + list(0).height };
    const want = middle(near, 'y') - middle(list(0), 'y');
    expect(want).toBeLessThan(list(0).over);
    expect(bringBy(near, list(0))).toBe(want);
  });
  it('moves no further than the list has left, down it and back up it', () => {
    const [, , third] = three();
    const nearEnd = list(list(0).over - U);
    expect(bringBy(third!, nearEnd)).toBe(nearEnd.over - nearEnd.at);
    const above: Control = { ...cardAt(CARD(0), 0, false), y: U - U * 4 };
    expect(bringBy(above, list(U))).toBe(-list(U).at);
  });
});

describe('the roads of the finger that drags a list (fingerRoads)', () => {
  const inside = (p: Point, l: List): boolean => p.x > l.x && p.x < l.x + l.width && p.y > l.y && p.y < l.y + l.height;
  const length = (r: { from: Point; to: Point }): number => Math.abs(r.to.y - r.from.y) + Math.abs(r.to.x - r.from.x);
  it('lie inside the list\'s box, go against the way the list is to move, and add up to the whole way', () => {
    const by = list(0).over;
    const roads = fingerRoads(list(0), by) as { from: Point; to: Point }[];
    expect(roads.length).toBeGreaterThan(1);
    for (const road of roads) {
      expect(inside(road.from, list(0)) && inside(road.to, list(0))).toBe(true);
      // the list is to move down its rows: the finger goes up the window
      expect(road.to.y).toBeLessThan(road.from.y);
      expect(road.to.x).toBe(road.from.x);
    }
    expect(roads.map(length).reduce((a, b) => a + b, 0)).toBeCloseTo(by);
  });
  it('go the other way for a list that is to move back, sideways for a row, and are none for no way at all', () => {
    const back = fingerRoads(list(U), -U) as { from: Point; to: Point }[];
    expect(back).toHaveLength(1);
    expect(back[0]!.to.y - back[0]!.from.y).toBeCloseTo(U);
    const row: List = { name: 'row', x: U, y: U, width: U * 3, height: U, over: U * 4, at: 0, axis: 'x' };
    const along = fingerRoads(row, U) as { from: Point; to: Point }[];
    expect(along[0]!.to.x - along[0]!.from.x).toBeCloseTo(-U);
    expect(along[0]!.to.y).toBe(along[0]!.from.y);
    expect(fingerRoads(list(0), 0)).toEqual([]);
  });
});

describe('the answer of the rider\'s that the proof brings into view (cutCardOf)', () => {
  const told = (word?: string): { facts: object; chestChoice?: string } => (word === undefined ? { facts: {} } : { facts: {}, chestChoice: word });
  it('is a card that is there and given as not enabled, under the word of another answer than the first', () => {
    expect(cutCardOf(told(LAST_WORD), CARD(2), three())?.id).toBe(CARD(2));
  });
  it('is none with no word and none with the first: a ride of the gate is not touched', () => {
    expect(cutCardOf(told(), CARD(2), three())).toBeNull();
    expect(cutCardOf(told(FIRST_WORD), CARD(2), three())).toBeNull();
    expect(cutCardOf(null, CARD(2), three())).toBeNull();
  });
  it('is none for a card that takes a press, a card that is not there, and a control that is no card', () => {
    expect(cutCardOf(told(LAST_WORD), CARD(1), three())).toBeNull();
    expect(cutCardOf(told(LAST_WORD), CARD(three().length), three())).toBeNull();
    const off = three().map((c) => ({ ...c, enabled: false }));
    expect(cutCardOf(told(LAST_WORD), SEAM.controls.notNow as string, off)).toBeNull();
    expect(cutCardOf(told(LAST_WORD), null, three())).toBeNull();
  });
});

/** A stand-in page of this test: what the proof's devices ask of a page, and nothing of the game. */
function standIn({ follows = true, drags = true }: { follows?: boolean; drags?: boolean } = {}) {
  const controls = three();
  const lists = [list(0)];
  // the focus of the keys goes over every control of the screen, a card its list cuts too (the page's own way)
  let focus = 0;
  const keys: string[] = [];
  const touches: { type: string; at: Point | null }[] = [];
  let last: Point | null = null;
  let pictures = 0;
  const page = {
    evaluate: async (fn: (given: unknown) => unknown, given: unknown) => fn(given),
    keyboard: { press: async (code: string) => { keys.push(code); if (code === SEAM.keys.next && follows) focus = (focus + 1) % controls.length; } },
  };
  const cdp = {
    // the list follows the finger, as far as it can move (the page's own way: src/app/inputs/lists.ts `dragged`)
    send: async (_method: string, params: { type: string; touchPoints: Point[] }) => {
      const at = params.touchPoints[0] ?? null;
      touches.push({ type: params.type, at });
      if (params.type === 'touchMove' && last !== null && at !== null && drags) lists[0]!.at = Math.max(0, Math.min(lists[0]!.over, lists[0]!.at - (at.y - last.y)));
      last = at;
    },
  };
  // the canvas stands at the page's corner, one of its pixels to one of the page's: a point is the same in both
  vi.stubGlobal('window', { showcase: { focus: () => controls[focus]!.id, layout: () => ({ widthPx: U * 8, heightPx: U * 8 }) } });
  vi.stubGlobal('document', { querySelector: () => ({ getBoundingClientRect: () => ({ left: 0, top: 0, width: U * 8, height: U * 8 }) }) });
  vi.stubGlobal('requestAnimationFrame', (done: (t: number) => void) => { done(0); return 0; });
  const screen = { id: 'chest', moment: 'choice' };
  const look = async () => ({ screen, controls });
  const show = async () => { pictures += 1; };
  return { page, cdp, controls, lists, keys, touches, screen, look, show, pictures: () => pictures, readLists: async () => lists.map((l) => ({ ...l })) };
}
interface Device { bring?: (control: Control, controls: Control[], screen: object, look: () => Promise<object>, how: object) => Promise<boolean> }

describe('the device\'s own way of bringing a cut card into view (bring)', () => {
  it('with keys: the focus is moved to the card, one picture is drawn so the page moves its list, and nothing is confirmed', async () => {
    const s = standIn();
    const device = driver('keyboard', { page: s.page, cdp: s.cdp }, 1, null) as Device;
    const wanted = s.controls[2]!;
    const brought = await device.bring!(wanted, s.controls, s.screen, s.look, { list: s.lists[0], by: bringBy(wanted, s.lists[0]!), show: s.show, lists: s.readLists });
    expect(brought).toBe(true);
    expect(s.keys).toEqual([SEAM.keys.next, SEAM.keys.next]);
    expect(s.keys).not.toContain(SEAM.keys.confirm);
    expect(s.pictures()).toBe(1);
  });
  it('with keys on a page whose focus does not come to the card: says so by false, and throws nothing', async () => {
    const s = standIn({ follows: false });
    const device = driver('keyboard', { page: s.page, cdp: s.cdp }, 1, null) as Device;
    const wanted = s.controls[2]!;
    await expect(device.bring!(wanted, s.controls, s.screen, s.look, { list: s.lists[0], by: bringBy(wanted, s.lists[0]!), show: s.show, lists: s.readLists })).resolves.toBe(false);
    expect(s.keys).not.toContain(SEAM.keys.confirm);
  });
  it('with a finger: lands inside the list, drags it the whole way against the list\'s, lifts, and the list has moved', async () => {
    const s = standIn();
    const device = driver('touch', { page: s.page, cdp: s.cdp }, 1, null) as Device;
    const wanted = s.controls[2]!;
    const by = bringBy(wanted, s.lists[0]!);
    const box = { ...s.lists[0]! };
    const brought = await device.bring!(wanted, s.controls, s.screen, s.look, { list: box, by, show: s.show, lists: s.readLists });
    expect(brought).toBe(true);
    expect(s.lists[0]!.at).toBeCloseTo(box.at + by);
    expect(s.touches[0]!.type).toBe('touchStart');
    expect(s.touches[s.touches.length - 1]!.type).toBe('touchEnd');
    for (const t of s.touches) if (t.at !== null) expect(t.at.y > box.y && t.at.y < box.y + box.height && t.at.x > box.x && t.at.x < box.x + box.width).toBe(true);
    // a finger that drags is no tap: more moves than one between a landing and a lift
    expect(s.touches.filter((t) => t.type === 'touchMove').length).toBeGreaterThan(s.touches.filter((t) => t.type === 'touchStart').length);
  });
  it('with a finger on a page whose list does not follow it: says so by false', async () => {
    const s = standIn({ drags: false });
    const device = driver('touch', { page: s.page, cdp: s.cdp }, 1, null) as Device;
    const wanted = s.controls[2]!;
    await expect(device.bring!(wanted, s.controls, s.screen, s.look, { list: { ...s.lists[0]! }, by: bringBy(wanted, s.lists[0]!), show: s.show, lists: s.readLists })).resolves.toBe(false);
  });
});

describe('the ride of the proof, by its own text', () => {
  const text = readFileSync(join(import.meta.dirname, '..', '..', 'tools', 'playproof.mjs'), 'utf8');
  it('asks cutCardOf of the rider\'s answer, brings by the device, and counts it in the route\'s chestChoices as `brought`', () => {
    expect(text).toContain('cutCardOf(live, id, controls)');
    expect(text).toContain('device.bring(');
    expect(text).toContain('chestChoices.brought += 1');
    expect(text).toMatch(/const chestChoices = \{[^}]*\bbrought: 0[^}]*\}/);
  });
});
