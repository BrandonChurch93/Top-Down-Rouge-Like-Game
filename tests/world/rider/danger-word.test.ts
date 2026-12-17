// THE WORD `dangerTest` IN MY PARTS (the bodies' builder's line of Dec 12, 2026, 2:13 AM MT, the keeper's row O3229:
// the body test of game-plan/GAME-PLAN-settings.md, `no body uses the danger colour`, is measured and cured at the
// game's cut size by the sheets' builder's packer, on every part whose part.json says `"dangerTest": true`; "the owner
// of a part says it"). The form is the sheets' builder's (his answer of 2:18 AM MT): the top level of part.json,
// `true`; absent means not measured, and no `false` is written.
// WHICH OF MINE SAY IT: the plan's line is of bodies that can hurt the knight, and his own rig and the mount he rides
// are not measured by it (the same file, the body test's point (e)). PICK: a part of mine that gives a look to a body
// or a prop of the field (its part.json holds a look) says the word; a part that holds no look (the rider's rig, the
// Destrier) does not.
// WHAT THIS FILE DOES NOT DO: it measures no colour. The measure is the bodies' builder's test and the cure is the
// sheets' builder's packer; neither is on this seat's lines.
// THE QUARREL'S BOX (the sheets' builder's answer of 2:25 AM MT to my line on the Crossbowman): the Crossbowman's
// quarrel is the danger source his card names and stays crimson by the lead's ruling of Dec 4, 2026, 9:32 AM MT; the
// plan's point (a) of the body test leaves it out by its box. The form is the sheets' builder's: on a frame's row
// `"dangerExclude": [[x0, y0, x1, y1]]`, a list of boxes in the pixels of the frame's own picture before the packer's
// trim and scale, right and bottom not included, whole numbers inside the picture, absent where the key carries no
// quarrel; refused on a part that does not say `dangerTest`. The boxes are those of each folder's own
// keys/quarrel.json, written into part.json by assets-src/body-la1-brigand-crossbowman/danger-word.py.
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test's time limit is a named number of its own. Small files are read.
const LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: LIMIT_MS });

const ROOT = join(__dirname, '..', '..', '..');
/** The folders of parts in my package (the lead's naming of my package; names, no number of the game). */
const MINE = [
  'body-la1-brigand-crossbowman', 'body-la1-brigand-crossbowman-tougher', 'body-la1-warhorn-herald',
  'body-la1-warhorn-herald-tougher', 'body-la1-fox-plunder-rider', 'body-la1-castellan-vane',
  'body-la1-castellan-vane-pikes', 'mount-destrier', 'rider',
];
/** The word and where it stands, by the sheets' builder. */
const WORD = 'dangerTest';
/** The scripts that write a part.json whole, by folder; a part no script writes whole is laid by hand (its RECIPE.md). */
const WRITERS: Record<string, string> = {
  'body-la1-fox-plunder-rider': 'make-part.py', 'body-la1-castellan-vane': 'make-part.py', 'body-la1-castellan-vane-pikes': 'make-part.py',
};
/** The script of a tougher form: it lays the regular's part.json down again under the tougher's name. */
const TOUGHER = { ending: '-tougher', script: 'make.py' };
/** The frame's word for the boxes the measure leaves out, by the sheets' builder. */
const BOXES = 'dangerExclude';
/** The parts whose keys carry a danger source of their card, and the record of its box in each folder. */
const QUARREL = { folders: ['body-la1-brigand-crossbowman', 'body-la1-brigand-crossbowman-tougher'], record: join('keys', 'quarrel.json'), on: 'on' };
/** A box's sides in the order the sheets' builder names them. */
const SIDES = ['left', 'top', 'right', 'bottom'];
/** The script that writes the boxes, in the regular's folder; a line of it names the word. */
const BOX_WRITER = join('body-la1-brigand-crossbowman', 'danger-word.py');

interface Frame { name: string; file?: string; sheet?: unknown; [key: string]: unknown }
interface Part { part: string; looks?: unknown[]; frames?: Frame[]; [key: string]: unknown }
interface QuarrelKey { quarrel: string; after: { box: number[] | null }; passes: boolean }
const quarrelOf = (folder: string): Record<string, QuarrelKey> =>
  (JSON.parse(readFileSync(join(ROOT, 'assets-src', folder, QUARREL.record), 'utf8')) as { keys: Record<string, QuarrelKey> }).keys;
/** A PNG's width and height, out of its own header. */
const sizeOf = (path: string): [number, number] => {
  const head = readFileSync(path).subarray(0, 24);
  expect(head.subarray(12, 16).toString('latin1'), path).toBe('IHDR');
  return [head.readUInt32BE(16), head.readUInt32BE(20)];
};
const partOf = (folder: string): Part => JSON.parse(readFileSync(join(ROOT, 'assets-src', folder, 'part.json'), 'utf8')) as Part;
const hasLook = (part: Part): boolean => (part.looks ?? []).length > 0;

describe('the word dangerTest in the knight\'s painter\'s parts', () => {
  it('reads a part.json in every folder of the package, each under its own name', () => {
    for (const folder of MINE) expect(partOf(folder).part, folder).toBe(folder);
  });

  it('is said, as true, by every part that gives a look to a body or a prop of the field', () => {
    const silent = MINE.filter((folder) => hasLook(partOf(folder)) && partOf(folder)[WORD] !== true);
    expect(silent).toEqual([]);
  });

  it('is not written at all in a part that holds no look: the rider\'s rig and the mount he rides are not measured by the body test', () => {
    const said = MINE.filter((folder) => !hasLook(partOf(folder)) && WORD in partOf(folder));
    expect(said).toEqual([]);
    expect(MINE.filter((folder) => !hasLook(partOf(folder))).length).toBeGreaterThan(0);
  });

  it('is kept by a remake: the script that writes a part.json whole writes the word', () => {
    for (const [folder, script] of Object.entries(WRITERS)) {
      expect(existsSync(join(ROOT, 'assets-src', folder, script)), `${folder}/${script}`).toBe(true);
      expect(readFileSync(join(ROOT, 'assets-src', folder, script), 'utf8'), `${folder}/${script}`).toContain(`'${WORD}': True`);
    }
  });

  it('is the regular\'s own word in its tougher form: the tougher\'s script lays the regular\'s part.json down again and takes the word out nowhere', () => {
    const tougher = MINE.filter((folder) => folder.endsWith(TOUGHER.ending));
    expect(tougher.length).toBeGreaterThan(0);
    for (const folder of tougher) {
      const regular = folder.slice(0, -TOUGHER.ending.length);
      expect(partOf(folder)[WORD], folder).toBe(partOf(regular)[WORD]);
      expect(readFileSync(join(ROOT, 'assets-src', folder, TOUGHER.script), 'utf8'), folder).not.toContain(WORD);
    }
  });
});

describe('the quarrel\'s box on the frames of the two Crossbowmen', () => {
  it('is named, one box, on every frame whose key carries the quarrel, and is the box of that folder\'s own record', () => {
    for (const folder of QUARREL.folders) {
      const keys = quarrelOf(folder);
      const frames = partOf(folder).frames ?? [];
      expect(frames.map((frame) => frame.name).sort(), folder).toEqual(Object.keys(keys).sort());
      const on = frames.filter((frame) => keys[frame.name].quarrel === QUARREL.on);
      expect(on.length, folder).toBeGreaterThan(0);
      for (const frame of on) expect(frame[BOXES], `${folder} ${frame.name}`).toEqual([keys[frame.name].after.box]);
    }
  });

  it('is absent on every frame whose key carries no quarrel', () => {
    for (const folder of QUARREL.folders) {
      const keys = quarrelOf(folder);
      const off = (partOf(folder).frames ?? []).filter((frame) => keys[frame.name].quarrel !== QUARREL.on);
      expect(off.length, folder).toBeGreaterThan(0);
      expect(off.filter((frame) => BOXES in frame).map((frame) => frame.name), folder).toEqual([]);
    }
  });

  it('is whole numbers inside the frame\'s own picture, right and bottom not included, and the picture is of the size of the key it was measured on', () => {
    let boxes = 0;
    for (const folder of QUARREL.folders) {
      for (const frame of partOf(folder).frames ?? []) {
        for (const box of (frame[BOXES] ?? []) as number[][]) {
          const [width, height] = sizeOf(join(ROOT, 'assets-src', folder, frame.file as string));
          expect(sizeOf(join(ROOT, 'assets-src', folder, 'keys', `${frame.name}.png`)), `${folder} ${frame.name}`).toEqual([width, height]);
          expect(box.length, `${folder} ${frame.name}`).toBe(SIDES.length);
          expect(box.every((value) => Number.isInteger(value)), `${folder} ${frame.name}`).toBe(true);
          const [x0, y0, x1, y1] = box;
          expect(x0 >= 0 && x0 < x1 && x1 <= width && y0 >= 0 && y0 < y1 && y1 <= height, `${folder} ${frame.name} ${box.join(' ')}`).toBe(true);
          boxes += 1;
        }
      }
    }
    expect(boxes).toBeGreaterThan(0);
  });

  it('is the tougher form\'s own on the tougher form: its keys are other takes, and the regular\'s boxes laid down by make.py are not its boxes', () => {
    const [regular, tougher] = QUARREL.folders.map((folder) => (partOf(folder).frames ?? []).map((frame) => frame[BOXES]));
    expect(tougher).not.toEqual(regular);
    expect(readFileSync(join(ROOT, 'assets-src', BOX_WRITER), 'utf8')).toContain(`'${BOXES}'`);
  });

  it('stands on no part that does not say dangerTest, on no sheet of cells, and on no part of mine without a record of a quarrel', () => {
    for (const folder of MINE) {
      const part = partOf(folder);
      const named = (part.frames ?? []).filter((frame) => BOXES in frame);
      if (named.length === 0) continue;
      expect(part[WORD], folder).toBe(true);
      expect(named.filter((frame) => 'sheet' in frame).map((frame) => frame.name), folder).toEqual([]);
      expect(QUARREL.folders, folder).toContain(folder);
    }
  });
});
