// The Resume Run panel's binder: the saved run's land, level and clock, and what it carried with its ranks, on
// the panel and on the Resume card behind it. Every expectation is read from the data, from the view or from
// the layout as carried; no number of the game is typed.
import '../fit/limit-files';
import { describe, expect, it } from 'vitest';
import { fusions, levels, relics, settingNumber, weapons } from '../../../src/data/index';
import { clockText, count, each, kids, named } from '../../../src/ui/bind';
import { BINDERS, bound } from '../../../src/ui/bound';
import { saveA } from '../../../src/ui/binders/fixtures/account';
import { emptyKept, rideOf } from '../../../src/ui/binders/g2/account';
import { artLaid } from '../../../src/ui/item-art';
import type { SavedRun } from '../../../src/ui/binders/fixtures/account';
import { KINDS, UNREADABLE, bind, cellsOf, pictureOf, resumeMoment, screens, show, shownId, shownView } from '../../../src/ui/binders/resume_panel';
import type { Kind, ResumeView } from '../../../src/ui/binders/resume_panel';
import { freshRunUi } from '../../../src/ui/flow';
import type { LayoutElement, LayoutFile } from '../../../src/ui/layouts';
import { nameOf, words } from '../../../src/ui/words';
import { WINDOWS, boundBy, everyFile, fileOf, inWindow, keysOf, momentsOf, said, wordFaults } from './screens3_helpers';
import * as reducer from '../../../src/ui/binders/resume_panel';
import { evolvedOf } from '../../../src/ui/binders/codex_armoury';
import { needOf, widths } from '../../../src/ui/own-words';
import { designBox } from '../../../src/ui/window-rule';
import type { Family } from '../../../src/ui/window-rule';
import { judge } from '../fit/measure';
import { liveControls, pressFaults } from './screens3_helpers';
import type { Dead } from './screens3_helpers';
import { ruled } from './g3-rules';

// The table of widths is its own chunk of the game: it is here before anything is measured.
await widths();

const SCREEN = 'resume_panel';
const files = everyFile(SCREEN);

it('shows the equipped look with the saved mount and weapon, not the next loadout', () => {
  const view = shownView();
  if (view.run === UNREADABLE) throw new Error('Expected the saved ride fixture');
  const saved = { ...view.run, mount: 'mount_giant_boar', weapons: [{ id: 'longbow', rank: 2 }] };
  const run = rideOf({ ...emptyKept(), run: saved, loadout: { mount: 'mount_destrier', starter: 'greatsword' },
    look: { Armour: 'armour_lion_knight', Dyes: 'dye_azure_and_gold' } })!;
  const elements = structuredClone(fileOf(SCREEN, 'panel', 'computer').elements);
  show(elements, { ...view, run });
  expect(named(elements, 'rider layer (knight; Greatsword rider owed)')?.part).toBe('picture.mount_giant_boar');
  for (const screen of ['main_menu', SCREEN]) {
    const addresses = [...each(elements)].map(el => artLaid(el, screen)?.address);
    expect(addresses).toContain('assets/outfit/loadout/armour_lion_knight-helm.webp');
    expect(addresses).toContain('assets/outfit/loadout/dye_azure_and_gold.webp');
    expect(addresses.filter(a => a === 'assets/items/longbow.webp')).toHaveLength(2);
  }
  expect(saved).not.toHaveProperty('look');
});

it('shows the saved species on Resume only when the run is readable', () => {
  const view = shownView();
  if (view.run === UNREADABLE) throw new Error('Expected the saved ride fixture');
  const file = fileOf(SCREEN, 'panel', 'computer');
  const rider = 'rider layer (knight; Greatsword rider owed)';
  const elements = structuredClone(file.elements);
  show(elements, { ...view, run: { ...view.run, mount: 'mount_war_bear' } });
  expect(named(elements, rider)?.part).toBe('picture.mount_war_bear');
  const unreadable = structuredClone(file.elements);
  show(unreadable, { ...view, run: UNREADABLE });
  expect(named(unreadable, rider)).toEqual(named(file.elements, rider));
});

/** KIT 85: expect the carried panel in full, with only its dark box's Close mark in light ink. */
function withLightClose(file: LayoutFile): LayoutElement[] {
  const copy = structuredClone(file.elements);
  const panels = copy.filter(el => el.name === 'panel');
  expect(panels).toHaveLength(1);
  const closes = panels[0]!.children!.filter(el => el.name === 'Close');
  expect(closes).toHaveLength(1);
  expect(closes[0]!.part).toBe('button.iconbox');
  expect(closes[0]!.icon).toBe('icon.close');
  closes[0]!.icon = 'icon.close.light';
  return copy;
}

/** The files that show a run's values, and those of a run this build cannot read. */
const readable = files.filter((c) => keysOf(c.file.elements).has('menu.resume.land'));
const unreadable = files.filter((c) => !keysOf(c.file.elements).has('menu.resume.land'));
const landName = (code: string): string => levels.find((l) => l.code === code)!.name;
const pips = (el: LayoutElement): LayoutElement[] => kids(el).filter((k) => / rank pip /.test(k.name));
const filled = (el: LayoutElement): number => pips(el).filter((p) => p.state!.includes('filled')).length;
const pictures = (el: LayoutElement): LayoutElement[] => kids(el).filter((k) => / (picture|art)$/.test(k.name));
const sizeOf = (el: LayoutElement): number[] => el.box!.slice(KINDS.length);
const placeOf = (el: LayoutElement): number[] => el.box!.slice(0, KINDS.length);
const stripSlots = (elements: LayoutElement[]): LayoutElement[] => kids(named(elements, 'Resume card build') ?? { name: '' }).filter((k) => k.name.startsWith('Resume card build slot '));

/** A run with the first `w` weapons and the first `r` relics of the data, each at a rank that differs from its neighbour's. */
function runOf(w: number, r: number): SavedRun {
  const cap = settingNumber('rank_cap');
  const rank = (i: number): number => cap - (i % cap);
  const a = saveA().run!;
  return {
    ...a,
    weapons: Object.keys(weapons).slice(0, w).map((id, i) => ({ id, rank: rank(i) })),
    relics: relics.order.slice(0, r).map((id, i) => ({ id, rank: rank(i + 1) })),
  };
}
const viewOf = (run: SavedRun): ResumeView => ({ ...shownView(), run });

/** The panel as it must stand with `view` shown, against the file as carried. */
function expectShown(elements: LayoutElement[], file: LayoutFile, view: ResumeView): void {
  const run = view.run as SavedRun;
  const lines: [string, string][] = [
    ['menu.resume.land', words('menu.resume.land', { land: landName(run.land) })],
    ['menu.resume.level', words('menu.resume.level', { level: run.level })],
    ['menu.resume.clock', words('menu.resume.clock', { clock: clockText(run.clock) })],
  ];
  for (const [key, line] of lines) {
    const els = [...each(elements)].filter((el) => el.text_key === key);
    expect(els.length).toBeGreaterThan(0);
    for (const el of els) expect(said(el)).toBe(line);
  }
  // The Title behind (the upright phone's `over_title`) shows no wallet; the Main does.
  expect(named(elements, 'wallet') !== null).toBe(named(file.elements, 'wallet') !== null);
  for (const el of each(elements)) if (el.name === 'wallet') expect(said(el)).toBe(count(view.wallet));
  const sample = { weapons: cellsOf(file.elements, 'weapons'), relics: cellsOf(file.elements, 'relics') };
  const sampleTile = [...sample.weapons.values()].find((c) => c.tile !== null)!.tile!;
  const sampleSlot = KINDS.flatMap((k) => [...sample[k].values()]).find((c) => c.slot !== null)!.slot!;
  const hasNames = [...sample.weapons.values()].some((c) => c.name !== null);
  for (const kind of KINDS) {
    const other: Kind = KINDS.find((k) => k !== kind)!;
    const cells = cellsOf(elements, kind);
    expect([...cells.keys()]).toEqual([...sample[kind].keys()]);
    for (const [n, cell] of cells) {
      const item = run[kind][n - 1];
      const was = sample[kind].get(n)!;
      if (item !== undefined) {
        expect(cell.slot).toBeNull();
        const tile = cell.tile!;
        expect(shownId(tile)).toBe(item.id);
        expect(filled(tile)).toBe(item.rank);
        expect(pips(tile).length).toBe(pips(sampleTile).length);
        expect(pictures(tile).map((p) => p.picture)).toEqual(pictures(sampleTile).map((p) => (p.picture === undefined ? undefined : pictureOf(p.picture, item.id))));
        expect(sizeOf(tile)).toEqual(sizeOf(sampleTile));
        if (was.tile !== null) expect(tile.box).toEqual(was.tile.box);
        // A tile where the file drew a slot lies in its row's line and in the other row's column.
        else {
          const [x, y] = placeOf(tile);
          expect(x).toBe(placeOf(sample[other].get(n)!.tile!)[0]);
          expect(y).toBe(placeOf([...sample[kind].values()].find((c) => c.tile !== null)!.tile!)[1]! + placeOf(sample[other].get(n)!.tile!)[1]! - placeOf(sample[other].get([...sample[kind]].find(([, c]) => c.tile !== null)![0])!.tile!)[1]!);
        }
        expect(cell.name !== null).toBe(hasNames);
        if (cell.name !== null) {
          expect(cell.name.hidden).not.toBe(true);
          expect(said(cell.name)).toBe(nameOf(item.id));
          if (was.name !== null) expect(cell.name.box).toEqual(was.name.box);
        }
      } else {
        expect(cell.tile).toBeNull();
        const slot = cell.slot!;
        expect(kids(slot)).toEqual([]);
        expect(sizeOf(slot)).toEqual(sizeOf(sampleSlot));
        expect({ ...slot, name: '', box: [] }).toEqual({ ...sampleSlot, name: '', box: [] });
        if (was.slot !== null) expect(slot.box).toEqual(was.slot.box);
        if (cell.name !== null) expect(cell.name.hidden).toBe(true);
      }
    }
  }
  // The strip of the Resume card behind: the weapons' slots, then the relics'.
  const slots = stripSlots(elements);
  const half = slots.length / KINDS.length;
  slots.forEach((slot, i) => {
    const item = run[KINDS[Math.floor(i / half)]!][i % half];
    expect(slot.box).toEqual(stripSlots(file.elements)[i]!.box);
    if (item === undefined) { expect(kids(slot)).toEqual([]); return; }
    expect(slot.name.endsWith(`, ${nameOf(item.id)}`)).toBe(true);
    expect(filled(slot)).toBe(item.rank);
    for (const p of pictures(slot)) if (p.picture !== undefined) expect(p.picture).toBe(pictureOf(p.picture, item.id));
    for (const k of kids(slot)) expect(k.name.startsWith(slot.name)).toBe(true);
  });
}

describe('the binder of the Resume Run panel', () => {
  it('is found by its file, and shows the lists\' fixture until the save exists: Save A, a run paused on Keep Level 4', () => {
    for (const id of screens) expect(BINDERS[id]).toBe(bind);
    const a = saveA();
    expect(shownView()).toEqual({ wallet: a.wallet, open: a.open, run: a.run });
    expect(momentsOf(SCREEN).length * files.length).toBeGreaterThan(0);
  });

  it('Save A keeps the carried file apart from the pointed rules and light Close: every moment but the boss note\'s, every family and text size', () => {
    for (const { moment, file } of readable) {
      const elements = boundBy(bind, SCREEN, file);
      expectShown(elements, file, shownView());
      // The boss note's file is a layout fixture with a clock of its own (its `notes`); every other is Save A.
      if (moment !== 'boss_note') expect(elements).toEqual(ruled(withLightClose(file)));
    }
  });

  it('a run that carries one weapon and no relic: one tile with its rank and name, every other cell an empty slot', () => {
    const view = viewOf(runOf([shownView()].length, 0));
    for (const { file } of readable) {
      const elements = structuredClone(file.elements);
      show(elements, view);
      expectShown(elements, file, view);
    }
  });

  it('a run that fills every cell: the empty slots of the file become tiles in their rows, with ranks and names', () => {
    for (const { file } of readable) {
      const view = viewOf(runOf(cellsOf(file.elements, 'weapons').size, cellsOf(file.elements, 'relics').size));
      const elements = structuredClone(file.elements);
      show(elements, view);
      expectShown(elements, file, view);
    }
  });

  it('another land, level and clock, and another wallet, stand on every line that shows them', () => {
    const a = shownView();
    const land = levels.find((l) => l.code !== a.open.land)!;
    const run = { ...(a.run as SavedRun), land: land.code!, level: land.levels.length, clock: (a.run as SavedRun).clock + settingNumber('sim_step_hz') };
    const view: ResumeView = { wallet: a.wallet + run.clock, open: { land: land.code!, level: land.levels.length }, run };
    for (const { file } of readable) {
      const elements = structuredClone(file.elements);
      show(elements, view);
      expectShown(elements, file, view);
      for (const el of each(elements)) if (el.text_key === 'menu.main.land_line') expect(said(el)).toBe(words('menu.main.land_line', { land: land.name, level: land.levels.length }));
    }
  });

  it('lays the view the road hands it, on every file, and the fixture where the road hands none', () => {
    const a = shownView();
    const land = levels.find((l) => l.code !== (a.run as SavedRun).land)!;
    const handed = (file: LayoutFile, view: ResumeView): LayoutElement[] => {
      const elements = structuredClone(file.elements);
      bind(elements, { screen: SCREEN, state: null, ui: freshRunUi(), file, view });
      return elements;
    };
    const laid = (file: LayoutFile, view: ResumeView): LayoutElement[] => {
      const elements = structuredClone(file.elements);
      show(elements, view, file);
      // The binder lays the pointed rule from the kit after the view (src/ui/pointed-rule.ts).
      return ruled(elements);
    };
    for (const { file } of readable) {
      const view: ResumeView = { wallet: a.wallet + a.open.level, open: { land: land.code!, level: land.levels.length }, run: { ...runOf(KINDS.length, [a].length), land: land.code!, level: land.levels.length, clock: (a.run as SavedRun).clock + (a.run as SavedRun).clock } };
      const elements = handed(file, view);
      expect(elements).toEqual(laid(file, view));
      expectShown(elements, file, view);
      // Nothing of the fixture's ride is left where the handed ride differs: its land, its level, its clock.
      expect(elements).not.toEqual(boundBy(bind, SCREEN, file));
      expect(boundBy(bind, SCREEN, file)).toEqual(laid(file, a));
    }
    for (const { file } of unreadable) {
      const view: ResumeView = { wallet: a.wallet + a.open.level, open: a.open, run: UNREADABLE };
      const elements = handed(file, view);
      expect(elements).toEqual(laid(file, view));
      if (named(elements, 'wallet') !== null) expect(said(named(elements, 'wallet')!)).toBe(count(view.wallet));
      expect(keysOf(elements).has('menu.resume.incompatible')).toBe(true);
    }
  });

  it('the sideways phone names a tile in focus: the name of the item now on that tile', () => {
    const file = fileOf(SCREEN, 'tile_name', 'sideways_phone');
    const tip = (els: LayoutElement[]): LayoutElement => [...each(els)].find((el) => el.name.startsWith('tile name, ') && el.name_id !== undefined)!;
    const cell = [...cellsOf(file.elements, 'weapons')].find(([, c]) => c.tile !== null && shownId(c.tile) === tip(file.elements).name_id)![0];
    const view = viewOf(runOf(cellsOf(file.elements, 'weapons').size, 0));
    const elements = structuredClone(file.elements);
    show(elements, view);
    expect(said(tip(elements))).toBe(nameOf((view.run as SavedRun).weapons[cell - 1]!.id));
  });

  it('a run this build cannot read shows no value of the run: the file\'s reason stands, with the wallet', () => {
    expect(unreadable.length).toBeGreaterThan(0);
    const view: ResumeView = { ...shownView(), run: UNREADABLE };
    for (const { moment, file } of unreadable) {
      expect(['incompatible', 'discard_prompt']).toContain(moment);
      const elements = structuredClone(file.elements);
      show(elements, view);
      expect(elements).toEqual(withLightClose(file));
      expect(keysOf(elements).has('menu.resume.incompatible')).toBe(true);
    }
    expect(resumeMoment(view)).toBe('incompatible');
    expect(resumeMoment(view, true)).toBe('discard_prompt');
    expect(resumeMoment(shownView())).toBe('panel');
    expect(resumeMoment(viewOf({ ...(shownView().run as SavedRun), atBoss: true }))).toBe('boss_note');
    for (const m of ['incompatible', 'discard_prompt', 'panel', 'boss_note']) expect(momentsOf(SCREEN)).toContain(m);
  });

  it('every word is a text key the data holds, with no blank left open; and it composes in the four windows', () => {
    for (const { file } of files) expect(wordFaults(boundBy(bind, SCREEN, file))).toEqual([]);
    for (const window of WINDOWS) {
      const made = momentsOf(SCREEN).map((moment) => inWindow(bind, SCREEN, moment, window)).filter((c) => c !== null);
      expect(made.length).toBeGreaterThan(0);
      for (const c of made) expect(c!.controls.map((k) => k.id)).toContain('menu.resume.resume');
    }
  });

  it('leaves the file untouched, and a screen opened from outside as its file stands', () => {
    const file = fileOf(SCREEN, 'panel');
    const before = JSON.stringify(file);
    expect(bound(SCREEN, file, null, freshRunUi(), true)).not.toBe(file);
    expect(JSON.stringify(file)).toBe(before);
    expect(bound(SCREEN, file, null, freshRunUi(), false)).toBe(file);
  });
});

describe('the Resume panel\'s reducer', () => {
  const DEAD: Dead[] = [];
  const saved = shownView();
  const lost: ResumeView = { ...saved, run: UNREADABLE };
  /** The view a moment was composed for. */
  const viewAt = (moment: string): ResumeView => (moment === resumeMoment(lost, true) ? { ...lost, discarding: true } : moment === resumeMoment(lost) ? lost : saved);

  it('takes every control a composed moment leaves live', () => {
    for (const moment of momentsOf(SCREEN)) {
      const view = viewAt(moment);
      const ids = liveControls(bind, SCREEN, moment);
      expect(ids.length, moment).toBeGreaterThan(0);
      expect(pressFaults((id) => reducer.press(view, id) !== null, ids, DEAD), moment).toEqual([]);
    }
  });

  it('the X returns, RESUME asks the save for the run and rides, ABANDON opens its prompt, a tile names its item', () => {
    expect(reducer.press(saved, reducer.CLOSE)).toEqual({ kind: 'back', view: saved });
    expect(reducer.press(saved, reducer.RESUME)).toEqual({ kind: 'deed', view: saved, deed: { type: 'resume' }, then: { screen: reducer.RIDE } });
    expect(reducer.press(saved, reducer.ABANDON)).toEqual({ kind: 'open', view: saved, screen: reducer.ABANDON_CONFIRM, with: { road: 'resume' } });
    expect(BINDERS[reducer.ABANDON_CONFIRM]).toBeDefined();
    expect(reducer.press(saved, reducer.DISCARD)).toBeNull();
    const run = saved.run as SavedRun;
    for (const kind of KINDS) {
      for (const [slot, cell] of cellsOf(fileOf(SCREEN, resumeMoment(saved)).elements, kind)) {
        if (cell.tile === null || shownId(cell.tile) === '') continue;
        const id = shownId(cell.tile);
        const step = reducer.press(saved, cell.tile.name.toLowerCase().replace(/[^a-z0-9]+/g, '_'));
        expect(step, `${kind} ${slot} of ${run.land}`).toEqual({ kind: 'stay', view: { ...saved, named: id } });
      }
    }
  });

  it('a run that cannot be read: DISCARD RUN opens the prompt, CANCEL closes it, DISCARD asks the save to drop the run and returns', () => {
    expect(reducer.press(lost, reducer.RESUME)).toBeNull();
    expect(reducer.press(lost, reducer.ABANDON)).toBeNull();
    const asked = reducer.press(lost, reducer.DISCARD)!;
    expect(asked).toEqual({ kind: 'stay', view: { ...lost, discarding: true } });
    expect(resumeMoment(asked.view)).toBe(resumeMoment(lost, true));
    expect(reducer.press(asked.view, reducer.CANCEL)).toEqual({ kind: 'stay', view: { ...lost, discarding: false } });
    expect(reducer.press(asked.view, reducer.DISCARD_GO)).toEqual({ kind: 'deed', view: { ...lost, discarding: false }, deed: { type: 'discard_run' }, then: 'back' });
    expect(reducer.press(asked.view, reducer.CLOSE)).toBeNull();
  });
});

describe('the name plate of a tile (the sideways phone: game-plan/SCREENS-menus.md l.545, LR500)', () => {
  const tips = files.filter((c) => c.moment === reducer.TILE_NAME);
  const saved = shownView();
  type Abs = { x: number; y: number; w: number; h: number };
  /** Every element with its box in the file's own units. */
  const placed = (elements: LayoutElement[]): Map<LayoutElement, Abs> => {
    const out = new Map<LayoutElement, Abs>();
    const walk = (list: LayoutElement[], x: number, y: number): void => {
      for (const el of list) {
        if (el.box === undefined) continue;
        const [bx, by, w, h] = el.box as [number, number, number, number];
        out.set(el, { x: x + bx, y: y + by, w, h });
        walk(kids(el), x + bx, y + by);
      }
    };
    walk(elements, 0, 0);
    return out;
  };
  const tipOf = (elements: LayoutElement[]): { tip: LayoutElement; plate: LayoutElement; pointer: LayoutElement } => {
    const tip = [...each(elements)].find((el) => el.name.startsWith('tile name, ') && kids(el).length > 0)!;
    const plate = kids(tip).find((k) => k.name_id !== undefined)!;
    return { tip, plate, pointer: kids(tip).find((k) => k !== plate)! };
  };
  /** Every item a run may carry on a tile: the weapons, their evolved forms and the fusions; the relics. */
  const carried: Record<Kind, string[]> = {
    weapons: [...new Set([...Object.keys(weapons), ...Object.keys(weapons).map(evolvedOf).filter((id) => id !== ''), ...Object.keys(fusions)])],
    relics: [...relics.order],
  };
  /** The run of `runOf` with `id` on the cell `n` of its kind (the item that stood there takes the place `id` had, if it had one). */
  const withAt = (run: SavedRun, kind: Kind, n: number, id: string): SavedRun => {
    const row = run[kind].map((item) => ({ ...item }));
    const had = row.findIndex((item) => item.id === id);
    if (had >= 0) row[had]!.id = row[n - 1]!.id;
    row[n - 1]!.id = id;
    return { ...run, [kind]: row };
  };

  it('is a moment of the sideways phone alone; a view with a tile named asks for it where the family holds it, and for the panel where it does not', () => {
    expect(tips.length).toBeGreaterThan(0);
    for (const c of tips) expect(files.filter((o) => o.moment === c.moment && o.size === c.size).map((o) => o.family)).toEqual([c.family]);
    const id = (saved.run as SavedRun).weapons[0]!.id;
    const named: ResumeView = { ...saved, named: id };
    const held = [...new Set(files.filter((c) => c.family === tips[0]!.family).map((c) => c.moment))];
    expect(resumeMoment(named, false, held)).toBe(reducer.TILE_NAME);
    const without = [...new Set(files.filter((c) => c.family !== tips[0]!.family).map((c) => c.moment))];
    expect(resumeMoment(named, false, without)).toBe(resumeMoment(saved));
    expect(resumeMoment(named)).toBe(resumeMoment(saved));
    expect(resumeMoment(saved, false, held)).toBe(resumeMoment(saved));
    const atBoss: ResumeView = { ...named, run: { ...(saved.run as SavedRun), atBoss: true } };
    expect(resumeMoment(atBoss, false, held)).toBe(resumeMoment({ ...atBoss, named: undefined }));
  });

  it('lays the file\'s own plate where the lists laid it: the rule of the plate gives the composed box at each Text size', () => {
    for (const { file } of tips) {
      const elements = structuredClone(file.elements);
      show(elements, saved, file);
      expect(elements).toEqual(withLightClose(file));
      const named = structuredClone(file.elements);
      show(named, { ...saved, named: tipOf(file.elements).plate.name_id! }, file);
      expect(named).toEqual(withLightClose(file));
    }
  });

  it('gives the plate to the tile named, for every item on every cell: its name on one line, clear of its tile and of the head\'s word, inside the design box, the pointer at the tile', () => {
    const widest: string[] = [];
    for (const { file, family, size } of tips) {
      const box = designBox(family as Family);
      const was = tipOf(file.elements);
      // The file's own measures: how far its pointer stands from its tile, the pointer's height, and how far it stands into the plate.
      const drawn = placed(file.elements);
      const [p0, a0] = [drawn.get(was.plate)!, drawn.get(was.pointer)!];
      const t0 = drawn.get([...cellsOf(file.elements, 'weapons').values()].find((c) => c.tile !== null && shownId(c.tile) === was.plate.name_id)!.tile!)!;
      const under = p0.y >= t0.y + t0.h;
      const gap = under ? a0.y - (t0.y + t0.h) : t0.y - (a0.y + a0.h);
      const ph = a0.h;
      const into = under ? a0.y + a0.h - p0.y : p0.y + p0.h - a0.y;
      let most = { wide: 0, id: '' };
      for (const kind of KINDS) {
        const cells = cellsOf(file.elements, kind);
        for (const n of cells.keys()) {
          for (const id of carried[kind]) {
            const view: ResumeView = { ...viewOf(withAt(runOf(cellsOf(file.elements, 'weapons').size, cellsOf(file.elements, 'relics').size), kind, n, id)), named: id };
            const elements = structuredClone(file.elements);
            show(elements, view, file);
            const at = `${id} on ${kind} ${n}, ${family}${size}`;
            const { tip, plate, pointer } = tipOf(elements);
            expect(tip.hidden, at).toBeUndefined();
            expect(said(plate), at).toBe(nameOf(id));
            expect(judge(plate, file, said(plate)).fits, at).toBe(true);
            expect(needOf(plate, file)!.lines, at).toBe(needOf(was.plate, file)!.lines);
            const where = placed(elements);
            const [p, a, tile] = [where.get(plate)!, where.get(pointer)!, where.get(cellsOf(elements, kind).get(n)!.tile!)!];
            expect(p.h, at).toBe(was.plate.box![3]);
            // Inside the design box.
            expect(p.x >= box.x && p.y >= box.y && p.x + p.w <= box.x + box.width && p.y + p.h <= box.y + box.height, at).toBe(true);
            // Above its tile or under it, the pointer between them and into the plate as the file's is, its middle at the tile's.
            const above = p.y + p.h <= tile.y;
            expect(above || p.y >= tile.y + tile.h, at).toBe(true);
            expect(pointer.rotate, at).toBe(above ? undefined : was.pointer.rotate ?? pointer.rotate);
            expect(a.x + a.w / 2, at).toBeCloseTo(tile.x + tile.w / 2);
            expect(above ? tile.y - (a.y + a.h) : a.y - (tile.y + tile.h), at).toBeCloseTo(gap);
            expect(above ? a.y + a.h - (p.y + p.h) : p.y - a.y, at).toBeCloseTo(ph - into);
            // The head's word is never covered.
            for (const [el, h] of where) {
              if (el.name !== 'panel head word') continue;
              expect(h.x < p.x + p.w && h.x + h.w > p.x && h.y < p.y + p.h && h.y + h.h > p.y, at).toBe(false);
            }
            if (p.w > most.wide) most = { wide: p.w, id };
          }
        }
      }
      widest.push(`${family}${size}: ${most.wide} (${most.id}) of a design box ${box.width} wide`);
    }
    console.log(['resume: the widest name plate, by Text size', ...widest].join('\n'));
  });

  it('a run with no item on the file\'s tile and none named shows no plate; a name that is on no tile shows none', () => {
    for (const { file } of tips) {
      const none = structuredClone(file.elements);
      show(none, viewOf(runOf(0, 0)), file);
      expect(tipOf(none).tip.hidden).toBe(true);
      const absent = carried.weapons.find((id) => !(saved.run as SavedRun).weapons.some((item) => item.id === id))!;
      const off = structuredClone(file.elements);
      show(off, { ...saved, named: absent }, file);
      expect(tipOf(off).tip.hidden).toBe(true);
    }
  });

  it('a press on a tile names it, a press on the tile named puts the name away, and so does every other press', () => {
    const run = saved.run as SavedRun;
    const tileOf = (id: string): string => [...cellsOf(fileOf(SCREEN, resumeMoment(saved)).elements, 'weapons').values()].find((c) => c.tile !== null && shownId(c.tile) === id)!.tile!.name.toLowerCase().replace(/[^a-z0-9]+/g, '_');
    const [one, two] = [run.weapons[0]!.id, run.weapons[1]!.id];
    const named = reducer.press(saved, tileOf(one))!;
    expect(named).toEqual({ kind: 'stay', view: { ...saved, named: one } });
    expect(reducer.press(named.view, tileOf(two))).toEqual({ kind: 'stay', view: { ...saved, named: two } });
    expect(reducer.press(named.view, tileOf(one))).toEqual({ kind: 'stay', view: saved });
    expect(reducer.press(named.view, reducer.CLOSE)).toEqual({ kind: 'back', view: saved });
    expect(reducer.press(named.view, reducer.ABANDON)).toEqual({ kind: 'open', view: saved, screen: reducer.ABANDON_CONFIRM, with: { road: 'resume' } });
    expect(reducer.press(named.view, reducer.RESUME)).toEqual({ kind: 'deed', view: saved, deed: { type: 'resume' }, then: { screen: reducer.RIDE } });
  });
});
