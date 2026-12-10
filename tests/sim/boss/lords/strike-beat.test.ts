// THE BEAT A MARK OF A LORD STRIKES ON: the contract's Hazard.strikeBeat (src/sim/contract/types.ts, row O2229;
// the contract builder's ask of Dec 9, 2026, 7:56 PM MT: "write strikeBeat beside own.part").
//
// The plan, game-plan/ENEMIES-lords.md: l.697 (R4 Marble Sentence) "Opposite corners pair by beat"; l.698
// "one bar for the first opposite pair, two slotted bars for the second"; l.720 (R6 First Light) "Pair one has
// one set of moving ticks. Pair two has two sets of hollow ticks and a longer travel preview. The second pair
// starts filling only after the first has resolved." The contract: "which beat of the card's strike this mark
// strikes on, counted from one: 1 on the marks that go live first, 2 on those that go live second ...
// Written by its maker ONCE, on the tick it lays the mark, and never moved."
//
// No number of the game is typed: a lord is found by his name, a card by its code; the beats are counted.
import { describe, expect, it, vi } from 'vitest';
import type { Hazard } from '../../../../src/sim/contract/index';
import { strikeBeatStrays } from '../../../../src/sim/contract/index';
import { hazards, lordFixture, tick } from './helpers';
import type { LordFixture } from './helpers';
import { fightOf, landOf, lands, onStep, put, spot, toCard } from './plays';

/** The lead's rule of Dec 4, 2026, 1:22 AM MT: a test that rides the real loop names its own limit, the least the rule names. */
const FILE_LIMIT_MS = 240_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

const ARCHON = 'The Dawn Archon';
/** The beats as a card's own key names its pairs (archon.ts, `own.part`), in the order they strike. */
const PARTS = ['first', 'second'];

/**
 * A card of the Archon from its tell to its recovery: what each of its marks says of its beat on every tick
 * it stands, and the tick it was first seen live.
 */
function playOf(code: string, name: string): { part: string; beat: number | undefined; liveAt: number | null; moved: boolean }[] {
  const f: LordFixture = lordFixture({ land: landOf(ARCHON) });
  toCard(f, code);
  const marks = (): Hazard[] => hazards(f).filter((h) => h.attack === name);
  const seen = new Map<number, { part: string; beat: number | undefined; liveAt: number | null; moved: boolean }>();
  for (const h of marks()) seen.set(h.id, { part: String(h.own['part']), beat: h.strikeBeat, liveAt: null, moved: false });
  while (!onStep(f, 'recovery', code)) {
    for (const h of marks()) {
      const m = seen.get(h.id);
      // Every mark of the card is laid on the first tick of its tell.
      expect(m, `${code}: a mark laid after the tell began`).toBeDefined();
      if (h.strikeBeat !== m!.beat) m!.moved = true;
      if (h.phase === 'live' && m!.liveAt === null) m!.liveAt = f.state.clock.tick;
    }
    put(f, spot(f));
    tick(f);
  }
  return [...seen.values()];
}

describe.each([
  { code: 'R4', name: 'Marble Sentence', lines: 'l.697, l.698' },
  { code: 'R6', name: 'First Light', lines: 'l.720' },
])('$code $name: its pairs say the beat they strike on ($lines)', ({ code, name }) => {
  let marks: ReturnType<typeof playOf> | null = null;
  const play = (): ReturnType<typeof playOf> => (marks ??= playOf(code, name));

  it('the card lays two marks of each pair', () => {
    expect(play().map((m) => m.part).sort()).toEqual(PARTS.flatMap((p) => [p, p]));
  });

  it('a mark of the first pair says the beat one and a mark of the second pair the beat two, from the tick it is laid', () => {
    for (const m of play()) expect(m.beat, `a mark of the ${m.part} pair`).toBe(PARTS.indexOf(m.part) + 1);
  });

  it('the beat is never moved, from the tell to the recovery', () => {
    for (const m of play()) expect(m.moved, `a mark of the ${m.part} pair`).toBe(false);
  });

  it('the marks that say the beat one go live first, those that say two after them', () => {
    const lives = (beat: number): number[] => play().filter((m) => m.beat === beat).map((m) => m.liveAt ?? Number.NaN);
    const [one, two] = [lives(PARTS.indexOf('first') + 1), lives(PARTS.indexOf('second') + 1)];
    expect(one.length + two.length).toBe(play().length);
    for (const t of [...one, ...two]) expect(Number.isNaN(t), 'a mark that never went live').toBe(false);
    expect(Math.max(...one)).toBeLessThan(Math.min(...two));
  });
});

describe('a beat a lord\'s mark says, on every card of a loop of every phase of every lord', () => {
  it('is a whole number, one or more (the contract\'s guard, strikeBeatStrays)', () => {
    for (const land of lands()) {
      for (const m of fightOf(land)) {
        expect(strikeBeatStrays({ strikeBeat: m.beat } as Hazard), `land ${land}, ${m.card}, mark ${m.id}: the beat ${String(m.beat)}`).toBe(false);
      }
    }
  });

  it('counts the order its play\'s marks go live in: a mark of a lesser beat is live before a mark of a greater', () => {
    let said = 0;
    for (const land of lands()) {
      const plays = new Map<number, typeof fightOf extends (l: number) => (infer M)[] ? M[] : never>();
      for (const m of fightOf(land)) plays.set(m.play, [...(plays.get(m.play) ?? []), m]);
      for (const [play, marks] of plays) {
        const told = marks.filter((m) => m.beat !== undefined && m.liveAt !== null);
        said += told.length;
        for (const a of told) for (const b of told) {
          if (a.beat! < b.beat!) expect(a.liveAt!, `land ${land}, play ${play} of ${a.card}: beat ${a.beat} before beat ${b.beat}`).toBeLessThan(b.liveAt!);
        }
      }
    }
    // The clause asks something: a mark of some lord says its beat and went live.
    expect(said, 'the marks that say a beat').toBeGreaterThan(0);
  });
});
