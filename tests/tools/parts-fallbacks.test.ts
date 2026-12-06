// The parts register and the FALLBACKS (npm run parts). THE RULING (the lead's mail to the mapper of Dec 6, 2026,
// 2:10 AM MT; row O1716 of work/OWED.md): "level.ground (the first land's ground drawn by code) is a FALLBACK,
// kept and marked, not a stand-in left"; "your tool lists fallbacks under a heading of their own, with the reason
// each is kept, and never counts one among the stand-ins left". The list is the scene's own, FALLBACKS of
// src/scenes/level/standins.ts (held by tests/scenes/level/fallbacks.test.ts, the scene's builder's), and the
// reason is what that file's line says ends it, behind its FALLBACK_WORD. Nothing is typed here: the ids and the
// reasons are read from the scene's code, and the tool's reading of the file's text is held equal to them.
// The state is the third of kit/05-ARCHITECTURE.md l.106 (`stand-in`, `built`, `fallback`). A state moves by
// `npm run parts -- --state` alone; this file says the line.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import * as script from '../../pipeline/parts.mjs';
import { FALLBACKS, FALLBACK_WORD, STAND_INS } from '../../src/scenes/level/standins';

// The script is plain .mjs: its shapes are read here as they come.
const { FALLBACKS_HEAD, REGISTER_FILE, SCENE_STAND_INS_FILE, STATES, fallbackLines, fallbacks, notRuled, ruleLines, stateCommand } = script as any;

const root = join(import.meta.dirname, '..', '..');
type Part = { id: string; kind: string; state: string; gone?: true };
type Fall = { key: string; id: string; why: string };
const register = JSON.parse(readFileSync(join(root, REGISTER_FILE), 'utf8')) as { parts: Part[] };
const live = register.parts.filter((p) => !p.gone);
const KIND = 'scene_stand_in';
const FALLBACK = 'fallback';
const keyOf = (id: string) => `${KIND}:${id}`;
const read = (): Fall[] => fallbacks(readFileSync(join(root, SCENE_STAND_INS_FILE), 'utf8'));

describe('the parts register and the fallbacks', () => {
  it('reads the scene\'s own list, each with the reason its line gives', () => {
    expect(typeof fallbacks, 'pipeline/parts.mjs exports fallbacks').toBe('function');
    expect(STATES).toContain(FALLBACK);
    expect(FALLBACKS.length).toBeGreaterThan(0);
    const mine = read();
    expect(mine.map((f) => f.id)).toEqual([...FALLBACKS]);
    for (const f of mine) {
      const line = STAND_INS.find((s) => s.id === f.id);
      expect(line, `${f.id} is a line of the scene's stand-ins`).toBeDefined();
      expect(line!.endsWhen.startsWith(`${FALLBACK_WORD}: `), `${f.id}: what ends it begins with ${FALLBACK_WORD}`).toBe(true);
      expect(f.why).toBe(line!.endsWhen.slice(`${FALLBACK_WORD}: `.length));
      expect(f.key).toBe(keyOf(f.id));
    }
  });

  it('refuses a list that names an id with no line that says the word', () => {
    expect(() => fallbacks('export const FALLBACKS: readonly string[] = [\n  \'level.none\',\n];\n')).toThrow(/level\.none/);
    expect(fallbacks('const nothing = 1;\n')).toEqual([]);
  });

  it('counts every fallback of the scene a fallback, and never a stand-in left', () => {
    const state = new Map(live.map((p) => [`${p.kind}:${p.id}`, p.state]));
    const owed = read().filter((f) => state.get(f.key) !== FALLBACK).map((f) => f.key);
    expect(owed, `a fallback of ${SCENE_STAND_INS_FILE} counted otherwise. Run: ${stateCommand(owed, FALLBACK)}`).toEqual([]);
  });

  it('counts no part a fallback that the scene\'s list does not name', () => {
    const named = new Set(read().map((f) => f.key));
    const wrong = live.filter((p) => p.state === FALLBACK && !named.has(`${p.kind}:${p.id}`)).map((p) => `${p.kind}:${p.id}`);
    expect(wrong, `counted a fallback against the list. Run: ${stateCommand(wrong, 'stand-in')}`).toEqual([]);
  });

  it('says them under a heading of their own, each with its reason, in the printed head', () => {
    expect(typeof fallbackLines, 'pipeline/parts.mjs exports fallbackLines').toBe('function');
    const mine = read();
    const lines = fallbackLines(register, mine) as string[];
    expect(lines.length).toBe(1);
    expect(lines[0].startsWith(`parts: ${FALLBACKS_HEAD}, `)).toBe(true);
    for (const f of mine) expect(lines[0]).toContain(`${f.key}: ${f.why}`);
    expect(lines[0], 'the committed register agrees, so the line names no command').not.toContain('--state');
    expect(ruleLines(register, null, mine)).toContain(lines[0]);
    expect(fallbackLines(register, [])).toEqual([]);
    // a register that counts one otherwise is told so in the line, with the command that mends it
    const off = { parts: register.parts.map((p) => (`${p.kind}:${p.id}` === mine[0].key ? { ...p, state: 'stand-in' } : p)) };
    expect(fallbackLines(off, mine)[0]).toContain(stateCommand([mine[0].key], FALLBACK));
  });

  it('leaves a fallback out of the number of the kinds no rule holds yet', () => {
    const mine = read();
    const made = { parts: register.parts.map((p) => (mine.some((f) => f.key === `${p.kind}:${p.id}`) ? { ...p, state: FALLBACK } : p)) };
    const silent = notRuled(made) as { kind: string; of?: string; parts: number }[];
    const all = live.filter((p) => p.kind === KIND).length;
    expect(silent.find((s) => s.kind === KIND && s.of === undefined)?.parts).toBe(all - mine.length);
    const head = (ruleLines(made, null, mine) as string[]).find((l) => l.startsWith('parts: NOT RULED YET'));
    expect(head).toContain(`${KIND} ${all - mine.length}`);
  });
});
