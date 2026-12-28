// node tests/app/save/old-build-check.mjs [--old=<commit>]
// kit/addenda/021-the-account-at-a-taking.md, rule 7, RUN in a real browser (the manager's BUILD-53, point
// 12: "one run in a REAL BROWSER of the older build's page beside the new one"). Two pages of one origin on
// the browser's own storage, locks and channel, in tabs of one profile:
//   the NEW page: tests/app/save/page/ on this tree's src/app/save;
//   the OLDER page: the same page of the commit `--old` on that commit's src/app/save (the build before
//   addendum 021: it keeps the account under the one plain name). Its files are written by `git show` into
//   out/work/old-build/ (never committed). Of that commit only the save and the page are taken: the rules
//   and the data both pages ride on are this tree's (the save reads src/data and the type of a state alone).
// A line that says PASS or FAIL is judged; a line that says SEEN is what a page showed, written down and
// not judged. The vitest files of this folder hold rule 7 on a store of the test, with the older build's
// writes made by hand; this command shows the older build's own code at them.
import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, resolve, sep } from 'node:path';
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
const MS_PER_S = 1000;
/** The mark between a record's check, its count and its body, and between a name and its place (src/app/save/record.ts). */
const MARK = oneLine('src/app/save/record.ts', /^const MARK = '(.)';$/)[1];

// The older build: the last commit of main whose src/app/save is the build before addendum 021.
const OLD_MAIN = '5a9039bf100bd8ffb7dadcd70078bfbf69cc238c';
const asked = process.argv.slice(2).find((a) => a.startsWith('--old='));
const OLD = asked === undefined ? OLD_MAIN : asked.slice('--old='.length);
const git = (...args) => execFileSync('git', args, { cwd: at(), encoding: 'utf8', maxBuffer: 1 << 28 });
const oldSha = git('rev-parse', `${OLD}^{commit}`).trim();

const work = at('out', 'work', 'old-build');
rmSync(work, { recursive: true, force: true });
for (const folder of ['src/app/save', 'tests/app/save/page']) {
  for (const file of git('ls-tree', '--name-only', oldSha, `${folder}/`).split('\n').filter((f) => f !== '')) {
    mkdirSync(dirname(join(work, file)), { recursive: true });
    writeFileSync(join(work, file), git('show', `${oldSha}:${file}`));
  }
}
if (/addendum 021/.test(readFileSync(join(work, 'src', 'app', 'save', 'saves.ts'), 'utf8'))) throw new Error(`The commit ${oldSha} holds the mend of addendum 021: it is not an older build.`);
/** Of the older commit only the save is taken: every other file its save and its page ask for is this tree's. */
const oldSrc = join(work, 'src') + sep;
const oldSave = join(work, 'src', 'app', 'save') + sep;
const thisTree = {
  name: 'the-older-save-on-this-tree',
  enforce: 'pre',
  resolveId(source, importer) {
    if (importer === undefined || !source.startsWith('.')) return null;
    const target = resolve(dirname(importer), source);
    if (!target.startsWith(oldSrc) || target.startsWith(oldSave)) return null;
    return this.resolve(join(at('src'), relative(oldSrc, target)), importer, { skipSelf: true });
  },
};
const out = join(work, 'site');
const options = (root, to, plugins) => ({ configFile: false, root, base: './', logLevel: 'warn', plugins, build: { outDir: join(out, to), emptyOutDir: true, target: 'es2022' } });
await build(options(at('tests', 'app', 'save', 'page'), 'new', []));
await build(options(join(work, 'tests', 'app', 'save', 'page'), 'old', [thisTree]));
writeFileSync(join(out, 'index.html'), '<!doctype html><title>Dusk Knight: the older build beside the new one</title>');

const site = await serveDist(out);
const { browser, version } = await launch({});
let bad = 0;
const say = (ok, text) => { if (!ok) bad += 1; console.log(`old-build-check: ${ok ? 'PASS' : 'FAIL'}  ${text}`); };
const seen = (text) => console.log(`old-build-check: SEEN  ${text}`);
/** A seed of the check: no number of the game. */
const SEED = 20261204;

try {
  console.log(`old-build-check: ${version}; the new page on this tree (${git('rev-parse', 'HEAD').trim()}${git('status', '--porcelain', '--', 'src', 'tests/app/save').trim() === '' ? '' : ', with changes not committed'}); the older page on the save of ${oldSha}`);
  const faults = [];
  const outside = [];
  const profile = async () => {
    const context = await browser.newContext({ viewport: { width: 640, height: 360 } });
    await context.route('**/*', (route) => (route.request().url().startsWith(site.url) ? route.continue() : (outside.push(route.request().url()), route.abort())));
    return context;
  };
  /** A tab of a build ('new' or 'old') in a profile, its save opened. */
  const tab = async (context, which) => {
    const page = await context.newPage();
    page.on('pageerror', (e) => faults.push(`${which}: ${String(e.message)}`));
    await page.goto(`${site.url}${which}/`);
    await page.waitForFunction(() => window.saveCheck !== undefined);
    const opened = await page.evaluate((l) => window.saveCheck.open(l), lacking);
    return { page, opened };
  };
  const reopen = async (page) => {
    await page.reload();
    await page.waitForFunction(() => window.saveCheck !== undefined);
    return page.evaluate((l) => window.saveCheck.open(l), lacking);
  };
  /** The storage, letter for letter. */
  const letters = (page) => page.evaluate(() => JSON.stringify(Object.entries(localStorage).sort()));
  /** The newest record under every name: its count and its body; and the token. */
  const records = (page) => page.evaluate((mark) => {
    const newest = {};
    let token = null;
    for (const [key, text] of Object.entries(localStorage)) {
      if (key.endsWith(`${mark}claim`)) { token = text; continue; }
      const name = key.slice(0, key.lastIndexOf(mark));
      const parts = text.split(mark);
      const count = Number(parts[1]);
      const body = parts.slice(2).join(mark);
      if (parts.length < 3 || !Number.isInteger(count)) continue;
      if (newest[name] === undefined || count > newest[name].count) newest[name] = { count, body };
    }
    return { token, newest };
  }, MARK);
  /** The wallet a record's body holds; null where the body is no account. */
  const goldOf = (record) => {
    if (record === undefined) return null;
    try {
      const gold = JSON.parse(record.body)?.account?.gold;
      return typeof gold === 'number' ? gold : null;
    } catch { return null; }
  };
  const short = (name) => name.replace(/^.*save-check\./, '');
  const PLAIN = 'dusk-knight.save-check.account';
  const accountNames = (r) => Object.keys(r.newest).filter((name) => /\.account(\.|$)/.test(name)).sort();
  const rideNames = (r) => Object.keys(r.newest).filter((name) => /\.run(\.|$)/.test(name)).sort();
  const state = (page) => page.evaluate(() => ({ ...window.saveCheck.state(), events: window.saveCheck.events() }));
  const brief = (opened) => JSON.stringify({ status: opened.status, local: opened.local, run: opened.run.kind, hash: opened.hash });
  const timed = async (deed) => { const from = performance.now(); const got = await deed(); return { got, s: (performance.now() - from) / MS_PER_S }; };

  // ------------------------------------------------------------------------------------------------
  // A. The older build's profile, the older page still open, and the new build's page beside it.
  const a = await profile();
  const o1 = await tab(a, 'old');
  const stretch = await o1.page.evaluate(() => window.saveCheck.stretch);
  const G1 = 101;
  const paid1 = await o1.page.evaluate((g) => window.saveCheck.gold(g), G1);
  const begun = await o1.page.evaluate((seed) => window.saveCheck.begin(seed), SEED);
  const ridden = await o1.page.evaluate((n) => window.saveCheck.ride(n), stretch + Math.floor(stretch / 2));
  await o1.page.waitForFunction(() => window.saveCheck.state().status === 'saved');
  const r0 = await records(o1.page);
  say(o1.opened.status === 'saved' && o1.opened.local === 'new' && paid1 === true && begun.saved === true && goldOf(r0.newest[PLAIN]) === G1 && accountNames(r0).length === 1 && rideNames(r0).length === 1,
    `A0, the older page alone: it writes ("${o1.opened.status}"), the wallet ${G1} lies under the plain name and under no other (${JSON.stringify(accountNames(r0).map(short))}), its ride under its token's name (${JSON.stringify(rideNames(r0).map(short))})`);

  const n1 = await tab(a, 'new');
  const n1State = await state(n1.page);
  say(n1.opened.status === 'elsewhere' && n1State.gold === G1 && n1.opened.run.kind === 'ready' && n1.opened.hash === ridden.keptHash && (await letters(n1.page)) === (await letters(o1.page)),
    `A1, the new page beside the older page that writes: it reads ("${n1.opened.status}"), shows the older page's wallet (${n1State.gold}) and its ride as last saved (hash ${n1.opened.hash}), and writes nothing`);

  const before2 = await letters(n1.page);
  const took = await timed(() => n1.page.evaluate(() => window.saveCheck.takeOver()));
  const n1Took = took.got;
  const r2 = await records(n1.page);
  const o1After = await state(o1.page);
  const n1Name = `${PLAIN}.${r2.token}`;
  say(n1Took.status === 'saved' && (await state(n1.page)).gold === G1 && n1Took.run.kind === 'ready' && goldOf(r2.newest[n1Name]) === G1 && goldOf(r2.newest[PLAIN]) === null && r2.newest[PLAIN] !== undefined
    && o1After.events.includes('asked') && o1After.paused === true && before2 !== (await letters(n1.page)),
    `A2, Take over in the new page (${took.s.toFixed(2)} s; the older page was asked, paused its ride and let go; it says no count): the new page writes ("${n1Took.status}"), holds the wallet ${G1} and the ride at the older page's checkpoint (hash ${n1Took.hash}); the account lies under the new page's own name (${short(n1Name)}, wallet ${goldOf(r2.newest[n1Name])}) and the plain name holds one record that is no account (${JSON.stringify(r2.newest[PLAIN]?.body.slice(0, 48))})`);

  const G2 = 202;
  const paid2 = await n1.page.evaluate((g) => window.saveCheck.gold(g), G2);
  const held3 = await letters(n1.page);
  const o1Refused = await o1.page.evaluate((g) => window.saveCheck.gold(g), 909);
  const o1Clicked = await o1.page.evaluate(() => window.saveCheck.click());
  say(paid2 === true && o1Refused === false && o1Clicked === false && (await letters(n1.page)) === held3,
    `A3, the older page that lost the claim (${JSON.stringify(o1After.events)}): its change of the wallet and its click are refused and the storage stands as the new page left it (wallet ${G2}), letter for letter`);
  seen(`A3, what that older page shows of the wallet now: ${JSON.stringify({ status: o1After.status, gold: (await state(o1.page)).gold })}`);

  const o1Again = await reopen(o1.page);
  const o1AgainState = await state(o1.page);
  say(o1Again.status === 'elsewhere' && o1Again.run.kind !== 'ready' === (o1Again.local !== 'loaded') && (await letters(n1.page)) === held3,
    `A4, the older page loaded again beside the new page that writes: it reads ("${o1Again.status}") and writes nothing, letter for letter`);
  seen(`A4, what it shows: ${brief(o1Again)}, wallet ${o1AgainState.gold}`);

  // The older page takes the claim back: the hazard of rule 7.
  const n1Ride = await n1.page.evaluate(() => { window.saveCheck.resume(); return window.saveCheck.ride(window.saveCheck.stretch); });
  await n1.page.waitForFunction(() => window.saveCheck.state().status === 'saved');
  const r5before = await records(n1.page);
  const oTook = await timed(() => o1.page.evaluate(() => window.saveCheck.takeOver()));
  const r5 = await records(o1.page);
  const o1Held = await state(o1.page);
  const n1Lost = await state(n1.page);
  const oldName = `dusk-knight.save-check.run.${r5.token}`;
  say(r5.token !== r5before.token && goldOf(r5.newest[n1Name]) === G2 && r5.newest[n1Name].body === r5before.newest[n1Name].body && r5.newest[PLAIN].body === r5before.newest[PLAIN].body
    && accountNames(r5).length === 2 && r5.newest[oldName] !== undefined,
    `A5, Take over in the OLDER page (${oTook.s.toFixed(2)} s): it holds the token; the new page's account stands under its name, letter for letter (wallet ${goldOf(r5.newest[n1Name])}); the plain name still holds the record that is no account; the older page wrote no account (${JSON.stringify(accountNames(r5).map(short))}); the ride was brought under the older page's name (${short(oldName)})`);
  seen(`A5, what the older page that holds the claim shows: ${brief(oTook.got)}, wallet ${o1Held.gold}; what the new page that lost it shows: ${JSON.stringify({ status: n1Lost.status, gold: n1Lost.gold, events: n1Lost.events })}`);

  const held6 = await letters(o1.page);
  const o1Pays = await o1.page.evaluate((g) => window.saveCheck.gold(g), 808);
  const o1Begins = await o1.page.evaluate((seed) => window.saveCheck.begin(seed).then((b) => b.saved, () => 'threw'), SEED + 1);
  const r6 = await records(o1.page);
  say(goldOf(r6.newest[n1Name]) === G2 && r6.newest[n1Name].body === r5.newest[n1Name].body && goldOf(r6.newest[PLAIN]) === null && accountNames(r6).length === 2,
    `A6, the older page that holds the claim changes the wallet (answered ${o1Pays}) and begins a ride (answered ${o1Begins}): no account is written by it; the new page's account and the record at the plain name stand, letter for letter`);
  seen(`A6, the storage ${(await letters(o1.page)) === held6 ? 'stands letter for letter' : 'moved'} after the older page's two deeds; rides now ${JSON.stringify(rideNames(r6).map(short))}`);

  const n1Reader = await reopen(n1.page);
  const held7 = await letters(n1.page);
  const n1Reads = await state(n1.page);
  say(n1Reader.status === 'elsewhere' && n1Reader.local === 'loaded' && n1Reads.gold === G2 && n1Reader.run.kind === 'ready' && n1Reader.hash === n1Lost.hash && held7 === held6,
    `A7, the new page loaded again beside the older page that holds the claim: it reads (${JSON.stringify(n1Reader.status)}) and shows no first launch: the wallet a new page last wrote (${n1Reads.gold}) and the ride as the new page gave it when it was asked to let go (hash ${n1Reader.hash}), what a Take over brings (A8); it writes nothing`);

  const back = await timed(() => n1.page.evaluate(() => window.saveCheck.takeOver()));
  const r8 = await records(n1.page);
  const n1Back = await state(n1.page);
  const backName = `${PLAIN}.${r8.token}`;
  say(back.got.status === 'saved' && n1Back.gold === G2 && goldOf(r8.newest[backName]) === G2 && back.got.run.kind === 'ready' && back.got.hash === n1Lost.hash && n1Ride.keptAt > 0,
    `A8, the new page takes over again (${back.s.toFixed(2)} s): it writes ("${back.got.status}") and holds the wallet ${n1Back.gold}, the last a new page wrote: the older page's time at the claim cost nothing of it; the ride is offered as the new page gave it when it was asked to let go (hash ${back.got.hash})`);
  const G3 = 303;
  const paid3 = await n1.page.evaluate((g) => window.saveCheck.gold(g), G3);
  await o1.page.close();
  await n1.page.close();
  const n2 = await tab(a, 'new');
  say(paid3 === true && n2.opened.status === 'saved' && (await state(n2.page)).gold === G3,
    `A9, both pages closed, a new page launched: it writes ("${n2.opened.status}") and shows the wallet ${(await state(n2.page)).gold}`);

  // ------------------------------------------------------------------------------------------------
  // B. No page alive: the older build launched on a store the new build has taken over, then the new again.
  await n2.page.close();
  const o2 = await tab(a, 'old');
  const o2State = await state(o2.page);
  const rB = await records(o2.page);
  say(goldOf(rB.newest[PLAIN]) === null && accountNames(rB).some((name) => goldOf(rB.newest[name]) === G3),
    `B1, the older page launched with no page alive: the plain name still holds the record that is no account and the new build's account stands (wallet ${G3})`);
  seen(`B1, what it shows: ${brief(o2.opened)}, wallet ${o2State.gold}`);
  const o2Pays = await o2.page.evaluate((g) => window.saveCheck.gold(g), 707);
  await o2.page.close();
  const n3 = await tab(a, 'new');
  const n3State = await state(n3.page);
  say(n3.opened.status === 'saved' && n3State.gold === G3,
    `B2, the older page's change of the wallet answered ${o2Pays}; it was closed and a new page launched: it writes ("${n3.opened.status}") and shows the wallet ${n3State.gold}`);

  // ------------------------------------------------------------------------------------------------
  // C. Delete save in the older page, on a store the new build has taken over. SEEN, not judged.
  await n3.page.close();
  const o3 = await tab(a, 'old');
  await o3.page.evaluate(() => window.saveCheck.deleteAll());
  const rC = await records(o3.page);
  const o3After = await reopen(o3.page);
  await o3.page.close();
  const n4 = await tab(a, 'new');
  seen(`C, Delete save asked of the older page with no page alive: the storage then keeps the accounts ${JSON.stringify(accountNames(rC).map((name) => `${short(name)}=${goldOf(rC.newest[name])}`))}; the older page launched again shows ${brief(o3After)}; a new page launched after it shows ${brief(n4.opened)}, wallet ${(await state(n4.page)).gold}`);

  // ------------------------------------------------------------------------------------------------
  // D. The older build's profile with no page alive: the new build's first launch brings it.
  const d = await profile();
  const o4 = await tab(d, 'old');
  await o4.page.evaluate((g) => window.saveCheck.gold(g), G1);
  const begunD = await o4.page.evaluate((seed) => window.saveCheck.begin(seed), SEED);
  const riddenD = await o4.page.evaluate((n) => window.saveCheck.ride(n), stretch + Math.floor(stretch / 2));
  await o4.page.waitForFunction(() => window.saveCheck.state().status === 'saved');
  await o4.page.close();
  const n5 = await tab(d, 'new');
  const rD = await records(n5.page);
  say(begunD.saved === true && n5.opened.status === 'saved' && n5.opened.local === 'loaded' && (await state(n5.page)).gold === G1 && n5.opened.hash === riddenD.keptHash
    && goldOf(rD.newest[`${PLAIN}.${rD.token}`]) === G1 && goldOf(rD.newest[PLAIN]) === null,
    `D, an older build's profile and no page alive, the new build's first launch: it writes ("${n5.opened.status}"), shows the wallet ${G1} and offers the ride as last saved (hash ${n5.opened.hash}); the account is brought under its own name, once, and the plain name holds the record that is no account`);

  // ------------------------------------------------------------------------------------------------
  // E. The new build's own Delete save on that profile (exact-rules l.133, H8; the manager's BUILD-55): no
  // record under an older build's name is left that a later launch would bring over.
  const deleted = await n5.page.evaluate(() => window.saveCheck.deleteAll());
  const rE = await records(n5.page);
  await n5.page.close();
  const n6 = await tab(d, 'new');
  const n6State = await state(n6.page);
  await n6.page.close();
  const o5 = await tab(d, 'old');
  const o5State = await state(o5.page);
  await o5.page.close();
  const n7 = await tab(d, 'new');
  const n7State = await state(n7.page);
  say(deleted.saved === true && accountNames(rE).length === 0 && rideNames(rE).length === 0
    && n6.opened.local === 'new' && n6.opened.run.kind === 'none' && n6State.gold === 0
    && o5.opened.run.kind === 'none' && o5State.gold === 0
    && n7.opened.run.kind === 'none' && n7State.gold === 0,
    `E, Delete save in the new page on the profile brought from the older build (answered ${JSON.stringify(deleted.saved)}): the storage holds no name of an account (${JSON.stringify(accountNames(rE).map(short))}) and none of a ride (${JSON.stringify(rideNames(rE).map(short))}); a new page launched after it finds a first launch (${brief(n6.opened)}, wallet ${n6State.gold}); the older page launched after that shows ${brief(o5.opened)}, wallet ${o5State.gold}; a new page after it ${brief(n7.opened)}, wallet ${n7State.gold}: nothing of the deleted profile (wallet ${G1}, its ride) comes back`);

  say(faults.length === 0, faults.length === 0 ? 'no fault of a page' : `faults of a page: ${JSON.stringify(faults)}`);
  say(outside.length === 0, outside.length === 0 ? 'nothing asked of another site' : `asked of another site: ${JSON.stringify(outside)}`);
} finally {
  await browser.close();
  await site.close();
}
console.log(`old-build-check: ${bad === 0 ? 'ALL PASS' : bad + ' FAILED'}`);
process.exit(bad === 0 ? 0 : 1);
