// The band forms of the targets table (game-plan/BALANCE.md, section 1) the reader of bots/plan.ts refuses
// (the lead's mail of Dec 3, 2026, 12:27 AM MT, RIDERS H2, (2); work/PHASE-2-MAP.md, the row H2). The mail
// names two; MEASURED over the data's every level (tests/bots/bands.test.ts), the reader refuses five:
//
//   l.45  "Later lands: may be near 0 (the gap to grow into)"            level 1 of lands 2 to 8, No upgrades
//   l.47  "later lands near 0"                                           levels 5 to 9 of lands 2 to 8, No upgrades
//   l.49  "reported, no target: LR87 withdraws the second half of LR47"  every lord level, Expected
//   l.50  "Many or never" and "0"                                        every lord level, No upgrades and All upgrades
//   l.58  "each land's kill target ...: 130, 135, ... s, within 15 s"    every lord level, Expected
//
// This file reads them beside the reader of plan.ts, which it leaves as it is (Wave 0: new files only until
// T21 LANDED): a cell of one of these forms is handed to that reader under a word it knows for a band with
// no edge ("about"), and the plan's own words and the edges the form gives are put back after. Every other
// cell is read by plan.ts as before, so a level the old reader read reads the same here.
import { parseBand, readTargets, tablesOf } from './plan';
import type { Band, LevelFacts, RiderName, TargetRow } from './plan';

/** The forms, by the words the plan writes them with. Words of the plan's prose, no number of the game. */
export const BAND_FORMS = {
  /** A row that is reported and has no target. */
  reported: /reported, no target\b/i,
  /** A band with no edge below: the rate may be near nothing. */
  nearZero: /(?:may be )?near \d+\b/i,
  /** A count that may be anything. */
  manyOrNever: /many or never\b/i,
  /** One number for each land in the lands' order, and how far from it a reading may lie. */
  byLand: /each land's [^:]*: ((?:\d+(?:\.\d+)?, )+\d+(?:\.\d+)?) s, within (\d+(?:\.\d+)?) s/i,
  /** A number alone in its cell. */
  exact: /^\d+(?:\.\d+)?$/,
} as const;
export type BandForm = keyof typeof BAND_FORMS;
export const BAND_FORM_NAMES = Object.keys(BAND_FORMS) as BandForm[];

/** The words a cell of one of the forms is handed to the reader of plan.ts under. They hold no full stop and no semicolon, so the cell's clauses stay whole. */
const MARK = 'about, as bots/bands.ts reads it: ';

/** The form a band's words are in, or null for a form the reader of plan.ts knows. */
export function bandFormOf(text: string): BandForm | null {
  const own = text.trim();
  for (const name of BAND_FORM_NAMES) {
    const found = BAND_FORMS[name].exec(own);
    if (found && found.index === 0) return name;
  }
  return null;
}

/** A cell with each of the forms marked where it opens. */
function markedCell(cell: string): string {
  if (BAND_FORMS.exact.test(cell.trim())) return cell.replace(cell.trim(), `${MARK}${cell.trim()}`);
  let out = cell;
  for (const name of BAND_FORM_NAMES) {
    if (name === 'exact') continue;
    out = out.replace(BAND_FORMS[name], (found) => `${MARK}${found}`);
  }
  return out;
}

/** The targets table's lines with the riders' cells marked; every other line of the text as it is. The count of the lines stays. */
function marked(text: string): string {
  const lines = text.split('\n');
  for (const table of tablesOf(text)) {
    if (!['Target', 'No upgrades', 'Expected', 'All upgrades', 'Why'].every((h) => table.header.some((c) => c.startsWith(h)))) continue;
    for (const row of table.rows) {
      const parts = lines[row.line - 1]!.split('|');
      // A line whose bars do not give the header's cells is left to the reader of plan.ts.
      if (parts.length !== table.header.length + 2) continue;
      for (let c = 0; c < table.header.length; c++) {
        const name = table.header[c]!;
        if (name.startsWith('Target') || name.startsWith('Why')) continue;
        parts[c + 1] = markedCell(parts[c + 1]!);
      }
      lines[row.line - 1] = parts.join('|');
    }
  }
  return lines.join('\n');
}

/** A band read from a marked cell, with the plan's own words back and the edges its form gives. */
function unmarked(band: Band, level: LevelFacts): Band {
  if (!band.text.startsWith(MARK)) return band;
  const text = band.text.slice(MARK.length);
  const range = (lo: number, hi: number, unit: Band['unit']): Band => ({ kind: 'range', unit, text, lo, hi, loOpen: false, hiOpen: false });
  const form = bandFormOf(text);
  if (form === 'exact') return range(Number(text), Number(text), '');
  if (form === 'byLand') {
    const found = BAND_FORMS.byLand.exec(text)!;
    const each = found[1]!.split(', ').map(Number);
    // The lands are counted from the entrance: the first number is the first land's.
    const own = each[level.land - 1];
    if (own === undefined) throw new Error(`The band "${text}" names ${each.length} lands and none for land ${level.land}`);
    const within = Number(found[2]);
    return range(own - within, own + within, 's');
  }
  return { ...band, text };
}

/**
 * One cell of the targets table as a band, for a level: the reader of plan.ts, and the forms beside it.
 * PICK (game-plan/BALANCE.md l.45, "may be near 0 (the gap to grow into)", and l.47, "later lands near 0", name
 * no edge; l.49, "reported, no target", says it has none; l.50, "Many or never", gives none): these read as a
 * band with no edge, the kind `about` of plan.ts, which the table prints and does not judge. To undo: give the
 * form a range in `unmarked`. A number alone (l.50, "0") reads as that number and no other; the list by land
 * (l.58) reads as the land's own number, the "within" to each side.
 */
export function parseBandMore(cell: string, level: LevelFacts): Band {
  return unmarked(parseBand(markedCell(cell), level), level);
}

/**
 * The targets table read for a level, the forms with it. A level the reader of plan.ts reads gives the same
 * rows here.
 * PICK (game-plan/BALANCE.md l.49: the row is of "a rider who skips the Revive and puts its 15,000 into
 * ranks", who is none of the three riders of section 1 and is not built): a row with a cell of the form
 * `reported` answers to no measure of the riders, so the table prints it as a row no measure answers and
 * puts no rider's clear rate under it. To undo: leave `measure` as plan.ts gave it.
 */
export function readTargetsMore(balanceText: string, level: LevelFacts): TargetRow[] {
  return readTargets(marked(balanceText), level).map((row) => {
    const bands = Object.fromEntries((Object.keys(row.bands) as RiderName[]).map((rider) => [rider, unmarked(row.bands[rider], level)])) as Record<RiderName, Band>;
    const reported = Object.values(bands).some((band) => bandFormOf(band.text) === 'reported');
    return { ...row, bands, measure: reported ? null : row.measure };
  });
}
