// WHO LIES IN A BARRIER: ONE MEASURE, THE CONTRACT'S (the contract builder's offer of Dec 8, 2026, 12:23 AM
// MT; the lead's yes of 12:15 PM MT: "a piece of its own (barriers.ts alone) ... failing test first if a test
// can show the one copy, else a guard that barriers.ts holds no copy of the sum"). The field's `within`
// (src/sim/field/barriers.ts, with its fault and its pick) and the contract's liesInSolid
// (src/sim/contract/solids.ts) were the same sum written twice; the stub field reads the contract's. Two
// copies can part unseen, and then a test that rides the stub is green on a measure the game does not have.
// The clauses:
//  (1) the guard, on the file's own text: barriers.ts takes liesInSolid from the contract and calls it;
//  (2) the guard: its code holds no copy of the sum (the machine's own step of a number stands nowhere in it);
//  (3) the one measure at work on the real field: of bodies laid from clear of a row to deep in it, and on
//      its round end's rim to the last digit, a raise notes as passing those the contract's measure says lie
//      in it and no other, the knight too; and step 15 keeps them by the same measure.
// (3) is green before the cure and after it, and is meant so: the sum is the same, the copy is what goes.
// No number of the game is typed: the sizes are settings and sums of them.
import { describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { settingNumber } from '../../../src/data/index';
import { RIDER_PASSING, liesInSolid, solidGap } from '../../../src/sim/contract/index';
import type { BarrierAsk, SolidShape, Vec } from '../../../src/sim/contract/index';
import { field } from '../../../src/sim/field/index';
import { freePlace } from '../../../src/sim/field/solids';
import { body } from '../rider/helpers';
import { fieldFixture } from './helpers';
import type { FieldFixture } from './helpers';
import { TEST_LIMIT_MS } from '../rider/ride-limit';

// The test's time limit is its own named number, never vitest's own (tests/sim/rider/ride-limit.ts): this
// file reads a file of the tree, for which the lead's rule 1 asks at least 60,000 ms.
vi.setConfig({ testTimeout: TEST_LIMIT_MS });

const FILE = 'src/sim/field/barriers.ts';
const ROOT = join(import.meta.dirname, '..', '..', '..');
/** The file's code: its text without its comments (a block that opens at a line's start, a whole-line or trailing `//`). */
const code = (): string => readFileSync(join(ROOT, FILE), 'utf8').replace(/^[ \t]*\/\*[\s\S]*?\*\//gm, '').replace(/(^|\s)\/\/.*$/gm, '$1');
const MEASURE = 'liesInSolid';

const TWO = 1 + 1;
const PER_CENT = 100;
const R = settingNumber('prop_small_radius_L');
const BODY = settingNumber('rider_body_radius_L');
/** A reach wide of every size of this file: the row and the bodies about it. */
const WIDE = (R + BODY) * TWO * TWO * TWO;
/** The directions tried round the round end: a half turn in this many parts. */
const PARTS = PER_CENT * PER_CENT;

function clearPlace(f: FieldFixture): Vec {
  return freePlace(f.state, f.ctx, { x: f.state.view.base.w, y: 0 }, WIDE);
}
/** A row: a capsule along x, twice as long as it is wide, as a ridge or a pike row is. */
const row = (at: Vec): SolidShape & { kind: 'capsule' } => ({ kind: 'capsule', x: at.x, y: at.y, hx: R * TWO, hy: 0, r: R });
const never = Number.MAX_SAFE_INTEGER;
const ask = (shape: SolidShape): BarrierAsk => ({ shape, until: never, owner: 'enemies', passUntilClear: true });

/** The places a body is laid on: beside the row's side from clear of it to deep in it, and on its round end's rim. */
function places(shape: SolidShape & { kind: 'capsule' }): Vec[] {
  const out: Vec[] = [];
  // Beside its long side: clear by his whole body, clear by a hundredth of it, on the rim, in by a hundredth, in by his whole body.
  for (const d of [BODY, BODY / PER_CENT, 0, -BODY / PER_CENT, -BODY]) out.push({ x: shape.x, y: shape.y + shape.r + BODY + d });
  // Round its end at +x, his radius off its rim: the sums that make the place leave some a last digit inside.
  const end = { x: shape.x + shape.hx, y: shape.y + shape.hy };
  for (let i = 0; i <= PARTS; i++) {
    const turn = (i / PARTS - 1 / TWO) * Math.PI;
    out.push({ x: end.x + Math.cos(turn) * (shape.r + BODY), y: end.y + Math.sin(turn) * (shape.r + BODY) });
  }
  return out;
}

describe('who lies in a barrier: the contract\'s one measure, and no copy of it in the field', () => {
  it(`(1) the guard: ${FILE} takes ${MEASURE} from the contract and calls it`, () => {
    const text = code();
    const taken = [...text.matchAll(/import\s*\{([^}]*)\}\s*from\s*'\.\.\/contract\/index'/g)].flatMap((m) => m[1]!.split(',').map((name) => name.trim()));
    expect(taken).toContain(MEASURE);
    expect(text.match(new RegExp(`\\b${MEASURE}\\(`, 'g')) ?? []).not.toEqual([]);
  });

  it(`(2) the guard: the code of ${FILE} holds no copy of the sum: the machine's own step of a number stands nowhere in it`, () => {
    expect(code().match(/EPSILON/g) ?? []).toEqual([]);
  });

  it('(3) the one measure at work: a raise notes as passing the bodies and the knight that the contract\'s measure says lie in the row, and no other; step 15 keeps them by it', () => {
    const f = fieldFixture();
    const shape = row(clearPlace(f));
    const at = places(shape);
    const bodies = at.map((p) => body(f, p.x, p.y, { radius: BODY }));
    const lies = (p: Vec) => liesInSolid(shape, p.x, p.y, BODY);
    // The bed holds each kind: in it, clear of it, and under nought by a last digit and yet not in it.
    expect(at.filter(lies).length).toBeGreaterThan(0);
    expect(at.filter((p) => solidGap(shape, p.x, p.y, BODY) >= 0).length).toBeGreaterThan(0);
    const onRim = at.filter((p) => solidGap(shape, p.x, p.y, BODY) < 0 && !lies(p));
    expect(onRim.length).toBeGreaterThan(0);
    const said = (knight: Vec): number[] => [...bodies.filter((e) => lies(e.pos)).map((e) => e.id), ...(lies(knight) ? [RIDER_PASSING] : [])];
    // The knight on a rim place, and the knight deep in it.
    for (const knight of [onRim[0]!, { x: shape.x, y: shape.y }]) {
      f.state.rider.pos = { ...knight };
      const id = field.raise(f.state, f.ctx, ask(shape));
      const barrier = () => (f.state.field.barriers ?? []).find((b) => b.id === id)!;
      expect(barrier().passing).toEqual(said(knight));
      f.state.clock.tick += 1;
      field.cleanUp(f.state, f.ctx);
      expect(barrier().passing).toEqual(said(knight));
      field.lower(f.state, f.ctx, id);
    }
  });
});
