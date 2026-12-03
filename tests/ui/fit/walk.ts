// The composed screens, found by being there: every folder of src/ui/layouts/ is a screen and every file in it
// a layout of one moment, one window family and one Text size. A new screen joins the fit test and the touch
// test by its folder alone; nothing is listed here.
import { readdirSync, readFileSync } from 'node:fs';
import type { LayoutElement, LayoutFile } from '../../../src/ui/layouts';

const ROOT = new URL('../../../src/ui/layouts/', import.meta.url);

export interface Held { screen: string; name: string; file: LayoutFile }

/** The screens that have a folder, in the order of their names. */
export const screenFolders = (): string[] => readdirSync(ROOT, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name).sort();

/** Every layout of one screen's folder. */
export function layoutsOf(screen: string): Held[] {
  const dir = new URL(`${screen}/`, ROOT);
  return readdirSync(dir).filter((f) => f.endsWith('.json')).sort().map((name) => ({ screen, name, file: JSON.parse(readFileSync(new URL(name, dir), 'utf8')) as LayoutFile }));
}

/** Every element of a layout, children after their parent, each with the names that lead to it. */
export function everyElement(file: LayoutFile): { el: LayoutElement; who: string; outer: LayoutElement[] }[] {
  const out: { el: LayoutElement; who: string; outer: LayoutElement[] }[] = [];
  const walk = (el: LayoutElement, trail: string[], outer: LayoutElement[]): void => {
    const path = [...trail, el.name];
    out.push({ el, who: path.join(' > '), outer });
    for (const child of el.children ?? []) walk(child, path, [...outer, el]);
  };
  for (const el of file.elements) walk(el, [], []);
  return out;
}

/** A count with the word it counts, for the printed lines. */
export const tally = (counts: Record<string, number>): string => Object.entries(counts).map(([k, n]) => `${k} ${n}`).join(', ');
