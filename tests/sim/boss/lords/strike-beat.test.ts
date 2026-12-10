// THE BEAT A MARK OF A LORD STRIKES ON: the contract's Hazard.strikeBeat (src/sim/contract/types.ts, row O2229;
// the contract builder's ask of Dec 9, 2026, 7:56 PM MT: "write strikeBeat beside own.part"; the lead's
// ruling ld5m of 10:00 PM MT for the other lords' cards whose Tell line counts a first and a second beat).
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

/**
 * THE CARDS WHOSE TELL COUNTS THE SIGN OF A FIRST AND A SECOND BEAT (the lead's ruling ld5m of Dec 9, 2026,
 * 10:00 PM MT: "your pick YES stands ... the plan's Tell line deciding"), each with the line of its Tell in
 * game-plan/ENEMIES-lords.md and the two words of the card's own key (`own.part`) in the order they strike:
 *  - l.342 D5 "the first has a single traveling stripe and the second has twin dashes";
 *  - l.364 D7 "One moving tile stripe identifies the first pair and two stripes the second";
 *  - l.498 A3 "The first is an outer dashed stripe ... The second is striped twice";
 *  - l.520 A5 "Four Landing rings in two groups ... Falling dashes count beats";
 *  - l.531 A6 "One notch marks the disk, two the sweep";
 *  - l.542 A7 "one notch on the first and two on the second";
 *  - l.642 G8 "One crescent identifies the first and two the second";
 *  - l.698 R4 "one bar for the first opposite pair, two slotted bars for the second";
 *  - l.720 R6 "Pair one has one set of moving ticks. Pair two has two sets of hollow ticks".
 */
const COUNTED: { lord: string; code: string; line: string; parts: [string, string]; each?: number }[] = [
  { lord: 'Pharaoh of Dust', code: 'D5', line: 'l.342', parts: ['first', 'second'] },
  { lord: 'Pharaoh of Dust', code: 'D7', line: 'l.364', parts: ['first', 'second'] },
  { lord: 'The Ashen Monarch', code: 'A3', line: 'l.498', parts: ['outer', 'inner'] },
  { lord: 'The Ashen Monarch', code: 'A5', line: 'l.520', parts: ['first', 'second'] },
  { lord: 'The Ashen Monarch', code: 'A6', line: 'l.531', parts: ['disk', 'sweep'] },
  { lord: 'The Ashen Monarch', code: 'A7', line: 'l.542', parts: ['first', 'second'] },
  { lord: 'The Gloaming Queen', code: 'G8', line: 'l.642', parts: ['first', 'second'] },
  // "Opposite corners pair by beat" (l.697): two slabs a pair; "Four Cone marks in two opposite pairs" (l.720).
  { lord: 'The Dawn Archon', code: 'R4', line: 'l.697, l.698', parts: ['first', 'second'], each: 2 },
  { lord: 'The Dawn Archon', code: 'R6', line: 'l.720', parts: ['first', 'second'], each: 2 },
];

interface PlayedMark { part: string; beat: number | undefined; liveAt: number | null; moved: boolean }

/**
 * A card of a lord from its tell to its recovery, the stub rider held at the spot: what each of its marks
 * says of its beat on every tick it stands, and the tick it was first seen live.
 */
function playOf(lord: string, code: string): PlayedMark[] {
  const f: LordFixture = lordFixture({ land: landOf(lord) });
  toCard(f, code);
  const marks = (): Hazard[] => hazards(f).filter((h) => h.own['card'] === code);
  const seen = new Map<number, PlayedMark>();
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

describe.each(COUNTED)('$code of $lord: its marks say the beat they strike on ($line)', ({ lord, code, parts, each }) => {
  let marks: PlayedMark[] | null = null;
  const play = (): PlayedMark[] => (marks ??= playOf(lord, code));

  it('the card lays marks of its first beat and of its second, and of no other', () => {
    const laid = play().map((m) => m.part);
    for (const p of parts) expect(laid.filter((x) => x === p).length, `marks of the part ${p}`).toBeGreaterThan(0);
    expect(laid.filter((x) => !parts.includes(x))).toEqual([]);
    if (each !== undefined) expect([...laid].sort()).toEqual(parts.flatMap((p) => Array.from({ length: each }, () => p)).sort());
  });

  it('a mark of the first says the beat one and a mark of the second the beat two, from the tick it is laid', () => {
    for (const m of play()) expect(m.beat, `a mark of the part ${m.part}`).toBe(parts.indexOf(m.part) + 1);
  });

  it('the beat is never moved, from the tell to the recovery', () => {
    for (const m of play()) expect(m.moved, `a mark of the part ${m.part}`).toBe(false);
  });

  it('the marks that say the beat one go live first, those that say two after them', () => {
    const lives = (beat: number): number[] => play().filter((m) => m.beat === beat).map((m) => m.liveAt ?? Number.NaN);
    const [one, two] = parts.map((_, i) => lives(i + 1)) as [number[], number[]];
    expect(one.length + two.length).toBe(play().length);
    for (const t of [...one, ...two]) expect(Number.isNaN(t), 'a mark that never went live').toBe(false);
    expect(Math.max(...one)).toBeLessThan(Math.min(...two));
  });
});

// B5 The Toll Returns (l.264 "Give the first outward wake one stripe and the second inward drain surge two
// dotted stripes, both visible from lock"): the card lays ONE mark, printed whole from the lock to the
// crest's last tick (the lead's ruling of Dec 6, 2026, 10:16 AM MT; baron.ts), and that one mark strikes on
// both beats. The contract's word says "which beat of the card's strike this mark strikes on": one number,
// and either would say a thing that is not so of the other beat.
// PICK (l.264; types.ts, Hazard.strikeBeat "Absent: a card of one beat, and a maker that says none"): the mark
// says no beat. To undo: a word of the contract for a mark of two beats, or two marks laid for the one ring.
describe('B5 The Toll Returns of The Drowned Baron: one mark for its two beats (l.264)', () => {
  it('the card lays one mark, which goes live, turns a warning again and goes live again, and says no beat', () => {
    const code = 'B5';
    const f: LordFixture = lordFixture({ land: landOf('The Drowned Baron') });
    toCard(f, code);
    const marks = (): Hazard[] => hazards(f).filter((h) => h.own['card'] === code);
    const ids = new Set<number>();
    const phases: string[] = [];
    const beats = new Set<number | undefined>();
    while (!onStep(f, 'recovery', code)) {
      for (const h of marks()) {
        ids.add(h.id);
        beats.add(h.strikeBeat);
        if (phases[phases.length - 1] !== h.phase) phases.push(h.phase);
      }
      put(f, spot(f));
      tick(f);
    }
    expect(ids.size).toBe(1);
    expect(phases).toEqual(['tell', 'live', 'tell', 'live']);
    expect([...beats]).toEqual([undefined]);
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
