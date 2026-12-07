// THE LINES OF A PLATE WITH A KEY CAP STAND IN THE ROOM THE CAP LEAVES (the lead's ruling (A) of Dec 6, 2026,
// 10:35 AM MT: "THE TOOL ROW ON THE COMPUTER: the room is the lit face from the inner rim to the key cap, NEVER
// the plate's outer box [...] within 1.0, lit and dimmed alike"; his order of Dec 7, 2026, 3:33 AM MT: "C1, C2
// and C4 of table 27: owed in the same round, each measured against the readers figures"; reader 6's table 27,
// C4, as table 28 holds it: "Skip 3.0 / 3.5 left, computer").
//
// MEASURED on the built page of 97129fd9b5's src, the computer, the first hand of the showcase seed: the ink of
// Skip's two lines has its middle at x 1470.5; the room from the iron plate's inner rim to its cap has its
// middle 2.9 px right of that (the word of Reroll, Hold and Banish stands in that room: src/ui/strip-words.ts
// `capRooms`, which moves a word ALONE on its plate; Skip's plate holds two lines, so both stood as the file
// lays them, in the middle between the plate's outer box and the cap).
//
// Held here on every carried file of every screen, each composed in its family's own window: where two words
// or more of one line each, set in the middle across, stand one under the other on one middle on a plate of the
// kit (or a piece painted as a plate's dead form), no other word on the plate, with a key cap on the plate
// beside them at their rows, the middle of their boxes is the middle of the room from the inner rim of the
// plate's lit flat face to the cap, within a whole pixel. No length is typed: the rim is the kit's own
// (src/ui/strip-words.ts `faceEnds` of the piece as the register lays it), the caps are the table's
// (src/ui/tail-plates.json `caps`).
import { readdirSync, readFileSync } from 'node:fs';
import { beforeAll, describe, expect, it } from 'vitest';
import { PAINTED_DEAD } from '../../src/ui/compose';
import { COMMITTED, lay, rowOf } from '../../src/ui/kit-register';
import type { LayoutFile } from '../../src/ui/layouts';
import { faceEnds } from '../../src/ui/strip-words';
import tailPlates from '../../src/ui/tail-plates.json';
import { composed, ready } from './warning-walk';

/** This test's own time limit, in milliseconds: it composes every carried file (the lead's rule of the named limit). */
const CAP_LINES_MS = 240_000;
const SHOWN = 8;
const HALF = 2;
const WHOLE_PX = 1;
/** Two middles are one where they differ by less than this (sums of halves of a point). */
const HAIR = 1e-6;
const HAND = 'level_up';
const COMPUTER = 'computer';
const CAPS = (tailPlates as unknown as { caps: string[] }).caps;
const LAYOUTS = new URL('../../src/ui/layouts/', import.meta.url);
type Thing = ReturnType<typeof composed>[number];
type Word = Thing & { kind: 'text'; caps?: true };
const midX = (it: Thing): number => it.rect.x + it.rect.width / HALF;
const midY = (it: Thing): number => it.rect.y + it.rect.height / HALF;
const isPiece = (it: Thing): boolean => it.kind !== 'text' && (it.piece !== undefined || it.fill !== null);
const holds = (outer: Thing, x: number, y: number): boolean => x >= outer.rect.x && x <= outer.rect.x + outer.rect.width && y >= outer.rect.y && y <= outer.rect.y + outer.rect.height;
const isPlate = (it: Thing): boolean => it.kind !== 'text' && it.piece !== undefined && (rowOf(COMMITTED, it.piece)?.row.kind === 'plate' || PAINTED_DEAD.includes(it.piece.part));
const isCap = (it: Thing): boolean => it.kind !== 'text' && it.piece !== undefined && it.alpha > 0 && CAPS.some((cap) => it.piece!.part.startsWith(cap));

/** What a word stands on: the last thing drawn before it, no word, that holds its middle. */
function under(items: Thing[], at: number): number {
  for (let i = at - 1; i >= 0; i -= 1) if (isPiece(items[i]!) && holds(items[i]!, midX(items[at]!), midY(items[at]!))) return i;
  return -1;
}

interface Lines { plate: Thing; words: Word[]; room: { left: number; right: number } }

/** The plates of a composed file that hold a column of lines beside a key cap, each with the room the cap leaves. */
function capLines(items: Thing[]): Lines[] {
  const on = items.map((it, i) => (it.kind === 'text' && it.alpha > 0 ? under(items, i) : -1));
  const out: Lines[] = [];
  for (const at of new Set(on.filter((i) => i >= 0))) {
    const plate = items[at]!;
    if (!isPlate(plate)) continue;
    const words = items.filter((_, i) => on[i] === at) as Word[];
    if (words.length < HALF || words.some((w) => w.caps === true || w.align !== 'center' || w.lines !== 1)) continue;
    const mx = midX(words[0]!);
    if (words.some((w) => Math.abs(midX(w) - mx) > HAIR)) continue;
    const [top, foot] = [Math.min(...words.map((w) => w.rect.y)), Math.max(...words.map((w) => w.rect.y + w.rect.height))];
    const caps = items.filter((it, i) => i > at && isCap(it) && it.rect.y < foot && it.rect.y + it.rect.height > top && (mx < it.rect.x || mx > it.rect.x + it.rect.width)
      && it.rect.x >= plate.rect.x - HAIR && it.rect.x + it.rect.width <= plate.rect.x + plate.rect.width + HAIR && it.rect.y >= plate.rect.y - HAIR && it.rect.y + it.rect.height <= plate.rect.y + plate.rect.height + HAIR);
    const ends = caps.length === 0 || plate.kind === 'text' || plate.piece === undefined ? null : faceEnds(lay(COMMITTED, plate.piece, plate.rect), plate.rect);
    if (ends === null) continue;
    const room = { ...ends };
    for (const cap of caps) {
      const drawn = cap.kind !== 'text' && cap.piece !== undefined ? lay(COMMITTED, cap.piece, cap.rect) : null;
      const [left, right] = drawn !== null && drawn.kind === 'whole' ? [drawn.x, drawn.x + drawn.width] : [cap.rect.x, cap.rect.x + cap.rect.width];
      if ((left + right) / HALF > mx) room.right = Math.min(room.right, left);
      else room.left = Math.max(room.left, right);
    }
    out.push({ plate, words, room });
  }
  return out;
}

let plates = 0;
const where = new Set<string>();
const off: string[] = [];

beforeAll(async () => {
  await ready();
  for (const screen of readdirSync(LAYOUTS, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name).sort()) {
    const dir = new URL(`${screen}/`, LAYOUTS);
    for (const name of readdirSync(dir).filter((n) => n.endsWith('.json')).sort()) {
      const file = JSON.parse(readFileSync(new URL(name, dir), 'utf8')) as LayoutFile;
      if (!Array.isArray(file.elements) || typeof file.shape !== 'string') continue;
      let items: Thing[];
      try { items = composed(file); } catch { continue; }
      for (const lines of capLines(items)) {
        plates += 1;
        where.add(`${file.shape} ${screen}`);
        const by = midX(lines.words[0]!) - (lines.room.left + lines.room.right) / HALF;
        if (Math.abs(by) > WHOLE_PX) off.push(`${screen}/${name}: ${lines.words.map((w) => `"${w.text}"`).join(', ')}: the lines stand ${Math.abs(by).toFixed(1)} px ${by < 0 ? 'left' : 'right'} of the middle between the face's inner rim and the cap`);
      }
    }
  }
}, CAP_LINES_MS);

describe('the lines of a plate with a key cap stand in the room the cap leaves', () => {
  it("is read on the hand's files of the computer", () => {
    console.log(`cap-lines: plates that hold a column of lines beside a key cap: ${plates} (${[...where].sort().join(', ')}); off the room's middle: ${off.length}`);
    expect(where.has(`${COMPUTER} ${HAND}`)).toBe(true);
  }, CAP_LINES_MS);

  it("the lines' middle is the middle of the room from the lit face's inner rim to the cap, within a whole pixel, lit and dimmed alike", () => {
    expect({ count: off.length, first: off.slice(0, SHOWN) }).toEqual({ count: 0, first: [] });
  }, CAP_LINES_MS);
});
