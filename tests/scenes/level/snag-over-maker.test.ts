// THE BRIAR SNAG'S TELL IS SEEN WHILE ITS WOLF STANDS ON IT (the keeper's row O1730; the lead's ruling to
// floor reader 5 of Dec 12, 2026, 6:58 PM MT: "a fault; owner the scene builder; a failing test first").
// THE PLAN: game-plan/ENEMIES-elites.md l.111, the Alpha Dire Wolf's Triple Briar Lunge: "Strictly once at
// the final completed lunge stop ... attempts one exact LA2 Briar Snags warned neutral amber root patch";
// game-plan/ENEMIES-behaviours.md l.540, the snag's Tell.
// THE FAULT, as the row words it: the snag is laid where the wolf stands, and "lies under his own body and
// rim for its whole tell": the first a player sees of the snag is when the wolf steps off it.
// THE BED IS THE RULES' OWN: the elites' bed (tests/sim/enemies/elites/bed.ts) plays the wolf's card by the
// hand's own steps, the rider placed as the wolf's own test places him (alpha-dire-wolf.test.ts), so the
// snag is the one the game lays and not a hazard shaped by this test.
// WHAT IS HELD (stands before the cure):
//  - the ride lays one snag, a circle, and for a tick of its tell at least the wolf's middle is inside it;
//  - on every such picture the list holds the wolf's body and the snag's item.
// RED FIRST (the one thing the ruling asks): on every such picture an item of the snag is listed AFTER the
// wolf's body, so that a painter lays it over him.
// NOT ASKED HERE: how it is listed there (the same item moved, or a second one), under what it stays, and
// what a painter lays for it: the cure's own, held by the cure's own lines when it stands.
// Every number is read from the data or from the made state; the shares of a step are the test's own.
import { describe, expect, it } from 'vitest';
import type { Hazard } from '../../../src/sim/contract/index';
import { eliteNumber } from '../../../src/sim/enemies/elites/index';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { half, makeEliteBed, runOut, start } from '../../sim/enemies/elites/bed';
import { copy } from './run';

const HEADING = 'Triple Briar Lunge, Alpha Dire Wolf';
const ELITE = HEADING.slice(HEADING.indexOf(',') + 1).trim();
/** The shares of a step the pictures are read at: the test's own. */
const SHARES = [0, 1 / 2, 1] as const;
/** The rows a mark of the ground is listed in. */
const ROWS: readonly string[] = ['hazard', 'warning'];

/** One picture of the snag's tell with the wolf's middle inside it: where his body and the snag's items stand in the list. */
interface Picture { tick: number; share: number; body: number; snag: number[] }
interface Ride { snags: Hazard[]; pictures: Picture[] }

/** The wolf's card played once on the elites' bed, the scene's model ticked beside it; every picture of the snag's tell under him is kept. */
function ride(): Ride {
  const n = (key: string): number => eliteNumber(HEADING, key);
  const bed = makeEliteBed(ELITE);
  bed.rider(half(n('rangeFrom_L') + n('range_L')), 0);
  const model = new SceneModel();
  let sent = 0;
  const snags: Hazard[] = [];
  const pictures: Picture[] = [];
  const look = (): void => {
    const events = bed.ctx.events;
    if (events.length < sent) sent = 0;
    model.tick(bed.state, events.slice(sent));
    sent = events.length;
    for (const h of bed.hazards()) {
      if (h.own['form'] !== 'patch') continue;
      if (!snags.includes(h)) snags.push(h);
      if (h.phase !== 'tell' || h.shape.kind !== 'circle') continue;
      const e = bed.e;
      if (Math.hypot(e.pos.x - h.shape.x, e.pos.y - h.shape.y) >= h.shape.r) continue;
      for (const share of SHARES) {
        const list: DrawItem[] = copy(model.list(bed.state, share));
        let body = -1;
        const snag: number[] = [];
        list.forEach((o, i) => {
          if (o.kind === 'enemy' && o.id === e.id) body = i;
          if (ROWS.includes(o.kind) && o.id === h.id) snag.push(i);
        });
        pictures.push({ tick: bed.state.clock.tick, share, body, snag });
      }
    }
  };
  const at = start(bed, HEADING);
  look();
  runOut(bed, at, look);
  return { snags, pictures };
}

describe('the Briar Snag of the Alpha Dire Wolf is seen through its tell while he stands on it (O1730)', () => {
  it('the ride lays one snag, a circle, and the wolf\'s middle is inside it on a tick of its tell', () => {
    const r = ride();
    expect(r.snags.length, 'the snags the card laid').toBe(1);
    expect(r.snags[0]!.shape.kind).toBe('circle');
    expect(r.pictures.length, 'the pictures of the tell with the wolf on the snag').toBeGreaterThan(0);
  });

  it('on every such picture the list holds the wolf\'s body and the snag', () => {
    const r = ride();
    expect(r.pictures.length).toBeGreaterThan(0);
    for (const p of r.pictures) {
      const where = `tick ${p.tick}, share ${p.share}`;
      expect(p.body, `${where}: the wolf's body in the list`).toBeGreaterThanOrEqual(0);
      expect(p.snag.length, `${where}: the snag's items in the list`).toBeGreaterThan(0);
    }
  });

  it('RED FIRST: on every such picture an item of the snag is listed after the wolf\'s body', () => {
    const r = ride();
    expect(r.pictures.length).toBeGreaterThan(0);
    const under = r.pictures.filter((p) => !(p.body >= 0 && p.snag.some((i) => i > p.body)));
    expect(under.map((p) => `tick ${p.tick}, share ${p.share}: body at ${p.body}, snag at ${p.snag.join(' ')}`), 'the pictures on which the snag lies under its wolf alone').toEqual([]);
  });
});
