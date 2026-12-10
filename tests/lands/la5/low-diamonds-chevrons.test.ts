// LAND 5, a difference of the build from the plan: THE TWO LANES OF F4 LOW DIAMONDS CARRY THE WORD CHEVRONS.
//
// The plan: game-plan/ENEMIES-lords.md l.420, F4 Low Diamonds, The Winter Sovereign, Tell: "Two diverging
// Charge lanes, 0.98 s. FX6-2 chevrons chase along the snow cuts." The contract's word for such a lane is
// 'chevrons' (src/sim/contract/types.ts, DANGER_MARK_KINDS: "a lane whose tell is the plan's way A,
// travelling chevrons"). The lead's ruling (his mail to the keeper of the list of Dec 9, 2026, 5:46 AM MT,
// STATED by the keeper's row O2260): "the list of lanes that carry the word chevrons grows by a lane whose
// own card words chevrons: ENEMIES-lords.md l.142 (W1 Antler Rush) and l.420 (F4 Low Diamonds) YES, owner
// of the word the lords builder, each waits on its lands turn". Land 5's turn is this piece.
//
// The build as it stood (held red at b9dffb18): the two cuts of F4 were laid with the word 'lane', so they
// printed as a plain lane.
// THE CURE IS THE LAND 5 TEAM'S OWN (src/sim/boss/lords/sovereign.ts), with one line of the contract's
// builder: the writers of 'chevrons' named in src/sim/contract/types.ts gain that file.
//
// CURED (Dec 9, 2026, the Land 5 team, over the boss builder's head named for round B, fac5da5b, merged under
// its line by the lead's ld5b): the two cuts are laid with the word 'chevrons' (src/sim/boss/lords/
// sovereign.ts, lowDiamonds). The clause below is a plain test again and its row is out of the kept list
// (the lead's R47). The line of the contract that names the word's writers is the contract's builder's to
// grow by that file (asked of him in one line).
//
// The fight is the lords' own fixture (tests/sim/boss/lords/helpers.ts), as the card's own tests lay it
// (tests/sim/boss/lords/sovereign-cards.test.ts, "F4 Low Diamonds"). No number of the game is typed.
import { describe, expect, it } from 'vitest';
import { enter, hazards, lordFixture, rideTo } from '../../sim/boss/lords/helpers';
import { toTell } from '../../sim/boss/lords/lord-suite';

/** The land of the lord: his place in the order of the lands, not a number of the game's balance. */
const LAND = 5;
const CARD = 'Low Diamonds';
/** The contract's word for a lane whose tell is travelling chevrons. */
const WORD = 'chevrons';

describe('Land 5: F4 Low Diamonds prints chevrons (ENEMIES-lords.md l.420; the keeper\'s row O2260)', () => {
  it('each of the two cuts of the tell carries the mark of the kind chevrons', () => {
    const f = lordFixture({ land: LAND, rider: false });
    enter(f);
    toTell(f, 'F4', () => rideTo(f, f.state.boss!.ring!));
    const cuts = hazards(f);
    expect(cuts.length).toBeGreaterThan(0);
    for (const h of cuts) expect(h).toMatchObject({ phase: 'tell', attack: CARD });
    expect(cuts.map((h) => h.mark?.kind)).toEqual(cuts.map(() => WORD));
  });
});
