// The modules of the typed access (src/data/<name>.ts, all given again by src/data/index.ts): a page that
// uses one name carries that name's data file and no other, whether it imports the module or index.ts.
// Measured with the builder of the page itself (vite), in memory; no size is typed here: each bound is the
// size of a made data file.
import { describe, expect, it } from 'vitest';
import { build } from 'vite';
import { mkdtempSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as whole from '../../src/data/index';
import * as settingsModule from '../../src/data/settings';
import * as viewsModule from '../../src/data/views';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const DATA = join(ROOT, 'src', 'data');
const bytes = (name: string): number => statSync(join(DATA, name)).size;

/** The bytes of the page's script when the page is only this text. */
async function built(text: string): Promise<number> {
  const dir = mkdtempSync(join(tmpdir(), 'dusk-knight-modules-'));
  try {
    const entry = join(dir, 'entry.ts');
    writeFileSync(entry, text);
    const out = await build({
      configFile: false, root: ROOT, logLevel: 'silent',
      build: { write: false, rollupOptions: { input: entry } },
    });
    const outputs = (Array.isArray(out) ? out : [out]).flatMap((o) => ('output' in o ? o.output : []));
    return outputs.reduce((sum, o) => sum + ('code' in o ? o.code.length : 0), 0);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}
const from = (module: string): string => JSON.stringify(join(DATA, module));
const use = (names: string, module: string): string => `import { ${names} } from ${from(module)};\nconsole.log(${names});\n`;

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test names its own time limit, and none stands on vitest's
// 5,000 ms. These read the made data and the plan's files from the disk.
const READS_MADE_DATA_MS = 60_000;
// The two that build a page with the bundler and weigh it.
const BUILDS_A_PAGE_MS = 120_000;

describe('the modules of src/data', () => {
  it('index.ts gives every name of every module, and each is the module\'s own value', () => {
    const modules = readdirSync(DATA).filter((n) => n.endsWith('.ts') && n !== 'index.ts');
    expect(modules.length).toBeGreaterThan(1);
    const index = readFileSync(join(DATA, 'index.ts'), 'utf8');
    // One module the door does not name, by the manifest: the packs' own (game-plan/PACKS.md: a build with the
    // packs off holds none of it), read only by src/packs/.
    const apart = (JSON.parse(readFileSync(join(DATA, 'MANIFEST.json'), 'utf8')) as { onlyThePacksRead: { module: string } }).onlyThePacksRead.module;
    expect(modules).toContain(apart);
    for (const m of modules) {
      const line = `export * from './${m.replace(/\.ts$/, '')}';`;
      if (m === apart) expect(index).not.toContain(line);
      else expect(index).toContain(line);
    }
    for (const [name, value] of Object.entries(settingsModule)) expect((whole as Record<string, unknown>)[name]).toBe(value);
    for (const [name, value] of Object.entries(viewsModule)) expect((whole as Record<string, unknown>)[name]).toBe(value);
    expect(whole.settingNumber).toBe(settingsModule.settingNumber);
  }, READS_MADE_DATA_MS);

  it('settingNumber alone carries settings.json and no other data file, from index.ts as from ./settings', async () => {
    const viaIndex = await built(use('settingNumber', 'index'));
    const viaModule = await built(use('settingNumber', 'settings'));
    expect(viaIndex).toBe(viaModule);
    // the control: with a name of another module the page grows by more than that module's data file is short of
    const withText = await built(use('settingNumber, strings', 'index'));
    expect(viaIndex).toBeLessThan(bytes('settings.json'));
    expect(withText).toBeGreaterThan(viaIndex);
    expect(withText).toBeLessThan(bytes('settings.json') + bytes('text.json'));
  }, BUILDS_A_PAGE_MS);

  it('a name of ./views carries no settings.json', async () => {
    const views = await built(use('bossTimesS', 'index'));
    expect(views).toBeLessThan(bytes('views.json'));
  }, BUILDS_A_PAGE_MS);
});
