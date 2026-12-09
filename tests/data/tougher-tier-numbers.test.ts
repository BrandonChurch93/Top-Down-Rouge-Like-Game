// Two numbers the plan gives the tougher tier, which the data did not hold (found by the enemies builder on
// Dec 7, 2026; ordered by the lead, 9:37 AM MT; the names settled with the enemies builder, 9:42 AM MT):
//   game-plan/ENEMIES-behaviours.md l.88, the Changes of "Hook, Swarmer": "Tougher tier Fodder to Light, with
//     a 1.85 s recovery-to-next-tell cooldown, geometry unchanged": the card's number `tougher_cooldown_s` in
//     the view of the enemy attacks (pipeline/attacks.where.tsv), the name cards of the behaviours' view
//     hold already for their own tougher tier;
//   l.137, the Changes of "Cut-in, Pack Flanker": "Tougher tier Light to Medium, lead time 0.52 s with the
//     same cap": the prose number `flanker_tougher_tier_lead_time_s` (pipeline/views.where.tsv), beside the
//     plan's own `flanker_lead_time_s` and `flanker_lead_cap_L`. The plan gives it no name; the name is the
//     where file's, made as `heavy_shieldbearer_tougher_tier_GuardArc_deg` is.
// No number is typed here: each is read again from the plan's own line, by this file's own reading of it,
// and the line is asked to be the Changes of the card it is said of.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { enemyAttackHas, enemyAttackNumber, proseNumber, views } from '../../src/data/index';
import type { EnemyAttackCard, EnemyAttackMeasure, ProseValueName } from '../../src/data/index';
import viewsProvenance from '../../src/data/provenance/views.json';

const HOOK = 'Hook, Swarmer';
const CUT_IN = 'Cut-in, Pack Flanker';
const COOLDOWN = 'tougher_cooldown_s';
const REGULAR_COOLDOWN = 'cooldown_s';
const LEAD = 'flanker_tougher_tier_lead_time_s';
const REGULAR_LEAD = 'flanker_lead_time_s';
const CAP = 'flanker_lead_cap_L';
const CHANGES = 'Changes';
const NUM = '(\\d+(?:\\.\\d+)?)';
// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test that reads a carried file names its own time limit.
const READS_THE_PLAN_MS = 60_000;

interface Place { file: string; line: number; field?: string; how: string; words?: string }
const provenance = viewsProvenance as unknown as {
  enemyAttacks: { cards: Record<string, { names: Record<string, Place | undefined> } | undefined> };
  prose: { values: Record<string, Place | undefined> };
};
const attacks = views.enemyAttacks.cards as unknown as Record<string, { numbers: Record<string, number | undefined> } | undefined>;
const prose = views.prose as unknown as Record<string, { raw: string; unit: string; value?: number; values?: number[] } | undefined>;

/** The plan's line of a place, and the card heading (a fourth-level heading) it stands under. */
function planLine(at: Place): { text: string; card: string } {
  const lines = readFileSync(new URL(`../../${at.file}`, import.meta.url), 'utf8').split('\n');
  let card = '';
  for (let l = at.line - 1; l >= 0 && card === ''; l -= 1) if (lines[l]!.startsWith('#### ')) card = lines[l]!.slice('#### '.length).trim();
  return { text: lines[at.line - 1] ?? '', card };
}

/** The one number this file's own reading finds in the tougher tier's sentence of a Changes line. */
function own(text: string, words: RegExp, where: string): number {
  expect(text.startsWith(`- **${CHANGES}**: Tougher tier `), `${where}: the line is the card's ${CHANGES} and opens with the tougher tier`).toBe(true);
  // the tougher tier's own sentence: the first of the line
  const sentence = text.slice(0, text.indexOf('. ') < 0 ? text.length : text.indexOf('. ') + 1);
  const found = [...sentence.matchAll(words)].map((m) => Number(m[1]));
  expect(found, `${where}: the numbers the tougher tier's sentence writes so`).toHaveLength(1);
  return found[0]!;
}

describe('the tougher tier\'s two numbers of the Swarmer and the Pack Flanker', () => {
  it(`holds the tougher Swarmer's cooldown as ${COOLDOWN} of the card "${HOOK}", read from the card's own Changes`, () => {
    const held = attacks[HOOK]?.numbers[COOLDOWN];
    const at = provenance.enemyAttacks.cards[HOOK]?.names[COOLDOWN];
    expect(held, `the card "${HOOK}" names no ${COOLDOWN}`).toBeDefined();
    expect(at, `${COOLDOWN} of "${HOOK}": no record of where it was read`).toBeDefined();
    expect(at!.field).toBe(CHANGES);
    const { text, card } = planLine(at!);
    expect(card, `${at!.file} l.${at!.line}`).toBe(HOOK);
    const value = own(text, new RegExp(`\\bwith a ${NUM} s recovery-to-next-tell cooldown\\b`, 'g'), `${at!.file} l.${at!.line}`);
    expect(held).toBe(value);
    expect(enemyAttackHas(HOOK as EnemyAttackCard, COOLDOWN as EnemyAttackMeasure)).toBe(true);
    expect(enemyAttackNumber(HOOK as EnemyAttackCard, COOLDOWN as EnemyAttackMeasure)).toBe(value);
    expect(views.enemyAttacks.names as string[]).toContain(COOLDOWN);
    // The name is the one the behaviours' cards hold for their own tougher tier: no second word for one rule.
    expect(views.behaviourAttacks.names as string[]).toContain(COOLDOWN);
    // The regular's own cooldown stands as it stood, read from another line of the card.
    const regular = provenance.enemyAttacks.cards[HOOK]?.names[REGULAR_COOLDOWN];
    expect(regular).toBeDefined();
    expect(regular!.line).not.toBe(at!.line);
    expect(planLine(regular!).card).toBe(HOOK);
    console.log(`"${HOOK}": ${COOLDOWN} ${held} (${at!.file} l.${at!.line}); ${REGULAR_COOLDOWN} ${attacks[HOOK]!.numbers[REGULAR_COOLDOWN]} (l.${regular!.line})`);
  }, READS_THE_PLAN_MS);

  it(`holds the tougher Pack Flanker's lead time as the prose number ${LEAD}, read from the Changes of "${CUT_IN}"`, () => {
    const held = prose[LEAD];
    const at = provenance.prose.values[LEAD];
    expect(held, `${LEAD}: no value of the prose has this name`).toBeDefined();
    expect(at, `${LEAD}: no record of where it was read`).toBeDefined();
    expect(at!.how, LEAD).toContain('pipeline/views.where.tsv');
    const { text, card } = planLine(at!);
    expect(card, `${at!.file} l.${at!.line}`).toBe(CUT_IN);
    // the words the data kept stand whole in the plan's line
    expect(text.includes(at!.words!), `${at!.file} l.${at!.line}`).toBe(true);
    const value = own(text, new RegExp(`\\blead time ${NUM} s with the same cap\\b`, 'g'), `${at!.file} l.${at!.line}`);
    expect(held!.value, LEAD).toBe(value);
    expect(held!.values, LEAD).toBeUndefined();
    expect(held!.unit, LEAD).toBe('s');
    expect(proseNumber(LEAD as ProseValueName), LEAD).toBe(value);
    // The regular's lead time and "the same cap" stand as they stood, in the plan's own names, on another line.
    const regular = provenance.prose.values[REGULAR_LEAD];
    expect(regular, REGULAR_LEAD).toBeDefined();
    expect(regular!.file).toBe(at!.file);
    expect(regular!.line).not.toBe(at!.line);
    expect(prose[CAP]?.value, CAP).toBeDefined();
    expect(prose[REGULAR_LEAD]!.unit).toBe(held!.unit);
    console.log(`${LEAD} ${held!.value} (${at!.file} l.${at!.line}); ${REGULAR_LEAD} ${prose[REGULAR_LEAD]!.value} (l.${regular!.line}); ${CAP} ${prose[CAP]!.value}`);
  }, READS_THE_PLAN_MS);
});
