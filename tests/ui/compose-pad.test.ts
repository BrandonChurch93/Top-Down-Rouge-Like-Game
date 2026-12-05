// A word keeps the room its file gives it left and right (src/ui/compose.ts; research/round7/compose/SCHEMA.md
// l.135, `pad`): the strip GOLD of the Victory and the Defeat holds its word clear of the strip's rivets (Q8's
// sight, the lead's mail of Dec 3, 2026, 8:18 AM MT). Over every carried file: a word of an element with a
// `pad` lies inside the element's box less that room.
import './fit/limit-files';
import { describe, expect, it } from 'vitest';
import { compose } from '../../src/ui/compose';
import type { LayoutElement, LayoutFile } from '../../src/ui/layouts';
import { layoutWindow, referenceInsets, referenceSize } from '../../src/ui/window-rule';
import type { Family } from '../../src/ui/window-rule';
import { nameOf, words } from '../../src/ui/words';
import { layoutsOf, screenFolders } from './fit/walk';
import { patience } from './fit/patience';

const NEAR = 6; // digits a place in the window is held to
function composed(file: LayoutFile, family: Family) {
  const ref = referenceSize(family);
  const win = { name: null, width: ref.width * ref.pxPerPt, height: ref.height * ref.pxPerPt, deviceScale: ref.pxPerPt, touch: family !== 'computer', insets: referenceInsets(family) };
  const lay = layoutWindow(win);
  return { lay, made: compose(file, lay, { overScene: false, words, nameOf, deviceScale: win.deviceScale }) };
}
const sides = (el: LayoutElement): [number, number] => (Array.isArray(el.pad) ? [el.pad[0] ?? 0, el.pad[1] ?? el.pad[0] ?? 0] : [el.pad ?? 0, el.pad ?? 0]);
const wordOf = (el: LayoutElement): string | null => (el.text !== undefined ? el.text : el.text_key !== undefined ? words(el.text_key, el.vars) : el.name_id !== undefined ? nameOf(el.name_id) : null);

describe('the room a word keeps free left and right', () => {
  it('the strip GOLD of every carried file of the Victory and the Defeat, with and without its `pad`: the same box, narrower by the room on each side', () => {
    let strips = 0;
    for (const screen of ['victory', 'defeat']) for (const { file } of layoutsOf(screen)) {
      const strip = file.elements.find((el) => el.name === 'strip GOLD' && el.pad !== undefined && wordOf(el) !== null && el.size !== undefined && el.hidden !== true);
      if (strip === undefined) continue;
      strips += 1;
      const family = file.shape as Family;
      const bare = { ...file, elements: file.elements.map((el) => { if (el !== strip) return el; const { pad: _pad, ...rest } = el; void _pad; return rest; }) } as LayoutFile;
      const word = wordOf(strip)!;
      const text = (f: LayoutFile) => composed(f, family).made.items.find((item) => item.kind === 'text' && item.text === word)!;
      const [left, right] = sides(strip);
      expect(left + right).toBeGreaterThan(0);
      const k = composed(file, family).lay.pxPerUnit;
      const padded = text(file).rect, whole = text(bare).rect;
      expect(padded.x - whole.x).toBeCloseTo(left * k, NEAR);
      expect(whole.x + whole.width - (padded.x + padded.width)).toBeCloseTo(right * k, NEAR);
      expect(padded.y).toBe(whole.y);
      expect(padded.height).toBe(whole.height);
    }
    expect(strips).toBeGreaterThan(0);
  });
  it('over every carried file: a word with a `pad` on a screen\'s own element is no wider than its box less the room', () => {
    let seen = 0;
    for (const screen of screenFolders()) for (const { name, file } of layoutsOf(screen)) {
      const padded = file.elements.filter((el) => el.pad !== undefined && sides(el)[0] + sides(el)[1] > 0 && el.size !== undefined && el.hidden !== true && el.box !== undefined && wordOf(el) !== null);
      if (padded.length === 0) continue;
      const { made, lay } = composed(file, file.shape as Family);
      for (const el of padded) {
        const hits = made.items.filter((i) => i.kind === 'text' && i.text === wordOf(el));
        // A word shown twice on a screen is not told apart here; a word cut away is none.
        if (hits.length !== 1) continue;
        seen += 1;
        const limit = Math.max(0, (el.box![2]! - sides(el)[0] - sides(el)[1]) * lay.pxPerUnit);
        expect(hits[0]!.rect.width, `${screen}/${name} ${el.name}`).toBeLessThanOrEqual(limit + 1 / 10 ** NEAR);
      }
    }
    expect(seen).toBeGreaterThan(0);
    console.log(`compose-pad: ${seen} words of a screen's own elements keep a room`);
  }, patience('padEveryWord'));
});
