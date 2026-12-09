// MARKS 162, dev: THE LAY OF FOES THAT STAND CLOSE AND CARRY THE SAME WORDS (src/world/marks/dev/status-lay.ts,
// STATUS_CLOSE.same, layStatusClose), for the read-back of the rows of a huddle one weapon has struck. A dev
// lay: no file of the game reads it. What a sheet says of such rows rests on where this lay puts the bodies
// and on the words it hands them, so the lay is held.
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
const ask = (more: Partial<Asked>): Asked => ({ land: 'LA1', pack: 'free', marks: 'live', lay: 'status', close: 'same', ...more } as Asked);
/** The lay's bodies in one list, each with its group. */
const LIST = STATUS_CLOSE.same.flatMap((g, group) => g.bodies.map((b) => ({ ...b, group, way: g.way })));
const far = (a: Enemy, b: Enemy): number => Math.hypot(a.pos.x - b.pos.x, a.pos.y - b.pos.y);
const stacksOf = (b: object): object => ('stacks' in b ? (b as { stacks: object }).stacks : {});

describe('dev: the lay of foes that stand close and carry the same words (MARKS 162)', () => {
  it('the list: every body of a group carries the words and the stacks of its neighbours, as the contract asks of Enemy.shown; one, two and three words stand side by side, one and two one behind the other, and Chill with its pips', () => {
    for (const g of STATUS_CLOSE.same) {
      expect(g.bodies.length).toBeGreaterThan(2);
      for (const b of g.bodies) {
        expect(b.shown).toEqual(g.bodies[0]!.shown);
        expect(stacksOf(b)).toEqual(stacksOf(g.bodies[0]!));
        expect(b.shown).toEqual(SHOWN_STATUSES.filter((word) => (b.shown as readonly string[]).includes(word)));
      }
    }
    const lengths = (way: string): number[] => STATUS_CLOSE.same.filter((g) => g.way === way).map((g) => g.bodies[0]!.shown.length).sort();
    expect(new Set(lengths('beside'))).toEqual(new Set([1, 2, 3]));
    expect(new Set(lengths('behind'))).toEqual(new Set([1, 2]));
    expect(STATUS_CLOSE.same.some((g) => g.way === 'beside' && 'stacks' in g.bodies[0]!)).toBe(true);
    // No two groups stand in one cell.
    expect(new Set(STATUS_CLOSE.same.map((g) => `${g.col} ${g.row}`)).size).toBe(STATUS_CLOSE.same.length);
  });

  it('asked `same`, lays every body of that list, plain hounds, in the list\'s order, neighbours as near as the rules keep two bodies in pursuit, and says where each stands and where the window looks', { timeout: LIMIT_MS }, () => {
    const made = packState(ask({}), WIDE);
    const foes = made.state.enemies;
    expect(foes.length).toBe(LIST.length);
    for (const e of foes) expect(e.form).toBe('regular');
    expect(made.at.length).toBe(LIST.length + 2);
    foes.forEach((e, i) => expect(made.at[i + 2]).toEqual({ x: e.pos.x, y: e.pos.y }));
    const xs = foes.map((e) => e.pos.x);
    const ys = foes.map((e) => e.pos.y);
    expect(Math.abs(made.at[0]!.x - (Math.min(...xs) + Math.max(...xs)) / 2)).toBeLessThan(NEAR);
    expect(Math.abs(made.at[0]!.y - (Math.min(...ys) + Math.max(...ys)) / 2)).toBeLessThan(NEAR);
    expect(made.state.view.x).toBe(made.at[0]!.x);
    expect(made.state.view.y).toBe(made.at[0]!.y);
    expect(made.state.rider.pos.y - Math.max(...ys)).toBeGreaterThan(STATUS_CLOSE.pitch.y);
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
  });

  it('each body shows its words; with no marks none shows a word; with `only` the body of that place alone, standing where it stands in company; its stacks are handed only where pips are asked and only with its words', { timeout: LIMIT_MS }, () => {
    const all = packState(ask({ pips: 'corner' }), WIDE).state.enemies;
    expect(all.length).toBe(LIST.length);
    all.forEach((e, i) => {
      expect(e.shown, `${i}`).toEqual(LIST[i]!.shown);
      expect(statusStacksOf(e.id), `${i}`).toEqual(stacksOf(LIST[i]!));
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
        expect(statusStacksOf(e.id), `only ${only}: ${i}`).toEqual(i === only ? stacksOf(b) : {});
        expect(e.pos, `only ${only}: ${i}`).toEqual(all[i]!.pos);
      });
    });
  });

  it('asked true, the lay of MARKS 161 stands as before: its own list, and no body of the list `same`', { timeout: LIMIT_MS }, () => {
    const other: { shown: readonly string[] }[] = STATUS_CLOSE.groups.flatMap((g) => g.bodies.map((b) => ({ shown: b.shown })));
    const foes = packState(ask({ close: true, pips: 'corner' }), WIDE).state.enemies;
    expect(foes.map((e) => e.shown)).toEqual(other.map((b) => b.shown));
    expect(other.length).not.toBe(LIST.length);
  });
});
