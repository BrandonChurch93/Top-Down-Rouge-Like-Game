// The Stable's bodies and Buy Confirm's head portraits (the lead's s2ap of Dec 10, 2026, 9:41 PM MT: "the Stables
// nine bodies and the portraits of buy_confirm"; seen with row O1502). The kit has cut a body whole for each of
// the nine mounts (public/assets/ui/kit/register.json: a row `picture.mount_<stem>` awaited by the Stable; working
// pictures, NOT APPROVED) and a head portrait for the rider and each mount (`portrait.<id>`, awaited by Buy
// Confirm too); the carried files lay in those places a picture of the planning's cache, which the game does not
// hold. The binder's part: a place that lays such a picture names the kit's row of the same thing.
// Every expectation is read from the carried files and from the kit's register; nothing of the game is typed.
import '../fit/limit-files';
import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { bind as bindBuy } from '../../../src/ui/binders/buy_confirm';
import { BODY, PORTRAIT, bodyOf, portraitOf } from '../../../src/ui/binders/g2/portraits';
import { bind as bindStable } from '../../../src/ui/binders/stable';
import type { Binder } from '../../../src/ui/bind';
import { freshRunUi } from '../../../src/ui/flow';
import { COMMITTED } from '../../../src/ui/kit-register';
import type { LayoutElement, LayoutFile } from '../../../src/ui/layouts';

const filesOf = (screen: string): { name: string; file: LayoutFile }[] => {
  const dir = new URL(`../../../src/ui/layouts/${screen}/`, import.meta.url);
  return readdirSync(dir).filter((f) => f.endsWith('.json') && f !== 'MANIFEST.json').sort()
    .map((name) => ({ name, file: JSON.parse(readFileSync(new URL(name, dir), 'utf8')) as LayoutFile }));
};
function* each(elements: readonly LayoutElement[]): Generator<LayoutElement> {
  for (const el of elements) { yield el; yield* each(el.children ?? []); }
}
const boundOf = (bind: Binder, screen: string, file: LayoutFile): LayoutElement[] => {
  const elements = structuredClone(file.elements);
  bind(elements, { screen, state: null, ui: freshRunUi(), file });
  return elements;
};
/** The names of the places of a tree that a reading names a row for, each with its row. */
const asked = (elements: readonly LayoutElement[], rowOf: (el: LayoutElement) => string | null): Map<string, string> =>
  new Map([...each(elements)].flatMap((el) => { const part = rowOf(el); return part === null ? [] : [[el.name, part] as [string, string]]; }));

describe('the Stable\'s bodies', () => {
  const STABLE = 'stable';
  const files = filesOf(STABLE);

  it('finds, on every carried file of the Stable, places that lay a mount\'s body whole, and the kit holds a row for each', () => {
    expect(files.length).toBeGreaterThan(0);
    for (const of of files) {
      const found = asked(of.file.elements, bodyOf);
      expect(found.size, of.name).toBeGreaterThan(0);
      for (const part of found.values()) { expect(part.startsWith(BODY), of.name).toBe(true); expect(COMMITTED.parts[part], `${of.name}: ${part}`).toBeDefined(); }
    }
  });

  it('bound as the page binds it, no place of the Stable is left laying a picture of the planning\'s cache that the kit holds a body for, and some place names a body', () => {
    for (const of of files) {
      const laid = boundOf(bindStable, STABLE, of.file);
      expect([...asked(laid, bodyOf).keys()], of.name).toEqual([]);
      expect([...each(laid)].filter((el) => el.part?.startsWith(BODY) === true && COMMITTED.parts[el.part] !== undefined).length, of.name).toBeGreaterThan(0);
    }
  });

  it('a place that keeps its name through the binding names the body its own picture asked, in its own box', () => {
    for (const of of files) {
      const before = new Map([...each(of.file.elements)].map((el) => [el.name, el]));
      const found = asked(of.file.elements, bodyOf);
      const laid = new Map([...each(boundOf(bindStable, STABLE, of.file))].map((el) => [el.name, el]));
      for (const [name, part] of found) {
        const now = laid.get(name);
        if (now === undefined || now.part?.startsWith(BODY) !== true) continue;
        expect(now.part, `${of.name}: ${name}`).toBe(part);
        expect(now.box, `${of.name}: ${name}`).toEqual(before.get(name)!.box);
        expect(now.picture, `${of.name}: ${name}`).toBeUndefined();
      }
    }
  });
});

describe('Buy Confirm\'s head portraits, over the Loadout', () => {
  const BUY = 'buy_confirm';
  const files = filesOf(BUY);

  it('finds carried files of Buy Confirm that lay the cuts of the Loadout under the prompt, and the kit holds a portrait for each', () => {
    const withCuts = files.filter((of) => asked(of.file.elements, portraitOf).size > 0);
    expect(withCuts.length).toBeGreaterThan(0);
    for (const of of withCuts) for (const part of asked(of.file.elements, portraitOf).values()) {
      expect(part.startsWith(PORTRAIT), of.name).toBe(true);
      expect(COMMITTED.parts[part], `${of.name}: ${part}`).toBeDefined();
    }
  });

  it('bound as the page binds it, every such place keeps its cut for the kit\'s portrait of its own picture, in its own box, and names no part (the lead\'s s2aq; how it is then laid: ./tile-portraits-in-well.test.ts)', () => {
    for (const of of files) {
      const before = new Map([...each(of.file.elements)].map((el) => [el.name, el]));
      const found = asked(of.file.elements, portraitOf);
      const tree = boundOf(bindBuy, BUY, of.file);
      // No picture moved: the same places ask the same portraits, bound.
      expect([...asked(tree, portraitOf)], of.name).toEqual([...found]);
      const laid = new Map([...each(tree)].map((el) => [el.name, el]));
      for (const name of found.keys()) {
        expect(laid.get(name)?.part, `${of.name}: ${name}`).toBeUndefined();
        expect(laid.get(name)?.picture, `${of.name}: ${name}`).toBe(before.get(name)!.picture);
        expect(laid.get(name)?.box, `${of.name}: ${name}`).toEqual(before.get(name)!.box);
      }
    }
  });
});
