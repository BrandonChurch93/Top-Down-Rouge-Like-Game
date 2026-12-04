// The section of every one of the eight lords as the frame reads it (numbers.ts lordSection), against the
// plan's own lines: the loop of each phase, a phase's one-time entry card (game-plan/ENEMIES-lords.md l.40),
// the fallback and the signature, the mount and the land of his Death and reward (l.43: the last lord opens
// no land). And the frame's play of an entry card, on a lord of plain cards made here for the test (the
// lords of lands 5 and 7, who have one, are the second lords' agent's to build).
// No number of the game is typed here.
import { describe, expect, it, vi } from 'vitest';
import { lordRest, registerLord } from '../../../../src/sim/boss/lords/frame';
import type { Lord, LordCard } from '../../../../src/sim/boss/lords/frame';
import { lordKit, lordSection } from '../../../../src/sim/boss/lords/index';
import { enter, lordFixture, own, stepLog, toPhase, untilStep } from './helpers';
import type { LordFixture } from './helpers';
import { takeWords } from './plan-lords';

/**
 * The limit of one test of this file on the machine's own clock, named (the lead's rule of Dec 4, 2026, 1:22 AM
 * MT; O1000). Of the test alone: no rule of the game reads it.
 */
const FILE_LIMIT_MS = 240_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

const data = lordFixture().data;
const lands = data.tables.levels.filter((l) => l.lord).map((l) => l.number);

describe("the eight lords' sections, against the plan", () => {
  it('there are eight', () => {
    expect(lands).toHaveLength(data.tables.levels.length);
    expect(lands).toHaveLength(8);
  });

  for (const land of lands) {
    const row = data.tables.levels.find((l) => l.number === land)!;
    const heading = `${row.name}: ${row.lord!.name}`;

    it(`${row.lord!.name}: his fight order is the plan's line, word for word`, () => {
      const section = lordSection(data, land);
      const words = takeWords(heading, 'Fight order', '^I: ([^.]+)\\. II: ([^.]+)\\. III: ([^.]+)\\. Plain fallback: (\\w+)\\. Signature: (\\w+)\\.');
      section.order.forEach((slots, p) => {
        const entry = section.entry[p];
        const line = words[p]!;
        if (entry === null) expect(slots.join(', ')).toBe(line);
        else {
          // "F3 once to set the rim, then F4, F2, F6": the entry card opens the line and the loop ends it.
          expect(line.startsWith(`${entry} once`)).toBe(true);
          expect(line.endsWith(`, then ${slots.join(', ')}`)).toBe(true);
          expect(slots).not.toContain(entry);
        }
        for (const code of slots) expect(Object.keys(section.cardHeading)).toContain(code);
      });
      expect(section.entry).toHaveLength(section.order.length);
      expect(section.fallback).toBe(words[3]);
      expect(section.signature).toBe(words[4]);
      // A line that says "once" names an entry card, and no other line does.
      expect(section.entry.map((e) => e !== null)).toEqual(words.slice(0, 3).map((w) => /\bonce\b/.test(w)));
    });

    it(`${row.lord!.name}: his mount and the land he opens are the ones his Death and reward names`, () => {
      const section = lordSection(data, land);
      const [words] = takeWords(heading, 'Death and reward', 'First clear: ([^.]+)\\.');
      const stable = data.tables.catalogue['Stable']!;
      const mount = stable.items[section.mount!]!;
      expect(words!.startsWith(mount['Shown name']!.raw)).toBe(true);
      expect(words).toContain(`(${mount['Picture']!.raw.split(' ')[0]}`);
      // No other mount of the Stable is named in the line.
      const named = stable.order.filter((id) => words!.includes(stable.items[id]!['Shown name']!.raw));
      expect(named).toEqual([section.mount]);
      const next = data.tables.levels.find((l) => l.number === land + 1);
      if (next) {
        expect(section.opensLand).toBe(next.number);
        expect(words!.endsWith(`and ${next.name}`)).toBe(true);
      } else {
        // "The Archon unlocks completion, not a ninth land" (l.43).
        expect(section.opensLand).toBeNull();
        for (const l of data.tables.levels) expect(words).not.toContain(l.name);
      }
    });
  }
});

// ---------------------------------------------------------------------------------------------------
// The frame's play of an entry card

/** The first land whose lord has a one-time entry card. */
const entryLand = lands.find((land) => lordSection(data, land).entry.some((e) => e !== null))!;
const section = lordSection(data, entryLand);
const entryPhase = section.entry.findIndex((e) => e !== null) + 1;
const entryCard = section.entry[entryPhase - 1]!;

/** A lord of plain cards: every card of the section a harmless one with an opening, its times the kit's own. */
registerLord(entryLand, (_ctx, sec, kit): Lord => {
  const cards: Record<string, LordCard> = {};
  for (const code of Object.keys(sec.cardHeading)) {
    cards[code] = {
      code, name: sec.cardHeading[code]!, cls: null, tellS: kit.approachS, recoveryS: kit.restS, openS: kit.breakS, call: false,
      ready: () => true,
      tell: () => 1,
      strike: () => undefined,
    };
  }
  return { section: sec, cards, helpers: null };
});

function tells(f: LordFixture, stop: () => boolean): string[] {
  return stepLog(f, stop).filter((l) => l.step === 'tell').map((l) => l.card);
}

describe(`a phase's one-time entry card (${entryCard} of ${section.name})`, () => {
  const loop = section.order[entryPhase - 1]!;

  it('is told in full when the break ends, before the loop, at the place before its first slot', () => {
    const f = lordFixture({ land: entryLand });
    enter(f);
    toPhase(f, entryPhase);
    expect(own(f)).toMatchObject({ phase: entryPhase, step: 'tell', card: entryCard, slot: -1, loop: 0, fallback: false });
    expect(own(f).until - own(f).from).toBe(f.ctx.ticks(lordKit(f.data, entryLand).approachS));
  });

  it('is played once: the loop after it is the plan\'s, and the next loop does not begin with it', () => {
    const f = lordFixture({ land: entryLand });
    enter(f);
    toPhase(f, entryPhase);
    expect(tells(f, () => own(f).loop === 2)).toEqual([entryCard, ...loop, ...loop]);
  });

  it('follows its own plain recovery and the rest: no opening, though the loop\'s last slot has one', () => {
    const f = lordFixture({ land: entryLand });
    enter(f);
    toPhase(f, entryPhase);
    const k = lordKit(f.data, entryLand);
    const log = stepLog(f, () => own(f).loop === 1);
    const steps = log.filter((l) => l.slot === -1);
    expect(steps.map((l) => l.step)).toEqual(['tell', 'strike', 'recovery', 'rest']);
    expect(steps.every((l) => !l.open)).toBe(true);
    expect(steps[2]!.ticks).toBe(f.ctx.ticks(k.restS));
    expect(steps[3]!.ticks).toBe(f.ctx.ticks(k.restS));
    const recoveries = log.filter((l) => l.step === 'recovery' && l.slot >= 0);
    expect(recoveries.map((l) => l.open)).toEqual(recoveries.map((_, i) => i === recoveries.length - 1));
  });

  it('a Rise again in the loop does not replay it', () => {
    const f = lordFixture({ land: entryLand });
    enter(f);
    toPhase(f, entryPhase);
    untilStep(f, 'tell', loop[1]);
    lordRest(f.state, f.ctx, lordKit(f.data, entryLand).breakS);
    expect(tells(f, () => own(f).loop === 1)).toEqual(loop);
  });

  it('a Rise again in its own tell does not replay it either: the loop begins', () => {
    const f = lordFixture({ land: entryLand });
    enter(f);
    toPhase(f, entryPhase);
    lordRest(f.state, f.ctx, lordKit(f.data, entryLand).breakS);
    expect(own(f)).toMatchObject({ step: 'rest', card: '' });
    expect(tells(f, () => own(f).loop === 1)).toEqual(loop);
  });

  it('a phase without one begins with its loop\'s first card', () => {
    const f = lordFixture({ land: entryLand });
    enter(f);
    const plain = section.entry.findIndex((e, p) => e === null && p > 0) + 1;
    toPhase(f, plain);
    expect(own(f)).toMatchObject({ phase: plain, step: 'tell', card: section.order[plain - 1]![0], slot: 0 });
  });
});
