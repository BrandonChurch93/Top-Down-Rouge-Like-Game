// MARKS 163, dev: THE LAY OF A HUDDLE OF THREE AND OF TWELVE WITH THE SAME WORDS (src/world/marks/dev/
// status-lay.ts, STATUS_CLOSE.huddle, layStatusClose; the lead's order of Dec 8, 2026, 6:57 AM MT). A dev lay:
// no file of the game reads it. What a sheet says of such rows rests on where this lay puts the bodies.
import { describe, expect, it, vi } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { SHOWN_STATUSES } from '../../../src/sim/contract/index';
import type { Enemy } from '../../../src/sim/contract/index';
import { packState, type Asked } from '../../../src/world/marks/dev/pack-state';
import { STATUS_CLOSE, type CloseGroup } from '../../../src/world/marks/dev/status-lay';
import { READ_LIMIT_MS } from './limits';

vi.setConfig({ testTimeout: READ_LIMIT_MS });

/** The time one clause may take, in milliseconds: a named number of this file's own. */
const LIMIT_MS = 30000;
const WIDE = 16 / 9;
/** How near two lengths in L are to be one. */
const NEAR = 1e-9;
const ask = (more: Partial<Asked>): Asked => ({ land: 'LA1', pack: 'free', marks: 'live', lay: 'status', close: 'huddle', ...more } as Asked);
const GROUPS: readonly CloseGroup[] = STATUS_CLOSE.huddle;
/** The lay's bodies in one list, each with its group and its place in it. */
const LIST = GROUPS.flatMap((g, group) => g.bodies.map((b, k) => ({ shown: b.shown, group, k, way: g.way, across: g.across ?? g.bodies.length })));
const far = (a: Enemy, b: Enemy): number => Math.hypot(a.pos.x - b.pos.x, a.pos.y - b.pos.y);

describe('dev: the lay of a huddle of three and of twelve with the same words (MARKS 163)', () => {
  it('the list: a huddle of three side by side and huddles of twelve in ranks, every body of a huddle with its neighbours\' words as the contract asks of Enemy.shown; one, two and three words on twelve', () => {
    const sizes = GROUPS.map((g) => g.bodies.length);
    expect(sizes).toContain(3);
    expect(sizes).toContain(12);
    for (const g of GROUPS) {
      for (const b of g.bodies) {
        expect(b.shown).toEqual(g.bodies[0]!.shown);
        expect(b.shown).toEqual(SHOWN_STATUSES.filter((word) => (b.shown as readonly string[]).includes(word)));
      }
      if (g.way === 'block') {
        expect(g.across).toBeGreaterThan(1);
        expect(g.bodies.length % g.across!).toBe(0);
        expect(g.bodies.length / g.across!).toBeGreaterThan(1);
      }
    }
    expect(new Set(GROUPS.filter((g) => g.bodies.length === 12).map((g) => g.bodies[0]!.shown.length))).toEqual(new Set([1, 2, 3]));
    expect(new Set(GROUPS.map((g) => `${g.col} ${g.row}`)).size).toBe(GROUPS.length);
  });

  it('asked `huddle`, lays every body of that list, plain hounds, in the list\'s order: a rank side by side from left to right, rank behind rank, neighbours across and down as near as the rules keep two bodies in pursuit; two huddles stand farther apart than a huddle is long', { timeout: LIMIT_MS }, () => {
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
    expect(made.state.rider.pos.y - Math.max(...ys)).toBeGreaterThan(0);
    const factor = settingNumber('enemy_sep_factor');
    LIST.forEach((b, i) => {
      const now = foes[i]!;
      const first = foes[i - b.k]!;
      const kept = factor * (first.radius + now.radius);
      expect(kept).toBeGreaterThan(0);
      // Its place in the huddle: so many bodies across from the first, so many ranks behind it.
      expect(now.pos.x - first.pos.x, `${i}`).toBeCloseTo((b.k % b.across) * kept, 9);
      expect(now.pos.y - first.pos.y, `${i}`).toBeCloseTo(Math.floor(b.k / b.across) * kept, 9);
      expect(now.shown, `${i}`).toEqual(b.shown);
    });
    let longest = 0;
    LIST.forEach((a, i) => LIST.forEach((b, k) => { if (a.group === b.group) longest = Math.max(longest, far(foes[i]!, foes[k]!)); }));
    expect(longest).toBeGreaterThan(0);
    LIST.forEach((a, i) => LIST.forEach((b, k) => { if (a.group !== b.group) expect(far(foes[i]!, foes[k]!), `${i} and ${k}`).toBeGreaterThan(longest); }));
  });

  it('with no marks none shows a word; with `only` the body of that place alone, standing where it stands in company', { timeout: LIMIT_MS }, () => {
    const all = packState(ask({}), WIDE).state.enemies;
    for (const e of packState(ask({ marks: 'none' }), WIDE).state.enemies) expect(e.shown ?? []).toEqual([]);
    for (const only of [0, 3, LIST.length - 1]) {
      const one = packState(ask({ only }), WIDE).state.enemies;
      one.forEach((e, i) => {
        expect(e.shown ?? [], `only ${only}: ${i}`).toEqual(i === only ? LIST[only]!.shown : []);
        expect(e.pos, `only ${only}: ${i}`).toEqual(all[i]!.pos);
      });
    }
  });

  it('asked true or `same`, the lays of MARKS 161 and 162 stand as before', { timeout: LIMIT_MS }, () => {
    const shown = (list: 'groups' | 'same'): (readonly string[])[] => STATUS_CLOSE[list].flatMap((g) => g.bodies.map((b) => b.shown as readonly string[]));
    expect(packState(ask({ close: true }), WIDE).state.enemies.map((e) => e.shown)).toEqual(shown('groups'));
    expect(packState(ask({ close: 'same' }), WIDE).state.enemies.map((e) => e.shown)).toEqual(shown('same'));
  });
});
