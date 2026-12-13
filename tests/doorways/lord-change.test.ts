// A LORD'S VICTORY IS A SECOND TEST OF THE CHANGE OF LEVEL (the lead's ruling of Dec 5, 2026, 9:52 AM MT: "a
// lord's Victory is a second test AFTER T48"). The first test rides a stored won ride of a land's first
// level, whose Victory offers Next. A lord's level is the land's heaviest by pipeline/art/LEVELS.tsv, the
// level the ledger's row counts, and its Victory offers no Next (game-plan/GAME-PLAN-exact-rules.md l.89, F6:
// the main button reads CONTINUE "on every lord's level, where it never opens a level"; "Victory Retry opens
// Loadout on the same level"): by Retry the same level's list is loaded again, by Continue the land is left
// for the World map. The played check (tests/doorways/picture-memory-check.mjs) makes
// that ride and rides both roads; this file holds the judging on made loaders, red first, both ends of each
// clause (tests/doorways/level-held.mjs: `leaveFaults`, `lordLevels`; `changeFaults` judges Retry and is held
// by tests/doorways/level-row.test.ts). No name and no number of the game is typed here.
import { describe, expect, it } from 'vitest';
import { landCodes } from '../../src/app/doorways/picture-memory.mjs';
import { CHANGE } from './level-change.mjs';
import { changeFaults, leaveFaults, lordLevels } from './level-held.mjs';

// The file's own patience (the lead's rule of T37: none stands on the runner's own; this file reads the data's lands by name).
const READ_MS = 60_000;
const [first, second] = landCodes() as [string, string];

describe('a lord\'s Victory: the roads out of the land\'s heaviest level', () => {
  const from = { level: `${first}.3`, heldBytes: 500, landBytes: 260 };
  // The game's loader: Victory holds its own pictures beside the land (320 where the ride held 240); the land
  // is let go at the press; the World map holds 190.
  const left = [{ at: 'victory', heldBytes: 580, landBytes: 260 }, { at: 'pressed', heldBytes: 580, landBytes: 260 }, { at: 'map 1', heldBytes: 190, landBytes: 0 }, { at: 'map 2', heldBytes: 190, landBytes: 0 }];

  it('by Continue the land is let go: a loader that keeps the land\'s sheets under the map is a fault by name, one that lets them go passes', () => {
    expect(leaveFaults({ from, samples: left, peakBytes: 580, grainBytes: 0 })).toEqual([]);
    // ONE END: a made-up loader that keeps the land under the map.
    const kept = [left[0]!, left[1]!, { at: 'map 1', heldBytes: 450, landBytes: 260 }, { at: 'map 2', heldBytes: 450, landBytes: 260 }];
    const faults = leaveFaults({ from, samples: kept, peakBytes: 580, grainBytes: 0 });
    expect(faults).toHaveLength(1);
    expect(faults[0]).toMatch(new RegExp(`^from ${first}\\.3 out of its land: at map 2, the last picture read, the land's own sheets still hold 260 bytes: the land is not let go`));
    // A part of it kept is kept: one sheet of 40.
    expect(leaveFaults({ from, samples: [left[0]!, left[1]!, { at: 'map 1', heldBytes: 230, landBytes: 40 }], peakBytes: 580, grainBytes: 0 })).toHaveLength(1);
    // The land let go a picture late (held at the first picture of the map, gone at the second) passes: the clause is the last picture's.
    expect(leaveFaults({ from, samples: [left[0]!, left[1]!, { at: 'map 1', heldBytes: 450, landBytes: 260 }, left[3]!], peakBytes: 580, grainBytes: 0 })).toEqual([]);
  }, READ_MS);

  it('by Continue nothing is held twice: a loader that loads the land again before it lets it go fails, at a picture and between two; one picture of the window\'s own size between two passes', () => {
    // At a picture: the land's sheets weigh twice the level's list.
    const twice = [left[0]!, { at: 'pressed', heldBytes: 840, landBytes: 520 }, left[2]!, left[3]!];
    const at = leaveFaults({ from, samples: twice, peakBytes: 840, grainBytes: 0 });
    expect(at).toHaveLength(2);
    expect(at[0]).toMatch(/at pressed the land's own sheets hold 520 bytes, more than the level's list \(260\)/);
    expect(at[1]).toMatch(/the page's peak through it, 840 bytes, passes the most held beside the land at a picture \(320 bytes, at victory\) with the level's list \(260 bytes\): 580 bytes/);
    // Between two pictures: the peak alone sees it.
    const between = leaveFaults({ from, samples: left, peakBytes: 840, grainBytes: 0 });
    expect(between).toHaveLength(1);
    expect(between[0]).toMatch(/the page's peak through it, 840 bytes/);
    // THE OTHER END: the peak is Victory's own; and a grain over it is no fault, a byte over the grain is.
    expect(leaveFaults({ from, samples: left, peakBytes: 585, grainBytes: 5 })).toEqual([]);
    expect(leaveFaults({ from, samples: left, peakBytes: 586, grainBytes: 5 })).toHaveLength(1);
  }, READ_MS);

  it('by Continue, read at every texture made: a Victory that makes its own things before it gives back the ride\'s inside one picture holds no list twice; a land loaded again between two pictures is a fault by name', () => {
    // The trial of T64 (Dec 10, 2026; tests/doorways/level-row.test.ts tells it): the lord's Victory shows 440
    // where the ride held 500, and the page's whole peak stood at 530 inside its first picture.
    const swap = [{ at: 'victory', heldBytes: 440, landBytes: 260 }, { at: 'pressed', heldBytes: 440, landBytes: 260 }, { at: 'map 1', heldBytes: 190, landBytes: 0 }, { at: 'map 2', heldBytes: 190, landBytes: 0 }];
    // The clause as it stood, the whole peak against the pictures: a fault that names a list held twice.
    expect(leaveFaults({ from, samples: swap, peakBytes: 530, grainBytes: 0 })[0]).toMatch(/the list was held twice between two pictures/);
    // ONE END: the land's own sheets, read at every texture made, never weighed more than the list.
    expect(leaveFaults({ from, samples: swap, peakBytes: 530, grainBytes: 0, landPeakBytes: 260, landLeastBytes: 0, landPeakAt: 'the ride left' })).toEqual([]);
    // THE OTHER END: loaded again before it is let go, between the press and the map's first picture.
    const twice = leaveFaults({ from, samples: swap, peakBytes: 530, grainBytes: 0, landPeakBytes: 520, landLeastBytes: 0, landPeakAt: 'pressed' });
    expect(twice).toHaveLength(1);
    expect(twice[0]).toMatch(new RegExp(`^from ${first}\\.3 out of its land: between two pictures \\(after pressed\\) the land's own sheets held 520 bytes, more than the level's list \\(260\\): the list was held twice`));
    // The land not let go is still the last picture's fault, with the reading or without it.
    expect(leaveFaults({ from, samples: [swap[0]!, swap[1]!, { at: 'map 1', heldBytes: 450, landBytes: 260 }], peakBytes: 530, grainBytes: 0, landPeakBytes: 260, landLeastBytes: 260, landPeakAt: 'the ride left' })[0]).toMatch(/the land is not let go/);
    // What is not read is no pass.
    expect(leaveFaults({ from, samples: swap, peakBytes: 530, grainBytes: 0, landPeakBytes: 260, landLeastBytes: 260, landPeakAt: 'the ride left' })[0]).toMatch(/the reading at every texture made saw at the least 260 bytes of the land's own sheets, more than a picture shows \(0\): nothing is judged/);
  }, READ_MS);

  it('what was not ridden or cannot be told is no pass', () => {
    expect(leaveFaults({ from, samples: [], peakBytes: 580, grainBytes: 0 })[0]).toMatch(/no picture/);
    expect(leaveFaults({ from: { ...from, landBytes: 0 }, samples: left, peakBytes: 580, grainBytes: 0 })[0]).toMatch(/holds nothing of its land/);
    // A list lighter than what is held beside the land differs across the pictures (320 less 190) hides a second list: by name.
    const light = { level: `${first}.3`, heldBytes: 340, landBytes: 100 };
    const blind = leaveFaults({ from: light, samples: [{ at: 'victory', heldBytes: 420, landBytes: 100 }, { at: 'map 1', heldBytes: 190, landBytes: 0 }], peakBytes: 420, grainBytes: 0 });
    expect(blind).toHaveLength(1);
    expect(blind[0]).toMatch(/cannot tell a second list/);
  }, READ_MS);

  it('by Retry the same list is loaded again and nothing of it is held twice (the first test\'s judging, on the lord\'s level)', () => {
    const again = { level: from.level, heldBytes: 500, landBytes: 260 };
    const road = [left[0]!, { at: 'loadout', heldBytes: 150, landBytes: 0 }, { at: 'ride', heldBytes: 500, landBytes: 260 }];
    expect(changeFaults({ from, to: again, samples: road, peakBytes: 580, grainBytes: 0 })).toEqual([]);
    // The list held twice between two pictures: the Loadout's 150 and both.
    expect(changeFaults({ from, to: again, samples: road, peakBytes: 150 + 260 + 260, grainBytes: 0 })).toHaveLength(1);
  }, READ_MS);

  it('the lord\'s level of a land is told by the data\'s own word, among the levels the table names; a land with none has none', () => {
    const table = new Map([[`${first}.1`, { bytes: 50 }], [`${first}.2`, { bytes: 70 }], [`${first}.3`, { bytes: 260 }], [`${second}.1`, { bytes: 30 }]]);
    const lord = (level: string) => level === `${first}.3` || level === `${second}.9`;
    expect(lordLevels(table, first, lord)).toEqual([`${first}.3`]);
    // The second land's lord's level is not in the table: nothing of it is ridden, and that is said by an empty list.
    expect(lordLevels(table, second, lord)).toEqual([]);
    expect(lordLevels(null, first, lord)).toEqual([]);
    // A land's code that begins another's is not taken for it.
    expect(lordLevels(new Map([[`${first}0.3`, { bytes: 1 }]]), first, () => true)).toEqual([]);
  }, READ_MS);

  it('the doors of the road are the game\'s own controls, by their ids', () => {
    expect(CHANGE.continue).toBe('run.victory.continue');
    expect(CHANGE.retry).toBe('run.result.retry');
  }, READ_MS);
});
