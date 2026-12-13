// THE NAMES THE METER OF CHILL ADDS TO src/ui/status-row.ts (the keeper's row O2170; the lead's ruling sh3bo of
// Dec 13, 2026, 9:31 AM MT), READ OFF THE MODULE AS IT STANDS and typed here by what the tests ask of them.
// WHY NOT A PLAIN IMPORT: the failing test is its own commit, laid before the code, and a commit holds
// `tsc --noEmit` at 0. Read this way, a tree without the names fails at the clause that calls one (it is
// undefined there) and not at the compiler. WHAT THIS DOES NOT HOLD: the compiler does not check these types
// against the module's own; the clauses do, where they run.
import * as row from '../../src/ui/status-row';
import type { MarkShapes, Row, RowKind } from '../../src/ui/status-row';

export interface Box { x: number; y: number; w: number; h: number }
/** A meter: its dark bar, and in it the parts from the left, each lit or not. */
export interface Meter extends Box { parts: (Box & { lit: boolean })[] }
/** A mark of a row that may carry a meter, and a row of such marks. */
export type MeterMark = Row['marks'][number] & { meter?: Meter };
export type MeterRow = Omit<Row, 'marks'> & { marks: MeterMark[] };

interface Added {
  PIP_FORM: Record<string, string>;
  pipForm(family: string): string;
  METER_LOOK: { part: number; unlit: string };
  meterOf(mark: Box, chip: number, most: number, lit: number): Meter;
  meterName(kind: RowKind): string;
  partName(kind: RowKind, n: number): string;
  /** The module's own `layRow`, with the form of the pips as its last word. */
  layRow(left: number, foot: number, chip: number, shown: readonly string[], stacks?: Partial<Record<string, number>>, shapes?: MarkShapes, form?: string): MeterRow;
}

export const { PIP_FORM, pipForm, METER_LOOK, meterOf, meterName, partName, layRow } = row as unknown as Added;
