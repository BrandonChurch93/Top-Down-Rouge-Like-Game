// THE CARDS WITH THEIR SEALS STAY CLEAR OF THE SLOTS (the lead's order of Dec 6, 2026, 10:06 AM MT, on the
// second screens builder's found fault: "the sideways phone at Text 125, the Treasure peak of three cards: a
// card's seal lies 14 of 16.5 units over relic slots 5 and 6 of the top strip. The cards with their seals stay
// clear of the slots").
// WHAT IS READ: every carried layout file, composed in its own window, as the game composes it. A card's frame
// and a wax seal are pieces of the kit; so is a slot of the top strip. No frame of a card and no seal may meet a
// slot that is drawn.
// THE CURE'S WAY IS THE CARRY'S OWN: on that same window the files of Text 100 and Text 150 lay no slot at the
// chest's peak of three (the cards take the room); where a card or its seal would lie on a slot, the composer
// lays no slot of the strip either (src/ui/strip-words.ts `slotsClear`). A file whose cards are clear keeps its slots.
// No word and no number of the game is typed.
import { readdirSync, readFileSync } from 'node:fs';
import { beforeAll, describe, expect, it } from 'vitest';
import type { LayoutElement, LayoutFile } from '../../src/ui/layouts';
import { CARD_PARTS, SLOT_PART, slotsClear } from '../../src/ui/strip-words';
import { composed, meetsBy, ready, within } from './warning-walk';

/** The limit of each test here, its own (the lead's rule 1 of Dec 4, 2026, 1:22 AM MT): every carried file is read and composed. */
const SLOTS_MS = 240_000;
/** How many faults a red test shows of all it found. */
const SHOWN = 8;
/** The one carried file whose cards lie on its slots: the fault as it was found. Every other file keeps every slot it lays. */
const CURED: readonly string[] = ['chest/chest_peak_three_sideways_phone_t125.json'];
const LAYOUTS = new URL('../../src/ui/layouts/', import.meta.url);

interface Read { file: string; drawn: number; cards: number; over: string[]; same: boolean }
const reads: Read[] = [];
/** The carried files that lay a slot of the strip, by name: what they lay is counted before the composer is asked. */
const carriedSlots = new Map<string, number>();

beforeAll(async () => {
  await ready();
  for (const screen of readdirSync(LAYOUTS, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name).sort()) {
    const dir = new URL(`${screen}/`, LAYOUTS);
    for (const name of readdirSync(dir).filter((n) => n.endsWith('.json')).sort()) {
      const file = JSON.parse(readFileSync(new URL(name, dir), 'utf8')) as LayoutFile;
      if (!Array.isArray(file.elements)) continue;
      const count = (els: LayoutElement[]): number => els.reduce((n, el) => n + (el.part === SLOT_PART && el.hidden !== true ? 1 : 0) + count(el.children ?? []), 0);
      const laid = count(file.elements);
      if (laid === 0) continue;
      carriedSlots.set(`${screen}/${name}`, laid);
      const items = composed(file);
      const part = (item: (typeof items)[number]): string | null => (item.kind === 'text' ? null : item.piece?.part ?? null);
      const cards = items.filter((item) => { const p = part(item); return p !== null && CARD_PARTS.some((card) => p === card || p.startsWith(`${card}.`)); });
      // A slot that stands whole inside a card's frame is the card's own (a fusion's two weapons); every other is the strip's.
      // A slot a later piece of the kit holds whole (the Settings' panel over a paused run) is not seen, and is not counted.
      const slots = items.filter((item, at) => part(item) === SLOT_PART && !cards.some((card) => within(item.rect, card.rect))
        && !items.some((over, k) => k > at && part(over) !== null && part(over) !== SLOT_PART && !cards.includes(over) && within(item.rect, over.rect) && !within(over.rect, item.rect)));
      const over: string[] = [];
      for (const card of cards) for (const slot of slots) if (meetsBy(card.rect, slot.rect)) over.push(`${part(card)} at ${Math.round(card.rect.x)},${Math.round(card.rect.y)} on a slot at ${Math.round(slot.rect.x)},${Math.round(slot.rect.y)}`);
      reads.push({ file: `${screen}/${name}`, drawn: items.filter((item) => part(item) === SLOT_PART).length, cards: cards.length, over, same: slotsClear(file) === file });
    }
  }
}, SLOTS_MS);

describe('the cards with their seals stay clear of the slots of the top strip', () => {
  it('reads files that lay slots, and among them files that lay a card or a seal', () => {
    expect(carriedSlots.size).toBeGreaterThan(0);
    expect(reads.filter((r) => r.cards > 0).length).toBeGreaterThan(0);
  }, SLOTS_MS);

  it('no frame of a card and no wax seal lies on a slot that is drawn, in any window at any Text size', () => {
    const faults = reads.filter((r) => r.over.length > 0);
    console.log(`CARDS AND SLOTS: ${reads.length} files lay slots; ${reads.filter((r) => r.cards > 0).length} of them lay a card or a seal; ${faults.length} with one on a slot`);
    expect(faults.slice(0, SHOWN).map((r) => `${r.file}: ${r.over.slice(0, SHOWN).join('; ')}`), `${faults.length} files`).toEqual([]);
  }, SLOTS_MS);

  it('a file whose cards and seals are clear of its slots is given back itself; the one file of the fault draws no slot', () => {
    const lost = reads.filter((r) => !r.same && !CURED.includes(r.file)).map((r) => r.file);
    expect(lost.slice(0, SHOWN), `${lost.length} files`).toEqual([]);
    expect(reads.filter((r) => CURED.includes(r.file)).map((r) => r.drawn)).toEqual(CURED.map(() => 0));
  }, SLOTS_MS);
});
