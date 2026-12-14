// THE IRONCLAD CAPTAIN'S CLEAVE: NO RECOVERY KEY STANDS IN THE WIND-UP'S STANCE (row O3829; the lead's gp254 of
// Dec 13, 2026, 4:37 PM MT, (1): "THE CURE IS ORDERED ...: the blade lifted to the hip, the shield across the
// chest; a failing test first"). A WORKING PICK of the giants painter's, nothing called finished before the look
// sample.
//
// The written line: game-plan/LEAD-RULINGS.md LR166 and game-plan/ENEMIES-animation.md l.114, "No recovery key
// moves back toward the last tell pose." The Heavy Cleave's wind-up is the falchion drawn back behind the plumed
// helm, the rear elbow high (his card, game-plan/ENEMIES-elites.md, Wind-up). THE RULER, read by this file off the
// pictures themselves, no mark set by eye: how far behind his foot point the key's paint reaches ABOVE THE SHOULDERS,
// in px of the key. The body faces the picture's right, so the rear is the left; the rows above the shoulders are
// the upper share of his waiting stance's first key, the same rows in every key (one canvas, one ground line). In
// his waiting stance those rows hold the helm, its plume, the cowl and the tops of the shoulder plates; in the
// wind-up they hold the rear arm and the falchion as well, well behind the helm. A recovery key is asked to stand
// NEARER THE WAITING STANCE THAN THE LAST TELL KEY by that ruler: the falchion may be lifted off the ground (his
// card's R3, "hoists falchion"), and not back over the shoulder. The shield is not asked here: no written line
// names a measure of it.
// No count and no size of the game is typed: the keys and their files are read from the part's own part.json.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { decodePng } from '../../../../pipeline/art/lib/png.mjs';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test's time limit is a named number of its own, and none stands on
// vitest's. This file decodes the keys of three sets of one body and rides no loop of the game.
const LIMIT_MS = 120_000;
vi.setConfig({ testTimeout: LIMIT_MS });

const ROOT = join(__dirname, '..', '..', '..', '..');
const PART = 'assets-src/body-la1-ironclad-captain';
/** The clip held to the line, its wind-up, and the stance he waits in. */
const RECOVERY = 'cleave-recovery';
const TELL = 'cleave-tell';
const WAITING = 'idle';
/** A pixel counts as paint at more than half cover: a unit of the picture, not of the game. */
const PAINT_ALPHA = 128;
/** The rows above the shoulders: the upper share of the waiting stance's first key, from its top down. A share of
 *  the picture: below it stand the chest, the belt and the hip, where the card's R3 may hold the falchion.
 *  PICK (the giants painter's, RULE 24): the share is mine, read off his waiting stance's first key, where the
 *  row at that share of his painted height runs through the shoulder plates; no line of the plan names it.
 *  To undo: name another share here; the rows the ruler reads move with it, and nothing else of this file. */
const ABOVE_SHOULDERS = 0.3;

interface Part {
  anchor: [number, number];
  frames: { name: string; file: string }[];
  looks: { sets: Record<string, string[]> }[];
}
interface Picture { width: number; height: number; data: Uint8Array }
const part = JSON.parse(readFileSync(join(ROOT, PART, 'part.json'), 'utf8')) as Part;
const picture = (key: string): Picture =>
  decodePng(readFileSync(join(ROOT, PART, part.frames.find((f) => f.name === key)!.file))) as Picture;
const painted = (p: Picture, x: number, y: number): boolean => p.data[(y * p.width + x) * 4 + 3]! > PAINT_ALPHA;
/** The first and the last row that hold paint. */
const rows = (p: Picture): [number, number] => {
  let top = -1, low = -1;
  for (let y = 0; y < p.height; y += 1) {
    for (let x = 0; x < p.width; x += 1) if (painted(p, x, y)) { if (top < 0) top = y; low = y; break; }
  }
  return [top, low];
};
/** THE RULER: how many px behind the part's foot point (part.json, `anchor`) the first column stands that holds
 *  paint above the row `line`; less than nothing where the paint up there begins ahead of the foot point, and
 *  nothing where no paint stands above the line. */
const rearReach = (key: string, line: number): number => {
  const p = picture(key);
  for (let x = 0; x < p.width; x += 1) {
    for (let y = 0; y < line; y += 1) if (painted(p, x, y)) return part.anchor[0] - x;
  }
  return 0;
};

describe('the Ironclad Captain: no key of the Cleave\'s recovery moves back toward the last tell pose', () => {
  const sets = part.looks[0]!.sets;
  const [top, low] = rows(picture(sets[WAITING]![0]!));
  const line = top + Math.round((low + 1 - top) * ABOVE_SHOULDERS);
  const waiting = Math.max(...sets[WAITING]!.map((key) => rearReach(key, line)));
  const lastTell = rearReach(sets[TELL]![sets[TELL]!.length - 1]!, line);

  it('the ruler tells the wind-up from the waiting stance', () => {
    // a ruler that read the same of both would hold no key to anything
    expect(waiting, 'the waiting stance').toBeGreaterThan(0);
    expect(lastTell, 'the last tell key against the waiting stance').toBeGreaterThan(waiting);
  });

  // PICK (the giants painter's, RULE 24): "moves back toward the last tell pose" (LR166) is asked here as: by
  // the ruler the key stands nearer his waiting stance at its furthest than the last tell key. The plan names no
  // measure of "toward"; this one is mine.
  // To undo: turn the one expect of the case below to another ask of the same two reads (the waiting stance, the
  // last tell key); the ruler and the guard above stay as they are.
  const asked = '%s: above the shoulders it reaches to the rear nearer his waiting stance than the last tell key';
  it.each(sets[RECOVERY]!)(asked, (key) => {
    const px = rearReach(key, line);
    const said = `${key}: ${px} px; the waiting stance at its furthest ${waiting}, the last tell key ${lastTell}`;
    expect(Math.abs(px - waiting), said).toBeLessThan(Math.abs(px - lastTell));
  });
});
