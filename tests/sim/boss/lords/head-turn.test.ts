// A6 Hung Chain: the lance's head turns ONE way, whichever side of the lord the rider stands or rides on
// (the keeper's row O1773: "whether the head of A6 Hung Chain turns by the side the rider is on; if it does
// not, the word `sweep.against.head` is kept by the contract with no writer owed and the row closes, by its
// owner's pick").
//
// THE PLAN: "At 0.85 s he swings the lance from the hip and its leading head, a 13 degree wedge ..., enters
// the marked fan. At 1.35 s the opposite elbow catches the shaft at the far edge, ending damage"
// (game-plan/ENEMIES-lords.md l.533): a far edge, and no side named. "Marks never track after lock" (l.28).
//
// THE PICK THIS FILE HOLDS (src/sim/boss/lords/monarch.ts, `hungChain`, on l.533): the head enters at the
// fan's side of the lesser angle and ends at its side of the greater, with the state's growing angle, as A2's
// swing crosses; so the fan's word is 'sweep.head' on every lock, and the word of a head that turns against
// the growing angle is written by no card of the lords.
//
// No number of the game is typed here: the measures are the plan's own lines (plan-lords.ts).
import { describe, expect, it, vi } from 'vitest';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Hazard } from '../../../../src/sim/contract/index';
import { enter, hazards, lordFixture, own, radians, rideRound, tick, toPhase, until } from './helpers';
import type { LordFixture } from './helpers';
import { ROOT, take } from './plan-lords';

/** The limit of one test of this file on the machine's own clock, named. Of the test alone. */
const FILE_LIMIT_MS = 240_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

const A6 = 'A6. Hung Chain, The Ashen Monarch';
/** The Ashen Monarch's land (the sixth lord of the map; monarch-cards.test.ts). */
const LAND = 6;
/** The phase A6 opens (monarch-cards.test.ts: phase 2, slot 0). */
const PHASE = 2;
/** The word of a head that turns with the state's growing angle, and the word of one that turns against it. */
const WITH = 'sweep.head';
const AGAINST = 'sweep.against.head';

const TURN = 2 * Math.PI;
const QUARTER = TURN / 4;
/** The four sides of the lord the rider stands on at the lock, and the two he rides to after it. */
const BEARINGS = [0, QUARTER, 2 * QUARTER, 3 * QUARTER];
const SIDES = [-1, 1] as const;
/** How near two angles are taken for one, in radians: far under a tick's share of the crossing. */
const NEAR = 1e-9;

const [, full, reach] = take(A6, 'When', 'Put a radius NUM L disk at the rider and a NUM-degree cone to NUM L');
const [wedgeDeg] = take(A6, 'Strike', 'its leading head, a NUM degree wedge');

/** An angle brought into the half turn each side of nothing. */
const wrap = (a: number): number => a - TURN * Math.round(a / TURN);

const fan = (f: LordFixture): Hazard | undefined => hazards(f).find((h) => h.own['part'] === 'sweep');

/**
 * One fight: the rider at `bearing` round the lord through to A6's lock, then, the lock made, moved to the
 * lord's `side` (a quarter turn off his aim) for the rest of the tell and the strike. Gives the lock's aim,
 * the mark's word on every tick seen, and the head's middle on every live tick, measured from the fan's own
 * middle (the angle straight behind his aim).
 */
function crossed(bearing: number, side: -1 | 1): { aim: number; words: Set<string | undefined>; heads: number[] } {
  const f = lordFixture({ land: LAND });
  enter(f);
  rideRound(f, reach!, bearing);
  toPhase(f, PHASE);
  expect(own(f)).toMatchObject({ step: 'tell', card: 'A6', fallback: false });
  expect(own(f).from).toBe(f.state.clock.tick);
  const aim = own(f).aim;
  rideRound(f, reach!, aim + side * QUARTER);
  const words = new Set<string | undefined>();
  const heads: number[] = [];
  for (const step of ['tell', 'strike'] as const) {
    until(f, () => own(f).step === step, `the ${step} of A6`);
    while (own(f).step === step && own(f).card === 'A6') {
      const h = fan(f);
      expect(h).toBeDefined();
      words.add(h!.mark?.kind);
      if (h!.phase === 'live' && h!.shape.kind === 'sector') heads.push(wrap(h!.shape.dir - (aim + TURN / 2)));
      tick(f);
    }
  }
  return { aim, words, heads };
}

describe('A6 Hung Chain: the head turns one way, whichever side the rider is on (O1773)', () => {
  const span = (radians(full!) - radians(wedgeDeg!)) / 2;

  it('the rider stands on four sides of the lord at the lock: the four locks aim four ways', () => {
    const aims = BEARINGS.map((bearing) => crossed(bearing, 1).aim);
    for (let i = 0; i < aims.length; i++) {
      for (let j = i + 1; j < aims.length; j++) expect(Math.abs(wrap(aims[i]! - aims[j]!))).toBeGreaterThan(QUARTER / 2);
    }
  });

  for (const bearing of BEARINGS) {
    for (const side of SIDES) {
      const where = `the rider at ${Math.round((bearing / TURN) * 4)} quarter turns round the lord at the lock, then at the lord's ${side < 0 ? 'side of the lesser angle' : 'side of the greater angle'}`;

      it(`${where}: the fan's word is ${WITH} on every tick of the tell and the strike, and never ${AGAINST}`, () => {
        const { words } = crossed(bearing, side);
        expect([...words]).toEqual([WITH]);
      });

      it(`${where}: the head enters at the fan's side of the lesser angle, grows on every live tick and ends at its side of the greater`, () => {
        const { heads } = crossed(bearing, side);
        expect(heads.length).toBeGreaterThan(1);
        expect(heads[0]!).toBeCloseTo(-span, 9);
        expect(heads[heads.length - 1]!).toBeCloseTo(span, 9);
        for (let i = 1; i < heads.length; i++) expect(heads[i]! - heads[i - 1]!).toBeGreaterThan(NEAR);
      });
    }
  }

  it(`no file of src/sim/boss/lords writes the word ${AGAINST}: the contract keeps it with no writer`, () => {
    const dir = join(ROOT, 'src', 'sim', 'boss', 'lords');
    const writers = readdirSync(dir)
      .filter((name) => name.endsWith('.ts'))
      .filter((name) => readFileSync(join(dir, name), 'utf8').includes(`'${AGAINST}'`));
    expect(writers).toEqual([]);
  });
});
