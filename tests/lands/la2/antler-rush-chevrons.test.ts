// LAND 2, a difference of the build from the plan, D7 (the keeper's row O2439, the other half of row O2260):
// THE LANE OF W1 ANTLER RUSH CARRIES THE WORD CHEVRONS.
//
// The plan: game-plan/ENEMIES-lords.md l.142, W1 Antler Rush, The Horned Warden, Tell: "Charge lane, 1.30 s.
// Paired fork-shaped chevrons run inside a 1.8 L strip. In the last 1.25 L the strip flares into a fork ...".
// The contract's word for such a lane is 'chevrons' (src/sim/contract/types.ts, DANGER_MARK_KINDS: "a lane
// whose tell is the plan's way A, travelling chevrons"; game-plan/ENEMIES-behaviours.md l.48, "Chevrons point
// along the attack path and reach the far rim at release"). The lead's ruling (his mail to the keeper of the
// list of Dec 9, 2026, 5:46 AM MT, STATED by the keeper's row O2260): "the list of lanes that carry the word
// chevrons grows by a lane whose own card words chevrons: ENEMIES-lords.md l.142 (W1 Antler Rush) and l.420
// (F4 Low Diamonds) YES, owner of the word the lords builder, each waits on its lands turn". Land 5's half is
// cured by its team (tests/lands/la5/low-diamonds-chevrons.test.ts on agent/land-5); Land 2's turn is this.
//
// The build as it stood (held red at 512aad2c, an expected fail D7 with its row): the strip and the two tips
// of the fork were laid with the word 'lane' (src/sim/boss/lords/warden.ts, antlerRush), so they printed as a
// plain lane.
// PICK (l.142 names the chevrons "inside a 1.8 L strip" and the fork as the strip's own flare; ENEMIES-
// behaviours.md l.48, the chevrons "reach the far rim at release"): every mark of the lane carries the word,
// the strip and the two tips of its fork, since the fork is the lane's far end and a lane the wall cuts to
// its fork alone is still the card's lane. To undo: ask the word of the mark whose `own.part` is the strip.
// CURED (Dec 9, 2026, the Land 2 team): the three marks are laid with the word 'chevrons'. The lord's file is
// the team's of his land (the lead's ld5b, as the lords' builder gives it in his mail of 6:04 PM MT, STATED);
// the word of W1 in tests/sim/boss/lords/lane-marks.test.ts is lent by the lords' builder by name in the same
// mail. The clause below is a plain test again and its row is out of the kept list (the lead's R47). The
// line of the contract that names the word's writers is the contract's builder's to grow by that file
// (asked of him in one line; no test asks every writer of that line).
//
// The fight is the lords' own fixture (tests/sim/boss/lords/helpers.ts), as the card's own tests lay it
// (tests/sim/boss/lords/warden-cards.test.ts, "W1 Antler Rush"). No number of the game is typed.
import { describe, expect, it } from 'vitest';
import { enter, hazards, lordFixture, rideTo } from '../../sim/boss/lords/helpers';
import { toTell } from '../../sim/boss/lords/lord-suite';

/**
 * The time limit of the test, in the machine's milliseconds: a limit of the test's own and no number of the
 * game (the lead's rule of Dec 4, 2026: none stands on vitest's own). PICK (no line of the plan; the lords'
 * fixture is a bed and no real loop): the least the rule names for a reader.
 */
const LIMIT_MS = 60_000;

/** The land of the lord: his place in the order of the lands, not a number of the game's balance. */
const LAND = 2;
const CARD = 'Antler Rush';
/** The contract's word for a lane whose tell is travelling chevrons. */
const WORD = 'chevrons';

describe('Land 2: W1 Antler Rush prints chevrons (ENEMIES-lords.md l.142; the keeper\'s row O2439)', () => {
  it('every mark of the lane of the tell, the strip and the two tips of its fork, carries the mark of the kind chevrons', { timeout: LIMIT_MS }, () => {
    const f = lordFixture({ land: LAND, rider: false });
    enter(f);
    toTell(f, 'W1', () => rideTo(f, f.state.boss!.ring!));
    const marks = hazards(f);
    expect(marks.length).toBeGreaterThan(0);
    for (const h of marks) expect(h).toMatchObject({ phase: 'tell', attack: CARD });
    expect(marks.map((h) => h.mark?.kind)).toEqual(marks.map(() => WORD));
  });
});
