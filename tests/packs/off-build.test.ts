// The proof of game-plan/STORES.md section 4, the fifth line, by the test game-plan/PACKS.md section 2
// names: a build made with `packs` off holds no door, no Settings row and no purchase code.
import { mkdtempSync, readFileSync, readdirSync, rmSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, relative } from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createDoorways, packsBuild } from '../../src/app/doorways/index';
import { PURCHASE_CALLS, nonePurchaseService } from '../../src/app/doorways/purchases';
import { buildPacks } from '../../src/packs/build/build.mjs';
import type { PackModules } from '../../src/packs/build/build.mjs';
import realList from '../../src/packs/pack-list.json';
import samples from '../../src/packs/sample-list.json';

const ROOT = join(import.meta.dirname, '..', '..');
/** The purchase plugins the plan names (game-plan/PACKS.md section 2 and section 11). */
const PLUGINS = ['@capgo/native-purchases', '@revenuecat/purchases-capacitor'];
const MINUTE_MS = 60_000; // a unit of time, for the build

function walk(dir: string, skip: (name: string) => boolean = () => false): string[] {
  const out: string[] = [];
  for (const name of readdirSync(dir)) {
    if (skip(name)) continue;
    const p = join(dir, name);
    if (statSync(p).isDirectory()) out.push(...walk(p, skip)); else out.push(p);
  }
  return out;
}
const count = (text: string, word: string): number => text.split(word).length - 1;

describe('a build made with `packs` off (game-plan/PACKS.md section 2)', () => {
  let out = '';
  let modules: PackModules;
  beforeAll(async () => {
    // It makes the build with `packs` off, by the showcase's own build settings (vite.config.ts, config/showcase.json).
    out = mkdtempSync(join(tmpdir(), 'dusk-knight-packs-off-'));
    modules = (await buildPacks({ packs: 'off', out, quiet: true })).modules;
  }, 2 * MINUTE_MS);
  afterAll(() => { if (out !== '') rmSync(out, { recursive: true, force: true }); });

  it('M12.5: packs_off_build_holds_no_purchase_code: no door, no Settings row and no purchase code', async () => {
    const faults: string[] = [];

    // 1. The build's own list of the modules that went in names no module `packs`, no adapter but `none`, no list and no plugin.
    expect(modules.packs).toBe('off');
    expect(modules.read.length).toBeGreaterThan(0);
    for (const id of modules.read) {
      if (/(^|\/)src\/packs\//.test(id) || PLUGINS.some((p) => id.includes(p)) || /purchases-capacitor|native-purchases/.test(id)) faults.push(`the module list names ${id}`);
    }

    // 2. No file of the output, and not the list of installed packages, holds a plugin's name, a product id or a sample pack's name.
    const ids = [...realList.packs, ...samples.packs].flatMap((p: { appleId: string; googleId: string }) => [p.appleId, p.googleId]);
    const wordsSought = [...new Set([...PLUGINS, ...ids, ...samples.packs.map((p) => p.name)])];
    const searched = [...walk(out).filter((f) => !f.endsWith('modules.json')), join(ROOT, 'package-lock.json'), join(ROOT, 'package.json')];
    for (const file of searched) {
      const text = readFileSync(file, 'utf8');
      for (const word of wordsSought) {
        const n = count(text, word);
        if (n > 0) faults.push(`"${word}" ${n} times in ${file.startsWith(ROOT) ? relative(ROOT, file) : `the build's ${relative(out, file).replace(/-[\w-]{8}\./, '-*.')}`}`);
      }
    }

    // 3. The setting is read nowhere but in the build's own settings.
    const settings = ['src/core/config.mjs', 'src/env.d.ts', 'vite.config.ts'];
    const code = [...walk(join(ROOT, 'src'), (name) => name === 'layouts' || name === 'data' || name === 'packs'), join(ROOT, 'vite.config.ts')].filter((f) => /\.(ts|mjs|js)$/.test(f));
    for (const file of code) {
      const rel = relative(ROOT, file).split('\\').join('/');
      if (settings.includes(rel)) continue;
      const lines = readFileSync(file, 'utf8').split('\n');
      lines.forEach((line, i) => { if (/\b(build|config|cfg|view)\??\.packs\b|DK_PACKS|\['packs'\]/.test(line)) faults.push(`the setting is read in ${rel}:${i + 1}`); });
    }

    // 4. The build as it runs: Main's three `dock` doors, no Settings row, and the doorway answers that no store is there.
    const mainDir = join(ROOT, 'src', 'ui', 'layouts', 'main_menu');
    const doors = (els: { kind?: string; text_key?: string; children?: unknown[] }[]): string[] =>
      els.flatMap((el) => [...(el.kind === 'dock' && el.text_key !== undefined ? [el.text_key] : []), ...doors((el.children ?? []) as never[])]);
    for (const name of readdirSync(mainDir).filter((n) => /^(saved|early_locked)_/.test(n))) {
      const found = doors((JSON.parse(readFileSync(join(mainDir, name), 'utf8')) as { elements: never[] }).elements);
      if (found.join() !== ['menu.main.store', 'menu.main.stable', 'menu.main.codex'].join()) faults.push(`Main's doors in ${name}: ${found.join(', ')}`);
    }
    for (const file of walk(join(ROOT, 'src', 'ui', 'layouts')).filter((f) => f.endsWith('.json'))) {
      const text = readFileSync(file, 'utf8');
      for (const key of ['menu.main.packs', 'menu.settings.restore']) if (text.includes(`"${key}"`)) faults.push(`${relative(ROOT, file)} holds ${key}`);
    }
    expect(packsBuild).toBeNull();
    const doorways = createDoorways();
    expect(doorways.packPages).toBeNull();
    for (const service of [doorways.purchases, nonePurchaseService()]) {
      expect(Object.keys(service).sort()).toEqual([...PURCHASE_CALLS].sort());
      expect(await service.store()).toEqual({ there: false });
      expect(await service.prices([])).toEqual({ ok: false, why: 'no_store' });
      expect(await service.owned()).toEqual({ ok: false, why: 'no_store' });
      expect(await service.restore()).toEqual({ ok: false, why: 'no_store' });
      expect(await service.buy('any')).toEqual({ ok: false, why: 'no_store' });
      let told = 0;
      service.listen(() => { told++; })();
      expect(told).toBe(0);
    }
    // The game contacts no address: the output names none that could be loaded (an XML namespace is a name, never fetched).
    for (const file of walk(out).filter((f) => /\.(html|js|css|json|svg)$/.test(f))) {
      for (const m of readFileSync(file, 'utf8').matchAll(/https?:\/\/[a-z0-9.-]+\.[a-z]{2,}[^\s"'`)<>\\]*/gi)) {
        if (!/^http:\/\/www\.w3\.org\/(1999|2000)\//.test(m[0])) faults.push(`the address ${m[0]} in the build's ${relative(out, file)}`);
      }
    }

    expect(faults).toEqual([]);
  }, MINUTE_MS);
});
