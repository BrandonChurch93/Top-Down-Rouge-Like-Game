// The World Map's binder: the lands open or under their fog, their counts, the knight, the pick and the land
// tip, from a view of the account. Every expectation is read from the data or from the layouts as carried:
// a composed moment is itself a view (its counts, its wallet, its pick), and the binder must make each
// moment out of another moment's file.
import { readFileSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';
import { levels } from '../../../src/data/index';
import { buildData, firstRideStart } from '../../../src/sim/contract/index';
import { LANDS, bind, clearedIn, isOpen, landControl, momentOf, newSaveView, screens, show } from '../../../src/ui/binders/world_map';
import type { MapView } from '../../../src/ui/binders/world_map';
import { NO_VALUE, count, each, find, named } from '../../../src/ui/bind';
import { BINDERS, bound } from '../../../src/ui/bound';
import { freshRunUi } from '../../../src/ui/flow';
import type { LayoutElement, LayoutFile } from '../../../src/ui/layouts';
import { words } from '../../../src/ui/words';
import * as road from '../../../src/ui/binders/world_map';
import { emptyKept, keptOf } from '../../../src/ui/binders/g2/account';
import { OPENS } from '../../../src/ui/binders/g2/deeds';
import { saveA } from '../../../src/ui/binders/fixtures/account';
import { pressable, unanswered, G2_READS_FILES_MS } from './g2-kit';

// The time limit of every test of this file, by its name (tests/ui/binders/g2-kit.ts; the lead's rule 1 of Dec 4, 2026, 1:22 AM MT).
vi.setConfig({ testTimeout: G2_READS_FILES_MS });

const FAMILIES = ['computer', 'ipad', 'upright_phone', 'sideways_phone'] as const;
const PHONES: readonly string[] = ['upright_phone', 'sideways_phone'];
const TEXT_SIZES = ['', '_t125', '_t150'] as const;
/** The moments of every family, and the one only the phones hold (the map scrolled). */
const MOMENTS = ['realm_save_a', 'realm_save_b', 'locked_land_tooltip', 'fog_lifting', 'fully_open', 'focus_land'] as const;
const SCROLLED = 'scrolled';
const layout = (moment: string, family: string = FAMILIES[0], size = ''): LayoutFile =>
  JSON.parse(readFileSync(new URL(`../../../src/ui/layouts/world_map/${moment}_${family}${size}.json`, import.meta.url), 'utf8')) as LayoutFile;
const momentsOf = (family: string): string[] => [...MOMENTS, ...(PHONES.includes(family) ? [SCROLLED] : [])];
const windows = (): { family: string; size: string }[] => FAMILIES.flatMap((family) => TEXT_SIZES.map((size) => ({ family, size })));
const every = (): LayoutFile[] => windows().flatMap(({ family, size }) => momentsOf(family).map((moment) => layout(moment, family, size)));

const said = (el: LayoutElement): string => (el.text_key !== undefined ? words(el.text_key, el.vars) : el.text ?? '');
const shown = (el: LayoutElement | null | undefined): el is LayoutElement => el !== null && el !== undefined && el.hidden !== true;
const kid = (el: LayoutElement | null, name: string): LayoutElement | undefined => (el === null ? undefined : [...each([el])].find((k) => k.name === name));
const plaque = (elements: LayoutElement[], code: string): LayoutElement | null => named(elements, `plaque ${code}`);
const padlock = (elements: LayoutElement[], code: string): LayoutElement | undefined => kid(plaque(elements, code), `padlock ${code}`);
const isPicked = (elements: LayoutElement[], code: string): boolean => [...each([plaque(elements, code)!])].some((k) => k.state === 'selected');
const FOG = 'fog layer (white on black) over ';
const LIFTING = 'fog layer (white on black) lifting over ';
const EDGE = /^fog layer \(white on black\): soft edge from (\S+) into (\S+)$/;
const fogs = (elements: LayoutElement[]): LayoutElement[] => [...each(elements)].filter((el) => el.name.startsWith('fog layer') && shown(el));

/** What the binder may add to an element and a file does not carry: a press's id, and a plain "not hidden", "not off". */
function plain(elements: LayoutElement[]): LayoutElement[] {
  const copy = structuredClone(elements);
  for (const el of each(copy)) {
    delete el.control;
    if (el.hidden === false) delete el.hidden;
    if (el.off === false) delete el.off;
  }
  return copy;
}

/** The view a composed moment shows, read off its file. */
function viewOf(file: LayoutFile): MapView {
  const els = file.elements;
  const cleared: Record<number, number> = {};
  const styles = LANDS.map((l) => named(els, `count ${l.code}`)!.style);
  const apart = styles.find((s) => styles.filter((t) => t === s).length === [s].length)!;
  for (const land of LANDS) cleared[land.number] = named(els, `count ${land.code}`)!.vars!.n as number;
  const wallet = named(els, 'wallet')!.text!;
  const lift = find(els, (el) => el.name.startsWith(LIFTING));
  return {
    gold: wallet === NO_VALUE ? null : Number(wallet.replaceAll(',', '')),
    cleared,
    knight: LANDS.find((l) => named(els, `count ${l.code}`)!.style === apart)!.number,
    picked: LANDS.find((l) => isPicked(els, l.code))!.number,
    lifting: lift === null ? null : LANDS.find((l) => lift.name === `${LIFTING}${l.code}`)!.number,
  };
}
const made = (from: LayoutFile, view: MapView): LayoutElement[] => {
  const elements = structuredClone(from.elements);
  show(elements, view, from.shape);
  return elements;
};
const lands = (elements: LayoutElement[]): LayoutElement => find(elements, (el) => el.name.startsWith('realm lands'))!;
/**
 * A land's plaque with all it holds, and the halo, as they stand among the lands. A count in a pill of its own
 * is as wide as its digits ask, and a file that shows no count of that length cannot say how wide: its box is
 * left out here (the binder keeps the file's; see the count's own test below).
 */
const plaques = (elements: LayoutElement[]): LayoutElement[] => {
  const got = plain([...each(elements)].filter((el) => el.name.startsWith('plaque LA') || el.name.startsWith('picked halo')));
  for (const el of each(got)) if (el.name.startsWith('count ') && el.part !== undefined) delete el.box;
  return got;
};

/** Every account the game can reach, land by land: `open` lands open, the last of them with `n` levels cleared. */
function reachable(): MapView[] {
  const views: MapView[] = [];
  LANDS.forEach((last, at) => {
    for (const n of [...new Set([last.levels.length - last.levels.length, last.levels.length - [last].length])]) {
      const cleared: Record<number, number> = {};
      LANDS.slice(0, at).forEach((l) => { cleared[l.number] = l.levels.length; });
      cleared[last.number] = n;
      for (const picked of LANDS) views.push({ gold: n, cleared, knight: last.number, picked: picked.number, lifting: null });
    }
  });
  return views;
}

describe('the binder of the World Map', () => {
  it('is found by its file, and shows a new save: nothing cleared, the knight on the first ride\'s land', () => {
    for (const id of screens) expect(BINDERS[id]).toBe(bind);
    const data = buildData();
    const land = data.level(firstRideStart(data).level).land;
    expect(newSaveView()).toEqual({ gold: null, cleared: {}, knight: land, picked: land, lifting: null });
    expect(LANDS.map((l) => l.number)).toEqual(levels.map((l) => l.number));
    expect(LANDS.filter((l) => isOpen(newSaveView(), l.number)).map((l) => l.number)).toEqual([levels[0]!.number]);
    expect(momentOf(newSaveView())).toBe(MOMENTS[0]);
  });

  it('every composed moment is the binder\'s own showing of the view it holds, in every family and text size', () => {
    for (const file of every()) expect(plain(made(file, viewOf(file)))).toEqual(plain(file.elements));
  });

  it('a land opens when the lord of the land before it is beaten, and the moment follows the view', () => {
    for (const { family, size } of windows()) {
      const views = Object.fromEntries(MOMENTS.map((m) => [m, viewOf(layout(m, family, size))]));
      for (const m of MOMENTS) {
        const file = layout(m, family, size);
        for (const land of LANDS) expect(isOpen(views[m]!, land.number)).toBe(padlock(file.elements, land.code) === undefined);
      }
      expect(momentOf(views.realm_save_a!)).toBe('realm_save_a');
      expect(momentOf(views.realm_save_b!)).toBe('realm_save_a');
      expect(momentOf(views.locked_land_tooltip!)).toBe('locked_land_tooltip');
      expect(momentOf(views.focus_land!)).toBe('locked_land_tooltip');
      expect(momentOf(views.fog_lifting!)).toBe('fog_lifting');
      expect(momentOf(views.fully_open!)).toBe('fully_open');
    }
  });

  it('one moment\'s file shows another moment\'s view as that moment is composed', () => {
    for (const { family, size } of windows()) {
      const [a, b, locked, lifting, open, focus] = MOMENTS.map((m) => layout(m, family, size)) as [LayoutFile, LayoutFile, LayoutFile, LayoutFile, LayoutFile, LayoutFile];
      // Save A's file with Save B's account: whole.
      expect(plain(made(a, viewOf(b)))).toEqual(plain(b.elements));
      // The locked land's tip moved to the land in focus (a file in focus may stand the map a little apart: the words).
      const moved = made(locked, viewOf(focus));
      for (const name of ['tip land name', 'tip lock deed', 'tip lock place']) expect(said(named(moved, name)!)).toBe(said(named(focus.elements, name)!));
      for (const land of LANDS) expect(isPicked(moved, land.code)).toBe(isPicked(focus.elements, land.code));
      expect(find(moved, (el) => el.name.startsWith('picked halo'))!.name).toBe(find(focus.elements, (el) => el.name.startsWith('picked halo'))!.name);
      // The second land opened on Save A's file: its plaque, the halo, the knight and the fog's edges.
      const lifted = made(a, viewOf(lifting));
      expect(plaques(lifted)).toEqual(plaques(lifting.elements));
      expect(plain([named(lifted, 'tip land name')!, named(lifted, 'tip count')!])).toEqual([named(lifting.elements, 'tip land name'), named(lifting.elements, 'tip count')]);
      const edges = (els: LayoutElement[]): unknown[] => fogs(els).filter((el) => !el.name.startsWith(LIFTING)).map(({ name, box, fill }) => ({ name, box, fill })).sort((x, y) => (x.name < y.name ? -1 : 1));
      expect(edges(lifted)).toEqual(edges(lifting.elements));
      // And shut again on the lifting's file: the padlock back and the name where Save A stands it (the padlock's
      // own place is a locked sample's, and the lifted fog no file can give back: momentOf never asks for either).
      const shut = made(lifting, viewOf(a));
      for (const land of LANDS) {
        expect(padlock(shut, land.code) === undefined).toBe(padlock(a.elements, land.code) === undefined);
        expect(kid(plaque(shut, land.code), `name ${land.code}`)).toEqual(kid(plaque(a.elements, land.code), `name ${land.code}`));
        expect(plaque(shut, land.code)!.box).toEqual(plaque(a.elements, land.code)!.box);
      }
      // Every land open on Save A's file: each plaque as the open realm composes it, the knight on the last land.
      const all = made(a, viewOf(open));
      expect(plaques(all)).toEqual(plaques(open.elements));
      expect(find(all, (el) => el.name.startsWith('knight marker'))).toEqual(find(open.elements, (el) => el.name.startsWith('knight marker')));
      expect(fogs(all)).toEqual([]);
      expect(said(named(all, 'wallet')!)).toBe(said(named(open.elements, 'wallet')!));
      for (const land of LANDS) {
        const [got, want] = [named(all, `count ${land.code}`)!, named(open.elements, `count ${land.code}`)!];
        expect([said(got), got.style]).toEqual([said(want), want.style]);
      }
    }
  });

  it.each(FAMILIES)('every account the game can reach, on the moment its view asks for: locks, fog, counts, the pick and the tip (%s)', (family) => {
    // Every account at the file's own text size; at the larger sizes each account in turn, one size an account.
    const all = reachable();
    for (const size of TEXT_SIZES) {
      for (const view of all.filter((_, at) => size === TEXT_SIZES[0] || TEXT_SIZES[at % TEXT_SIZES.length] === size)) {
        const file = layout(momentOf(view), family, size);
        const elements = made(file, view);
        const picked = LANDS.find((l) => l.number === view.picked)!;
        LANDS.forEach((land, at) => {
          const open = isOpen(view, land.number);
          expect(padlock(elements, land.code) === undefined).toBe(open);
          expect(shown(named(elements, `${FOG}${land.code}`))).toBe(!open);
          expect(said(kid(plaque(elements, land.code), `name ${land.code}`)!)).toBe(words('menu.map.land_name', { land_caps: land.name.toUpperCase() }));
          expect(said(named(elements, `count ${land.code}`)!)).toBe(words('menu.map.land_count', { n: clearedIn(view, land.number) }));
          expect(isPicked(elements, land.code)).toBe(land === picked);
          expect(plaque(elements, land.code)!.control).toBe(landControl(land.code));
          expect(named(elements, `flag ${land.code}`)!.control).toBe(landControl(land.code));
          // The fog's edge lies in the last open land, from the land next to open.
          const next = LANDS[at + 1];
          if (open && next !== undefined && !isOpen(view, next.number)) expect(fogs(elements).some((el) => el.name.endsWith(`soft edge from ${next.code} into ${land.code}`))).toBe(true);
        });
        for (const edge of fogs(elements)) {
          const names = EDGE.exec(edge.name);
          if (names === null) continue;
          const [from, into] = [LANDS.find((l) => l.code === names[1])!, LANDS.find((l) => l.code === names[2])!];
          expect([isOpen(view, from.number), isOpen(view, into.number)]).toEqual([false, true]);
        }
        const styles = LANDS.map((l) => named(elements, `count ${l.code}`)!.style);
        expect(styles.filter((s) => s === styles[LANDS.findIndex((l) => l.number === view.knight)]).length).toBe([view.knight].length);
        expect(said(named(elements, 'wallet')!)).toBe(count(view.gold!));
        // The tip.
        expect(said(named(elements, 'tip land name')!)).toBe(words('menu.map.land_name', { land_caps: picked.name.toUpperCase() }));
        const enter = find(elements, (el) => el.text_key === 'menu.map.enter' && el.role === 'primary');
        if (isOpen(view, picked.number)) {
          expect(said(named(elements, 'tip count')!)).toBe(words('menu.map.land_count', { n: clearedIn(view, picked.number) }));
          expect(shown(enter) && enter.off !== true).toBe(true);
          expect(named(elements, 'tip lock deed')).toBeNull();
        } else {
          const prev = LANDS[LANDS.indexOf(picked) - 1]!;
          expect(said(named(elements, 'tip lock deed')!)).toBe(words('menu.map.land_lock', { lord: prev.lord!.name }));
          expect(said(named(elements, 'tip lock place')!)).toBe(words('menu.map.lock_place', { land: prev.name }));
          expect(enter).toBeNull();
        }
      }
    }
  });

  it('a count\'s pill is as wide as the file shows a count of its length, about the same centre: where Save A has it', () => {
    for (const { family, size } of windows()) {
      // The lifting's file holds a full count and empty ones: Save A's account on it, and its own.
      const lifting = layout('fog_lifting', family, size);
      const a = layout('realm_save_a', family, size);
      const back = made(lifting, { ...viewOf(a), picked: viewOf(lifting).picked, cleared: {} });
      for (const land of LANDS) {
        expect(named(back, `count ${land.code}`)!.box).toEqual(named(a.elements, `count ${land.code}`)!.box);
      }
    }
  });

  it('a new save on every file: the wallet\'s mark of no value, no level cleared, the first land picked', () => {
    for (const file of every()) {
      const elements = structuredClone(file.elements);
      bind(elements, { screen: 'world_map', state: null, ui: freshRunUi(), file });
      expect(said(named(elements, 'wallet')!)).toBe(NO_VALUE);
      for (const land of LANDS) {
        expect(said(named(elements, `count ${land.code}`)!)).toBe(words('menu.map.land_count', { n: clearedIn(newSaveView(), land.number) }));
        expect(isPicked(elements, land.code)).toBe(land.number === newSaveView().picked);
      }
      expect(lands(elements).children!.length).toBe(lands(file.elements).children!.length);
    }
  });

  it('leaves the file untouched, and a screen opened from outside as its file stands', () => {
    const file = layout(MOMENTS[0]);
    const before = JSON.stringify(file);
    expect(bound('world_map', file, null, freshRunUi(), true)).not.toBe(file);
    expect(JSON.stringify(file)).toBe(before);
    expect(bound('world_map', file, null, freshRunUi(), false)).toBe(file);
  });
});

/** The controls a composed moment leaves live that the reducer does not take, each with its reason. */
const DEAD: Readonly<Record<string, string>> = {
  back: 'the Back arrow goes to the reducer first (src/ui/road.ts); nothing is open on this screen to close, so the reducer answers null and the road returns to the opener',
};

describe('the road of the World Map', () => {
  const first = LANDS[0]!, second = LANDS[1]!, last = LANDS.at(-1)!;
  it('every control a composed moment leaves live is taken by press, or is named dead with its reason', () => {
    for (const file of every()) {
      const view = viewOf(file);
      const out = structuredClone(file.elements);
      show(out, view, file.shape);
      const controls = pressable(file, out);
      expect(controls.length, file.shape).toBeGreaterThan([].length);
      expect(unanswered(controls, (id) => road.press(view, id), DEAD), `${file.shape} ${momentOf(view)}`).toEqual([]);
    }
  });
  it('a plaque picks its land, open or locked, and the fog\'s lifting is over; a control of another screen is not taken', () => {
    const view: MapView = { ...newSaveView(), lifting: second.number };
    for (const land of LANDS) expect(road.press(view, landControl(land.code))).toEqual({ kind: 'stay', view: { ...view, picked: land.number, lifting: null } });
    expect(road.press(view, 'menu.common.cancel')).toBeNull();
    expect(road.press(view, 'back')).toBeNull();
  });
  it('ENTER opens the Land view of the land picked, with its code; on a land not open it takes no press', () => {
    const view = newSaveView();
    expect(isOpen(view, first.number)).toBe(true);
    expect(road.press({ ...view, picked: first.number }, road.ENTER)).toEqual({ kind: 'open', view: { ...view, picked: first.number }, screen: OPENS.land, with: { land: first.code } });
    expect(isOpen(view, last.number)).toBe(false);
    expect(road.press({ ...view, picked: last.number }, road.ENTER)).toBeNull();
  });
  it('keeps the equipped starter and cloth at the same flag and depth when another land is picked', () => {
    const file = layout('realm_save_a');
    const was = { ...newSaveView(), picked: 2 };
    const account = { ...emptyKept(), loadout: { mount: 'mount_giant_boar', starter: 'longbow' },
      look: { 'Horse Cloth': 'horse_cloth_pine_leaves' } };
    const before = [...each(made(file, was))];
    const after = [...each(made(file, road.viewOf(account, was)))];
    const index = before.findIndex(el => el.name.startsWith('knight marker'));
    expect(after.map(el => el.name)).toEqual(before.map(el => el.name));
    expect(after[index]).toMatchObject({ box: before[index]!.box, part: 'picture.mount_giant_boar',
      starter: 'longbow', wears: 'horse_cloth_pine_leaves' });
  });

  it('the view of an account: its wallet and its clears; the knight on the land last ridden; the pick and the lifting kept', () => {
    const empty = emptyKept();
    expect(road.viewOf(empty)).toEqual({ ...newSaveView(), gold: empty.gold });
    const all = first.levels.map((l) => l.level);
    const account = { ...empty, gold: all.length, clears: { [first.code]: all }, receipts: { a: { level: `${first.code}.${all[0]}` }, b: { level: `${second.code}.${second.levels[0]!.level}` } } };
    const view = road.viewOf(account);
    expect(view.gold).toBe(account.gold);
    expect(clearedIn(view, first.number)).toBe(all.length);
    expect(isOpen(view, second.number)).toBe(true);
    expect(view.knight).toBe(second.number);
    expect(view.picked).toBe(second.number);
    const was: MapView = { ...view, picked: last.number, lifting: second.number };
    expect(road.viewOf(account, was)).toEqual(was);
    // The fixed account of the fixtures (Save A), in the save's shape: its wallet, and its open level's land open.
    const a = saveA(), kept = road.viewOf(keptOf(a));
    expect(kept.gold).toBe(a.wallet);
    expect(isOpen(kept, LANDS.find((l) => l.code === a.open.land)!.number)).toBe(true);
    expect(clearedIn(kept, LANDS.find((l) => l.code === a.open.land)!.number)).toBe(a.open.level - [a].length);
  });
});
