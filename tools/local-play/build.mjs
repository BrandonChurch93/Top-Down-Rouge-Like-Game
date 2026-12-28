// From a checkout with dependencies installed:
// node tools/local-play/build.mjs "/absolute/path/to/Dusk Knight"
// Or build and zip in one step: python3 tools/local-play/package.py "/absolute/path/to/Dusk Knight.zip"
// Distribute only the new folder. Preserve the launcher's executable bit.
import { execFileSync } from 'node:child_process';
import { chmodSync, copyFileSync, mkdirSync, readFileSync, realpathSync, statSync } from 'node:fs';
import { dirname, isAbsolute, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'vite';
import { outsideAddresses } from '../lib/outside.mjs';

const root = fileURLToPath(new URL('../../', import.meta.url));
const dest = process.argv[2];
if (!dest || !isAbsolute(dest) || resolve(dest).startsWith(root) || realpathSync(dirname(dest)) !== dirname(resolve(dest))) {
  throw Error('Supply a new, absolute output folder outside the checkout.');
}
// Never let a stray file in public/ hitch a ride. Only the committed player assets
// and the Vite output belong in this folder, not the source or replay fixtures.
const git = (...args) => execFileSync('git', args, { cwd: root, encoding: 'utf8' });
if (git('status', '--porcelain', '--untracked-files=no', '--', 'public')) throw Error('Build from clean public assets.');
const assets = git('ls-files', '-z', '--', 'public/assets', 'public/manifest.webmanifest').split('\0').filter(Boolean);
mkdirSync(dest, { mode: 0o700 });
const site = join(dest, 'Game');
for (const asset of assets) {
  const src = join(root, asset);
  if (realpathSync(src) !== src || !/\.(?:webmanifest|webp|png|ico|ttf|json|txt)$/.test(src)) {
    throw Error('Unexpected public file: ' + asset);
  }
  const file = join(site, asset.slice('public/'.length));
  mkdirSync(dirname(file), { recursive: true });
  copyFileSync(src, file);
}
process.env.VITE_REVIEW_COPY = '0';
await build({
  root,
  envDir: false,
  build: { outDir: site, emptyOutDir: false, copyPublicDir: false, sourcemap: false },
  plugins: [{
    name: 'local-play-only',
    config(config) {
      // The default groups rely on the replay entry importing the rules.
      // Let Vite order the live-only graph so world reads initialized data.
      delete config.build.rollupOptions.output.codeSplitting;
    },
    transformIndexHtml: {
      order: 'pre',
      handler(html) {
        const entry = 'src="/src/app/main.ts"';
        if (!html.includes(entry)) throw Error('The game entry changed.');
        return html.replace(entry, 'src="/tools/local-play/player.mjs"');
      },
    },
  }],
});
if (outsideAddresses(site).faults.length) throw Error('The game contains an outside address.');
for (let land = 1; land <= 8; land++) {
  const dir = join(site, 'assets', 'la' + land);
  const pack = JSON.parse(readFileSync(join(dir, 'pack.json'), 'utf8'));
  if (!pack.sheets.length) throw Error('Empty land ' + land);
  for (const sheet of pack.sheets) {
    if (statSync(join(dir, sheet.file)).size !== sheet.bytes) throw Error('Incomplete sheet ' + sheet.file);
  }
}
const launcher = join(dest, 'Play Dusk Knight.command');
copyFileSync(join(root, 'tools/local-play/play.command'), launcher);
chmodSync(launcher, 0o755);
copyFileSync(join(root, 'tools/local-play/Play.md'), join(dest, 'Play.md'));
console.log('Ready: ' + launcher);
