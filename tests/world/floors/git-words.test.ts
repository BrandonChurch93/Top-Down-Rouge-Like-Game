// THE TWO WORDS ON EVERY GIT OF THE FLOORS' SCRIPTS (row O3855 of work/OWED.md; K1's rule for the seats: every git, in a
// script as by hand, carries `-c gc.auto=0 -c maintenance.auto=false`, so that no call of a script starts a packing
// of the store).
// THE RULE HELD HERE: (1) a script of the floors' folders names both words as many times as it calls git, but for the
// scripts named in OLD: sheets' and stills' scripts written before the rule; (2) OLD names only what is owed: every
// name in it is a script that stands, calls git and still lacks a word, so a cured script leaves the list in the
// commit that cures it, and no name stands in it twice.
// A script of OLD is not run before it is cured (the floors' recipes say so; no test can hold that).
import { describe, expect, it } from 'vitest';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

const ROOT = join(__dirname, '..', '..', '..');
const SELF = 'tests/world/floors/git-words.test.ts';
const FOLDERS = ['assets-src/floor-la1', 'assets-src/walls-la1', 'assets-src/props-la1', 'assets-src/floor-la2', 'assets-src/walls-la2', 'assets-src/props-la2', 'assets-src/ui-ribbon-card', 'tests/world/floors', 'tests/world/light', 'src/world/floors', 'src/world/light', 'src/core/look'];
/** A call of git: a list that begins with its name, a child process called by its name, or a command line that begins with it. */
const CALL = /\[\s*['"]git['"]\s*[,\]]|(?:execFileSync|execFile|spawnSync|spawn)\(\s*['"]git['"]|['"`]git [a-z]/g;
const WORDS = ['gc.auto=0', 'maintenance.auto=false'];
/** The scripts written before the rule, each owed its two words (row O3855). It only grows shorter. */
const OLD: readonly string[] = [
  'assets-src/floor-la1/look_measure.py',
  'assets-src/floor-la1/proof.py',
  'assets-src/floor-la1/proof_at_a_top.py',
  'assets-src/floor-la1/proof_courtyard.py',
  'assets-src/floor-la1/proof_cut_end.py',
  'assets-src/floor-la1/proof_dark.py',
  'assets-src/floor-la1/proof_door.py',
  'assets-src/floor-la1/proof_lot_end.py',
  'assets-src/floor-la1/proof_mend.py',
  'assets-src/floor-la1/proof_pillar.py',
  'assets-src/floor-la1/proof_ref_pages.py',
  'assets-src/floor-la1/proof_solids.py',
  'assets-src/floor-la1/proof_start.py',
  'assets-src/floor-la1/proof_stone_shadow.py',
  'assets-src/floor-la2/proof_first.py',
  'assets-src/props-la1/make.py',
  'assets-src/props-la1/proof.py',
  'assets-src/props-la1/proof_break.py',
  'assets-src/props-la1/proof_chest.py',
  'assets-src/props-la1/proof_loot.py',
  'assets-src/ui-ribbon-card/look.py',
  'assets-src/walls-la1/make.py',
  'assets-src/walls-la1/offer_threshold.py',
  'assets-src/walls-la1/proof22.py',
  'assets-src/walls-la1/proof23.py',
  'assets-src/walls-la1/proof24.py',
  'assets-src/walls-la1/proof36.py',
  'assets-src/walls-la1/proof38.py',
  'assets-src/walls-la1/proof39.py',
  'assets-src/walls-la1/proof48.py',
  'assets-src/walls-la1/proof49.py',
  'assets-src/walls-la1/proof5.py',
  'assets-src/walls-la1/proof_block_shadow.py',
  'assets-src/walls-la1/ring.py',
  'assets-src/walls-la2/proof_seventh.py',
  'assets-src/walls-la2/proof_sixth.py',
  'assets-src/walls-la2/take13_input.py',
  'assets-src/walls-la2/take16_input.py',
  'tests/world/floors/dev/barrier-still.mjs',
  'tests/world/floors/dev/behind-still.mjs',
  'tests/world/floors/dev/block-game-still.mjs',
  'tests/world/floors/dev/block-mark-still.mjs',
  'tests/world/floors/dev/block-still.mjs',
  'tests/world/floors/dev/boxes-still.mjs',
  'tests/world/floors/dev/foot-still.mjs',
  'tests/world/floors/dev/raised-still.mjs',
  'tests/world/floors/dev/ring-game-still.mjs',
  'tests/world/floors/dev/ring-still.mjs',
  'tests/world/floors/dev/stone-mark-still.mjs',
  'tests/world/floors/dev/walls-still.mjs',
  'tests/world/light/dev/ride-the-offer.mjs',
];

function scripts(dir: string): string[] {
  if (!existsSync(dir)) return [];
  return readdirSync(dir).flatMap((n) => {
    const p = join(dir, n);
    if (statSync(p).isDirectory()) return n === 'proof' || n === 'original' || n === 'node_modules' || n === '__pycache__' ? [] : scripts(p);
    return /\.(py|mjs|ts)$/.test(n) ? [p] : [];
  });
}
const rel = (p: string) => p.slice(ROOT.length + 1).split('\\').join('/');
const text = (p: string) => readFileSync(join(ROOT, p), 'utf8');
const calls = (p: string) => (text(p).match(CALL) ?? []).length;
const lacks = (p: string) => WORDS.some((w) => text(p).split(w).length - 1 < calls(p));
const ALL = FOLDERS.flatMap((f) => scripts(join(ROOT, f))).map(rel).filter((p) => p !== SELF);

describe('the two words on every git of the floors\' scripts (row O3855)', () => {
  it('a script that calls git names both words as often as it calls it, but for the old ones named', () => {
    const calling = ALL.filter((p) => calls(p) > 0);
    expect(calling.length).toBeGreaterThan(0);
    expect(calling.filter((p) => lacks(p) && !OLD.includes(p))).toEqual([]);
  });

  it('each old one named is a script that stands, calls git and still lacks a word; none is named twice', () => {
    expect(OLD.filter((p) => !existsSync(join(ROOT, p)) || calls(p) === 0 || !lacks(p))).toEqual([]);
    expect(OLD.length).toBe(new Set(OLD).size);
    // K1's rule (l.1 to l.3 of this file) is of EVERY git of a script; the list excused a debt, row O3855, and the debt
    // is asked PAID: the list is EMPTY and no name is set into it anew. This expect stays in the test after the cure.
    expect(OLD).toEqual([]);
  });
});
