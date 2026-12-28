// node tests/app/save/frozen-tab-check.mjs
// An old tab the system has truly frozen (OWED O511; kit/addenda/012-sizes-and-lengths.md, rules 5 and 6:
// "an old tab that holds the claim and never replies"). page-check.mjs, line 6, holds the old tab's thread
// busy, because the protocol's own freeze (Page.setWebLifecycleState) does not stop a headless page. Here
// the old tab's own renderer process is stopped by the system (SIGSTOP) and woken later (SIGCONT): while it
// is stopped it runs nothing at all, no task and no timer, and the browser still holds its claim for it.
// The renderer is found as the process whose CPU time grows while that tab alone is busy. Linux only (it
// reads /proc); elsewhere it says so and checks nothing. It builds the page of tests/app/save/page/ into
// out/work/save-page-frozen/ (never committed) and serves it on this machine alone.
import { execSync } from 'node:child_process';
import { readFileSync, rmSync } from 'node:fs';
import { build } from 'vite';
import { launch, serveDist } from '../../../tools/browser.mjs';
import { at } from '../../../tools/lib.mjs';

function oneLine(rel, test) {
  const hits = readFileSync(at(rel), 'utf8').split('\n').map((l) => test.exec(l)).filter((m) => m !== null);
  if (hits.length !== 1) throw new Error(`Expected one line of ${rel} to match ${String(test)}, found ${hits.length}.`);
  return hits[0];
}
const versions = oneLine('game-plan/GAME-PLAN-settings.md', /`account_schema_version` = `(\d+)` and `run_schema_version` = `(\d+)`/);
const bound = oneLine('game-plan/GAME-PLAN-exact-rules.md', /^H10\. The wallet's bound is seven digits, `([\d,]+)`/);
const reply = oneLine('archive/pre-mvp/kit/addenda/012-sizes-and-lengths.md', /^- `take_over_reply_s` = ([\d.]+) s$/);
const REPLY_S = Number(reply[1]);
const lacking = { account_schema_version: Number(versions[1]), run_schema_version: Number(versions[2]), wallet_gold_max: Number(bound[1].replace(/,/g, '')), take_over_reply_s: REPLY_S };
const out = at('out', 'work', 'save-page-frozen');
rmSync(out, { recursive: true, force: true });
await build({ configFile: false, root: at('tests', 'app', 'save', 'page'), base: './', logLevel: 'warn', build: { outDir: out, emptyOutDir: true, target: 'es2022' } });
const site = await serveDist(out);
if (process.platform !== 'linux') {
  console.log('frozen-tab-check: NOT RUN  this check stops a process by /proc and SIGSTOP: Linux only');
  process.exit(0);
}
const { browser, version } = await launch({});
let stopped = null;
/** A seed of the check: no number of the game. */
const SEED = 20261203;
const MS_PER_S = 1000;
/** The old tab is kept busy this long to find its process, in ms: a length of the check. */
const FIND_MS = 1500;
let bad = 0;
const say = (ok, text) => { if (!ok) bad += 1; console.log(`frozen-tab-check: ${ok ? 'PASS' : 'FAIL'}  ${text}`); };
const renderers = () => new Set(execSync("ps -eo pid,args | grep -- '--type=renderer' | grep -v grep | awk '{print $1}'").toString().split('\n').filter(Boolean).map(Number));
try {
  console.log(`frozen-tab-check: ${version}`);
  const context = await browser.newContext({ viewport: { width: 640, height: 360 } });
  const tab = async () => {
    const before = renderers();
    const one = await context.newPage();
    await one.goto(site.url);
    await one.waitForFunction(() => window.saveCheck !== undefined);
    const pids = [...renderers()].filter((p) => !before.has(p));
    return { page: one, pids };
  };
  const a = await tab();
  const stretch = await a.page.evaluate(() => window.saveCheck.stretch);
  const aOpened = await a.page.evaluate((l) => window.saveCheck.open(l), lacking);
  const GOLD = SEED % 1000;
  await a.page.evaluate((g) => window.saveCheck.gold(g), GOLD);
  await a.page.evaluate((seed) => window.saveCheck.begin(seed), SEED);
  const aOn = await a.page.evaluate((n) => window.saveCheck.ride(n), stretch + Math.floor(stretch / 2));
  const c = await tab();
  const cOpened = await c.page.evaluate((l) => window.saveCheck.open(l), lacking);
  const heardBefore = (await a.page.evaluate(() => window.saveCheck.events())).length;
  const tokenOf = () => c.page.evaluate(() => Object.entries(localStorage).filter(([k]) => k.endsWith('claim')).map(([, v]) => v).join());
  const tokenBefore = await tokenOf();
  // The old tab's own renderer: the process whose CPU time grows while that tab alone is busy.
  const cpu = (pid) => { try { const f = readFileSync(`/proc/${pid}/stat`, 'utf8').split(') ')[1].split(' '); return Number(f[11]) + Number(f[12]); } catch { return 0; } };
  const all = [...renderers()];
  const was = new Map(all.map((pid) => [pid, cpu(pid)]));
  await a.page.evaluate((ms) => { const end = performance.now() + ms; while (performance.now() < end); return true; }, FIND_MS);
  const grew = all.map((pid) => [pid, cpu(pid) - was.get(pid)]).sort((x, y) => y[1] - x[1]);
  const pid = grew[0][0];
  say(aOpened.status === 'saved' && cOpened.status === 'elsewhere' && grew[0][1] > 0 && grew.slice(1).every(([, g]) => g < grew[0][1]),
    `two tabs: the old writes ("${aOpened.status}"), the new reads ("${cOpened.status}"); the old tab's renderer is process ${pid} (CPU ticks grown while it alone was busy: ${JSON.stringify(grew)})`);
  process.kill(pid, 'SIGSTOP');
  stopped = pid;
  const stat = execSync(`ps -o stat= -p ${pid}`).toString().trim();
  // The stopped tab answers nothing: an evaluate on it does not come back inside the reply time.
  const answered = await Promise.race([a.page.evaluate(() => true).then(() => true), new Promise((done) => setTimeout(() => done(false), REPLY_S * MS_PER_S))]);
  say(stat.startsWith('T') && answered === false, `the old tab's process is stopped by the system (state "${stat}"): a call to its page did not come back inside ${REPLY_S} s`);
  const asked = performance.now();
  const cSeized = await c.page.evaluate(() => window.saveCheck.takeOver());
  const waitedS = (performance.now() - asked) / MS_PER_S;
  const tokenAfter = await tokenOf();
  say(cSeized.status === 'saved' && cSeized.run.kind === 'ready' && cSeized.hash === aOn.keptHash && aOn.hash !== aOn.keptHash && waitedS >= REPLY_S && tokenAfter !== tokenBefore,
    `the new tab's Take over waited ${waitedS.toFixed(2)} s (take_over_reply_s ${REPLY_S} s), took the claim, wrote a new token (${tokenBefore} to ${tokenAfter}) and stands on the last successful save (hash ${cSeized.hash}; the old tab's live ride was ${aOn.hash})`);
  const cPaid = await c.page.evaluate((g) => window.saveCheck.gold(g), GOLD + 1);
  const keysSeized = await c.page.evaluate(() => JSON.stringify(Object.entries(localStorage).sort()));
  // Stopped for twice the reply time more, then woken.
  await new Promise((done) => setTimeout(done, 2 * REPLY_S * MS_PER_S));
  process.kill(pid, 'SIGCONT');
  stopped = null;
  await a.page.waitForFunction(() => window.saveCheck.events().includes('lost'));
  const aWoke = await a.page.evaluate(() => ({ ...window.saveCheck.state(), events: window.saveCheck.events() }));
  const aClick = await a.page.evaluate(() => window.saveCheck.click());
  const aBought = await a.page.evaluate((g) => window.saveCheck.gold(g), GOLD + 2);
  const same = (await a.page.evaluate(() => JSON.stringify(Object.entries(localStorage).sort()))) === keysSeized;
  const since = aWoke.events.slice(heardBefore);
  say(cPaid === true && JSON.stringify(since) === '["lost"]' && aWoke.status === 'elsewhere' && aWoke.paused === true && aWoke.gold === GOLD + 1 && aClick === false && aBought === false && same,
    `woken after ${2 * REPLY_S} s more, the old tab was told ${JSON.stringify(since)}, its ride is paused, it reads ("${aWoke.status}") and shows the storage's wallet (${aWoke.gold}); its click (${aClick}) and its change of the wallet (${aBought}) are refused, and the storage stands letter for letter as the new tab left it (${same})`);
} finally {
  if (stopped !== null) { try { process.kill(stopped, 'SIGCONT'); } catch { /* gone */ } }
  await browser.close();
  await site.close();
}
console.log(`frozen-tab-check: ${bad === 0 ? 'ALL PASS' : `${bad} FAILED`}`);
process.exit(bad === 0 ? 0 : 1);
