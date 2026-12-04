// LandRule.keep (../../../src/sim/enemies/frame.ts): what a land rule's carrier keeps through a boss's fight.
// ENEMIES-bosses.md l.71: the elites withdraw at a boss's warning and return "each keeping its own health and
// attack timers"; a rule that keeps a note of its own on its carrier (the formation's file, the lead's O548)
// names the entry of the body's bag, and the module hands it on beside the timers: written as `note` where
// the body is withdrawn, put back under its own name before any rule or hand thinks of the returned body.
// The values below are the test's own words: no number of the game.
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { Enemy, Json } from '../../../src/sim/contract/index';
import type { LandRule } from '../../../src/sim/enemies/frame';
import { RULES } from '../../../src/sim/enemies/rules';
import { RIDE_LIMIT_MS, bodiesOf, makeBed } from './driver';
import type { Bed } from './driver';

vi.setConfig({ testTimeout: RIDE_LIMIT_MS });

const KEY = 'mine';
const NOTE: Json = { at: 3, on: true, of: ['a', 'b'] };
const probe = makeBed();
const forms = bodiesOf(probe).filter((b) => b.form === 'elite' || b.form === 'namedElite');
const elite = forms.find((b) => b.form === 'elite')!;

/** What the rule of the test saw of each body on each of its ticks: the entry there, the note gone. */
const seen: { id: number; entry: boolean; note: boolean }[] = [];
const rule: LandRule = {
  rule: 'a rule of the test',
  keep: KEY,
  tick(state): void {
    for (const e of state.enemies) seen.push({ id: e.id, entry: e.ai[KEY] !== undefined, note: e.ai['note'] !== undefined });
  },
};
const list = RULES as LandRule[];
const withRule = (): void => { list.push(rule); };
afterEach(() => {
  const at = list.indexOf(rule);
  if (at >= 0) list.splice(at, 1);
  seen.length = 0;
});

/** An elite far to the side of the rider, where no card of its own begins. */
function far(bed: Bed, body = elite): Enemy {
  const v = bed.state.view;
  return bed.put(body.body, body.form, { x: v.x + v.w / 4, y: v.y });
}

describe('a carrier withdrawn at a boss\'s warning keeps the entry its rule names', () => {
  it.each(forms)('$name ($form): the entry is written as the body\'s note, beside its timers', ({ body, form }) => {
    withRule();
    const bed = makeBed();
    const v = bed.state.view;
    const e = bed.put(body, form, { x: v.x + v.w / 4, y: v.y });
    e.ai[KEY] = NOTE;
    bed.ctx.modules.enemies.remove(bed.state, bed.ctx, e.id, 'withdrawn');
    expect(e.ai['note']).toEqual({ [KEY]: NOTE });
    expect(Array.isArray(e.ai['left'])).toBe(true);
    for (const left of e.ai['left'] as Json[]) expect(typeof left).toBe('number');
  });

  it('a body that carries no such entry leaves with no note at all', () => {
    withRule();
    const bed = makeBed();
    const e = far(bed);
    bed.ctx.modules.enemies.remove(bed.state, bed.ctx, e.id, 'withdrawn');
    expect('note' in e.ai).toBe(false);
  });

  it('where no rule of the list names an entry, nothing is written', () => {
    expect(RULES.includes(rule)).toBe(false);
    const bed = makeBed();
    const e = far(bed);
    e.ai[KEY] = NOTE;
    bed.ctx.modules.enemies.remove(bed.state, bed.ctx, e.id, 'withdrawn');
    expect('note' in e.ai).toBe(false);
  });

  it('a body that leaves another way writes no note', () => {
    withRule();
    for (const how of ['silent', 'clearedOnScreen', 'clearedOffScreen'] as const) {
      const bed = makeBed();
      const e = far(bed);
      e.ai[KEY] = NOTE;
      bed.ctx.modules.enemies.remove(bed.state, bed.ctx, e.id, how);
      expect('note' in e.ai, how).toBe(false);
    }
  });
});

describe('a carrier that returns takes its note up before any rule or hand thinks of it', () => {
  it('the entry stands under its own name on the first tick, the note gone, and the rule\'s own tick sees it so', () => {
    withRule();
    const bed = makeBed();
    const e = far(bed);
    // The director's word (it hands the bag's `note` back as it spawns the body, and reads none of it).
    e.ai['note'] = { [KEY]: NOTE };
    bed.step();
    expect(e.ai[KEY]).toEqual(NOTE);
    expect('note' in e.ai).toBe(false);
    const first = seen.find((s) => s.id === e.id)!;
    expect(first).toEqual({ id: e.id, entry: true, note: false });
  });

  it('a body with no note is left as it is', () => {
    withRule();
    const bed = makeBed();
    const e = far(bed);
    bed.step();
    expect(KEY in e.ai).toBe(false);
    expect('note' in e.ai).toBe(false);
  });
});
