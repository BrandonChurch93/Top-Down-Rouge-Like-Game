// F1 BOREAL SWEEP WITH ITS TWO EDGES UNEVEN (src/sim/boss/lords/sovereign.ts), held after the sweep of the
// file (Dec 11, 2026, 4:08 PM MT; see sovereign-edges.test.ts for the count). The data gives the beam's two edges the
// same angle, so a fan that looked down his aim and a fan that looked down the middle of the sweep were one
// and the same, and the line that tells them apart stood under a change. Here the data's view of the lords'
// numbers (by-name.ts) is leant by the test: so many degrees off the one edge and onto the other, their sum
// as it was. The told fan and the printed fan must then look down the middle of the beam's first and last
// lines. The lean is the test's own. No number of the game is typed.
import { describe, expect, it, vi } from 'vitest';
import type { Hazard } from '../../../../src/sim/contract/index';
import { laid, lordOf, lordOwn, spend } from '../../../../src/sim/boss/lords/frame';
import type { CardCtx, LordCard } from '../../../../src/sim/boss/lords/frame';
import { TURN, bearing, rad, wrap } from '../../../../src/sim/boss/lords/geometry';
import { lordKit } from '../../../../src/sim/boss/lords/index';
import { SOVEREIGN_LAND } from '../../../../src/sim/boss/lords/sovereign';
import { enter, lordFixture } from './helpers';

/** The limit of one test of this file on the machine's own clock, named. Of the test alone. */
const FILE_LIMIT_MS = 240_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

/** The lean of the test's own, in degrees: taken off the one edge and put on the other. No measure of the game. */
const lean = vi.hoisted(() => ({ deg: 7 }));

vi.mock('../../../../src/sim/boss/lords/by-name', async (orig) => {
  const real = await orig<typeof import('../../../../src/sim/boss/lords/by-name')>();
  return {
    ...real,
    byName: (heading: string, name: Parameters<typeof real.byName>[1]): number => {
      const n = real.byName(heading, name);
      if (name === 'left_deg') return n + lean.deg;
      if (name === 'right_deg') return n - lean.deg;
      return n;
    },
  };
});

/** The width of the arithmetic, as a share: of the test alone, no measure of the game. */
const HAIR = 2 ** -30;
/** A bearing of the test's own, on no axis of the plan. */
const ASLANT = TURN / 7;

describe('F1 Boreal Sweep with its two edges uneven (the data leant by the test, their sum as it was)', () => {
  it('the told fan and the printed fan look down the middle of the beam\'s first and last lines, not down his aim', () => {
    const f = lordFixture({ land: SOVEREIGN_LAND });
    const body = enter(f);
    const fight = f.state.boss!;
    const c: CardCtx = { state: f.state, ctx: f.ctx, fight, own: lordOwn(fight), body, kit: lordKit(f.data, f.land), lord: lordOf(f.ctx, f.land) };
    for (const h of laid(c)) spend(c, h);
    const old = new Set(f.state.hazards.map((h) => h.id));
    const card: LordCard = c.lord.cards['F1']!;
    c.own.aim = ASLANT;
    const strikeAt = f.state.clock.tick + Math.round(card.tellS * f.ctx.data.stepHz);
    const of = card.tell(c, strikeAt);
    const mine = (): Hazard[] => f.state.hazards.filter((h) => !old.has(h.id));
    expect(mine(), 'the marks of the tell').toHaveLength(1);
    const h = mine()[0]!;
    const told = h.shape;
    const printed = h.mark!.shape;
    if (told.kind !== 'sector' || printed.kind !== 'sector') throw new Error('the fan is no sector');
    const line = (t: number): number => {
      card.strike(c, t, of);
      const s = h.shape;
      if (s.kind !== 'capsule') throw new Error('the beam is no capsule');
      return bearing({ x: s.x0, y: s.y0 }, { x: s.x1, y: s.y1 });
    };
    const first = line(0);
    const last = line(of - 1);
    const sweep = wrap(last - first);
    const middle = first + sweep / 2;
    // The lean is felt: the middle of the sweep is off his aim by the lean, to the left.
    expect(Math.abs(wrap(middle - ASLANT) + rad(lean.deg)), 'the middle of the sweep, off his aim by the lean').toBeLessThan(HAIR);
    expect(Math.abs(wrap(told.dir - middle)), 'the told fan, down the middle of the sweep').toBeLessThan(HAIR);
    expect(Math.abs(wrap(printed.dir - middle)), 'the printed fan, down the middle of the sweep').toBeLessThan(HAIR);
    // And the fan is as wide as the sweep is: its two edges are the beam's first and last middle lines.
    expect(Math.abs(printed.halfAngle * 2 - sweep), 'the printed fan, as wide as the sweep').toBeLessThan(HAIR);
  });
});
