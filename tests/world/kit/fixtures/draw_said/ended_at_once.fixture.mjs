// KIT 190, a fixture: a file that draws before its rows as the kit's files do (tests/world/kit/ui_kit.lay.test.ts:
// one run of the tool in `beforeAll`, then the rows), by the kit's own helper (tests/world/kit/drawn.mjs), with a
// tool that ends at once (ends_at_once.mjs). Its rows are RED BY INTENT: it is ridden by no run but the one child
// tests/world/kit/ui_kit.draw_said.test.ts starts with the json reporter, which reads there why the draw ended.
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { beforeAll, describe, expect, it } from 'vitest';
import { drawBy, kept } from '../../drawn.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..', '..', '..', '..');
const TOOL = join('tests', 'world', 'kit', 'fixtures', 'draw_said', 'ends_at_once.mjs');
const draw = drawBy(TOOL, ROOT);

describe('a file that draws before its rows, and whose draw ends at once', () => {
  const drawn = kept(async () => { await draw(['--out', 'nowhere', 'a_moment']); });
  beforeAll(drawn.before);

  it('a first row', () => {
    drawn.said();
    expect(1).toBe(1);
  });

  it('a second row', () => {
    drawn.said();
    expect(1).toBe(1);
  });
});
