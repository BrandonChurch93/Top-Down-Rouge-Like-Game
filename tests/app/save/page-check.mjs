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
const reply = oneLine('kit/addenda/012-sizes-and-lengths.md', /^- `take_over_reply_s` = ([\d.]+) s$/);
const REPLY_S = Number(reply[1]);
const lacking = { account_schema_version: Number(versions[1]), run_schema_version: Number(versions[2]), wallet_gold_max: Number(bound[1].replace(/,/g, '')), take_over_reply_s: REPLY_S };
const MS_PER_S = 1000;
/** A key of a ride's record in the browser's storage: the one name of a build before addendum 015, or a writer's own. */
const RIDE_KEY = /\.run(\.[^.]+)?\.[ab]$/;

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
  // Every record of the storage, letter for letter. A launch is a taking (kit/addenda/015-the-save-at-the-hiding.md,
  // rule 4): the token is this page's own and the ride's record lies under it, so the token is left out
  // here and the ride's key is read without its writer's name; the records themselves may not differ by a letter.
  const records = (tab) => tab.evaluate(() => Object.entries(localStorage).filter(([key]) => !key.endsWith('claim')).map(([key, value]) => [key.replace(/\.run\.[^.]+\./, '.run.'), value]).sort());
  const laterRecords = await records(otherPage);
  const laterKeys = await otherPage.evaluate(() => window.saveCheck.keys());
  await otherPage.reload();
  await otherPage.waitForFunction(() => window.saveCheck !== undefined);
  const older = await otherPage.evaluate((l) => window.saveCheck.open(l), lacking);
  const olderKeys = await otherPage.evaluate(() => window.saveCheck.keys());
  say(older.local === 'newer' && older.run.kind === 'none' && laterRecords.some(([key]) => RIDE_KEY.test(key)) && JSON.stringify(await records(otherPage)) === JSON.stringify(laterRecords)
    && Object.keys(olderKeys).length === Object.keys(laterKeys).length,
    `this build, shown the later build's profile and ride, says "${older.local}", offers no ride and leaves every record of the storage as it was, letter for letter, the ride's under this page's own token (${JSON.stringify(laterKeys)} to ${JSON.stringify(olderKeys)})`);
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
  // 6, beside J20). The first tab rides on, and then its page runs no task for twice take_over_reply_s: the
  // check holds its thread busy, which is what a frozen tab is to the others ("Once a page is frozen, it
  // cannot run any tasks"). The third tab's Take over waits take_over_reply_s by its own timer, then takes
  // the claim from it.
  // MEASURED Dec 3, 2026, Chromium 159.0.8154.6, headless: the protocol's own freeze
  // (Page.setWebLifecycleState) gives the page its `freeze` event and the page still answers the line, under
  // playwright and started by hand alike; so the busy thread stands in for the freeze here.
  await tabA.evaluate(() => window.saveCheck.resume());
  const aOn = await tabA.evaluate((n) => window.saveCheck.ride(n), stretch + Math.floor(stretch / 2));
  const aGold = (await tabA.evaluate(() => window.saveCheck.state())).gold;
  const heardBefore = (await tabA.evaluate(() => window.saveCheck.events())).length;
  const BUSY_MS = 2 * REPLY_S * MS_PER_S;
  const busy = tabA.evaluate((ms) => { const end = performance.now() + ms; while (performance.now() < end); return true; }, BUSY_MS);
  const tokenBefore = await tabC.evaluate(() => Object.entries(localStorage).filter(([k]) => k.endsWith('claim')).map(([, v]) => v).join());
  const asked = performance.now();
  const cSeized = await tabC.evaluate(() => window.saveCheck.takeOver());
  const waitedS = (performance.now() - asked) / MS_PER_S;
  const tokenAfter = await tabC.evaluate(() => Object.entries(localStorage).filter(([k]) => k.endsWith('claim')).map(([, v]) => v).join());
  say(cSeized.status === 'saved' && cSeized.run.kind === 'ready' && cSeized.hash === aOn.keptHash && aOn.hash !== aOn.keptHash && waitedS >= REPLY_S && waitedS < BUSY_MS / MS_PER_S && tokenAfter !== tokenBefore,
    `a first tab that runs no task never replies: the third tab's Take over waited ${waitedS.toFixed(2)} s (take_over_reply_s ${REPLY_S} s), took the claim from it, wrote a new token (${tokenBefore} to ${tokenAfter}) and stands on the last successful save (hash ${cSeized.hash}; the silent tab had ridden on to ${aOn.hash})`);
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
  // page runs no task for twice take_over_reply_s, and the very task that was silent then makes the tab's own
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
    `the page that takes the claim next brings that ride under its own name and removes the names of the holders before it: the storage's rides are ${JSON.stringify(rideKeys)} under the token ${tokenD}`);
  await shared.close();

  say(faults.length === 0, `no fault of the page${faults.length ? ': ' + faults.join(' | ').slice(0, 400) : ''}`);
  say(outside.length === 0, `nothing asked of another site${outside.length ? ': ' + outside.join(', ') : ''}`);
} finally {
  await browser.close();
  await site.close();
}
console.log(`save page-check: ${bad === 0 ? 'ALL PASS' : bad + ' FAILED'}`);
process.exit(bad === 0 ? 0 : 1);
