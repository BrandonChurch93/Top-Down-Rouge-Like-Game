// A LANE'S TEETH ON A STATE THAT CARRIES THE WORD (round T52; the lead's ruling of Dec 6, 2026, 5:23 AM MT:
// "THE WORD teeth IS WIRED, T52: the contract builder names the word and its place on a lane's telling; the
// lords builder writes it for Castellan Vane's Pike Wall alone; your hand-in for T52 follows the contract's
// sha, red first on a state that carries the word, and a lane without the word is drawn px for px as today").
// THE CONTRACT: src/sim/contract/types.ts, DANGER_MARK_KINDS, `teeth` right behind `stampede` (the contract
// builder's mail of 5:30 AM MT: "Written by its maker in place of 'stampede' on the Pike Wall's two rows; it
// says the dress of the TELL; the strike wears none"); src/sim/contract/marks.ts, teethStrays.
//
// THE LAW:
//   - the Pike Wall's two rows laid into a state with the word in Hazard.mark.kind, through the scene's model
//     and the game's painter with nothing handed by hand: in their tell the rows' items say the word, and the
//     painter lays on each all that it lays on the same row saying `stampede`, part for part and in that
//     order, and the teeth besides; none at the tell's first frame;
//   - with Reduce Motion on in the scene the same holds, and the teeth are the stepped ones: never more than
//     without it, fewer at some share, as many at the tell's end;
//   - on the tick the rows hurt the items are the items of the rows saying `stampede` but for the word, and
//     the painter lays part for part what it lays on those: the strike wears none;
//   - the rows break nothing of the word's bounds that a shape can break (teethStrays);
//   - no other word of the contract's kinds, and no absent one, asks the teeth: a lane without the word is
//     laid as it was.
//
// The rows are the dev lay's (src/world/marks/dev/teeth-lay.ts: the card's own measures by the rules' own
// tools, mirrored from src/sim/boss/lords/vane.ts), with the word the test asks. No picture is read.
import { describe, expect, it, vi } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { DANGER_MARK_KINDS, HAZARD_MARK_KINDS, makeFixture, parseLevelId, teethStrays } from '../../../src/sim/contract/index';
import type { Hazard, HazardMark } from '../../../src/sim/contract/index';
import type { WorldItem } from '../../../src/contracts/world';
import { REDUCE_MOTION_BIT, TEETH } from '../../../src/world/marks/numbers';
import { hazard } from '../../../src/world/marks/paint';
import { teethAsk } from '../../../src/world/marks/teeth';
import { layTeeth, teethCardOf } from '../../../src/world/marks/dev/teeth-lay';
import { recorder, type Part } from './raster';
import { READ_LIMIT_MS } from './limits';

vi.setConfig({ testTimeout: READ_LIMIT_MS });

type Word = HazardMark['kind'];
/** The word the rows said before the round, and the round's. */
const PLAIN: Word = 'stampede';
const WORD = TEETH.word as Word;
/** The test's own: a px of the picture in L, as the game's sink names it on a wide window. */
const POINT_L = 1 / 96;
const SHARES = [0.2, 0.5, 0.8, 1];

interface Laid { rows: Hazard[]; items: WorldItem[] }

/** The two rows in a state with a word, in their tell at a share or on the tick they hurt, and the scene's items of them. */
function scene(word: Word, live: boolean, share: number, reduce = false): Laid {
  const f = makeFixture();
  const tick = f.state.clock.tick;
  const middle = { x: f.state.rider.pos.x, y: f.state.rider.pos.y };
  const { rows } = layTeeth(f.state, f.data, parseLevelId(f.state.meta.start.level).land, teethCardOf(), { middle, tick, live, share }, word);
  const model = new SceneModel();
  if (reduce) model.setReduceMotion(true);
  model.tick(f.state, []);
  const ids = rows.map((h) => h.id);
  // Less the mark's listing once more as its EDGES over the weapons' shapes (the scene's flip of
  // MARK_EDGES_LISTED, src/scenes/level/kinds.ts, DrawItem.edges; the lead's order of Dec 6, 2026, 10:03 PM
  // MT): this test reads how the mark is listed ON THE GROUND; its edges are held by edges.test.ts.
  const items = model.list(f.state, 0).filter((it) => it.kind === 'hazard' && ids.includes(it.id) && it.edges !== true).map((it) => ({ ...it }) as unknown as WorldItem);
  return { rows, items };
}

function laid(it: WorldItem): Part[] {
  const { sink, parts } = recorder(POINT_L, 0);
  hazard(it, sink);
  return parts;
}

const same = (a: Part, b: Part): boolean => JSON.stringify(a) === JSON.stringify(b);

/** How many parts of `more` are left once every part of `less` is found in it, in order; -1 where one is not found. */
function besides(less: readonly Part[], more: readonly Part[]): number {
  let at = 0;
  for (const p of less) {
    while (at < more.length && !same(more[at]!, p)) at++;
    if (at === more.length) return -1;
    at++;
  }
  return more.length - less.length;
}

/** An item with no word of a mark: what the two states' items must share. */
const wordless = (it: WorldItem): WorldItem => ({ ...it, mark: undefined });

describe('a lane\'s teeth on a state that carries the word (T52)', () => {
  it('the word is the contract\'s, right behind `stampede`', () => {
    const kinds = DANGER_MARK_KINDS as readonly string[];
    expect(kinds).toContain(TEETH.word);
    expect(kinds.indexOf(TEETH.word)).toBe(kinds.indexOf(PLAIN) + 1);
  });

  /** The parts laid besides the plain rows' at each share of SHARES, with Reduce Motion or without. */
  const counts: Record<string, number[]> = {};
  for (const reduce of [false, true]) {
    const how = reduce ? ', Reduce Motion on in the scene' : '';
    it(`in the tell${how}: the scene's items say the word, and the painter lays the plain rows' parts in their order and the teeth besides`, () => {
      const seen: number[] = [];
      for (const share of SHARES) {
        const plain = scene(PLAIN, false, share, reduce);
        const worded = scene(WORD, false, share, reduce);
        expect(worded.items.length, `${share}`).toBeGreaterThanOrEqual(2);
        expect(worded.items.length, `${share}`).toBe(plain.items.length);
        let teeth = 0;
        for (let i = 0; i < worded.items.length; i++) {
          const it = worded.items[i]!;
          const was = plain.items[i]!;
          expect(it.mark, `${share}, item ${i}`).toBe(TEETH.word);
          expect(was.mark, `${share}, item ${i}`).toBe(PLAIN);
          expect((it.flags & REDUCE_MOTION_BIT) !== 0, `${share}, item ${i}`).toBe(reduce);
          expect(wordless(it), `${share}, item ${i}`).toEqual(wordless(was));
          const more = besides(laid(was), laid(it));
          expect(more, `${share}, item ${i}: a part of the plain row is lost or moved`).toBeGreaterThanOrEqual(0);
          teeth += more;
        }
        // Without Reduce Motion teeth stand at every share asked; with it they wait for the step (the next test).
        if (!reduce) expect(teeth, `${share}: no tooth is laid`).toBeGreaterThan(0);
        if (seen.length > 0) expect(teeth, `${share}: fewer than at the share before`).toBeGreaterThanOrEqual(seen[seen.length - 1]!);
        seen.push(teeth);
      }
      expect(seen[seen.length - 1], 'at the tell\'s end no tooth is laid').toBeGreaterThan(0);
      counts[String(reduce)] = seen;
    });
  }

  it('Reduce Motion on in the scene asks the stepped teeth: at the tell\'s end as many as without it, at some share before it fewer', () => {
    const plain = counts.false!;
    const stepped = counts.true!;
    expect(plain.length).toBe(SHARES.length);
    expect(stepped.length).toBe(SHARES.length);
    expect(stepped[SHARES.length - 1]).toBe(plain[SHARES.length - 1]);
    for (let i = 0; i < SHARES.length; i++) expect(stepped[i]!, `${SHARES[i]}`).toBeLessThanOrEqual(plain[i]!);
    expect(stepped.some((n, i) => n < plain[i]!)).toBe(true);
  });

  it('at the tell\'s first frame no tooth stands: the rows are laid as the plain ones', () => {
    const plain = scene(PLAIN, false, 0);
    const worded = scene(WORD, false, 0);
    expect(worded.items.length).toBe(plain.items.length);
    for (let i = 0; i < worded.items.length; i++) expect(laid(worded.items[i]!), `item ${i}`).toEqual(laid(plain.items[i]!));
  });

  it('on the tick the rows hurt: the items are the plain rows\' but for the word, and the painter lays the same parts (the strike wears none)', () => {
    const plain = scene(PLAIN, true, 1);
    const worded = scene(WORD, true, 1);
    expect(worded.items.length).toBeGreaterThanOrEqual(2);
    expect(worded.items.length).toBe(plain.items.length);
    for (let i = 0; i < worded.items.length; i++) {
      const it = worded.items[i]!;
      expect(it.form, `item ${i}`).toBe('live');
      expect(it.mark, `item ${i}`).toBe(TEETH.word);
      expect(wordless(it), `item ${i}`).toEqual(wordless(plain.items[i]!));
      const parts = laid(it);
      expect(parts.length, `item ${i}`).toBeGreaterThan(0);
      expect(parts, `item ${i}`).toEqual(laid(plain.items[i]!));
    }
  });

  it('the rows break nothing of the word\'s bounds that a shape can break (teethStrays)', () => {
    const { rows } = scene(WORD, false, 0.5);
    for (const h of rows) {
      expect(h.mark?.kind).toBe(TEETH.word);
      for (const fault of teethStrays(h, null)) expect(fault).not.toContain('no lane');
    }
  });

  it('no other word of the contract\'s kinds, and no absent one, asks the teeth', () => {
    expect(teethAsk(TEETH.word, false)).not.toBeNull();
    expect(teethAsk(TEETH.word, true)).not.toBeNull();
    for (const reduce of [false, true]) {
      expect(teethAsk(undefined, reduce)).toBeNull();
      for (const k of HAZARD_MARK_KINDS) if (k !== TEETH.word) expect(teethAsk(k, reduce), k).toBeNull();
      for (const k of [`${TEETH.word}.against`, `${PLAIN}.${TEETH.word}`, 'Teeth', '']) expect(teethAsk(k, reduce), k).toBeNull();
    }
  });
});
