// THE PLAN'S OWN SCRIPT, ASKED (research/round6/tools/danger_check.py; game-plan/GAME-PLAN-settings.md l.121 to
// l.124): its `measure` and its `recolour` run on pictures handed over as raw bytes, so that
// tests/world/sheets/danger.test.ts can hold pipeline/art/lib/danger.mjs to the script's answer byte for byte.
// The script is imported as it lies; nothing of it is copied here. It needs python3 with numpy and PIL (the
// script's own imports); `scriptStands` says whether they are there. Run by itself it writes the stored record:
//   node pipeline/art/dev/danger-script.mjs        tests/world/sheets/danger.record.json, from `recordPictures()`
// No clock and no random number: the record's pictures come from a counted row of numbers (`rowOf`).
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../../..');
/** The folder of the script, and the stored record. */
export const SCRIPT_DIR = 'research/round6/tools', RECORD = 'tests/world/sheets/danger.record.json';

const DRIVER = `
import sys, json, hashlib
import numpy as np
sys.path.insert(0, sys.argv[1])
import danger_check as d
jobs = json.load(open(sys.argv[2]))
raw = open(sys.argv[3], 'rb').read()
out = open(sys.argv[4], 'wb')
res = []
for j in jobs:
    w, h, at = j['width'], j['height'], j['at']
    a = np.frombuffer(raw[at:at + w * h * 4], np.uint8).reshape(h, w, 4).astype(float)
    boxes = [tuple(b) for b in j['boxes']]
    n, hit, pct, *_ = d.measure(a, boxes)
    r = d.recolour(a, boxes).astype(np.uint8)
    n2, hit2, pct2, *_ = d.measure(r.astype(float), boxes)
    out.write(r.tobytes())
    res.append({'body': n, 'hit': hit, 'share': pct, 'after': {'body': n2, 'hit': hit2, 'share': pct2}})
out.close()
print(json.dumps(res))
`;

/** Whether python3 with the script's own imports stands on this seat. */
export function scriptStands() {
  const r = spawnSync('python3', ['-c', 'import numpy, PIL'], { encoding: 'utf8' });
  return r.status === 0;
}

/**
 * The script's answer for each picture: `{ body, hit, share, after: { body, hit, share }, data }`, `data` the bytes
 * of its recolour. `work` is a folder for the bytes handed over; it is emptied after.
 * @param {{ width: number, height: number, data: Uint8Array, boxes?: number[][] }[]} pictures
 */
export function scriptAnswers(pictures, work, root = ROOT) {
  mkdirSync(work, { recursive: true });
  const jobs = []; let at = 0;
  for (const p of pictures) { jobs.push({ width: p.width, height: p.height, at, boxes: p.boxes ?? [] }); at += p.width * p.height * 4; }
  const raw = new Uint8Array(at);
  pictures.forEach((p, i) => raw.set(p.data, jobs[i].at));
  const files = ['jobs.json', 'in.raw', 'out.raw'].map((f) => join(work, f));
  writeFileSync(files[0], JSON.stringify(jobs)); writeFileSync(files[1], raw);
  const r = spawnSync('python3', ['-c', DRIVER, join(root, SCRIPT_DIR), ...files], { encoding: 'utf8', maxBuffer: 1 << 28 });
  if (r.status !== 0) { rmSync(work, { recursive: true, force: true }); throw new Error(`the plan's script did not answer (exit ${r.status}): ${r.stderr.trim().split('\n').pop()}`); }
  const out = new Uint8Array(readFileSync(files[2]));
  rmSync(work, { recursive: true, force: true });
  return JSON.parse(r.stdout).map((a, i) => ({ ...a, data: out.slice(jobs[i].at, jobs[i].at + jobs[i].width * jobs[i].height * 4) }));
}

/** A counted row of whole numbers under `below`, the same on every seat (a linear congruential row; no game's number). */
export function rowOf(seed) {
  let s = seed >>> 0;
  return (below) => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return Math.floor((s / 4294967296) * below); };
}

/**
 * The record's pictures, made from the two danger colours a rule names: each pixel a danger colour moved by a
 * counted step a channel (near ones fall in the window, far ones out of it), with every alpha from clear to full,
 * and one of them with two boxes. The first is small enough to read by eye.
 * @param {{ colours: number[][] }} rule
 */
export function recordPictures(rule) {
  const make = (width, height, seed, reach, boxes) => {
    const next = rowOf(seed), data = new Uint8Array(width * height * 4);
    for (let i = 0; i < width * height; i++) {
      const c = rule.colours[next(2)];
      for (let k = 0; k < 3; k++) data[i * 4 + k] = Math.min(255, Math.max(0, c[k] + next(2 * reach + 1) - reach));
      data[i * 4 + 3] = next(4) === 0 ? next(256) : 255;
    }
    return { width, height, data, boxes };
  };
  return [make(8, 6, 1, 6, []), make(64, 48, 2, 40, []), make(96, 80, 3, 90, [[4, 6, 30, 22], [60, 50, 96, 80]]), make(48, 48, 4, 2, [])];
}

const sha256 = (b) => createHash('sha256').update(b).digest('hex');
/** What the record keeps of an answer: its counts, and the sum of the recolour's bytes. */
export const kept = (a) => ({ body: a.body, hit: a.hit, after: { body: a.after.body, hit: a.after.hit }, sha256: sha256(a.data) });

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const { dangerRule } = await import('../lib/danger.mjs');
  const answers = scriptAnswers(recordPictures(dangerRule(ROOT)), join(ROOT, 'out/work/danger-record'));
  writeFileSync(join(ROOT, RECORD), `${JSON.stringify({ made: 'node pipeline/art/dev/danger-script.mjs', script: `${SCRIPT_DIR}/danger_check.py`, scriptSha256: sha256(readFileSync(join(ROOT, SCRIPT_DIR, 'danger_check.py'))), pictures: answers.map(kept) }, null, 2)}\n`);
  console.log(`danger-script: ${RECORD} written, ${answers.length} pictures`);
}
