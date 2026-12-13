// npm run seams (tools/seams.mjs): the commands of the store seams' ledger, a line each.
import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';
import { HOSTCHECK, SEAMS, lastLine, seamCommands, seamLine, seamsEnd } from '../../tools/seams.mjs';
import { ledgerCommands } from '../../tools/gate.mjs';
import { seamsLedger } from '../../tools/lib/gate2.mjs';

/**
 * The time limit of every test of this file, in milliseconds, named here and not left on the runner's own
 * (the lead's rule of Dec 4, 1:22 AM MT: at least 60,000 for a test that reads a pack, a carried file or
 * decodes pictures; no test of this file rides the real loop). A test that names a limit of its own keeps it.
 */
const FILE_LIMIT_MS = 60 * 1000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

const row = (n: string, how: string, proof: string, owner = 'an owner') => ({ n, opens: 'x', due: '', how, proof, owner, note: '' });

describe('the commands of the seams\' ledger', () => {
  it('takes the rows whose how is command, each command once, with the seams it proves', () => {
    const { commands, faults } = seamCommands([row('1', 'command', 'hostcheck', 'tools'), row('2', 'command', 'hostcheck', 'tools'), row('3', 'none', 'none'), row('6', 'line', 'M4'), row('7', 'command', 'node  a/check.mjs --x'), row('8', 'file', 'a/list.tsv'), row('8', 'command', 'node a/other.mjs')]);
    expect(faults).toEqual([]);
    expect(commands).toEqual([
      { proof: 'hostcheck', argv: HOSTCHECK, file: HOSTCHECK[1], seams: ['M12.1', 'M12.2'], owner: 'tools' },
      { proof: 'node a/check.mjs --x', argv: ['node', 'a/check.mjs', '--x'], file: 'a/check.mjs', seams: ['M12.7'], owner: 'an owner' },
      { proof: 'node a/other.mjs', argv: ['node', 'a/other.mjs'], file: 'a/other.mjs', seams: ['M12.8'], owner: 'an owner' },
    ]);
    expect(HOSTCHECK).toContain('--no-build');
  });

  it('runs nothing that is no node command: such a row is a fault of the ledger', () => {
    const { commands, faults } = seamCommands([row('4', 'command', 'rm -rf dist'), row('5', 'command', '')]);
    expect(commands).toEqual([]);
    expect(faults).toEqual(['M12.4: the ledger\'s command "rm -rf dist" is neither hostcheck nor the words node <file> ...', 'M12.5: the ledger\'s command "" is neither hostcheck nor the words node <file> ...']);
    expect(seamsEnd([], faults, 0).code).toBe(1);
  });

  it('holds the commands the gate runs for M12 by the ledger of this tree, and no other', () => {
    const ledger = seamsLedger(readFileSync(SEAMS.ledger, 'utf8'));
    const { commands, faults } = seamCommands(ledger);
    expect(faults).toEqual([]);
    const gates = ledgerCommands(ledger).map((c: { proof: string }) => c.proof);
    expect(commands.map((c: { proof: string }) => c.proof).sort()).toEqual(['hostcheck', ...gates].sort());
    expect(commands.length).toBeGreaterThan(1);
    for (const c of commands) expect(c.seams.every((s: string) => /^M12\.\d+$/.test(s))).toBe(true);
  });

  // Row O387 of work/OWED.md. The seam of the hidden page (game-plan/STORES.md l.179: "Proved by: a test that
  // hides the page in a run, ends it and opens it again") has two commands in the tree, each started with no
  // playwright in between (a page playwright holds is never hidden): the save's, on a small page of its own,
  // and the app's, on the game's own page of dist/. The gate and `npm run seams` run the commands this ledger
  // names and no other, so a check the ledger does not name is run by nothing.
  // PICK (game-plan/STORES.md l.179 asks for "a test" and names no command; l.164: "The build chat ticks a
  // line only when its proof exists"): both are the seam's proofs, each a row. Easy to undo: the app's row.
  it('names both hidden-page checks for the seam of the hidden page: the save\'s and the game\'s own page\'s', () => {
    const ledger = seamsLedger(readFileSync(SEAMS.ledger, 'utf8'));
    const seam = ledger.filter((r: Record<string, string>) => r.opens.startsWith('When the page is hidden'));
    const hidden = seamCommands(seam).commands;
    expect(hidden.map((c: { file: string }) => c.file)).toEqual(['tests/app/save/hidden-page-check.mjs', 'tests/app/hidden-page-check.mjs']);
    expect(new Set(hidden.flatMap((c: { seams: string[] }) => c.seams)).size).toBe(1);
    // Each is a file of this tree, so the gate runs it and does not read NOT BUILT; and the gate holds the same two.
    for (const c of hidden) expect(existsSync(c.file), c.file).toBe(true);
    expect(ledgerCommands(seam).map((c: { file: string }) => c.file)).toEqual(hidden.map((c: { file: string }) => c.file));
  });
});

describe('a line a command, and the end', () => {
  const c = { proof: 'node a/check.mjs', argv: ['node', 'a/check.mjs'], file: 'a/check.mjs', seams: ['M12.7'], owner: 'an owner' };

  it('reads PASS on exit code 0 and FAIL on any other, with the command\'s own last line and its owner', () => {
    expect(seamLine(c, { code: 0, seconds: 1.26, out: 'a\ncheck: PASS\n' })).toEqual({ state: 'PASS', line: 'seams: PASS      M12.7: node a/check.mjs: exit code 0 (1.3 s)' });
    expect(seamLine(c, { code: 1, seconds: 2, out: 'a\n\u001b[31mcheck: FAIL two lines\u001b[39m\n\n' })).toEqual({ state: 'FAIL', line: 'seams: FAIL      M12.7: node a/check.mjs: exit code 1 (2.0 s); its last line: check: FAIL two lines; the proof is kept by an owner' });
    expect(seamLine(c, { code: null, seconds: 0, out: '' }).state).toBe('FAIL');
  });

  it('reads NOT BUILT, and no failure, when the command\'s file is not in the tree', () => {
    const l = seamLine(c, null);
    expect(l).toEqual({ state: 'NOT BUILT', line: 'seams: NOT BUILT  M12.7: node a/check.mjs: a/check.mjs is not in the tree; the proof is kept by an owner' });
    expect(seamsEnd([l], [], 0).code).toBe(0);
  });

  it('ends FAIL with exit code 1 when one command failed, PASS with 0 when none did', () => {
    const pass = seamsEnd([{ state: 'PASS' }, { state: 'PASS' }, { state: 'NOT BUILT' }], [], 12.34);
    expect(pass.code).toBe(0);
    expect(pass.line).toContain('seams: PASS  3 commands of tools/store-seams.tsv: 2 passed, 0 failed, 1 not built; 12.3 s');
    const fail = seamsEnd([{ state: 'PASS' }, { state: 'FAIL' }], [], 1);
    expect(fail.code).toBe(1);
    expect(fail.line).toContain('seams: FAIL  2 commands of tools/store-seams.tsv: 1 passed, 1 failed, 0 not built');
  });

  it('takes the last line that says something', () => {
    expect(lastLine('a\n b \n\n')).toBe('b');
    expect(lastLine('')).toBe('');
  });
});
