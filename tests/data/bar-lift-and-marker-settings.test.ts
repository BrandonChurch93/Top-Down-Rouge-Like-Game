// The two settings of a small health bar's lift (kit/addenda/039, a small bar lifts over a long pose) and the two
// of the edge marker for a hidden danger mark (kit/addenda/041), each read from the addendum's own line by the
// addendum's row of pipeline/addenda.where.tsv, each under the addendum's own name (the lead's addenda of Dec 6,
// 2026, 6:51 AM and 6:53 AM MT: "The data builder lays the where-file's row for this heading in round T52").
// No name and no number of an addendum is typed here: every one is read from the addendum's list, and what is
// held of them is what the addendum's own words say of them, so that a line mended into a value the scene cannot
// be built on fails here by name.
// The code that reads them is the scene builder's (039: src/scenes/level/kinds.ts, until this row his two named
// counts); nothing of 041 is built when its row is laid.
import { describe, expect, it } from 'vitest';
import { addendum, held, holdsTheList, lines, num, prov, READS_CARRIED_FILES_MS } from './addendum-list';

/** The lines between the addendum's heading and the next heading. */
const under = (a: ReturnType<typeof addendum>): string[] => {
  const out: string[] = [];
  for (let i = a.start + 1; a.start >= 0 && i < a.text.length && !/^#{1,6} /.test(a.text[i]!); i++) out.push(a.text[i]!);
  return out;
};
/** The numbered rules of the addendum that name the setting in code marks. */
const rulesOf = (a: ReturnType<typeof addendum>, name: string): string[] => a.text.filter((t) => /^\d+\. /.test(t) && t.includes(`\`${name}\``));

describe('the settings of a small bar\'s lift (addendum 039)', () => {
  const a = addendum('039');

  it('holds the two lines of the addendum\'s list as two settings of the data, at the line\'s writing, and no other setting of that file', () => {
    holdsTheList(a, '039');
  }, READS_CARRIED_FILES_MS);

  it('holds two whole counts of steps above nought, with no unit in the value ("Each is a count of steps of the rules"), each named by a rule', () => {
    expect(a.listed.length).toBeGreaterThan(0);
    expect(under(a).some((t) => t.includes('Each is a count of steps of the rules')), 'the addendum\'s own word of the kind').toBe(true);
    for (const l of a.listed) {
      expect(held[l.name]!.kind, l.name).toBe('number');
      expect(held[l.name]!.unitInValue, l.name).toBeUndefined();
      expect(Number.isInteger(num(l.name)), `${l.name}: ${l.written}`).toBe(true);
      expect(num(l.name), l.name).toBeGreaterThan(0);
      expect(rulesOf(a, l.name).length, `a rule that names ${l.name}`).toBeGreaterThan(0);
    }
  }, READS_CARRIED_FILES_MS);

  it('holds the addendum\'s own sentence of the counts: the plan\'s setting it names says how many steps stand in a second, at the number it writes, and its two counts of steps are the list\'s', () => {
    // "(`sim_step_hz` says how many stand in a second: 60 today, so 20 steps are a third of a second and 8 steps about an eighth)"
    const said = under(a).map((t) => /\(`([a-z_]+)` says how many stand in a second: (\d+) today, so (\d+) steps [^)]*? and (\d+) steps [^)]*\)/.exec(t)).find((m) => m);
    expect(said, 'the sentence that names the plan\'s setting of the steps in a second').toBeDefined();
    const [, perSecond, today, first, second] = said!;
    expect(prov[perSecond!]?.file.startsWith('game-plan/'), perSecond).toBe(true);
    const at = prov[perSecond!]!;
    expect(lines(at.file)[at.line - 1], `${at.file} line ${at.line}`).toContain(`\`${perSecond}\``);
    expect(num(perSecond!), `${perSecond}: the sentence says ${today} today`).toBe(Number(today));
    expect(a.listed.map((l) => num(l.name)), 'the sentence\'s two counts, in the list\'s order').toEqual([Number(first), Number(second)]);
  }, READS_CARRIED_FILES_MS);

  it('holds an ease of more than one step ("It never moves its whole way in one step"), on the setting that rule names', () => {
    const rule = a.text.find((t) => /^\d+\. /.test(t) && t.includes('It never moves its whole way in one step'));
    expect(rule, 'the rule of the ease').toBeDefined();
    const names = a.listed.filter((l) => rule!.includes(`\`${l.name}\``));
    expect(names.map((l) => l.name), 'the one setting the rule of the ease names').toHaveLength(1);
    expect(num(names[0]!.name), names[0]!.name).toBeGreaterThan(1);
  }, READS_CARRIED_FILES_MS);
});

describe('the settings of the edge marker for a hidden danger mark (addendum 041)', () => {
  const a = addendum('041');

  it('holds the two lines of the addendum\'s list as two settings of the data, at the line\'s writing, and no other setting of that file', () => {
    holdsTheList(a, '041');
  }, READS_CARRIED_FILES_MS);

  it('holds a share of 1 and a length in L, each above nought ("a share of 1 and a length in L"), each named by the rule that says when the marker shows', () => {
    expect(under(a).some((t) => t.includes('a share of 1 and a length in L')), 'the addendum\'s own word of the kinds').toBe(true);
    expect(a.listed).toHaveLength(2);
    const inL = a.listed.filter((l) => held[l.name]!.unitInValue !== undefined);
    const shares = a.listed.filter((l) => held[l.name]!.unitInValue === undefined);
    expect(inL.map((l) => held[l.name]!.unitInValue)).toEqual(['L']);
    expect(shares).toHaveLength(1);
    for (const l of a.listed) {
      expect(held[l.name]!.kind, l.name).toBe('number');
      expect(num(l.name), l.name).toBeGreaterThan(0);
    }
    expect(num(shares[0]!.name), shares[0]!.name).toBeLessThanOrEqual(1);
    // the name of the length says its unit, as the plan's own names of a length in L do
    expect(inL[0]!.name.endsWith('_L'), inL[0]!.name).toBe(true);
    const rule = a.text.find((t) => /^\d+\. When it shows\./.test(t));
    expect(rule, 'the rule "When it shows."').toBeDefined();
    for (const l of a.listed) expect(rule!, l.name).toContain(`\`${l.name}\``);
  }, READS_CARRIED_FILES_MS);

  it('holds a reach no shorter than the farthest paint the addendum\'s own fact says a rider could still ride into', () => {
    // "The reach's start value is the scene builder's ...: 3.5 L. The farthest paint a rider could still ride into lay 3.155 L away"
    const fact = a.text.map((t) => /The reach's start value is .*: (\d+(?:\.\d+)?) L\. The farthest paint a rider could still ride into lay (\d+(?:\.\d+)?) L away/.exec(t)).find((m) => m);
    expect(fact, 'the fact of the reach').toBeDefined();
    const reach = a.listed.find((l) => held[l.name]!.unitInValue !== undefined)!;
    expect(num(reach.name), `${reach.name}: the fact's start value`).toBe(Number(fact![1]));
    expect(num(reach.name), `${reach.name}: the farthest paint`).toBeGreaterThanOrEqual(Number(fact![2]));
  }, READS_CARRIED_FILES_MS);
});
