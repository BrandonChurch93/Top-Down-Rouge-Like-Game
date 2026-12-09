// MARKS 161, dev: THE LAY OF FOES THAT STAND CLOSE (src/world/marks/dev/status-lay.ts, STATUS_CLOSE,
// layStatusClose), for the read-back of the rows of two foes that stand close. A dev lay: no file of the
// game reads it. What a sheet says of such rows rests on where this lay puts the bodies, so the lay is held:
// neighbours as near as the rules keep two bodies in pursuit (src/sim/enemies/index.ts, separate:
// `enemy_sep_factor` times the sum of their radii), on one line across or one behind the other.
import { describe, expect, it, vi } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { SHOWN_STATUSES } from '../../../src/sim/contract/index';
import type { Enemy } from '../../../src/sim/contract/index';
import { packState, type Asked } from '../../../src/world/marks/dev/pack-state';
import { STATUS_CLOSE, statusStacksOf } from '../../../src/world/marks/dev/status-lay';
import { READ_LIMIT_MS } from './limits';

vi.setConfig({ testTimeout: READ_LIMIT_MS });

/** The time one clause may take, in milliseconds: a named number of this file's own. */
const LIMIT_MS = 30000;
const WIDE = 16 / 9;
/** How near two lengths in L are to be one. */
const NEAR = 1e-9;
const ask = (more: Partial<Asked>): Asked => ({ land: 'LA1', pack: 'free', marks: 'live', lay: 'status', close: true, ...more } as Asked);
/** The lay's bodies in one list, each with its group. */
const LIST = STATUS_CLOSE.groups.flatMap((g, group) => g.bodies.map((b) => ({ ...b, group, way: g.way })));
const far = (a: Enemy, b: Enemy): number => Math.hypot(a.pos.x - b.pos.x, a.pos.y - b.pos.y);

describe('dev: the lay of foes that stand close (MARKS 161)', () => {
  it('lays every body of the list, plain hounds, in the list\'s order, and says where each stands and where the window looks: the middle of them', { timeout: LIMIT_MS }, () => {
    const made = packState(ask({}), WIDE);
    const foes = made.state.enemies;
    expect(LIST.length).toBeGreaterThan(0);
    expect(foes.length).toBe(LIST.length);
    for (const e of foes) expect(e.form).toBe('regular');
    // The page's word of the places: where the window looks, the knight, then every body.
    expect(made.at.length).toBe(LIST.length + 2);
    foes.forEach((e, i) => expect(made.at[i + 2]).toEqual({ x: e.pos.x, y: e.pos.y }));
    const xs = foes.map((e) => e.pos.x);
    const ys = foes.map((e) => e.pos.y);
    expect(Math.abs(made.at[0]!.x - (Math.min(...xs) + Math.max(...xs)) / 2)).toBeLessThan(NEAR);
    expect(Math.abs(made.at[0]!.y - (Math.min(...ys) + Math.max(...ys)) / 2)).toBeLessThan(NEAR);
    expect(made.state.view.x).toBe(made.at[0]!.x);
    expect(made.state.view.y).toBe(made.at[0]!.y);
    // The knight stands in no group: under the lowest body by more than a cell.
    expect(made.state.rider.pos.y - Math.max(...ys)).toBeGreaterThan(STATUS_CLOSE.pitch.y);
  });

  it('neighbours of a group stand as near as the rules keep two bodies in pursuit, `beside` on one line across from left to right and `behind` one under the other; bodies of two groups stand farther apart than a group is long', { timeout: LIMIT_MS }, () => {
    const foes = packState(ask({}), WIDE).state.enemies;
    const factor = settingNumber('enemy_sep_factor');
    let longest = 0;
    LIST.forEach((b, i) => {
      if (i === 0 || LIST[i - 1]!.group !== b.group) return;
      const before = foes[i - 1]!;
      const now = foes[i]!;
      const kept = factor * (before.radius + now.radius);
      expect(kept).toBeGreaterThan(0);
      expect(Math.abs(far(before, now) - kept), `${i}`).toBeLessThan(NEAR);
      if (b.way === 'beside') {
        expect(now.pos.y, `${i}`).toBe(before.pos.y);
        expect(now.pos.x, `${i}`).toBeGreaterThan(before.pos.x);
      } else {
        expect(now.pos.x, `${i}`).toBe(before.pos.x);
        expect(now.pos.y, `${i}`).toBeGreaterThan(before.pos.y);
      }
    });
    LIST.forEach((a, i) => LIST.forEach((b, k) => { if (a.group === b.group) longest = Math.max(longest, far(foes[i]!, foes[k]!)); }));
    expect(longest).toBeGreaterThan(0);
    LIST.forEach((a, i) => LIST.forEach((b, k) => { if (a.group !== b.group) expect(far(foes[i]!, foes[k]!), `${i} and ${k}`).toBeGreaterThan(longest * 2); }));
    // Both ways are in the lay, and a group holds more than two: a body with a neighbour on each side.
    expect(new Set(LIST.map((b) => b.way))).toEqual(new Set(['beside', 'behind']));
    for (const g of STATUS_CLOSE.groups) expect(g.bodies.length).toBeGreaterThan(2);
  });

  it('each body shows its words as the contract asks of Enemy.shown; with no marks none shows a word; with `only` the body of that place alone; its stacks are handed only where pips are asked and only with its words', { timeout: LIMIT_MS }, () => {
    for (const b of LIST) expect(b.shown, b.shown.join(' ')).toEqual(SHOWN_STATUSES.filter((word) => (b.shown as readonly string[]).includes(word)));
    expect(LIST.some((b) => 'stacks' in b)).toBe(true);
    const all = packState(ask({ pips: 'corner' }), WIDE).state.enemies;
    expect(all.length).toBe(LIST.length);
    all.forEach((e, i) => {
      expect(e.shown, `${i}`).toEqual(LIST[i]!.shown);
      expect(statusStacksOf(e.id), `${i}`).toEqual('stacks' in LIST[i]! ? (LIST[i] as { stacks: object }).stacks : {});
    });
    for (const e of packState(ask({}), WIDE).state.enemies) expect(statusStacksOf(e.id)).toEqual({});
    for (const e of packState(ask({ marks: 'none', pips: 'corner' }), WIDE).state.enemies) {
      expect(e.shown ?? []).toEqual([]);
      expect(statusStacksOf(e.id)).toEqual({});
    }
    LIST.forEach((b, only) => {
      const one = packState(ask({ pips: 'corner', only }), WIDE).state.enemies;
      one.forEach((e, i) => {
        expect(e.shown ?? [], `only ${only}: ${i}`).toEqual(i === only ? b.shown : []);
        expect(statusStacksOf(e.id), `only ${only}: ${i}`).toEqual(i === only && 'stacks' in b ? (b as { stacks: object }).stacks : {});
        // The body stands where it stands with every word: a row alone is read against the row in company.
        expect(e.pos, `only ${only}: ${i}`).toEqual(all[i]!.pos);
      });
    });
  });

  it('left out, the twelve bodies of the lay `status` stand as before', { timeout: LIMIT_MS }, () => {
    const plain = packState({ land: 'LA1', pack: 'free', marks: 'live', lay: 'status' } as Asked, WIDE).state.enemies;
    const asked = packState(ask({ close: false }), WIDE).state.enemies;
    expect(asked.map((e) => [e.pos, e.shown, e.form])).toEqual(plain.map((e) => [e.pos, e.shown, e.form]));
    expect(plain.length).not.toBe(LIST.length + 1);
    expect(plain.some((e) => e.form !== 'regular')).toBe(true);
  });
});
