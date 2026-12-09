// MARKS 146: THE DEV LAY OF A BOSS'S ROW SHOWS THE WORDS IT IS HANDED (the painter's own row, named to the
// lead Dec 8, 2026, 12:21 AM MT: "a real stretch of one counted fight ... its rows by hand from the count's
// list, each moment a still, the row as now above kept places bare").
// Until now the body the lay names a fight's (dev/status-lay.ts, STATUS_BAR) could show only the first so
// many words of one fixed order. A fight of the count (MARKS 145) shows other rows: Shock alone, Burn alone,
// Bleed and Burn and Rot. `barShown` hands the fight's body its words by hand: any of the contract's, laid as
// the contract asks of Enemy.shown (in the order of SHOWN_STATUSES, each at most once).
// Dev alone: no rule runs, nothing of the game reads it, src/world/marks/status.ts is not touched.
import { describe, expect, it, vi } from 'vitest';
import { SHOWN_STATUSES } from '../../../src/sim/contract/index';
import type { Enemy, State } from '../../../src/sim/contract/index';
import { packState, type Asked } from '../../../src/world/marks/dev/pack-state';
import { STATUS_BAR, STATUS_LAY, statusStacksOf } from '../../../src/world/marks/dev/status-lay';
import { READ_LIMIT_MS } from './limits';

vi.setConfig({ testTimeout: READ_LIMIT_MS });

const WIDE = 16 / 9;
const ask = (more: Partial<Asked>): Asked => ({ land: 'LA1', pack: 'free', marks: 'live', lay: 'status', ...more } as Asked);
/** The fight's body of a state the lay made; undefined where no fight stands. */
const fightBody = (state: State): Enemy | undefined => (state.boss ? state.enemies.find((e) => e.id === state.boss!.enemyId) : undefined);
/** What every body but the fight's shows, in the list's order. */
const others = (state: State): (readonly string[] | undefined)[] => state.enemies.filter((e) => e.id !== state.boss?.enemyId).map((e) => e.shown);

describe('the dev lay of a boss\'s row shows the words it is handed (MARKS 146)', () => {
  it('the fight\'s body shows the words handed, in the contract\'s order and each once; with none handed, the first so many of the lay\'s own', () => {
    // A row of the count: Bleed, Burn and Rot, handed out of order and one twice.
    const handed = fightBody(packState(ask({ bar: 1, barShown: ['rot', 'bleed', 'burn', 'bleed'] }), WIDE).state);
    expect(handed?.shown).toEqual(['bleed', 'burn', 'rot']);
    // The count of `bar` is not read where words are handed: Shock alone is no first word of the lay's order.
    expect(STATUS_BAR.order[0]).not.toBe('shock');
    expect(fightBody(packState(ask({ bar: 3, barShown: ['shock'] }), WIDE).state)?.shown).toEqual(['shock']);
    // Every word of the contract can be handed, and comes back in the contract's order.
    expect(fightBody(packState(ask({ bar: 0, barShown: [...SHOWN_STATUSES].reverse() }), WIDE).state)?.shown).toEqual([...SHOWN_STATUSES]);
    // None handed: as before the word.
    for (const n of [0, 1, 3, STATUS_BAR.order.length]) expect(fightBody(packState(ask({ bar: n }), WIDE).state)?.shown).toEqual(STATUS_BAR.order.slice(0, n));
  });

  it('a word that is none of the contract\'s is left out, an empty list shows no word, and a lay with no words shows none', () => {
    expect(fightBody(packState(ask({ bar: 2, barShown: ['burn', 'no such word', 'Bleed'] }), WIDE).state)?.shown).toEqual(['burn']);
    // An empty list is a row of none (the bar alone), not the lay's own first words.
    expect(fightBody(packState(ask({ bar: 2, barShown: [] }), WIDE).state)?.shown).toEqual([]);
    // The page asked for no marks: no body shows a word, the fight's with its words handed neither.
    const bare = packState(ask({ marks: 'none', bar: 2, barShown: ['burn'] }), WIDE).state;
    expect(fightBody(bare)).toBeDefined();
    expect(fightBody(bare)?.shown ?? []).toEqual([]);
    expect(fightBody(packState(ask({ bar: 2, barShown: ['burn'] }), WIDE).state)?.shown).toEqual(['burn']);
  });

  it('no other body changes, and with no fight asked the words handed do nothing', () => {
    const plain = packState(ask({ bar: 3 }), WIDE).state;
    const handed = packState(ask({ bar: 3, barShown: ['bleed', 'burn'] }), WIDE).state;
    expect(fightBody(handed)?.shown).toEqual(['bleed', 'burn']);
    expect(others(handed)).toEqual(others(plain));
    expect(handed.enemies.map((e) => [e.pos.x, e.pos.y])).toEqual(plain.enemies.map((e) => [e.pos.x, e.pos.y]));
    expect(handed.boss?.enemyId).toBe(plain.boss?.enemyId);
    // No fight: the lay as it is without the word, body for body.
    const none = packState(ask({ barShown: ['bleed', 'burn'] }), WIDE).state;
    expect(none.boss).toBeNull();
    expect(none.enemies.map((e) => e.shown)).toEqual(STATUS_LAY.bodies.map((b) => [...b.shown]));
  });

  it('words handed bring no stacks of the lay\'s own: a row of a count holds none, so its Chill bears no pip', () => {
    // The lay's own row hands its stacks of Chill where pips are asked.
    const own = packState(ask({ bar: 1, pips: 'corner' }), WIDE).state;
    const ownStacks = { ...statusStacksOf(fightBody(own)!.id) };
    const ownOthers = own.enemies.filter((e) => e.id !== own.boss?.enemyId).map((e) => ({ ...statusStacksOf(e.id) }));
    expect(ownStacks).toEqual(STATUS_BAR.stacks);
    // Words handed: Chill is shown and no stack is handed with it; the other bodies keep theirs.
    const handed = packState(ask({ bar: 1, pips: 'corner', barShown: ['chill', 'rot'] }), WIDE).state;
    expect(fightBody(handed)?.shown).toEqual(['chill', 'rot']);
    expect(statusStacksOf(fightBody(handed)!.id)).toEqual({});
    const kept = handed.enemies.filter((e) => e.id !== handed.boss?.enemyId).map((e) => ({ ...statusStacksOf(e.id) }));
    expect(kept).toEqual(ownOthers);
    expect(kept.some((s) => Object.keys(s).length > 0)).toBe(true);
  });
});
