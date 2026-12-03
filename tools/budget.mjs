// npm run budget: the time of a picture in the test scene, in each of the four windows:
// mean, median, the 95th of 100 and the slowest; and the seconds a captured frame takes.
//   --frames 100   --captured 20   --gpu   --window <name>
import { writeFileSync, mkdirSync } from 'node:fs';
import { args, at, mt } from './lib.mjs';
import { ensureBuilt, record } from './browser.mjs';
import { measureScene } from './measure-scene.mjs';

const a = args();
try {
  ensureBuilt();
  const r = await measureScene({
    frames: a.frames ? Number(a.frames) : 100,
    captured: a.captured ? Number(a.captured) : 20,
    gpu: Boolean(a.gpu),
    only: typeof a.window === 'string' ? [a.window] : null,
  });
  console.log(`budget: the test scene, capture mode, browser ${r.browser}, drawn in ${r.drawing}`);
  console.log(`budget: a picture is one call that draws a frame and returns when it is drawn; ${r.frames} frames after ${r.warm} to warm up`);
  const f = (n) => n.toFixed(2).padStart(8);
  console.log('budget: window          size        row       alive/cap  sprites   mean ms  median     95th  slowest   pictures/s   s per captured frame');
  for (const [name, w] of Object.entries(r.windows)) {
    console.log(
      `budget: ${name.padEnd(14)}  ${`${w.width}x${w.height}`.padEnd(10)}  ${w.capRow.padEnd(8)}  ${`${w.highestAlive}/${w.cap}`.padEnd(9)}  ${String(w.counts.sprites).padStart(7)}  ` +
      `${f(w.ms.mean)} ${f(w.ms.median)} ${f(w.ms.p95)} ${f(w.ms.slowest)}   ${(1000 / w.ms.mean).toFixed(1).padStart(10)}   ${w.secondsPerCapturedFrame === null ? 'not run' : w.secondsPerCapturedFrame.toFixed(3)}`,
    );
  }
  for (const [name, w] of Object.entries(r.windows)) {
    if (w.outsideRequests || w.pageFaults.length) console.log(`budget: ${name}: requests to another site ${w.outsideRequests}; page faults ${w.pageFaults.join(' | ') || 'none'}`);
  }
  mkdirSync(at('out/work/budget'), { recursive: true });
  writeFileSync(at('out/work/budget/budget.json'), JSON.stringify(record({ made: mt(), ...r }), null, 2) + '\n');
  console.log('budget: kept in out/work/budget/budget.json');
} catch (e) {
  console.error(`budget: ${e.message ?? e}`);
  process.exit(1);
}
