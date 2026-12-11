// THE MAKE OF A STATUS ROW OVER A FOE (src/world/marks/status-item.ts, `statusItem` and its `pictured`): from
// the pictures or by code, the WHOLE row one way. status-item.test.ts asks the row with every picture held and
// with none; this file asks what stands between the two.
//
// FOUND BY THE MUTATION SWEEP OF MARKS 213 (out/work/marks/a20/results/status-item.ts.jsonl and its heavy
// pass): changed copies of the line `if (!f || !(f.w > 0) || !(f.h > 0)) return false;` that passed every
// test of the marks' list that reaches it: the test turned to "never", its `false` to `true`, an `||` to `&&`,
// and the two `> 0`. A row some of whose words have a picture, and a picture of no breadth or of no height,
// were asked by no test.
//
// THE LAW ASKED is the file's own word: "Whether the register holds the picture of every word: a row is of
// ONE make, its rooms those of that make"; "FROM THE PICTURES (the frames `status-mark/<look>`) where the
// register holds the frame of every word of the row and the sink lays pictures; else BY CODE, the working
// marks: a stand-in ... A status is never left unsaid for a pack that did not come."
//
// MEASURED (out/work/marks/a20, the scratch of MARKS 213; Dec 10, 2026): of the 74 changed copies of
// status-item.ts 62 failed a fast test of the list and 12 passed them all (the 10 of them that were asked of
// the slow marks.test.ts passed that too); of those 12 this file fails 8. Alone it fails 40 of the 74: the
// sizes of a mark (statusItemSizeL) are status-item.test.ts's, not this file's. THE FOUR THAT LIVE, and why
// no clause chases them: `sink.pixelL > 0` with `>=` (l.105): a pixel of no size gives no size either way;
// `plain > 0` with `>=` (l.107): the plain size is no smaller than the chip's, which is above nothing
// wherever a point is handed (the line before it); `plain < mark` with `<=` (l.107): equal, the two answers
// are one number; `if (words.length === 0) return` never taken (l.133): the row's own function lays
// nothing of no word.
//
// Green at its first run on the painter as it stands (no painter is changed): a held law, not a cure; the
// clause of the thin pictures (one wide, one tall), added after the kill check, green at its first run. The
// item's place and radius, the point and Chill's stacks are the test's own and no number of the game; the
// pictures are the cut's own list (assets-src/marks/status/pack.json), with a frame taken out or made flat.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { WorldItem, WorldSink } from '../../../src/contracts/world';
import { STATUS_MARK_LOOKS, layStatusRow, statusFrame, statusRowFootOver } from '../../../src/world/marks/status';
import { STATUS_ITEM_LOOKS, statusItem, statusItemSizeL, statusItemWords } from '../../../src/world/marks/status-item';
import { drop, frameInfo, hold, type PackJson } from '../../../src/world/sheets/pack';
import { recorder, type Part } from './raster';
import { READ_LIMIT_MS } from './limits';

vi.setConfig({ testTimeout: READ_LIMIT_MS });

const ROOT = join(__dirname, '../../..');
/** The cut of the five pictures, in the packs' own form (dev alone: no pack of the game holds them). */
const LIST = 'assets-src/marks/status/pack.json';
/** The test's own: a place and a radius no law depends on, a point of the screen in L, and Chill's stacks. */
const AT = { x: 7, y: -3 };
const RADIUS = 0.5;
const POINT_L = 0.0125;
const STACKS = 2;

let held: PackJson | null = null;
afterEach(() => { if (held) drop(held); held = null; });
const cut = (): PackJson => JSON.parse(readFileSync(join(ROOT, LIST), 'utf8')) as PackJson;
/** The cut's frames as the test may change them: one taken out, or its breadth or height set. */
type Frames = Record<string, { w: number; h: number }>;
/** Holds the cut's list as `change` leaves its frames. */
function holdCut(change: (frames: Frames) => void = () => {}): PackJson {
  const json = cut();
  change(json.frames as unknown as Frames);
  held = json;
  hold(json);
  return json;
}

interface Laid { frame: string }
/** A sink that keeps the shapes and the pictures laid, in their order. */
function keeper(): { sink: WorldSink; parts: Part[]; pictures: Laid[] } {
  const { sink, parts } = recorder(POINT_L);
  const pictures: Laid[] = [];
  const both: WorldSink = { ...sink, picture(frame) { pictures.push({ frame }); } };
  return { sink: both, parts, pictures };
}
const item = (look: string): WorldItem =>
  ({ kind: 'status', id: 41, look, form: 'regular', x: AT.x, y: AT.y, size: RADIUS, value: STACKS, flags: 0, t: 0, angle: 0, facing: 1 }) as unknown as WorldItem;
/** The row as the item's painter lays it. */
function painted(look: string): { parts: Part[]; frames: string[] } {
  const k = keeper();
  statusItem(item(look), k.sink);
  return { parts: k.parts, frames: k.pictures.map((p) => p.frame) };
}
/** The row of the same words laid by the row's own function, from the pictures or by code. */
function row(look: string, pictured: boolean): { parts: Part[]; frames: string[] } {
  const k = keeper();
  const size = statusItemSizeL(k.sink, 'regular');
  layStatusRow(k.sink, statusItemWords(look), AT.x, statusRowFootOver(AT.y, 0, size), size, 1, pictured, { chill: STACKS });
  return { parts: k.parts, frames: k.pictures.map((p) => p.frame) };
}
/** The row is BY CODE: no picture is asked, and its parts are the row's by code. */
function byCode(look: string, said: string): void {
  const got = painted(look);
  const want = row(look, false);
  expect(want.frames, `${said}: the row by code asks no picture`).toEqual([]);
  expect(want.parts.length, `${said}: the row by code lays parts`).toBeGreaterThan(0);
  expect(got.frames, `${said}: no picture is asked`).toEqual([]);
  expect(got.parts, `${said}: the parts of the row by code`).toEqual(want.parts);
}
/** The row is FROM THE PICTURES: one picture a word in the row's order, and all else the row's from pictures. */
function fromPictures(look: string, said: string): void {
  const got = painted(look);
  const want = row(look, true);
  expect(got.frames, `${said}: one picture a word`).toEqual(statusItemWords(look).map((w) => statusFrame(w)));
  expect(got.frames, said).toEqual(want.frames);
  expect(got.parts, said).toEqual(want.parts);
}

describe('the make of a status row over a foe: the whole row from the pictures, or the whole row by code (status-item.ts)', () => {
  it('the test asks something: the cut holds a picture of each of the five with a breadth and a height, and the rows are the 31', () => {
    const json = holdCut();
    for (const look of STATUS_MARK_LOOKS) {
      const f = json.frames[statusFrame(look)];
      expect(f, look).toBeDefined();
      expect(f!.w, look).toBeGreaterThan(0);
      expect(f!.h, look).toBeGreaterThan(0);
      expect(frameInfo(statusFrame(look)), look).not.toBeNull();
    }
    expect(STATUS_ITEM_LOOKS.length).toBe(2 ** STATUS_MARK_LOOKS.length - 1);
    // A row of more than one word is where a row of two makes could stand.
    expect(STATUS_ITEM_LOOKS.filter((l) => statusItemWords(l).length > 1).length).toBeGreaterThan(0);
  });

  it('with no pack held every row is by code, on a sink that lays pictures', () => {
    for (const look of STATUS_MARK_LOOKS) expect(frameInfo(statusFrame(look)), look).toBeNull();
    for (const look of STATUS_ITEM_LOOKS) byCode(look, `"${look}", no pack`);
  });

  it('with every picture held every row is from the pictures', () => {
    holdCut();
    for (const look of STATUS_ITEM_LOOKS) fromPictures(look, `"${look}", every picture`);
  });

  it.each(STATUS_MARK_LOOKS)('the picture of %s alone did not come: every row with that word is by code WHOLE, every other row from the pictures', (gone) => {
    holdCut((frames) => { delete frames[statusFrame(gone)]; });
    expect(frameInfo(statusFrame(gone))).toBeNull();
    let withIt = 0;
    let without = 0;
    for (const look of STATUS_ITEM_LOOKS) {
      if (statusItemWords(look).includes(gone)) {
        byCode(look, `"${look}", no picture of ${gone}`);
        withIt++;
      } else {
        fromPictures(look, `"${look}", no picture of ${gone}`);
        without++;
      }
    }
    expect(withIt).toBeGreaterThan(1);
    expect(without).toBeGreaterThan(1);
  });

  it.each(STATUS_MARK_LOOKS.flatMap((look) => [
    [look, 'no breadth', (f: { w: number; h: number }) => { f.w = 0; }] as const,
    [look, 'no height', (f: { w: number; h: number }) => { f.h = 0; }] as const,
    [look, 'a breadth under nothing', (f: { w: number; h: number }) => { f.w = -f.w; }] as const,
    [look, 'a height under nothing', (f: { w: number; h: number }) => { f.h = -f.h; }] as const,
  ]))('the picture of %s has %s: it is no picture, every row with that word is by code WHOLE, every other row from the pictures', (flat, _how, change) => {
    holdCut((frames) => { change(frames[statusFrame(flat)]!); });
    // The frame is held: it is its size that makes it none.
    expect(frameInfo(statusFrame(flat))).not.toBeNull();
    for (const look of STATUS_ITEM_LOOKS) {
      if (statusItemWords(look).includes(flat)) byCode(look, `"${look}", a flat picture of ${flat}`);
      else fromPictures(look, `"${look}", a flat picture of ${flat}`);
    }
  });

  it.each(STATUS_MARK_LOOKS.flatMap((look) => [
    [look, 'one wide', (f: { w: number; h: number }) => { f.w = 1; }] as const,
    [look, 'one tall', (f: { w: number; h: number }) => { f.h = 1; }] as const,
  ]))('the picture of %s is %s: the least breadth or height above nothing is a picture still, and every row is from the pictures', (thin, _how, change) => {
    holdCut((frames) => { change(frames[statusFrame(thin)]!); });
    for (const look of STATUS_ITEM_LOOKS) fromPictures(look, `"${look}", a thin picture of ${thin}`);
  });

  it('a sink that lays no picture has every row by code though every picture is held', () => {
    holdCut();
    for (const look of STATUS_ITEM_LOOKS) {
      const bare = recorder(POINT_L);
      const k = keeper();
      const size = statusItemSizeL(bare.sink, 'regular');
      const sinkNoPicture = { add: bare.sink.add, now: bare.sink.now, pointL: bare.sink.pointL } as unknown as WorldSink;
      expect(() => statusItem(item(look), sinkNoPicture), look).not.toThrow();
      layStatusRow(k.sink, statusItemWords(look), AT.x, statusRowFootOver(AT.y, 0, size), size, 1, false, { chill: STACKS });
      expect(bare.parts, look).toEqual(k.parts);
      expect(k.pictures, look).toEqual([]);
    }
  });
});
