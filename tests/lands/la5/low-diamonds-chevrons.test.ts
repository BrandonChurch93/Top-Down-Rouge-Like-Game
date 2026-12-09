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
// The build: the two cuts of F4 are laid with no mark of their own, so they print as a plain lane.
// THE CURE IS THE LAND 5 TEAM'S OWN (src/sim/boss/lords/sovereign.ts), with one line of the contract's
// builder: the writers of 'chevrons' named in src/sim/contract/types.ts gain that file.
//
// CARRIED AS AN EXPECTED FAIL (the lead's rule R47 by his mail ld5a of Dec 9, 2026, 3:42 PM MT: "a land head
// rides a round only green. Each difference is an expected fail (it.fails) named EXPECTED FAIL Dn (plan
// lines; whose cure it is): what it holds ...; each place has its row in tests/tools/skips.list.ts in the
// same sha ... The owner of the cure takes mark and row out in the sha of the cure"). It fails for its own
// reason: it asserts what the plan asks. TO LIFT IT: write `it` for `it.fails`, take EXPECTED FAIL and its
// brackets out of the name, and take its row out of the kept list; once the cure holds, vitest reds the
// expected fail until that is done.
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
  it.fails('EXPECTED FAIL D3 (game-plan/ENEMIES-lords.md l.420; the cure is the Land 5 team\'s, lords_builder): each of the two cuts of the tell carries the mark of the kind chevrons', () => {
    const f = lordFixture({ land: LAND, rider: false });
    enter(f);
    toTell(f, 'F4', () => rideTo(f, f.state.boss!.ring!));
    const cuts = hazards(f);
    expect(cuts.length).toBeGreaterThan(0);
    for (const h of cuts) expect(h).toMatchObject({ phase: 'tell', attack: CARD });
    expect(cuts.map((h) => h.mark?.kind)).toEqual(cuts.map(() => WORD));
  });
});
