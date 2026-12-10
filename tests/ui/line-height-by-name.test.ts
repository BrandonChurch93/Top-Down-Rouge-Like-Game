// THE SCREENS ASK THE DATA FOR A WORD'S LINE HEIGHT BY NAME (work/OWED.md O654).
// The height of a line where an element names none is the record's own rule of its compose tool
// (research/round7/compose/SCHEMA.md l.134: "`line_height` | default"; l.270: "`line-height` ... unless given.
// This will not change."). The data lays it by name since its rev DV25: the view `composeDefaults`, read by
// `composeDefault('line_height')` of src/data. The screens typed the same number by hand in its one home,
// src/ui/own-words.ts (`LINE_HEIGHT`, which src/ui/compose.ts gives on and five more files read), and the fit's
// own measure typed it a second time (tests/ui/fit/measure.ts). The wave's rule: no number of the game is
// typed; it is read by name from src/data.
// Held by the deed and not by a search alone: ANOTHER number stands in the data's place here, and the
// screens' LINE_HEIGHT must be that one. A home that typed its number would give its own.
// No number of the game is typed: the other number is the data's own, taken twice.
import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';
import { composeDefault } from '../../src/data/index';
import { LINE_HEIGHT as composed } from '../../src/ui/compose';
import { LINE_HEIGHT } from '../../src/ui/own-words';

/**
 * The time limit of one test of this file, in the machine's milliseconds (the screens app builder's brief of
 * Dec 10, 2026, 2:01 AM MT: "60,000 ms at least where it reads a carried file or a pack"). PICK (no line of
 * the plan): the least the brief names, for a test that reads the made data. A limit of the clock only: no
 * rule of the game reads it.
 */
const READS_MADE_DATA_MS = 60_000;

vi.mock('../../src/data/index', async (importOriginal) => {
  const real = await importOriginal<typeof import('../../src/data/index')>();
  type Key = Parameters<typeof real.composeDefault>[0];
  // The data's own number, taken twice: it agrees with the data for no key.
  return { ...real, composeDefault: (key: Key) => real.composeDefault(key) + real.composeDefault(key) };
});

/** The key of the view that names a word's line height. */
const KEY = 'line_height';
/** A line of code that sets a name of the line height to a number written out. */
const TYPED = /\bLINE_HEIGHT\s*=\s*[0-9.]/;
const UI = new URL('../../src/ui/', import.meta.url);
const MEASURE = new URL('./fit/measure.ts', import.meta.url);

describe('the screens ask the data for a word\'s line height by name (O654)', () => {
  it('stands over another number than the data\'s', async () => {
    const real = await vi.importActual<typeof import('../../src/data/index')>('../../src/data/index');
    expect(composeDefault(KEY)).not.toBe(real.composeDefault(KEY));
    expect(real.composeDefault(KEY)).toBeGreaterThan(0);
  }, READS_MADE_DATA_MS);

  it('LINE_HEIGHT, in its one home and as the composer gives it on, is the number that stands in the data\'s place', () => {
    expect(LINE_HEIGHT).toBe(composeDefault(KEY));
    expect(composed).toBe(LINE_HEIGHT);
  }, READS_MADE_DATA_MS);

  it('no file of src/ui and not the fit\'s own measure sets a line height to a number written out', () => {
    const files = readdirSync(UI).filter((f) => f.endsWith('.ts')).map((f) => ({ name: `src/ui/${f}`, text: readFileSync(new URL(f, UI), 'utf8') }));
    files.push({ name: 'tests/ui/fit/measure.ts', text: readFileSync(MEASURE, 'utf8') });
    expect(files.length).toBeGreaterThan(1);
    const typed = files.flatMap(({ name, text }) => text.split('\n').map((line, n) => ({ line, at: `${name} l.${n + 1}` })).filter(({ line }) => TYPED.test(line)).map(({ at }) => at));
    expect(typed).toEqual([]);
  }, READS_MADE_DATA_MS);
});
