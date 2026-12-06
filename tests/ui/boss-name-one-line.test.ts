// ONE PLATE, ONE LINE, BY THE SCREEN (the lead's ruling of Dec 6, 2026, 12:29 PM MT on the sixth reader's N1: "the
// boss name on two lines by the screen: A FAULT. One plate, one line: in the ride (the hud stills) the name stands
// where the boss_bar screen has it"; the reader's figures on f957cb44: boss_bar capitals y126 to 149 on the
// computer and y210 to 241 on the iPad, the hud's "Castellan Vane" y131 to 154 and y215 to 246 on the same plate rows).
// WHAT IS READ: every carried layout file that lays the boss's name plate (src/ui/tail-plates.json `rim`, the
// plate so named), composed in its own window at its own Text size: the name's baseline from its plate's top. No
// size, part or word is typed here.
import { readdirSync, readFileSync } from 'node:fs';
import { beforeAll, describe, expect, it } from 'vitest';
import type { LayoutFile } from '../../src/ui/layouts';
import { capsOf } from '../../src/ui/strip-words';
import tailPlates from '../../src/ui/tail-plates.json';
import { composed, ready } from './warning-walk';

/** The limit of each test here, its own (the lead's rule 1 of Dec 4, 2026, 1:22 AM MT): carried files are read and composed. */
const NAME_MS = 240_000;
const HALF = 2;
const LAYOUTS = new URL('../../src/ui/layouts/', import.meta.url);
const NAME_PLATES = (tailPlates as unknown as { rim: string[] }).rim;

/** By a plate as laid (its part, its height, its word's size and weight in one window): the lines its words stand on from its top, each with the screens that draw it. */
const lines = new Map<string, Map<number, Set<string>>>();

beforeAll(async () => {
  await ready();
  for (const screen of readdirSync(LAYOUTS, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name).sort()) {
    const dir = new URL(`${screen}/`, LAYOUTS);
    for (const name of readdirSync(dir).filter((n) => n.endsWith('.json')).sort()) {
      const text = readFileSync(new URL(name, dir), 'utf8');
      if (!NAME_PLATES.some((part) => text.includes(`"${part}"`))) continue;
      const file = JSON.parse(text) as LayoutFile;
      const items = composed(file);
      items.forEach((word, n) => {
        if (word.kind !== 'text' || word.alpha <= 0 || word.lines !== 1 || word.caps !== true) return;
        const mid = { x: word.rect.x + word.rect.width / HALF, y: word.rect.y + word.rect.height / HALF };
        const plate = items.slice(0, n).reverse().find((it) => it.kind !== 'text' && it.piece !== undefined && mid.x >= it.rect.x && mid.x <= it.rect.x + it.rect.width && mid.y >= it.rect.y && mid.y <= it.rect.y + it.rect.height);
        if (plate === undefined || plate.kind === 'text' || !NAME_PLATES.includes(plate.piece!.part)) return;
        const size = word.sizePx * (word.fit ?? 1);
        const base = Math.round(mid.y + capsOf(size, word.weight)! / HALF) - (word.lift ?? 0);
        const key = `${file.shape} ${plate.piece!.part} ${plate.rect.height} high, word ${size} px ${word.weight}`;
        const of = lines.get(key) ?? new Map<number, Set<string>>();
        of.set(base - plate.rect.y, (of.get(base - plate.rect.y) ?? new Set()).add(file.screen_id));
        lines.set(key, of);
      });
    }
  }
}, NAME_MS);

describe('the boss\'s name stands on one line of its plate on every screen that draws it', () => {
  it('more than one screen draws the plate, and a plate of one height with a word of one size has one line', () => {
    expect(new Set([...lines.values()].flatMap((of) => [...of.values()].flatMap((screens) => [...screens]))).size).toBeGreaterThan(1);
    expect([...lines].filter(([, of]) => of.size > 1).map(([key, of]) => `${key}: ${[...of].map(([line, screens]) => `${line} on ${[...screens].join(', ')}`).join('; ')}`)).toEqual([]);
  }, NAME_MS);
});
