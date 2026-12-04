// A lord's section as the lords' code reads it (src/sim/boss/lords/numbers.ts lordSection, lordHelpers): from
// the data's view of the lords' fights (DV16). The proof is a second reading: this test reads the same things
// off the words of his section card with patterns of its own (the reader the code had before the view), for
// all eight lords, and holds the two against each other. No number of the game is typed here.
import { describe, expect, it, vi } from 'vitest';
import { levels } from '../../../../src/data/index';
import { bodyIdOf } from '../../../../src/sim/boss/kit';
import { hasLord, lordOf } from '../../../../src/sim/boss/lords/frame';
import { countWord, lordHelpers, lordSection, words } from '../../../../src/sim/boss/lords/numbers';
import { lordFixture } from './helpers';

/**
 * The limit of one test of this file on the machine's own clock, named (the lead's rule of Dec 4, 2026, 1:22 AM
 * MT; O1000). Of the test alone: no rule of the game reads it.
 */
const FILE_LIMIT_MS = 240_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

const ORDER = /^I: ([^.]+)\. II: ([^.]+)\. III: ([^.]+)\. Plain fallback: (\w+)\. Signature: (\w+)\./;
/** "F3 once to set the rim, then F4, F2, F6": a phase's one-time entry card, then its loop. */
const ENTRY = /^(\w+) once\b.*?, then (.+)$/;
/** "First clear: Giant Boar (MO7-1) and Blackwood Weald."; a coat after some names, a note after a picture, no land for the last. */
const REWARD = /First clear: ([^(]+?) \((MO\d+-\d+)[^)]*\),? and ([^.]+)\./;
/** "Two base Battering Rammers, cap two; ...", "Two base Dire Wolves at once." and "Two base Gloam Hounds at most.". */
const CAPS = [/\bcap (\w+);/, /^(\w+) base .+? at once\./, /^(\w+) base .+? at most\./];
const REST = /Post-call rest: ([\d.]+) s/;

const LANDS = levels.filter((l) => l.lord).map((l) => l.number);

describe('a lord\'s section from the data\'s view, against the words of his section card', () => {
  it('there are as many lords as lands with a lord in the levels, one a land', () => {
    expect(LANDS.length).toBeGreaterThan(0);
    expect(new Set(LANDS).size).toBe(LANDS.length);
  });

  for (const land of LANDS) {
    const f = lordFixture({ land });
    const section = lordSection(f.data, land);

    it(`land ${land}, ${section.name}: his phases' loops, entry cards, plain fallback and signature are his Fight order's`, () => {
      const order = ORDER.exec(words(section.heading, 'Fight order'));
      expect(order, 'the Fight order line').not.toBe(null);
      const lists = [order![1]!, order![2]!, order![3]!];
      const entries = lists.map((list) => ENTRY.exec(list));
      expect(section.entry).toEqual(entries.map((m) => (m ? m[1]! : null)));
      expect(section.order).toEqual(lists.map((list, i) => (entries[i] ? entries[i]![2]! : list).split(',').map((c) => c.trim())));
      expect(section.fallback).toBe(order![4]);
      expect(section.signature).toBe(order![5]);
      for (const code of [...section.order.flat(), section.fallback, section.signature]) expect(section.cardHeading[code], code).toBeDefined();
    });

    it(`land ${land}, ${section.name}: the mount and the land his first clear gives are his Death and reward's`, () => {
      const reward = REWARD.exec(words(section.heading, 'Death and reward'));
      expect(reward, 'the First clear line').not.toBe(null);
      const stable = f.data.tables.catalogue['Stable']!;
      const item = stable.items[section.mount!]!;
      const shown = item['Shown name']!.raw;
      const named = reward![1]!;
      expect(named === shown || named.startsWith(`${shown},`) || named.startsWith(`${shown} `), `${named} / ${shown}`).toBe(true);
      expect(item['Picture']!.raw.split(' ')[0]).toBe(reward![2]);
      const next = levels.find((l) => l.name === reward![3]);
      expect(section.opensLand).toBe(next ? next.number : null);
      // The last lord's line names no land ("and game completion").
      if (section.opensLand !== null) expect(section.opensLand).toBe(land + 1);
    });

    it(`land ${land}, ${section.name}: his helpers, or none, are his Helpers line's; the body's id is the one the land's catalogue gives its name`, () => {
      const helpers = lordHelpers(f.data, land);
      const line = words(section.heading, 'Helpers');
      const rest = REST.exec(line);
      if (helpers === null) {
        // A lord who calls none: his line names no rest after a call.
        expect(rest).toBe(null);
        return;
      }
      expect(rest, 'the Post-call rest').not.toBe(null);
      expect(helpers.postCallRestS).toBe(Number(rest![1]));
      const cap = CAPS.map((p) => p.exec(line)).find((m) => m !== null);
      expect(cap, 'the cap').toBeDefined();
      expect(helpers.cap).toBe(countWord(cap![1]!.toLowerCase()));
      expect(helpers.body).toBe(bodyIdOf(f.data, land, helpers.name));
      // The pack's name in the line begins as the body's shown name does (Wolves, Wolf).
      expect(line.includes(helpers.name.replace(/f$/, '').replace(/y$/, ''))).toBe(true);
    });

    it.skipIf(!hasLord(land))(`land ${land}, ${section.name}: the built lord's helpers are the section's`, () => {
      const lord = lordOf(f.ctx, land);
      const helpers = lordHelpers(f.data, land);
      if (helpers === null) expect(lord.helpers).toBe(null);
      else expect(lord.helpers).toMatchObject({ name: helpers.name, cap: helpers.cap, postCallRestS: helpers.postCallRestS });
    });
  }
});
