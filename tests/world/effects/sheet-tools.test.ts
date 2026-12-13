// THE SHEETS' OWN TOOLS HAND THE PACKER A NUMBER (the sheets builder's mail of Dec 10, 2026, 9:27 PM MT: from his
// head a7b79f16 `buildPart` of pipeline/art/pack.mjs throws on a target that is no number above 0, and
// assets-src/fx-horn/shatter_laid.mjs l.20 handed it `sharpest()` whole, the window's words, where every other
// caller hands `sharpest().pxPerL`). A reading of the text of my own tools: nothing is packed here.
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { ROOT } from '../../../pipeline/art/pack.mjs';

const SRC = join(ROOT as string, 'assets-src');
/** A call of `buildPart` whose target is `sharpest()` whole: the closing bracket of the call follows it at once. */
const WHOLE = /buildPart\([^()]*,\s*sharpest\(\)\s*\)/;

describe('the sheets\' tools of the effects hand the packer its px a L, never the window\'s words whole', () => {
  it('no tool under assets-src/fx-* calls buildPart with sharpest() whole', () => {
    const tools: string[] = [];
    for (const folder of readdirSync(SRC).filter((f) => f.startsWith('fx-')).sort()) {
      for (const file of readdirSync(join(SRC, folder)).filter((f) => f.endsWith('.mjs') || f.endsWith('.py')).sort()) tools.push(join(folder, file));
    }
    expect(tools.length).toBeGreaterThan(0);
    expect(tools).toContain(join('fx-horn', 'shatter_laid.mjs'));
    const whole = tools.filter((t) => WHOLE.test(readFileSync(join(SRC, t), 'utf8')));
    expect(whole).toEqual([]);
  });
});
