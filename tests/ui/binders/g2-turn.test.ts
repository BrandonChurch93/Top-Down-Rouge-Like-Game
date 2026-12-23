// The turn of the figure on its plinth (src/ui/binders/g2/turn.ts): the step read from the plan, the two
// arrows on the Store, the Outfitter and the Stable, and what the Store's composed files show of a turn.
// No number of the game and no word shown is typed: the step is the data's, checked against the plan's row.
import { describe, expect, it, vi } from 'vitest';
import { planTable } from '../../../src/data/index';
import type { BindContext } from '../../../src/ui/bind';
import { emptyKept } from '../../../src/ui/binders/g2/account';
import { standDye } from '../../../src/ui/binders/g2/store-dye-stand';
import { TURN, TURNED, turnOf, turnStepDeg, turned, turnedOn } from '../../../src/ui/binders/g2/turn';
import * as outfitter from '../../../src/ui/binders/outfitter';
import * as stable from '../../../src/ui/binders/stable';
import * as store from '../../../src/ui/binders/store';
import { freshRunUi } from '../../../src/ui/flow';
import type { LayoutElement, LayoutFile } from '../../../src/ui/layouts';
import type { Step } from '../../../src/ui/road';
import { FAMILIES, carried, pressable, storeOn, G2_READS_FILES_MS } from './g2-kit';
import type { Carried } from './g2-kit';

// The time limit of every test of this file, by its name (tests/ui/binders/g2-kit.ts; the lead's rule 1 of Dec 4, 2026, 1:22 AM MT).
vi.setConfig({ testTimeout: G2_READS_FILES_MS });

interface Turning { turn?: number }
interface Screen<V extends Turning> { id: string; fresh: () => V; again: (was: V) => V; press: (view: V, control: string) => Step<V> | null }
const KEPT = emptyKept();
const SCREENS: Screen<Turning>[] = [
  // The Store on a look's tab: a weapon stands in the medallion and is not turned (the test of the weapons' tab below).
  { id: 'store', fresh: () => ({ ...store.viewOf(KEPT), tab: store.LORD_TAB, picked: null }), again: (was) => store.viewOf(KEPT, was as store.StoreView), press: (v, c) => store.press(v as store.StoreView, c) },
  { id: 'outfitter', fresh: () => outfitter.viewOf(KEPT), again: (was) => outfitter.viewOf(KEPT, was as outfitter.OutfitView), press: (v, c) => outfitter.press(v as outfitter.OutfitView, c) },
  { id: 'stable', fresh: () => stable.viewOf(KEPT), again: (was) => stable.viewOf(KEPT, was as stable.StableView), press: (v, c) => stable.press(v as stable.StableView, c) },
];
const FRONT = turnOf({});
const STORE = carried('store');
const sibling = (of: Carried) => (moment: string): LayoutFile | null => STORE.find((c) => c.moment === moment && c.family === of.family && c.size === of.size)?.file ?? null;
function shown(of: Carried, view: store.StoreView): LayoutElement[] {
  const elements = structuredClone(of.file.elements);
  store.bind(elements, { screen: store.screens[0], state: null, ui: freshRunUi(), file: { ...of.file, elements }, sibling: sibling(of), view } as BindContext);
  return elements;
}
const art = (elements: LayoutElement[]): LayoutElement | undefined => elements.find((el) => el.name.startsWith(TURNED.art));

describe('the turn of the figure on its plinth', () => {
  it('steps by what the plan\'s row of the plinth says a tap, a key and a trigger step', () => {
    const rows = planTable('GAME-PLAN-settings').tables.flatMap((t) => t.rows).filter((r) => r.some((cell) => /turn the plinth/i.test(cell)));
    expect(rows.length).toBe([rows].length);
    const steps = rows[0]!.flatMap((cell) => [...cell.matchAll(/(\d+) deg(?: per tap| left\/right)/g)].map((m) => Number(m[1])));
    // The touch cell, the keyboard's and the controller's each name the step.
    expect(steps.length).toBeGreaterThanOrEqual([TURN.left, TURN.right, TURN].length);
    for (const step of steps) expect(step).toBe(turnStepDeg());
    expect(turnStepDeg()).toBeGreaterThan(FRONT);
  });

  it.each(SCREENS)('$id: an arrow turns the figure one step and the screen stays; the other arrow undoes it; a round comes back to the front', (screen) => {
    const front = screen.fresh();
    expect(turnOf(front)).toBe(FRONT);
    const right = screen.press(front, TURN.right);
    expect(right).toEqual({ kind: 'stay', view: { ...front, turn: FRONT + turnStepDeg() } });
    expect(turnOf(screen.press(right!.view, TURN.left)!.view)).toBe(FRONT);
    // Round to the right: every stand is another, until the front again; then the same round to the left, backwards.
    const stands: number[] = [];
    let view = front;
    do { stands.push(turnOf(view)); view = screen.press(view, TURN.right)!.view; } while (!stands.includes(turnOf(view)));
    expect(turnOf(view)).toBe(FRONT);
    expect(stands.length).toBeGreaterThan([TURN.left, TURN.right].length);
    for (const stand of stands.slice().reverse()) { view = screen.press(view, TURN.left)!.view; expect(turnOf(view)).toBe(stand); }
    // The turn is the screen's own: the account's view made again keeps it.
    expect(turnOf(screen.again(right!.view))).toBe(turnOf(right!.view));
    expect(turnOf(screen.again(front))).toBe(FRONT);
  });

  // A turn that stands BETWEEN two steps (a held key, a drag or the Right Stick turns the plinth smoothly:
  // game-plan/GAME-PLAN-settings.md, the row "Turn the plinth"; floor reader 4's ask of Dec 10, 2026, 7:06 PM MT,
  // row O2723): a tap goes to the NEXT WHOLE STEP that way, so the front, the one stand that shows the figure's
  // own picture, is reached again by taps. From a whole step a tap is the step it was (the test above).
  it('a tap from between two steps lands on the next whole step that way, and the front is reached again by taps', () => {
    const step = turnStepDeg(), part = step / [TURN.left, TURN.right].length;
    // The whole steps of a round, by the arrow itself.
    const round: number[] = [];
    let at: number = FRONT;
    do { round.push(at); at = turned(at, TURN.right)!; } while (!round.includes(at));
    for (const [n, whole] of round.entries()) {
      const next = round[(n + [whole].length) % round.length]!;
      const between = whole + part;
      expect(turned(between, TURN.right), `right from ${between}`).toBe(next);
      expect(turned(between, TURN.left), `left from ${between}`).toBe(whole);
    }
    // From anywhere between, taps to the right come to the front in no more taps than a round holds.
    let turn = round[[FRONT].length]! + part, taps = FRONT;
    while (turn !== FRONT && taps <= round.length) { turn = turned(turn, TURN.right)!; taps += [turn].length; }
    expect(turn).toBe(FRONT);
    expect(taps).toBeLessThanOrEqual(round.length);
  });

  it('the Store\'s weapons stand in the medallion: no arrow is composed on their tab, an arrow takes no press there, and a turn kept from a look\'s tab leaves the medallion as it is', () => {
    const fresh = store.viewOf(KEPT);
    expect(fresh.tab).toBe(store.FOUND_TAB);
    for (const arrow of [TURN.left, TURN.right]) expect(store.press(fresh, arrow)).toBeNull();
    const files = STORE.filter((c) => store.tabOn(c.file.elements) === store.FOUND_TAB);
    expect(files.length).toBeGreaterThan([].length);
    for (const c of files) {
      for (const arrow of [TURN.left, TURN.right]) expect(pressable(c.file), c.name).not.toContain(arrow);
      const view = storeOn(c.file.elements);
      // The turn is kept through the tab, and shown again on a look's tab; here the file is the front's.
      const kept: store.StoreView = { ...view, turn: turnStepDeg() };
      expect(shown(c, kept), c.name).toEqual(shown(c, view));
      expect(art(shown(c, kept))?.picture, c.name).toBeDefined();
      expect(store.press(kept, store.tabControl(store.LORD_TAB!))?.view.turn, c.name).toBe(turnStepDeg());
    }
  });

  it('a control that is neither arrow turns nothing', () => {
    expect(turned(FRONT, TURN.left + TURN.right)).toBeNull();
    expect(turned(FRONT, '')).toBeNull();
  });

  it('the two arrows are drawn on every one of the three screens, as a pair, and the screen takes them wherever they are live', () => {
    for (const screen of SCREENS) {
      const files = carried(screen.id).filter((c) => c.size === '');
      const drawn = files.filter((c) => pressable(c.file).includes(TURN.left));
      expect(drawn.length, screen.id).toBeGreaterThan([].length);
      for (const family of FAMILIES) expect(drawn.some((c) => c.family === family), `${screen.id} ${family}`).toBe(true);
      for (const c of files) {
        // Never one arrow without the other.
        expect(pressable(c.file).includes(TURN.right), c.name).toBe(pressable(c.file).includes(TURN.left));
      }
      for (const arrow of [TURN.left, TURN.right]) expect(screen.press(screen.fresh(), arrow)?.kind, `${screen.id} ${arrow}`).toBe('stay');
    }
  });

  it('the Store shows a turned figure as its composed moment of a turn does, and at the front the picture of the thing picked again', () => {
    const turnedFiles = STORE.filter((c) => c.moment === TURNED.moment);
    expect(turnedFiles.length).toBeGreaterThan([].length);
    for (const t of turnedFiles) {
      expect(turnedOn(t.file.elements), t.name).toBe(true);
      const view = storeOn(t.file.elements);
      expect(turnOf(view), t.name).toBe(turnStepDeg());
      // As composed: the view read off the file gives the file.
      expect(shown(t, view).map((el) => el.name), t.name).toEqual(t.file.elements.map((el) => el.name));
      // Turned back to the front, the stand-in gives way to the picture, as the sibling of the same tab and thing holds it.
      const front = store.press(view, TURN.left)!.view;
      expect(turnOf(front), t.name).toBe(FRONT);
      const back = shown(t, front);
      expect(turnedOn(back), t.name).toBe(false);
      const same = STORE.find((c) => c.moment === store.momentOf(front) && c.family === t.family && c.size === t.size)!;
      expect(same, t.name).toBeDefined();
      const picture = art(back)!;
      expect(picture, t.name).toBeDefined();
      expect(picture.name, t.name).toBe(`${TURNED.art}${view.picked}`);
      expect(picture.picture, t.name).toContain(String(view.picked));
      expect(picture.box, t.name).toEqual(art(same.file.elements)!.box);
      // And from the sibling at the front, one press of an arrow shows the stand-in in the picture's place.
      const sameView = storeOn(same.file.elements);
      const poses = new Set<string>();
      for (const arrow of [TURN.left, TURN.right]) {
        const next = store.press(sameView, arrow)!.view;
        const away = shown(same, next);
        expect(art(away), `${same.name} ${arrow}`).toBeUndefined();
        const stand = away.find((el) => el.name === TURNED.name);
        if (sameView.tab === 'armour') {
          expect(sameView.picked).toBe('armour_tourney_champion');
          const angle = arrow === TURN.right ? turnStepDeg() : 360 - turnStepDeg();
          const expected: LayoutElement = { name: TURNED.name, box: art(same.file.elements)!.box! };
          standDye(expected, 'dye_default', 'armour_tourney_champion', angle);
          expect(expected.children?.length).toBeGreaterThan(0);
          expect(stand, `${same.name} ${arrow}`).toEqual(expected);
          poses.add(JSON.stringify(stand!.children));
          const undo = arrow === TURN.right ? TURN.left : TURN.right;
          expect(shown(same, store.press(next, undo)!.view)).toEqual(shown(same, sameView));
        } else {
          expect(stand, `${same.name} ${arrow}`).toEqual(t.file.elements.find((el) => el.name === TURNED.name));
        }
        expect(away.length, same.name).toBe(same.file.elements.length);
      }
      if (sameView.tab === 'armour') expect(poses.size).toBe(2);
      // With no sibling at hand the file stays as it is.
      const alone = structuredClone(same.file.elements);
      store.show(alone, store.press(sameView, TURN.right)!.view);
      expect(turnedOn(alone), same.name).toBe(false);
    }
  });
});
