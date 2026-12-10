// The Warlord's neutral trails (WarlordSeams.marksOf, the bag's `trails`; boss-cards/LA4-scorched-wastes.md
// l.157 "two paired neutral tan sand-ripple trails race inward from the ring wall", l.160 "never deals damage
// from the sand trails"): a trail is kept for the picture and hurts nothing, so it may be ANY shape of the
// contract (HazardShape: a box, a holed shape), not the four first shapes alone. The mapper's row O895
// (Dec 4, 2026, 5:15 AM MT), open since SIGNS A's Outrider Fork test reads a trail as a HazardShape
// (010adfbf, on main). The red of this file is tsc's: a box and a holed shape are no `Shape`.
// No number of the game is typed here: the test's lengths are stand-ins of its own.
import { describe, expect, it, vi } from 'vitest';
// THE TIME LIMIT of every test of this file, in milliseconds: a named number of the file's own (the lead's
// rule 1 of Dec 4, 2026, 1:22 AM MT). Its ground: a test rides a fixture, well under a second alone.
const FILE_MS = 60_000;
vi.setConfig({ testTimeout: FILE_MS });
import { shapeBox, shapeHoled } from '../../../src/sim/contract/index';
import type { HazardShape } from '../../../src/sim/contract/index';
import type { Frame, Role } from '../../../src/sim/boss/role';
import { warlord, warlordOwn } from '../../../src/sim/boss/warlord';
import type { WarlordSeams } from '../../../src/sim/boss/warlord';
import { fightOf, roleFixture, untilPhase } from './role-helpers';

/** The test's own length and time: stand-ins, no number of the game. */
const R = 3 / 8;
const TRAIL_S = 1 / 4;

const war = (seams: WarlordSeams) => (frame: Frame): Role => warlord(frame, [{ land: fightOf('Warlord', false).land, role: 'Warlord', name: 'a test', key: 'test', seams }]);

describe('the Warlord\'s neutral trails are any shape of the contract (row O895)', () => {
  it('a box and a holed shape handed by marksOf are kept in the bag as handed, plain values, and no hazard is laid of them', () => {
    let trails: HazardShape[] = [];
    const f = roleFixture(war({
      marksOf: (_s, _c, fight) => {
        const ring = fight.ring!;
        const box = shapeBox(ring.x - ring.r, ring.y, ring.x, ring.y, R);
        const whole = shapeBox(ring.x + ring.r, ring.y, ring.x, ring.y, R);
        trails = [box, shapeHoled(whole, shapeBox(ring.x + ring.r / 2, ring.y, ring.x + ring.r / 4, ring.y, R))];
        return { marks: [{ x: ring.x - ring.r, y: ring.y }, { x: ring.x + ring.r, y: ring.y }], neutral: trails, trailS: TRAIL_S };
      },
    }), 'Warlord');
    untilPhase(f, 'tell', 'call');
    const kept = warlordOwn(f.fight).trails;
    expect(trails.map((t) => t.kind)).toEqual(['box', 'holed']);
    expect(kept).not.toBeNull();
    expect(kept!.shapes).toEqual(trails);
    expect(kept!.until - kept!.from).toBe(f.ctx.ticks(TRAIL_S));
    // Plain values: a copy of the bag by JSON is the same, so a checkpoint holds it.
    expect(JSON.parse(JSON.stringify(kept))).toEqual(kept);
    // They never hurt (l.160): no hazard carries a trail's shape.
    expect(f.state.hazards.filter((h) => trails.some((t) => JSON.stringify(t) === JSON.stringify(h.shape)))).toEqual([]);
  });
});
