// THE PAIRS OF DRAUGHTS THE ASHEN MONARCH'S LAST DRAUGHT TRIES (src/sim/boss/lords/monarch.ts, A7), held after
// the sweep of the file (Dec 11, 2026, 11:12 AM MT; the lead's order ld9). With the second try left out, and with
// the tries stopped one step short of the far side, the whole of tests/sim/boss/lords stayed green: every
// test's first try was a legal one. Which try is legal is the way-out check's (late.ts, firstLegal), held by
// its own tests; here that one name is the test's own (a mock: it answers the try the test names), the rest
// of late.ts its own, and the tries are read from what the card then lays.
// The bearing, the place and the hair are the test's own. No number of the game is typed.
import { describe, expect, it, vi } from 'vitest';
import type { Hazard, Vec } from '../../../../src/sim/contract/index';
import { byName } from '../../../../src/sim/boss/lords/by-name';
import { laid, lordOf, lordOwn, spend } from '../../../../src/sim/boss/lords/frame';
import type { CardCtx, LordCard } from '../../../../src/sim/boss/lords/frame';
import { TURN, along, rad, wrap } from '../../../../src/sim/boss/lords/geometry';
import { lordKit } from '../../../../src/sim/boss/lords/index';
import { MONARCH_LAND } from '../../../../src/sim/boss/lords/monarch';
import { enter, lordFixture } from './helpers';

/** The limit of one test of this file on the machine's own clock, named. Of the test alone. */
const FILE_LIMIT_MS = 240_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

/** The try the test takes of the tries it is shown, by their count; and the count it was shown. */
const tries = vi.hoisted(() => ({ pick: (_n: number): number => 0, seen: 0 }));

vi.mock('../../../../src/sim/boss/lords/late', async (orig) => {
  const real = await orig<typeof import('../../../../src/sim/boss/lords/late')>();
  return {
    ...real,
    firstLegal: (_c: unknown, _strikeAt: number, placements: unknown[]): number => {
      tries.seen = placements.length;
      return tries.pick(placements.length);
    },
  };
});

/** The width of the arithmetic: of the test alone, no measure of the game. */
const HAIR = 2 ** -30;
/** A bearing of the test's own, on no axis of the plan. */
const ASLANT = TURN / 7;

interface Bed { c: CardCtx; card: LordCard; heading: string; strikeAt: number; fresh: () => Hazard[] }

/** The Monarch in his ring with no mark standing, the rider half the ring out on the test's bearing, and A7. */
function bed(): Bed {
  const f = lordFixture({ land: MONARCH_LAND });
  const body = enter(f);
  const fight = f.state.boss!;
  const c: CardCtx = { state: f.state, ctx: f.ctx, fight, own: lordOwn(fight), body, kit: lordKit(f.data, f.land), lord: lordOf(f.ctx, f.land) };
  for (const h of laid(c)) spend(c, h);
  const old = new Set(f.state.hazards.map((h) => h.id));
  const tellS = c.lord.cards[c.lord.section.fallback]!.tellS;
  const at: Vec = along(fight.ring!, ASLANT, fight.ring!.r / 2);
  f.state.rider.pos.x = at.x;
  f.state.rider.pos.y = at.y;
  return {
    c,
    card: c.lord.cards['A7']!,
    heading: c.lord.section.cardHeading['A7']!,
    strikeAt: f.state.clock.tick + Math.round(tellS * f.ctx.data.stepHz),
    fresh: () => f.state.hazards.filter((h) => !old.has(h.id)),
  };
}

const axisOf = (b: Bed, name: string): number => b.fresh().find((h) => h.own['part'] === name)!.own['axis'] as number;
const off = (a: number, b: number): number => Math.abs(wrap(a - b));

describe('A7 Last Draught: the pairs of draughts it tries, in their order', () => {
  it('the first try: the first draught on the rider\'s bearing, the second its angle on', () => {
    const b = bed();
    tries.pick = () => 0;
    b.card.tell(b.c, b.strikeAt);
    expect(off(axisOf(b, 'first'), ASLANT), 'the first draught from the rider\'s bearing').toBeLessThan(HAIR);
    expect(off(axisOf(b, 'second'), ASLANT + rad(byName(b.heading, 'apart_deg'))), 'the second draught').toBeLessThan(HAIR);
  });

  it('the second try keeps the first draught and mirrors the second: its angle back', () => {
    const b = bed();
    tries.pick = () => 1;
    b.card.tell(b.c, b.strikeAt);
    expect(off(axisOf(b, 'first'), ASLANT), 'the first draught from the rider\'s bearing').toBeLessThan(HAIR);
    expect(off(axisOf(b, 'second'), ASLANT - rad(byName(b.heading, 'apart_deg'))), 'the second draught').toBeLessThan(HAIR);
  });

  it('the tries go round to the far side: the last try\'s first draught is the rider\'s bearing turned about', () => {
    const b = bed();
    tries.pick = (n) => n - 1;
    b.card.tell(b.c, b.strikeAt);
    expect(tries.seen, 'the tries shown').toBeGreaterThan(2);
    expect(off(axisOf(b, 'first'), ASLANT + TURN / 2), 'the last try\'s first draught from the bearing turned about').toBeLessThan(HAIR);
  });
});
