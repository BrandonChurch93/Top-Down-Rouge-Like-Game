// THE EDGES OF CASTELLAN VANE'S OWN FILE (src/sim/boss/lords/vane.ts), held after a sweep of the file
// (Dec 11, 2026, 6:10 AM MT; the lead's order ld9: "in a scratch copy change one rule line at a time, see
// whether a test goes red, and write tests for the changes that stood"). Thirty-eight lines were changed
// one at a time; under three of them the whole of tests/sim/boss/lords stayed green. Two are held here by a
// clause that goes red under its change. The third (the Pike Wall's open time said as none) changes nothing
// on the data of today, where the card's heading names no open time; the last clause holds the rule for
// the day it does, and is not seen red.
// The fight is the folder's own fixture's. The other card's name is the test's own. No number of the game.
import { describe, expect, it, vi } from 'vitest';
import { lordOf, lordOwn } from '../../../../src/sim/boss/lords/frame';
import type { CardCtx } from '../../../../src/sim/boss/lords/frame';
import { lordKit } from '../../../../src/sim/boss/lords/index';
import { hasKey, keyed } from '../../../../src/sim/boss/lords/numbers';
import { enter, lordBody, lordFixture, own, toPhase, until, view } from './helpers';
import type { LordFixture } from './helpers';

/** The limit of one test of this file on the machine's own clock, named. Of the test alone. */
const FILE_LIMIT_MS = 240_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

/** A lord's fight run on to the tick his card first stands a thing in the ring; the card's code. */
function toProps(): { f: LordFixture; code: string } {
  const f = lordFixture();
  enter(f);
  toPhase(f, own(f).phase + 1);
  until(f, () => view(f).props.length > 0, 'a card stands a thing in the ring');
  return { f, code: own(f).card };
}

describe('vane.ts, the Pike Wall\'s rows', () => {
  it('each row is dated from the tick it rose on', () => {
    const { f } = toProps();
    const now = f.state.clock.tick;
    expect(now).toBeGreaterThan(0);
    expect(view(f).props.length).toBeGreaterThan(1);
    for (const p of view(f).props) expect(p.from).toBe(now);
  });

  it('the card\'s end takes its own rows off and leaves what another card stood', () => {
    const { f, code } = toProps();
    const fight = f.state.boss!;
    const c: CardCtx = { state: f.state, ctx: f.ctx, fight, own: lordOwn(fight), body: lordBody(f), kit: lordKit(f.data, f.land), lord: lordOf(f.ctx, f.land) };
    const { barrier: _none, ...row } = c.own.props[0]!;
    const other = { ...row, card: 'Another card of the test', solid: false };
    c.own.props.push(other);
    c.lord.cards[code]!.done!(c);
    expect(c.own.props.map((p) => p.card)).toEqual([other.card]);
  });
});

describe('vane.ts, his cards', () => {
  it('each says the open time its heading names, and none where the heading names none', () => {
    const f = lordFixture();
    const lord = lordOf(f.ctx, f.land);
    const codes = Object.keys(lord.section.cardHeading);
    expect(codes.length).toBeGreaterThan(0);
    for (const code of codes) {
      const heading = lord.section.cardHeading[code]!;
      expect(lord.cards[code]!.openS, code).toBe(hasKey(heading, 'open_s') ? keyed(heading, 'open_s') : null);
    }
  });
});
