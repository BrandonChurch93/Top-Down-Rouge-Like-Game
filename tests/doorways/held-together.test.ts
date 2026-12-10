// The ledger of picture memory counts as its peak the base and the HEAVIER of the menus' pictures and a land's
// (game-plan/STORES.md section 4, l.175; the lead's ruling of the two holds, Dec 3, 2026): never both. The
// stand-in check reads, at every frame the played page paints, how many pictures of the menus' own sizes and of
// a land's own sizes are held, and judges them by the two functions held here (tests/doorways/held-together.mjs).
// This file holds the judging itself, on made rows: a page that holds both at one frame is told, with the frame.
import { describe, expect, it } from 'vitest';
import { heldTogether, ofLands, ownSizes } from './held-together.mjs';

// The file's own patience (no number of the game; the lead's rule of Dec 4, 2026, 1:22 AM MT: none stands on
// the runner's default).
const OWN_MS = 60_000;

const frame = (menus: number, land: number, laid = 'a/b') => ({ t: 0, laid, menus, land });

describe('the frames at which the menus\' pictures and a land\'s are held together', () => {
  it('a frame that holds some of each is told; a frame that holds one of the two, or neither, is not', () => {
    const rows = [frame(3, 0), frame(0, 2), frame(0, 0), frame(1, 1, 'main_menu/main_menu'), frame(4, 2, 'hud/hud_wave')];
    expect(heldTogether(rows)).toEqual([rows[3], rows[4]]);
    expect(heldTogether(rows.slice(0, 3))).toEqual([]);
    expect(heldTogether([])).toEqual([]);
  }, OWN_MS);

  it('a frame that was not counted (no number for one of the two) is refused aloud, not passed as holding none', () => {
    expect(() => heldTogether([{ t: 0, laid: 'a/b', menus: 1 } as never])).toThrow('land');
    expect(() => heldTogether([{ t: 0, laid: 'a/b', land: Number.NaN, menus: 0 }])).toThrow('land');
    expect(() => heldTogether([{ t: 0, laid: 'a/b', land: 1 } as never])).toThrow('menus');
  }, OWN_MS);

  it('the sizes a group\'s pictures alone have: a size another group\'s picture has too tells nothing and is left out', () => {
    const rows = [
      { group: 'base', size: '10x10' }, { group: 'base', size: '20x20' },
      { group: 'menus', size: '20x20' }, { group: 'menus', size: '30x30' }, { group: 'menus', size: '30x30' },
      { group: 'LA1', size: '40x40' }, { group: 'LA2', size: '40x40' }, { group: 'LA2', size: '10x10' },
    ];
    expect(ownSizes(rows, (g) => g === 'menus')).toEqual(['30x30']);
    // The lands together: a size two lands share is still a land's alone; one the base has too is not.
    expect(ownSizes(rows, (g) => g !== 'base' && g !== 'menus')).toEqual(['40x40']);
    expect(ownSizes(rows, (g) => g === 'none')).toEqual([]);
  }, OWN_MS);

  it('a land\'s group is one named by a land\'s code: the groups of the words over and asked are no land\'s, though they are neither the base nor the menus', () => {
    const rows = [
      { group: 'base', size: '10x10' }, { group: 'menus', size: '30x30' },
      { group: 'over', size: '50x50' }, { group: 'asked', size: '60x60' },
      { group: 'LA1', size: '40x40' }, { group: 'LA2', size: '40x40' },
    ];
    const ofLand = ofLands(['LA1', 'LA2', 'LA3']);
    expect(['base', 'menus', 'over', 'asked', 'LA1', 'LA2', 'LA3', 'la1'].filter(ofLand)).toEqual(['LA1', 'LA2', 'LA3']);
    // So a picture marked over or asked, held with the menus, is never counted as a land's held with them.
    expect(ownSizes(rows, ofLand)).toEqual(['40x40']);
    expect(ownSizes(rows, (g) => g !== 'base' && g !== 'menus'), 'the reading before: every group but two').toEqual(['50x50', '60x60', '40x40']);
  }, OWN_MS);
});
