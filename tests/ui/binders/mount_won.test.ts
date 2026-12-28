// Mount won's binder: the name of the mount won, in capitals, from the Stable's table; one composed moment a
// mount. Every expectation is read from the data or from the layouts as carried.
import { readFileSync, readdirSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';
import { catalogue, levels } from '../../../src/data/index';
import { BUILT, LONGEST, MOUNTS, WON, bind, landOfMount, longestNamed, momentOf, mountOn, screens, show, shownView } from '../../../src/ui/binders/mount_won';
import { find, named } from '../../../src/ui/bind';
import { BINDERS, bound } from '../../../src/ui/bound';
import { freshRunUi } from '../../../src/ui/flow';
import { addressOf, COMMITTED } from '../../../src/ui/kit-register';
import { artLaid } from '../../../src/ui/item-art';
import type { LayoutElement, LayoutFile } from '../../../src/ui/layouts';
import { nameOf, words } from '../../../src/ui/words';
import * as road from '../../../src/ui/binders/mount_won';
import { emptyKept } from '../../../src/ui/binders/g2/account';
import { pressable, ruled, unanswered, G2_READS_FILES_MS } from './g2-kit';

// The time limit of every test of this file, by its name (tests/ui/binders/g2-kit.ts; the lead's rule 1 of Dec 4, 2026, 1:22 AM MT).
vi.setConfig({ testTimeout: G2_READS_FILES_MS });

const FAMILIES = ['computer', 'ipad', 'upright_phone', 'sideways_phone'] as const;
const TEXT_SIZES = ['', '_t125', '_t150'] as const;
const FOLDER = new URL('../../../src/ui/layouts/mount_won/', import.meta.url);
/** The moments the folder holds, by its files' names. */
const MOMENTS = [...new Set(readdirSync(FOLDER).map((f) => f.slice(0, f.indexOf(`_${FAMILIES[0]}`))).filter((m) => m !== ''))].filter((m) => readdirSync(FOLDER).includes(`${m}_${FAMILIES[0]}.json`));
const layout = (moment: string, family: string = FAMILIES[0], size = ''): LayoutFile => JSON.parse(readFileSync(new URL(`${moment}_${family}${size}.json`, FOLDER), 'utf8')) as LayoutFile;
const every = (): { moment: string; file: LayoutFile }[] => MOMENTS.flatMap((moment) => FAMILIES.flatMap((family) => TEXT_SIZES.map((size) => ({ moment, file: layout(moment, family, size) }))));
const said = (el: LayoutElement): string => (el.text_key !== undefined ? words(el.text_key, el.vars) : el.text ?? '');
const boundOf = (file: LayoutFile): LayoutElement[] => {
  const elements = structuredClone(file.elements);
  bind(elements, { screen: 'mount_won', state: null, ui: freshRunUi(), file });
  return elements;
};
const caps = (mount: string): string => words('menu.mount_won.name', { mount_caps: nameOf(mount).toUpperCase() });

describe('the binder of Mount won', () => {
  it('fits the equipped rider and cloth to the awarded animal, not the one still equipped', () => {
    const file = layout('giant_boar');
    const view = road.viewOf({
      ...emptyKept(), loadout: { mount: 'mount_destrier', starter: 'longbow' },
      look: { Armour: 'armour_fae_court', 'Horse Cloth': 'horse_cloth_pine_leaves' },
    }, { mount: 'mount_giant_boar' });
    bind(file.elements, { screen: 'mount_won', file, ui: freshRunUi(), state: null, view });
    const mount = named(file.elements, 'mount reveal mount_giant_boar')!;
    expect(mount).toMatchObject({ starter: 'longbow', wears: 'horse_cloth_pine_leaves' });
    expect(artLaid(mount, file.screen_id)?.address).toBe(addressOf(COMMITTED.parts['picture.mount_giant_boar']!.file));
    const plate = file.elements[file.elements.indexOf(mount) + 1]!;
    expect(plate.picture).toBe('art/cache/armour_fae_court.webp');
    expect(artLaid(plate, file.screen_id)).toEqual({ address: 'assets/outfit/loadout/armour_fae_court.webp', fit: 'contain' });
    // Compare the glove on the overlay against the boar painting's grip.
    const [x, y, w, h] = mount.box!;
    const [left, top, width, height] = plate.box!;
    const [mw, mh] = COMMITTED.parts['picture.mount_giant_boar']!.size!;
    expect(left! + width! * 150 / 240).toBeCloseTo(x! + w! * 274 / mw);
    expect(top! + height! * 210 / 380).toBeCloseTo(y! + h! * 128 / mh);
  });

  it('is found by its file; every land\'s lord gives one mount, the start\'s mount is given by none', () => {
    const ids = screens;
    expect(ids.length).toBeGreaterThan([].length);
    for (const id of ids) expect(BINDERS[id]).toBe(bind);
    expect(MOUNTS).toEqual(catalogue['Stable']!.order);
    expect(WON.map(landOfMount)).toEqual(levels.map((l) => l.code));
    expect(MOUNTS.filter((m) => !WON.includes(m)).map(landOfMount)).toEqual([null]);
  });

  it('every file names the mount it is composed for, from the Stable\'s table, over the land whose lord gives it', () => {
    expect(MOMENTS.length).toBeGreaterThan([].length);
    for (const { moment, file } of every()) {
      const mount = mountOn(file.elements)!;
      expect(WON).toContain(mount);
      expect(shownView(file.elements)).toEqual({ mount });
      expect(momentOf({ mount }, MOMENTS)).toBe(moment);
      const elements = boundOf(file);
      expect(said(named(elements, 'mount name word')!)).toBe(caps(mount));
      const figure = named(elements, `mount reveal ${mount}`)!;
      expect(mountOn(elements)).toBe(mount);
      expect(artLaid(figure, file.screen_id)).toEqual({ address: addressOf(COMMITTED.parts[`picture.${mount}`]!.file), fit: 'contain' });
      const unchanged = (el: LayoutElement) => !el.name.startsWith('mount art ') && !el.name.startsWith('mount reveal ') && !el.name.startsWith('PLACEHOLDER reveal painting');
      expect(elements.filter(unchanged)).toEqual(ruled(file.elements).filter(unchanged));
      expect(find(elements, (el) => el.name.startsWith('scene: land painting '))!.name.endsWith(` ${landOfMount(mount)}`)).toBe(true);
    }
  });

  it('any mount of the Stable shown on any file says that mount\'s name; the longest name has the moment of its own', () => {
    for (const { file } of every()) {
      for (const mount of MOUNTS) {
        const elements = structuredClone(file.elements);
        show(elements, { mount });
        expect(said(named(elements, 'mount name word')!)).toBe(caps(mount));
      }
    }
    const longest = longestNamed()!;
    for (const mount of WON) expect(nameOf(mount).length <= nameOf(longest).length).toBe(true);
    expect(momentOf({ mount: longest }, MOMENTS)).toBe(LONGEST);
    expect(mountOn(layout(LONGEST).elements)).toBe(longest);
  });

  it('the build\'s own moments (not approved) are of the mounts the planning composed none for, and each is its mount\'s moment once the screen holds it', () => {
    const made = new URL('../../../pipeline/compose/layouts/mount_won/', import.meta.url);
    const own = [...new Set(readdirSync(made).filter((f) => f.endsWith(`_${FAMILIES[0]}.json`)).map((f) => f.slice(0, f.indexOf(`_${FAMILIES[0]}`))))];
    expect(own.length).toBeGreaterThan([].length);
    const planned = MOMENTS.filter((m) => !m.endsWith(BUILT));
    const given = new Set(planned.map((m) => mountOn(layout(m).elements)));
    const mounts = own.map((moment) => {
      expect(moment.endsWith(BUILT), moment).toBe(true);
      for (const family of FAMILIES) for (const size of TEXT_SIZES) expect(readdirSync(made), moment).toContain(`${moment}_${family}${size}.json`);
      const file = JSON.parse(readFileSync(new URL(`${moment}_${FAMILIES[0]}.json`, made), 'utf8')) as LayoutFile;
      const mount = mountOn(file.elements)!;
      expect(WON, moment).toContain(mount);
      expect(given.has(mount), moment).toBe(false);
      expect(find(file.elements, (el) => el.name.startsWith('scene: land painting '))!.name.endsWith(` ${landOfMount(mount)}`), moment).toBe(true);
      expect(momentOf({ mount }, planned), moment).toBeNull();
      expect(momentOf({ mount }, [...planned, ...own]), moment).toBe(moment);
      return mount;
    });
    // With the build's own, every mount a lord gives has a moment; the planning's own stays the mount's where it has one.
    expect([...given, ...mounts].sort()).toEqual([...WON].sort());
    for (const m of planned) expect(momentOf({ mount: mountOn(layout(m).elements)! }, [...own, ...planned])).toBe(m);
  });

  it('a mount with no composed moment has none: the app is told, and shows no other mount\'s painting', () => {
    const composed = new Set(MOMENTS.map((m) => mountOn(layout(m).elements)));
    for (const mount of MOUNTS) expect(momentOf({ mount }, MOMENTS) !== null).toBe(composed.has(mount));
    expect(momentOf({ mount: WON[0]! }, [])).toBeNull();
  });

  it('leaves the file untouched, and a screen opened from outside as its file stands', () => {
    const file = layout(MOMENTS[0]!);
    const before = JSON.stringify(file);
    expect(bound('mount_won', file, null, freshRunUi(), true)).not.toBe(file);
    expect(JSON.stringify(file)).toBe(before);
    expect(bound('mount_won', file, null, freshRunUi(), false)).toBe(file);
  });
});

/** The controls a composed moment leaves live that the reducer does not take, each with its reason: none. */
const DEAD: Readonly<Record<string, string>> = {};

describe('the road of Mount won', () => {
  it('every control a composed moment leaves live is taken by press, or is named dead with its reason', () => {
    for (const { moment, file } of every()) {
      const view = shownView(file.elements)!;
      const controls = pressable(file, boundOf(file));
      expect(controls, `${moment} ${file.shape}`).toEqual([road.CONTINUE]);
      expect(unanswered(controls, (id) => road.press(view, id), DEAD), `${moment} ${file.shape}`).toEqual([]);
    }
  });
  it('CONTINUE returns to the opener; another control is not taken', () => {
    const view = { mount: WON[0]! };
    expect(road.press(view, road.CONTINUE)).toEqual({ kind: 'back', view });
    expect(road.press(view, 'menu.common.cancel')).toBeNull();
  });
  it('the view of an account: the mount the opener named, else the mount the newest settled run awarded, else the first a lord gives', () => {
    const empty = emptyKept(), [one, two] = WON as [string, string];
    expect(road.viewOf(empty)).toEqual({ mount: one });
    const account = { ...empty, receipts: { a: { level: '', mount_awarded_id: one }, b: { level: '', mount_awarded_id: two }, c: { level: '', mount_awarded_id: '' } } };
    expect(road.viewOf(account)).toEqual({ mount: two });
    expect(road.viewOf(account, { mount: one })).toEqual({ mount: one });
  });
});
