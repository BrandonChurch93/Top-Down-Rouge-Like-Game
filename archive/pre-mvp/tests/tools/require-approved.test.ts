// Row O3516 (the lead's kp116 (3) (a), from his pr236, Dec 12, 2026): "under a word that a cut's own ride sets,
// the page config ends other than 0 when the approved pictures are not laid, so that no cut passes that check
// by not seeing it; a failing test first." And his ruling beside it: a page or stills run on a narrowed tree
// is not void; it stands as MEASURED with the line "approved pictures NOT CHECKED" and is never quoted as a
// measure of that check. So without the word nothing is changed, and under it a clone that did not check the
// pictures loads no config: the page config (vite.config.ts) loads it at every start of Vite.
//
// PICK (the row names no word; kit/08-BUILD-ORDER.md, Phase 0, step 12 names the check and no word for it):
// REQUIRE_APPROVED, the name of the flag that asks the same of npm run check-config (--require-approved).
//
// RIDDEN UNDER THE WORD ON A NARROWED CLONE (the ride of a cut on a seat that did not lay the approved pictures)
// the first loading of the second group throws, and every clause of that group falls with it. That red is the
// row itself (no run passes that check by not seeing it) and no broken test: lay the pictures there.
// The last clause has two halves, and a clone rides ONE of them: where every approved picture is laid, that the
// page config ends at 0; where they are not, that it ends other than 0 with the word's line.
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { beforeAll, describe, expect, it } from 'vitest';
import { approvedNotChecked } from '../../src/core/config.mjs';
import { REQUIRE_APPROVED, approvedRequired, loadConfig, requiredFault } from '../../tools/config-env.mjs';

const ROOT = resolve(import.meta.dirname, '../..');
/** The time limit of one loading of the config: it hashes every approved picture this clone holds. */
const LOAD_LIMIT_MS = 120_000;
const NOT_CHECKED = 'the approved pictures: NOT CHECKED. This is a sparse clone and 2 of the 2 files of the manifest are not checked out.';
const UNDER = { [REQUIRE_APPROVED]: '1' };

describe('the word a cut\'s own ride sets (row O3516)', () => {
  it('is set by anything but no word, the empty word and 0', () => {
    expect(approvedRequired(UNDER)).toBe(true);
    expect(approvedRequired({ [REQUIRE_APPROVED]: 'yes' })).toBe(true);
    for (const none of [{}, { [REQUIRE_APPROVED]: '' }, { [REQUIRE_APPROVED]: ' ' }, { [REQUIRE_APPROVED]: '0' }, { [REQUIRE_APPROVED]: undefined }]) expect(approvedRequired(none), JSON.stringify(none)).toBe(false);
  });

  it('makes a fault of approved pictures that were not checked, and of nothing else', () => {
    const fault = requiredFault({ notChecked: [NOT_CHECKED] }, UNDER) ?? '';
    expect(fault).toContain(`config: FAIL. ${REQUIRE_APPROVED} is set`);
    expect(fault).toContain(NOT_CHECKED);
    // Without the word a clone that did not check them works on, as it did.
    expect(requiredFault({ notChecked: [NOT_CHECKED] }, {})).toBeNull();
    // Where the hash check ran whole, or another thing was not checked, the word has nothing to say.
    expect(requiredFault({ notChecked: [] }, UNDER)).toBeNull();
    expect(requiredFault({ notChecked: ['plan.commit against src/data/: NOT CHECKED. src/data/ is not built yet.'] }, UNDER)).toBeNull();
  });
});

describe('the config under the word, on this clone and on one that did not lay the approved pictures (row O3516)', () => {
  /** What this clone itself says, without the word. */
  let here: ReturnType<typeof loadConfig>;
  beforeAll(() => { here = loadConfig({}); }, LOAD_LIMIT_MS);

  /** This clone's own reading of the disk, with the approved pictures as a narrowed clone has them: not one laid. */
  const narrowed = () => {
    const total = here.env.approved.total;
    return { ...here.env, approved: { ...here.env.approved, sparse: true, manifestFound: true, checked: 0, mismatched: [], missing: Array.from({ length: total }, (_, i) => `picture-${i}`) } };
  };

  it('loads no config where the pictures are not laid: it throws, with how many were not', () => {
    const total = here.env.approved.total;
    expect(total).toBeGreaterThan(0);
    expect(() => loadConfig({ environment: UNDER, envOf: narrowed })).toThrow(`${REQUIRE_APPROVED} is set`);
    expect(() => loadConfig({ environment: UNDER, envOf: narrowed })).toThrow(`${total} of the ${total} files`);
  }, LOAD_LIMIT_MS);

  it('changes nothing without the word: the same clone loads, and says NOT CHECKED', () => {
    const { result } = loadConfig({ environment: {}, envOf: narrowed });
    expect(approvedNotChecked(result)).toContain('the approved pictures: NOT CHECKED');
  }, LOAD_LIMIT_MS);

  it('still sees the word where a call hands a word of another row beside its own (the shape row O3300 calls with)', () => {
    // The fault this clause holds is SILENT (floor reader 5's ask of Dec 12, 2026, 11:56 PM MT): were the object a
    // caller hands read as the environment, the word would never be seen and nothing would be red.
    const handed = { memory: 'test-run' as const, envOf: narrowed };
    const had = process.env[REQUIRE_APPROVED];
    process.env[REQUIRE_APPROVED] = '1';
    try {
      expect(() => loadConfig(handed)).toThrow(`${REQUIRE_APPROVED} is set`);
    } finally {
      if (had === undefined) delete process.env[REQUIRE_APPROVED];
      else process.env[REQUIRE_APPROVED] = had;
    }
  }, LOAD_LIMIT_MS);

  it('ends the page config other than 0 under the word where this clone did not check the pictures, and at 0 where it checked every one', () => {
    const line = approvedNotChecked(here.result);
    // The page config loads the config by this one call: the word is read there and nowhere else. What the call
    // hands (nothing today; row O3300's head hands `memory`) is not this test's to hold.
    expect(readFileSync(join(ROOT, 'vite.config.ts'), 'utf8')).toMatch(/const \{ cfg, result \} = loadConfig\([^()]*\);/);
    const code = "import { loadConfigFromFile } from 'vite'; const l = await loadConfigFromFile({ command: 'build', mode: 'production' }, 'vite.config.ts', process.cwd(), 'silent'); if (!l) process.exit(3);";
    const ran = spawnSync(process.execPath, ['--input-type=module', '-e', code], { cwd: ROOT, encoding: 'utf8', env: { ...process.env, ...UNDER, GIT_NO_LAZY_FETCH: '1' }, timeout: LOAD_LIMIT_MS });
    const said = `${ran.stdout}\n${ran.stderr}`;
    console.log(`require-approved: this clone ${line ? 'did NOT check the approved pictures' : 'checked every approved picture'}; the page config under ${REQUIRE_APPROVED} ended at exit code ${ran.status}`);
    if (line) {
      expect(ran.status, said.slice(0, 600)).not.toBe(0);
      expect(said).toContain(`${REQUIRE_APPROVED} is set`);
    } else {
      expect(ran.status, said.slice(0, 600)).toBe(0);
    }
  }, LOAD_LIMIT_MS);
});
