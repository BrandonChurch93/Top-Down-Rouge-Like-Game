// The parts register and the screens' stand-in lines struck by their owners (npm run parts).
// THE ORDER (the lead's mail of Dec 9, 2026, 2:33 PM MT, his thing 450, on the finding of the look sample's
// keeper, of the second screens' helper and of the tools' builder): "ONE line of RULED for the kind
// screen_stand_in ... its table a file of the repo outside research/, written by each lines owner: built with
// the path of the test that holds it, or no stand-in in the game with its reason (the six gone lines); the
// register reads the state from it, so research/ is never edited. The form is your pick, such that two owners
// never write the same file (a file an owner, or a file an id)."
// THE FORM (PICK, the mapper's): a file an owner, `parts/struck/<owner>.tsv`; a line an id, three cells with a
// tab between: the id as the register writes it (`<screen>.<line>`), the word `built` or the word `gone`, and
// then the path of the test that holds the line built, or the reason why the game holds no stand-in of it.
// A line that begins with # is words. An id stands in one line of one file; a second owner's line of the same
// id stops the script, so that two owners never say two things of one line.
// WHAT THE REGISTER DOES WITH IT: the state of a part of this kind is read from the table each time the
// register is made, and from nothing else: `built` where a line says so, a stand-in where no line names it;
// a line that says `gone` takes the part out of what the sources name, so that it keeps its line marked gone
// (rule 2 of the register) and is counted no more. `--state` does not move a part of this kind.
// WHAT THIS FILE DOES NOT HOLD: that the named test proves what its owner says. The path is checked to be a
// test of the repo that is there; what it proves is its owner's word, looked at by the lead at the hand-in.
import { execFileSync, spawnSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdtempSync, readFileSync, readdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import * as script from '../../pipeline/parts.mjs';

// The script is plain .mjs: its shapes are read here as they come.
const { KINDS, REGISTER_FILE, RULED, STAND_INS_FILE, STRUCK_DIR, STRUCK_SAYS, buildRegister, compare, notRuled, readSources, recordText, standInCountStated, standInLines, struckOf } = script as any;

const root = join(import.meta.dirname, '..', '..');
const KIND = 'screen_stand_in';
const OWN_TEST = 'tests/tools/parts-struck.test.ts';
type Part = { id: string; kind: string; state: string; gone?: true };
type Struck = { says: string; by: string; owner: string; file: string };
const register = JSON.parse(readFileSync(join(root, REGISTER_FILE), 'utf8')) as { parts: Part[] };
const mine = register.parts.filter((p) => p.kind === KIND);

/** The lines of Part 2 of the stand-ins' file, as the register writes their ids. */
const ids = (standInLines(recordText(root, STAND_INS_FILE)) as string[]).map((l) => l.replace(' ', '.'));

/** The committed tables, read here a second time and plainly: every line of every file of the folder that is not words. */
function committed(): { file: string; id: string; says: string; by: string }[] {
  const dir = join(root, STRUCK_DIR ?? 'parts/struck');
  if (!existsSync(dir)) return [];
  return readdirSync(dir).sort().flatMap((name) => readFileSync(join(dir, name), 'utf8').split('\n')
    .filter((l) => l.trim() && !l.startsWith('#'))
    .map((l) => { const [id, says, by] = l.split('\t'); return { file: name, id: id!, says: says!, by: by ?? '' }; }));
}

const file = (owner: string, ...lines: string[]) => ({ file: `${STRUCK_DIR}/${owner}.tsv`, text: `# words\n\n${lines.join('\n')}\n` });
const there = (p: string): boolean => existsSync(join(root, p));

describe('the parts register and the screens\' stand-in lines struck by their owners', () => {
  it('the kind enters by its one line, which names the folder of the owners\' tables and this test', () => {
    expect(typeof STRUCK_DIR, 'pipeline/parts.mjs exports STRUCK_DIR').toBe('string');
    expect(STRUCK_DIR.startsWith('research/'), 'the table is outside research/').toBe(false);
    expect(STRUCK_SAYS).toEqual(['built', 'gone']);
    const line = (RULED as { kind: string; table: string; test: string }[]).find((r) => r.kind === KIND);
    expect(line, `RULED of pipeline/parts.mjs has a line of the kind ${KIND}`).toBeDefined();
    expect(line!.table).toContain(`${STRUCK_DIR}/<owner>.tsv`);
    expect(line!.test).toBe(OWN_TEST);
    expect((notRuled(register) as { kind: string }[]).map((s) => s.kind)).not.toContain(KIND);
    // the kind's line of KINDS says how its state is read
    expect(typeof (KINDS as { kind: string; state?: unknown }[]).find((k) => k.kind === KIND)!.state).toBe('function');
  });

  it('reads a file an owner, a line an id: built with the test that holds it, or gone with its reason', () => {
    expect(typeof struckOf, 'pipeline/parts.mjs exports struckOf').toBe('function');
    const [a, b, c] = ids as [string, string, string];
    const read = struckOf([file('one_owner', `${a}\tbuilt\t${OWN_TEST}`, `${b}\tgone\tthe screen draws no such line since its second layout`), file('other_owner', `${c}\tbuilt\t${OWN_TEST}`)], ids, there) as Map<string, Struck>;
    expect([...read.keys()]).toEqual([a, b, c]);
    expect(read.get(a)).toEqual({ says: 'built', by: OWN_TEST, owner: 'one_owner', file: `${STRUCK_DIR}/one_owner.tsv` });
    expect(read.get(b)).toEqual({ says: 'gone', by: 'the screen draws no such line since its second layout', owner: 'one_owner', file: `${STRUCK_DIR}/one_owner.tsv` });
    expect(read.get(c)!.owner).toBe('other_owner');
    // no file, no line
    expect((struckOf([], ids, there) as Map<string, Struck>).size).toBe(0);
    expect((struckOf([file('one_owner')], ids, there) as Map<string, Struck>).size).toBe(0);
  });

  it('stops on a line that is not whole, and says which', () => {
    const [a, b] = ids as [string, string];
    const bad = (...files: { file: string; text: string }[]) => () => struckOf(files, ids, there);
    // two owners never say two things of one line, nor one owner twice
    expect(bad(file('one_owner', `${a}\tbuilt\t${OWN_TEST}`), file('other_owner', `${a}\tgone\tno such line`))).toThrow(/named twice/);
    expect(bad(file('one_owner', `${a}\tbuilt\t${OWN_TEST}`, `${a}\tbuilt\t${OWN_TEST}`))).toThrow(/named twice/);
    // an id that is no line of the stand-ins' file
    expect(bad(file('one_owner', `no_such_screen.1\tbuilt\t${OWN_TEST}`))).toThrow(/is no line of/);
    expect(bad(file('one_owner', `${a.replace('.', ' ')}\tbuilt\t${OWN_TEST}`))).toThrow(/is no line of/);
    // a word that is neither
    expect(bad(file('one_owner', `${a}\tapproved\t${OWN_TEST}`))).toThrow(/neither built nor gone/);
    // built: a test of the repo that is there
    expect(bad(file('one_owner', `${a}\tbuilt\ttests/tools/no-such.test.ts`))).toThrow(/is not there/);
    expect(bad(file('one_owner', `${a}\tbuilt\tpipeline/parts.mjs`))).toThrow(/is no test/);
    expect(bad(file('one_owner', `${a}\tbuilt\t`))).toThrow(/is no test/);
    // gone: its reason
    expect(bad(file('one_owner', `${b}\tgone\t`))).toThrow(/says no reason/);
    expect(bad(file('one_owner', `${b}\tgone`))).toThrow(/three cells/);
    expect(bad(file('one_owner', `${b}\tgone\tone reason\tand a fourth cell`))).toThrow(/three cells/);
    // a file that is no owner's
    expect(bad({ file: `${STRUCK_DIR}/README.md`, text: 'words' })).toThrow(/is no <owner>\.tsv/);
    expect(bad({ file: `${STRUCK_DIR}/Two Owners.tsv`, text: '' })).toThrow(/is no <owner>\.tsv/);
  });

  it('the register reads the state from the table and from nothing else, and research/ is not touched', () => {
    const sources = readSources(root);
    expect(sources.struck instanceof Map, 'readSources gives the table as `struck`').toBe(true);
    const [a, b, c] = ids as [string, string, string];
    const table = new Map<string, Struck>([[a, { says: 'built', by: OWN_TEST, owner: 'one_owner', file: 'f' }], [b, { says: 'gone', by: 'a reason', owner: 'one_owner', file: 'f' }]]);
    const plain = buildRegister({ ...sources, struck: new Map() });
    const of = (reg: { parts: Part[] }, id: string) => reg.parts.find((p) => p.kind === KIND && p.id === id)!;
    expect(plain.parts.filter((p: Part) => p.kind === KIND && !p.gone).length).toBe(ids.length);
    expect(plain.parts.filter((p: Part) => p.kind === KIND).every((p: Part) => p.state === 'stand-in')).toBe(true);
    // a line says built: the part is built; a line says gone: the part keeps its line, marked gone, and is counted no more
    const struck = buildRegister({ ...sources, struck: table }, plain);
    expect(of(struck, a).state).toBe('built');
    expect(of(struck, a).gone).toBeUndefined();
    expect(of(struck, b).gone).toBe(true);
    expect(of(struck, c).state).toBe('stand-in');
    expect(struck.parts.length).toBe(plain.parts.length);
    expect(struck.counts.by_kind[KIND]).toBe(ids.length - 1);
    expect(struck.counts.gone).toBe(plain.counts.gone + 1);
    expect(compare(struck, buildRegister({ ...sources, struck: table }, struck)).extra).toEqual([]);
    // the same from no register at all: the table alone says it (a part marked gone needs a line to keep, so it is simply not there)
    const fresh = buildRegister({ ...sources, struck: table });
    expect(of(fresh, a).state).toBe('built');
    expect(fresh.parts.find((p: Part) => p.kind === KIND && p.id === b)).toBeUndefined();
    // a state the register held is not kept against the table: the line taken out of the table, the part is a stand-in again and stands again
    const back = buildRegister({ ...sources, struck: new Map() }, struck);
    expect(of(back, a).state).toBe('stand-in');
    expect(of(back, b).gone).toBeUndefined();
    expect(of(back, b).state).toBe('stand-in');
    // and a state written into the register by hand is not kept either
    const byHand = { ...plain, parts: plain.parts.map((p: Part) => (p.kind === KIND && p.id === c ? { ...p, state: 'built' } : p)) };
    expect(of(buildRegister({ ...sources, struck: new Map() }, byHand), c).state).toBe('stand-in');
    // no other kind's state is read from a table: a body moved to built keeps it
    const body = plain.parts.find((p: Part) => p.kind === 'body')!;
    const moved = { ...plain, parts: plain.parts.map((p: Part) => (p === body ? { ...p, state: 'built' } : p)) };
    expect(buildRegister({ ...sources, struck: table }, moved).parts.find((p: Part) => p.kind === 'body' && p.id === body.id)!.state).toBe('built');
  });

  it('the committed register says of each line what the committed tables say, and counts with them what the stand-ins\' file counts', () => {
    const lines = committed();
    for (const l of lines) {
      expect(l.file, `${l.file} is a file an owner`).toMatch(/^[a-z0-9_]+\.tsv$/);
      expect(ids, `${l.file}: ${l.id}`).toContain(l.id);
      expect(['built', 'gone'], `${l.file}: ${l.id}`).toContain(l.says);
      if (l.says === 'built') {
        expect(l.by, `${l.file}: ${l.id} names its test`).toMatch(/^tests\/.+\.test\.[a-z]+$/);
        expect(there(l.by), `${l.file}: ${l.id}: ${l.by} is there`).toBe(true);
      } else expect(l.by.trim().length, `${l.file}: ${l.id} says why`).toBeGreaterThan(0);
    }
    expect(new Set(lines.map((l) => l.id)).size, 'an id stands in one line of one file').toBe(lines.length);
    const says = new Map(lines.map((l) => [l.id, l.says]));
    for (const p of mine) {
      if (says.get(p.id) === 'gone') { expect(p.gone, `${p.id} is said gone by its owner`).toBe(true); continue; }
      expect(p.gone, p.id).toBeUndefined();
      expect(p.state, `${p.id}. Run: npm run parts`).toBe(says.get(p.id) === 'built' ? 'built' : 'stand-in');
    }
    // every line the stand-ins' file counts is a line of the register: live, or struck as gone by its owner
    const stated = standInCountStated(recordText(root, STAND_INS_FILE)).lines as number;
    const gone = lines.filter((l) => l.says === 'gone').length;
    expect(mine.filter((p) => !p.gone).length + gone).toBe(stated);
    expect(mine.length).toBe(stated);
  });

  it('--state does not move a part of this kind, and says where its line is written', () => {
    const dir = mkdtempSync(join(tmpdir(), 'parts-struck-'));
    const out = join(dir, 'PARTS.json');
    copyFileSync(join(root, REGISTER_FILE), out);
    const live = mine.find((p) => !p.gone)!;
    const r = spawnSync('node', ['pipeline/parts.mjs', '--out', out, '--state', `${KIND}:${live.id}=${live.state === 'built' ? 'stand-in' : 'built'}`], { cwd: root, encoding: 'utf8' });
    expect(r.status).toBe(1);
    expect(r.stderr).toContain(`${STRUCK_DIR}/<owner>.tsv`);
    expect(readFileSync(out, 'utf8')).toBe(readFileSync(join(root, REGISTER_FILE), 'utf8'));
  }, 60 * 1000);

  it('the printed head says the struck lines by number, apart from the stand-ins left', () => {
    const lines = committed();
    const printed = execFileSync('node', ['pipeline/parts.mjs', '--count'], { cwd: root, encoding: 'utf8' }).split('\n');
    const own = printed.filter((l) => l.includes('STRUCK BY THEIR OWNERS'));
    expect(own.length, 'one line STRUCK BY THEIR OWNERS').toBe(1);
    expect(own[0]).toContain(`${lines.filter((l) => l.says === 'built').length} built`);
    expect(own[0]).toContain(`${lines.filter((l) => l.says === 'gone').length} no stand-in in the game`);
    expect(own[0]).toContain(`${mine.filter((p) => !p.gone && p.state === 'stand-in').length} left`);
    expect(printed.find((l) => l.includes('NOT RULED YET')) ?? '').not.toContain(KIND);
  }, 60 * 1000);
});
