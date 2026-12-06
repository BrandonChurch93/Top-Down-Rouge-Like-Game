// The parts register against the committed packs (npm run parts): a body a pack paints is not counted a stand-in,
// and a body counted built is painted by a pack. The packs are read here a second time, by this file's own lines,
// and not through the script's list; the script's reading is then held to this one.
import { spawnSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import * as script from '../../pipeline/parts.mjs';

/**
 * The limit of every test of this file, in ms: a loaded machine's, no number of the game (as SCRIPT_LIMIT_MS of
 * tests/tools/parts.test.ts, and for its reason: one test here starts pipeline/parts.mjs as a process of its own). It
 * only keeps a script that hangs from holding a whole run; what the tests prove is in their expects.
 */
const FILE_LIMIT_MS = 60 * 1000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

// The script is plain .mjs: its shapes are read here as they come.
const { REGISTER_FILE, PACKS_DIR, PAINTED_KIND, TOUGHER_FORMS, SOURCES_DIR, HELD_FILE, HELD_UNTIL, paintedBodies, comparePainted, paintedCommand } = script as any;

const root = join(import.meta.dirname, '..', '..');
type Part = { id: string; kind: string; state: string; gone?: true };
const register = JSON.parse(readFileSync(join(root, REGISTER_FILE), 'utf8'));
const bodies = new Map<string, Part>((register.parts as Part[]).filter((p) => p.kind === 'body' && !p.gone).map((p) => [p.id, p]));

/** The bodies the committed packs paint, read here from the packs' own files: id by id, with where it is painted. */
function paintedHere(): Map<string, string[]> {
  const out = new Map<string, string[]>();
  for (const pack of readdirSync(join(root, PACKS_DIR)).sort()) {
    const file = join(root, PACKS_DIR, pack, 'pack.json');
    if (!existsSync(file)) continue;
    const looks: unknown = JSON.parse(readFileSync(file, 'utf8')).looks;
    if (!Array.isArray(looks)) continue;
    for (const l of looks as { kind?: string; look?: string; form?: string; part?: string }[]) {
      if (l.kind !== PAINTED_KIND || typeof l.look !== 'string') continue;
      if ((TOUGHER_FORMS as string[]).includes(String(l.form))) continue;
      out.set(l.look, [...(out.get(l.look) ?? []), `${pack} ${l.form}`]);
      if (typeof l.part === 'string') {
        const plan = join(root, SOURCES_DIR, l.part, HELD_FILE);
        if (!existsSync(plan)) continue;
        prepared.add(l.look);
        if (!JSON.parse(readFileSync(plan, 'utf8'))[HELD_UNTIL]) heldHere.add(l.look);
      }
    }
  }
  return out;
}
/**
 * The painted bodies another owner's test holds a stand-in (tests/world/bodies/big/prepared.test.ts l.119 to l.122,
 * the giants' painter's): a giant whose folder carries the file HELD_FILE and whose file has no word HELD_UNTIL yet.
 * They are left as they stand and named. A giant whose file carries the word is that test's "a stand-in or built"
 * (l.121: "stand-in until a pack paints it, built after"): a pack paints it, so it is free and is counted built.
 */
const heldHere = new Set<string>();
/** The painted bodies whose folder carries a HELD_FILE at all, held or free. */
const prepared = new Set<string>();
const painted = paintedHere();
const ids = [...painted.keys()].sort();
const free = ids.filter((id) => !heldHere.has(id));
const held = ids.filter((id) => heldHere.has(id));

describe('the parts register and the committed packs', () => {
  it('reads painted bodies from the packs: the list is not empty, and every tougher look paints a body that has a look of its own', () => {
    expect(ids.length).toBeGreaterThan(0);
    const tougher: string[] = [];
    for (const pack of readdirSync(join(root, PACKS_DIR))) {
      const file = join(root, PACKS_DIR, pack, 'pack.json');
      if (!existsSync(file)) continue;
      for (const l of (JSON.parse(readFileSync(file, 'utf8')).looks ?? []) as { kind?: string; look?: string; form?: string }[]) {
        if (l.kind === PAINTED_KIND && (TOUGHER_FORMS as string[]).includes(String(l.form))) tougher.push(String(l.look));
      }
    }
    // The PICK of TOUGHER_FORMS leaves no body out today: a body painted in a tougher form alone would be named here.
    expect(tougher.filter((id) => !painted.has(id))).toEqual([]);
  });

  it('every look a pack paints is a body of the register', () => {
    expect(ids.filter((id) => !bodies.has(id))).toEqual([]);
  });

  it('counts no body a pack paints a stand-in, but for those another owner\'s test holds there', () => {
    expect(free.length).toBeGreaterThan(0);
    const standIn = free.filter((id) => bodies.get(id)?.state === 'stand-in');
    expect(standIn, `painted in a pack and counted a stand-in. Run: ${paintedCommand(standIn)}`).toEqual([]);
    // what is held is held whole: a held body moved here would turn its owner's test red
    expect(held.filter((id) => bodies.get(id)?.state !== 'stand-in')).toEqual([]);
  });

  it('holds no painted giant a stand-in once its folder says its part stands', () => {
    // The other owner's line is read here by its own words, so that a change of it is red here and not silent.
    const theirs = readFileSync(join(root, 'tests/world/bodies/big/prepared.test.ts'), 'utf8');
    expect(theirs).toContain(`if (plan.${HELD_UNTIL}) expect(['stand-in', 'built']`);
    expect(theirs).toContain(`else expect(row!.state, \`\${plan.id}: a prepared body no key is cut of is still a stand-in\`).toBe('stand-in');`);
    expect(prepared.size).toBeGreaterThan(0);
    const stands = [...prepared].filter((id) => !heldHere.has(id)).sort();
    expect(stands.filter((id) => bodies.get(id)?.state !== 'built'), 'a giant a pack paints, its part standing, counted a stand-in').toEqual([]);
  });

  it('the script holds a painted body whose folder\'s file has no such word, and frees the one whose file has it', () => {
    // No giant of today's tree is painted before its part stands: the held side is proven on a tree made here.
    const dir = mkdtempSync(join(tmpdir(), 'parts-held-'));
    try {
      const looks = ['waiting', 'standing', 'plain'].map((name) => ({ kind: PAINTED_KIND, look: `enemy_${name}`, form: 'giant', part: `body-${name}` }));
      mkdirSync(join(dir, PACKS_DIR, 'one'), { recursive: true });
      writeFileSync(join(dir, PACKS_DIR, 'one', 'pack.json'), JSON.stringify({ looks }));
      for (const [name, plan] of [['waiting', { state: 'in takes' }], ['standing', { state: 'its part stands', [HELD_UNTIL]: { keys: looks.length } }]] as const) {
        mkdirSync(join(dir, SOURCES_DIR, `body-${name}`), { recursive: true });
        writeFileSync(join(dir, SOURCES_DIR, `body-${name}`, HELD_FILE), JSON.stringify(plan));
      }
      const byScript = paintedBodies(dir) as { id: string; held: boolean }[];
      expect(byScript.map((b) => [b.id, b.held])).toEqual([['enemy_plain', false], ['enemy_standing', false], ['enemy_waiting', true]]);
      const all = { parts: byScript.map((b) => ({ id: b.id, kind: 'body', state: 'stand-in' })) };
      const c = comparePainted(all, byScript);
      expect(c.held).toEqual(['enemy_waiting']);
      expect(c.standIn).toEqual(['enemy_plain', 'enemy_standing']);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it('counts no body built that no pack paints', () => {
    const built = [...bodies.values()].filter((p) => p.state === 'built').map((p) => p.id).sort();
    expect(built.filter((id) => !painted.has(id))).toEqual([]);
  });

  it('the script reads the same bodies from the packs, and its comparison says what this file finds', () => {
    const byScript = paintedBodies(root) as { id: string; where: { pack: string; form: string }[]; held: boolean }[];
    expect(byScript.map((b) => b.id)).toEqual(ids);
    for (const b of byScript) expect(b.where.map((w) => `${w.pack} ${w.form}`)).toEqual(painted.get(b.id));
    const c = comparePainted(register, byScript);
    expect(c.painted).toEqual(ids);
    expect(byScript.filter((b) => b.held).map((b) => b.id)).toEqual(held);
    expect(c.held).toEqual(held);
    expect(c.standIn).toEqual(free.filter((id) => bodies.get(id)?.state === 'stand-in'));
    expect(c.unknown).toEqual(ids.filter((id) => !bodies.has(id)));
    // a register that counts every body a stand-in is told so, body by body, and a body built with no paint is named
    const all = { parts: [...bodies.values()].map((p) => ({ ...p, state: 'stand-in' })) };
    expect(comparePainted(all, byScript).standIn).toEqual(free);
    const other = [...bodies.keys()].find((id) => !painted.has(id))!;
    const one = { parts: [...bodies.values()].map((p) => ({ ...p, state: p.id === other ? 'built' : 'stand-in' })) };
    expect(comparePainted(one, byScript).builtUnpainted).toEqual([other]);
  });

  it('--painted writes nothing and names the one line of --state that moves the painted bodies', () => {
    const dir = mkdtempSync(join(tmpdir(), 'parts-painted-'));
    try {
      const out = join(dir, 'PARTS.json');
      copyFileSync(join(root, REGISTER_FILE), out);
      const copy = JSON.parse(readFileSync(out, 'utf8'));
      const before = readFileSync(out, 'utf8');
      const run = (...words: string[]) => spawnSync(process.execPath, [join(root, 'pipeline/parts.mjs'), '--out', out, ...words], { encoding: 'utf8' });
      const said = run('--painted');
      expect(said.status).toBe(0);
      expect(readFileSync(out, 'utf8')).toBe(before);
      const owed = free.filter((id) => copy.parts.find((p: Part) => p.kind === 'body' && p.id === id)?.state === 'stand-in');
      if (owed.length) expect(said.stdout).toContain(paintedCommand(owed));
      else expect(said.stdout).not.toContain('to move them');
      for (const id of ids) expect(said.stdout).toContain(id);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});
