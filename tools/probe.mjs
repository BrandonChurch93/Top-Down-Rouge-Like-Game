// npm run probe (kit/05-ARCHITECTURE.md, the helper commands: "The measurement page for real phones, built and
// checked to run by itself to its results screen"; kit/08-BUILD-ORDER.md l.155; kit/09-QA-GAUNTLET.md, P10;
// game-plan/STORES.md, section 5).
//
//   node tools/probe.mjs                     builds dist/ when it is stale, opens ?mode=probe in every window of
//                                            the config in the headless browser, lets it run by itself, and reads
//                                            what the page says of itself
//   --window <name>    one window alone      --seconds <n>   how long the page is left to itself (default 5)
//   --no-build         dist/ as it lies      --gpu           draw on the graphics card, not in software
//
// Output: a line a window, `probe: PASS`, `probe: FAIL` or `probe: NOT BUILT` last, and the record
// out/work/probe/probe.json. Exit code 0 only on PASS: the page ran by itself to its results screen in every
// window asked, with no fault and no request that left this machine.
//
// What this proves is that the page runs by itself to its results screen. What a real phone shows is
// Brandon's to send back and is no part of this command (kit/08-BUILD-ORDER.md l.155: UNKNOWN until he does).
//
// PICK (kit/05-ARCHITECTURE.md l.118, "`probe` (frame rate on a real graphics card, ending in copyable text for
// Brandon...)"; no file names how a tool sees that the results screen was reached): the page says it through
// `window.showcase.probe()`, whose field `resultsScreen` is an object with `reached: true` and the copyable
// `text` once the screen stands; a word in its place (today: "not built in Phase 0"; kit/PROGRESS.md, "its
// results screen is built in Phase 5") reads NOT BUILT.
// PICK (the same line; no file says how long the measurement runs): the page is left to itself for --seconds
// of the wall clock, 5 by default, a working value of this tool and no number of the game; a page whose
// measurement is longer says so by `resultsScreen.reached: false` and the command is run with more.
import { mkdirSync, writeFileSync } from 'node:fs';
import { args, at, config, mt } from './lib.mjs';
import { ensureBuilt, launch, openPage, record, serveDist } from './browser.mjs';
import { windowsOf } from '../src/core/config.mjs';

export const OUT = 'out/work/probe/probe.json';
export const DEFAULT_SECONDS = 5;

/**
 * One window's reading. PASS: the results screen stands, pictures were shown, no fault, no outside request.
 * @param {{ window: string, said: any, faults: string[], outside: string[], error?: string }} w
 */
export function readWindow(w) {
  if (w.error) return { state: 'FAIL', text: `${w.window}: the page did not run (${w.error})` };
  const r = w.said?.resultsScreen;
  const ran = `${w.said?.pictures ?? 'no'} pictures in ${typeof w.said?.seconds === 'number' ? w.said.seconds.toFixed(2) : '?'} s of the page's clock`;
  const faults = [];
  if (w.said?.mode !== 'probe') faults.push(`the page says its mode is ${w.said?.mode ?? 'nothing'}`);
  if (!(w.said?.pictures > 0)) faults.push('the page showed no picture by itself');
  if (w.said?.contextLost) faults.push('the graphics context was lost');
  if (w.faults.length) faults.push(`${w.faults.length} faults on the page (the first: ${w.faults[0].split('\n')[0].slice(0, 100)})`);
  if (w.outside.length) faults.push(`${w.outside.length} requests left this machine (the first: ${w.outside[0]})`);
  if (faults.length) return { state: 'FAIL', text: `${w.window}: ${ran}; ${faults.join('; ')}` };
  if (r === null || typeof r !== 'object') return { state: 'NOT BUILT', text: `${w.window}: the page runs by itself (${ran}) and has no results screen yet (it says: ${JSON.stringify(r ?? null)})` };
  if (r.reached !== true) return { state: 'FAIL', text: `${w.window}: ${ran}; the results screen was not reached in the time given (run with more --seconds)` };
  if (typeof r.text !== 'string' || r.text === '') return { state: 'FAIL', text: `${w.window}: ${ran}; the results screen stands and gives no text to copy` };
  return { state: 'PASS', text: `${w.window}: ${ran}; the results screen stands, ${r.text.split('\n').length} lines to copy` };
}

/** The last line: FAIL over NOT BUILT over PASS. */
export function verdict(states) {
  return states.includes('FAIL') ? 'FAIL' : states.includes('NOT BUILT') ? 'NOT BUILT' : states.length ? 'PASS' : 'FAIL';
}

async function main() {
  const a = args();
  const cfg = config();
  const windows = windowsOf(cfg);
  const names = typeof a.window === 'string' ? [a.window] : Object.keys(windows);
  for (const n of names) if (!windows[n]) { console.error(`probe: there is no window "${n}". The windows are: ${Object.keys(windows).join(', ')}.`); return 1; }
  const seconds = a.seconds === undefined ? DEFAULT_SECONDS : Number(a.seconds);
  if (!(seconds > 0)) { console.error('probe: --seconds is a number over 0.'); return 1; }
  if (!a['no-build']) ensureBuilt();
  const site = await serveDist();
  const { browser, version, drawing } = await launch({ gpu: Boolean(a.gpu) });
  const read = [];
  try {
    for (const name of names) {
      const { width, height } = windows[name];
      let w;
      try {
        const p = await openPage(browser, site.url, { width, height, mode: 'probe', window: name });
        await p.page.waitForTimeout(seconds * 1000);
        const said = await p.page.evaluate(() => window.showcase.probe());
        w = { window: name, said, faults: p.faults, outside: p.outside };
        await p.close();
      } catch (e) {
        w = { window: name, said: null, faults: [], outside: [], error: String(e.message ?? e).split('\n')[0] };
      }
      const r = readWindow(w);
      read.push({ ...w, ...r });
      console.log(`probe: ${r.state.padEnd(9)} ${r.text}`);
    }
  } finally {
    await browser.close();
    await site.close();
  }
  const state = verdict(read.map((r) => r.state));
  mkdirSync(at('out/work/probe'), { recursive: true });
  writeFileSync(at(OUT), JSON.stringify(record({ made: mt(), state, secondsGiven: seconds, browser: version, drawing, windows: read }), null, 2) + '\n');
  console.log(`probe: ${state}. ${read.filter((r) => r.state === 'PASS').length} of ${read.length} windows ran by themselves to the results screen; record ${OUT}`);
  return state === 'PASS' ? 0 : 1;
}

if (process.argv[1] && at(process.argv[1]) === at('tools/probe.mjs')) main().then((c) => process.exit(c), (e) => { console.error(`probe: ${e.message ?? e}`); process.exit(1); });
