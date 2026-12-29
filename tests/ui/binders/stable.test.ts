// The Stable's binder: the nine mounts and which are won, the mount in the stall, the mount ridden under the
// tick, EQUIP or the lord's lock, the horse cloth worn and the six mutation lines previewed. Every
// expectation is read from the data or from the layouts as carried.
import { describe, expect, it, vi } from 'vitest';
import { catalogue, levels } from '../../../src/data/index';
import { NO_VALUE, each, find, kids, named } from '../../../src/ui/bind';
import { ITEMS } from '../../../src/ui/binders/store';
import {
  BUILT, CLOTH, EQUIP, LINES, MOUNTS, bind, clothOf, formOf, idOn, isLocked, isPicked, isWon, lineControl, momentOf, mountControl, mountOf,
  namedStage, newSaveView, ownOf, pickedOf, pipsOf, riddenOf, rowsOf, screens, show, stageOf, tickedOn, tilesOf,
} from '../../../src/ui/binders/stable';
import type { Mount, StableView } from '../../../src/ui/binders/stable';
import { BINDERS, bound } from '../../../src/ui/bound';
import { freshRunUi } from '../../../src/ui/flow';
import type { LayoutElement, LayoutFile } from '../../../src/ui/layouts';
import { nameOf, words } from '../../../src/ui/words';
import { artLaid } from '../../../src/ui/item-art';
import { FAMILIES, TEXT_SIZES, carried, laid, plain, said, sayings, uncontrolled, G2_READS_FILES_MS } from './g2-kit';
import * as road from '../../../src/ui/binders/stable';
import { STEPPER_ENDS } from '../../../src/ui/compose';
import { kindOf } from '../../../src/ui/binders/store';
import { emptyKept } from '../../../src/ui/binders/g2/account';
import { DEED } from '../../../src/ui/binders/g2/deeds';
import { STANDS, TURNED, turnStepDeg } from '../../../src/ui/binders/g2/turn';
import { pressable, unanswered } from './g2-kit';

// The time limit of every test of this file, by its name (tests/ui/binders/g2-kit.ts; the lead's rule 1 of Dec 4, 2026, 1:22 AM MT).
vi.setConfig({ testTimeout: G2_READS_FILES_MS });

const STAND = STANDS.stable;
const ALL = carried('stable');
/** The build's own moment of a turn (not approved) is no moment a view asks for: the binder lays its stand-in on the others. */
const STOOD = ALL.filter((f) => f.moment === STAND.turned);
/** The build's moments of the cloth's stepper (BUILT in the name, not approved) are read apart, from where they are laid. */
const FILES = ALL.filter((f) => f.moment !== STAND.turned && !f.moment.endsWith(BUILT));
const LAID = laid('stable').filter((f) => f.moment.endsWith(BUILT));
const LAID_MOMENTS = [...new Set(LAID.map((f) => f.moment))];
/** The other moments of a file's own family and text size, as the app hands them to a binder. */
const siblingOf = (of: { family: string; size: string }) => (moment: string): LayoutFile | null => ALL.find((f) => f.moment === moment && f.family === of.family && f.size === of.size)?.file ?? null;
const isStand = (el: LayoutElement): boolean => el.name === TURNED.name;
const isArt = (el: LayoutElement): boolean => el.name.startsWith(STAND.art) && el.picture !== undefined;
/** A file's elements with one kind of element taken out, however deep. */
const without = (elements: LayoutElement[], gone: (el: LayoutElement) => boolean): LayoutElement[] =>
  elements.filter((el) => !gone(el)).map((el) => (el.children === undefined ? el : { ...el, children: without(el.children, gone) }));
const NONE = [].length;
const KEY = 'menu.stable.';
const TRIGGER = `${KEY}trigger_1_`;
const lineNames = Object.keys(LINES);
const START = MOUNTS.find((m) => m.land === null)!;
const HELD = MOUNTS.filter((m) => m.land !== null);
const filled = (row: LayoutElement): number => pipsOf(row).filter((p) => p.state?.includes('filled') === true).length;
const isCloth = (el: LayoutElement): boolean => el.name_id !== undefined && ITEMS.some((i) => i.id === el.name_id);
const isStepper = (el: LayoutElement): boolean => el.role === 'stepper';
/** The horse cloths sold with no lock: what an account may have bought. */
const BOUGHT = ITEMS.filter((i) => i.tab === ITEMS.find((c) => c.id.startsWith('horse_cloth'))!.tab && i.lock.kind === 'none').map((i) => i.id);
const boxes = (elements: LayoutElement[]): unknown => [...each(elements)].map((el) => el.box);
const shown = (elements: LayoutElement[], view: StableView): LayoutElement[] => { const out = structuredClone(elements); show(out, view); return out; };
/**
 * A shown page in the file's own order: the stall's owed ground, which the binder lays UNDER the stall's frame and the frame hollow over it
 * (row O2495; ./stable-ground-under-frame.test.ts holds that order on every file), put back after its frame with the frame's own floor. Written
 * here as its own undoing, by no call of the binder's helper: a ground the binder moved anywhere else, or a frame it hollowed with no ground
 * under it, stays unlike the file.
 */
function asFiled(shownPage: LayoutElement[]): LayoutElement[] {
  const out = [...shownPage];
  for (let i = 0; i + 1 < out.length; i++) {
    const [ground, frame] = [out[i]!, out[i + 1]!];
    if (!/^PLACEHOLDER /.test(ground.name) || ground.part !== undefined || frame.part === undefined || frame.floor !== false) continue;
    const { floor: _hollow, ...framed } = frame;
    out.splice(i, 2, framed, ground);
    i += 1;
  }
  return out;
}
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
    // A file whose cloth row is a stepper is composed for an account with more cloths than the one of the start.
    ...(find(elements, isStepper) === null ? {} : { looks: BOUGHT }),
    preview,
    legend: find(elements, (el) => el.text_key?.startsWith(TRIGGER) === true)!.text_key!.slice(TRIGGER.length),
  };
}

describe('the binder of the Stable', () => {
  it('keeps the equipped rider on a turned beast and on the mutation painting in the stall', () => {
    const look = { Armour: 'armour_lion_knight', Dyes: 'dye_azure_and_gold' };
    const view = road.viewOf({ ...emptyKept(), look });
    const file = FILES.find(f => f.moment === 'stall_save_a' && f.family === 'computer')!.file;
    const stall = (v: StableView) => kids(named(shown(file.elements, v), 'stall art')!);
    const turned = stall({ ...view, picked: 'mount_giant_boar', turn: 180 });
    expect(turned[0]).toMatchObject({ picture: 'art/cache/mount_giant_boar.webp', flip: 'h' });
    expect(turned.slice(1).map(el => artLaid(el, file.screen_id)?.address)).toEqual([
      'assets/outfit/loadout/dye_azure_and_gold-left.webp', 'assets/outfit/loadout/armour_lion_knight-helm-left.webp',
    ]);
    const line = lineNames[0]!;
    const stage = stall({ ...view, preview: { [line]: 1 } });
    expect(stage[0]?.picture).toContain(LINES[line]![0]);
    expect(stage.slice(1).map(el => artLaid(el, file.screen_id)?.address)).toEqual([
      'assets/outfit/loadout/dye_azure_and_gold.webp', 'assets/outfit/loadout/armour_lion_knight-helm.webp',
    ]);
  });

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
      expect(sayings(uncontrolled(asFiled(out))), name).toEqual(sayings(file.elements));
      expect(boxes(asFiled(out)), name).toEqual(boxes(file.elements));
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
          const art = stage > NONE && pickedOf(view) === START ? namedStage(view, line)! : pickedOf(view)!.id;
          expect(find(out, (el) => el.name === `mount art ${art}`)!.picture, name).toContain(`/${art}`);
          if (formOf(view) === 'equipped') expect(momentOf(view)).toBe(stage > NONE ? 'mutation_preview' : find(file.elements, isStepper) === null ? 'stall_save_a' : 'horse_cloth_stepper');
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

  it('turns the selected beast in its own box without replacing it with a label', () => {
    expect(STOOD.length).toBeGreaterThan(NONE);
    expect(STOOD).toHaveLength(FILES.filter((f) => f.moment === STAND.front).length);
    for (const of of FILES) {
      const view = viewOn(of.file.elements), turned: StableView = { ...view, turn: turnStepDeg() };
      const front = shown(of.file.elements, view);
      const art = find(front, isArt)!;
      const out = structuredClone(of.file.elements);
      show(out, turned, siblingOf(of));
      expect(find(out, isStand), of.name).toBeNull();
      expect(find(out, isArt), of.name).toEqual(art);
      expect(without(out, isArt), of.name).toEqual(without(front, isArt));
      const reverse = structuredClone(of.file.elements);
      show(reverse, { ...view, turn: 180 }, siblingOf(of));
      expect(find(reverse, isArt), of.name).toEqual({ ...art, flip: 'h' });
      // At the front, and with no stand-in carried, the file is the front's.
      const still = structuredClone(of.file.elements);
      show(still, view, siblingOf(of));
      expect(still, of.name).toEqual(front);
      const bare = structuredClone(of.file.elements);
      show(bare, turned);
      expect(bare, of.name).toEqual(front);
    }
  });

  it('the stand-in\'s own file: the moment it was laid over with the stand-in for the picture; at the front the binder lays that moment\'s picture back', () => {
    for (const of of STOOD) {
      const base = siblingOf(of)(STAND.front)!;
      expect(without(of.file.elements, isStand), of.name).toEqual(without(base.elements, isArt));
      expect(find(of.file.elements, isStand)!.box, of.name).toEqual(find(base.elements, isArt)!.box);
      const view = viewOn(base.elements);
      expect(momentOf(view), of.name).toBe(STAND.front);
      const out = structuredClone(of.file.elements);
      show(out, view, siblingOf(of));
      expect(out, of.name).toEqual(shown(base.elements, view));
      const kept = structuredClone(of.file.elements);
      show(kept, { ...view, turn: turnStepDeg() }, siblingOf(of));
      expect(find(kept, isStand), of.name).toBeNull();
      expect(find(kept, isArt), of.name).toEqual(find(out, isArt));
    }
  });
});

/** The controls a composed moment leaves live that the reducer does not take, each with its reason. */
const DEAD: Readonly<Record<string, string>> = {
  back: 'the Back arrow goes to the reducer first (src/ui/road.ts); nothing is open on this screen to close, so the reducer answers null and the road returns to the opener',
};

describe('the road of the Stable', () => {
  const [LESS, MORE] = STEPPER_ENDS.map((end) => `${CLOTH}:${end}`) as [string, string];
  const CLOTHS = ITEMS.filter((i) => i.tab === ITEMS.find((c) => c.id.startsWith('horse_cloth'))!.tab);
  const KIND = kindOf(CLOTHS[0]!.tab)!;
  it.each(FAMILIES)('every control a composed moment leaves live is taken by press, or is named dead with its reason (%s)', (family) => {
    for (const { name, file } of [...FILES, ...STOOD].filter((f) => f.family === family)) {
      const view = viewOn(file.elements);
      const controls = pressable(file, shown(file.elements, view));
      expect(controls.length, name).toBeGreaterThan([].length);
      expect(unanswered(controls, (id) => road.press(view, id), DEAD), name).toEqual([]);
    }
  });
  it('a tile puts its mount in the stall, won or not; a control of another screen is not taken', () => {
    const view = newSaveView();
    for (const mount of MOUNTS) expect(road.press(view, mountControl(mount.id))).toEqual({ kind: 'stay', view: { ...view, picked: mount.id } });
    expect(road.press(view, 'menu.common.cancel')).toBeNull();
    for (const id of Object.keys(DEAD)) expect(road.press(view, id)).toBeNull();
  });
  it('a line\'s row previews its next stage, from none through its last and to none again, and the legend tells that line', () => {
    for (const line of lineNames) {
      let view = newSaveView();
      const stages = LINES[line]!.length;
      for (const stage of [...LINES[line]!.keys()].map((i) => i + [line].length)) {
        const step = road.press(view, lineControl(line))!;
        expect(step.kind).toBe('stay');
        view = step.view;
        expect(stageOf(view, line)).toBe(stage);
        expect(view.legend).toBe(line);
        expect(momentOf(view)).toBe('mutation_preview');
      }
      expect(stageOf(view, line)).toBe(stages);
      view = road.press(view, lineControl(line))!.view;
      expect(stageOf(view, line)).toBe(NONE);
      expect(momentOf(view)).toBe('stall_save_a');
    }
  });
  it('EQUIP asks the account to ride the mount in the stall and stays; only for a mount won and not ridden', () => {
    const held = HELD[0]!;
    const won1: StableView = { ...newSaveView(), cleared: won([held]), picked: held.id };
    expect(formOf(won1)).toBe('won');
    expect(road.press(won1, EQUIP)).toEqual({ kind: 'deed', view: won1, deed: { type: DEED.equipMount, mount: held.id }, then: 'stay' });
    // A mount the account holds is won, its land's lord fallen or not.
    const owned: StableView = { ...newSaveView(), owned: [held.id], picked: held.id };
    expect(isWon(owned, held)).toBe(true);
    expect(road.press(owned, EQUIP)?.kind).toBe('deed');
    expect(road.press({ ...won1, mount: held.id }, EQUIP)).toBeNull();
    expect(road.press({ ...newSaveView(), picked: held.id }, EQUIP)).toBeNull();
    expect(road.press(newSaveView(), EQUIP)).toBeNull();
  });
  it('an arrow of the horse cloth asks the account to wear the cloth before or after, among those it may wear, and stops at their ends; one cloth alone stays', () => {
    const alone = newSaveView();
    expect(road.clothsOf(alone)).toEqual([clothOf(alone)]);
    for (const arrow of [LESS, MORE]) expect(road.press(alone, arrow)).toEqual({ kind: 'stay', view: alone });
    const view: StableView = { ...newSaveView(), looks: BOUGHT };
    const may = road.clothsOf(view);
    expect(may).toEqual(CLOTHS.filter((c) => c.lock.kind === 'start' || BOUGHT.includes(c.id)).map((c) => c.id));
    expect(may.length).toBeGreaterThan([alone].length);
    may.forEach((cloth, at) => {
      const worn = { ...view, cloth };
      const [before, after] = [may[at - [cloth].length], may[at + [cloth].length]];
      const asks = (look: string | undefined): unknown => (look === undefined ? { kind: 'stay', view: worn } : { kind: 'deed', view: worn, deed: { type: DEED.equipLook, kind: KIND, look }, then: 'stay' });
      expect(road.press(worn, MORE)).toEqual(asks(after));
      expect(road.press(worn, LESS)).toEqual(asks(before));
    });
    expect(road.press({ ...view, cloth: may[NONE]! }, LESS)?.kind).toBe('stay');
    expect(road.press({ ...view, cloth: may.at(-[view].length)! }, MORE)?.kind).toBe('stay');
  });
  it('the cloth row is a stepper where the view may wear more than one cloth and rides its mount with no line previewed; the stepper is spent at an end', () => {
    const STEPPER = 'horse_cloth_stepper';
    const view: StableView = { ...newSaveView(), looks: BOUGHT };
    const may = road.clothsOf(view);
    expect(momentOf(newSaveView())).not.toBe(STEPPER);
    expect(momentOf(view)).toBe(STEPPER);
    // No file of the planning's holds the stepper beside a line previewed or another mount in the stall: with no moments given, the planning's.
    expect(momentOf({ ...view, preview: { [lineNames[NONE]!]: [view].length } })).toBe('mutation_preview');
    expect(momentOf({ ...view, picked: HELD[NONE]!.id })).toBe('locked_mount');
    expect(momentOf({ ...view, picked: HELD[NONE]!.id, owned: [HELD[NONE]!.id] })).toBe('earned_mount');
    const files = FILES.filter((f) => f.moment === STEPPER);
    for (const family of FAMILIES) expect(files.some((f) => f.family === family), family).toBe(true);
    for (const { name, file } of files) {
      may.forEach((cloth, at) => {
        const worn = { ...view, cloth };
        const stepper = find(shown(file.elements, worn), isStepper)!;
        expect(stepper.name_id, name).toBe(cloth);
        expect(stepper.at_start === true, name).toBe(at === NONE);
        expect(stepper.at_end === true, name).toBe(at === may.length - [cloth].length);
        // The arrow of an end takes no press: the controls drawn live are those press answers with a cloth.
        const live = pressable(file, shown(file.elements, worn)).filter((id) => id === LESS || id === MORE);
        expect(live, name).toEqual([LESS, MORE].filter((arrow) => road.press(worn, arrow)?.kind === 'deed'));
      });
      const one = find(shown(file.elements, newSaveView()), isStepper)!;
      expect([one.at_start, one.at_end], name).toEqual([true, true]);
    }
    for (const { name, file } of FILES.filter((f) => f.moment !== STEPPER)) expect(find(file.elements, isStepper), name).toBeNull();
  });
  it('more than one cloth beside a mount under its lord, a mount won, or a line previewed: the build\'s moment (not approved) holds the stepper where the screen holds it', () => {
    const MOMENTS = [...new Set(FILES.map((f) => f.moment))];
    expect(LAID_MOMENTS.length).toBeGreaterThan(NONE);
    for (const moment of LAID_MOMENTS) {
      expect(MOMENTS, moment).not.toContain(moment);
      // Laid in every window the planning lays the moment it is made of, in every text size.
      const of = moment.slice(NONE, -BUILT.length);
      for (const family of FAMILIES) for (const size of TEXT_SIZES) expect(LAID.some((f) => f.moment === moment && f.family === family && f.size === size), `${moment} ${family} ${size}`).toBe(FILES.some((f) => f.moment === of && f.family === family));
    }
    // Each laid file is the binder's showing of the account read off it, and that account asks for it.
    for (const { name, moment, file } of LAID) {
      const view = viewOn(file.elements);
      expect(road.clothsOf(view).length, name).toBeGreaterThan([view].length);
      expect(ownOf(view), name).toBe(moment);
      expect(momentOf(view, LAID_MOMENTS), name).toBe(moment);
      // Where the screen does not hold it (the carry not made): the planning's moment, as before.
      expect(`${momentOf(view)}${BUILT}`, name).toBe(moment);
      expect(momentOf(view, LAID_MOMENTS.filter((m) => m !== moment)), name).toBe(momentOf(view));
      const out = shown(file.elements, view);
      expect(sayings(uncontrolled(asFiled(out))), name).toEqual(sayings(file.elements));
      expect(boxes(asFiled(out)), name).toEqual(boxes(file.elements));
      expect(unanswered(pressable(file, out), (id) => road.press(view, id), DEAD), name).toEqual([]);
      // The stepper walks the cloths the view may wear and is spent at an end, as on the planning's own fixture.
      const may = road.clothsOf(view);
      may.forEach((cloth, at) => {
        const worn = { ...view, cloth };
        const stepper = find(shown(file.elements, worn), isStepper)!;
        expect(stepper.name_id, name).toBe(cloth);
        expect(stepper.at_start === true, name).toBe(at === NONE);
        expect(stepper.at_end === true, name).toBe(at === may.length - [cloth].length);
        const live = pressable(file, shown(file.elements, worn)).filter((id) => id === LESS || id === MORE);
        expect(live, name).toEqual([LESS, MORE].filter((arrow) => road.press(worn, arrow)?.kind === 'deed'));
      });
    }
    // Every such view has its moment; with one cloth, or on the planning's own stepper, none is the build's.
    const many: StableView = { ...newSaveView(), looks: BOUGHT };
    const beside: StableView[] = [
      { ...many, preview: { [lineNames[NONE]!]: [many].length } },
      { ...many, picked: HELD[NONE]!.id },
      { ...many, picked: HELD[NONE]!.id, owned: [HELD[NONE]!.id] },
    ];
    expect(beside.map((v) => ownOf(v)!).sort()).toEqual([...LAID_MOMENTS].sort());
    for (const v of beside) {
      expect(momentOf(v, LAID_MOMENTS)).toBe(ownOf(v));
      const one = { ...v, looks: [] };
      expect(ownOf(one)).toBeNull();
      expect(momentOf(one, LAID_MOMENTS)).toBe(momentOf(v));
    }
    expect(ownOf(many)).toBeNull();
    expect(momentOf(many, LAID_MOMENTS)).toBe(momentOf(many));
    for (const { name, file } of FILES) { const view = viewOn(file.elements); if (ownOf(view) === null) expect(momentOf(view, LAID_MOMENTS), name).toBe(momentOf(view)); }
  });
  it('the view of an account: its wallet, its clears, its mounts, the mount of its loadout, its cloth; the stall, the preview and the legend kept', () => {
    const empty = emptyKept();
    expect(road.viewOf(empty)).toEqual({ ...newSaveView(), gold: empty.gold, owned: [], looks: [], deeds: {}, fresh: [] });
    const held = HELD[0]!, land = held.land!, cloth = CLOTHS.find((c) => c.lock.kind === 'none')!, line = lineNames[0]!;
    const account = {
      ...empty, gold: land.levels.length, clears: { [land.code!]: land.levels.map((l) => l.level) }, unlocks: { weapons: [], mounts: [held.id], cosmetics: [cloth.id] },
      look: { [KIND]: cloth.id }, loadout: { starter: '', mount: held.id }, fresh: [held.id],
    };
    const was: StableView = { ...newSaveView(), picked: START.id, preview: { [line]: LINES[line]!.length }, legend: line };
    const view = road.viewOf(account, was);
    expect(view).toEqual({ gold: account.gold, cleared: { [land.number]: land.levels.length }, owned: [held.id], fresh: [held.id], mount: held.id, picked: START.id, cloth: cloth.id, looks: [cloth.id], deeds: {}, preview: was.preview, legend: line });
    expect(riddenOf(view)!.id).toBe(held.id);
    expect(clothOf(view)).toBe(cloth.id);
    expect(pickedOf(view)!.id).toBe(START.id);
    // The deed done, the view made again of the account rides the mount: EQUIP is gone.
    const waiting = road.viewOf({ ...account, loadout: null });
    const before = road.viewOf({ ...account, loadout: null }, { ...was, picked: held.id });
    const ready = road.stallForms(waiting, LAID_MOMENTS);
    expect(ready).toContain(momentOf(before, LAID_MOMENTS));
    expect(ready).toContain(momentOf({ ...waiting, preview: was.preview }, LAID_MOMENTS));
    expect(waiting.fresh).toEqual([held.id]);
    expect(riddenOf(waiting)).toBe(START);
    expect(road.press(before, EQUIP)?.kind).toBe('deed');
    expect(road.press(road.viewOf(account, { ...was, picked: held.id }), EQUIP)).toBeNull();
  });
});
