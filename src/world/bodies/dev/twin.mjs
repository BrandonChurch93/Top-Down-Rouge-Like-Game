// THE TWIN OF A BAKED PART, for the outline's measure alone (the bodies' painter; a dev tool, nothing of the game).
//
// A baked part's pack holds ONE frame a key: its dark edge laid over its plain key (assets-src/body-common/bake.py; the
// lead's ruling of Dec 6, 2026, 12:49 AM MT). The plan's measure of the outline wants the two apart: the contour is the
// plain key's, the ink is the edge's (game-plan/BALANCE-feel.md l.217). The sources keep both (keys/<key>.png and
// edge/<key>.png stay as they are), so this makes of every baked part a TWIN: a folder whose part.json names the key and
// the edge as two frames again, exactly as bake.py --undo writes it, with every other entry of the part's folder linked,
// not copied; and packs the twins by the sheets' own packer, so that a twin's frame is cut, scaled and trimmed as the
// frame of the two-layered part was. The stills of the body AS THE GAME LAYS IT never read the twin: only a still of the
// plain key alone or of the edge alone does (dev.ts, outlineStill).
//
// Writes out/work/bodies/twin-src/<part>/ and out/work/bodies/pack-two/; nothing under assets-src/ or public/.
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { at, ROOT } from '../../../../tools/lib.mjs';

export const TWIN_SRC = 'out/work/bodies/twin-src';
export const TWIN_PACK = 'out/work/bodies/pack-two';
const WORD = 'edge', BAKED = 'baked', EDGE = 'edge-';

/** A baked part's part.json with the edge a frame of its own again: bake.py's undo, word for word (the key names its plain file, an `edge-<key>` frame follows the last key, the word is gone). */
export function twinOf(part) {
  const frames = part.frames.map((f) => ({ ...f }));
  const back = [];
  let last = -1;
  frames.forEach((f, n) => {
    if (f.of === undefined) return;
    const [key, edge] = f.of;
    delete f.of;
    f.file = key;
    back.push({ name: EDGE + f.name, file: edge, ...(f.from === undefined ? {} : { from: f.from }) });
    last = n;
  });
  frames.splice(last + 1, 0, ...back);
  const { [WORD]: _word, ...rest } = part;
  return { ...rest, frames };
}

/** The parts under assets-src/ that say the word. */
export function bakedParts() {
  return readdirSync(at('assets-src'), { withFileTypes: true }).filter((d) => d.isDirectory() && existsSync(at(`assets-src/${d.name}/part.json`)))
    .map((d) => d.name).filter((name) => JSON.parse(readFileSync(at(`assets-src/${name}/part.json`), 'utf8'))[WORD] === BAKED).sort();
}

/** Makes the twins of every baked part and packs them. Says the parts and the pack's folder as the page fetches it; null where no part is baked. */
export function makeTwins() {
  const parts = bakedParts();
  rmSync(at(TWIN_SRC), { recursive: true, force: true });
  rmSync(at(TWIN_PACK), { recursive: true, force: true });
  if (parts.length === 0) return null;
  for (const name of parts) {
    mkdirSync(at(`${TWIN_SRC}/${name}`), { recursive: true });
    for (const entry of readdirSync(at(`assets-src/${name}`))) {
      if (entry === 'part.json') continue;
      symlinkSync(at(`assets-src/${name}/${entry}`), at(`${TWIN_SRC}/${name}/${entry}`));
    }
    writeFileSync(at(`${TWIN_SRC}/${name}/part.json`), `${JSON.stringify(twinOf(JSON.parse(readFileSync(at(`assets-src/${name}/part.json`), 'utf8'))), null, 1)}\n`);
  }
  const packed = spawnSync(process.execPath, [at('pipeline/art/pack.mjs'), '--src', TWIN_SRC, '--out', TWIN_PACK, '--format', 'png'], { cwd: ROOT, encoding: 'utf8' });
  if (packed.status !== 0) throw new Error(`the twins did not pack: ${packed.stdout}${packed.stderr}`);
  // the packs the twins were packed into (a folder each), as the page asks them by name
  const packs = readdirSync(at(TWIN_PACK), { withFileTypes: true }).filter((d) => d.isDirectory() && existsSync(at(`${TWIN_PACK}/${d.name}/pack.json`))).map((d) => d.name).sort();
  return { parts, packs, base: `/${TWIN_PACK}/` };
}
