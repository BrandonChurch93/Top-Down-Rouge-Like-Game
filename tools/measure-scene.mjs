// The measurement of the test scene that `budget` and `gate` share: in each window of the config,
// the time of a picture over a run of frames, the highest count of enemies alive beside the cap,
// and the seconds a captured frame takes (drawn, read back as a PNG, written to disk).
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { at, config } from './lib.mjs';
import { launch, openPage, pngBytes, serveDist } from './browser.mjs';
import { windowsOf } from '../src/core/config.mjs';

export function summary(times) {
  const sorted = [...times].sort((x, y) => x - y);
  const n = sorted.length;
  const mean = sorted.reduce((s, v) => s + v, 0) / n;
  const median = n % 2 ? sorted[(n - 1) / 2] : (sorted[n / 2 - 1] + sorted[n / 2]) / 2;
  // The 95th of 100: the 95th value in order (nearest rank).
  const p95 = sorted[Math.max(0, Math.ceil(0.95 * n) - 1)];
  return { n, mean, median, p95, slowest: sorted[n - 1], fastest: sorted[0] };
}

export async function measureScene({ frames = 100, warm = 10, captured = 20, gpu = false, only = null } = {}) {
  const cfg = config();
  const windows = windowsOf(cfg);
  const names = cfg.formats.game.filter((n) => !only || only.includes(n));
  const site = await serveDist();
  const { browser, version, drawing } = await launch({ gpu });
  const out = { browser: version, drawing, frames, warm, captured, windows: {} };
  const work = 'out/work/budget/frames';
  try {
    for (const name of names) {
      const { width, height } = windows[name];
      const p = await openPage(browser, site.url, { width, height, mode: 'capture', window: name });
      // Timed in the page, round the call that draws a frame and returns when it is drawn.
      const run = await p.page.evaluate(async ({ frames, warm }) => {
        const times = [];
        let highest = 0;
        let cap = 0;
        let row = '';
        for (let f = 0; f < warm; f++) await window.showcase.renderFrame(f);
        for (let f = warm; f < warm + frames; f++) {
          const t0 = performance.now();
          const r = await window.showcase.renderFrame(f);
          times.push(performance.now() - t0);
          highest = Math.max(highest, r.enemiesAlive);
          cap = r.cap;
          row = r.capRow;
        }
        return { times, highest, cap, row, info: window.showcase.info() };
      }, { frames, warm });
      // A captured frame: drawn, read back as a PNG, brought to Node, written to disk.
      mkdirSync(at(work), { recursive: true });
      const t0 = process.hrtime.bigint();
      let bytes = 0;
      for (let i = 0; i < captured; i++) {
        const png = pngBytes(await p.page.evaluate((f) => window.showcase.framePng(f), warm + frames + i));
        bytes += png.length;
        writeFileSync(at(work, `${name}-${i}.png`), png);
      }
      const secondsPerCaptured = captured ? Number(process.hrtime.bigint() - t0) / 1e9 / captured : null;
      rmSync(at(work), { recursive: true, force: true });
      out.windows[name] = {
        width, height, capRow: run.row, cap: run.cap, capOrdinary: run.info.capOrdinary, highestAlive: run.highest,
        counts: run.info.counts, renderer: run.info.renderer, pxPerL: run.info.view.pxPerL,
        ms: summary(run.times), secondsPerCapturedFrame: secondsPerCaptured, meanPngBytes: captured ? Math.round(bytes / captured) : null,
        outsideRequests: p.outside.length, pageFaults: p.faults,
      };
      await p.close();
    }
  } finally {
    await browser.close();
    await site.close();
  }
  return out;
}
