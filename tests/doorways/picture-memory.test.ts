// The ledger of picture memory (game-plan/STORES.md section 4, l.175): the file is current, no sheet is wider
// than the plan's side, the peak stands under the plan's danger line. The two numbers are the plan's, read by
// src/app/doorways/picture-memory.mjs from the plan's own sentence; this file types neither.
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { BASE, CHANNELS, LEDGER, groupOf, landCodes, ledgerText, measure, pictureSize, planLine, sum } from '../../src/app/doorways/picture-memory.mjs';

const root = resolve(__dirname, '..', '..');
const plan = planLine();
const codes = landCodes();
const pixel = CHANNELS.length;

/** A PNG's first bytes: the signature and an IHDR chunk that names a size. */
function pngHeader(width: number, height: number): Uint8Array {
  const bytes = new Uint8Array(33);
  bytes.set([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 13, 0x49, 0x48, 0x44, 0x52]);
  const view = new DataView(bytes.buffer);
  view.setUint32(16, width);
  view.setUint32(20, height);
  return bytes;
}

describe('the ledger of picture memory (game-plan/STORES.md section 4)', () => {
  it('M12.8: the ledger file is current, no sheet is wider than the plan\'s side, and the peak stands under the danger line', () => {
    const m = measure();
    expect(m.faults).toEqual([]);
    expect(existsSync(resolve(root, LEDGER)), `${LEDGER} exists`).toBe(true);
    expect(readFileSync(resolve(root, LEDGER), 'utf8'), `${LEDGER} is current (node src/app/doorways/picture-memory.mjs makes it)`).toBe(ledgerText(m));
    expect(m.peakBytes).toBeLessThan(plan.dangerBytes);
    for (const r of m.rows) expect(Math.max(r.width ?? Infinity, r.height ?? Infinity), r.file).toBeLessThanOrEqual(plan.sideMax);
  });

  it('reads the two numbers from the plan\'s own sentence', () => {
    const line = readFileSync(resolve(root, 'game-plan', 'STORES.md'), 'utf8').split('\n')[plan.line - 1]!;
    expect(line).toContain(`Sprite sheets are ${plan.sideMax} px a side at most`);
    expect(line).toContain(`danger line at about ${plan.dangerMb} MB`);
    expect(plan.dangerBytes).toBeGreaterThan(plan.dangerMb);
    expect(() => planLine('no such line')).toThrow();
  });

  it('reads a picture\'s size from its own header, and says so when it cannot', () => {
    expect(pictureSize(pngHeader(plan.sideMax, 2))).toEqual({ width: plan.sideMax, height: 2 });
    const gif = new Uint8Array(10);
    gif.set([...'GIF89a'].map((c) => c.charCodeAt(0)));
    new DataView(gif.buffer).setUint16(6, 3, true);
    new DataView(gif.buffer).setUint16(8, 5, true);
    expect(pictureSize(gif)).toEqual({ width: 3, height: 5 });
    expect(pictureSize(new Uint8Array(64))).toBeNull();
    const m = sum([{ group: BASE, file: 'unread.png', width: null, height: null, bytes: null }], plan, codes);
    expect(m.faults.join(' ')).toContain('unread.png');
  });

  it('refuses a sheet wider than the plan\'s side, on either side', () => {
    const wide = plan.sideMax + 1;
    for (const [width, height] of [[wide, 1], [1, wide]] as const) {
      const m = sum([{ group: BASE, file: 'wide.png', width, height, bytes: width * height * pixel }], plan, codes);
      expect(m.faults.length, `${width} by ${height}`).toBe(1);
    }
    const fits = sum([{ group: BASE, file: 'fits.png', width: plan.sideMax, height: plan.sideMax, bytes: plan.sideMax * plan.sideMax * pixel }], plan, codes);
    expect(fits.faults).toEqual([]);
  });

  it('counts the base and the heaviest land as the peak, for a land\'s sheets are released when it is left', () => {
    const [first, second] = codes as [string, string];
    const row = (group: string, file: string, bytes: number) => ({ group, file, width: 1, height: 1, bytes });
    const third = Math.floor(plan.dangerBytes / 3);
    const m = sum([row(BASE, 'kit.png', third), row(first, 'a.png', third), row(second, 'b.png', third + 1)], plan, codes);
    expect(m.peakBytes).toBe(third + third + 1);
    expect(m.peakLand).toBe(second);
    expect(m.faults, 'two lands that are never loaded together stand under the line').toEqual([]);
    const over = sum([row(BASE, 'kit.png', third), row(first, 'a.png', plan.dangerBytes - third)], plan, codes);
    expect(over.faults.length, 'the peak at the danger line is refused').toBe(1);
  });

  it('puts a picture with a land\'s code in its path to that land, and every other to the base', () => {
    const [first] = codes as [string];
    expect(groupOf(`lands/${first.toLowerCase()}/sheet-0.png`, codes)).toBe(first);
    expect(groupOf(`sheets/${first}_ground.webp`, codes)).toBe(first);
    expect(groupOf('kit/frame.png', codes)).toBe(BASE);
    expect(groupOf(`kit/${first}x.png`, codes)).toBe(BASE);
  });
});
