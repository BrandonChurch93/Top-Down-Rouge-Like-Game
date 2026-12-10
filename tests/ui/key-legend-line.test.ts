// A KEY CAP AND THE LABEL BESIDE IT SHARE ONE BASELINE (the lead's ruling of Dec 6, 2026, 12:29 PM MT on the sixth
// reader's N2, "Esc" and "Enter" in their key caps on the computer, 3 px under the baseline of RESUME and CONFIRM
// beside them: "BOTH. The word stands in the middle of its cap AND on the baseline of the label beside it: the cap
// is lifted with its word (3 pixels on the computer by the reader figures); the word is not moved inside the cap").
// WHICH CAPS: the kit's key caps (src/ui/tail-plates.json `caps`, the beginnings of their parts' names) whose word
// is set by its capitals, with A LEGEND beside them: a bare word of one line and of the cap's own size and weight,
// laid on the cap's own rows, next to it across with no more than the cap's height between them. PICK (the same
// ruling names the legends of a key row; a cap beside a tab's word or on a button's plate has a word of another
// size or a plate of its own beside it and is left where it stands).
// THE LEGEND'S LINE (the lead's ruling (A) of Dec 7, 2026, 1:05 PM MT: "a word that the pass capitals on plates does not mark is marked and laid by its capitals"): a legend that
// stands on a thing is laid by its capitals in its own box and its line is read so; a bare one keeps its line's box.
// WHAT IS READ: every carried layout file that lays a key cap, composed in its own window at its own Text size.
// No size, part or word is typed here.
import { readdirSync, readFileSync } from 'node:fs';
import { beforeAll, describe, expect, it } from 'vitest';
import type { LayoutFile } from '../../src/ui/layouts';
import { capsOf, lineBase } from '../../src/ui/strip-words';
import tailPlates from '../../src/ui/tail-plates.json';
import { composed, ready, WHOLE_PX } from './warning-walk';

/** The limit of each test here, its own (the lead's rule 1 of Dec 4, 2026, 1:22 AM MT): carried files are read and composed. */
const LEGEND_MS = 240_000;
const HALF = 2;
const LAYOUTS = new URL('../../src/ui/layouts/', import.meta.url);
const CAPS = (tailPlates as unknown as { caps: string[] }).caps;

interface Pair { file: string; cap: string; legend: string; capBase: number; legendBase: number; inCap: number; laidInCap: number }
const pairs: Pair[] = [];

beforeAll(async () => {
  await ready();
  for (const screen of readdirSync(LAYOUTS, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name).sort()) {
    const dir = new URL(`${screen}/`, LAYOUTS);
    for (const name of readdirSync(dir).filter((n) => n.endsWith('.json')).sort()) {
      const text = readFileSync(new URL(name, dir), 'utf8');
      if (!CAPS.some((begin) => text.includes(`"part": "${begin}`))) continue;
      const items = composed(JSON.parse(text) as LayoutFile);
      items.forEach((word, n) => {
        if (word.kind !== 'text' || word.alpha <= 0 || word.lines !== 1 || word.caps !== true) return;
        const mid = { x: word.rect.x + word.rect.width / HALF, y: word.rect.y + word.rect.height / HALF };
        const cap = items.slice(0, n).reverse().find((it) => it.kind !== 'text' && it.piece !== undefined && mid.x >= it.rect.x && mid.x <= it.rect.x + it.rect.width && mid.y >= it.rect.y && mid.y <= it.rect.y + it.rect.height);
        if (cap === undefined || cap.kind === 'text' || !CAPS.some((begin) => cap.piece!.part.startsWith(begin))) return;
        // The legend: the nearest bare word of the cap's size and weight on the cap's rows, no further off than the cap is high.
        const gapTo = (r: { x: number; width: number }): number => Math.max(r.x - (cap.rect.x + cap.rect.width), cap.rect.x - (r.x + r.width));
        const legends = items.filter((it) => it.kind === 'text' && it !== word && it.alpha > 0 && it.lines === 1 && it.sizePx === word.sizePx && it.weight === word.weight
          && Math.abs(it.rect.height - cap.rect.height) <= WHOLE_PX && gapTo(it.rect) >= -WHOLE_PX && gapTo(it.rect) <= cap.rect.height
          && Math.abs(it.rect.y + it.rect.height / HALF - (word.rect.y + word.rect.height / HALF)) <= cap.rect.height / HALF).sort((a, b) => gapTo(a.rect) - gapTo(b.rect));
        const legend = legends[0];
        if (legend === undefined || legend.kind !== 'text') return;
        const size = word.sizePx * (word.fit ?? 1);
        pairs.push({
          file: `${screen}/${name}`, cap: word.text, legend: legend.text,
          capBase: Math.round(mid.y + capsOf(size, word.weight)! / HALF) - (word.lift ?? 0), legendBase: legend.caps === true ? Math.round(legend.rect.y + legend.rect.height / HALF + capsOf(legend.sizePx * (legend.fit ?? 1), legend.weight)! / HALF) - (legend.lift ?? 0) : lineBase(legend, legend.fit ?? 1) ?? NaN,
          inCap: word.rect.y - cap.rect.y, laidInCap: word.rect.height - cap.rect.height,
        });
      });
    }
  }
}, LEGEND_MS);

describe('a key cap and the legend beside it share one baseline', () => {
  it('carried files lay such pairs, and the cap\'s word stands on the line of its legend', () => {
    console.log(`key-legend-line: ${pairs.length} pairs in ${new Set(pairs.map((p) => p.file)).size} files; the cap's word under its legend's line by ${Math.min(...pairs.map((p) => p.capBase - p.legendBase))} to ${Math.max(...pairs.map((p) => p.capBase - p.legendBase))} px`);
    expect(pairs.length).toBeGreaterThan(0);
    const off = pairs.filter((p) => !(Math.abs(p.capBase - p.legendBase) <= WHOLE_PX / HALF));
    expect([...new Set(off.map((p) => `${p.file.split('/')[0]}: ${p.cap} ${p.capBase - p.legendBase} px under ${p.legend}`))].slice(0, HALF * HALF * HALF)).toEqual([]);
    expect(off.length).toBe(0);
  }, LEGEND_MS);

  it('the word is not moved inside its cap: its box keeps the cap\'s own rows', () => {
    expect(pairs.filter((p) => Math.abs(p.inCap) > WHOLE_PX / HALF || Math.abs(p.laidInCap) > WHOLE_PX / HALF).map((p) => `${p.file}: ${p.cap} ${p.inCap} px from its cap's top`).slice(0, HALF * HALF)).toEqual([]);
  }, LEGEND_MS);
});
