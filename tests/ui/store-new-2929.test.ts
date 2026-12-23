// LR430 (2, 3) and game-plan/rulings/LR511.md:174 (17)(ae). Test the
// painter's input, not a NEW key in a file or the account flag alone.
import { describe, expect, it } from 'vitest';
import { roomUnderBanner } from '../../src/ui/binders/g2/banner-room';
import {
  bind, deedTarget, holdsNew, itemOf, momentOf, newSaveView, press, SEEN_NEW,
  stateOf, STOCK, stockOf, tabControl, tileControl,
} from '../../src/ui/binders/store';
import type { StoreView } from '../../src/ui/binders/store';
import type { Composed } from '../../src/ui/compose';
import { words } from '../../src/ui/words';
import type { Rect } from '../../src/ui/window-rule';
import { carried, composedOf, contextOf, FAMILIES, G2_READS_FILES_MS, TEXT_SIZES } from './binders/g2-kit';
import type { Carried } from './binders/g2-kit';

const files = carried('store');
const windows = FAMILIES.flatMap(family => TEXT_SIZES.map(size => files.filter(f => f.family === family && f.size === size)));
const galaxy = 'dye_galaxy';
const rune = 'rune_stones';
const ink = words('menu.main.new');

// Model a *completed* deed as posted by settle.ts -> layDeeds. The id of
// its reward, not the achievement id, is both unlocked and newly granted.
function grant(id: string, achievement: string): StoreView {
  const item = itemOf(id)!;
  expect(item.lock).toEqual({ kind: 'deed', deed: achievement });
  const target = deedTarget(achievement);
  if (target === null) throw new Error(achievement);
  const view = { ...newSaveView(item.tab), gold: 0, deeds: { [achievement]: target }, owned: [id], fresh: [id] };
  expect(stateOf(view, item)).toBe('owned');
  expect(stockOf(view).map(i => i.id)).toContain(id);
  return view;
}

function tapped(view: StoreView, id: string): StoreView {
  const step = press(view, tileControl(id));
  if (step?.kind !== 'deed') throw new Error('Expected the Store to dispatch a deed for ' + id);
  expect(step.deed).toMatchObject({ type: SEEN_NEW, thing: id });
  // The writer's in-memory removal in core.done, independent of whether
  // the later write succeeds. No save or retry is executed by this test.
  const seen = { ...step.view, fresh: view.fresh.filter(key => key !== id) };
  expect(seen.tagged).toContain(id);
  expect(holdsNew(seen)).toBe(false);
  return seen;
}

function switched(view: StoreView, tab: string): StoreView {
  const step = press(view, tabControl(tab));
  if (step?.kind !== 'stay') throw new Error('Expected the Store tab ' + tab);
  return step.view;
}

// Use the live moment, including the built owned/short forms. The stock
// has 24 dyes; a page-wide NEW or a tag on the first row is not evidence
// for Galaxy. Scroll to the control's own reach before inspecting its ink.
function page(forms: Carried[], view: StoreView, id: string | null, storage = false): Composed {
  const moment = momentOf(view, forms.map(f => f.moment));
  const of = forms.find(f => f.moment === moment);
  if (!of) throw new Error('No Store form: ' + moment);
  const room = roomUnderBanner('store', of.file, moment, storage ? 'storage' : null,
    name => forms.find(f => f.moment === name)?.file ?? null);
  const elements = structuredClone(room.file.elements);
  bind(elements, { ...contextOf('store', of, elements, view), sibling: room.sibling });
  const first = composedOf(room.file, elements);
  if (id === null) return first;
  const control = tileControl(id);
  const reach = first.controls.find(c => c.id === control)?.reach ?? 0;
  const there = composedOf(room.file, elements, { scroll: { [STOCK]: reach } });
  const chosen = there.controls.find(c => c.id === control);
  expect(chosen, of.name + ': ' + control).toMatchObject({ enabled: true, unseen: false, list: STOCK });
  const frame = there.scrolls.find(s => s.name === STOCK)!.rect;
  expect(inside(chosen!.drawn, frame), of.name + ': whole ' + control).toBe(true);
  if (storage) expect(there.controls.some(c => c.id === 'menu.save.retry' && c.enabled && !c.unseen)).toBe(true);
  return there;
}

function inside(r: Rect, box: Rect): boolean {
  const epsilon = 0.01;
  return r.x >= box.x - epsilon && r.y >= box.y - epsilon &&
    r.x + r.width <= box.x + box.width + epsilon && r.y + r.height <= box.y + box.height + epsilon;
}

function countOn(p: Composed, control: string, tab: boolean): number {
  const c = p.controls.find(candidate => candidate.id === control);
  if (!c || c.unseen) throw new Error('Missing visible control: ' + control);
  const box = c.drawn;
  return p.items.filter(item => {
    if (item.kind !== 'text' || item.text !== ink || item.alpha <= 0 || item.sizePx <= 0) return false;
    const r = item.rect;
    if (r.width <= 0 || r.height <= 0 || (item.clip && !inside(r, item.clip))) return false;
    // Tab badges straddle the top edge; tile labels live inside the tile.
    return tab ? r.x < box.x + box.width && r.x + r.width > box.x &&
      r.y < box.y + box.height && r.y + r.height > box.y : inside(r, box);
  }).length;
}

function audit(view: StoreView, id: string, tileCount: number, tabCount: number | null, storage = false): void {
  // Other families can receive the page-level banner instead. Only the
  // sideways column is under test when the binder itself must lay Retry.
  const cases = storage ? windows.filter(forms => forms[0]!.family === 'sideways_phone') : windows;
  expect(cases).toHaveLength(storage ? 3 : 12);
  for (const forms of cases) {
    const p = page(forms, view, id, storage);
    const at = forms[0]!.family + forms[0]!.size + ': ' + id + (storage ? ' storage' : ' calm');
    expect.soft(countOn(p, tileControl(id), false), at + ' tile').toBe(tileCount);
    if (tabCount !== null) expect.soft(countOn(p, tabControl(view.tab), true), at + ' tab').toBe(tabCount);
  }
}

describe('Store NEW on the actual controls (2929)', () => {
  it('does not mark the original dye or an unrevealed loan', () => {
    const base = newSaveView('dyes');
    expect(itemOf('dye_default')!.lock.kind).toBe('start');
    expect(holdsNew(base)).toBe(false);
    audit(base, 'dye_default', 0, 0);
    const hidden = { ...newSaveView('weapons'), fresh: [rune] };
    expect(holdsNew(hidden)).toBe(false);
    for (const forms of windows) {
      const p = page(forms, hidden, null);
      expect(p.controls.some(c => c.id === tileControl(rune))).toBe(false);
      expect(countOn(p, tabControl(hidden.tab), true)).toBe(0);
    }
  }, G2_READS_FILES_MS);

  it('shows the revealed Rune Stones on their tile and tab, including under storage failure', () => {
    const found = { ...newSaveView('weapons'), gold: 0, fresh: [rune], revealed: [rune] };
    audit(found, rune, 1, 1);
    audit(found, rune, 1, 1, true);
  }, G2_READS_FILES_MS);

  it('marks Dyes before it opens even when no weapon has been found', () => {
    const earned = grant(galaxy, 'achievement_slayer_of_hosts');
    const onWeapons = switched(earned, 'weapons');
    expect(holdsNew(onWeapons)).toBe(true);
    for (const forms of windows) {
      const p = page(forms, onWeapons, null);
      expect.soft(countOn(p, tabControl(earned.tab), true), forms[0]!.name).toBe(1);
      expect(countOn(p, tabControl(onWeapons.tab), true)).toBe(0);
    }
  }, G2_READS_FILES_MS);

  it('marks each earned dye on its own row and tab before the tap', () => {
    audit(grant(galaxy, 'achievement_slayer_of_hosts'), galaxy, 1, 1);
    audit(grant('dye_many_coloured', 'achievement_keeper_of_the_bestiary'), 'dye_many_coloured', 1, 1);
    audit(grant('dye_obsidian_ember', 'achievement_unbroken_oath'), 'dye_obsidian_ember', 1, 1);
  }, G2_READS_FILES_MS);

  it('marks earned armour on its own tile and tab', () => {
    audit(grant('armour_winged_helm', 'achievement_unscathed'), 'armour_winged_helm', 1, 1);
  }, G2_READS_FILES_MS);

  it('keeps the seen Galaxy tag on the tile after a tap, a refusal and removal of the warning', () => {
    const seen = tapped(grant(galaxy, 'achievement_slayer_of_hosts'), galaxy);
    // O3937 concerns the tab after seeing the last item. Do not assert
    // that it must linger just because this tile must keep its tag.
    audit(seen, galaxy, 1, null);
    audit(seen, galaxy, 1, null, true);
    audit(seen, galaxy, 1, null);
  }, G2_READS_FILES_MS);

  it('clears both marks after leaving and returning to the seen item', () => {
    const seen = tapped(grant(galaxy, 'achievement_slayer_of_hosts'), galaxy);
    const back = switched(switched(seen, 'weapons'), seen.tab);
    expect(back.tagged).toBeUndefined();
    audit(back, galaxy, 0, 0);
  }, G2_READS_FILES_MS);
});
