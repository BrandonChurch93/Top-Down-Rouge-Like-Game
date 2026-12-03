// The numbers of the weapons that stand only in the plan's words, by the names asked of the data as views
// (ruling O9: such a number is read only through proseNumber). A name the data's views hold is read through
// proseNumber and through nothing else.
//
// STAND-IN, to end when the data gives the views (asked of the data agent, Dec 3, 2026, 12:45 AM MT): a name
// the views do not hold yet is read from the cell of the plan's own timing table that the data keeps
// (planTable('BALANCE-weapons'), the table of game-plan/BALANCE-weapons.md l.122, column "Angles and path"),
// or from a setting whose value is a rule in words: the number that follows the words given here. No number
// of the game is typed in this file. When the last name is a view, this file is one call of proseNumber.
import { planTable, proseNumber, settings, views } from '../../data/index';
import type { ProseValueName } from '../../data/index';

/** Where a number stands: the timing table's row of a weapon key, or a setting that is a rule in words; and the words before it. */
interface Where { key?: string; setting?: string; after: string }

const WHERE = {
  // "The ring grows from 0.5 L to its last radius" (BALANCE-weapons.md l.130).
  w_pyre_ring_from_L: { key: 'pyre', after: 'The ring grows from ' },
  // "Evolved: the second ring starts 0.50 s after the first." (l.130)
  w_pyre_second_ring_after_s: { key: 'pyre', after: 'the second ring starts ' },
  // "Dropped at 0.10 s, armed 0.30 s after landing" (l.134).
  w_snares_armed_after_s: { key: 'snares', after: 'armed ' },
  // "a line straight behind the knight, first snare 0.8 L behind, then every 0.9 L" (l.134).
  w_snares_line_first_L: { key: 'snares', after: 'first snare ' },
  w_snares_line_gap_L: { key: 'snares', after: 'then every ' },
  // "Evolved: four snares at 2.2 L round the knight at 45, 135, 225 and 315 deg from the facing." (l.134)
  w_snares_ring_L_evolved: { key: 'snares', after: 'four snares at ' },
  w_snares_ring_first_deg_evolved: { key: 'snares', after: 'round the knight at ' },
  // w_mire_place_rule: "next densest spot at least 1.5 x radius from the others" (l.948).
  w_mire_place_gap_radii: { setting: 'w_mire_place_rule', after: 'at least ' },
} satisfies Record<string, Where>;

export type PlanWord = keyof typeof WHERE;

const PATH = 'Angles and path';
const NUMBER = /^[0-9]+(?:\.[0-9]+)?/;

function wordsOf(w: Where): string {
  if (w.setting !== undefined) {
    const s = (settings as Record<string, { value: unknown } | undefined>)[w.setting];
    if (!s || typeof s.value !== 'string') throw new Error(`The setting ${w.setting} is no rule in words`);
    return s.value;
  }
  for (const t of planTable('BALANCE-weapons').tables) {
    const col = t.header.indexOf(PATH);
    if (col < 0) continue;
    const r = t.rows.find((cells) => cells[0] === w.key);
    if (r) return r[col]!;
  }
  throw new Error(`The plan's timing table holds no row for ${w.key}`);
}

/** A number of a weapon that the plan gives in words only, by the name of its view. */
export function planWord(name: PlanWord): number {
  if (name in views.prose) return proseNumber(name as ProseValueName);
  const w: Where = WHERE[name];
  const words = wordsOf(w);
  const at = words.indexOf(w.after);
  const m = at < 0 ? null : NUMBER.exec(words.slice(at + w.after.length));
  if (!m) throw new Error(`The plan's words hold no number after "${w.after}" (${name})`);
  return Number(m[0]);
}
