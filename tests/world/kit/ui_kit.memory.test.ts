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
//   - its row says `trimmed`, its size is the plan's: no side under its widest draw, and less than a px a cut line over it;
//   - the picture that ships has that size, and its original is untouched (the record's own sha256);
//   - it is held as it was held (`over`): nothing of when it is loaded or let go moves;
//   - together they are loaded at fewer bytes than as cut (the count is printed, not typed).
// NOT HELD HERE: that no window draws one larger than it is cut: `node pipeline/art/ui_kit.trim.mjs --check` holds
// that of every trimmed picture (tests/world/kit/ui_kit.trim.test.ts).
// No number of the game is typed: every size is read on the plan, the register and the pictures.
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { ROOT, SRC, build, sizeOf } from '../../../pipeline/art/ui_kit.mjs';
import { ASKED, BESIDE_THE_BASE } from '../../../pipeline/art/ui_kit.trim.mjs';

/** The limit of a test of this file, in ms of the runner's clock: each reads the built kit and its pictures. */
const READS_MS = 60_000;
/** The pictures of the cure, by the part that names each (the lead's list but for tooltip.pointer, left out: see the script). */
const PARTS = ['cap.trigger.wide', 'pips.square.empty', 'pips.square.filled', 'cap.small', 'flourish.rule'];
/** The hold of each, before and after. */
const HOLD = 'over';
/** What a product of two numbers may be off by in the last place: no px. */
const HAIR = 1e-9;
/** The bytes of a decoded pixel. */
const CHANNELS = 4;

type Row = { file: string; size: [number, number]; kind: string; hold?: string; trimmed?: { from: [number, number]; of: string; scale: number } };
type Plan = { of: string; of_sha256: string; from: [number, number]; size: [number, number]; scale: number; by: string; x: [number, number][]; y: [number, number][] };
type Made = { register: { parts: Record<string, Row> }; files: Map<string, Uint8Array>; sources: Map<string, string>; faults: string[] };

/** The kit as it is cut (`lossless: false`): the files the plan reads. */
const made = build(ROOT, { lossless: false }) as Made;
/** The kit as it ships. */
const shipped = build(ROOT) as Made;
/** The kit before any trim. */
const cut = build(ROOT, { trim: {} }) as Made;
const plan = (JSON.parse(readFileSync(join(ROOT, SRC, ASKED), 'utf8')) as { rows: Record<string, Plan | undefined> }).rows;
const taken = (JSON.parse(readFileSync(join(ROOT, SRC, 'kit.json'), 'utf8')) as { rows: Record<string, { sha256?: string; original?: string; size?: [number, number] }> }).rows;
const sha = (b: Uint8Array): string => createHash('sha256').update(b).digest('hex');

describe('the pictures held over a ride that the page draws far smaller than they are cut ship at their widest draw (KIT 132)', { timeout: READS_MS }, () => {
  it('builds with no fault, and the trim names each beside the base by the file its plan reads', () => {
    expect(made.faults).toEqual([]);
    expect(shipped.faults).toEqual([]);
    for (const name of PARTS) expect(BESIDE_THE_BASE, name).toContain(made.register.parts[name]!.file);
  });

  it('each row says it is trimmed, at the plan\'s size: no side under its widest draw and less than a px a cut line over it', () => {
    for (const name of PARTS) {
      const row = made.register.parts[name]!;
      const p = plan[row.file];
      expect(p, `${name}: the plan holds no row of ${row.file}`).toBeDefined();
      expect(row.trimmed, `${name}: not trimmed`).toBeDefined();
      expect(p!.from, name).toEqual(cut.register.parts[name]!.size);
      expect(row.size, name).toEqual(p!.size);
      // Each side: not under its widest draw, and less than a px a cut line over it (the plan rounds every stretch
      // between two cut lines up to a whole px by itself, and gives a whole picture's shorter side the proportion of
      // its longer side as rounded: so a side stands under one px a stretch, and one more, over its widest draw).
      for (const [side, was, lines] of [[row.size[0], p!.from[0], p!.x], [row.size[1], p!.from[1], p!.y]] as [number, number, [number, number][]][]) {
        expect(side, name).toBeGreaterThanOrEqual(was * p!.scale - HAIR);
        expect(side - was * p!.scale, name).toBeLessThan(lines.length);
        expect(lines[lines.length - 1], name).toEqual([was, side]);
      }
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
    console.log(`ui kit memory: ${PARTS.length} pictures held over a ride, ${before} bytes loaded as cut, ${after} at their widest draw, ${before - after} fewer`);
    expect(after).toBeLessThan(before);
  });
});
