// node tools/picks-unnamed.mjs: which picks name no source, what stands beside them, whose they are, and the list.
// The samples are laid with the mark as a value (`P`), so that no line of this file is itself read as a pick
// of the build by `npm run picks`.
import { describe, expect, it, vi } from 'vitest';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { findPicks } from '../../tools/picks.mjs';
import { LIST_FILE, LOOKED_FOR, NEAR_LINES, OWNERS, byOwner, nearOf, noOwner, ownNumberOf, ownerOf, pointersOf, renderList, run, saidOf, sourcesOf, unnamedOf } from '../../tools/picks-unnamed.mjs';

/**
 * The time limit of every test of this file, in milliseconds, named here and not left on the runner's own
 * (the lead's rule of Dec 4, 1:22 AM MT: at least 60,000 for a test that reads a pack, a carried file or
 * decodes pictures; no test of this file rides the real loop).
 */
const FILE_LIMIT_MS = 60 * 1000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

/** The mark, as a value. */
const P = 'PICK';

const kindsOf = (words: string): string[] => sourcesOf(words).map((s: { kind: string }) => s.kind);

describe('what the words of a pick name', () => {
  it('looks for four things, in one order', () => {
    expect(LOOKED_FOR.map((k: { kind: string }) => k.kind)).toEqual(['file', 'line', 'place', 'word']);
  });

  it('takes a file by its name or by a path under a folder of the repo', () => {
    expect(sourcesOf(`${P} (game-plan/BALANCE.md names no edge): none`)).toEqual([{ kind: 'file', hit: 'game-plan/BALANCE.md' }]);
    expect(kindsOf(`${P} (BALANCE-build.md gives none): none`)).toEqual(['file']);
    expect(kindsOf(`${P} (as bots/command.ts has it): the wide window`)).toEqual(['file']);
    expect(kindsOf(`${P} (the names of kit/addenda/ are read): the first`)).toEqual(['file']);
    // A field of the code is no file.
    expect(kindsOf(`${P} (Enemy.stunUntil, rider.vel and ctx.modules.enemies.landRuleStart): the word`)).toEqual([]);
  });

  it('takes a line as l.N, ll.N, line N or lines N', () => {
    expect(sourcesOf(`${P} (l.108 "at least 2 L"): slid round`)).toEqual([{ kind: 'line', hit: 'l.108' }]);
    expect(kindsOf(`${P} (ll.12 to 14): the first`)).toEqual(['line']);
    expect(kindsOf(`${P} (lines 12 to 14 give two): the first`)).toEqual(['line']);
    // "the same line", "no line of the plan" and a length in L name no line.
    expect(kindsOf(`${P} (the same line, "1.5 to 3.5 L off the flank"; no line of the plan says more): the middle`)).toEqual([]);
  });

  it('takes a numbered place: a rule, a section, a lettered number, a named rev or order', () => {
    expect(kindsOf(`${P} (rule 3: "How it is made unique is the Builder's"): empty`)).toEqual(['place']);
    expect(kindsOf(`${P} (the same section 4, "One habit"): one habit`)).toEqual(['place']);
    expect(kindsOf(`${P} (R89 gives a rule no word of a giant's state): the contract's`)).toEqual(['place']);
    expect(kindsOf(`${P} (LR430 names no list of kinds): every id`)).toEqual(['place']);
    expect(kindsOf(`${P} (BUILD-44, 3 orders the hands' cards): bound`)).toEqual(['place']);
    expect(kindsOf(`${P} (CONTRACT 3C, wholeOf): a hole is no room`)).toEqual(['place']);
  });

  it('takes the number a pick gives itself for no place, nor a level\'s name, nor a pick named by its number', () => {
    expect(ownNumberOf(`${P} 3: the whole part toward zero`)).toBe('3');
    expect(ownNumberOf(`${P} K11 on sheet 6): both`)).toBe('K11');
    expect(ownNumberOf(`${P} (l.5): none`)).toBeNull();
    expect(kindsOf(`${P} 3: the whole part toward zero`)).toEqual([]);
    expect(kindsOf(`${P} K3: the keg drawn larger`)).toEqual([]);
    expect(kindsOf(`${P}S 2 and 3, of the look: shares`)).toEqual([]);
    expect(kindsOf(`${P} (as on LA1.1): the first`)).toEqual([]);
    expect(kindsOf(`${P} (as ${P} 2 has it): the same`)).toEqual([]);
  });

  it('takes a mail, ruling or order with whose it is or beside its day or hour; a day alone is none', () => {
    expect(kindsOf(`${P} (the lead's ruling says "compares" and not what of): the text`)).toEqual(['word']);
    expect(kindsOf(`${P} (the manager's mail names one bolt): a jump`)).toEqual(['word']);
    expect(kindsOf(`${P} (the mail of Dec 3 asks "waves met"): each minute`)).toEqual(['word']);
    expect(kindsOf(`${P}, mailed 4:06 PM MT).`)).toEqual(['word']);
    expect(kindsOf(`${P} (it was ruled so): kept`)).toEqual(['word']);
    expect(kindsOf(`${P} (no line of the plan): the least the rule names. MEASURED Dec 4, 2026, in a whole run`)).toEqual([]);
    expect(kindsOf(`${P} (the ruling names no measure of "open"): as far as it goes`)).toEqual([]);
  });
});

describe('what the words say in the place of a source', () => {
  const said = (words: string): string[] => pointersOf(words).map((p: { kind: string }) => p.kind);

  it('knows words that point back, words that say a text is silent, and a text named by "the"', () => {
    expect(pointersOf(`${P} (the same line names no radius): the hurt radius`)).toEqual([
      { kind: 'back', hit: 'the same line' },
      { kind: 'silent', hit: 'names no' },
    ]);
    expect(said(`${P} (as above): a failure`)).toEqual(['back']);
    expect(said(`${P} (no line of the plan): the least`)).toEqual(['silent', 'the']);
    expect(said(`${P} (the card names no place of the ring): its centre`)).toEqual(['silent', 'the']);
    expect(said(`${P} (the contract does not say who writes it): both`)).toEqual(['silent', 'the']);
    expect(said(`${P}: how many steps the page may take`)).toEqual([]);
  });

  it('knows a pick that bears a number of its own', () => {
    expect(pointersOf(`${P} 3`)).toEqual([{ kind: 'number', hit: `${P} 3` }]);
  });
});

describe('a source named beside a pick', () => {
  const near = (text: string): unknown => {
    const lines = text.split('\n');
    const picks = findPicks(text);
    const last = picks[picks.length - 1];
    return nearOf(lines, last.line, pointersOf(last.words), picks);
  };

  it('is named where its own comment names a source above it', () => {
    const text = ['/**', ' * The ring (game-plan/ENEMIES-bosses.md l.650 "the end ring hurts").', ` * ${P} (the card names no place of the ring): its centre.`, ' */'].join('\n');
    expect(near(text)).toEqual({ strength: 'named', where: 'comment', line: 2, hit: 'game-plan/ENEMIES-bosses.md, l.650' });
  });

  it('is named by the words before the mark on its own line', () => {
    const text = `// The order of the marks (the lead's ruling of Dec 4). ${P}: the stars hold the middle.`;
    expect(near(text)).toEqual({ strength: 'named', where: 'comment', line: 1, hit: "lead's ruling" });
  });

  it('is no more than maybe where the comment names a file or folder of code alone', () => {
    const text = ['/**', ' * As the charger asks (charger.ts: "A return leg is never asked").', ` * ${P} ("looks for" tells no time to look): straight at him.`, ' */'].join('\n');
    expect(near(text)).toEqual({ strength: 'maybe', where: 'comment', line: 2, hit: 'charger.ts' });
  });

  it('reads a comment near above, past code: named where the words point back, else maybe', () => {
    const above = ['// The lane (l.56 "the stone never falls").', 'const a = 1;', 'const b = 2;'];
    expect(near([...above, `// ${P} (the same line): the stone stays.`].join('\n'))).toEqual({ strength: 'named', where: 'near', line: 1, hit: 'l.56' });
    expect(near([...above, `// ${P}: the stone stays.`].join('\n'))).toEqual({ strength: 'maybe', where: 'near', line: 1, hit: 'l.56' });
  });

  it('reads no farther than NEAR_LINES above, but for words that point back', () => {
    const code = Array.from({ length: NEAR_LINES + 1 }, (_, i) => `const c${i} = ${i};`);
    const above = ['// The lane (l.56 "the stone never falls").', ...code];
    expect(near([...above, `// ${P}: the stone stays.`].join('\n'))).toBeNull();
    expect(near([...above, `// ${P} (as above): the stone stays.`].join('\n'))).toEqual({ strength: 'maybe', where: 'far', line: 1, hit: 'l.56' });
  });

  it('reads the file\'s head for a text named by "the", and for no other pick', () => {
    const code = Array.from({ length: NEAR_LINES + 1 }, (_, i) => `const c${i} = ${i};`);
    const head = ['// The Pharaoh of Dust (game-plan/ENEMIES-lords.md, his cards).', '', ...code];
    expect(near([...head, `// ${P} (the card tells no place of the stones): abreast.`].join('\n'))).toEqual({ strength: 'maybe', where: 'head', line: 1, hit: 'game-plan/ENEMIES-lords.md' });
    expect(near([...head, `// ${P}: abreast.`].join('\n'))).toBeNull();
  });

  it('reads the pick of the same number', () => {
    const code = Array.from({ length: NEAR_LINES + 1 }, (_, i) => `const c${i} = ${i};`);
    const text = [`// ${P} 3 (kit/05-ARCHITECTURE.md gives no rounding): toward zero.`, ...code, `const e = 0; // ${P} 3`].join('\n');
    expect(near(text)).toEqual({ strength: 'named', where: 'number', line: 1, hit: 'kit/05-ARCHITECTURE.md' });
  });

  it('is null where nothing stands beside', () => {
    expect(near(['const a = 1;', `// ${P}: how many steps the page may take.`].join('\n'))).toBeNull();
  });
});

describe('whose a file is', () => {
  it('reads the owner from the folder, the first row that fits', () => {
    expect(ownerOf('bots/play.ts')).toBe('riders_builder (H)');
    expect(ownerOf('src/sim/boss/lords/pharaoh.ts')).toBe('lords_builder (L1, L2)');
    expect(ownerOf('src/sim/boss/skylord-la5.ts')).toBe('boss_roles_builder (J2)');
    expect(ownerOf('src/sim/boss/index.ts')).toBe('boss_builder (J)');
    expect(ownerOf('src/app/save/saves.ts')).toBe('scaffold_builder (V1)');
    expect(ownerOf('src/app/core.ts')).toBe('screens_app_builder (G)');
    expect(ownerOf('tools/playproof.mjs')).toBe('capture_replay_builder (I)');
    expect(ownerOf('tools/lib/gate2.mjs')).toBe('tools_builder (T1)');
  });

  it('gives a test to its module\'s owner', () => {
    expect(ownerOf('tests/sim/enemies/elites/play.test.ts')).toBe(ownerOf('src/sim/enemies/elites/play.ts'));
    expect(ownerOf('tests/world/floors/props.test.ts')).toBe(ownerOf('src/world/floors/look.ts'));
  });

  it('gives a file no row fits to no one, and says its folder', () => {
    expect(ownerOf('tools/probe.mjs')).toBe('no owner read: tools/');
    expect(ownerOf('src/world/index.ts')).toBe(noOwner('src/world/index.ts'));
    expect(noOwner('src/sim/loop/sim.ts')).toBe('no owner read: src/sim/');
    for (const [, owner] of OWNERS) expect(owner).not.toMatch(/^no owner/);
  });
});

/** A small tree: two owners, one pick that names a source, one named above, one maybe, one with nothing near. */
function tree(): { path: string, text: string }[] {
  return [
    { path: 'bots/play.ts', text: ['// The clock (game-plan/BALANCE.md l.45).', `// ${P} (the same line tells no clock): the wave clock's.`, 'const a = 1;', `// ${P} (game-plan/BALANCE.md l.49 has no target): reported.`].join('\n') },
    { path: 'src/sim/boss/index.ts', text: ['const a = 1;', `// ${P}: how far a heading may lie.`, 'const b = 2; // as charger.ts does', `// ${P}: the next.`].join('\n') },
    { path: 'src/sim/boss/role.ts', text: 'export const none = 0;' },
  ];
}

const filesOf = (list: { path: string, text: string }[]): { path: string, text: string, picks: { line: number, words: string }[] }[] => list.map((f) => ({ ...f, picks: findPicks(f.text) }));

describe('the list', () => {
  it('holds the picks that name none of the four, by owner, and counts every pick', () => {
    const found = unnamedOf(filesOf(tree()));
    expect(found.picks).toBe(4);
    expect(found.files).toBe(2);
    expect(found.rows.map((r: { owner: string, path: string, line: number, near: { strength: string } | null }) => [r.owner, r.path, r.line, r.near?.strength ?? null])).toEqual([
      ['boss_builder (J)', 'src/sim/boss/index.ts', 2, null],
      ['boss_builder (J)', 'src/sim/boss/index.ts', 4, 'maybe'],
      ['riders_builder (H)', 'bots/play.ts', 2, 'named'],
    ]);
    expect(byOwner(found.rows)).toEqual([
      { owner: 'boss_builder (J)', all: 2, named: 0, maybe: 1, bare: 1 },
      { owner: 'riders_builder (H)', all: 1, named: 1, maybe: 0, bare: 0 },
    ]);
  });

  it('writes a row as file, line and words, and under it what was missed, what the words say and the mark', () => {
    const text = renderList(unnamedOf(filesOf(tree())));
    expect(text).toContain('3 picks of 4 name no source: 1 NAMED ABOVE, 1 MAYBE NAMED, 1 NOTHING NEAR.');
    expect(text).toContain('| boss_builder (J) | 2 | 0 | 1 | 1 |');
    expect(text).toContain('## riders_builder (H) (1: 1 NAMED ABOVE, 0 MAYBE NAMED, 0 NOTHING NEAR)');
    const lines = text.split('\n');
    const at = lines.indexOf(`- \`bots/play.ts\` l.2: ${P} (the same line tells no clock): the wave clock's.`);
    expect(at).toBeGreaterThan(0);
    expect(lines[at + 1]).toBe('  - missed: a file, a line, a numbered place, a mail or ruling. The words: points back ("the same line"). NAMED ABOVE: the same comment, l.1, names game-plan/BALANCE.md, l.45');
    const bare = lines.indexOf(`- \`src/sim/boss/index.ts\` l.2: ${P}: how far a heading may lie.`);
    expect(lines[bare + 1]).toBe('  - missed: a file, a line, a numbered place, a mail or ruling. The words: nothing in the place of a source. NOTHING NEAR');
    expect(lines[bare + 3]).toBe('  - missed: a file, a line, a numbered place, a mail or ruling. The words: nothing in the place of a source. MAYBE NAMED: a comment near above, l.3, names charger.ts');
    // The pick that names its source is in no row.
    expect(text).not.toContain('l.49');
  });

  it('gives the same text for the same tree, whatever the order the files come in', () => {
    const a = renderList(unnamedOf(filesOf(tree())));
    const b = renderList(unnamedOf(filesOf(tree().reverse())));
    expect(b).toBe(a);
  });

  it('says the count, then a line an owner', () => {
    expect(saidOf(unnamedOf(filesOf(tree())))).toEqual([
      'picks-unnamed: 3 picks of 4 (in 2 files) name no file, line, numbered place, mail or ruling: 1 named above, 1 maybe named beside, 1 with nothing near',
      'picks-unnamed: boss_builder (J): 2 (0 named above, 1 maybe, 1 nothing near)',
      'picks-unnamed: riders_builder (H): 1 (1 named above, 0 maybe, 0 nothing near)',
    ]);
  });
});

describe('a run of the tool', () => {
  it('prints and writes nothing bare, writes the list under --write, and takes no other argument', () => {
    const root = mkdtempSync(join(tmpdir(), 'picks-unnamed-'));
    try {
      for (const f of tree()) { mkdirSync(dirname(join(root, f.path)), { recursive: true }); writeFileSync(join(root, f.path), f.text); }
      const said: string[] = [];
      const go = (argv: string[]): number => { said.length = 0; return run({ argv, root, say: (l: string) => said.push(l) }); };
      const file = join(root, LIST_FILE);

      expect(go([])).toBe(0);
      expect(said[0]).toMatch(/^picks-unnamed: 3 picks of 4 /);
      expect(existsSync(file)).toBe(false);

      expect(go(['--wirte'])).toBe(2);
      expect(said).toHaveLength(1);
      expect(said[0]).toContain('--wirte');
      expect(existsSync(file)).toBe(false);

      expect(go(['--write'])).toBe(0);
      expect(said[said.length - 1]).toBe(`picks-unnamed: ${LIST_FILE} written`);
      expect(readFileSync(file, 'utf8')).toBe(renderList(unnamedOf(filesOf(tree()))));
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });
});
