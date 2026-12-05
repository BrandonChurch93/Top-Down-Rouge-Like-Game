// THE PACKS WITH THE FLASH FRAMES PUT BACK, a proof's alone (the lead's ruling of Dec 4, 2026, 11:12 PM MT: the
// flash frames the draw can make leave part.json; "Owed with the hand-in: stills of a hit ... with the frames in
// and out"). No pack of the game holds a flash the draw can make any more, so a still that sets the stored frame
// beside the made shape needs a pack that does. This makes one, under out/work/, from this tree's own pictures:
//   - a source tree of links to assets-src/<part>, but for the parts whose part.json on the main this tree
//     stands on (git merge-base HEAD origin/main) named flash frames this tree's does not: there the folder is
//     a folder of links to the part's own entries beside a part.json that is THIS TREE'S with those frames of
//     the main's put back, in the main's order after the tree's own (name, file and `from` as the main said);
//   - only frames the rule can make (their name by src/world/bodies/flash.ts: `flash-` and not a layer's);
//   - the pack's own script on that tree (pipeline/art/pack.mjs --src --out --format png).
// The pictures are this tree's: derive.py and make.py write flash/ still. Gives the parts and the count of
// frames put back; throws where a frame's file is not there.
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, symlinkSync, writeFileSync } from 'node:fs';
import { at, ROOT } from '../../../../tools/lib.mjs';

/** src/world/bodies/flash.ts, FLASH: the prefix of a flash frame and the layers the sheets keep. */
const PREFIX = 'flash-', STORED = ['head-', 'nohead-'];
const makeable = (name) => name.startsWith(PREFIX) && !STORED.some((s) => name.slice(PREFIX.length).startsWith(s));

const git = (...a) => {
  const r = spawnSync('git', a, { cwd: ROOT, encoding: 'utf8', env: { ...process.env, GIT_NO_LAZY_FETCH: '1' }, maxBuffer: 1 << 28 });
  if (r.status !== 0) throw new Error(`git ${a.join(' ')}: ${r.stderr.trim()}`);
  return r.stdout;
};

/**
 * Make the packs with the frames in, under `out` (the packs) from `src` (the tree of links), both under
 * out/work/. Gives `{ main, parts: { <part>: <frames put back> }, frames }`.
 */
export function packWithFlashIn(src = 'out/work/bodies/flashin-src', out = 'out/work/bodies/pack-in') {
  const main = git('merge-base', 'HEAD', 'origin/main').trim();
  rmSync(at(src), { recursive: true, force: true });
  mkdirSync(at(src), { recursive: true });
  const parts = {};
  for (const part of readdirSync(at('assets-src')).sort()) {
    const dir = at(`assets-src/${part}`);
    if (!statSync(dir).isDirectory()) continue;
    const file = `assets-src/${part}/part.json`;
    let back = [];
    if (existsSync(at(file))) {
      const own = JSON.parse(readFileSync(at(file), 'utf8'));
      const names = new Set((own.frames ?? []).map((f) => f.name));
      let before = null;
      try { before = JSON.parse(git('show', `${main}:${file}`)); } catch { before = null; }   // a part the main does not hold
      back = (before?.frames ?? []).filter((f) => makeable(f.name) && !names.has(f.name));
      if (back.length) {
        for (const f of back) if (!existsSync(at(`assets-src/${part}/${f.file}`))) throw new Error(`${part}: the main's frame ${f.name} names ${f.file}, which this tree does not hold`);
        mkdirSync(at(`${src}/${part}`));
        for (const n of readdirSync(dir)) if (n !== 'part.json') symlinkSync(`${dir}/${n}`, at(`${src}/${part}/${n}`));
        writeFileSync(at(`${src}/${part}/part.json`), JSON.stringify({ ...own, frames: [...own.frames, ...back] }, null, 2) + '\n');
        parts[part] = back.length;
      }
    }
    if (!back.length) symlinkSync(dir, at(`${src}/${part}`));
  }
  const packed = spawnSync(process.execPath, [at('pipeline/art/pack.mjs'), '--src', src, '--out', out, '--format', 'png'], { cwd: ROOT, encoding: 'utf8' });
  if (packed.status !== 0) throw new Error(`the pack with the flash frames in: ${packed.stderr || packed.stdout}`);
  return { main, parts, frames: Object.values(parts).reduce((n, v) => n + v, 0) };
}
