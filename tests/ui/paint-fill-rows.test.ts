// R68: a bar's fill is drawn by the register's row of its own part (`by_code`, kind ramp), not by a stand-in
// face. The kit's painter MEASURED the experience bar cyan-blue on the approved UI17-1 and UI18-1 (10:33 AM MT,
// Dec 3, 2026); the colour is the row's, read here by the part's name, and none is typed.
// Walks every carried file as the game composes it (the well given, src/ui/compose.ts option `well`) and tells,
// a track, which part its fills ask and whether the committed register draws that part by code.
import { describe, expect, it } from 'vitest';
import { compose } from '../../src/ui/compose';
import type { Item } from '../../src/ui/compose';
import { codeOf, COMMITTED, rampBands, wellOf, type Piece } from '../../src/ui/kit-register';
import type { LayoutFile } from '../../src/ui/layouts';
import { layoutWindow, referenceInsets, referenceSize } from '../../src/ui/window-rule';
import type { Family, Rect } from '../../src/ui/window-rule';
import { nameOf, words } from '../../src/ui/words';
import { everyElement, layoutsOf, screenFolders } from './fit/walk';

/** The time a walk of every carried file may take, in ms: a test's patience, not a number of the game. */
const WALK_MS = 60_000;

function composed(file: LayoutFile): { items: Item[]; scale: number } {
  const family = file.shape as Family;
  const ref = referenceSize(family);
  const win = { name: null, width: ref.width * ref.pxPerPt, height: ref.height * ref.pxPerPt, deviceScale: ref.pxPerPt, touch: family !== 'computer', insets: referenceInsets(family) };
  const well = (piece: Piece, rect: Rect): Rect => wellOf(COMMITTED, piece, rect);
  return { items: compose(file, layoutWindow(win), { overScene: false, words, nameOf, deviceScale: win.deviceScale, well }).items, scale: win.deviceScale };
}
const pieceOf = (item: Item | undefined): Piece | undefined => (item !== undefined && item.kind !== 'text' ? item.piece : undefined);

describe('a bar\'s fill is drawn by the register\'s row of its part (R68)', () => {
  it('in every carried file: a fill in the well of a track the kit has a picture of asks a part the register draws by code, and is drawn in its bands', () => {
    // track's part -> fill's part -> how many drawn fills
    const asked = new Map<string, Map<string, number>>();
    let drawn = 0, byRow = 0;
    for (const screen of screenFolders()) for (const { file, name } of layoutsOf(screen)) {
      const fillParts = new Set<string>(), trackParts = new Set<string>();
      for (const { el, outer } of everyElement(file)) {
        const track = outer[outer.length - 1];
        if (el.well !== true || el.part === undefined || track?.part === undefined) continue;
        fillParts.add(el.part);
        trackParts.add(track.part);
      }
      if (fillParts.size === 0) continue;
      const { items } = composed(file);
      let track: Item | undefined;
      for (const item of items) {
        const piece = pieceOf(item);
        if (piece === undefined) continue;
        if (trackParts.has(piece.part)) track = item;
        if (!fillParts.has(piece.part) || track === undefined) continue;
        const trackPiece = pieceOf(track)!;
        const of = asked.get(trackPiece.part) ?? new Map<string, number>();
        of.set(piece.part, (of.get(piece.part) ?? 0) + 1);
        asked.set(trackPiece.part, of);
        drawn += 1;
        const inner = wellOf(COMMITTED, trackPiece, track.rect);
        const hasWell = inner.width !== track.rect.width || inner.height !== track.rect.height;
        if (!hasWell) continue;
        // The track has its picture and its well: the fill in it is the register's own, or the bar is a stand-in.
        const code = codeOf(COMMITTED, piece);
        expect(code, `${screen}/${name}: ${piece.part} in ${trackPiece.part} is drawn by a row of the register`).not.toBeNull();
        expect(code!.row.kind, `${screen}/${name}: ${piece.part} is a ramp`).toBe('ramp');
        if (code!.row.kind !== 'ramp') continue;
        byRow += 1;
        if (item.rect.width <= 0 || item.rect.height <= 0) continue;
        // Its bands lie over the fill's own box, top to bottom with no gap.
        const bands = rampBands(code!.row, item.rect);
        expect(bands.length, `${screen}/${name}: ${piece.part} has a band`).toBeGreaterThan(0);
        expect(bands[0]!.rect.y).toBeCloseTo(item.rect.y);
        const last = bands[bands.length - 1]!.rect;
        expect(last.y + last.height).toBeCloseTo(item.rect.y + item.rect.height);
      }
    }
    const lines = [...asked.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([track, of]) => {
      const parts = [...of.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([part, n]) => {
        const row = COMMITTED.by_code?.[part];
        return `${part} ${n} (${row === undefined ? 'no row' : row.kind === 'ramp' ? `row ${row.top} to ${row.bottom}` : `row ${row.kind}`})`;
      });
      return `${track}: ${parts.join(', ')}`;
    });
    console.log(`fills by the register's rows: ${drawn} drawn fills in the carried files, ${byRow} in a well and drawn by their part's row; a track, its fills: ${lines.join('; ')}`);
    expect(drawn).toBeGreaterThan(0);
  }, WALK_MS);

  it('one track, one fill part where the kit has the track\'s picture: no bar is asked in two colours', () => {
    const asked = new Map<string, Set<string>>();
    for (const screen of screenFolders()) for (const { file } of layoutsOf(screen)) {
      for (const { el, outer } of everyElement(file)) {
        const track = outer[outer.length - 1];
        if (el.well !== true || el.part === undefined || track?.part === undefined) continue;
        if (COMMITTED.parts[track.part]?.well === undefined) continue;
        asked.set(track.part, (asked.get(track.part) ?? new Set<string>()).add(el.part));
      }
    }
    for (const [track, parts] of asked) {
      console.log(`fills by the register's rows: ${track} is asked with ${[...parts].sort().join(', ')}`);
      expect(parts.size, `${track} is asked with one fill part`).toBe(1);
    }
    expect(asked.size).toBeGreaterThan(0);
  });
});
