// The Resume Run panel's binder: the saved run's land, level and clock, and what it carried with its ranks, on
// the panel and on the Resume card behind it. Every expectation is read from the data, from the view or from
// the layout as carried; no number of the game is typed.
import { describe, expect, it } from 'vitest';
import { levels, relics, settingNumber, weapons } from '../../../src/data/index';
import { clockText, count, each, kids, named } from '../../../src/ui/bind';
import { BINDERS, bound } from '../../../src/ui/bound';
import { saveA } from '../../../src/ui/binders/fixtures/account';
import type { SavedRun } from '../../../src/ui/binders/fixtures/account';
import { KINDS, UNREADABLE, bind, cellsOf, pictureOf, resumeMoment, screens, show, shownId, shownView } from '../../../src/ui/binders/resume_panel';
import type { Kind, ResumeView } from '../../../src/ui/binders/resume_panel';
import { freshRunUi } from '../../../src/ui/flow';
import type { LayoutElement, LayoutFile } from '../../../src/ui/layouts';
import { nameOf, words } from '../../../src/ui/words';
import { WINDOWS, boundBy, everyFile, fileOf, inWindow, keysOf, momentsOf, said, wordFaults } from './screens3_helpers';
import * as reducer from '../../../src/ui/binders/resume_panel';
import { liveControls, pressFaults } from './screens3_helpers';
import type { Dead } from './screens3_helpers';

const SCREEN = 'resume_panel';
const files = everyFile(SCREEN);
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

  it('Save A shown over a file of Save A is the file as carried: every moment but the boss note\'s, every family and text size', () => {
    for (const { moment, file } of readable) {
      const elements = boundBy(bind, SCREEN, file);
      expectShown(elements, file, shownView());
      // The boss note's file is a layout fixture with a clock of its own (its `notes`); every other is Save A.
      if (moment !== 'boss_note') expect(elements).toEqual(file.elements);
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
      show(elements, view);
      return elements;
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
      expect(elements).toEqual(file.elements);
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
