// From a checkout with dependencies installed:
// node tools/local-play/build.mjs "/absolute/path/to/Dusk Knight"
// Or build and zip in one step: python3 tools/local-play/package.py "/absolute/path/to/Dusk Knight.zip"
// Distribute only the new folder. Preserve the launcher's executable bit.
import { execFileSync } from 'node:child_process';
import { chmodSync, copyFileSync, mkdirSync, readFileSync, realpathSync, statSync, writeFileSync } from 'node:fs';
import { dirname, isAbsolute, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'vite';
import { layoutScript } from '../../pipeline/art/boot-list.mjs';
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
// ZIPs can stream committed sheets, including those outside a sparse checkout.
// Only text, the font and the live bundle need to be staged for the URL check.
const images = process.argv[3] === '--stream-images' ? new Map() : null;
const assets = git('ls-tree', '-rlz', 'HEAD', '--', 'public/assets', 'public/manifest.webmanifest');
mkdirSync(dest, { mode: 0o700 });
const site = join(dest, 'Game');
for (const row of assets.split('\0').filter(Boolean)) {
  const [info, asset] = row.split('\t');
  const [mode, type, oid, bytes] = info.split(/\s+/);
  if (type !== 'blob' || mode !== '100644' || !/^public\/[\w.~/\-]+\.(?:webmanifest|webp|png|ico|ttf|json|txt)$/.test(asset)) {
    throw Error('Unexpected public file: ' + row);
  }
  const name = asset.slice('public/'.length);
  if (images && /\.(?:webp|png)$/.test(name)) {
    images.set(name, { oid, bytes: Number(bytes) });
    continue;
  }
  const src = join(root, asset);
  if (realpathSync(src) !== src) throw Error('Unexpected public link: ' + asset);
  const file = join(site, name);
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
      // Keep each screen's layouts with their packed data rather than making
      // a separate request per pose. Leave live game initialization to Vite:
      // the other groups expect the replay entry to import the rules first.
      config.build.rollupOptions.output.codeSplitting = { groups: [{ name: layoutScript, priority: 5 }] };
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
    const image = images?.get('assets/la' + land + '/' + sheet.file);
    const size = images ? image?.bytes : statSync(join(dir, sheet.file)).size;
    if (size !== sheet.bytes) throw Error('Incomplete sheet ' + sheet.file);
    if (image) {
      if (!/^[a-f0-9]{64}$/.test(sheet.sha256)) throw Error('Missing sheet digest: ' + sheet.file);
      image.sha256 = sheet.sha256;
    }
  }
}
const launcher = join(dest, 'Play Dusk Knight.command');
copyFileSync(join(root, 'tools/local-play/play.command'), launcher);
chmodSync(launcher, 0o755);
copyFileSync(join(root, 'tools/local-play/Play.md'), join(dest, 'Play.md'));
if (images) writeFileSync(join(dest, '.images.json'), JSON.stringify([...images]), { flag: 'wx' });
else console.log('Ready: ' + launcher);
