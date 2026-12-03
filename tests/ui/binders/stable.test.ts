// The Stable's binder: the nine mounts and which are won, the mount in the stall, the mount ridden under the
// tick, EQUIP or the lord's lock, the horse cloth worn and the six mutation lines previewed. Every
// expectation is read from the data or from the layouts as carried.
import { describe, expect, it } from 'vitest';
import { catalogue, levels } from '../../../src/data/index';
import { NO_VALUE, each, find, kids, named } from '../../../src/ui/bind';
import { ITEMS } from '../../../src/ui/binders/store';
import {
  CLOTH, EQUIP, LINES, MOUNTS, bind, clothOf, formOf, idOn, isLocked, isPicked, isWon, lineControl, momentOf, mountControl, mountOf,
  namedStage, newSaveView, pickedOf, pipsOf, riddenOf, rowsOf, screens, show, stageOf, tickedOn, tilesOf,
} from '../../../src/ui/binders/stable';
import type { Mount, StableView } from '../../../src/ui/binders/stable';
import { BINDERS, bound } from '../../../src/ui/bound';
import { freshRunUi } from '../../../src/ui/flow';
import type { LayoutElement } from '../../../src/ui/layouts';
import { nameOf, words } from '../../../src/ui/words';
import { FAMILIES, carried, plain, said, sayings, uncontrolled } from './g2-kit';

const FILES = carried('stable');
const NONE = [].length;
const KEY = 'menu.stable.';
const TRIGGER = `${KEY}trigger_1_`;
const lineNames = Object.keys(LINES);
const START = MOUNTS.find((m) => m.land === null)!;
const HELD = MOUNTS.filter((m) => m.land !== null);
const filled = (row: LayoutElement): number => pipsOf(row).filter((p) => p.state?.includes('filled') === true).length;
const isCloth = (el: LayoutElement): boolean => el.name_id !== undefined && ITEMS.some((i) => i.id === el.name_id);
const boxes = (elements: LayoutElement[]): unknown => [...each(elements)].map((el) => el.box);
const shown = (elements: LayoutElement[], view: StableView): LayoutElement[] => { const out = structuredClone(elements); show(out, view); return out; };
const won = (mounts: readonly Mount[]): Record<number, number> => Object.fromEntries(mounts.filter((m) => m.land !== null).map((m) => [m.land!.number, m.land!.levels.length]));
const seen = (els: LayoutElement[], pick: (el: LayoutElement) => boolean): LayoutElement[] => [...each(els)].filter((el) => pick(el) && el.hidden !== true);
const hiddenOnes = (els: LayoutElement[], pick: (el: LayoutElement) => boolean): LayoutElement[] => [...each(els)].filter((el) => pick(el) && el.hidden === true);
const isEquipped = (el: LayoutElement): boolean => el.text_key === `${KEY}equipped`;
const isEquip = (el: LayoutElement): boolean => el.text_key === EQUIP;
const isLock = (el: LayoutElement): boolean => el.text_key === 'menu.map.land_lock' || el.text_key === 'menu.map.lock_place';

/** The account a composed Stable shows, read off the file itself. */
function viewOn(elements: LayoutElement[]): StableView {
  const tiles = tilesOf(elements);
  const preview: Record<string, number> = {};
  for (const { row, line } of rowsOf(elements)) if (filled(row) > NONE) preview[line] = filled(row);
  return {
    gold: plain(named(elements, 'wallet')!.text!),
    cleared: won(tiles.filter((t) => !isLocked(t)).map((t) => mountOf(idOn(t))!)),
    mount: idOn(tickedOn(tiles, named(elements, 'worn tick badge'))!)!,
    picked: idOn(tiles.find(isPicked)!)!,
    cloth: find(elements, isCloth)!.name_id!,
    preview,
    legend: find(elements, (el) => el.text_key?.startsWith(TRIGGER) === true)!.text_key!.slice(TRIGGER.length),
  };
}

describe('the binder of the Stable', () => {
  it('is found by its file; the mounts are the Stable\'s table, one owned from the start and one held by each land\'s lord', () => {
    for (const id of screens) expect(BINDERS[id]).toBe(bind);
    expect(MOUNTS.map((m) => m.id)).toEqual(catalogue['Stable']!.order);
    expect(MOUNTS.filter((m) => m.land === null)).toHaveLength([START].length);
    expect(HELD.map((m) => m.land!.code)).toEqual(levels.map((l) => l.code));
    expect(FILES.length).toBeGreaterThan(NONE);
  });

  it('the lines are the plan\'s: each has an element\'s name, a trigger\'s words and as many named stages as a row has pips', () => {
    expect(lineNames.length).toBeGreaterThan(NONE);
    for (const { file } of FILES) {
      const rows = rowsOf(file.elements);
      expect(rows.map((r) => r.line).sort()).toEqual([...lineNames].sort());
      for (const { row, line } of rows) expect(LINES[line]).toHaveLength(pipsOf(row).length);
    }
    for (const line of lineNames) {
      // A key the plan does not hold is said as the key itself in brackets.
      for (const key of [`card.element.${line}`, `${TRIGGER}${line}`]) expect(words(key)).not.toContain(key);
      for (const id of LINES[line]!) expect(nameOf(id)).toBe(words(`card.mutation.${id}.name`));
    }
    expect(new Set(Object.values(LINES).flat()).size).toBe(Object.values(LINES).flat().length);
  });

  it.each(FAMILIES)('every file of %s shows the account it is composed for: the binder says what the file says', (family) => {
    for (const { name, moment, file } of FILES.filter((f) => f.family === family)) {
      const view = viewOn(file.elements);
      const out = shown(file.elements, view);
      expect(sayings(uncontrolled(out)), name).toEqual(sayings(file.elements));
      expect(boxes(out), name).toEqual(boxes(file.elements));
      // The moment the view asks for is the file's own, or (a file of the app's ring, of a scroll, of the cloth) one of the same form.
      const asked = momentOf(view);
      const twins = FILES.filter((f) => f.moment === asked && f.family === family);
      expect(twins.length, name).toBeGreaterThan(NONE);
      if (moment !== asked) expect(formOf(viewOn(twins[0]!.file.elements)), name).toBe(formOf(view));
    }
  });

  it.each(FAMILIES)('any mount in the stall on a file of %s: its name, its picture, its tile, and Equipped, EQUIP or its lord', (family) => {
    for (const { name, file } of FILES.filter((f) => f.family === family && f.size === '')) {
      const base = viewOn(file.elements);
      for (const mount of MOUNTS) {
        for (const cleared of [{}, won(MOUNTS)]) {
          for (const ridden of [START, mount]) {
            const view: StableView = { ...base, cleared, mount: ridden.id, picked: mount.id, preview: {} };
            const out = shown(file.elements, view);
            const tiles = tilesOf(out);
            expect(tiles.filter(isPicked).map(idOn), name).toEqual([mount.id]);
            expect(tiles.filter(isLocked).map(idOn), name).toEqual(MOUNTS.filter((m) => !isWon(view, m)).map((m) => m.id));
            expect(idOn(tickedOn(tiles, named(out, 'worn tick badge'))!), name).toBe(riddenOf(view)!.id);
            for (const t of tiles) expect(t.control).toBe(mountControl(idOn(t)!));
            expect(said(find(out, (el) => el.text_key === `${KEY}mount_name`)), name).toBe(words(`${KEY}mount_name`, { mount: nameOf(mount.id).toUpperCase() }));
            expect(find(out, (el) => el.name === `mount art ${mount.id}`)!.picture, name).toContain(`/${mount.id}`);
            // Under the stall stands the form's own piece where the file holds it, and no other form's.
            const form = formOf(view);
            expect(form).toBe(mount.id === riddenOf(view)!.id ? 'equipped' : isWon(view, mount) ? 'won' : 'locked');
            expect(seen(out, isEquipped), name).toHaveLength(form === 'equipped' ? seen(file.elements, isEquipped).length : NONE);
            expect(seen(out, isEquip), name).toHaveLength(form === 'won' ? seen(file.elements, isEquip).length : NONE);
            expect(seen(out, isLock), name).toHaveLength(form === 'locked' ? seen(file.elements, isLock).length : NONE);
            expect(seen(out, isEquipped).length + hiddenOnes(out, isEquipped).length).toBe(seen(file.elements, isEquipped).length);
            for (const el of seen(out, isEquip)) expect(el.control).toBe(EQUIP);
            for (const el of seen(out, isLock)) {
              expect(said(el), name).toBe(words(el.text_key!, el.text_key === 'menu.map.land_lock' ? { lord: mount.land!.lord!.name } : { land: mount.land!.name }));
            }
          }
        }
      }
    }
  });

  it.each(FAMILIES)('any stage of any line previewed on a file of %s: its pips, its row picked, its name, its picture, its trigger', (family) => {
    for (const { name, file } of FILES.filter((f) => f.family === family && f.size === '')) {
      const base = viewOn(file.elements);
      for (const line of lineNames) {
        for (let stage = NONE; stage <= LINES[line]!.length; stage += [line].length) {
          const view: StableView = { ...base, preview: { [line]: stage }, legend: line };
          expect(stageOf(view, line)).toBe(stage);
          const out = shown(file.elements, view);
          for (const { row, line: of } of rowsOf(out)) {
            const at = of === line ? stage : NONE;
            expect(filled(row), name).toBe(at);
            expect(row.state === 'selected', name).toBe(at > NONE);
            expect(row.control).toBe(lineControl(of));
            const id = namedStage(view, of)!;
            expect(id).toBe(LINES[of]![Math.max(at, [of].length) - [of].length]);
            const told = kids(row).filter((k) => k.text_key === `${KEY}line_stage` || k.name_id !== undefined);
            expect(told.length, name).toBeGreaterThan(NONE);
            for (const k of told) {
              if (k.name_id !== undefined) expect(k.name_id, name).toBe(id);
              else expect(said(k), name).toBe(words(`${KEY}line_stage`, { element: words(`card.element.${of}`), stage: nameOf(id) }));
            }
          }
          expect(find(out, (el) => el.text_key?.startsWith(TRIGGER) === true)!.text_key).toBe(`${TRIGGER}${line}`);
          const art = stage > NONE ? namedStage(view, line)! : pickedOf(view)!.id;
          expect(find(out, (el) => el.name === `mount art ${art}`)!.picture, name).toContain(`/${art}`);
          if (formOf(view) === 'equipped') expect(momentOf(view)).toBe(stage > NONE ? 'mutation_preview' : 'stall_save_a');
        }
      }
      // A stage past the last is the last; one below none is none; a line the plan does not name tells no legend of its own.
      const over: StableView = { ...base, preview: Object.fromEntries(lineNames.map((l) => [l, LINES[l]!.length + lineNames.length])), legend: null };
      for (const { row, line } of rowsOf(shown(file.elements, over))) expect(filled(row)).toBe(LINES[line]!.length);
      expect(find(shown(file.elements, over), (el) => el.text_key?.startsWith(TRIGGER) === true)!.text_key).toBe(`${TRIGGER}${rowsOf(file.elements)[0]!.line}`);
    }
  });

  it('the horse cloth worn is the view\'s, or the cloth owned from the start; the stepper is its control', () => {
    const tab = ITEMS.find((i) => i.id === find(FILES[0]!.file.elements, isCloth)!.name_id)!.tab;
    const cloths = ITEMS.filter((i) => i.tab === tab);
    expect(cloths.length).toBeGreaterThan([tab].length);
    const start = cloths.find((i) => i.lock.kind === 'start')!;
    for (const { name, file } of FILES.filter((f) => f.size === '')) {
      const base = viewOn(file.elements);
      for (const cloth of cloths) {
        const out = shown(file.elements, { ...base, cloth: cloth.id });
        expect([...each(out)].filter(isCloth).map((el) => el.name_id), name).toEqual([...each(file.elements)].filter(isCloth).map(() => cloth.id));
        for (const el of each(out)) if (el.role === 'stepper') expect(el.control).toBe(CLOTH);
      }
      expect(clothOf({ ...base, cloth: null })).toBe(start.id);
      expect(clothOf({ ...base, cloth: MOUNTS[0]!.id })).toBe(start.id);
    }
    expect(FILES.some((f) => [...each(f.file.elements)].some((el) => el.role === 'stepper'))).toBe(true);
  });

  it('a new save rides the mount owned from the start, every other mount under its lord, with no wallet kept and no line previewed', () => {
    const view = newSaveView();
    expect(riddenOf(view)).toBe(START);
    expect(pickedOf(view)).toBe(START);
    expect(momentOf(view)).toBe('stall_save_a');
    // A mount not won is never the mount ridden.
    expect(riddenOf({ ...view, mount: HELD[0]!.id })).toBe(START);
    expect(riddenOf({ ...view, mount: HELD[0]!.id, cleared: won([HELD[0]!]) })).toBe(HELD[0]);
    expect(momentOf({ ...view, picked: HELD[0]!.id })).toBe('locked_mount');
    expect(momentOf({ ...view, picked: HELD[0]!.id, cleared: won([HELD[0]!]) })).toBe('earned_mount');
    for (const { name, file } of FILES) {
      const before = JSON.stringify(file);
      const out = bound('stable', file, null, freshRunUi(), true);
      expect(JSON.stringify(file), name).toBe(before);
      expect(out, name).not.toBe(file);
      expect(named(out.elements, 'wallet')!.text, name).toBe(NO_VALUE);
      const tiles = tilesOf(out.elements);
      expect(tiles.filter(isPicked).map(idOn), name).toEqual([START.id]);
      expect(tiles.filter(isLocked).map(idOn), name).toEqual(HELD.map((m) => m.id));
      for (const { row } of rowsOf(out.elements)) expect(filled(row), name).toBe(NONE);
      expect(bound('stable', file, null, freshRunUi(), false), name).toBe(file);
    }
  });
});
