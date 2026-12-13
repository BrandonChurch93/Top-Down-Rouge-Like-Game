// REMAP KEYS BY WHAT IS ATTACHED (game-plan/GAME-PLAN-settings.md l.309: "with one of the two the view holds
// that one list and no tabs, with both the two tabs"; the screens app builder's line of Dec 10, 2026, 4:06 AM
// MT: the view opens on the keyboard's list, which lays no tab, so with both attached the controller's list
// is not reached).
// THE FAULT, read in the carried files: of the composed moments only the controller's lists lay the two tabs;
// the keyboard's lists lay none, and no controller's list stands without them. The view was not told what is
// attached (`Bindings` names keys alone).
// WHAT IS HELD, on the file the app opens the view on (src/app/roads.ts `opensOn`, the build's own twin of it
// where a family holds no file of the planning's), in every family at every Text size:
//  (1) both attached: the keyboard's list wears the two tabs with the keyboard's chosen, each a control; the
//      controller's tab opens the controller's list with its own chosen, and the keyboard's opens the first again;
//      the actions of each list are the composed list's own;
//  (2) one attached: that device's list and no tab; a tab's press is answered by nothing; the controller's
//      list alone bears the caps of each family of prompts the files hold;
//  (3) a device that leaves while its list is open leaves the other's list; with nothing told of what is
//      attached the view is as it was before the field (the keyboard's list as its file lays it).
//  (4) THE ROW BESIDE THE TABS (found while the lists above were laid, Dec 10, 2026): the read-only row that
//      names the family of the controller's caps is a part of the view's top, as the tabs are. It laps no
//      other part of the view that does not hold it whole. The fault, read in the carried files: on the
//      sideways phone at one Text size, with two of the three families, the row stands higher than the line
//      it shares with the tabs and laps the list's well under it.
// No word shown, no key and no number of the game is typed: every name is the binder's or a carried file's.
import '../fit/limit-files';
import { describe, expect, it } from 'vitest';
import { ROADS } from '../../../src/app/roads';
import { each } from '../../../src/ui/bind';
import type { BindContext } from '../../../src/ui/bind';
import { BUILT, CONTROL, DEVICES, bind, deviceOn, keysOn, press, promptsOn, rowsOn, screens, viewOf, viewOn } from '../../../src/ui/binders/remap_keys';
import type { Device, RemapView } from '../../../src/ui/binders/remap_keys';
import { freshRunUi } from '../../../src/ui/flow';
import type { LayoutElement, LayoutFile } from '../../../src/ui/layouts';
import { carried, laps, pressable, ruled, uncontrolled, FAMILIES, TEXT_SIZES } from './g2-kit';
import { unfixed } from './remap-fixed';
import type { Carried } from './g2-kit';

const SCREEN = screens[0];
const ALL = carried(SCREEN);
const [KEYBOARD, CONTROLLER] = DEVICES;
const NONE = [].length;
/** The moment the app opens the view on, and the file of it in a family at a size: the planning's, else the build's own twin. */
const OPENS = ROADS[SCREEN]!.opensOn!;
const fileOf = (moment: string, family: string, size: string): Carried | undefined => ALL.find((c) => c.moment === moment && c.family === family && c.size === size);
const opening = (family: string, size: string): Carried => (fileOf(OPENS, family, size) ?? fileOf(`${OPENS}${BUILT}`, family, size))!;
/** A file bound as the road binds it: a copy of its elements, the view given, its siblings at hand. */
function shown(of: Carried, view: RemapView): LayoutElement[] {
  const elements = structuredClone(of.file.elements);
  const sibling = (moment: string): LayoutFile | null => fileOf(moment, of.family, of.size)?.file ?? null;
  bind(elements, { screen: SCREEN, state: null, ui: freshRunUi(), file: { ...of.file, elements }, sibling, view } as BindContext);
  return elements;
}
const tabsOn = (elements: LayoutElement[]): LayoutElement[] => [...each(elements)].filter((el) => DEVICES.some((d) => el.text_key === CONTROL.tab[d]));
/** The controller's lists as carried, and the state their chosen tab wears. */
const PAD_LISTS = ALL.filter((c) => deviceOn(c.file.elements) === CONTROLLER);
const CHOSEN = PAD_LISTS.flatMap((c) => tabsOn(c.file.elements)).find((t) => t.text_key === CONTROL.tab[CONTROLLER])!.state;
const chosenOn = (elements: LayoutElement[]): Device[] => DEVICES.filter((d) => tabsOn(elements).some((t) => t.text_key === CONTROL.tab[d] && t.state === CHOSEN));
const actionsOn = (elements: LayoutElement[]): string[] => rowsOn(elements).map((r) => r.action);
/** The actions of a device's composed list at rest, in a family at a size. */
const actionsOf = (device: Device, family: string, size: string): string[] => actionsOn(device === KEYBOARD ? opening(family, size).file.elements : PAD_LISTS.find((c) => c.family === family && c.size === size)!.file.elements);
const WINDOWS = FAMILIES.flatMap((family) => TEXT_SIZES.map((size) => ({ family, size })));
type Rect = Parameters<typeof laps>[0];
const rectOf = (el: LayoutElement): Rect => { const [x, y, width, height] = el.box as [number, number, number, number]; return { x, y, width, height }; };
const holds = (a: Rect, b: Rect): boolean => a.x <= b.x && a.y <= b.y && a.x + a.width >= b.x + b.width && a.y + a.height >= b.y + b.height;

describe('Remap keys by what is attached (GAME-PLAN-settings.md l.309)', () => {
  it('the files are read: the view opens on a file of the keyboard\'s list in every family at every Text size, and the controller\'s lists stand beside it', () => {
    for (const { family, size } of WINDOWS) {
      const of = opening(family, size);
      expect(of, `${family}${size}`).toBeDefined();
      expect(deviceOn(of.file.elements), of.name).toBe(KEYBOARD);
      expect(PAD_LISTS.some((c) => c.family === family && c.size === size), `${family}${size}`).toBe(true);
    }
    expect(CHOSEN).toBeDefined();
  });

  it('(1) with both attached the keyboard\'s list wears the two tabs, the keyboard\'s chosen, each a control; a tab opens the other device\'s list', () => {
    const view = viewOf({ attached: DEVICES });
    expect(view.device).toBe(KEYBOARD);
    const faults: string[] = [];
    for (const { family, size } of WINDOWS) {
      const of = opening(family, size);
      const first = shown(of, view);
      const told = (what: string, elements: LayoutElement[], device: Device): void => {
        const tabs = tabsOn(elements).map((t) => t.text_key);
        const controls = pressable(of.file, elements);
        if (deviceOn(elements) !== device) faults.push(`${of.name} ${what}: the list is ${deviceOn(elements)}'s`);
        if (!DEVICES.every((d) => tabs.filter((t) => t === CONTROL.tab[d]).length === [d].length)) faults.push(`${of.name} ${what}: the tabs are [${tabs.join(', ')}]`);
        if (chosenOn(elements).join() !== device) faults.push(`${of.name} ${what}: the chosen tabs are [${chosenOn(elements).join(', ')}]`);
        if (!DEVICES.every((d) => controls.includes(CONTROL.tab[d]))) faults.push(`${of.name} ${what}: a tab is no control`);
        if (actionsOn(elements).join() !== actionsOf(device, family, size).join()) faults.push(`${of.name} ${what}: the actions are not the composed list's`);
      };
      told('opened', first, KEYBOARD);
      const there = press(view, CONTROL.tab[CONTROLLER]);
      expect(there?.kind, of.name).toBeDefined();
      const second = there!.view;
      expect(second.device, of.name).toBe(CONTROLLER);
      told('the controller\'s tab pressed', shown(of, second), CONTROLLER);
      const back = press(second, CONTROL.tab[KEYBOARD]);
      expect(back?.view.device, of.name).toBe(KEYBOARD);
      told('the keyboard\'s tab pressed', shown(of, back!.view), KEYBOARD);
    }
    console.log(`remap-tabs: both attached, ${WINDOWS.length} windows and sizes, ${faults.length} faults${faults.slice(NONE, WINDOWS.length).map((f) => `\n  ${f}`).join('')}`);
    expect(faults.slice(NONE, WINDOWS.length)).toEqual([]);
  });

  it('(2) with one attached the view holds that device\'s list and no tab, and a tab\'s press is answered by nothing; the controller\'s list alone bears each family\'s caps', () => {
    const families = [...new Set(PAD_LISTS.map((c) => promptsOn(c.file.elements)))];
    expect(families.length).toBeGreaterThan(NONE);
    const faults: string[] = [];
    for (const { family, size } of WINDOWS) {
      const of = opening(family, size);
      for (const device of DEVICES) {
        for (const prompts of device === CONTROLLER ? families : [null]) {
          const view = viewOf({ attached: [device], ...(prompts === null ? {} : { prompts }) });
          expect(view.device, of.name).toBe(device);
          for (const d of DEVICES) expect(press(view, CONTROL.tab[d]), of.name).toBeNull();
          const elements = shown(of, view);
          const what = `${of.name} ${device} alone${prompts === null ? '' : ` (${prompts})`}`;
          if (deviceOn(elements) !== device) faults.push(`${what}: the list is ${deviceOn(elements)}'s`);
          if (tabsOn(elements).length > NONE) faults.push(`${what}: ${tabsOn(elements).length} tabs`);
          if (DEVICES.some((d) => pressable(of.file, elements).includes(CONTROL.tab[d]))) faults.push(`${what}: a tab is a control`);
          if (actionsOn(elements).join() !== actionsOf(device, family, size).join()) faults.push(`${what}: the actions are not the composed list's`);
          if (prompts !== null) {
            const model = PAD_LISTS.find((c) => c.family === family && c.size === size && promptsOn(c.file.elements) === prompts);
            if (promptsOn(elements) !== prompts || model === undefined || JSON.stringify(keysOn(elements)) !== JSON.stringify(keysOn(model.file.elements))) faults.push(`${what}: the caps are not the family's`);
          }
        }
      }
    }
    console.log(`remap-tabs: one attached, ${WINDOWS.length} windows and sizes, ${families.length} families of prompts (${families.join(', ')}), ${faults.length} faults${faults.slice(NONE, WINDOWS.length).map((f) => `\n  ${f}`).join('')}`);
    expect(faults.slice(NONE, WINDOWS.length)).toEqual([]);
  });

  it('(3) a device that leaves while its list is open leaves the other\'s list; with nothing told of what is attached the view is the keyboard\'s list as its file lays it', () => {
    for (const [left, stays] of [[CONTROLLER, KEYBOARD], [KEYBOARD, CONTROLLER]] as const) {
      const open = press(viewOf({ attached: DEVICES }), CONTROL.tab[left])?.view ?? viewOf({ attached: DEVICES });
      expect(open.device).toBe(left);
      expect(viewOf({ attached: [stays] }, open).device).toBe(stays);
      // The list last open is kept while both stay.
      expect(viewOf({ attached: DEVICES }, open).device).toBe(left);
    }
    const untold = viewOf({});
    expect(untold.device).toBe(KEYBOARD);
    for (const { family, size } of WINDOWS) {
      const of = opening(family, size);
      // But for the switch on a fixed binding's slot (./remap-fixed; fault 44).
      expect(unfixed(uncontrolled(shown(of, untold))), of.name).toEqual(ruled(of.file.elements));
    }
  });

  it('(4) the read-only row that names the family of the caps laps no part of the view that does not hold it whole', () => {
    const faults: string[] = [];
    let seen = NONE;
    for (const of of ALL) {
      if (viewOn(of.file.elements).listening !== null) continue;
      const tops = of.file.elements.filter((el) => el.box !== undefined && el.hidden !== true);
      const row = tops.find((el) => promptsOn([el]) !== null);
      if (row === undefined) continue;
      seen += [row].length;
      for (const el of tops) if (el !== row && laps(rectOf(row), rectOf(el)) && !holds(rectOf(el), rectOf(row))) faults.push(`${of.name}: the row [${row.box!.join(', ')}] laps \`${el.name}\` [${el.box!.join(', ')}]`);
    }
    console.log(`remap-tabs: ${seen} files hold the read-only row, ${faults.length} faults${faults.slice(NONE, WINDOWS.length).map((f) => `\n  ${f}`).join('')}`);
    expect(seen).toBeGreaterThan(NONE);
    expect(faults).toEqual([]);
  });
});
