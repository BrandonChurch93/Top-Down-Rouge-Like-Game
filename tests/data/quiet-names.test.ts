// A name the rules read quietly is a number of the data (a held test in place of a scratch read: the lead's
// word of Dec 5, 2026, 2:20 AM MT, "a figure of a builder's own probe is STATED until a test holds it").
//
// src/sim/boss/role.ts `namedOrNull(data, name)` gives a setting's number, and null where the data names none:
// "What needs it stays off until then (WAITS for the data agent; no stand-in is typed)". That is the one reader
// of a setting that does not stop by name, so a name the data lost, or one misspelt at the call, would turn a
// boss's own move off with no test red: the tests of each move hold both sides, the move on and the move off.
// This holds the data's side: every name such a call asks for stands in src/data/settings.json as a number.
// No name of the game is typed here: the names are read off the calls, and a call whose name cannot be read
// stops the test by its file and line.
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import settingsJson from '../../src/data/settings.json';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test names its own time limit. This reads the files of src.
const READS_THE_FILES_OF_SRC_MS = 60_000;

const settings = settingsJson as unknown as Record<string, { kind?: string; value?: unknown }>;

/** The quiet reader, by the name its own file gives it. */
const READER = 'namedOrNull';
const SRC = 'src';
/** The data's own folder holds no call: it is made by the pipeline. */
const MADE = join(SRC, 'data');

interface Call { file: string; line: number; name: string | null; said: string }

/**
 * The calls of the reader in one file's text: the name asked for is the call's second word, a text between
 * quotes or a constant of the same file that is one (`const STEP = '...'`). The reader's own declaration is no
 * call. A second word that is neither gives a call with no name.
 */
function callsIn(file: string, text: string): Call[] {
  const calls: Call[] = [];
  const lines = text.split('\n');
  const constants = new Map<string, string>();
  for (const l of lines) {
    const c = /^\s*(?:export\s+)?const\s+([A-Za-z_]\w*)\s*(?::\s*[\w.]+\s*)?=\s*'([^']+)'\s*;/.exec(l);
    if (c) constants.set(c[1]!, c[2]!);
  }
  lines.forEach((l, i) => {
    const call = new RegExp(`\\b${READER}\\(([^,()]+),\\s*([^,()]+)\\)`, 'g');
    for (const m of l.matchAll(call)) {
      if (new RegExp(`\\bfunction\\s+${READER}\\($`).test(l.slice(0, m.index! + READER.length + 1))) continue;
      const said = m[2]!.trim();
      const quoted = /^'([^']+)'$/.exec(said);
      calls.push({ file, line: i + 1, name: quoted ? quoted[1]! : constants.get(said) ?? null, said });
    }
  });
  return calls;
}

/** What is wrong with a call's name against the settings, or null. */
function faultOf(call: Call, data: Record<string, { kind?: string; value?: unknown }>): string | null {
  const at = `${call.file} l.${call.line}`;
  if (call.name === null) return `${at}: the name of the call cannot be read ("${call.said}" is no text between quotes and no constant of the file that is one)`;
  const s = data[call.name];
  if (s === undefined) return `${at}: the data holds no setting ${call.name}`;
  if (s.kind !== 'number' || typeof s.value !== 'number' || !Number.isFinite(s.value)) return `${at}: the setting ${call.name} is no number`;
  return null;
}

function filesOf(dir: string): string[] {
  const out: string[] = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) {
      if (path !== MADE) out.push(...filesOf(path));
    } else if (entry.name.endsWith('.ts')) out.push(path);
  }
  return out.sort();
}

const calls = filesOf(SRC).flatMap((file) => callsIn(file, readFileSync(file, 'utf8')));

describe('the names the rules read quietly', () => {
  it('are read off the calls: there are calls, in more than one file, and the reader\'s own declaration is none', () => {
    expect(calls.length).toBeGreaterThan(1);
    expect(new Set(calls.map((c) => c.file)).size).toBeGreaterThan(1);
    const declared = filesOf(SRC).filter((file) => new RegExp(`\\bfunction\\s+${READER}\\(`).test(readFileSync(file, 'utf8')));
    expect(declared.length).toBe(1);
    console.log(`QUIET NAMES: ${calls.length} calls of ${READER} in ${new Set(calls.map((c) => c.file)).size} files ask for ${new Set(calls.map((c) => c.name)).size} names (declared in ${declared[0]})`);
  }, READS_THE_FILES_OF_SRC_MS);

  it('every name a call asks for is a number of the data, so no move is off for want of its name', () => {
    expect(calls.map((c) => faultOf(c, settings)).filter((f) => f !== null)).toEqual([]);
  }, READS_THE_FILES_OF_SRC_MS);

  it('a name the data does not hold, a name that is no number, and a call whose name cannot be read are each named by file and line', () => {
    const first = calls.find((c) => c.name !== null)!;
    const name = first.name!;
    // The data without the name: the call is named.
    const without = Object.fromEntries(Object.entries(settings).filter(([k]) => k !== name));
    expect(faultOf(first, without)).toBe(`${first.file} l.${first.line}: the data holds no setting ${name}`);
    // The name as a word and no number.
    expect(faultOf(first, { ...settings, [name]: { kind: 'text', value: String(settings[name]!.value) } })).toBe(`${first.file} l.${first.line}: the setting ${name} is no number`);
    expect(faultOf(first, { ...settings, [name]: { kind: 'number', value: Number.NaN } })).toBe(`${first.file} l.${first.line}: the setting ${name} is no number`);
    // A call written with a letter of the name changed: read off a made line, and named.
    const made = callsIn('made.ts', `  const x = ${READER}(ctx.data, '${name}x');\n  const y = ${READER}(ctx.data, '${name}');`);
    expect(made.map((c) => c.name)).toEqual([`${name}x`, name]);
    expect(faultOf(made[0]!, settings)).toBe(`made.ts l.1: the data holds no setting ${name}x`);
    expect(faultOf(made[1]!, settings)).toBeNull();
    // A constant of the file is followed; a name built at run time is a call with no name, which is a fault.
    const byConstant = callsIn('made.ts', `const STEP = '${name}';\nconst v = ${READER}(data, STEP);\nconst w = ${READER}(data, other);`);
    expect(byConstant.map((c) => c.name)).toEqual([name, null]);
    expect(faultOf(byConstant[1]!, settings)).toContain('made.ts l.3: the name of the call cannot be read');
    // The declaration is no call.
    expect(callsIn('made.ts', `export function ${READER}(data: SimData, name: string): number | null {`)).toEqual([]);
  }, READS_THE_FILES_OF_SRC_MS);
});
