// node tests/app/save/page-check.mjs
// The save's own headless check, in a real browser on the browser's own storage: M11 of
// kit/07-QUALITY-BAR.md l.43 ("a run saved, the page ended and opened again, resumes as the rules say; the
// export code goes out and comes back equal; an older or newer version marker is handled as the plan
// says") and game-plan/STORES.md section 4 ("a test that hides the page in a run, ends it and opens it
// again"). It builds the small page of tests/app/save/page/ into out/work/save-page/ (never committed),
// serves it on this machine alone and drives it. The vitest files of this folder hold the same rules on a
// store of the test; this command shows them on localStorage, across real page loads.
// The save's settings that src/data lacks today are read here from the plan's lines and given to the page.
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
const lacking = { account_schema_version: Number(versions[1]), run_schema_version: Number(versions[2]), wallet_gold_max: Number(bound[1].replace(/,/g, '')) };

const out = at('out', 'work', 'save-page');
rmSync(out, { recursive: true, force: true });
await build({ configFile: false, root: at('tests', 'app', 'save', 'page'), base: './', logLevel: 'warn', build: { outDir: out, emptyOutDir: true, target: 'es2022' } });

const site = await serveDist(out);
const { browser, version } = await launch({});
let bad = 0;
const say = (ok, text) => { if (!ok) bad += 1; console.log(`save page-check: ${ok ? 'PASS' : 'FAIL'}  ${text}`); };
/** A seed of the check: no number of the game. */
const SEED = 20261203;

try {
  console.log(`save page-check: ${version}; the page of tests/app/save/page/ built into out/work/save-page/`);
  const context = await browser.newContext({ viewport: { width: 640, height: 360 } });
  const faults = [];
  const outside = [];
  await context.route('**/*', (route) => (route.request().url().startsWith(site.url) ? route.continue() : (outside.push(route.request().url()), route.abort())));
  const open = async () => {
    const page = await context.newPage();
    page.on('pageerror', (e) => faults.push(String(e.message)));
    await page.goto(site.url);
    await page.waitForFunction(() => window.saveCheck !== undefined);
    return page;
  };

  // 1. A run saved, the page ended in live play, opened again.
  let page = await open();
  const first = await page.evaluate((l) => window.saveCheck.open(l), lacking);
  say(first.local === 'new' && first.run.kind === 'none' && first.status === 'saved', `a first launch: ${JSON.stringify(first)}`);
  const stretch = await page.evaluate(() => window.saveCheck.stretch);
  const begun = await page.evaluate((seed) => window.saveCheck.begin(seed), SEED);
  const ridden = await page.evaluate((n) => window.saveCheck.ride(n), stretch + Math.floor(stretch / 2));
  say(begun.saved && ridden.keptAt > 0 && ridden.keptAt < ridden.steps && ridden.keptTick > 0, `a ride ${begun.runId} of ${ridden.steps} steps, its last checkpoint kept at step ${ridden.keptAt} (tick ${ridden.keptTick})`);
  const keys = await page.evaluate(() => window.saveCheck.keys());
  say(Object.keys(keys).some((k) => k.endsWith('run.a') || k.endsWith('run.b')), `the browser's storage holds ${JSON.stringify(keys)} (letters a key)`);
  await page.close();

  page = await open();
  const again = await page.evaluate((l) => window.saveCheck.open(l), lacking);
  say(again.local === 'loaded' && again.run.kind === 'ready' && again.run.runId === begun.runId && again.hash === ridden.keptHash,
    `the page ended and opened again: the ride ${again.run.runId} is offered, at the checkpoint's own state (hash ${again.hash}, tick ${again.tick})`);
  await page.evaluate((s) => window.saveCheck.from(s), ridden.keptAt);
  const on = await page.evaluate((n) => window.saveCheck.ride(n), stretch);
  const never = await page.evaluate(([seed, to]) => window.saveCheck.never(seed, to), [SEED, ridden.keptAt + stretch]);
  say(on.hash === never && on.tick > again.tick, `ridden on ${stretch} steps it stands where a ride that never stopped stands (hash ${on.hash}, tick ${on.tick})`);

  // 2. The page hidden in a run pauses and saves; the page ended while hidden; opened again.
  await page.evaluate(() => window.saveCheck.watch());
  const before = await page.evaluate(() => window.saveCheck.state());
  const cdp = await context.newCDPSession(page);
  let hiddenBy = 'the window minimised';
  try {
    const { windowId } = await cdp.send('Browser.getWindowForTarget');
    await cdp.send('Browser.setWindowBounds', { windowId, bounds: { windowState: 'minimized' } });
    await page.waitForFunction(() => document.hidden, null, { timeout: 3000 });
  } catch {
    hiddenBy = null;
  }
  if (hiddenBy === null) {
    // This browser does not hide a minimised headless window: put the page away instead (the window's own event).
    hiddenBy = 'the page put away (a move to another address)';
    await page.goto('about:blank');
    await page.goBack();
    await page.waitForFunction(() => window.saveCheck !== undefined);
  } else {
    const hidden = await page.evaluate(() => window.saveCheck.state());
    say(hidden.paused === true && hidden.steps === before.steps + 1, `hidden by ${hiddenBy}: the ride is paused (${JSON.stringify({ paused: hidden.paused, steps: hidden.steps })})`);
    await page.close();
    page = await open();
  }
  const afterHide = await page.evaluate((l) => window.saveCheck.open(l), lacking);
  say(afterHide.run.kind === 'ready' && afterHide.run.why === 'background' && afterHide.paused === true && afterHide.tick >= on.tick,
    `hidden by ${hiddenBy}, ended and opened again: the ride is taken up paused, saved for "${afterHide.run.why}" at tick ${afterHide.tick}`);
  await page.evaluate((s) => { window.saveCheck.from(s); window.saveCheck.resume(); }, before.steps + 1);
  const afterResume = await page.evaluate((n) => window.saveCheck.ride(n), stretch);
  const neverHidden = await page.evaluate(([seed, to, at]) => window.saveCheck.never(seed, to, at), [SEED, before.steps + 2 + stretch, before.steps]);
  say(afterResume.hash === neverHidden, `resumed and ridden on ${stretch} steps it stands where a ride paused and resumed in one page stands (hash ${afterResume.hash})`);

  // 3. The export code goes out and comes back equal, across two profiles of the browser.
  await page.evaluate((g) => window.saveCheck.gold(g), lacking.account_schema_version + SEED % 1000);
  const code = await page.evaluate(() => window.saveCheck.exportCode());
  const other = await browser.newContext();
  const otherPage = await other.newPage();
  await otherPage.goto(site.url);
  await otherPage.waitForFunction(() => window.saveCheck !== undefined);
  await otherPage.evaluate((l) => window.saveCheck.open(l), lacking);
  const preview = await otherPage.evaluate((c) => window.saveCheck.preview(c), code);
  const confirmed = await otherPage.evaluate((c) => window.saveCheck.confirm(c), code);
  const back = await otherPage.evaluate(() => window.saveCheck.exportCode());
  await otherPage.reload();
  await otherPage.waitForFunction(() => window.saveCheck !== undefined);
  const reopened = await otherPage.evaluate((l) => window.saveCheck.open(l), lacking);
  const backAgain = await otherPage.evaluate(() => window.saveCheck.exportCode());
  say(preview.ok && confirmed.ok && confirmed.saved && back === code && backAgain === code && reopened.local === 'loaded' && reopened.run.kind === 'none',
    `the export code (${code.length} letters) went out of one profile and into another, and comes out of it equal, also after a reload; no ride came with it`);
  const cut = await otherPage.evaluate((c) => window.saveCheck.preview(c), code.slice(0, -1));
  say(cut.ok === false, `the same code cut short is refused (${cut.reason})`);

  // 4. An older and a newer version marker.
  const later = await otherPage.evaluate((l) => window.saveCheck.open(l, true), lacking);
  say(later.local === 'migrated', `a later build (both versions one higher, with its migrators) opens this profile as "${later.local}"`);
  await otherPage.evaluate((seed) => window.saveCheck.begin(seed), SEED);
  const laterKeys = await otherPage.evaluate(() => window.saveCheck.keys());
  await otherPage.reload();
  await otherPage.waitForFunction(() => window.saveCheck !== undefined);
  const older = await otherPage.evaluate((l) => window.saveCheck.open(l), lacking);
  const olderKeys = await otherPage.evaluate(() => window.saveCheck.keys());
  say(older.local === 'newer' && older.run.kind === 'none' && JSON.stringify(olderKeys) === JSON.stringify(laterKeys),
    `this build, shown the later build's profile and ride, says "${older.local}", offers no ride and leaves the storage as it was (${JSON.stringify(olderKeys)})`);
  await otherPage.evaluate(() => window.saveCheck.deleteAll());
  await otherPage.reload();
  await otherPage.waitForFunction(() => window.saveCheck !== undefined);
  const wiped = await otherPage.evaluate((l) => window.saveCheck.open(l), lacking);
  say(wiped.local === 'new' && wiped.run.kind === 'none', `after Delete save the next launch is a first launch (${JSON.stringify(wiped).slice(0, 120)})`);

  // 5. Two tabs on one profile (exact-rules l.129, H6, and its row J20, l.226): the claim is the browser's
  // own lock between the tabs of one profile, the line its broadcast channel.
  const shared = await browser.newContext({ viewport: { width: 640, height: 360 } });
  await shared.route('**/*', (route) => (route.request().url().startsWith(site.url) ? route.continue() : (outside.push(route.request().url()), route.abort())));
  const tab = async () => {
    const one = await shared.newPage();
    one.on('pageerror', (e) => faults.push(String(e.message)));
    await one.goto(site.url);
    await one.waitForFunction(() => window.saveCheck !== undefined);
    return one;
  };
  const GOLD = SEED % 1000;
  const tabA = await tab();
  const aOpened = await tabA.evaluate((l) => window.saveCheck.open(l), lacking);
  await tabA.evaluate((g) => window.saveCheck.gold(g), GOLD);
  await tabA.evaluate((seed) => window.saveCheck.begin(seed), SEED);
  const aRidden = await tabA.evaluate((n) => window.saveCheck.ride(n), stretch + Math.floor(stretch / 2));
  const tabB = await tab();
  const bOpened = await tabB.evaluate((l) => window.saveCheck.open(l), lacking);
  const bSees = await tabB.evaluate(() => window.saveCheck.state());
  say(aOpened.status === 'saved' && bOpened.status === 'elsewhere' && bOpened.run.kind === 'ready' && bOpened.hash === aRidden.keptHash && bSees.gold === GOLD,
    `two tabs: the first writes ("${aOpened.status}"), the second reads ("${bOpened.status}") and shows the wallet (${bSees.gold}) and the ride as last saved (hash ${bOpened.hash})`);
  const keysRead = await tabB.evaluate(() => JSON.stringify(Object.entries(localStorage).sort()));
  const bBought = await tabB.evaluate((g) => window.saveCheck.gold(g), GOLD + 1);
  const bAfter = await tabB.evaluate(() => window.saveCheck.state());
  say(bBought === false && bAfter.gold === GOLD && (await tabB.evaluate(() => JSON.stringify(Object.entries(localStorage).sort()))) === keysRead,
    `the tab that reads changes nothing: a change of the wallet is refused, in its memory (${bAfter.gold}) and in the storage, letter for letter`);
  const took = await tabB.evaluate(() => window.saveCheck.takeOver());
  const aLeft = await tabA.evaluate(() => ({ ...window.saveCheck.state(), events: window.saveCheck.events() }));
  say(took.status === 'saved' && took.run.kind === 'ready' && took.run.why === 'background' && took.hash === aLeft.hash && took.hash !== aRidden.keptHash
    && aLeft.status === 'elsewhere' && aLeft.paused === true && JSON.stringify(aLeft.events) === '["asked"]',
    `Take over in the second tab: the first was asked, paused its ride and gave its checkpoint (hash ${aLeft.hash}, saved for "${took.run.why}"); the second holds that state and writes ("${took.status}"); the first reads ("${aLeft.status}")`);
  const bWrote = await tabB.evaluate((g) => window.saveCheck.gold(g), GOLD + 2);
  const keysTaken = await tabB.evaluate(() => JSON.stringify(Object.entries(localStorage).sort()));
  const aClick = await tabA.evaluate(() => window.saveCheck.click());
  const aBought = await tabA.evaluate((g) => window.saveCheck.gold(g), GOLD + 3);
  say(bWrote === true && aClick === false && aBought === false && (await tabA.evaluate(() => JSON.stringify(Object.entries(localStorage).sort()))) === keysTaken,
    `J20: the first tab's click and its change of the wallet write nothing: the storage stands as the second tab left it, letter for letter`);
  // The tab that writes is gone without a word: a Take over falls back to the last successful save.
  const tabC = await tab();
  const cOpened = await tabC.evaluate((l) => window.saveCheck.open(l), lacking);
  await tabB.close();
  const cTook = await tabC.evaluate(() => window.saveCheck.takeOver());
  const cSees = await tabC.evaluate(() => window.saveCheck.state());
  say(cOpened.status === 'elsewhere' && cTook.status === 'saved' && cSees.gold === GOLD + 2 && cTook.run.kind === 'ready' && cTook.hash === took.hash,
    `the tab that wrote was closed: a third tab's Take over has the claim and the last successful save (wallet ${cSees.gold}, the ride at hash ${cTook.hash})`);
  // The first tab takes over again: it is given the store's ride, not the one its page still held.
  const aBack = await tabA.evaluate(() => window.saveCheck.takeOver());
  const cLeft = await tabC.evaluate(() => ({ ...window.saveCheck.state(), events: window.saveCheck.events() }));
  say(aBack.status === 'saved' && aBack.hash === cTook.hash && cLeft.status === 'elsewhere' && JSON.stringify(cLeft.events) === '["asked"]',
    `the first tab takes over again: it writes ("${aBack.status}") and is offered the storage's ride (hash ${aBack.hash}); the third reads ("${cLeft.status}")`);
  await shared.close();

  say(faults.length === 0, `no fault of the page${faults.length ? ': ' + faults.join(' | ').slice(0, 400) : ''}`);
  say(outside.length === 0, `nothing asked of another site${outside.length ? ': ' + outside.join(', ') : ''}`);
} finally {
  await browser.close();
  await site.close();
}
console.log(`save page-check: ${bad === 0 ? 'ALL PASS' : bad + ' FAILED'}`);
process.exit(bad === 0 ? 0 : 1);
