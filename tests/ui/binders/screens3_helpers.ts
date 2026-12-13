// What the tests of the screens of package G3 share: every carried file of a screen's folder, the binder run
// over a copy of one, what an element says, and the screen composed in the four judged windows.
// No number of the game is typed: every expectation is read from the data or from the file as carried.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import showcase from '../../../config/showcase.json';
import { each } from '../../../src/ui/bind';
import type { Binder } from '../../../src/ui/bind';
import { restCut } from '../../../src/ui/chips-rest';
import { compose } from '../../../src/ui/compose';
import { DEVICE_PARTS, deviceMoment } from '../../../src/ui/device-caps';
import type { Composed } from '../../../src/ui/compose';
import { freshRunUi } from '../../../src/ui/flow';
import { titleInRoom } from '../../../src/ui/head-room';
import type { LayoutElement, LayoutFile } from '../../../src/ui/layouts';
import type { State } from '../../../src/sim/contract/index';
import { layoutWindow, referenceWindow } from '../../../src/ui/window-rule';
import { hasWords, nameOf, words } from '../../../src/ui/words';

export const FAMILIES = ['computer', 'ipad', 'upright_phone', 'sideways_phone'] as const;
export const TEXT_SIZES = ['', '_t125', '_t150'] as const;
const windows = showcase.windows as unknown as Record<string, { width: number; height: number }>;
/** The four judged windows (config/showcase.json; the window rule LR515). */
export const WINDOWS = Object.keys(windows).filter((name) => typeof windows[name] === 'object');

/** A carried file, with where it stands: its moment, its family and its text size. */
export interface Carried { moment: string; family: string; size: string; file: LayoutFile }
const folder = (screen: string): string => fileURLToPath(new URL(`../../../src/ui/layouts/${screen}/`, import.meta.url));
const NAME = new RegExp(`^(.+)_(${FAMILIES.join('|')})(${TEXT_SIZES.filter((s) => s !== '').join('|')})?\\.json$`);

/** Every file of a screen's folder, as carried. */
export function everyFile(screen: string): Carried[] {
  return readdirSync(folder(screen)).sort().map((name) => {
    const m = NAME.exec(name);
    if (m === null) throw new Error(`"${name}" of ${screen} is not a file of a moment, a family and a text size`);
    return { moment: m[1]!, family: m[2]!, size: m[3] ?? '', file: JSON.parse(readFileSync(`${folder(screen)}${name}`, 'utf8')) as LayoutFile };
  });
}
export const momentsOf = (screen: string): string[] => [...new Set(everyFile(screen).map((c) => c.moment))];
const pathOf = (screen: string, moment: string, family: string, size: string): string => `${folder(screen)}${moment}_${family}${size}.json`;
/**
 * A carried file of a moment. With no family named: the first family that carries the moment at that Text size
 * (a moment of a device is laid for the families that take that device alone: the keys' has no file of the
 * computer, whose own file bears the keys' caps), the first of all where none does, so that the read tells
 * the file that lacks.
 */
export const fileOf = (screen: string, moment: string, family?: string, size = ''): LayoutFile =>
  JSON.parse(readFileSync(pathOf(screen, moment, family ?? FAMILIES.find((of) => existsSync(pathOf(screen, moment, of, size))) ?? FAMILIES[0], size), 'utf8')) as LayoutFile;
/**
 * THE MOMENT A MOMENT OF A DEVICE IS LAID BESIDE. The data's builder lays, beside a moment of a screen, the
 * whole screen again for the keys and for a controller (`<moment>_keys_not_approved`, `<moment>_pad_not_approved`:
 * src/ui/device-caps.ts `deviceMoment`, bound whole by `screenElements` where the app said that device). Such
 * a moment is no road of its own: it shows what its moment shows, with the device's caps. Given the moments of
 * a folder, the moment each stands for: itself where it is no device's.
 * PICK J72 (game-plan/GAME-PLAN-settings.md l.254 and LR402 name the caps a device shows and no road of a
 * device): my tests hold a moment of a device to what its moment shows; the count of every family and Text
 * size is held of a screen's own moments alone, and how many families a moment of a device is laid for is
 * the data's builder's to hold (tests/ui/door-twins-carried.test.ts). To undo: hand each moment as itself.
 */
export function ownMomentOf(screen: string): (moment: string) => string {
  const all = momentsOf(screen);
  const by = Object.keys(DEVICE_PARTS) as (keyof typeof DEVICE_PARTS)[];
  const of = new Map(all.map((moment) => [moment, all.find((own) => own !== moment && by.some((device) => deviceMoment(own, device) === moment)) ?? moment]));
  return (moment) => of.get(moment) ?? moment;
}
/** The moments of a screen's folder that are no device's moment of another: the ones its roads show. */
export function ownMoments(screen: string): string[] {
  const own = ownMomentOf(screen);
  return momentsOf(screen).filter((moment) => own(moment) === moment);
}

/** A copy of a file's elements with the binder's content. */
export function boundBy(bind: Binder, screen: string, file: LayoutFile, state: State | null = null): LayoutElement[] {
  const elements = structuredClone(file.elements);
  bind(elements, { screen, state, ui: freshRunUi(), file });
  return elements;
}
/** A file's elements as carried, the title of a short header in the middle of its room (src/ui/head-room.ts): what a binder of the Codex that changes no content leaves. */
export function asCarried(elements: LayoutElement[]): LayoutElement[] {
  const copy = structuredClone(elements);
  titleInRoom(copy);
  return copy;
}
/** Those elements with every row of chips that pans at rest with a cut chip at its edge (src/ui/chips-rest.ts, held by tests/ui/chips-rest.test.ts): what the Bestiary's binder leaves of its land row. */
export function rested(elements: LayoutElement[], file: Pick<LayoutFile, 'shape' | 'text_scale'>): LayoutElement[] {
  for (const el of each(elements)) if (el.clip === 'x') restCut(el, file);
  return elements;
}
/** What an element says. */
export const said = (el: LayoutElement): string => (el.text_key !== undefined ? words(el.text_key, el.vars) : el.name_id !== undefined ? nameOf(el.name_id) : el.text ?? '');
/** The elements that show: none under a hidden one. */
export function* showing(elements: LayoutElement[]): Generator<LayoutElement> {
  for (const el of elements) { if (el.hidden === true) continue; yield el; if (el.children) yield* showing(el.children); }
}
/** The text keys of a tree that the data does not hold, and the blanks a shown line leaves open. */
export function wordFaults(elements: LayoutElement[]): string[] {
  const out: string[] = [];
  for (const el of showing(elements)) {
    if (el.text_key === undefined) continue;
    if (!hasWords(el.text_key)) out.push(`${el.name}: no words for ${el.text_key}`);
    else if (/\{\w+\}/.test(words(el.text_key, el.vars))) out.push(`${el.name}: ${words(el.text_key, el.vars)}`);
  }
  return out;
}
export const keysOf = (elements: LayoutElement[]): Set<string> => new Set([...each(elements)].flatMap((el) => (el.text_key === undefined ? [] : [el.text_key])));

/** The family a window is laid in. */
export const familyOf = (window: string): string => layoutWindow(referenceWindow(window, windows[window]!)).family;
/** A screen's moment composed in one of the four judged windows, with the binder's content: as the page composes it. */
export function inWindow(bind: Binder, screen: string, moment: string, window: string, state: State | null = null, scroll?: Record<string, number>): Composed | null {
  const win = referenceWindow(window, windows[window]!);
  const lay = layoutWindow(win);
  let file: LayoutFile;
  try { file = fileOf(screen, moment, lay.family); } catch { return null; }
  const laid: LayoutFile = { ...file, elements: boundBy(bind, screen, file, state) };
  return compose(laid, lay, { overScene: state !== null, words, nameOf, deviceScale: win.deviceScale, ...(scroll === undefined ? {} : { scroll }) });
}

/** The road's own arrow: it never reaches a reducer (src/ui/road.ts). */
export const ROAD_BACK = 'back';
/** The ids of the controls a moment leaves live in any of the four windows with the binder's content, the road's arrow left out. */
export function liveControls(bind: Binder, screen: string, moment: string): string[] {
  const ids = new Set<string>();
  for (const window of WINDOWS) {
    const made = inWindow(bind, screen, moment, window);
    if (made !== null) for (const k of made.controls) if (k.enabled && k.id !== ROAD_BACK) ids.add(k.id);
  }
  return [...ids];
}
/** A control a reducer leaves dead on purpose: how it is told, and why. */
export interface Dead { is: (id: string) => boolean; why: string }
/**
 * The faults of a reducer on a moment: a live control it does not take that no line of DEAD names, and a
 * control a line of DEAD names that it takes (the line is stale).
 */
export function pressFaults(taken: (id: string) => boolean, ids: string[], dead: readonly Dead[]): string[] {
  const out: string[] = [];
  for (const id of ids) {
    const named = dead.some((d) => d.is(id));
    if (taken(id) === named) out.push(`${id}: ${named ? 'named dead and taken' : 'live, not taken, not named dead'}`);
  }
  return out;
}
