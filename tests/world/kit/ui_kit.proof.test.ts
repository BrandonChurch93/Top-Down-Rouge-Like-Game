// The kit's sheet of cuts (assets-src/ui-kit/proof_cuts.py): a cut is the part's own box and nothing else.
//
// Why (the lead's finding of Dec 3, 2026, 11:02 AM MT, and his order of 11:14 AM MT: "Say in KIT 6 rev 4 which
// test goes red if a cut keeps ground again"): until rev 4 a cut kept 6 px of the page round the part, and the
// gold inner line of the panel a button stands in read on the sheet as a yellow tick outside the button's corner.
//
// Two tests. The first reads the cutter's own lines and runs everywhere. The second runs the cutter on a made
// page where python3 with Pillow answers (the sheets are made with them), and counts the page's pixels in the cut.
import { spawnSync } from 'node:child_process';
import { mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterAll, describe, expect, it } from 'vitest';
import { decodePng, encodePng } from '../../../pipeline/art/lib/png.mjs';
import { ROOT, SRC } from '../../../pipeline/art/ui_kit.mjs';

/** Every test of this file reads the built kit, a carried file or decodes pictures: a named limit of its own in ms,
 * not the runner's (the lead's rule of Dec 4, 2026, 1:22 AM MT: "at least 60,000 for one that reads a pack, a carried
 * file or decodes pictures; none stands on vitest's own 5,000"). tests/world/kit/ui_kit.test.ts holds that every
 * suite of the kit's tests names it. */
const READS_MS = 60_000;

const CUTTER = join(ROOT, SRC, 'proof_cuts.py');
const WORK = join(ROOT, 'out/work/kit-proof-vitest');
const pillow = spawnSync('python3', ['-c', 'import PIL'], { encoding: 'utf8' }).status === 0;

afterAll(() => rmSync(WORK, { recursive: true, force: true }));

describe('the sheet of cuts keeps no ground of the page round a part', { timeout: READS_MS }, () => {
  it('cuts by the part\'s box alone: the cutter\'s one margin is nothing, and the cut\'s four sides take no other', () => {
    const text = readFileSync(CUTTER, 'utf8');
    const margins = [...text.matchAll(/^MARGIN\s*=\s*(.+?)\s*(#.*)?$/gm)].map((m) => m[1]);
    expect(margins).toEqual(['0']);
    // No other line sets it (as one name of several, or again).
    expect([...text.matchAll(/\bMARGIN\b[^\n]*=[^=\n]/g)].length).toBe(1);
    const crop = text.split('\n').filter((l) => l.includes('still.crop('));
    expect(crop.length).toBe(1);
    expect(crop[0]!.replaceAll(' ', '')).toContain('still.crop((round(x)-MARGIN,round(y)-MARGIN,round(x+w)+MARGIN,round(y+h)+MARGIN))');
  });

  it.runIf(pillow)('cut out of a made page, a part holds every pixel of its box and not one of the page beside it', () => {
    // A page of one colour with one part of another on it; the part's box is the layout's, in the page's own px.
    const page = { w: 200, h: 100 }, box = [40, 30, 60, 20] as const;
    const ground = [200, 0, 200], part = [0, 200, 0];
    const data = new Uint8Array(page.w * page.h * 4);
    for (let y = 0; y < page.h; y++) for (let x = 0; x < page.w; x++) {
      const inside = x >= box[0] && x < box[0] + box[2] && y >= box[1] && y < box[1] + box[3];
      data.set([...(inside ? part : ground), 255], (y * page.w + x) * 4);
    }
    rmSync(WORK, { recursive: true, force: true });
    mkdirSync(WORK, { recursive: true });
    writeFileSync(join(WORK, 'page.png'), encodePng({ width: page.w, height: page.h, data }));
    writeFileSync(join(WORK, 'layout.json'), JSON.stringify({ screen: 'made', elements: [{ box: [0, 0, page.w, page.h], children: [{ part: 'plate.made', box }] }] }));
    const ran = spawnSync('python3', [CUTTER, '--out', WORK, 'a made page', '1c', join(WORK, 'page.png'), join(WORK, 'layout.json'), 'the part', 'plate.made=cut'], { encoding: 'utf8' });
    expect(ran.status, ran.stderr).toBe(0);
    const sheets = readdirSync(WORK).filter((f) => f.startsWith('Dusk Knight - a made page - '));
    expect(sheets.length).toBe(1);
    const sheet = decodePng(readFileSync(join(WORK, sheets[0]!)), sheets[0]);
    let ofGround = 0, ofPart = 0;
    for (let i = 0; i < sheet.data.length; i += 4) {
      const is = (c: number[]) => sheet.data[i] === c[0] && sheet.data[i + 1] === c[1] && sheet.data[i + 2] === c[2];
      if (is(ground)) ofGround++;
      if (is(part)) ofPart++;
    }
    expect(ofGround).toBe(0);
    expect(ofPart).toBe(box[2] * box[3]);
  });
});
