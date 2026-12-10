// THE PATH OF A BOLT OF SEVERAL PIECES on the picture's seam (the lead's ruling of Dec 6, 2026, 1:00 PM MT,
// point 5; src/contracts/world.ts lent by name at 1:04 PM MT for this ONE word; the scene builder's
// sentence of 1:00 PM MT and his (A) of 1:05 PM MT): `WorldItem.boltPath`, the middle line of the one drawn
// thing as places on the ground, x then y, from the bow's mouth through each joint once to the bolt's far
// tip. Held here: the word's form (by tsc too), its sentence, and the raw list the rules' side gives the
// scene (piecePathOf of src/sim/contract/pieces.ts: the pieces' own ends, each joint once). The scene's
// fill and the painters' reading are held by their own tests. No number of the game is typed.
// THE NAME (1:13 PM MT, a fault of mine found by tsc before any hand-in): the word was first typed `path`,
// the scene builder's name. That name is already read off the type as another list: the fox's dust trail
// (src/world/marks/trail.ts: `path`, the places { x, y } the Runner will stand on), and two of the trail's
// tests stopped compiling. So the bolt's word has a name of its own. The trail's `path` is typed as the
// trail reads it by the row behind this one (tests/sim/contract/world-trail-path.test.ts).
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { hypot } from '../../../src/core/math';
import { settingNumber } from '../../../src/data/index';
import type { WorldItem } from '../../../src/contracts/world';
import * as contract from '../../../src/sim/contract/index';
import { addHazard, makeFixture, wholeOf } from '../../../src/sim/contract/index';
import type { Fixture, Hazard } from '../../../src/sim/contract/index';
import { readLimit } from '../integration/limits';

readLimit();

const ROOT = path.resolve(__dirname, '../../..');
const BODY = settingNumber('rider_body_radius_L');
const A_WHILE_S = settingNumber('victory_settle_s');
/** The pieces of this file's bolt, a count of this file; and the numbers of one place, x then y. */
const PIECES = ['first', 'middle', 'last'] as const;
const PLACE = ['x', 'y'] as const;

type PathOf = (pieces: readonly Hazard[]) => number[] | null;
/** The reader this file is about, taken by name so that the file runs where it is not yet. */
const piecePathOf = (contract as unknown as { piecePathOf: PathOf }).piecePathOf;

/** The word's name, and the name it must not take: the trail's. */
const WORD = 'boltPath';
const TAKEN = 'path';

/** A bolt's item as the scene lists it, with no path: a thing of one piece. */
const bolt: WorldItem = {
  kind: 'shot', id: 1, x: BODY, y: 0, x2: 0, y2: 0, size: BODY, size2: 0, angle: 0, arc: 0, facing: 1,
  look: '', form: '', t: 1, value: 0, flags: 0,
};

/** The sentence over a word of a file, as one run of words: the comment's stars and line ends taken out. */
function sentenceOver(file: string, word: string): string {
  const text = fs.readFileSync(path.join(ROOT, file), 'utf8');
  const at = text.indexOf(word);
  expect(at, `${word} in ${file}`).toBeGreaterThan(-1);
  const from = text.lastIndexOf('/**', at);
  return text.slice(from, at).replace(/^\s*\/?\*+\/?/gm, ' ').replace(/`/g, '').replace(/\s+/g, ' ').trim();
}

/** The length along a path: the sum of its pieces' lengths. */
function lengthOf(list: readonly number[]): number {
  let sum = 0;
  for (let i = PLACE.length; i + PLACE.length <= list.length; i += PLACE.length) sum += hypot(list[i]! - list[i - PLACE.length]!, list[i + 1]! - list[i - 1]!);
  return sum;
}

/** The pieces of a bent bolt in their tell: capsules a body long, each turned a quarter turn from the one before, joint on joint. */
function bent(f: Fixture): Hazard[] {
  const at = f.state.rider.pos;
  const turns: ReadonlyArray<readonly [number, number]> = [[BODY, 0], [0, BODY], [BODY, 0]];
  let x = at.x;
  let y = at.y;
  const made = PIECES.map((_, i) => {
    const [dx, dy] = turns[i]!;
    const h = addHazard(f.state, {
      ownerId: -1, owner: 'boss', attack: 'bolt', class: 'Hit', phase: 'tell',
      shape: { kind: 'capsule', x0: x, y0: y, x1: x + dx, y1: y + dy, r: BODY / PIECES.length }, liveAt: f.state.clock.tick + f.ctx.ticks(A_WHILE_S), endAt: f.state.clock.tick + f.ctx.ticks(A_WHILE_S) + f.ctx.ticks(A_WHILE_S),
      once: true, own: {},
    });
    x += dx;
    y += dy;
    return h;
  });
  for (const h of made) if (h !== made[0]) h.pieceOf = made[0]!.id;
  return made;
}

describe('WorldItem.boltPath: the middle line of a bolt of several pieces', () => {
  it('it is optional: an item of one piece has none and is drawn as it was', () => {
    expect(WORD in bolt).toBe(false);
    expect(bolt.boltPath).toBeUndefined();
  });

  it('it is a list of places, x then y: n pieces say n + 1 places, and the way flown is a length along it', () => {
    const list = [0, 0, BODY, 0, BODY, BODY, BODY + BODY, BODY];
    const item: WorldItem = { ...bolt, from: { x: list[0]!, y: list[1]! }, boltPath: list, flown: BODY + BODY };
    expect(item.boltPath!.length).toBe((PIECES.length + 1) * PLACE.length);
    expect(item.boltPath!.length % PLACE.length).toBe(0);
    expect([item.boltPath![0], item.boltPath![1]]).toEqual([item.from!.x, item.from!.y]);
    expect(lengthOf(item.boltPath!)).toBeCloseTo(BODY * PIECES.length);
    expect(item.flown!).toBeLessThanOrEqual(lengthOf(item.boltPath!));
  });

  it('a reader neither keeps nor changes it, and it may be absent (held by tsc)', () => {
    const optional: undefined extends WorldItem['boltPath'] ? true : false = true;
    const numbers: NonNullable<WorldItem['boltPath']> extends readonly number[] ? true : false = true;
    expect([optional, numbers]).toEqual([true, true]);
    const item: WorldItem = { ...bolt, boltPath: [0, 0, BODY, 0] };
    // @ts-expect-error the list is the scene's: a reader reads it and never writes it
    item.boltPath![0] = BODY;
    expect(item.boltPath![0]).toBe(BODY);
  });

  it('the sentence says what the list is, in the scene builder\'s words, and where it comes from', () => {
    const said = sentenceOver('src/contracts/world.ts', `  readonly ${WORD}?: readonly number[] | undefined;`);
    for (const bound of [
      'the middle line of the one drawn thing as places on the ground in L',
      'x then y, in the order the bolt flies it',
      'the bow\'s mouth (the item\'s from), then each joint once, then the bolt\'s far tip',
      'n pieces: n + 1 places, 2n + 2 numbers, never fewer than four',
      'The same whole list on every picture of the thing\'s tell and of its flight, even after its first pieces are over',
      'a list the reader neither keeps nor changes',
      'the way flown ALONG the path from its first place to the head of the picture stays flown',
      'Absent: a thing of one piece, as today',
      'Hazard.pieceOf',
      'piecePathOf',
      'moves its two outer places out by the half breadth',
    ]) expect(said, bound).toContain(bound);
  });

  it('the name is the bolt\'s own: `path` is the fox\'s trail\'s word, a list of places and no list of numbers, and no painter or scene reads the bolt\'s word off the type', () => {
    const seam = fs.readFileSync(path.join(ROOT, 'src/contracts/world.ts'), 'utf8');
    const typed = (name: string): number => seam.split('\n').filter((line) => line.trimStart().startsWith(`readonly ${name}?:`)).length;
    expect(typed(WORD), `lines that type ${WORD}`).toBe([WORD].length);
    const lines = (name: string): string[] => seam.split('\n').filter((line) => line.trimStart().startsWith(`readonly ${name}?:`));
    expect(lines(TAKEN).map((line) => line.includes('readonly number[]')), `the lines that type ${TAKEN}, each: a list of numbers?`).toEqual([false]);
    const offType = `{ ${WORD}?: unknown }`;
    const readers: string[] = [];
    const walk = (dir: string): void => {
      for (const e of fs.readdirSync(path.join(ROOT, dir), { withFileTypes: true })) {
        const at = `${dir}/${e.name}`;
        if (e.isDirectory()) walk(at);
        else if (e.name.endsWith('.ts') && fs.readFileSync(path.join(ROOT, at), 'utf8').includes(offType)) readers.push(at);
      }
    };
    for (const dir of ['src/world', 'src/scenes', 'src/app']) walk(dir);
    expect(readers).toEqual([]);
  });

  it('the raw list of the rules\' side: piecePathOf says the first end of the first piece, then the last end of each piece, each joint once', () => {
    const f = makeFixture({});
    const made = bent(f);
    const list = piecePathOf(made)!;
    expect(list.length).toBe((made.length + 1) * PLACE.length);
    const ends = made.map((h) => h.shape as Extract<Hazard['shape'], { kind: 'capsule' }>);
    expect(list.slice(0, PLACE.length)).toEqual([ends[0]!.x0, ends[0]!.y0]);
    ends.forEach((e, i) => expect(list.slice((i + 1) * PLACE.length, (i + 2) * PLACE.length), PIECES[i]).toEqual([e.x1, e.y1]));
    expect(lengthOf(list)).toBeCloseTo(BODY * PIECES.length);
    // What a piece prints in its tell is its mark's shape where it carries one (H7): the list reads that.
    const first = made[0]!;
    first.mark = { kind: 'lane', shape: { ...wholeOf(first.shape) }, from: f.state.clock.tick };
    first.shape = { kind: 'circle', x: ends[0]!.x0, y: ends[0]!.y0, r: BODY };
    expect(piecePathOf(made)).toEqual(list);
  });

  it('piecePathOf says null of a thing of one piece and of pieces that have no two ends', () => {
    const f = makeFixture({});
    const made = bent(f);
    expect(piecePathOf(made.slice(0, 1))).toBeNull();
    expect(piecePathOf([])).toBeNull();
    made[1]!.shape = { kind: 'circle', x: f.state.rider.pos.x, y: f.state.rider.pos.y, r: BODY };
    expect(piecePathOf(made)).toBeNull();
  });
});
