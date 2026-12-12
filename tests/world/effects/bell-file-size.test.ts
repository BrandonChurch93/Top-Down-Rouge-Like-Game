// THE THUNDER BELL'S BOLT AGAINST ITS OWN FILE ("a picture is never drawn larger than its file").
// SEEN on the Bell's strips of Dec 12, 2026 (assets-src/fx-bell/proof/, the four windows, the game's own start of
// the view): the bolt's frame is 201 px tall in the common pack and the stills draw it 217 px tall in the
// computer's window, 262 on the phones and 268 on the iPad: up to a third larger than its file, so it is
// drawn soft where the plan's picture is sharp.
// WHY: the packs are cut for a view of 1.00 in the sharpest window (pipeline/art/pack.mjs, `sharpest`), the game
// starts closer (`field_zoom_start`), and assets-src/fx-bell/part.json carries no WORD OF THE CLOSER CUT
// (`"closer": "field_zoom_start"` under `size`; PACK.md, The closer view), as the Glaive's and the Hatchet's do
// (glaive.test.ts, hatchets.test.ts). The matter is known since Dec 10, 2026 (the sheets builder, 3:28 PM MT:
// "KNOWN, NOT RULED for the effects": a closer cut loads more bytes of the pack).
// THE FAULT IS AN EXPECTED FAILURE (`it.fails`), as tests/world/effects/seen-on-strips.test.ts holds its own: the
// day the part carries the word (on the lead's ruling of the pack's bytes) the clause passes, vitest calls that
// a failure, and `it.fails` is made `it`. Beside it stand plain clauses that hold today, so that the expected
// failure cannot be red for a reason other than the cut.
// The frame is read as the pack's own script makes it of the part, not as this file thinks it is; no size of
// the game is typed here.
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import type { WorldItem, WorldSink } from '../../../src/contracts/world';
import { settingNumber } from '../../../src/data/index';
import { ticksOf } from '../../../src/sim/contract/ticks';
import type { EffectSettings, FrameBook } from '../../../src/world/effects/steel';
import { BELL_PART, BELL_PART_SETTING, bellBolt } from '../../../src/world/effects/open';
import { ROOT, buildPart, readPart, sharpest } from '../../../pipeline/art/pack.mjs';

/** The time limit of every test of this file, in milliseconds: it reads a part's pictures (the lead's rule of Dec 4, 2026, 1:22 AM MT: at least 60,000). */
const PART_FILE_MS = 60_000;
vi.setConfig({ testTimeout: PART_FILE_MS });

type Frame = { wL: number; hL: number; ax: number; ay: number; wPx: number; hPx: number };
// The Bell's frames as the pack's own script makes them of the part (pipeline/art/pack.mjs).
const FRAMES = (() => {
  const read = readPart(join(ROOT, 'assets-src', BELL_PART)) as { part: unknown; faults: string[] };
  if (read.faults.length) throw new Error(read.faults.join('; '));
  const frames = (buildPart(read.part, sharpest().pxPerL) as { frames: { key: string; wL: number; hL: number; ax: number; ay: number; img: { width: number; height: number } }[] }).frames;
  return new Map<string, Frame>(frames.map((f) => [f.key, { wL: f.wL, hL: f.hL, ax: f.ax, ay: f.ay, wPx: f.img.width, hPx: f.img.height }]));
})();
const BOLT = `${BELL_PART}/bolt`;
const F = FRAMES.get(BOLT);
const book: FrameBook = (name) => { const f = FRAMES.get(name); return f ? { wL: f.wL, hL: f.hL, ax: f.ax, ay: f.ay } : null; };
const bright = (): EffectSettings => ({ blood: true, brightness: 1 });
const R_BELL = settingNumber(BELL_PART_SETTING);
const TICKS = ticksOf(settingNumber('w_bell_hit_s'));
/** The bolt's paint (not its light) as the painter of index.ts lays it at a share of the strike's life: its size in lengths. */
function boltLaid(t: number, size = R_BELL): { sx: number; sy: number } {
  const out: { sx: number; sy: number }[] = [];
  const item = { kind: 'shape', id: 1, x: 7, y: 8, x2: 0, y2: 0, size, size2: 0, angle: 0, arc: 0, facing: 1, look: 'thunder_bell', form: 'base', t, value: 0, flags: 0 } as WorldItem;
  const sink: WorldSink = {
    now: 0,
    add: () => { throw new Error("the Bell's look lays no stand-in shape"); },
    picture: (frame, _x, _y, sx, sy, _rot, _tint, _alpha, _ax, _ay, add) => { if (frame === BOLT && add !== true) out.push({ sx: Math.abs(sx), sy: Math.abs(sy) }); },
  };
  bellBolt(book, bright, R_BELL, TICKS)(item, sink);
  if (out.length !== 1) throw new Error(`the bolt's paint is laid ${out.length} times at ${t}`);
  return out[0]!;
}
// The pack's frame is whole pixels: the packer rounds the cut to the nearest (pipeline/art/pack.mjs), so a frame may be
// drawn up to half a pixel larger than its file by that rounding alone, and by no more (as glaive.test.ts says it).
const ROUNDED = 0.5;
/** The pixels of 1 L in the sharpest window at a view of 1.00, and at the game's own start of the view. */
const PX_AT_ONE = sharpest().pxPerL;
const PX_AT_START = PX_AT_ONE / settingNumber('field_zoom_start');

describe("the Thunder Bell's bolt against its own file", () => {
  it('the pack makes a bolt of the part, and the painter lays it at the size the pack says of it in lengths, on the first tick of the strike and with the Area a knight starts with', () => {
    expect(F).toBeDefined();
    const p = boltLaid(0);
    expect(p.sx).toBeCloseTo(F!.wL, 9);
    expect(p.sy).toBeCloseTo(F!.hL, 9);
  });

  it('at a view of 1.00 in the sharpest window it is not drawn larger than its file (the view the packs are cut for)', () => {
    const p = boltLaid(0);
    expect(p.sx * PX_AT_ONE).toBeLessThanOrEqual(F!.wPx + ROUNDED);
    expect(p.sy * PX_AT_ONE).toBeLessThanOrEqual(F!.hPx + ROUNDED);
  });

  it('the game starts closer than the view the packs are cut for (so a part without the word of the closer cut is drawn larger than its file from the first tick of a run)', () => {
    expect(settingNumber('field_zoom_start')).toBeLessThan(1);
    expect(PX_AT_START).toBeGreaterThan(PX_AT_ONE);
  });

  it.fails('EXPECTED FAIL until fx-bell carries the word of the closer cut (the lead\'s ruling of the pack\'s bytes): the bolt is never drawn larger than the frame the pack makes of it, at the game\'s own start of the view (field_zoom_start) in the sharpest window, with the Area a knight starts with', () => {
    const p = boltLaid(0);
    expect(p.sx * PX_AT_START).toBeLessThanOrEqual(F!.wPx + ROUNDED);
    expect(p.sy * PX_AT_START).toBeLessThanOrEqual(F!.hPx + ROUNDED);
  });
});
