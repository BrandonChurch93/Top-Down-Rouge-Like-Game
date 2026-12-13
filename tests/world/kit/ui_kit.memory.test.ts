// KIT 132, THE PICTURE MEMORY: THE PICTURES HELD OVER A RIDE THAT ARE CUT FAR LARGER THAN ANY WINDOW DRAWS THEM (the
// lead's mail kt31 of Dec 10, 2026, 2:18 AM MT, on the prober's reading of the picture memory: "the peak 298.4 of
// 300 megabytes ... has 1.6 of room, so the round after cannot add a picture kept for a ride without a cure. ...
// cap.trigger.wide cut to what is drawn ...; five small pieces by the same probe (pips.square two files, cap.small,
// flourish.rule, tooltip.pointer) ... A failing test first, the picture memory measured before and after").
//
// THE WAY IS THE KIT'S OWN TRIM (pipeline/art/ui_kit.trim.mjs, the lead's ruling of Dec 5, 2026, 2:12 AM MT): the
// measure is the game's own composer over every carried layout in every window the game is shown or recorded in, and
// a picture is made smaller once to its widest draw, each stretch between two cut lines by itself. Until now the
// plan took the pictures of the base and the one badge named beside it; a picture held `over` was left as cut and
// counted whole in the ledger's peak.
//
// Held here, of each picture this file names:
//   - the trim names it beside the base, by the file the plan reads;
//   - its row says `trimmed`, its size is the plan's: no side under its widest draw, and each side under one px a
//     stretch over the plan's one scale (the measure the game scales it by, made a whole px, rounded up);
//   - the picture that ships has that size, and its original is untouched (the record's own sha256);
//   - it is held as it was held (`over`): nothing of when it is loaded or let go moves;
//   - together they are loaded at fewer bytes than as cut (the count is printed, not typed).
// NOT HELD HERE: that no window draws one larger than it is cut: `node pipeline/art/ui_kit.trim.mjs --check` holds
// that of every trimmed picture (tests/world/kit/ui_kit.trim.test.ts).
// No number of the game is typed: every size is read on the plan, the register and the pictures.
//
// KIT 159, THE SAME OF TWO PICTURES HELD FOR THE MENUS (row O1954; named to the lead before it was begun, Dec 11, 2026,
// 5:30 AM MT). With the pictures held over a ride cut down, the ledger's peak is the menus' side: on the head
// bb6e0308 its own tool read 297.8 of 300 megabytes with the menus, over the lead's line of 297 (the keeper's row
// O1954: "the round after does not land over 297"). The trim read the pictures of the base and those it names beside
// it, and never one held `menus`. Two of those are cut far larger than any window draws them, by the trim's own
// measure (`node pipeline/art/ui_kit.trim.mjs --where plinth button.danger.c.t1`, Dec 11, 2026): the Loadout's
// plinth and the wide red button of the last step of deleting a save. They are held here as the five above are,
// but for the hold, which is `menus` and stays so. NOT IN IT, said in the report: the other pictures of the menus
// the measure finds drawn smaller than cut; I named these two to the lead and no more.
//
// KIT 160, THE SAME OF THREE MORE PICTURES HELD OVER A RIDE (row O3095: "a named owner keeps room under the 300 MB line
// of the pictures' memory for the rounds after the fifth", laid on the kit's builder by the keeper, Dec 11, 2026,
// 5:33 AM MT; named to the lead before it was begun, the same day, 7:07 AM MT). After KIT 159 the ledger's peak is
// Land 1's side again (its own tool on 265245a0: 296.0 of 300 megabytes), and a picture held `over` counts whole
// in it. Three of those no window draws as large as they are cut, by the trim's own measure (`node
// pipeline/art/ui_kit.trim.mjs --where panel.parchment.frame panel.parchment.ornament tooltip`, the same day): the
// parchment panel's frame and its corner ornament (the Upgrades' card, buying and refunding) and the tooltip's
// plate. They are held here as KIT 132's five are. NOT IN IT, each with its reason in the script: the six element
// marks, tooltip.pointer, the two tracks with a well's mask and plate.boss_name.
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { ROOT, SRC, build, sizeOf } from '../../../pipeline/art/ui_kit.mjs';
import { ASKED, BESIDE_THE_BASE } from '../../../pipeline/art/ui_kit.trim.mjs';

/** The limit of a test of this file, in ms of the runner's clock: each reads the built kit and its pictures. */
const READS_MS = 60_000;
/** The pictures of the cure, by the part that names each (the lead's list but for tooltip.pointer, left out: see the script). */
const OVER_PARTS = ['cap.trigger.wide', 'pips.square.empty', 'pips.square.filled', 'cap.small', 'flourish.rule'];
/** The hold of each, before and after. */
const OVER = 'over';
/** KIT 159: the two pictures held for the menus, by the part that names each, and their hold, before and after. */
const MENUS_PARTS = ['plinth', 'button.danger.c.t1'];
const MENUS = 'menus';
/** KIT 160: three more held over a ride, by the part that names each. */
const OVER_PARTS_160 = ['panel.parchment.frame', 'panel.parchment.ornament', 'tooltip'];
/** What a product of two numbers may be off by in the last place: no px. */
const HAIR = 1e-9;
/** The bytes of a decoded pixel. */
const CHANNELS = 4;

type Row = { file: string; size: [number, number]; kind: string; hold?: string; trimmed?: { from: [number, number]; of: string; scale: number } };
type Plan = { of: string; of_sha256: string; from: [number, number]; size: [number, number]; scale: number; by: string; x: [number, number][]; y: [number, number][] };
type Made = { register: { parts: Record<string, Row> }; files: Map<string, Uint8Array>; faults: string[] };

/** The kit as it is cut (`lossless: false`): the files the plan reads. */
const made = build(ROOT, { lossless: false }) as Made;
/** The kit as it ships. */
const shipped = build(ROOT) as Made;
/** The kit before any trim. */
const cut = build(ROOT, { trim: {} }) as Made;
const plan = (JSON.parse(readFileSync(join(ROOT, SRC, ASKED), 'utf8')) as { rows: Record<string, Plan | undefined> }).rows;
const taken = (JSON.parse(readFileSync(join(ROOT, SRC, 'kit.json'), 'utf8')) as { rows: Record<string, { sha256?: string; original?: string; size?: [number, number] }> }).rows;
const sha = (b: Uint8Array): string => createHash('sha256').update(b).digest('hex');

/** The measure the plan scales a picture by, in px of the picture as cut, by the plan's own word for it. */
const MEASURE: Record<string, (p: Plan) => number> = {
  'the top slice of a frame': (p) => p.y[1]![0],
  'the height of a plate': (p) => p.from[1],
  'the longer side of a whole picture': (p) => Math.max(...p.from),
};

/** The plan's one measure as made: a whole px, rounded up. */
const madeMeasure = (p: Plan): number => Math.ceil(MEASURE[p.by]!(p) * p.scale - HAIR);
/** The words of the clause of a side, each for one thing it refuses. */
const UNDER = 'under its widest draw';
const OVER_ONE = 'a px a stretch, or more, over the plan\'s one scale';
const NOT_THE_END = 'the plan\'s last line is not the side';
/**
 * THE CLAUSE OF A SIDE (KIT 160; until then it held every side under one px a cut line over its widest draw, which
 * is the plan's rule of a whole picture and of a plate and not of a frame: the output of that red is kept in
 * assets-src/ui-kit/red/). The plan makes the one measure the game scales the picture by a whole px, rounded up
 * (pipeline/art/ui_kit.trim.mjs `planOf`: a frame's top slice, a plate's height, a whole picture's longer side,
 * named in the plan's `by`), and scales every stretch between two cut lines by that measure made over that
 * measure as cut, each rounded up to a whole px by itself. So: no side stands under its widest draw, and a side
 * stands under one px a stretch over itself at that one scale. What it finds wrong with a side of `side` px that
 * was `was` px as cut, between the lines `lines` of the plan `p`; nothing where the side holds. KIT 161 PROVES
 * THAT IT BITES, below.
 */
const sideFaults = (side: number, was: number, lines: [number, number][], p: Plan): string[] => {
  const one = madeMeasure(p) / MEASURE[p.by]!(p);
  const faults: string[] = [];
  if (!(side >= was * p.scale - HAIR)) faults.push(UNDER);
  if (!(side - was * one < lines.length - 1)) faults.push(OVER_ONE);
  const [endWas, endSide] = lines[lines.length - 1]!;
  if (endWas !== was || endSide !== side) faults.push(NOT_THE_END);
  return faults;
};
/** The two sides of a picture as the clause reads them: the side as made, as cut, and the plan's lines along it. */
const sidesOf = (size: [number, number], p: Plan): [number, number, [number, number][]][] => [[size[0], p.from[0], p.x], [size[1], p.from[1], p.y]];

/** One list of pictures outside the base, held as `HOLD` says: every clause of the head, of each. */
const holds = (title: string, words: string, PARTS: string[], HOLD: string): void => {
  // (The suite's line stands by itself and ends as tests/world/kit/ui_kit.test.ts reads it: every suite of the kit names the one limit.)
  describe(title, { timeout: READS_MS }, () => {
    it('builds with no fault, and the trim names each beside the base by the file its plan reads', () => {
      expect(made.faults).toEqual([]);
      expect(shipped.faults).toEqual([]);
      for (const name of PARTS) expect(BESIDE_THE_BASE, name).toContain(made.register.parts[name]!.file);
    });

    it('each row says it is trimmed, at the plan\'s size: no side under its widest draw, and each side under one px a stretch over the plan\'s one scale', () => {
      for (const name of PARTS) {
        const row = made.register.parts[name]!;
        const p = plan[row.file];
        expect(p, `${name}: the plan holds no row of ${row.file}`).toBeDefined();
        expect(row.trimmed, `${name}: not trimmed`).toBeDefined();
        expect(p!.from, name).toEqual(cut.register.parts[name]!.size);
        expect(row.size, name).toEqual(p!.size);
        // (Where the plan writes the made measure down, it is that whole px: a frame's top slice, a plate's height.)
        if (row.kind === 'frame') expect(p!.y[1], name).toEqual([MEASURE[p!.by]!(p!), madeMeasure(p!)]);
        if (row.kind === 'plate') expect(row.size[1], name).toBe(madeMeasure(p!));
        for (const [side, was, lines] of sidesOf(row.size, p!)) expect(sideFaults(side, was, lines, p!), `${name}: a side of ${side} px, ${was} as cut, at ${p!.scale}`).toEqual([]);
      }
    });

    it('the picture that ships has that size; its original is the record\'s, untouched; it is held as it was', () => {
      for (const name of PARTS) {
        const row = shipped.register.parts[name]!;
        expect(sizeOf(shipped.files.get(row.file)!, row.file), name).toEqual(made.register.parts[name]!.size);
        expect(row.hold, name).toBe(HOLD);
        expect(cut.register.parts[name]!.hold, name).toBe(HOLD);
        const original = taken[name]!;
        expect(sha(readFileSync(join(ROOT, SRC, original.original!))), `${name}: ${original.original}`).toBe(original.sha256);
      }
    });

    it('together they are loaded at fewer bytes than as cut', () => {
      const bytes = (m: Made): number => [...new Set(PARTS.map((n) => m.register.parts[n]!.file))].reduce((s, f) => { const [w, h] = sizeOf(m.files.get(f)!, f); return s + w * h * CHANNELS; }, 0);
      const [before, after] = [bytes(cut), bytes(shipped)];
      console.log(`ui kit memory: ${PARTS.length} pictures ${words}, ${before} bytes loaded as cut, ${after} at their widest draw, ${before - after} fewer`);
      expect(after).toBeLessThan(before);
    });
  });
};

// KIT 161: THE CLAUSE OF A SIDE BITES. KIT 160 set it by the plan's one scale; so that this is not a test loosened
// in silence, each side of each of the ten pictures is handed to it three times more with one thing moved: one px
// under the least whole px that is not under its widest draw; the least whole px that stands a px a stretch over
// the one scale; and one px under that, the most the clause lets stand. The plan's last line is moved with the side,
// so that each refusal is for its own reason and no other. THAT THESE THREE BITE is shown by the clause with one
// line moved four ways, each run red (the output: assets-src/ui-kit/red/, the file whose name begins "KIT 161").
// WHAT KIT 160 MOVED, SAID EXACTLY (a count of the kit builder's own on the plan's rows of the ten, Dec 11, 2026, no
// test: STATED): the most px a side may stand at is fewer than under the bound before on 14 of the 20 sides, the
// same on 2, and more on 4: both sides of the parchment frame by 2 px, the tooltip's width by 1 and the danger
// button's length by 1.
describe('the clause of a side refuses a side that is not the plan\'s (KIT 161)', { timeout: READS_MS }, () => {
  const all = [...OVER_PARTS, ...MENUS_PARTS, ...OVER_PARTS_160];
  /** The lines with their last moved to end at `side`. */
  const endingAt = (lines: [number, number][], side: number): [number, number][] => [...lines.slice(0, -1), [lines[lines.length - 1]![0], side]];
  const each = (see: (name: string, was: number, lines: [number, number][], p: Plan) => void): number => {
    let sides = 0;
    for (const name of all) {
      const row = made.register.parts[name]!;
      const p = plan[row.file]!;
      for (const [, was, lines] of sidesOf(row.size, p)) { see(name, was, lines, p); sides += 1; }
    }
    return sides;
  };

  it('a side one px under its widest draw is refused for that alone, of both sides of all ten', () => {
    const sides = each((name, was, lines, p) => {
      const side = Math.ceil(was * p.scale - HAIR) - 1;
      expect(sideFaults(side, was, endingAt(lines, side), p), `${name}: ${side} px of ${was} at ${p.scale}`).toEqual([UNDER]);
    });
    expect(sides).toBe(2 * all.length);
  });

  it('the least side a px a stretch over the one scale is refused for that alone, and one px under it stands', () => {
    const sides = each((name, was, lines, p) => {
      const one = madeMeasure(p) / MEASURE[p.by]!(p);
      const side = Math.ceil(was * one + (lines.length - 1) - HAIR);
      expect(sideFaults(side, was, endingAt(lines, side), p), `${name}: ${side} px of ${was} at the one scale ${one}`).toEqual([OVER_ONE]);
      expect(sideFaults(side - 1, was, endingAt(lines, side - 1), p), `${name}: ${side - 1} px of ${was} at the one scale ${one}`).toEqual([]);
    });
    expect(sides).toBe(2 * all.length);
  });

  it('a side that is not where the plan\'s last line ends is refused for that alone', () => {
    each((name, was, lines, p) => {
      const side = lines[lines.length - 1]![1];
      expect(sideFaults(side, was, endingAt(lines, side + 1), p), name).toEqual([NOT_THE_END]);
    });
  });
});

holds('the pictures held over a ride that the page draws far smaller than they are cut ship at their widest draw (KIT 132)', 'held over a ride', OVER_PARTS, OVER);
holds('two pictures held for the menus that the page draws far smaller than they are cut ship at their widest draw (KIT 159)', 'held for the menus', MENUS_PARTS, MENUS);
holds('three more pictures held over a ride that the page draws smaller than they are cut ship at their widest draw (KIT 160)', 'more held over a ride', OVER_PARTS_160, OVER);
