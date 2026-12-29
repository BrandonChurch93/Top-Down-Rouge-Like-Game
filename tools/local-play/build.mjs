// From a checkout with dependencies installed:
// node tools/local-play/build.mjs "/absolute/path/to/Dusk Knight"
// Or build and zip in one step: python3 tools/local-play/package.py "/absolute/path/to/Dusk Knight.zip"
// Distribute only the new folder. Preserve the launcher's executable bit.
import { execFileSync } from 'node:child_process';
import { deepStrictEqual } from 'node:assert';
import { compactFrames, expandFrames } from '../../src/world/sheets/frame-tuples.mjs';
import { chmodSync, copyFileSync, mkdirSync, readFileSync, realpathSync, statSync, writeFileSync } from 'node:fs';
import { dirname, isAbsolute, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'vite';
import { playerPlans } from './player-plans.mjs';
import { playerFirstRun } from './player-first-run.mjs';
import { playerRecords } from './player-records.mjs';
import { playerScreens } from './player-screens.mjs';
import { playerTables } from './player-tables.mjs';
import { playerLayout } from '../../pipeline/art/layout-packing.mjs';
import { outsideAddresses } from '../lib/outside.mjs';

// Inline in the player page: a failed entry cannot import its own recovery UI.
function usesLocalLauncher() {
  return location.hostname === '127.0.0.1' || location.hostname === 'localhost';
}

function showRetry() {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', showRetry, { once: true });
    return;
  }
  if (document.getElementById('retry-help')) return;
  const title = document.querySelector('#boot svg');
  document.getElementById('boot')?.remove();
  const box = document.createElement('main');
  box.style.cssText = 'position:fixed;inset:0;overflow:auto;box-sizing:border-box;padding:12vh 24px 32px;background:#000;color:#f4ecd8;text-align:center;font:18px/1.5 Georgia,serif';
  if (title) {
    title.setAttribute('aria-hidden', 'true');
    title.style.width = 'min(100%, 34rem)';
    box.append(title);
  }
  const heading = document.createElement('h1');
  heading.textContent = 'Dusk Knight couldn’t start';
  heading.style.fontSize = '1.4em';
  const help = document.createElement('p');
  help.id = 'retry-help';
  help.style.cssText = 'max-width:30em;margin:0 auto 1.5em';
  help.textContent = usesLocalLauncher()
    ? 'Keep the launcher’s Terminal window open and try again. If files are missing, extract the full ZIP again and run Play Dusk Knight.command. Use the same browser profile for your saves.'
    : 'Check your connection, then choose Retry to reload the game.';
  const retry = retryButton(help);
  box.append(heading, help, retry);
  document.body.appendChild(box);
  retry.focus();
}

function retryButton(help) {
  const retry = document.createElement('button');
  retry.type = 'button';
  retry.textContent = 'Retry';
  retry.setAttribute('aria-describedby', help.id);
  retry.style.cssText = 'cursor:pointer;padding:10px 52px;border:2px solid #ffd679;border-radius:6px;background:linear-gradient(#f6ad35,#d18019);color:#1c1109;font:bold 22px Georgia,serif;outline-offset:4px';
  // A failed module import can stay failed for the document's lifetime. Reload at the same save origin.
  retry.addEventListener('click', () => window.location.reload());
  return retry;
}

// A stalled module may never fire load or error. Offer a way out without
// cancelling the transfer: a large file can arrive after a long quiet spell.
function watchPlayerBoot() {
  const boot = document.getElementById('boot');
  const fill = boot.querySelector('i');
  // A fetched entry that cannot parse or evaluate reports to the window,
  // not the script's load-error handler. Ignore unrelated and in-game errors.
  const entry = document.querySelector('script[type="module"][src]')?.src;
  const failed = event => {
    if (boot.isConnected && entry && event.filename === entry) showRetry();
  };
  window.addEventListener('error', failed);
  const track = fill.parentElement;
  let timer, quiet;
  const offer = document.createElement('aside');
  offer.style.cssText = 'position:fixed;inset:62% 0 0;overflow:auto;text-align:center;color:#f4ecd8;font:18px/1.5 Georgia,serif';
  const help = document.createElement('p');
  help.id = 'slow-boot-help';
  help.setAttribute('role', 'status');
  help.textContent = usesLocalLauncher()
    ? 'Still loading. Keep the launcher open and wait, or retry.'
    : 'The game is still downloading. You can wait or choose Retry.';
  offer.append(help, retryButton(help));
  // Update checks and other file completions can keep resetting the quiet
  // timer even though Title cannot open. Keep Retry until the screen stands.
  let waitingForTitle = false;
  const titleWait = () => {
    if (!boot.isConnected) return;
    waitingForTitle = true;
    clearTimeout(timer);
    help.textContent = usesLocalLauncher()
      ? 'Waiting for the title screen. Keep the launcher open and wait, or retry.'
      : 'Waiting for the title screen. Check your connection and wait, or retry.';
    if (!offer.isConnected) document.body.append(offer);
  };
  window.addEventListener('dusk-title-wait', titleWait, { once: true });
  const progress = () => {
    clearTimeout(timer);
    clearTimeout(quiet);
    track.classList.remove('boot-quiet');
    if (waitingForTitle && boot.isConnected) return;
    offer.remove();
    if (!boot.isConnected) {
      window.removeEventListener('dusk-title-wait', titleWait);
      window.removeEventListener('error', failed);
      observer.disconnect();
      return;
    }
    // File completions drive the fill. During a quiet transfer move only
    // a highlight behind it, never the measured width or the retry clock.
    if (!usesLocalLauncher()) quiet = setTimeout(() => track.classList.add('boot-quiet'), 600);
    timer = setTimeout(() => document.body.append(offer), 30_000);
  };
  const observer = new MutationObserver(changes => {
    if (!boot.isConnected || changes.some(change => change.target === fill)) progress();
  });
  observer.observe(document.body, { childList: true });
  observer.observe(fill, { attributes: true, attributeFilter: ['style'] });
  progress();
}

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
// -l can fetch every missing blob in a partial clone just to report sizes.
// With a prior ZIP, package.py verifies the full Git blob ID (including size).
const reuse = images && process.argv[4] === '--reuse-images';
const assets = git('ls-tree', reuse ? '-rz' : '-rlz', 'HEAD', '--', 'public/assets', 'public/manifest.webmanifest');
mkdirSync(dest, { mode: 0o700 });
const site = join(dest, 'Game');
// Only the world loader's manifests. Keep every image, group and digest intact.
const worldPacks = new Set(JSON.parse(readFileSync(join(root, 'src/world/sheets/packs.json'), 'utf8'))
  .packs.map(pack => `assets/${pack}/pack.json`));
for (const row of assets.split('\0').filter(Boolean)) {
  const [info, asset] = row.split('\t');
  const [mode, type, oid, bytes] = info.split(/\s+/);
  if (type !== 'blob' || mode !== '100644' || !/^public\/[\w.~/\-]+\.(?:webmanifest|webp|png|ico|ttf|json|txt)$/.test(asset)) {
    throw Error('Unexpected public file: ' + row);
  }
  const name = asset.slice('public/'.length);
  if (images && /\.(?:webp|png)$/.test(name)) {
    images.set(name, reuse ? { oid } : { oid, bytes: Number(bytes) });
    continue;
  }
  const src = join(root, asset);
  if (realpathSync(src) !== src) throw Error('Unexpected public link: ' + asset);
  const file = join(site, name);
  mkdirSync(dirname(file), { recursive: true });
  if (worldPacks.has(name)) {
    const pack = JSON.parse(readFileSync(src, 'utf8'));
    const packed = JSON.stringify(compactFrames(pack));
    deepStrictEqual(expandFrames(JSON.parse(packed)), pack);
    writeFileSync(file, packed);
  } else copyFileSync(src, file);
}
process.env.VITE_REVIEW_COPY = '0';
await build({
  root,
  envDir: false,
  define: { 'import.meta.env.LOCAL_PLAY': 'true' },
  build: { outDir: site, emptyOutDir: false, copyPublicDir: false, sourcemap: false },
  plugins: [playerPlans(), playerFirstRun(), playerRecords(), playerScreens(), {
    name: 'local-play-production-notes',
    enforce: 'pre',
    transform(code, id) {
      // The eager kit import carries the artist's production notes into
      // game JS. Keep the original register on disk and every layout field.
      if (id.endsWith('/public/assets/ui/kit/register.json')) {
        const register = JSON.parse(code);
        for (const row of Object.values(register.parts)) {
          if (typeof row.bound === 'string') delete row.bound;
        }
        return JSON.stringify(register);
      }
      if (!id.endsWith('/src/data/sound.json')) return;
      // Strip production briefs and provenance only in this player. Cue
      // selection reads even the prose in name and plays_when at runtime.
      const sound = JSON.parse(code);
      for (const cue of Object.values(sound.cues)) {
        delete cue.sounds_like;
        delete cue.check;
        delete cue.from_rows;
        delete cue.old_cue;
      }
      return JSON.stringify(sound);
    },
  }, playerTables(), {
    name: 'local-play-only',
    config(config) {
      // Keep each screen's layouts with their packed data rather than making
      // a separate request per pose. Leave live game initialization to Vite:
      // the other groups expect the replay entry to import the rules first.
      config.build.rollupOptions.output.codeSplitting = { groups: [{ name: playerLayout, priority: 5 }] };
    },
    transformIndexHtml: {
      order: 'pre',
      handler(html) {
        const entry = 'src="/src/app/main.ts"';
        if (!html.includes(entry)) throw Error('The game entry changed.');
        return html.replace(entry, 'src="/tools/local-play/player.mjs"');
      },
    },
  }, {
    name: 'local-play-entry-retry',
    transformIndexHtml: {
      order: 'post',
      handler(html) {
        const entry = '<script type="module"';
        if (html.split(entry).length !== 2) throw Error('Expected one player entry.');
        return html.replace(entry, () => `<script>${usesLocalLauncher}\n${retryButton}\n${showRetry}</script>\n    ${entry} onerror="showRetry()"`)
          .replace('</head>', `<style>
            @media (prefers-reduced-motion: no-preference) {
              #boot .boot-quiet, #boot .boot-quiet i { position: relative; }
              #boot .boot-quiet::before {
                content: ""; position: absolute; border-radius: inherit; opacity: .65;
                inset: calc(var(--h) * var(--k) * var(--wy) / var(--high)) calc(var(--h) * var(--k) * var(--wx) / var(--high));
                background: linear-gradient(90deg, transparent 42%, var(--fill) 50%, transparent 58%) 80% 0 / 240% 100% no-repeat;
                animation: boot-glint 1.8s ease-in-out infinite alternate;
              }
              @keyframes boot-glint { to { background-position: 20% 0; } }
            }
          </style></head>`)
          .replace('</body>', () => `<script>(${watchPlayerBoot})();</script>\n  </body>`);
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
    if (reuse && image && Number.isSafeInteger(sheet.bytes) && sheet.bytes > 0) image.bytes = sheet.bytes;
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
