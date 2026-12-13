// M9 (kit/07-QUALITY-BAR.md l.41; the gate's seam, tools/GATE-2.md row M9) for the lords of lands 1 to 4: every
// attack card of the four lords is played headless in his own fight; a card whose plan line names a ground
// mark lays it before the hit, and a card whose line says none lays none.
// THE PLAY: one fight a land, the rider without a body held within the reach of every card (lord-suite.ts,
// inRange), each phase for two whole loops and then through its gate. Every card of a lord is played so: the
// loops', the entry cards, the fallback and the signature.
// A GROUND MARK is a hazard of the lord first seen in its tell that is no neutral cue (`own.effect: 'none'`),
// as the enemies' M9 reads it (tests/sim/enemies/m9.test.ts).
// THE COUNT, where the plan's words count the marks ("Two forked Fissure strips", "Three joined Bolt segments"):
// the marks of the shape the plan's term names, a mark laid in pieces counted once. A curved lane is laid in
// straight pieces (B4: the contract has no curved shape; `own.side` and `own.piece`), and they are one lane.
// A mark of another shape laid beside the counted ones (W6: "with a joined root knot", a circle beside the two
// strips) is a mark, is held to stand before it hurts, and is not one of the counted.
// THE PLAN'S SIDE is the data's view of the attack cards (attackCard('lords', <heading>).groundMark: whether
// the card lays a mark, and how many where the plan's words count them), held against the gate's own list row
// by row (pipeline/GROUND-MARKS.tsv, the cell `mark`). Nothing of the game is typed here.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import type { AttackMarkShape } from '../../../../src/data/index';
import { wholeOf } from '../../../../src/sim/contract/index';
import type { AnyShape } from '../../../../src/sim/contract/index';
import { attackCard, attackCardLaysMark, attackCardsOf } from '../../../../src/data/index';
import { lordOf } from '../../../../src/sim/boss/lords/index';
import { enter, hazards, lordFixture, own, tick, toGate, until } from './helpers';
import { inRange } from './lord-suite';
import { ROOT } from './plan-lords';

/**
 * The limit of one test of this file on the machine's own clock, named (the lead's rule of Dec 4, 2026, 1:22 AM
 * MT; O1000). Of the test alone: no rule of the game reads it.
 */
const FILE_LIMIT_MS = 240_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

const LANDS = [1, 2, 3, 4];
/** The whole loops played of each phase: of the test, no number of the game. */
const LOOPS = 2;
const LIST = 'pipeline/GROUND-MARKS.tsv';

/** One hazard of the lord as the play saw it. */
interface Seen {
  /** The play of a card it was first seen in: the phase, the loop, the place in the loop, the card. */
  play: string;
  /** The loop of that play, from zero. */
  loop: number;
  /** What it was when first seen: a tell's mark, or already hurting. */
  first: string;
  at: number;
  /** The tick it first hurt; -1 while it never did. */
  liveAt: number;
  neutral: boolean;
  /** The shape it was laid as (the contract's). */
  kind: AnyShape['kind'];
  /** The mark it is a piece of: its own id, or the side of the card whose pieces it is one of. */
  mark: string;
}

/** The contract's shapes that a mark of each of the plan's words is laid as (of the test; laneBox() of the lords' geometry lays a lane as the contract's box: the keeper's row O823). */
const LAID_AS: Record<AttackMarkShape, readonly AnyShape['kind'][]> = {
  line: ['box'],
  lane: ['box'],
  strip: ['box'],
  box: ['box'],
  // A ring with a wedge left dry is laid as sectors with an inner edge (B2, B5).
  ring: ['circle', 'ring', 'sector'],
  cone: ['sector'],
};

interface Played {
  /** The cards by code, each with the plays that reached a strike. */
  plays: Map<string, Set<string>>;
  seen: Map<string, Seen[]>;
  heading: Record<string, string>;
  name: string;
}

const memo = new Map<number, Played>();

/** The lord's whole fight, played once a land. */
function play(land: number): Played {
  const done = memo.get(land);
  if (done) return done;
  const f = lordFixture({ land });
  enter(f);
  const lord = lordOf(f.ctx, land);
  const plays = new Map<string, Set<string>>();
  const byId = new Map<number, Seen & { card: string }>();
  const limit = f.ctx.ticks(f.data.number('lord_level_length_s'));
  const phases = lord.section.order.length;
  for (let phase = 1; phase <= phases; phase++) {
    const from = own(f).loop;
    let n = 0;
    while (own(f).loop < from + LOOPS) {
      if (n++ > limit) throw new Error(`land ${land}: phase ${phase} does not come to ${LOOPS} loops in the level's length`);
      inRange(f);
      const o = own(f);
      const key = `${o.phase}/${o.loop}/${o.slot}/${o.card}`;
      if (o.step === 'strike') {
        if (!plays.has(o.card)) plays.set(o.card, new Set());
        plays.get(o.card)!.add(key);
      }
      const now = f.state.clock.tick;
      for (const h of hazards(f)) {
        const s = byId.get(h.id);
        if (!s) byId.set(h.id, { card: o.card, play: key, loop: o.loop - from, first: h.phase, at: now, liveAt: h.phase === 'live' ? now : -1, neutral: h.own['effect'] === 'none', kind: wholeOf(h.shape).kind, mark: h.own['piece'] === undefined ? `${h.id}` : `${key}/side ${String(h.own['side'])}` });
        else if (s.liveAt < 0 && h.phase === 'live') s.liveAt = now;
      }
      tick(f);
    }
    if (phase < phases) {
      toGate(f);
      until(f, () => own(f).step !== 'break', 'the break ends');
    }
  }
  const seen = new Map<string, Seen[]>();
  for (const s of byId.values()) {
    if (!seen.has(s.card)) seen.set(s.card, []);
    seen.get(s.card)!.push(s);
  }
  const out = { plays, seen, heading: lord.section.cardHeading, name: lord.section.name };
  memo.set(land, out);
  return out;
}

/** The gate's list: a row a card, by the card's heading. */
const rows = (() => {
  const lines = readFileSync(join(ROOT, LIST), 'utf8').split('\n').filter((l) => l.trim() !== '' && !l.startsWith('#'));
  const head = lines[0]!.split('\t').map((c) => c.trim());
  return lines.slice(1).map((l) => Object.fromEntries(l.split('\t').map((c, i) => [head[i]!, c.trim()])) as Record<string, string>);
})();

/** The cards of one lord in the plan's order: the data's lords' cards whose heading ends with his name. */
const cardsOf = (land: number): { code: string; heading: string }[] => {
  const name = lordFixture({ land }).data.tables.levels.find((l) => l.number === land)!.lord!.name;
  return attackCardsOf('lords').filter((c) => c.card.endsWith(`, ${name}`)).map((c) => ({ code: c.card.split('.')[0]!, heading: c.card }));
};

const counted = { withMark: 0, without: 0, names: [] as string[] };

describe('M9: a card of the lords of lands 1 to 4 lays the ground mark its plan line names before the hit, and none where it says none', () => {
  for (const land of LANDS) {
    for (const { code, heading } of cardsOf(land)) {
      const lays = attackCardLaysMark('lords', heading);
      it(`M9: ${heading}: ${lays ? 'a mark before the hit' : 'no mark'}`, () => {
        const p = play(land);
        // The card is one of his, under this heading, and the play reached its strike.
        expect(p.heading[code]).toBe(heading);
        expect(heading.endsWith(`, ${p.name}`)).toBe(true);
        const reached = p.plays.get(code);
        expect(reached?.size ?? 0).toBeGreaterThan(0);
        // The gate's list holds the card once, and says of its mark what the data says.
        const listed = rows.filter((r) => r['set'] === 'lords' && r['card'] === heading);
        expect(listed).toHaveLength(1);
        expect(listed[0]!['mark'] !== 'none').toBe(lays);
        const marks = (p.seen.get(code) ?? []).filter((s) => !s.neutral);
        if (!lays) {
          expect(marks).toHaveLength(0);
          counted.without += 1;
          return;
        }
        // Each mark stands as a tell before it hurts; none comes already hurting.
        expect(marks.length).toBeGreaterThan(0);
        for (const m of marks) {
          expect(m.first).toBe('tell');
          if (m.liveAt >= 0) expect(m.at).toBeLessThan(m.liveAt);
          // A play of the phase's first loop is whole before the gate: its marks all came to hurt.
          if (m.loop === 0) expect(m.liveAt).toBeGreaterThan(m.at);
        }
        // Every play of the card lays its marks: as many as the plan's words count, where they count every
        // mark of the card; else one at least for each mark the line names.
        const named = attackCard('lords', heading).groundMark.marks;
        const every = named.every((m) => m.count !== undefined);
        const count = named.reduce((sum, m) => sum + (m.count ?? 1), 0);
        expect(named.length).toBeGreaterThan(0);
        for (const key of reached!) {
          const ofPlay = marks.filter((m) => m.play === key);
          // Where the words count: of each named mark the marks of its shape, a mark in pieces once.
          const ofShape = named.reduce((sum, n) => sum + new Set(ofPlay.filter((m) => LAID_AS[n.shape].includes(m.kind)).map((m) => m.mark)).size, 0);
          if (every) expect(ofShape).toBe(count);
          else expect(new Set(ofPlay.map((m) => m.mark)).size).toBeGreaterThanOrEqual(count);
        }
        // No mark of the card belongs to a play that never struck.
        for (const m of marks) expect(reached!.has(m.play)).toBe(true);
        counted.withMark += 1;
      });
    }
  }

  it('M9: the count of the lords\' cards of lands 1 to 4 with a ground mark and without, each beside the plan\'s', () => {
    const mine = LANDS.flatMap((land) => cardsOf(land));
    const names = LANDS.map((land) => play(land).name);
    // Every row of the list that is one of these four lords' is a card played here, and no other row is.
    const listed = rows.filter((r) => r['set'] === 'lords' && names.some((n) => r['card']!.endsWith(`, ${n}`)));
    expect(listed.map((r) => r['card']).sort()).toEqual(mine.map((c) => c.heading).sort());
    // Every card his rules hold is one of them.
    for (const land of LANDS) expect(Object.keys(lordOf(lordFixture({ land }).ctx, land).cards).sort()).toEqual(cardsOf(land).map((c) => c.code).sort());
    const planWith = listed.filter((r) => r['mark'] !== 'none').length;
    const planWithout = listed.length - planWith;
    expect(counted.withMark).toBe(planWith);
    expect(counted.without).toBe(planWithout);
    console.log(`M9: the lords of lands 1 to 4 (${names.join(', ')}; their cards ${mine.map((c) => c.code).join(' ')}): with a ground mark ${counted.withMark} (the plan's ${planWith}), without ${counted.without} (the plan's ${planWithout})`);
  });
});
