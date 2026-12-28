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
// The old tab's time to reply (kit/addenda/012-sizes-and-lengths.md, The settings and rule 5).
const reply = oneLine('archive/pre-mvp/kit/addenda/012-sizes-and-lengths.md', /^- `take_over_reply_s` = ([\d.]+) s$/);
const REPLY_S = Number(reply[1]);
const lacking = { account_schema_version: Number(versions[1]), run_schema_version: Number(versions[2]), wallet_gold_max: Number(bound[1].replace(/,/g, '')), take_over_reply_s: REPLY_S };
const MS_PER_S = 1000;
/** A key of a ride's record in the browser's storage: the one name of a build before addendum 015, or a writer's own. */
/** The mark between a record's check, its count and its body, and between a name and its place (src/app/save/record.ts). */
const MARK = oneLine('src/app/save/record.ts', /^const MARK = '(.)';$/)[1];
const RIDE_KEY = /\.run(\.[^.]+)?\.[ab]$/;

const out = at('out', 'work', 'save-page');
rmSync(out, { recursive: true, force: true });
await build({ configFile: false, root: at('tests', 'app', 'save', 'page'), base: './', logLevel: 'warn', build: { outDir: out, emptyOutDir: true, target: 'es2022' } });

const site = await serveDist(out);
// The browser that drives the check (OWED O511: Take over in a second browser). With no word it is the
// machine's Chromium, found by tools/browser.mjs. SAVE_CHECK_BROWSER=firefox or =webkit names another
// engine of playwright-core, from playwright's own cache on this machine (put there by a hand:
// `npx playwright-core install firefox`; this check downloads nothing). No number of the game.
const ENGINE = process.env.SAVE_CHECK_BROWSER ?? 'chromium';
const ENGINES = ['chromium', 'firefox', 'webkit'];
if (!ENGINES.includes(ENGINE)) throw new Error(`SAVE_CHECK_BROWSER names no engine of ${ENGINES.join(', ')}: ${ENGINE}`);
const otherEngine = async (name) => {
  const engine = (await import('playwright-core'))[name];
  const started = await engine.launch({ headless: true });
  return { browser: started, version: `${name} ${started.version()}` };
};
const { browser, version } = ENGINE === 'chromium' ? await launch({}) : await otherEngine(ENGINE);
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
  // The ride lies under the name of its writer's token (kit/addenda/015-the-save-at-the-hiding.md, rule 3); a build before it wrote the one name.
  say(Object.keys(keys).some((k) => RIDE_KEY.test(k)), `the browser's storage holds ${JSON.stringify(keys)} (letters a key)`);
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
  let hiddenBy = 'the window minimised';
  try {
    // The protocol that minimises a window is Chromium's own: another engine has none and puts the page away.
    const cdp = await context.newCDPSession(page);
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
  // What the storage holds under every name, letter for letter. A launch is a taking
  // (kit/addenda/015-the-save-at-the-hiding.md, rule 4; kit/addenda/021-the-account-at-a-taking.md, rules 1
  // and 2): the token is this page's own, and the ride and the account are brought under it, each "whole
  // and as one record". So the token is left out here, a key is read without its writer's name and without
  // its place, and of each name the body of its newest record is compared (the taker counts its own
  // writes): the bodies may not differ by a letter.
  const records = (tab) => tab.evaluate((mark) => {
    const newest = new Map();
    for (const [key, text] of Object.entries(localStorage)) {
      if (key.endsWith('claim')) continue;
      const name = key.replace(/\.(run|account)\.[^.]+\.([^.]+)$/, '.$1.*.$2').replace(/\.[^.]+$/, '');
      const first = text.indexOf(mark);
      const second = text.indexOf(mark, first + 1);
      const count = Number(text.slice(first + 1, second));
      if (!newest.has(name) || count > newest.get(name).count) newest.set(name, { count, body: text.slice(second + 1) });
    }
    return [...newest].map(([name, at]) => [name, at.body]).sort();
  }, MARK);
  const laterRecords = await records(otherPage);
  const laterKeys = await otherPage.evaluate(() => window.saveCheck.keys());
  await otherPage.reload();
  await otherPage.waitForFunction(() => window.saveCheck !== undefined);
  const older = await otherPage.evaluate((l) => window.saveCheck.open(l), lacking);
  const olderKeys = await otherPage.evaluate(() => window.saveCheck.keys());
  say(older.local === 'newer' && older.run.kind === 'none' && Object.keys(laterKeys).some((key) => RIDE_KEY.test(key)) && Object.keys(olderKeys).some((key) => RIDE_KEY.test(key))
    && laterRecords.length > 1 && JSON.stringify(await records(otherPage)) === JSON.stringify(laterRecords),
    `this build, shown the later build's profile and ride, says "${older.local}", offers no ride and leaves what the storage holds under every name as it was, letter for letter in the body of its newest record; the ride's and the account's lie under this page's own token, each as one record (${JSON.stringify(laterKeys)} to ${JSON.stringify(olderKeys)})`);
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

  // 6. An old tab that holds the claim and never replies (kit/addenda/012-sizes-and-lengths.md, rules 5 and
  // 6, beside J20). The first tab rides on, and then its page runs no task for three times
  // take_over_reply_s: the check holds its thread busy, which is what a frozen tab is to the others ("Once a
  // page is frozen, it cannot run any tasks"). The third tab's Take over waits take_over_reply_s by its own
  // timer, then takes the claim from it; and since kit/addenda/021-the-account-at-a-taking.md, rule 3, it
  // then waits for the old tab's count of its last account write, by its own count of take_over_reply_s
  // again, for the old page is still there. So a Take over from a tab that never replies lasts twice
  // take_over_reply_s, and the silence here is one more.
  // MEASURED Dec 3, 2026, Chromium 159.0.8154.6, headless: the protocol's own freeze
  // (Page.setWebLifecycleState) gives the page its `freeze` event and the page still answers the line, under
  // playwright and started by hand alike; so the busy thread stands in for the freeze here.
  await tabA.evaluate(() => window.saveCheck.resume());
  const aOn = await tabA.evaluate((n) => window.saveCheck.ride(n), stretch + Math.floor(stretch / 2));
  const aGold = (await tabA.evaluate(() => window.saveCheck.state())).gold;
  const heardBefore = (await tabA.evaluate(() => window.saveCheck.events())).length;
  /** The counts of take_over_reply_s a taking from a tab that never replies runs out: the claim's and the account's (addendum 021, rule 3). */
  const WAITS = [REPLY_S, REPLY_S];
  const WAITED_S = WAITS.reduce((sum, s) => sum + s, 0);
  const BUSY_MS = (WAITED_S + REPLY_S) * MS_PER_S;
  const busy = tabA.evaluate((ms) => { const end = performance.now() + ms; while (performance.now() < end); return true; }, BUSY_MS);
  const tokenBefore = await tabC.evaluate(() => Object.entries(localStorage).filter(([k]) => k.endsWith('claim')).map(([, v]) => v).join());
  const asked = performance.now();
  const cSeized = await tabC.evaluate(() => window.saveCheck.takeOver());
  const waitedS = (performance.now() - asked) / MS_PER_S;
  const tokenAfter = await tabC.evaluate(() => Object.entries(localStorage).filter(([k]) => k.endsWith('claim')).map(([, v]) => v).join());
  say(cSeized.status === 'saved' && cSeized.run.kind === 'ready' && cSeized.hash === aOn.keptHash && aOn.hash !== aOn.keptHash && waitedS >= WAITED_S && waitedS < BUSY_MS / MS_PER_S && tokenAfter !== tokenBefore,
    `a first tab that runs no task never replies: the third tab's Take over waited ${waitedS.toFixed(2)} s (take_over_reply_s ${REPLY_S} s, ${WAITS.length} counts of it: for the claim, then for the old tab's count of its last account write), took the claim from it, wrote a new token (${tokenBefore} to ${tokenAfter}) and stands on the last successful save (hash ${cSeized.hash}; the silent tab had ridden on to ${aOn.hash})`);
  const cPaid = await tabC.evaluate((g) => window.saveCheck.gold(g), aGold + 1);
  const keysSeized = await tabC.evaluate(() => JSON.stringify(Object.entries(localStorage).sort()));
  // The first tab runs again. The asking that waited on the line reaches it first, and in that task it still
  // reads its own token in the storage (MEASURED here Dec 3, 2026: its checkpoint given in that task was
  // written over the third tab's profile). The save gives none before the browser has answered the page once;
  // by then the browser has told it that its claim was taken.
  const stillBusy = await Promise.race([busy.then(() => false), new Promise((done) => setTimeout(() => done(true), 0))]);
  await busy;
  await tabA.waitForFunction(() => window.saveCheck.events().includes('lost'));
  const aWoke = await tabA.evaluate(() => ({ ...window.saveCheck.state(), events: window.saveCheck.events() }));
  const aWokeClick = await tabA.evaluate(() => window.saveCheck.click());
  const aWokeBought = await tabA.evaluate((g) => window.saveCheck.gold(g), aGold + 2);
  // What it heard since it fell silent: once, that the profile is gone (and before that the asking, should
  // the browser's answer ever come before its word of the taking).
  const sinceTaken = aWoke.events.slice(heardBefore);
  const toldOnce = sinceTaken.filter((e) => e === 'lost').length === 1 && sinceTaken[sinceTaken.length - 1] === 'lost';
  say(cPaid === true && stillBusy === true && aWoke.status === 'elsewhere' && aWoke.paused === true && toldOnce && aWoke.gold === aGold + 1
    && aWokeClick === false && aWokeBought === false && (await tabA.evaluate(() => JSON.stringify(Object.entries(localStorage).sort()))) === keysSeized,
    `the first tab runs again (it was still silent when the third had written): told ${JSON.stringify(sinceTaken)}, its ride is paused, it reads ("${aWoke.status}") and shows the storage's wallet (${aWoke.gold}); the asking that waited for it, its click and its change of the wallet wrote nothing, letter for letter`);
  // Awake again it may take over in its turn: the third tab is asked and lets go.
  const aAgain = await tabA.evaluate(() => window.saveCheck.takeOver());
  const cAsked = await tabC.evaluate(() => ({ ...window.saveCheck.state(), events: window.saveCheck.events() }));
  say(aAgain.status === 'saved' && cAsked.status === 'elsewhere' && cAsked.events[cAsked.events.length - 1] === 'asked' && !cAsked.events.includes('lost'),
    `the first tab takes over in its turn: the third was asked and let go ("${cAsked.status}"), nothing was taken from it; the first writes ("${aAgain.status}")`);

  // 7. SAVES 10: the guard at the write (src/app/save/claim.ts, `holds`). The first tab writes again; its
  // page runs no task for three times take_over_reply_s, and the very task that was silent then makes the tab's own
  // writes, a click on its ride and a change of its wallet, before the page has been told anything: neither
  // the asking on the line nor the word of the taking has reached it. Each write asks the browser who holds
  // the claim, and is refused by that answer.
  await tabA.evaluate(() => window.saveCheck.resume());
  await tabA.evaluate((n) => window.saveCheck.ride(n), Math.floor(stretch / 2));
  const firstTask = (act) => tabA.evaluate(async ([ms, gold, what]) => {
    const tokenOf = () => Object.entries(localStorage).filter(([k]) => k.endsWith('claim')).map(([, v]) => v).join();
    const before = tokenOf();
    const end = performance.now() + ms;
    while (performance.now() < end);
    // Still the silent task: what the page reads of the token here, and its own writes.
    const read = tokenOf();
    const acts = what === 'leave' ? [window.saveCheck.leave()] : [window.saveCheck.click(), window.saveCheck.gold(gold)];
    return { before, read, saved: await Promise.all(acts) };
  }, [BUSY_MS, aGold + 9, act]);
  const tokenNow = () => tabC.evaluate(() => Object.entries(localStorage).filter(([k]) => k.endsWith('claim')).map(([, v]) => v).join());
  const keysNow = (tab) => tab.evaluate(() => JSON.stringify(Object.entries(localStorage).sort()));
  const silent = firstTask('write');
  const cGuard = await tabC.evaluate(() => window.saveCheck.takeOver());
  const cGuardPaid = await tabC.evaluate((g) => window.saveCheck.gold(g), aGold + 5);
  const keysGuard = await keysNow(tabC);
  const tokenGuard = await tokenNow();
  const wrote = await silent;
  await tabA.waitForFunction(() => window.saveCheck.state().status === 'elsewhere');
  const aRefused = await tabA.evaluate(() => ({ ...window.saveCheck.state(), events: window.saveCheck.events() }));
  say(cGuard.status === 'saved' && cGuardPaid === true && wrote.saved.every((saved) => saved === false) && wrote.read === wrote.before && wrote.read !== tokenGuard
    && aRefused.status === 'elsewhere' && aRefused.paused === true && aRefused.events[aRefused.events.length - 1] === 'lost' && (await keysNow(tabA)) === keysGuard,
    `the guard at the write: the first tab's first task after its silence was its own click and its change of the wallet, and in that task it still read its own token (${wrote.read}; the storage held ${tokenGuard}): the browser's answer refused both, the storage stands as the third tab left it, letter for letter, and the first tab reads ("${aRefused.status}")`);
  // 8. kit/addenda/015-the-save-at-the-hiding.md, rule 9: "the stores' agent's control in a real browser,
  // red without the cure". The same silence, with the tab's own going out of sight as its first task. That
  // write may not wait for the browser (rule 1: "begun in that task and asks the browser nothing first"; a
  // page that ends runs no later task), so the token alone is read, and the page that was silent still
  // reads its own there. The third tab has taken the claim meanwhile and saved its ride by a click. The old
  // tab's write lands; it lands on the old tab's own name (rule 2), and the ride the storage's token names
  // stands as the third tab left it, to a page that opens now.
  // RED WITHOUT THE CURE, MEASURED on SAVES 10's src/app/save (5594a18d) under this file: the old tab's write
  // lands on the one name and the page that opens is offered the old tab's ride.
  const aOnceMore = await tabA.evaluate(() => window.saveCheck.takeOver());
  await tabA.evaluate(() => window.saveCheck.resume());
  const aLast = await tabA.evaluate((n) => window.saveCheck.ride(n), Math.floor(stretch / 2));
  const going = firstTask('leave');
  const cHole = await tabC.evaluate(() => window.saveCheck.takeOver());
  const cClicked = await tabC.evaluate(() => window.saveCheck.click());
  const entriesOf = (tab) => tab.evaluate(() => Object.entries(localStorage).sort());
  const heldByC = await entriesOf(tabC);
  const tokenHole = await tokenNow();
  const stillSilent = await Promise.race([going.then(() => false), new Promise((done) => setTimeout(() => done(true), 0))]);
  const went = await going;
  await tabA.waitForFunction(() => window.saveCheck.state().status === 'elsewhere');
  const after = await entriesOf(tabC);
  // What the old tab's write changed in the storage, key by key.
  const was = new Map(heldByC);
  const changed = after.filter(([key, value]) => was.get(key) !== value).map(([key]) => key);
  const gone = heldByC.map(([key]) => key).filter((key) => !after.some(([k]) => k === key));
  const tabD = await tab();
  const dOpened = await tabD.evaluate((l) => window.saveCheck.open(l), lacking);
  say(aOnceMore.status === 'saved' && cHole.status === 'saved' && cClicked === true && stillSilent === true && went.read === went.before && went.read !== tokenHole,
    `the first tab's first task after its silence was its own going out of sight: the third tab had taken the claim and saved its ride (the storage held the token ${tokenHole}), and in that task the first still read its own (${went.read}); its save answered ${JSON.stringify(went.saved)}`);
  say(changed.length > 0 && changed.every((key) => RIDE_KEY.test(key) && key.includes(went.read)) && gone.length === 0,
    `its write landed, and on its own name alone: changed ${JSON.stringify(changed)}, removed ${JSON.stringify(gone)}; the account's record, the token and the third tab's ride stand letter for letter`);
  say(dOpened.status === 'elsewhere' && dOpened.run.kind === 'ready' && dOpened.hash === cHole.hash && dOpened.run.why === 'pick' && dOpened.hash !== aLast.hash,
    `a page that opens now is shown the ride the token's holder saved (hash ${dOpened.hash}, saved for "${dOpened.run.kind === 'ready' ? dOpened.run.why : ''}"), not the one the old tab wrote at its hiding (the third tab holds hash ${cHole.hash}; the old tab rode on to ${aLast.hash})`);
  // The next taking finds the names of the holders before it and removes them (rule 5).
  const dTook = await tabD.evaluate(() => window.saveCheck.takeOver());
  const tokenD = await tokenNow();
  const rideKeys = (await entriesOf(tabD)).map(([key]) => key).filter((key) => RIDE_KEY.test(key));
  say(dTook.status === 'saved' && dTook.run.kind === 'ready' && dTook.hash === cHole.hash && rideKeys.length > 0 && rideKeys.every((key) => key.includes(tokenD)),
    `the page that takes the claim next brings that ride under its own name and removes the names of the holders before it: the storage's rides are ${JSON.stringify(rideKeys)} under the token ${tokenD}; the taker is "${dTook.status}", its ride is ${dTook.run.kind}${dTook.run.kind === 'ready' ? `, saved for "${dTook.run.why}"` : ''}, hash ${dTook.hash} (the third tab held ${cHole.hash})`);

  // 9. O669, THE MEASURE the guard's open half is owed with (kit/addenda/015-the-save-at-the-hiding.md, rule
  // 10; the manager's BUILD-31S 5 (a) and BUILD-41B 8 (d); the lead's word of Dec 4, 2026, 1:26 AM MT): how
  // often an account write of the old tab that the browser answered before the taking lands after it, and
  // what a launch is then offered.
  // WHAT IS COUNTED, the same in both halves: after a taking, a third page is opened; the taking is LATE
  // when that launch is offered a wallet other than the one the taker holds.
  // BEFORE THE MEND (MEASURED here Dec 4, 2026, on the account's one name, rule 10 of 015): two ways.
  //   9a, a live old tab: its last write was answered BEFORE the taker held the claim (it held the claim
  //   when it wrote), and the taker's own process still read the store without it in the task its taking
  //   answered in: the browser's copy of the store in the taker's process was behind (`storeBehind`).
  //   9b, a silent old tab: its write is answered AFTER the taking, the browser's answer to the guard
  //   having named it the holder before.
  // In both the store kept the old tab's wallet, a launch was offered it, and the taker's next account
  // change was refused: the taker read only ("elsewhere").
  // THE MEND (kit/addenda/021-the-account-at-a-taking.md): the account is kept under its writer's own token
  // name (rule 1), so a write of the old tab lands on the old tab's name and is seen by no page that reads
  // the holder's; and the old tab says the count of its last account write, which the taker waits for
  // before it copies the account (rule 3), so the write of 9a is brought. Both halves are run again here
  // with the same count, and no taking may be LATE.
  // THE LIMIT, said before the count: this is one engine, headless, on one machine (Chromium where none is
  // named; SAVE_CHECK_BROWSER names another, see the top). A tab that runs tasks (9a) and a tab whose thread
  // is held busy (9b) are bounded here; a tab the browser itself freezes is not made here (see 6).
  const takingsArg = process.argv.find((a) => a.startsWith('--takings='));
  /** The takings of 9a (the lead's N); `--takings=<n>` runs fewer. No number of the game. */
  // In another engine than Chromium fewer are made where none is asked. MEASURED Dec 4, 2026, Firefox 159.0
  // (playwright's build 1572), headless, a machine of 8 GB: the browser's own main process grows through 9a
  // (1,930 MB at 120 takings, the pages' own processes standing at 106 to 162 MB each; it falls back after
  // 9a), and at 500 takings the system ended it once at 6,923 MB, in 9b. Why it grows is UNKNOWN (the pages
  // opened and closed, by the count; not the save's page, by its processes). `--takings=500` asks the whole.
  const OTHER_ENGINE_TAKINGS = 120;
  const TAKINGS = takingsArg !== undefined ? Number(takingsArg.slice('--takings='.length)) : ENGINE === 'chromium' ? 500 : OTHER_ENGINE_TAKINGS;
  /** 9a: the taker asks this many ms after the old tab's loop began, one after another: 0 to OFFSETS - 1. */
  const OFFSETS = 21;
  /** 9a: the old tab's loop gives up after this long if nobody took its claim. */
  const LOOP_MS = 2000;
  /** A wallet no other line of this check writes; each taking has its own thousand of it. */
  let mark = 10000;
  const MARK_STEP = 1000;
  const launchNow = async () => {
    const one = await tab();
    const opened = await one.evaluate((l) => window.saveCheck.open(l), lacking);
    const gold = (await one.evaluate(() => window.saveCheck.state())).gold;
    await one.close();
    return { status: opened.status, gold, hash: opened.hash };
  };
  const holding = async (one, other) => {
    if ((await one.evaluate(() => window.saveCheck.state())).status !== 'saved') await one.evaluate(() => window.saveCheck.takeOver());
    await other.waitForFunction(() => window.saveCheck.state().status === 'elsewhere');
  };
  // The browser's answer to "who holds the claim", as the old tab waits for it: the width of the window.
  const trip = await tabD.evaluate(async () => {
    const all = [];
    for (let i = 0; i < 50; i++) { const from = performance.now(); await navigator.locks.query(); all.push(performance.now() - from); }
    all.sort((a, b) => a - b);
    return { least: all[0], middle: all[Math.floor(all.length / 2)], most: all[all.length - 1] };
  });

  // 9a. THE OLD TAB RUNS ITS TASKS: it changes its wallet in a loop, each change under the guard, while the
  // other tab takes over at spread offsets. The old tab hears the asking and lets go by itself.
  let [oldTab, taker] = [tabD, tabC];
  const live = { takings: 0, late: [], writes: 0, refused: 0, noWrite: 0, notSaved: 0, otherRide: 0, storeBehind: 0, behindNotLate: 0 };
  const liveFrom = performance.now();
  for (let i = 0; i < TAKINGS; i++) {
    await holding(oldTab, taker);
    const from = mark;
    mark += MARK_STEP;
    const offset = i % OFFSETS;
    const loop = oldTab.evaluate(async ([first, ms]) => {
      const log = [];
      let last = null;
      const end = performance.now() + ms;
      for (let v = first; performance.now() < end && window.saveCheck.state().status === 'saved'; v++) {
        const ok = await window.saveCheck.gold(v);
        log.push(ok);
        // When the change was answered, on the machine's one clock (the two tabs' clocks have one origin).
        if (ok) last = { value: v, at: performance.timeOrigin + performance.now() };
      }
      return { answeredTrue: log.filter((ok) => ok).length, answeredFalse: log.filter((ok) => !ok).length, last };
    }, [from, LOOP_MS]);
    await new Promise((done) => setTimeout(done, offset));
    const took = await taker.evaluate(async () => {
      const asked = performance.timeOrigin + performance.now();
      const shown = await window.saveCheck.takeOver();
      // The store as this tab's own process reads it in the task the taking answered in, letter for letter.
      const store = JSON.stringify(Object.entries(localStorage).sort());
      return { status: shown.status, hash: shown.hash, asked, held: performance.timeOrigin + performance.now(), gold: window.saveCheck.state().gold, store };
    });
    const holds = took.gold;
    const wrote = await loop;
    // The same store read by the same tab once the old tab's loop is over: nothing was written between by the taker.
    const storeLater = await taker.evaluate(() => JSON.stringify(Object.entries(localStorage).sort()));
    const launch = await launchNow();
    live.takings += 1;
    live.writes += wrote.answeredTrue;
    live.refused += wrote.answeredFalse;
    if (wrote.answeredTrue === 0) live.noWrite += 1;
    if (took.status !== 'saved') live.notSaved += 1;
    if (launch.hash !== took.hash) live.otherRide += 1;
    // The taker's own process read another store in the task its taking answered in than after the loop.
    if (took.store !== storeLater) { live.storeBehind += 1; if (launch.gold === holds) live.behindNotLate += 1; }
    if (launch.gold !== holds) {
      // What the taker's next change of the wallet finds, and what a launch is offered after it.
      const next = await taker.evaluate((g) => window.saveCheck.gold(g), from + MARK_STEP - 1);
      const then = (await taker.evaluate(() => window.saveCheck.state())).status;
      live.late.push({
        taking: i, offsetMs: offset, takerHolds: holds, launchOffered: launch.gold, oldTabsLastChange: wrote.last?.value ?? null,
        // How long before the taker asked, and before it held the claim, the old tab's last change was answered (ms; below 0: after).
        answeredBeforeTakerAskedMs: wrote.last === null ? null : Number((took.asked - wrote.last.at).toFixed(1)),
        answeredBeforeTakerHeldMs: wrote.last === null ? null : Number((took.held - wrote.last.at).toFixed(1)),
        // Whether the taker's own process read the same store in the task its taking answered in as it read
        // after the old tab's loop (false: its copy of the store was still behind another tab's write then).
        takersStoreAtTheTakingWasTheLaterOne: took.store === storeLater,
        takersNextChange: next, takerThen: then, launchAfterIt: (await launchNow()).gold,
      });
    }
    [oldTab, taker] = [taker, oldTab];
  }
  const liveS = (performance.now() - liveFrom) / MS_PER_S;
  console.log(`save page-check: MEASURE (not judged)  O669, 9a, the old tab runs its tasks: ${live.late.length} LATE of ${live.takings} takings (a launch offered a wallet other than the taker's); in ${live.storeBehind} takings the taker's own process read the store behind in the task its taking answered in (${live.behindNotLate} of them not late); ${version}, headless; the taker asked 0 to ${OFFSETS - 1} ms after the old tab's loop began, each offset ${Math.floor(live.takings / OFFSETS)} times or once more; the old tabs' wallet changes: ${live.writes} answered true, ${live.refused} answered false; ${live.noWrite} takings in which the old tab had written nothing; the browser's answer to locks.query took ${trip.least.toFixed(2)} to ${trip.most.toFixed(2)} ms (middle ${trip.middle.toFixed(2)} ms) of 50; ${liveS.toFixed(0)} s${live.late.length ? '; the late ones: ' + JSON.stringify(live.late).slice(0, 1500) : ''}`);
  say(live.late.length === 0, `9a, addendum 021: no taking of ${live.takings} is LATE: every launch is offered the wallet the taker holds${live.late.length ? ' (LATE: ' + live.late.length + ')' : ''}`);
  say(live.takings === TAKINGS && live.notSaved === 0 && live.otherRide === 0 && live.writes > 0,
    `9a's own ground: ${live.takings} takings made, every taker writes ("saved") and every launch is offered the taker's ride; the old tabs wrote (${live.writes} wallet changes answered true)`);

  // 9b. THE OLD TAB FALLS SILENT WITH A WALLET CHANGE UNDER WAY, and the other tab takes the claim from it.
  // The offset is counted in turns of the old tab's own microtask queue after its change began (the window
  // is shorter than a timer's step): at few turns its question to the browser is not yet sent when it falls
  // silent, at more it is sent and the answer waits for the tab. Two silences are run:
  //   THROUGH: longer than the whole taking (both counts of take_over_reply_s): the taker's count of rule 3
  //   runs out, and it copies the account as its own store shows it.
  //   WITHIN: longer than the claim's count and shorter than both: the old tab runs again while the taker
  //   waits for its count.
  /** 9b: the turns tried, 0 to TURNS - 1, each REPEATS times in each silence. No number of the game. */
  const TURNS = 13;
  const REPEATS = 2;
  const HALF = 0.5;
  const SILENCES = { through: (WAITED_S + HALF * REPLY_S) * MS_PER_S, within: (WAITED_S - HALF * REPLY_S) * MS_PER_S };
  const silentRuns = [];
  // A taking of the silence THROUGH in which the taker's Take over outlasted the old tab's silence measures
  // no silence through: its ground is gone. In Chromium such a taking stands in the list and its line is red,
  // as before. In another engine it is said, with how long the Take over took, and made again, AGAIN_MOST
  // times at the most; a taking that still outlasts it stands in the list and the line is red.
  // MEASURED Dec 4, 2026, Firefox 159.0 (playwright's build 1572), headless: in 2 of 5 runs one taking of 26,
  // among the first after 9a, outlasted the silence; in the one caught with its row the old tab's change was
  // refused all the same (answered false), the taker held its own wallet and the launch was offered it.
  // Why the taker was slow there is UNKNOWN (the browser's main process is at its largest after 9a).
  const AGAIN_MOST = 3;
  const outlasted = [];
  for (const [silence, SILENT_MS] of Object.entries(SILENCES)) {
    for (let i = 0, again = 0; i < TURNS * REPEATS; i++) {
      await holding(oldTab, taker);
      const turns = i % TURNS;
      const own = mark;
      mark += MARK_STEP;
      const silent = oldTab.evaluate(async ([value, hops, ms]) => {
        const change = window.saveCheck.gold(value);
        for (let k = 0; k < hops; k++) await null;
        const end = performance.now() + ms;
        while (performance.now() < end);
        return change;
      }, [own, turns, SILENT_MS]);
      // The old tab's task is under way before the taker asks.
      await new Promise((done) => setTimeout(done, OFFSETS));
      const askedAt = performance.now();
      const took = await taker.evaluate(() => window.saveCheck.takeOver());
      const tookS = (performance.now() - askedAt) / MS_PER_S;
      const holds = (await taker.evaluate(() => window.saveCheck.state())).gold;
      const stillSilent = await Promise.race([silent.then(() => false), new Promise((done) => setTimeout(() => done(true), 0))]);
      const answered = await silent;
      await oldTab.waitForFunction(() => window.saveCheck.state().status === 'elsewhere');
      if (ENGINE !== 'chromium' && silence === 'through' && stillSilent !== true && again < AGAIN_MOST) {
        // Its ground is gone: said, and made again with the same turns (the tabs change their parts as after any taking).
        outlasted.push({ turns, tookS: Number(tookS.toFixed(2)), silentS: SILENT_MS / MS_PER_S, answered, tookStatus: took.status, holds, own });
        [oldTab, taker] = [taker, oldTab];
        again += 1;
        i -= 1;
        continue;
      }
      again = 0;
      const launch = await launchNow();
      const next = await taker.evaluate((g) => window.saveCheck.gold(g), own + 1);
      const after = await taker.evaluate(() => window.saveCheck.state());
      const launchAfter = await launchNow();
      silentRuns.push({ silence, turns, own, answered, tookStatus: took.status, tookS: Number(tookS.toFixed(2)), holds, stillSilent, launch, sameRide: launch.hash === took.hash, next, after: after.status, late: launch.gold !== holds, lateAfter: launchAfter.gold !== own + 1 });
      [oldTab, taker] = [taker, oldTab];
    }
  }
  const of = (silence) => silentRuns.filter((r) => r.silence === silence);
  const writtenAt = (runs, turns) => runs.filter((r) => r.turns === turns && r.answered === true).length;
  const table = (runs) => [...Array(TURNS).keys()].map((turns) => `${turns}: ${writtenAt(runs, turns)} of ${REPEATS}`).join(', ');
  const lateB = silentRuns.filter((r) => r.late || r.lateAfter).length;
  console.log(`save page-check: MEASURE (not judged)  O669, 9b, the old tab falls silent with a wallet change under way: ${lateB} LATE of ${silentRuns.length} takings (a launch offered a wallet other than the taker's, after the taking or after the taker's next change); ${version}, headless; silent through the whole taking: ${of('through').length} takings, the old tab's change answered true in ${of('through').filter((r) => r.answered === true).length} (by turns ${table(of('through'))}); silent within the taker's count: ${of('within').length} takings, answered true in ${of('within').filter((r) => r.answered === true).length} (by turns ${table(of('within'))})`);
  if (outlasted.length > 0) console.log(`save page-check: MEASURE (not judged)  9b, ${version}: ${outlasted.length} taking(s) of the silence through were made again, the taker's Take over having outlasted the old tab's silence (no silence through was measured in them): ${JSON.stringify(outlasted).slice(0, 1500)}`);
  say(lateB === 0, `9b, addendum 021: no taking of ${silentRuns.length} is LATE: every launch is offered the wallet the taker holds, after the taking and after the taker's next change${lateB ? ' (LATE: ' + lateB + ')' : ''}`);
  say(silentRuns.every((r) => r.tookStatus === 'saved' && r.sameRide && r.next === true && r.after === 'saved'),
    `9b: every taker took the claim and writes ("saved"), its next change of the wallet is written, and every launch is offered the taker's ride`);
  const through = of('through');
  const refused = through.filter((r) => r.answered === false);
  const written = through.filter((r) => r.answered === true);
  /** The takings of the silence through that the guard's line does not hold for, said with the line when it fails. */
  const notSo = through.filter((r) => r.stillSilent !== true || (r.answered === false && (r.holds === r.own || r.launch.gold !== r.holds)));
  say(through.every((r) => r.stillSilent === true) && refused.length > 0 && refused.every((r) => r.holds !== r.own && r.launch.gold === r.holds),
    `9b, silent through the whole taking, the guard: an old tab that falls silent BEFORE its question to the browser is sent (${refused.length} takings) is refused by the answer when it runs again (its change answered false); every taker took the claim while the old tab was still silent, and a launch is offered the taker's wallet${notSo.length ? '; NOT SO in ' + notSo.length + ': ' + JSON.stringify(notSo).slice(0, 1500) : ''}`);
  // WHAT IS LOST (addendum 021, rule 4), said plainly: this write was answered true to the old tab's page.
  // GREEN WHILE IT IS LOST THIS WAY AND NO OTHER: on the old tab's own name, the taker's wallet standing.
  // THE GROUND OF THE LINE IS CHROMIUM'S (some change is written so: MEASURED there). In another engine the
  // window may not open at all, and then nothing is lost this way: the line says so and holds what stands.
  // MEASURED Dec 4, 2026, Firefox 159.0 (playwright's build 1572), headless, OWED O511: of 26 changes of a
  // tab silent through the whole taking none was answered true; each was refused when the tab ran again.
  if (ENGINE !== 'chromium' && written.length === 0) say(refused.length === through.length,
    `9b, silent through the whole taking, in ${version}: NOTHING IS LOST THIS WAY (rule 4's window did not open): no change of the old tab was answered true to its page (0 of ${through.length} takings; by turns ${table(through)}); each was refused when the tab ran again (${refused.length})`);
  else say(written.length > 0 && written.every((r) => r.holds !== r.own && r.launch.gold === r.holds),
    `9b, silent through the whole taking, LOST (rule 4): an old tab that falls silent AFTER its question is sent and before the answer's task (${written.length} takings; by turns ${table(through)}): the answer names it the holder, it runs again after the taking and its change is written under its own name (answered true to its page); no page reads that name: the taker's wallet stands, a launch is offered it, and the taker's next change is written. The old tab's change is lost whole`);
  const within = of('within');
  const brought = within.filter((r) => r.answered === true);
  const turned = within.filter((r) => r.answered === false);
  say(within.every((r) => r.stillSilent === false) && brought.every((r) => r.holds === r.own && r.launch.gold === r.own) && turned.every((r) => r.holds !== r.own && r.launch.gold === r.holds),
    `9b, silent within the taker's count (rule 3): the old tab runs again while the taker waits for its count; where its change was written (answered true; ${brought.length} takings; by turns ${table(within)}) the taker holds it and a launch is offered it; where it was refused (${turned.length} takings) the taker holds the wallet from before it`);
  await shared.close();

  // 10. A PAGE WHOSE LOOP HAS THROWN (the manager's BUILD-55, point 2: "From the throw on, that page
  // changes no record of the ride and none of the account"; src/app/save/saves.ts, `halt`). The page of the
  // check says it as the app's catch will. Two ways the page is left after it: put away (its leaving steps
  // the rules and hands the save their state, as the app's does), and asked by another tab (Take over).
  const letters = (of) => of.evaluate(() => JSON.stringify(Object.entries(localStorage).sort()));
  const thrown = async () => {
    const profile = await browser.newContext({ viewport: { width: 640, height: 360 } });
    await profile.route('**/*', (route) => (route.request().url().startsWith(site.url) ? route.continue() : (outside.push(route.request().url()), route.abort())));
    const tab = async () => {
      const one = await profile.newPage();
      one.on('pageerror', (e) => faults.push(String(e.message)));
      await one.goto(site.url);
      await one.waitForFunction(() => window.saveCheck !== undefined);
      return one;
    };
    const one = await tab();
    await one.evaluate((l) => window.saveCheck.open(l), lacking);
    const gold = lacking.account_schema_version + SEED % 1000;
    await one.evaluate((g) => window.saveCheck.gold(g), gold);
    await one.evaluate((seed) => window.saveCheck.begin(seed), SEED);
    const rode = await one.evaluate((n) => window.saveCheck.ride(n), stretch + Math.floor(stretch / 2));
    await one.waitForFunction(() => window.saveCheck.state().status === 'saved');
    await one.evaluate(() => window.saveCheck.watch());
    return { profile, tab, one, gold, rode };
  };
  for (const halts of [false, true]) {
    const at = await thrown();
    const held = await letters(at.one);
    if (halts) await at.one.evaluate(() => window.saveCheck.halt());
    await at.one.goto('about:blank');
    await at.one.goBack();
    await at.one.waitForFunction(() => window.saveCheck !== undefined);
    const stands = (await letters(at.one)) === held;
    const next = await at.one.evaluate((l) => window.saveCheck.open(l), lacking);
    const gold = (await at.one.evaluate(() => window.saveCheck.state())).gold;
    if (halts) say(stands && next.run.kind === 'ready' && next.hash === at.rode.keptHash && gold === at.gold,
      `10, a page whose loop has thrown, put away and opened again: its leaving wrote nothing (the storage ${stands ? 'stands letter for letter' : 'moved'}); the launch is offered the last good checkpoint (hash ${next.hash}, saved for "${next.run.why}", tick ${next.tick}) and the wallet ${gold}`);
    else say(!stands && next.run.kind === 'ready' && next.run.why === 'background' && next.hash !== at.rode.keptHash,
      `10, the same page with no fault said, for the difference: its leaving writes (the storage ${stands ? 'stands' : 'moved'}) and the launch is offered the state of the leaving (saved for "${next.run.why}", tick ${next.tick})`);
    await at.profile.close();
  }
  {
    const at = await thrown();
    const held = await letters(at.one);
    await at.one.evaluate(() => window.saveCheck.halt());
    const two = await at.tab();
    const reads = await two.evaluate((l) => window.saveCheck.open(l), lacking);
    const began = Date.now();
    const took = await two.evaluate(() => window.saveCheck.takeOver());
    const tookS = (Date.now() - began) / 1000;
    const after = await letters(two);
    // The newest record of the ride a storage holds, by its body (a record is `<check>.<count>.<body>`).
    const ride = (text) => JSON.parse(text).filter(([key]) => RIDE_KEY.test(key)).map(([, record]) => ({ count: Number(record.split('.')[1]), body: record.slice(record.indexOf('{')) })).sort((a, b) => b.count - a.count)[0]?.body ?? null;
    const old = await at.one.evaluate(() => window.saveCheck.state());
    say(reads.status === 'elsewhere' && took.status === 'saved' && took.run.kind === 'ready' && took.hash === at.rode.keptHash && (await two.evaluate(() => window.saveCheck.state())).gold === at.gold
      && old.status === 'elsewhere' && tookS < REPLY_S && ride(held) !== null && ride(after) === ride(held),
      `10, a page whose loop has thrown, asked by another tab (Take over, ${tookS.toFixed(2)} s, under the ${REPLY_S} s of a tab that cannot reply): it lets go; the other tab writes ("${took.status}") and is offered the last good checkpoint (hash ${took.hash}, saved for "${took.run.why}") and the wallet ${at.gold}; the ride's record is the one the thrown page held before, letter for letter`);
    await at.profile.close();
  }

  // 11. DELETE SAVE WITH A NAME OF A HOLDER BEFORE LEFT IN THE STORE (GAME-PLAN-settings.md l.70: Delete
  // "clears local profile, active run and receipts"; src/app/save/saves.ts, `deleteAll` and `sweep`). A
  // taking removes the names of the holder before it; a removal that failed leaves them. The browser's
  // storage does not fail a removal on asking, so the check lays the case itself: it reads the records
  // the first tab kept under its own name, lets a second tab take over (the names go), and writes those
  // very records back under the first tab's name. Then Delete save in the second tab, and a launch.
  {
    const at = await thrown();
    const STORE = 'dusk-knight.save-check.';
    const before = await at.one.evaluate((key) => localStorage.getItem(key), STORE + 'claim');
    const under = ([key]) => key.startsWith(`${STORE}account.${before}.`) || key.startsWith(`${STORE}run.${before}.`);
    const profile = ([key]) => key.startsWith(`${STORE}account.`) || key.startsWith(`${STORE}run.`);
    const left = JSON.parse(await letters(at.one)).filter(under);
    const two = await at.tab();
    await two.evaluate((l) => window.saveCheck.open(l), lacking);
    const took = await two.evaluate(() => window.saveCheck.takeOver());
    const removed = JSON.parse(await letters(two)).filter(under).length === 0;
    await at.one.close();
    await two.evaluate((pairs) => { for (const [key, text] of pairs) localStorage.setItem(key, text); }, left);
    const laid = JSON.parse(await letters(two)).filter(under).length;
    const deleted = await two.evaluate(() => window.saveCheck.deleteAll());
    const names = JSON.parse(await letters(two)).filter(profile).map(([key]) => key);
    await two.close();
    const three = await at.tab();
    const next = await three.evaluate((l) => window.saveCheck.open(l), lacking);
    const gold = (await three.evaluate(() => window.saveCheck.state())).gold;
    say(typeof before === 'string' && left.length >= 2 && took.status === 'saved' && removed && laid === left.length && deleted.saved === true && names.length === 0
      && next.status === 'saved' && next.local === 'new' && next.run.kind === 'none' && gold === 0,
      `11, Delete save with ${laid} records of the holder before left under its name (laid by the check after the taking had removed them: ${removed}; wallet ${at.gold} and its ride): after it the storage holds ${names.length} names of an account or a ride (${JSON.stringify(names)}); the launch after it says status "${next.status}", local "${next.local}" (a first launch says "new"), ride "${next.run.kind}", wallet ${gold}`);
    await at.profile.close();
  }

  say(faults.length === 0, `no fault of the page${faults.length ? ': ' + faults.join(' | ').slice(0, 400) : ''}`);
  say(outside.length === 0, `nothing asked of another site${outside.length ? ': ' + outside.join(', ') : ''}`);
} finally {
  await browser.close();
  await site.close();
}
console.log(`save page-check: ${bad === 0 ? 'ALL PASS' : bad + ' FAILED'}`);
process.exit(bad === 0 ? 0 : 1);
